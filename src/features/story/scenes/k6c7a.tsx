/*
 * 決(きめる): かわいた たんぼを 見て、男の子が「よし」と きめて、ダムの せきを きる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(、) … 左うえの 山に ふる 雨の すじ(ななめに おちる ふたすじ)
 *   3画目        … 池の 左がわ、水が たまる きし の あたり(ななめの 線 は だいたい)
 *   4・5画目     … 子どもの あたまの 上で ふりあげた スコップ と、その えの よこ線
 *   6画目        … 子どもの 体 と、せきを きる スコップ・つちてい の ななめ線(左下へ)
 *   7画目        … せきを きって あふれ出た 水が、たんぼへ ながれこむ ななめの すじ
 *   ぜんぶ 「だいたい 同じ 場所・同じ むき」 で、人や 水の かたちは ゆがめない
 *
 * ながれ
 *   かわいた たんぼ(なえが しおれている)に、男の子が あせを かきながら やってくる
 *   → 山に 雨が ふり、池に 水が たまる。子どもは 見上げて「はっ」と 気づく(池の 水を たんぼへ!)
 *   → スコップを とって「えいっ」と せきを きる(2かい)。つちが とび、水が どっと ながれる
 *   → 水が たんぼに ひろがり、なえが 立ちあがる。子どもは とびあがって よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「決」が のこる
 *
 * 人は Person。あるきは walk。スコップ は 手に もつ ぼう(tools の stick)に、先の は(ブレード)を 場面で 足す。
 * 池・せき・たんぼ は 一回きり の 物なので、この場面の 中で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixColor, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Rain, Sweat, Tool, walk, type Limb, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '決'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.9
const ARRIVE_TO = 2.5
const RAIN_FROM = 2.7
const RAIN_TO = 5.6
const NOTICE = 3.2
const GRAB = 4.15
const HIT1 = 5.0
const HIT2 = 5.75
const FLOW = 5.85
const RELEASE = 6.3
const JOY = 6.5
const INK = 7.7
const DONE = 10.8
const DURATION = 11.6

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const rad = (deg: number): number => (deg * Math.PI) / 180

/** きまった時間に きまった 値 を通り、あいだ を なめらかに つなぐ */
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

/* ───── ばしょ ───── */
const GROUND = 96
const KID_X = 70
const KID_HEIGHT = 44
/** たんぼの ひょうめん(なえ の ねもと)。てまえ は ここより 下 */
const PADDY_TOP = 92
/** せき(つちの ダム)の 上の高さ。右の かた と 左の かた の x */
const DAM_TOP = 66
const DAM_L = 46
const DAM_R = 52
/** せきを きった あとの そこ(これ より 水が 下には 行かない) */
const NOTCH_FLOOR = 88
/** 池の 水の たかさ: ためる(さいだい)・のこり */
const POND_FULL = 72.2
const POND_EMPTY = 90

/* ───── スコップ(ほそい ぼう + 先の は)───── */
const SHOVEL_LEN = 24
const SHOVEL_STEEL = '#9aa3ad'
const SHOVEL_EDGE = '#6f7883'
/** 立てかけた とき: 手の もつ 場所 と むき */
const LEAN_HAND: Pt = [63, 70]
const LEAN_ANGLE = 104

interface ShovelKey {
  readonly h: Pt
  readonly a: number
}
const blendShovel = (a: ShovelKey, b: ShovelKey, k: number): ShovelKey => ({ h: [lerp(a.h[0], b.h[0], k), lerp(a.h[1], b.h[1], k)], a: lerp(a.a, b.a, k) })

/** スコップ の うごき: とる → ふりあげる → えいっ → ふりあげる → えいっ → もどす */
const SWING: readonly (readonly [number, ShovelKey])[] = [
  [GRAB, { h: LEAN_HAND, a: LEAN_ANGLE }],
  [4.55, { h: [64, 56], a: -60 }],
  [4.65, { h: [64, 56], a: -60 }],
  [HIT1, { h: [62, 64], a: 128 }],
  [5.1, { h: [62, 64], a: 128 }],
  [5.4, { h: [64, 56], a: -60 }],
  [5.45, { h: [64, 56], a: -60 }],
  [HIT2, { h: [62, 64], a: 128 }],
  [5.9, { h: [62, 64], a: 128 }],
  [RELEASE, { h: LEAN_HAND, a: LEAN_ANGLE }],
]

const shovelAt = (t: number): ShovelKey => keyed(t, SWING, blendShovel)
const shovelTip = ({ h, a }: ShovelKey): Pt => [h[0] + Math.cos(rad(a)) * SHOVEL_LEN, h[1] + Math.sin(rad(a)) * SHOVEL_LEN]

/** スコップ の は(さきっぽ)。tip が 先、a は ぼう の むき(度) */
function Blade({ tip, a }: { readonly tip: Pt; readonly a: number }) {
  const dx = Math.cos(rad(a))
  const dy = Math.sin(rad(a))
  const nx = -dy
  const ny = dx
  const p = (back: number, side: number): string => `${(tip[0] - dx * back + nx * side).toFixed(2)} ${(tip[1] - dy * back + ny * side).toFixed(2)}`
  return (
    <g>
      <path d={`M${p(7, 1.4)} L${p(3.4, 3.6)} Q${p(-0.6, 3)} ${p(-1.2, 0)} Q${p(-0.6, -3)} ${p(3.4, -3.6)} L${p(7, -1.4)} Z`} fill={SHOVEL_STEEL} stroke={SHOVEL_EDGE} strokeWidth="0.5" strokeLinejoin="round" />
      <path d={`M${p(6, 0)} L${p(1, 0)}`} stroke={SHOVEL_EDGE} strokeWidth="0.5" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

/** 立てかけた スコップ(つかう まえ と、つかった あと) */
function LeaningShovel() {
  const tip = shovelTip({ h: LEAN_HAND, a: LEAN_ANGLE })
  return (
    <>
      <Tool kind="stick" end={[LEAN_HAND[0] + 0.4, LEAN_HAND[1] - 1]} tip={tip} width={1.3} />
      <Blade tip={tip} a={LEAN_ANGLE} />
    </>
  )
}

/* ───── 池・せき ───── */

/** 池の 水の たかさ: 雨で たまり、せきを きると へる */
function pondLevel(t: number): number {
  const filled = mix(t, RAIN_FROM + 0.3, 4.8, POND_EMPTY, POND_FULL, easeOut)
  return filled + mix(t, FLOW, FLOW + 1.9, 0, 11, easeOut)
}

/** 3画目の 線 にそった きし の x(水面 の たかさ から) */
const bankX = (y: number): number => 18 + (y - 63) * 0.2

/** 左の 山の おか と 池の きし。きし の 線 は 3画目 */
function Hill() {
  return (
    <>
      <path d="M0 110 L0 62 Q10 60 18 63 Q21 82 25 99 L25 110 Z" fill={PALETTE.soil} />
      <path d="M0 62 Q10 59.4 18 63" fill="none" stroke={PALETTE.grass} strokeWidth="3.4" strokeLinecap="round" />
    </>
  )
}

function Pond({ t }: SceneProps) {
  const level = pondLevel(t)
  const left = bankX(level) - 0.5
  // 水面 は ゆっくり ゆれる
  const wob = (x: number): number => level + Math.sin(x * 0.6 + t * 4) * 0.35
  return (
    <>
      <path d={`M${left} ${wob(left)} L${(left + 46) / 2} ${wob(20)} L46 ${wob(46)} L46 99 L25 99 Z`} fill={PALETTE.water} />
      <path d={`M${left + 1} ${wob(left) + 1.6} Q${(left + 46) / 2} ${wob(24) + 1.2} 46 ${wob(46) + 1.6}`} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />
    </>
  )
}

/** せきを きった ふかさ(0 〜 1)。えいっ と ふりおろす たびに ふかく なる */
function cutDepth(t: number): number {
  return 0.45 * span(t, HIT1 - 0.04, HIT1 + 0.12, easeOut) + 0.55 * span(t, HIT2 - 0.04, HIT2 + 0.15, easeOut)
}

/** せき(つちの ダム)。まんなかが きれて、そこが 水の とおる みち */
function Dam({ cut }: { readonly cut: number }) {
  const floor = lerp(DAM_TOP, NOTCH_FLOOR, cut)
  return (
    <>
      <path d={`M36 99.5 Q39.5 72 41.5 ${DAM_TOP} L${DAM_L} ${DAM_TOP} L${DAM_L} ${floor} L${DAM_R} ${floor} L${DAM_R} ${DAM_TOP} L54 ${DAM_TOP} Q57 76 61 ${PADDY_TOP} L61 99.5 Z`} fill={PALETTE.soil} />
      <path d={`M38.4 82 Q39.6 74 41 70 M56 74 Q58 80 59 86`} fill="none" stroke={PALETTE.soilDark} strokeWidth="0.9" strokeLinecap="round" opacity="0.55" />
      <path d={`M42 ${DAM_TOP - 0.6} L${DAM_L} ${DAM_TOP - 0.6} M${DAM_R} ${DAM_TOP - 0.6} L54 ${DAM_TOP - 0.6} Q55.6 ${DAM_TOP + 3} 56.6 ${DAM_TOP + 8}`} fill="none" stroke={PALETTE.grass} strokeWidth="2.2" strokeLinecap="round" opacity={1 - cut * 0.6} />
    </>
  )
}

/** せきから あふれる 水(みぞ から 下へ すべりおちる) */
function Gush({ t }: SceneProps) {
  const open = span(t, FLOW, FLOW + 0.3, easeOut)
  if (open <= 0) return null
  const cut = cutDepth(t)
  const y = lerp(DAM_TOP, NOTCH_FLOOR, cut) - 1.6
  const w = 5.2 * open * (1 - 0.35 * span(t, 7.6, 9, easeOut))
  const d = `M${DAM_L - 3} ${y} L${DAM_R} ${y + 0.4} Q56 ${y + 3} 60 ${PADDY_TOP + 1}`
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={d} stroke={PALETTE.water} strokeWidth={w} />
      <path d={d} stroke={PALETTE.waterLight} strokeWidth={w * 0.28} strokeDasharray="2.4 3" strokeDashoffset={-t * 14} opacity="0.9" />
    </g>
  )
}

/** つちの かたまり が とぶ(スコップ が 入った しゅんかん) */
function Clods({ t, at }: { readonly t: number; readonly at: number }) {
  const p = span(t, at, at + 0.55)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill={PALETTE.soilDark} opacity={1 - p * p}>
      {[-1, 0.2, 1].map((v, i) => (
        <circle key={v} cx={49 + v * 7 * p - 2} cy={80 - (10 - 14 * p) * p * 1.6 + i} r={1.5 - i * 0.2} />
      ))}
    </g>
  )
}

/* ───── たんぼ ───── */
const PADDY_X0 = 60
/** 水が たんぼの よこ へ ひろがる さき(x) */
const waterFront = (t: number): number => lerp(PADDY_X0 - 2, 118, span(t, FLOW + 0.15, FLOW + 1.8, easeOut))
/** なえが 水に ふれる 時刻 */
const wetAt = (x: number): number => FLOW + 0.15 + ((x - PADDY_X0) / (118 - PADDY_X0)) * 1.4
const SEEDLING_XS: readonly number[] = [65, 71, 77, 83, 89, 95, 101, 107, 113]
const DRY_COLOR = '#b59a3f'

/** なえ の 1ぽん。しおれて(k = 0)、水で 立ちあがる(k = 1)。side は しおれる むき */
function Seedling({ x, k, side, h }: { readonly x: number; readonly k: number; readonly side: 1 | -1; readonly h: number }) {
  const color = mixColor(DRY_COLOR, PALETTE.leafDark, k)
  const tip: Pt = [x + side * lerp(h * 0.95, h * 0.18, k), PADDY_TOP - lerp(h * 0.3, h, k)]
  const mid: Pt = [x + side * lerp(h * 0.15, h * 0.05, k), PADDY_TOP - h * 0.8 * lerp(0.9, 1, k)]
  return <path d={`M${x} ${PADDY_TOP + 0.6} Q${mid[0]} ${mid[1]} ${tip[0]} ${tip[1]}`} fill="none" stroke={color} strokeWidth="1.15" strokeLinecap="round" />
}

function Paddy({ t }: SceneProps) {
  const front = waterFront(t)
  const wet = span(t, FLOW + 0.2, FLOW + 1.8)
  return (
    <>
      <rect x={PADDY_X0 - 1} y={PADDY_TOP} width={120} height={20} fill="#c4915f" />
      {/* ひびわれ(水が くると きえる) */}
      <g stroke={PALETTE.soilDark} strokeWidth="0.7" strokeLinecap="round" fill="none" opacity={0.7 * (1 - wet)}>
        <path d="M60 97 l3 3 l-1 4 M74 99 l-3 3 l2 4 M88 96 l3 2 l3 -2 M100 100 l-2 4 M68 105 l4 -1" />
      </g>
      {/* 水(さきが のびて ひろがる) */}
      <rect x={PADDY_X0 - 1} y={PADDY_TOP + 0.6} width={Math.max(0, front - PADDY_X0 + 1)} height={20} fill={PALETTE.water} opacity="0.85" />
      <path d={`M${PADDY_X0 + 2} ${PADDY_TOP + 3.2} L${Math.max(PADDY_X0 + 2, front - 3)} ${PADDY_TOP + 3.2}`} stroke={PALETTE.waterLight} strokeWidth="0.7" strokeLinecap="round" strokeDasharray="3 4" strokeDashoffset={-t * 8} opacity={wet * 0.8} />
      {SEEDLING_XS.map((x, i) => {
        const k = span(t, wetAt(x), wetAt(x) + 0.55, backOut)
        return (
          <g key={x}>
            <Seedling x={x} k={Math.min(1, k)} side={i % 2 === 0 ? 1 : -1} h={9.6} />
            <Seedling x={x + 1.7} k={Math.min(1, k)} side={i % 2 === 0 ? -1 : 1} h={8.4} />
          </g>
        )
      })}
    </>
  )
}

/* ───── 雨 ───── */

/** 左の 山に ふる 雨の 太い すじ(1・2画目)。ななめに おちる */
function RainStreaks({ t }: SceneProps) {
  const show = during(t, RAIN_FROM, RAIN_TO, 0.35)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[1, 2].map((n) => {
        const p = (((t * 1.3 + n * 0.37) % 1) + 1) % 1
        return <Bone key={n} char={CHAR} n={n} color={PALETTE.rain} width={1.5} from={p * 0.45} to={p * 0.45 + 0.55} />
      })}
    </g>
  )
}

/* ───── 男の子 ───── */

const HANG: Limb = { swing: 3, bend: 8 }
/** よろこび: 右手は まえ上へ、左手は うしろ上へ(かおに かぶらない) */
const BANZAI: PersonPose = { ...posture('stand', 'left'), rightArm: { swing: 125, bend: 10 }, leftArm: { swing: -140, bend: 8 } }

function kidAt(t: number): PersonProps & { readonly moving: boolean } {
  const walking = walk(t, { from: 128, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const sh = shovelAt(t)
  const armTo = (dx: number, dy: number): Limb => ({ to: [sh.h[0] + dx, sh.h[1] + dy] })
  // スコップ を もつ あいだ は りょううで で にぎる(とる → ふる → もどす)
  const right = keyed<Limb>(t, [[GRAB - 0.3, HANG], [GRAB, armTo(0, 0)], [RELEASE, armTo(0, 0)], [JOY - 0.05, HANG]], mixLimb)
  const left = keyed<Limb>(t, [[GRAB - 0.3, HANG], [GRAB, armTo(1.6, 2.4)], [RELEASE, armTo(1.6, 2.4)], [JOY - 0.05, HANG]], mixLimb)
  // からだ: ふりあげると そりかえり、ふりおろすと おじぎ
  const torso = keyed(t, [[4.4, 0], [4.6, -7], [HIT1, 14], [5.2, 14], [5.42, -7], [HIT2, 14], [5.95, 14], [RELEASE + 0.1, 0]], lerp)
  // 見上げる(山の 雨) → きまる
  const head = keyed(t, [[ARRIVE_TO, 8], [NOTICE - 0.1, 8], [NOTICE + 0.25, -10], [GRAB - 0.1, -10], [GRAB + 0.2, 2], [HIT1, 8], [RELEASE, 4]], lerp)
  const joyK = span(t, JOY, JOY + 0.35, easeInOut)
  const jump = span(t, JOY + 0.1, JOY + 0.7)
  const worked = t >= GRAB && t < RELEASE
  const face: PersonProps['face'] = t < NOTICE ? 'sad' : t < GRAB ? 'surprised' : t < JOY ? (worked ? 'strain' : 'surprised') : 'joy'
  const stand: PersonProps['pose'] = { rightArm: right, leftArm: left, torso, head }
  const pose = t < ARRIVE_TO ? { ...walking.pose, torso: 6, head: 8 } : mixPose(stand, BANZAI, joyK)
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lift: Math.sin(jump * Math.PI) * 4,
    pose,
    tools: worked ? { right: { kind: 'stick', tip: shovelTip(sh) } } : undefined,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const { moving: _moving, ...kid } = kidAt(t)
  const head = personRig(kid).world.head
  const sh = shovelAt(t)
  const worked = t >= GRAB && t < RELEASE
  const overcast = 0.85 * (span(t, 2.2, 3.4) - span(t, RAIN_TO, RAIN_TO + 1.4))
  // 2かい 目で せきが ひらく
  const cut = cutDepth(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // 小鳥が あつさ に ぐったり とんでいく
  const birdP = span(t, 0.5, 2.6)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 14]} clouds={[[70, 20, 0.8]]} overcast={Math.max(0, overcast)} />
        <Pond t={t} />
        <Hill />
        <Paddy t={t} />
        <Dam cut={cut} />
        <Gush t={t} />
        <Rain t={t} amount={0.55 * during(t, RAIN_FROM, RAIN_TO, 0.4)} left={0} right={42} top={8} ground={70} />
        <RainStreaks t={t} />
        <Clods t={t} at={HIT1} />
        <Clods t={t} at={HIT2} />
        <Dust x={49} y={84} p={span(t, HIT2, HIT2 + 0.5)} reach={9} />
        {!worked && t < RELEASE && <LeaningShovel />}
        {t >= RELEASE && <LeaningShovel />}
        <Person {...kid} />
        {worked && <Blade tip={shovelTip(sh)} a={sh.a} />}
        <Sweat t={t} x={head[0] + 7} y={head[1] - 5} show={during(t, ARRIVE_FROM + 0.3, ARRIVE_TO + 0.4, 0.2)} />
        <Notice x={head[0] - 9} y={head[1] - 6} r={4} show={during(t, NOTICE + 0.1, NOTICE + 0.9, 0.15)} />
        {birdP > 0 && birdP < 1 && <Bird x={-6 + birdP * 125} y={22 - Math.sin(birdP * Math.PI) * 6} t={t} flying facing="right" size={0.9} />}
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
    { at: 0, label: 'かわいた たんぼ と、水を ためた 池', sound: 'pop' },
    { at: ARRIVE_FROM, label: '男の子が あせを かいて やってくる' },
    { at: RAIN_FROM, label: '山に 雨。池に 水が たまる' },
    { at: NOTICE, label: 'はっ! 池の 水を たんぼへ', sound: 'pop' },
    { at: HIT1, label: 'スコップで えいっ と せきを きる', sound: 'pop' },
    { at: FLOW, label: '水が どっと ながれこむ' },
    { at: JOY, label: 'なえが 立って、男の子は とびあがる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '決 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
