/*
 * 改(あらためる): ねぼうした 子が、つえで 自分に ぽん。「あしたから ちゃんと おきる」と あらためる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(己) … ふとんで まるまって ねむる 子(ねぼう する わるい くせ)。左はし の ふとん の あたり
 *   4・5・6画目(攵)  … 立ちあがった 子の からだ の あたり(たて・よこ・ななめ の 動き)
 *   7画目(はらい)    … 子が もつ つえ。上から 下へ ななめに のびる
 *   (子が つえで ぽん と 自分を たたく 手 が、攵 = むち・つえ を もつ 手 の 形)
 *
 * ながれ
 *   朝。まどから 日が さしている のに、子が ふとんで ぐうぐう ねむる(ねぼう)
 *   → もぞもぞ おきて、のびを する → 日が たかい ことに 気づいて「はっ」→ こまった 顔
 *   → つえの ところへ あるいて いって つえを とる
 *   → つえで 自分の あたまを ぽん!(「もう ねぼう しないぞ」)
 *   → にっこり。つえを ついて むねを はる → ほね が ひかって、絵が うすくなり、字「改」が のこる
 *
 * 人は Person。ねころぶは lieDown、おきあがりは lean、あるきは walk。つえは tools(手に もつ)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, LOOKS, lieDown, mixLimb, PALETTE, Person, personRig, Room, Sigh, Sweat, Notice, Tool, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '改'

/** くぎり の時間(秒) */
const WAKE = 2.0
const RISE = 2.4
const NOTICE = 3.5
const WORRY = 3.95
const WALK_FROM = 4.3
const WALK_TO = 5.2
const GRAB = 5.4
const RAISE = 5.8
const TAP = 6.2
const PLANT = 6.8
const INK = 7.3
const DONE = 10.2
const DURATION = 11

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** きまった 時間に きまった 値 を 通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

const FLOOR = 92
const CHILD_HEIGHT = 44
/** ふとん の 上で ねる 子(こし の x) */
const lie = lieDown({ x: 36, y: FLOOR, headTo: 'left' })
/** つえの ところ で 立ち止まる x */
const STOP_X = 84

/* ───── つえ(長さ は どの 場面でも 同じ) ───── */
const STICK_LENGTH = 28
/** かべに たてかけた つえ(先 と おしり) */
const STICK_TIP: Pt = [89, FLOOR]
const STICK_END: Pt = [96.5, FLOOR - 27]
/** つえを にぎる ところ(先から 8わり) */
const GRASP: Pt = lerpPt(STICK_TIP, STICK_END, 0.8)

/** 手と つえの 先 */
type Grip = { readonly hand: Pt; readonly tip: Pt }
const mixGrip = (a: Grip, b: Grip, k: number): Grip => ({ hand: lerpPt(a.hand, b.hand, k), tip: lerpPt(a.tip, b.tip, k) })
const GRIP_REST: Grip = { hand: GRASP, tip: STICK_TIP }
/** あたまの 上へ ふりあげる */
const GRIP_RAISED: Grip = { hand: [91, 36], tip: [86, 43] }
/** あたまの てっぺんを ぽん */
const GRIP_TAP: Grip = { hand: [89.5, 42], tip: [83.5, 47.8] }
/** つえを まえに ついて むねを はる */
const GRIP_PLANT: Grip = { hand: [91, 70], tip: [98, 92] }

/** 手 から 先 までの 長さに 合わせて、おしり の 出かた を きめる(つえ の 長さ が かわらない ように) */
function stickSpec(grip: Grip) {
  const d = Math.hypot(grip.tip[0] - grip.hand[0], grip.tip[1] - grip.hand[1])
  // toolEnds は おしり = 長さ × 0.12 だけ 手の うしろ に 出す
  return { kind: 'stick', tip: grip.tip, length: Math.max(0, STICK_LENGTH - d) / 0.12 } as const
}

/* ───── 子ども ───── */

const HANG: Limb = { swing: 4, bend: 8 }
const STRETCH: Limb = { swing: 168, bend: 10 }
const BOY_LOOK = LOOKS.boy

function boyAt(t: number): PersonProps & { readonly grip: Grip } {
  const rise = span(t, RISE, RISE + 1.0, easeInOut)
  const walking = walk(t, { from: lie.x, to: STOP_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: CHILD_HEIGHT })
  const lying = t < WALK_FROM
  // ぐうぐう の いき(ねている あいだ)
  const breath = t < WAKE ? wave(t, 1.8) : 0
  const grip = keyed<Grip>(t, [[GRAB, GRIP_REST], [RAISE, GRIP_RAISED], [TAP, GRIP_TAP], [TAP + 0.3, GRIP_RAISED], [PLANT, GRIP_PLANT]], mixGrip)
  const gripping = t >= WALK_TO - 0.2
  const lapArm: Limb = { swing: 8, bend: 12 }
  const reaching = keyed<Limb>(t, [[WALK_TO - 0.2, lapArm], [GRAB, { to: GRASP }]], mixLimb)
  const idleArm = (side: 'leftArm' | 'rightArm'): Limb => (lying ? keyed<Limb>(t, [[WAKE, lie.pose[side]], [RISE + 0.35, STRETCH], [RISE + 1.0, HANG]], mixLimb) : walking.pose[side] ?? HANG)
  // つえを もつ のは むこうがわ の うで(右むき の ときは 右手)。ふりあげても 顔に かぶらない
  const leftArm = idleArm('leftArm')
  const rightArm: Limb = gripping ? (t < GRAB ? reaching : { to: grip.hand }) : idleArm('rightArm')
  const bow = Math.sin(span(t, TAP - 0.12, TAP + 0.25) * Math.PI)
  const face = t < WAKE ? 'closed' : t < NOTICE ? 'sleepy' : t < WORRY ? 'surprised' : t < GRAB ? 'worried' : t < TAP + 0.35 ? 'strain' : 'smile'
  const base = {
    ...walking,
    y: FLOOR,
    look: BOY_LOOK,
    face,
    shadow: rise >= 1,
    gaze: 0,
    gazeY: t >= WORRY && t < WALK_FROM ? 0.8 : 0,
    grip,
  } as const
  if (t < WALK_FROM) {
    return { ...base, x: lie.x, lean: -90 * (1 - rise), lift: lie.lift * (1 - rise), pose: { leftArm, rightArm, torso: t < WAKE ? breath * 1.2 : 0, head: t < NOTICE ? 0 : 6 } }
  }
  const plantRaise = span(t, PLANT, PLANT + 0.5, easeOut)
  return {
    ...base,
    lean: -mix(t, PLANT, PLANT + 0.5, 0, 3),
    pose: { ...walking.pose, leftArm, rightArm, torso: bow * 8 - plantRaise * 2, head: bow * 6 - plantRaise * 4 },
  }
}

/* ───── ふとん・まど・ひかり ───── */

const FUTON = '#cfe3f7'
const FUTON_DARK = '#a9c8e8'
const BLANKET = '#f2a0a0'
const BLANKET_DARK = '#d97f7f'

/** ふとん と まくら(人の うしろ) */
function Futon() {
  return (
    <>
      <rect x="6" y={FLOOR - 0.4} width="56" height="6" rx="2.4" fill={FUTON} />
      <rect x="6" y={FLOOR + 3.4} width="56" height="2.2" rx="1.1" fill={FUTON_DARK} />
      <rect x="7.5" y={FLOOR - 4.4} width="12" height="5" rx="2.2" fill="#ffffff" />
      <rect x="7.5" y={FLOOR - 1.6} width="12" height="2.2" rx="1.1" fill="#e6edf5" />
    </>
  )
}

/** かけぶとん(人の てまえ)。おきると ぬげて、足もとに くしゃっと のこる */
function Blanket({ t }: SceneProps) {
  const off = span(t, WAKE + 0.2, RISE + 0.4, easeOut)
  return (
    <Layer scaleX={1 - 0.45 * off} scaleY={1 - 0.45 * off} x={22 * off} origin={[33, FLOOR + 1]}>
      <path d={`M33 ${FLOOR + 1.2} Q32 ${FLOOR - 8} 40 ${FLOOR - 8.6} L50 ${FLOOR - 8.4} Q59 ${FLOOR - 7.6} 58.4 ${FLOOR + 1.2} Z`} fill={BLANKET} />
      <path d={`M40 ${FLOOR - 8.6} Q38.6 ${FLOOR - 3} 39.8 ${FLOOR + 1.2} M48 ${FLOOR - 8.5} Q47 ${FLOOR - 3} 48.2 ${FLOOR + 1.2}`} fill="none" stroke={BLANKET_DARK} strokeWidth="0.9" strokeLinecap="round" />
    </Layer>
  )
}

/** まどから さす 朝の ひかり(日が もう たかい) */
function Sunbeam({ t }: SceneProps) {
  return (
    <path d="M62 43 L92 43 L70 96 L38 96 Z" fill="#fff3b0" opacity={0.2 + wave(t, 2.2) * 0.03} />
  )
}

/** ねぼう の「ぐうぐう」(あたまの 上から のぼる) */
function Snore({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, 0.5, WAKE + 0.1, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={x + p * 8 + Math.sin(p * 7) * 1.2} y={y - p * 12} fontSize={4.2 + i * 1.4 + p * 2.2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

/** まどべ の 小鳥。ちゅんちゅん と ねぼすけを おこす */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 0.4, 1.2, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const note = during(t, 1.3, RISE + 0.6, 0.25)
  const nx = 71 - wave(t, 1.2) * 1.2
  const ny = 33 - ((t * 4) % 5)
  return (
    <>
      <Bird x={lerp(118, 79, arrive)} y={lerp(4, 41.6, arrive) - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.7)) * 0.8 : 0)} t={t} flying={!landed} />
      <g opacity={note} fill="#f07f9e">
        <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
        <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" />
        <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" />
      </g>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const { grip, ...boy } = boyAt(t)
  const rig = personRig(boy)
  const head = rig.world.head
  const holding = t >= GRAB
  const pop = span(t, 0.1, 0.5, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const tapHit = during(t, TAP + 0.05, TAP + 0.5, 0.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={78} />
        <Sunbeam t={t} />
        <Songbird t={t} />
        <Layer scale={pop} origin={[34, FLOOR]}>
          <Futon />
        </Layer>
        {!holding && <Tool kind="stick" end={STICK_END} tip={STICK_TIP} width={2.2} />}
        <Layer opacity={span(t, 0.3, 0.6)}>
          <Person {...boy} tools={holding ? { right: stickSpec(grip) } : undefined} />
          <Snore t={t} x={head[0]} y={head[1] - 6} />
          <Notice x={head[0]} y={head[1] - 2} r={9} show={during(t, NOTICE, WORRY + 0.15, 0.1)} dir={1} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 6} show={during(t, WORRY, WALK_TO, 0.2)} />
          <Sigh x={head[0] - 6} y={head[1] + 5} p={span(t, WORRY, WORRY + 0.8, easeOut)} show={during(t, WORRY, WORRY + 0.8, 0.2)} />
          <Notice x={head[0] + 1} y={head[1] - 6} r={8} show={tapHit} dir={1} />
        </Layer>
        <Blanket t={t} />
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
    { at: 0, label: 'あさ。ふとんで ぐうぐう ねぼう', sound: 'pop' },
    { at: RISE, label: 'もぞもぞ おきて のびを する' },
    { at: NOTICE, label: 'はっ! 日が たかい', sound: 'pop' },
    { at: WALK_FROM, label: 'つえの ところへ あるく' },
    { at: TAP, label: 'つえで 自分に ぽん!', sound: 'pop' },
    { at: PLANT, label: 'もう ねぼう しない。わるい くせを あらためる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '改 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
