/*
 * 所(ところ): いえの とぐちの まえで、おじいさんが おので まきを わる。きまった ところ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … とぐちの 上の よこぎ(はり)
 *   2画目(コ)  … とぐち の ドアの まど の わく(上と 右)
 *   3画目(一)  … まど の した の わく
 *   4画目(丿)  … ドアの ひだりがわ の はしら
 *   5〜8画目(斤) … おの。8画目 は おの の え(さいごに 地面に ついて 立つ)、
 *                  5〜7画目 は その 上の おの の あたま(さいごの ところ は、だいたい の ばしょ)
 *
 * ながれ
 *   とぐち の ある いえ が たつ → おじいさんが おのを かついで あるいてくる
 *   → きりかぶ の 上の まきに おのを ふりおろす(1かい目は はねかえされ、2かい目で ひび、3かい目で ぱかっ)
 *   → まきが 2つに わかれて、まど に あかり が ともり、にっこり。おのを 立てて ひとやすみ
 *   → ほね が ひかって、絵が うすくなり、字「所」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, HANG_ARM, LOOKS, mixLimb, PALETTE, Person, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '所'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.3
/** おのを ふりあげはじめる 時刻(3かい) */
const STARTS = [2.7, 3.9, 5.1] as const // 1かい目は ふりあげた まま まって から おろす
/** ふりあげ に かかる 時間 / とまる 時間 / ふりおろす 時間 */
const RAISE = 0.6
const HOLD = 0.1
const DROP = 0.18
/** おのが まきに あたる 時刻 */
const HITS = STARTS.map((s) => s + RAISE + HOLD + DROP)
const SPLIT = HITS[2]
/** おのを 地面に 立てる */
const PLANT = 6.3
const INK = 7.3
const DONE = 10.7
const DURATION = 11.4

const GROUND = 96
/** おじいさん(こし)の x */
const MAN_X = 66
const MAN_HEIGHT = 54
/** きりかぶ と まき(まんなか の x) */
const STUMP_X = 91
const STUMP_TOP = 87
const LOG_TOP = 75
const LOG_HALF = 3.5
/** おの の え の ながさ。おの の あたま は さきに つく */
const HANDLE = 40

type Pt = readonly [number, number]

const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const along = (k: Pt, deg: number, d: number): Pt => [k[0] + Math.cos((deg * Math.PI) / 180) * d, k[1] + Math.sin((deg * Math.PI) / 180) * d]

/** おの の かたち: K = え の おしり、deg = おしり から あたま への むき(画面の 角度。0 = 右、-90 = 上) */
function Axe({ k, deg }: { readonly k: Pt; readonly deg: number }) {
  const head = along(k, deg, HANDLE)
  return (
    <>
      <path d={`M${k[0]} ${k[1]} L${head[0]} ${head[1]}`} stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" />
      {/* あたま: ローカル x が え の むき、+y が はの むき(まきの ほう) */}
      <g transform={`translate(${head[0]} ${head[1]}) rotate(${deg})`}>
        <rect x="-4.2" y="-2.6" width="7.4" height="5.2" rx="1" fill="#6c7683" />
        <path d="M-4.4 1.6 L3.4 1.6 L5.6 8.6 Q-0.6 10.6 -6.6 8.6 Z" fill="#c4ced8" />
        <path d="M-6.6 8.6 Q-0.6 10.6 5.6 8.6" fill="none" stroke="#eef3f7" strokeWidth="0.8" strokeLinecap="round" />
      </g>
    </>
  )
}

/** 家: かべ・やね・とぐち の ドア */
function Home({ t }: SceneProps) {
  const pop = Math.max(0, backOut(span(t, 0, 0.7)))
  const glow = span(t, SPLIT + 0.3, SPLIT + 1.0)
  return (
    <Layer scale={pop} origin={[30, GROUND]}>
      <rect x="4" y="20" width="52" height="77" rx="1.5" fill={PALETTE.wall} />
      <path d="M1 21 L13 7 H47 L59 21 Z" fill={PALETTE.roof} stroke={PALETTE.roof} strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="37" y="2" width="6" height="8" rx="0.8" fill="#a8523d" />
      {/* ドア */}
      <path d="M19.5 38 L45 37 L45 96 L14.5 96 Z" fill="#b5835a" />
      <path d="M26 64 v28 M35 64 v28" stroke="#9a6c45" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="40.5" cy="76" r="1.5" fill={PALETTE.sun} />
      {/* まど: 夜は つめたい 色、まきが わると あかりが つく */}
      <path d="M20.2 40 L43 38.6 L42.4 56.5 L21.6 58 Z" fill="#9fb4c4" />
      <path d="M20.2 40 L43 38.6 L42.4 56.5 L21.6 58 Z" fill={PALETTE.windowLight} opacity={glow} />
      <path d="M31.6 39.3 V57.2 M21 49 H42.7" stroke="#8a6a4e" strokeWidth="0.8" opacity="0.7" />
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={3.4} />
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={2.6} />
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={2.6} />
      <Bone char={CHAR} n={4} color={PALETTE.bark} width={3} />
    </Layer>
  )
}

/** ふりあげ(0 = おろした、1 = うしろへ ふりあげた)。3かい ぶん を あわせる */
function swingAmount(t: number): number {
  return STARTS.reduce((sum, s, i) => sum + (i === 0 ? 1 : span(t, s, s + RAISE, easeInOut)) * (1 - span(t, s + RAISE + HOLD, s + RAISE + HOLD + DROP, easeIn)), 0)
}

/** まきを わる とき の おの の いち: ふりあげ(a = 1)と、まきに あたる(a = 0) */
const STRIKE_K: Pt = [73, 40.4]
const STRIKE_DEG = 60
const RAISED_K: Pt = [70.2, 40.2]
const RAISED_DEG = -135
const PLANT_K: Pt = [78.8, 97]
const PLANT_DEG = -90

type AxeState = { readonly k: Pt; readonly deg: number; readonly nearGrip: number; readonly farGrip: number }

/** 立てる うごき の うしろ半分(0 → 1) */
const planted2 = (t: number) => span(t, PLANT + 0.4, PLANT + 0.95, easeInOut)

function axeAt(t: number, x: number): AxeState {
  const carry: AxeState = { k: [x + 2, 76], deg: -75, nearGrip: 12, farGrip: 12 }
  const a = swingAmount(t)
  const chop: AxeState = { k: lerpPt(STRIKE_K, RAISED_K, a), deg: lerp(STRIKE_DEG, RAISED_DEG, a), nearGrip: 14, farGrip: 6 }
  const ready = span(t, ARRIVE - 0.2, ARRIVE + 0.4, easeInOut)
  // 立てる とき は、いったん うしろへ もちあげて から、まっすぐ 立てて 地面に つける(よこへ ふりまわさない)
  const lift = span(t, PLANT, PLANT + 0.4, easeInOut)
  const planted = planted2(t)
  const first: AxeState = { k: lerpPt(carry.k, chop.k, ready), deg: lerp(carry.deg, chop.deg, ready), nearGrip: lerp(carry.nearGrip, chop.nearGrip, ready), farGrip: chop.farGrip }
  const up: AxeState = { ...first, k: lerpPt(first.k, RAISED_K, lift), deg: lerp(first.deg, RAISED_DEG, lift) }
  return { k: lerpPt(up.k, PLANT_K, planted), deg: lerp(up.deg, PLANT_DEG, planted), nearGrip: lerp(up.nearGrip, 28, planted), farGrip: up.farGrip }
}

/** おじいさん。おのを かついで あるいて きて、3かい ふって まきを わり、おのを 立てる */
function Grandpa({ t }: SceneProps) {
  const w = walk(t, { from: -22, to: MAN_X, start: WALK, end: ARRIVE, build: 'elder', height: MAN_HEIGHT, armSwing: 10 })
  const axe = axeAt(t, w.x)
  const hand = (grip: number): Pt => along(axe.k, axe.deg, grip)
  const planted = planted2(t)
  const choppingK = span(t, ARRIVE - 0.2, ARRIVE + 0.4, easeInOut) * (1 - planted)
  const a = swingAmount(t)

  // 左の うで が てまえ(右むき)。かつぐ ときは 左だけ で もち、右は あるき の ふり
  const farFree = w.pose.rightArm ?? HANG_ARM
  const farHeld = { to: hand(axe.farGrip) }
  const rightArm = mixLimb(mixLimb(farFree, farHeld, span(t, ARRIVE - 0.2, ARRIVE + 0.4)), HANG_ARM, planted)
  const leftArm = { to: hand(axe.nearGrip) }
  const torsoSwing = (1 - a) * 5 - a * 8
  const torso = lerpTorso(6, torsoSwing, choppingK)
  const pose: PersonPose = { ...w.pose, leftArm, rightArm, torso, head: lerpTorso(8, 6 - a * 10, choppingK) * (1 - planted) }

  const hits = HITS.map((h) => during(t, h - 0.05, h + 0.45, 0.2)).reduce((m, v) => Math.max(m, v), 0)
  const face: Expression = t >= SPLIT + 0.1 ? (planted > 0.3 ? 'smile' : 'joy') : hits > 0.3 || a > 0.5 ? 'strain' : 'worried'
  return (
    <>
      <Person {...w} y={GROUND} pose={pose} face={face} look={LOOKS.elder} held={<Axe k={axe.k} deg={axe.deg} />} />
      <Sweat t={t} x={w.x - 4} y={GROUND - MAN_HEIGHT - 2} show={during(t, ARRIVE + 0.3, SPLIT, 0.3)} />
    </>
  )
}

const lerpTorso = (a: number, b: number, k: number) => lerp(a, b, k)

/** わった まき の 1つ(はんぶん)。pivot を じく に かたむく */
function LogHalf({ side, tilt, open }: { readonly side: -1 | 1; readonly tilt: number; readonly open: number }) {
  const edge = STUMP_X + side * LOG_HALF
  const pivot: Pt = [edge, STUMP_TOP]
  const x0 = side < 0 ? STUMP_X - LOG_HALF : STUMP_X
  return (
    <Layer rotate={side * tilt} origin={pivot} x={side * open}>
      <rect x={x0} y={LOG_TOP} width={LOG_HALF} height={STUMP_TOP - LOG_TOP} fill="#a9744b" />
      <rect x={x0 + (side < 0 ? 0 : LOG_HALF - 0.9)} y={LOG_TOP} width="0.9" height={STUMP_TOP - LOG_TOP} fill="#8c5b3c" />
      <path d={`M${x0} ${LOG_TOP} h${LOG_HALF}`} stroke="#e8c48f" strokeWidth="1.6" strokeLinecap="round" />
    </Layer>
  )
}

/** きりかぶ と まき。3かい目で ぱかっ と われる */
function Firewood({ t }: SceneProps) {
  const crack = span(t, HITS[1], HITS[1] + 0.15)
  const dent = span(t, HITS[0], HITS[0] + 0.1)
  const u = span(t, SPLIT, SPLIT + 0.7, easeOut)
  const split = u > 0
  return (
    <>
      <ellipse cx={STUMP_X} cy="97.6" rx="13" ry="2.4" fill="#000000" opacity="0.1" />
      <path d={`M${STUMP_X - 9} 97 Q${STUMP_X - 8} 91 ${STUMP_X - 10} ${STUMP_TOP + 2} L${STUMP_X + 10} ${STUMP_TOP + 2} Q${STUMP_X + 8} 91 ${STUMP_X + 9} 97 Z`} fill={PALETTE.bark} />
      <ellipse cx={STUMP_X} cy={STUMP_TOP + 1.4} rx="10.4" ry="2.8" fill="#e8c48f" />
      <ellipse cx={STUMP_X} cy={STUMP_TOP + 1.4} rx="6" ry="1.5" fill="none" stroke="#c9985f" strokeWidth="0.6" />
      {split ? (
        <>
          <LogHalf side={-1} tilt={u * 38} open={u * 1.5} />
          <LogHalf side={1} tilt={u * 62} open={u * 3} />
        </>
      ) : (
        <>
          <rect x={STUMP_X - LOG_HALF} y={LOG_TOP + dent * 0.8} width={LOG_HALF * 2} height={STUMP_TOP - LOG_TOP - dent * 0.8} fill="#a9744b" />
          <rect x={STUMP_X + LOG_HALF - 0.9} y={LOG_TOP + dent * 0.8} width="0.9" height={STUMP_TOP - LOG_TOP - dent * 0.8} fill="#8c5b3c" />
          <path d={`M${STUMP_X - LOG_HALF} ${LOG_TOP + dent * 0.8} h${LOG_HALF * 2}`} stroke="#e8c48f" strokeWidth="1.6" strokeLinecap="round" />
          <path d={`M${STUMP_X} ${LOG_TOP + 0.8} v${crack * 10}`} stroke="#5b3a22" strokeWidth="0.9" strokeLinecap="round" />
        </>
      )}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[97, 12]} clouds={[[78, 26, 0.7]]} />
        <Home t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Grandpa t={t} />
        </Layer>
        <Firewood t={t} />
        {HITS.map((h, i) => {
          const p = span(t, h, h + 0.5)
          return p > 0 && p < 1 ? <Dust key={i} x={STUMP_X} y={LOG_TOP + 2} p={p} /> : null
        })}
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
    { at: 0, label: 'とぐち の ある いえ が たつ', sound: 'pop' },
    { at: WALK, label: 'おじいさんが おのを かついで くる' },
    { at: ARRIVE + 0.6, label: 'おのを たかく ふりあげる' },
    { at: HITS[0], label: 'おのを ふりおろす', sound: 'pop' },
    { at: STARTS[1] + RAISE, label: 'もう1かい ふりあげる' },
    { at: SPLIT, label: 'ぱかっ と まきが わかれる', sound: 'pop' },
    { at: PLANT, label: 'まど に あかり。おのを 立てて ひとやすみ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '所 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
