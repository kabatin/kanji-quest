/*
 * 増(ふえる): 子どもが すなばで、すなを バケツで はこんで どんどん かさね、すなやまが 大きく なる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(土) … 左がわ。子どもの どう と あし(2画目)、足もとの すな
 *   4〜14画目(曽)  … 右がわ。かさなって 大きく なった すなやま(上の だん・まんなかの だん・下の だん)
 *   (すなやまは 1つの 山。字の 画と だいたい 同じ 場所・同じ 大きさに 育つ)
 *
 * ながれ
 *   すなばに ちいさな すなやま。子どもが「もっと 大きく したい!」と バケツで すなを すくう
 *   → もちあげて、やまの しゃめんへ ざざっと あける(やまが 1だん たかく なる)
 *   → 3かい くりかえす(さいごは 汗を かいて ふんばる)
 *   → 見あげるほど 大きな やまに なって 子どもは 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「増」が のこる
 *
 * 人は Person。バケツは held(てまえの 手 と むこうの 手 の あいだ)に わたす。
 * すなやま・すなつぶ・すなばの わく は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bucket, LOOKS, mixLimb, Person, personRig, Sweat, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '増'

/** くぎり の時間(秒) */
const START = 1.0
/** 1かい(すくう → はこぶ → あける → もどる)の 長さ */
const TRIP = 1.5
const TRIPS = 3
const CHEER = START + TRIP * TRIPS + 0.3
const INK = 6.6
const DONE = 9.6
const DURATION = 10.3

const GROUND = 96
const KID_X = 27
const KID_HEIGHT = 44

/** すなやま の まんなか と、はじめ・おわり の 高さ */
const PILE_X = 68
const PILE_H0 = 13
const PILE_STEP = [17, 17, 19] as const
const SAND = '#efd493'
const SAND_DARK = '#d9b975'
const SAND_LIGHT = '#f8e5b4'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 1かい の中の 時刻(0〜1)で バケツの 場所 */
const SCOOP: Pt = [41, 90]
const CARRY: Pt = [45, 69]
const DUMP: Pt = [51, 62]

/** n かい目 の、バケツを あける 時刻 */
const dumpAt = (n: number): number => START + n * TRIP + TRIP * 0.66

/** バケツ の 場所 と かたむき(度)。つかっていない ときは すなの上に おいてある */
function bucketAt(t: number): { readonly at: Pt; readonly tilt: number; readonly full: number } {
  const n = Math.min(TRIPS - 1, Math.max(0, Math.floor((t - START) / TRIP)))
  if (t < START || t >= START + TRIPS * TRIP) return { at: SCOOP, tilt: 0, full: 0 }
  const u = (t - START) / TRIP - n
  const lift = span(u, 0.22, 0.5, easeInOut)
  const toDump = span(u, 0.5, 0.62, easeInOut)
  const back = span(u, 0.86, 1, easeInOut)
  const out: Pt = lerpPt(lerpPt(SCOOP, CARRY, lift), DUMP, toDump)
  const at = lerpPt(out, SCOOP, back)
  const tilt = 72 * span(u, 0.62, 0.74, easeOut) * (1 - span(u, 0.8, 0.9))
  // すなを いれて いる あいだ(すくい おわり → あける)だけ すなが 入っている
  const full = span(u, 0.1, 0.22) * (1 - span(u, 0.66, 0.72))
  return { at, tilt, full }
}

/** すなやま の 高さ(1かい あけるごとに ぐんと 高くなる) */
function pileHeight(t: number): number {
  return PILE_STEP.reduce((h, step, n) => h + step * span(t, dumpAt(n) + 0.1, dumpAt(n) + 0.6, easeOut), PILE_H0)
}

/** すなやま。1つの なだらかな 山。かさねた あとの すじ(だん)も 見える */
function Pile({ t }: SceneProps) {
  const h = pileHeight(t)
  const half = 10 + h * 0.5
  const top = GROUND - h
  const x0 = PILE_X - half
  const x1 = PILE_X + half
  const body = `M${x0} ${GROUND} C${PILE_X - half * 0.6} ${GROUND} ${PILE_X - half * 0.42} ${top + 0.5} ${PILE_X} ${top} C${PILE_X + half * 0.42} ${top + 0.5} ${PILE_X + half * 0.6} ${GROUND} ${x1} ${GROUND} Z`
  const shade = `M${PILE_X + 1} ${top + 0.3} C${PILE_X + half * 0.42} ${top + 0.5} ${PILE_X + half * 0.6} ${GROUND} ${x1} ${GROUND} L${PILE_X + 2} ${GROUND} Z`
  return (
    <>
      <path d={body} fill={SAND} />
      <path d={shade} fill={SAND_DARK} opacity="0.6" />
      {/* 1かい ごとに かさなった 道すじ(あけた ところ から すべった あと) */}
      {PILE_STEP.slice(0, TRIPS - 1).map((_, n) => {
        const k = span(t, dumpAt(n) + 0.3, dumpAt(n) + 0.7)
        if (k <= 0) return null
        const hh = PILE_H0 + PILE_STEP.slice(0, n + 1).reduce((a, b) => a + b, 0)
        const y = GROUND - hh * 0.92
        const w = Math.max(0, half * (1 - (hh * 0.92) / h) * 0.7)
        return <path key={n} d={`M${PILE_X - w} ${y + 1.2} Q${PILE_X} ${y - 2.4} ${PILE_X + w} ${y + 1.2}`} fill="none" stroke={SAND_DARK} strokeWidth="0.9" strokeLinecap="round" opacity={0.75 * k} />
      })}
      <path d={`M${PILE_X - half * 0.35} ${top + h * 0.28} q${half * 0.1} -${h * 0.1} ${half * 0.2} -${h * 0.04}`} fill="none" stroke={SAND_LIGHT} strokeWidth="1.1" strokeLinecap="round" />
    </>
  )
}

/** すなばの わく と すな(子どもは すなの上に 立つ) */
function Sandbox() {
  return (
    <>
      <rect x="-2" y="92" width="113" height="20" fill={SAND} />
      <path d="M-2 94 Q20 92.4 40 94 T80 94 T112 93.4" fill="none" stroke={SAND_LIGHT} strokeWidth="1.1" opacity="0.8" />
      <rect x="-2" y="89.6" width="113" height="3.6" rx="1" fill="#b9824f" />
      <rect x="-2" y="89.6" width="113" height="1.2" fill="#d4a070" />
      <rect x="-2" y="101" width="113" height="8" fill={SAND_DARK} opacity="0.45" />
    </>
  )
}

/** バケツを あけた とき に ざざっと こぼれる すなつぶ。やまの しゃめんに おちる */
function Grains({ t }: SceneProps) {
  const pile = pileHeight(t)
  return (
    <>
      {Array.from({ length: TRIPS }, (_, n) =>
        Array.from({ length: 9 }, (_, i) => {
          const p = span(t, dumpAt(n) + i * 0.035, dumpAt(n) + i * 0.035 + 0.32)
          if (p <= 0 || p >= 1) return null
          const sx = DUMP[0] + 6 + (i % 3) * 1.2
          const sy = DUMP[1] + 4
          // しゃめんに あたる 高さ(その ときの すなやまの 左の はんぶん)
          const endY = GROUND - Math.max(PILE_H0, pile) * 0.62 + (i % 3) * 1.4
          const ex = PILE_X - (10 + pile * 0.5) * 0.7 + (i % 4) * 2.4
          return <circle key={`${n}-${i}`} cx={lerp(sx, ex, p)} cy={lerp(sy, endY, p * p)} r="0.9" fill={SAND_DARK} />
        }),
      )}
    </>
  )
}

/** バケツ(すなが 入っている とき は ふちから すなが もりあがる) */
function SandBucket({ t }: SceneProps) {
  const b = bucketAt(t)
  return (
    <Layer rotate={b.tilt} origin={b.at}>
      <Bucket x={b.at[0]} y={b.at[1]} width={9.4} />
      {b.full > 0 && <ellipse cx={b.at[0]} cy={b.at[1] - 4.2} rx={4} ry={1.2 + b.full * 0.6} fill={SAND} opacity={b.full} />}
    </Layer>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): PersonProps {
  const b = bucketAt(t)
  const hold = t >= START - 0.1 && t < START + TRIPS * TRIP
  const grip: Pt = [b.at[0] - 4.2, b.at[1] - 1]
  const grip2: Pt = [b.at[0] + 0.6, b.at[1] - 1]
  const hang: Limb = { swing: 4, bend: 8 }
  const cheer = span(t, CHEER, CHEER + 0.35, easeInOut)
  const up: Limb = { swing: 128, bend: 8 }
  const arm = (to: Pt): Limb => mixLimb(mixLimb(hang, { to }, hold ? span(t, START - 0.1, START + 0.2) * (1 - span(t, START + TRIPS * TRIP - 0.1, START + TRIPS * TRIP + 0.2)) : 0), up, cheer)
  const u = ((t - START) / TRIP) % 1
  const bow = hold ? 22 * during(u, -0.1, 0.34, 0.12) * (1 - cheer) : 0
  const lastTrip = t >= START + 2 * TRIP && t < START + TRIPS * TRIP
  const jump = Math.sin(span(t, CHEER + 0.1, CHEER + 0.7) * Math.PI) * 3
  const face = t >= CHEER ? 'joy' : lastTrip ? 'strain' : hold ? 'smile' : 'normal'
  return {
    x: KID_X,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'right',
    look: LOOKS.boy,
    face,
    lift: jump,
    gazeY: t >= CHEER ? 0 : 0.4,
    pose: { rightArm: arm(grip2), leftArm: arm(grip), torso: bow + (lastTrip ? 4 : 0), head: t >= CHEER ? -4 * cheer : 4 },
  }
}

/** ほし もの: 空に 小鳥(すなやまを 見おろして とぶ) */
function Swallow({ t }: SceneProps) {
  const p = span(t, 2.0, 5.4)
  if (p <= 0 || p >= 1) return null
  return <path d={`M0 0 q2 -2 4 0 q2 -2 4 0`} fill="none" stroke="#6b7a8f" strokeWidth="0.8" strokeLinecap="round" transform={`translate(${112 - p * 124} ${14 + Math.sin(p * 9) * 3})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const pop = span(t, 0, 0.5, backOut)
  const lastTrip = t >= START + 2 * TRIP && t < START + TRIPS * TRIP
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={90} />
        <Sandbox />
        <Layer scale={pop} origin={[PILE_X, GROUND]}>
          <Pile t={t} />
        </Layer>
        <Person {...kid} held={<SandBucket t={t} />} />
        <Grains t={t} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 4} show={during(t, START + 2 * TRIP + 0.3, START + 3 * TRIP, 0.2) * (lastTrip ? 1 : 0)} />
        <Swallow t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'すなばに ちいさな すなやま', sound: 'pop' },
    { at: START, label: 'バケツに すなを すくう' },
    { at: dumpAt(0), label: 'やまに ざざっと あける', sound: 'pop' },
    { at: dumpAt(1), label: 'もう1かい。やまが たかく なる', sound: 'pop' },
    { at: CHEER, label: '大きな やまに なった! 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '増 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
