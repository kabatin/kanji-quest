/*
 * 益(えき・ます): おさらに 水を 入れすぎて、ざぶざぶ あふれる。(水が ふえる → あふれて ためになる、の いみ)
 *
 * ほね(画と絵の対応)
 *   1・2画目(ハ) … 水が いきおいよく はねて、左右の 上へ とびちる しずく
 *   3画目(一)    … こんもり ふくらんだ 水の もりあがり(てっぺんの 線)
 *   4・5画目     … おさら の ふちを こえて、左右へ 流れおちる 水
 *   6〜9画目(皿)  … おさら の 左の ふち・ふちの 線・まん中の ふくらみ
 *   10画目(一)   … おさらを のせた ひくい 台(だい)
 *
 * ながれ
 *   台に おおきな おさらが ある → 女の子が 水さしを かかえて あるいてくる
 *   → おさらに 水を そそぐ(ちょろちょろ → どんどん。水が たまって ふちまで)
 *   → ふちを こえて こんもり もりあがり、あふれて 左右へ 流れる。女の子は「はっ」と おどろく
 *   → 水さしを おこして 「いれすぎた!」 → ほね が ひかって、絵が うすくなり、字「益」が のこる
 *
 * 人は Person(あるきは walk)。水さし・おさら・水 は この場面の 中で 小さな 関数に して 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, PALETTE, Notice, Person, personRig, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '益'

/** くぎり の時間(秒) */
const WALK_FROM = 0.8
const WALK_TO = 2.3
const TILT = 2.5
const POUR = 2.9
/** 水が ふちまで たまる */
const BRIM = 5.0
/** こんもり もりあがって、あふれる */
const SWELL = 5.0
const OVERFLOW = 5.6
const STOP = 6.7
const INK = 7.5
const DONE = 11.2
const DURATION = 12

type Pt = readonly [number, number]

const BENCH_TOP = 91.5
const BENCH_BOTTOM = 96
const BENCH_LEFT = 15
const BENCH_RIGHT = 96

/* ───── おさら(上から 少し 見おろした 大きな 深いおさら) ───── */
const BOWL_X = 54.5
const RIM_Y = 66
const RIM_RX = 27.5
const RIM_RY = 4.5
const BOWL_BOTTOM = 90
const CREAM = '#f6ead4'
const CREAM_SHADE = '#e4d2b4'
const BLUE_BAND = '#6f9fd8'
const WOOD = '#a5764b'
const WOOD_DARK = '#8c5b3c'

/** 水の たまりぐあい(0 = からっぽ ちかく、1 = ふち まで) */
const filled = (t: number): number => 0.12 + 0.88 * span(t, POUR + 0.3, BRIM, easeInOut)
/** ふち より 上へ もりあがる 高さ */
const swell = (t: number): number => 7.5 * span(t, SWELL, OVERFLOW + 0.5, easeOut) * (1 + wave(t, 0.5) * 0.04)
/** 水面の y(中心) */
const surfaceY = (t: number): number => RIM_Y + (1 - filled(t)) * 5 - swell(t) * 0.9

/* ───── 水さし と 人 ───── */

const rot = (p: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]
}
/** 水さし の 中心から 見た 場所: とって・そこ・くち */
const JUG_HANDLE: Pt = [-8.5, -1]
const JUG_BASE: Pt = [3, 7.2]
const JUG_SPOUT: Pt = [10.4, -6.6]

/** 水さし の ようす(中心の 場所 と かたむき)。あるく あいだは むねの まえ、そそぐ ときは 持ちあげて かたむける */
function jugAt(t: number, personX: number): { readonly c: Pt; readonly tilt: number } {
  const tilt = 60 * span(t, TILT, TILT + 0.6, easeInOut) * (1 - span(t, STOP, STOP + 0.55, easeInOut))
  const lift = span(t, TILT - 0.1, TILT + 0.5, easeInOut) * (1 - span(t, STOP, STOP + 0.55, easeInOut))
  return { c: [personX + 11 + lift * 6, 70 - lift * 13], tilt }
}
const world = (jug: { readonly c: Pt; readonly tilt: number }, local: Pt): Pt => {
  const r = rot(local, jug.tilt)
  return [jug.c[0] + r[0], jug.c[1] + r[1]]
}

function Jug({ c, tilt, level }: { readonly c: Pt; readonly tilt: number; readonly level: number }) {
  return (
    <Layer x={c[0]} y={c[1]} rotate={tilt} origin={[0, 0]}>
      <path d="M-6.2 -7 Q-7.4 0 -6 6.6 Q0 8.6 6 6.6 Q7.4 0 5.6 -5 L10.6 -7.4 L9.6 -4.6 Q8 -3.4 6.4 -3 L6.2 -7 Z" fill="#e8a14f" />
      <path d="M-6.2 -7 H5.6" stroke="#b97a32" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M-6.4 -2 Q-12 -2 -10.4 3.6 Q-9.4 5.6 -6.6 5" fill="none" stroke="#b97a32" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M-4.4 -3 Q-4.8 1 -4 4.4" fill="none" stroke="#f6c982" strokeWidth="1.1" strokeLinecap="round" />
      {level > 0 && <circle cx="9.6" cy="-6.2" r={0.01} />}
    </Layer>
  )
}

/** 女の子の 場所と かっこう */
function girlAt(t: number): { readonly jug: { readonly c: Pt; readonly tilt: number }; readonly person: PersonProps } {
  const walking = walk(t, { from: -22, to: 9, start: WALK_FROM, end: WALK_TO, build: 'child', height: 44 })
  const jug = jugAt(t, walking.x)
  const hand = (local: Pt): Limb => ({ to: world(jug, local) })
  const pourT = jug.tilt / 60
  const face = t >= STOP + 0.3 ? 'worried' : t >= OVERFLOW - 0.2 ? 'surprised' : t >= POUR ? 'normal' : 'smile'
  return {
    jug,
    person: {
      ...walking,
      y: 96,
      look: LOOKS.girl,
      face,
      gaze: 0,
      gazeY: 0.7 * pourT,
      hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0),
      pose: { ...walking.pose, leftArm: hand(JUG_HANDLE), rightArm: hand(JUG_BASE), torso: 7 * pourT, head: 6 * pourT },
    },
  }
}

/* ───── 水 ───── */

/** 水さし の くち から おさら の 水面 まで 流れる 水 */
function PouringStream({ t, from }: { readonly t: number; readonly from: Pt }) {
  const on = span(t, POUR - 0.1, POUR + 0.2) * (1 - span(t, STOP - 0.05, STOP + 0.25))
  if (on <= 0) return null
  const landX = from[0] + 6.5
  const landY = Math.max(from[1] + 4, surfaceY(t) + 1)
  const drop = (landY - from[1]) * (on < 1 ? on : 1)
  const wob = wave(t, 0.25) * 0.5
  const d = `M${from[0]} ${from[1]} Q${from[0] + 4.6 + wob} ${from[1] + 0.8} ${from[0] + 6.5 * (drop / (landY - from[1]))} ${from[1] + drop}`
  const width = 1.6 + 1.2 * span(t, POUR, BRIM) + 1 * span(t, BRIM - 0.4, SWELL + 0.5)
  return (
    <>
      <path d={d} fill="none" stroke={PALETTE.water} strokeWidth={width} strokeLinecap="round" />
      <path d={d} fill="none" stroke={PALETTE.waterLight} strokeWidth={width * 0.28} strokeLinecap="round" opacity="0.8" transform="translate(-0.3 0)" />
      {on >= 1 && (
        <ellipse cx={landX} cy={landY} rx={3.4 + wave(t, 0.3) * 0.5} ry="1" fill={PALETTE.waterLight} opacity="0.85" />
      )}
    </>
  )
}

/** おさら の 水(うしろの ふち → 水面 → もりあがり) */
function BowlWater({ t }: { readonly t: number }) {
  const f = filled(t)
  const cy = RIM_Y + (1 - f) * 5
  const rx = 26.6 * (0.8 + 0.2 * f)
  const ry = 3.9 * (0.8 + 0.2 * f)
  const h = swell(t)
  const ripple = wave(t, 0.6)
  return (
    <>
      <ellipse cx={BOWL_X} cy={cy} rx={rx} ry={ry} fill={PALETTE.water} />
      <ellipse cx={BOWL_X - 6} cy={cy - 0.5} rx={rx * 0.45} ry={ry * 0.4} fill={PALETTE.waterLight} opacity={0.35 + 0.15 * ripple} />
      {h > 0.2 && (
        <>
          {/* ふちを こえて ふくらんだ 水(てっぺんが 3画目) */}
          <path d={`M${BOWL_X - 26.6} ${RIM_Y} Q${BOWL_X - 24} ${RIM_Y - h * 2.2} ${BOWL_X} ${RIM_Y - h * 1.7} Q${BOWL_X + 24} ${RIM_Y - h * 2.2} ${BOWL_X + 26.6} ${RIM_Y} Q${BOWL_X} ${RIM_Y + 5} ${BOWL_X - 26.6} ${RIM_Y} Z`} fill={PALETTE.water} />
          <path d={`M${BOWL_X - 18} ${RIM_Y - h * 1.1} Q${BOWL_X - 8} ${RIM_Y - h * 1.5} ${BOWL_X + 2} ${RIM_Y - h * 1.5}`} fill="none" stroke={PALETTE.waterLight} strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
        </>
      )}
    </>
  )
}

/** ふちを こえた 水が おさら の 外がわ を 流れおちる(4・5画目) */
function Overflow({ t }: { readonly t: number }) {
  const p = span(t, OVERFLOW, OVERFLOW + 0.9, easeOut)
  if (p <= 0) return null
  const left = `M${BOWL_X - 26} ${RIM_Y - 1} Q${BOWL_X - 29} ${RIM_Y + 14} ${BOWL_X - 15} ${BOWL_BOTTOM - 1}`
  const right = `M${BOWL_X + 26} ${RIM_Y - 1} Q${BOWL_X + 29} ${RIM_Y + 14} ${BOWL_X + 15} ${BOWL_BOTTOM - 1}`
  return (
    <>
      {[left, right].map((d) => (
        <g key={d}>
          <path d={d} pathLength={1} strokeDasharray={`${p} 1`} fill="none" stroke={PALETTE.water} strokeWidth="3.2" strokeLinecap="round" />
          <path d={d} pathLength={1} strokeDasharray={`${p} 1`} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
        </g>
      ))}
    </>
  )
}

/** 台の 上に ひろがる みずたまり と、台の はしから ぽたぽた おちる しずく */
function Puddle({ t }: { readonly t: number }) {
  const grow = span(t, OVERFLOW + 0.6, STOP + 1.2, easeOut)
  if (grow <= 0) return null
  const w = 22 * grow
  const drip = (x: number, start: number) => {
    const p = ((t - start) % 0.7) / 0.7
    if (t < start) return null
    return <ellipse key={x} cx={x} cy={BENCH_BOTTOM - 0.5 + p * 3} rx="0.9" ry="1.3" fill={PALETTE.water} opacity={1 - p * 0.4} />
  }
  return (
    <>
      <ellipse cx={BOWL_X - 18} cy={BENCH_TOP + 1.2} rx={w * 0.9} ry="1.5" fill={PALETTE.water} />
      <ellipse cx={BOWL_X + 18} cy={BENCH_TOP + 1.2} rx={w * 0.9} ry="1.5" fill={PALETTE.water} />
      {drip(BENCH_LEFT + 3, OVERFLOW + 2)}
      {drip(BENCH_RIGHT - 3, OVERFLOW + 2.4)}
    </>
  )
}

/** いきおいよく はねる しずく(1・2画目): もりあがりの 左右 から 上へ とびちる */
function Splashes({ t }: { readonly t: number }) {
  return (
    <>
      {[-1, 1].map((side) =>
        [0, 1, 2].map((i) => {
          const start = SWELL + 0.5 + i * 0.28 + (side > 0 ? 0.12 : 0)
          const p = span(t, start, start + 0.9)
          if (p <= 0 || p >= 1 || t > STOP + 0.2) return null
          // うえへ とんで、おちてくる(放物線)
          const x = BOWL_X + side * (14 + p * (12 + i * 5))
          const y = RIM_Y - 7 - 28 * (1 - Math.pow(2 * p - 1, 2)) * (0.7 + i * 0.15)
          return <path key={`${side}-${i}`} d="M0 -1.8 Q1.5 0.5 0 1.6 Q-1.5 0.5 0 -1.8 Z" fill={PALETTE.water} transform={`translate(${x} ${y}) rotate(${side * (p * 60 - 25)})`} />
        }),
      )}
    </>
  )
}

/** 台と おおきな おさら */
function BowlAndBench({ t }: { readonly t: number }) {
  const pop = span(t, 0.05, 0.6, backOut)
  return (
    <Layer scale={pop} origin={[BOWL_X, BENCH_BOTTOM]}>
      {/* ひくい 台(10画目) */}
      <rect x={BENCH_LEFT} y={BENCH_TOP} width={BENCH_RIGHT - BENCH_LEFT} height={BENCH_BOTTOM - BENCH_TOP} rx="1.4" fill={WOOD} />
      <rect x={BENCH_LEFT} y={BENCH_TOP} width={BENCH_RIGHT - BENCH_LEFT} height="1.6" rx="0.8" fill="#c79264" />
      <ellipse cx={BOWL_X} cy={BENCH_TOP + 0.4} rx="27" ry="1.6" fill={WOOD_DARK} opacity="0.5" />
      {/* おさら の あし と からだ */}
      <rect x={BOWL_X - 17} y={BOWL_BOTTOM - 1.5} width="34" height={BENCH_TOP - BOWL_BOTTOM + 2} rx="1" fill={CREAM_SHADE} />
      <path d={`M${BOWL_X - RIM_RX} ${RIM_Y} Q${BOWL_X - RIM_RX + 1} ${BOWL_BOTTOM - 3} ${BOWL_X - 13} ${BOWL_BOTTOM} L${BOWL_X + 13} ${BOWL_BOTTOM} Q${BOWL_X + RIM_RX - 1} ${BOWL_BOTTOM - 3} ${BOWL_X + RIM_RX} ${RIM_Y} Z`} fill={CREAM} />
      <path d={`M${BOWL_X - 24.6} ${RIM_Y + 9} Q${BOWL_X} ${RIM_Y + 15} ${BOWL_X + 24.6} ${RIM_Y + 9}`} fill="none" stroke={BLUE_BAND} strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
      <path d={`M${BOWL_X - 22} ${RIM_Y + 4} Q${BOWL_X - 22} ${RIM_Y + 14} ${BOWL_X - 16} ${BOWL_BOTTOM - 3}`} fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
      {/* ふち と なか */}
      <ellipse cx={BOWL_X} cy={RIM_Y} rx={RIM_RX} ry={RIM_RY} fill={CREAM_SHADE} />
      <ellipse cx={BOWL_X} cy={RIM_Y + 0.4} rx={RIM_RX - 1.2} ry={RIM_RY - 0.8} fill="#cdb894" />
      <BowlWater t={t} />
      {/* ふち の てまえがわ だけ、水の 上に かさねる */}
      <path d={`M${BOWL_X - RIM_RX} ${RIM_Y} Q${BOWL_X} ${RIM_Y + 2 * RIM_RY} ${BOWL_X + RIM_RX} ${RIM_Y}`} fill="none" stroke={CREAM} strokeWidth="1.8" strokeLinecap="round" />
      <Overflow t={t} />
    </Layer>
  )
}

/** あおぞら を とぶ 小鳥(おどろいて とびさる) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 0.4, 3.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const { person, jug } = girlAt(t)
  const head = personRig(person).world.head
  const spout = world(jug, JUG_SPOUT)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const girl = <Person {...person} held={<Jug c={jug.c} tilt={jug.tilt} level={1} />} />
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[84, 14, 0.7]]} />
        <BowlAndBench t={t} />
        <Songbird t={t} />
        <Puddle t={t} />
        <Splashes t={t} />
        <PouringStream t={t} from={spout} />
        {girl}
        <Notice x={head[0] + 7} y={head[1] - 9} r={4} show={during(t, OVERFLOW - 0.1, OVERFLOW + 0.9, 0.15)} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, STOP + 0.3, STOP + 1.4, 0.2)} />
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
    { at: 0, label: '台の 上に おおきな おさら', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が 水さしを もって やってくる' },
    { at: POUR, label: 'おさらに 水を そそぐ', sound: 'pop' },
    { at: BRIM, label: 'どんどん たまって、ふちまで' },
    { at: OVERFLOW, label: 'あっ! あふれた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '益 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
