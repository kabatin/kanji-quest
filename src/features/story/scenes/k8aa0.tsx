/*
 * 誠(せい): 「あさがおに みずを あげるよ」と やくそく した 子が、まいにち さいごまで やりとげる。
 *
 * ほね(画と絵の対応)
 *   言(1〜7画目) … 左がわ。子どもが 口に 出した やくそく(ふきだし)。
 *                    ふきだし の 絵が、1〜4画目の あたりに かさなる
 *   8画目         … 右の ささえ ぼう(あさがおの 支柱)。まっすぐ 立つ ぼう
 *   9画目         … 支柱の 上の よこぼう。つるが ここまで のびて 花が さく
 *   10〜13画目    … 花・つる・みずの 小さな ひろがり(右がわ いっぱいに つるが のびる)
 *
 * ながれ
 *   あさ。子どもが じょうろを もって あるいてくる
 *   → あさがおの 芽に「みずを あげるよ」と やくそく する(ふきだし)
 *   → 1日め・2日め・3日め と、お日さまが のぼって しずむ あいだ、まいにち みずを あげる
 *     (芽が すこしずつ のびる。あつい日 も あせを かきながら つづける)
 *   → 支柱の てっぺんまで つるが のびて、あさがおが ぱっと さく。子どもは 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「誠」が のこる
 *
 * 人は Person。あるきは walk。じょうろ は 場面の 中で 描く(手は { to } で じょうろ の 取っ手へ)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Hearts, LOOKS, PALETTE, Person, personRig, Sweat, walk } from '../sceneFigures'

const CHAR = '誠'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.2
const ARRIVE_TO = 1.3
const PROMISE_FROM = 1.4
const PROMISE_TO = 2.5
/** 1日め の みずやり の はじまり。つぎの日 まで CYCLE 秒 */
const DAY0 = 2.6
const CYCLE = 1.3
const DAYS = 3
const BLOOM = 6.5
const INK = 7.7
const DONE = 10.7
const DURATION = 11.4

const GROUND = 96
const KID_X = 24
const KID_HEIGHT = 44

/** 支柱(8画目)と よこぼう(9画目) */
const POLE_X = 48.5
const POLE_TOP = 34.5
const POLE_FOOT = 94
const BAR_END: readonly [number, number] = [92, 32]
const POLE_LEN = POLE_FOOT - POLE_TOP
const BAR_LEN = BAR_END[0] - POLE_X
const VINE_LEN = POLE_LEN + BAR_LEN

const MORNING_GLORY = '#7b6cf0'
const MORNING_LIGHT = '#b6a9ff'
const CAN_BODY = '#5fb1c9'
const CAN_DARK = '#4592a8'

type Pt = readonly [number, number]
const r2 = (n: number): number => Math.round(n * 100) / 100

/* ───── 日にち(お日さま と 空) ───── */
/** 何日め か(x の 整数部分)と、その日の 進み(0〜1) */
function dayAt(t: number): { readonly k: number; readonly p: number } {
  const x = Math.max(0, (t - (DAY0 - 0.2)) / CYCLE)
  const k = Math.min(Math.floor(x), DAYS)
  return { k, p: k >= DAYS ? x - DAYS : x - k }
}

/** 空の 色(0 = 昼、1 = 夕方)。日の おわりに 夕やけ、つぎの あさ に もどる */
function skyTime(t: number): number {
  const { k, p } = dayAt(t)
  const dusk = k < DAYS ? span(p, 0.72, 0.95) : 0
  const dawn = k >= 1 ? 1 - span(p, 0, 0.2) : 0
  return 0.9 * Math.max(dusk, dawn)
}

/** お日さま の 場所: あさ 左の ひくい ところ → ひる たかく → ゆうがた 右の ひくい ところ */
function sunAt(t: number): Pt {
  const { k, p } = dayAt(t)
  const q = k >= DAYS ? Math.min(p, 0.15) : p
  return [12 + 75 * q, 42 - 30 * Math.sin(q * Math.PI)]
}

/* ───── 人と じょうろ ───── */
/** この日 の みずやり の はじまり */
const waterStart = (d: number): number => DAY0 + d * CYCLE

/** じょうろ の かたむき(0〜1)。手前に ひとつ ずつ かたむけて、もどす */
function tiltAt(t: number): number {
  let tilt = 0
  for (let d = 0; d < DAYS; d += 1) {
    const s = waterStart(d)
    tilt = Math.max(tilt, span(t, s + 0.15, s + 0.4, easeInOut) * (1 - span(t, s + 0.78, s + 1.0, easeInOut)))
  }
  return tilt
}

function kidFace(t: number): 'normal' | 'smile' | 'joy' | 'strain' {
  if (t >= BLOOM + 0.15) return 'joy'
  if (t >= waterStart(1) + 0.3) return t < waterStart(2) ? 'strain' : 'smile'
  if (t >= PROMISE_FROM) return 'smile'
  return 'normal'
}

function kidAt(t: number) {
  const w = walk(t, { from: -18, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT })
  // うれしくて ぴょんぴょん はねる(さいご)
  const hop = t >= BLOOM + 0.25 ? Math.abs(Math.sin((t - BLOOM - 0.25) * Math.PI * 2)) * 2.4 * (1 - span(t, INK - 0.4, INK)) : 0
  // じょうろ を もつ 手。おもさ で 少し さがり、かたむけると 少し 上がる
  const hand: Pt = [w.x + 10, 73 - tiltAt(t) * 2 - hop]
  const pose = { ...w.pose, leftArm: { to: hand } }
  return { person: { ...w, y: GROUND, pose, lift: hop, look: LOOKS.girl, face: kidFace(t) }, hand }
}

/** じょうろ。手 の ところ が 取っ手、かたむけると 口 から 水 が でる */
function WateringCan({ hand, tilt }: { readonly hand: Pt; readonly tilt: number }) {
  return (
    <Layer x={hand[0]} y={hand[1]} rotate={tilt * 30}>
      <path d="M-1.2 3 Q-1 -2.4 3 -2.4 Q7 -2.4 7.6 3" fill="none" stroke={CAN_DARK} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M-1.4 2 L9.6 2 L8.8 8.6 Q8.6 9.6 7.6 9.6 L0.8 9.6 Q-0.2 9.6 -0.4 8.6 Z" fill={CAN_BODY} />
      <path d="M9 4.6 L16 -1.2" stroke={CAN_DARK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M14.6 -2.8 L17.8 -0.6 L16.6 0.6 L13.8 -1.4 Z" fill={CAN_DARK} />
      <ellipse cx="4.2" cy="2" rx="5.4" ry="1.1" fill={CAN_DARK} />
    </Layer>
  )
}

/** じょうろ の 口 の 場所(かたむきを 入れた 画面の 点) */
function spoutTip(hand: Pt, tilt: number): Pt {
  const a = (tilt * 30 * Math.PI) / 180
  const lx = 16.2
  const ly = -1.2
  return [hand[0] + lx * Math.cos(a) - ly * Math.sin(a), hand[1] + lx * Math.sin(a) + ly * Math.cos(a)]
}

/** 口 から こぼれる 水。地面 の 土 に おちて はねる */
function WaterStream({ t, from, show }: { readonly t: number; readonly from: Pt; readonly show: number }) {
  if (show <= 0) return null
  const soilY = 91.5
  const dx = 2.4
  return (
    <g opacity={show}>
      {[0, 0.25, 0.5, 0.75].map((offset) => {
        const p = (((t * 2.4 + offset) % 1) + 1) % 1
        return <ellipse key={offset} cx={r2(from[0] + dx * p * p)} cy={r2(from[1] + (soilY - from[1]) * p)} rx="0.85" ry="1.5" fill={PALETTE.water} opacity={r2(1 - p * 0.3)} />
      })}
      <path d={`M${r2(from[0])} ${r2(from[1])} Q${r2(from[0] + 0.5)} ${r2(from[1] + 12)} ${r2(from[0] + dx)} ${soilY}`} fill="none" stroke={PALETTE.water} strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <ellipse cx={r2(from[0] + dx)} cy={soilY} rx={2.4 + Math.abs(wave(t, 0.3)) * 1.2} ry="0.8" fill={PALETTE.waterLight} opacity="0.8" />
    </g>
  )
}

/* ───── やくそく の ふきだし(言) ───── */
/** 子どもが 口に 出した「みずを あげる」。じょうろ と 水の しずく と あさがお の 絵 */
function Promise({ t, tail }: { readonly t: number; readonly tail: Pt }) {
  const pop = span(t, PROMISE_FROM, PROMISE_FROM + 0.35, backOut)
  const gone = span(t, PROMISE_TO + 0.2, PROMISE_TO + 0.55)
  const s = Math.max(0, pop * (1 - gone))
  if (s <= 0) return null
  const bob = wave(t, 1.1) * 0.6
  return (
    <Layer scale={s} origin={[tail[0], tail[1]]}>
      <g transform={`translate(0 ${r2(bob)})`}>
        <path d={`M${r2(tail[0] - 6)} 34 L${r2(tail[0])} ${r2(tail[1])} L${r2(tail[0] + 7)} 34 Z`} fill="#ffffff" />
        <rect x="6" y="9" width="40" height="28" rx="9" fill="#ffffff" />
        <rect x="6" y="9" width="40" height="28" rx="9" fill="none" stroke={PALETTE.waterLight} strokeWidth="1" />
        {/* あさがお の つぼみ と 花 */}
        <circle cx="35" cy="21" r="6" fill={MORNING_GLORY} />
        <circle cx="35" cy="21" r="3.2" fill={MORNING_LIGHT} />
        <circle cx="35" cy="21" r="1" fill="#ffffff" />
        <path d="M35 27 Q36 31 34 34" stroke={PALETTE.leafDark} strokeWidth="1.1" fill="none" strokeLinecap="round" />
        <ellipse cx="38.4" cy="31" rx="2.6" ry="1.4" fill={PALETTE.leaf} transform="rotate(-25 38.4 31)" />
        {/* しずく 3つ と じょうろ */}
        <path d="M16 12 Q18.6 16 16 18.2 Q13.4 16 16 12 Z" fill={PALETTE.water} />
        <path d="M22 17 Q24.4 20.6 22 22.6 Q19.6 20.6 22 17 Z" fill={PALETTE.water} />
        <path d="M16 24 Q18.6 28 16 30.2 Q13.4 28 16 24 Z" fill={PALETTE.water} />
        <path d="M24 29 L30 29 L29.4 34 L24.6 34 Z" fill={CAN_BODY} />
      </g>
    </Layer>
  )
}

/* ───── あさがお ───── */
/** つる の 長さ l の ところ の 点。まず 支柱を のぼり、てっぺんから よこぼう を つたう */
function vinePoint(l: number): Pt {
  if (l <= POLE_LEN) return [POLE_X + 2.2 * Math.sin(l * 0.42), POLE_FOOT - l]
  const u = (l - POLE_LEN) / BAR_LEN
  return [POLE_X + (l - POLE_LEN), POLE_TOP - (POLE_TOP - BAR_END[1]) * u + 1.8 * Math.sin(l * 0.5)]
}

/** どれだけ そだったか(0〜1)。みずを あげた あとに のびる */
function growthAt(t: number): number {
  let g = 0.1 * span(t, 0.3, 1.0, backOut)
  for (let d = 0; d < DAYS; d += 1) g += 0.3 * span(t, waterStart(d) + 0.4, waterStart(d) + 1.2, easeOut)
  return Math.max(0, g)
}

const FLOWER_AT = [36, 52, 70, 82, 94] as const

function MorningGlory({ t }: SceneProps) {
  const reach = growthAt(t) * VINE_LEN
  const sway = wave(t, 3) * 0.6
  const steps = Math.max(2, Math.ceil(reach / 2))
  const vine = Array.from({ length: steps + 1 }, (_, i) => {
    const [x, y] = vinePoint((reach * i) / steps)
    return `${i === 0 ? 'M' : 'L'}${r2(x)} ${r2(y)}`
  }).join(' ')
  const leaves: number[] = []
  for (let l = 7; l <= VINE_LEN; l += 7) leaves.push(l)
  return (
    <g transform={`rotate(${r2(sway)} ${POLE_X} ${POLE_FOOT})`}>
      <path d={vine} fill="none" stroke={PALETTE.leafDark} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {leaves.map((l, i) => {
        const size = Math.max(0, Math.min(1, (reach - l) / 5))
        if (size <= 0) return null
        const [x, y] = vinePoint(l)
        const side = i % 2 === 0 ? 1 : -1
        const onBar = l > POLE_LEN
        const ang = onBar ? 100 + side * 40 : side * 40 - 10
        return (
          <g key={l} transform={`translate(${r2(x)} ${r2(y)}) rotate(${ang}) scale(${r2(size)})`}>
            <path d="M0 0 Q4 -3.6 8 0 Q4 3.6 0 0 Z" fill={i % 3 === 0 ? PALETTE.leafLight : PALETTE.leaf} />
          </g>
        )
      })}
      {FLOWER_AT.map((l, i) => {
        const bud = Math.max(0, Math.min(1, (reach - l - 2) / 4))
        if (bud <= 0) return null
        const [vx, vy] = vinePoint(l)
        const onBar = l > POLE_LEN
        const fx = onBar ? vx : vx + 4.6
        const fy = onBar ? vy + 4.8 : vy + 1.4
        const open = span(t, BLOOM + i * 0.12, BLOOM + i * 0.12 + 0.5, backOut)
        return <Flower key={l} x={fx} y={fy} bud={bud} open={Math.max(0, open)} />
      })}
    </g>
  )
}

/** あさがお 1つ。つぼみ(ねじれた ほそ長い かたち)から、ぱっと ひらく(正面から 見た ラッパ) */
function Flower({ x, y, bud, open }: { readonly x: number; readonly y: number; readonly bud: number; readonly open: number }) {
  if (open <= 0.02) {
    return <ellipse cx={r2(x)} cy={r2(y + 0.8)} rx={r2(1.3 * bud)} ry={r2(2.7 * bud)} fill={MORNING_GLORY} />
  }
  const r = 4.6 * open
  return (
    <g transform={`translate(${r2(x)} ${r2(y + 1.5)})`}>
      <circle r={r2(r)} fill={MORNING_GLORY} />
      <circle r={r2(r * 0.62)} fill={MORNING_LIGHT} />
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={`M0 0 L${r2(r * 0.55)} 0`} stroke="#ffffff" strokeWidth="0.55" strokeLinecap="round" transform={`rotate(${a - 90})`} />
      ))}
      <circle r={r2(r * 0.2)} fill="#fff4b0" />
    </g>
  )
}

/* ───── 支柱・うえきばち ───── */
function Trellis() {
  return (
    <>
      <path d={`M${POLE_X} ${POLE_TOP} L${POLE_X - 0.2} ${POLE_FOOT}`} stroke={PALETTE.bark} strokeWidth="2.6" strokeLinecap="round" />
      <path d={`M${POLE_X - 1} ${POLE_TOP + 0.6} L${BAR_END[0]} ${BAR_END[1]}`} stroke={PALETTE.bark} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx={POLE_X} cy={POLE_TOP} r="1.6" fill={PALETTE.barkDark} />
    </>
  )
}

/** 土の はこ(プランター)。支柱 の もと */
function Planter() {
  return (
    <>
      <ellipse cx="49" cy="98" rx="14" ry="2.2" fill="#000000" opacity="0.1" />
      <path d="M36 91 L62 91 L60.6 98 L37.4 98 Z" fill="#c78a56" />
      <path d="M36 91 L62 91 L61.6 93.6 L36.4 93.6 Z" fill="#a5764b" />
      <ellipse cx="49" cy="91" rx="13" ry="1.8" fill="#6b4a36" />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const { person, hand } = kidAt(t)
  const head = personRig(person).world.head
  const tilt = tiltAt(t)
  const tip = spoutTip(hand, tilt)
  const watering = Math.max(...Array.from({ length: DAYS }, (_, d) => during(t, waterStart(d) + 0.3, waterStart(d) + 0.9, 0.08)))
  const sweat = during(t, waterStart(1) + 0.05, waterStart(1) + 1.0, 0.2)
  const sun = sunAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const bf = span(t, BLOOM + 0.5, BLOOM + 1.2, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={sun} time={skyTime(t)} clouds={[[96, 40, 0.8]]} />
        <Planter />
        <Trellis />
        <MorningGlory t={t} />
        <Layer opacity={span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.15)}>
          <Person {...person} />
          <WateringCan hand={hand} tilt={tilt} />
          <Sweat t={t} x={head[0] - 4} y={head[1] - 6} show={sweat} />
          <Hearts t={t} x={head[0] + 5} y={head[1] - 9} show={during(t, BLOOM + 0.4, INK - 0.2, 0.2)} />
        </Layer>
        <WaterStream t={t} from={[tip[0], tip[1] + 1]} show={Math.min(watering, tilt > 0.6 ? 1 : 0)} />
        <Promise t={t} tail={[head[0] + 2, head[1] - 7]} />
        {bf > 0 && <Butterfly x={r2(110 - bf * 36 + Math.sin(t * 3) * 3)} y={r2(30 + bf * 12 - Math.sin(bf * Math.PI) * 8)} t={t} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'あさ。子どもが じょうろを もって あるいてくる', sound: 'pop' },
    { at: PROMISE_FROM, label: '「みずを あげるよ」と やくそく する', sound: 'pop' },
    { at: DAY0, label: '1日め。みずを あげる' },
    { at: DAY0 + CYCLE, label: '2日め。あつくても つづける' },
    { at: DAY0 + 2 * CYCLE, label: '3日め。さいごまで やりとげる' },
    { at: BLOOM, label: 'あさがおが ぱっと さく', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '誠 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
