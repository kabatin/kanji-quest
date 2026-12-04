/*
 * 童(わらべ): さとの はらっぱで、子どもが たこあげ。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(立) … そらに あがった たこ。1・2画目 は たこの あたまの ほね、
 *                    3・4画目 は したの りょうがわ、5画目 は 子どもが ひろげた うで の たかさ の よこ線
 *                    (たこが のぼった しゅんかん の かたち。ぴったり は かさならなくて よい)
 *   6〜12画目(里) … 田んぼ(はらっぱ)と 子どもが 立つ 土。10画目 は 子どもの どう と あし
 *
 * ながれ
 *   はらっぱが できる → 子どもが たこを ひいて はしる(たこは ひくく ついてくる)
 *   → たこは ちっとも あがらない。ためいき
 *   → 風が ふいてきて「はっ」。たこが ふわっと そらへ あがる
 *   → 子どもは 見あげて 大よろこび → ほね が ひかって、絵が うすくなり、字「童」が のこる
 *
 * 人は Person。はしりは run。たこ・いと は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Field, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, run, Sigh, Wind, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '童'

/** くぎり の時間(秒) */
const RUN_FROM = 0.9
const RUN_TO = 2.6
const FLOP = 3.4
const GUST = 3.6
const RISE_FROM = 3.9
const RISE_TO = 5.1
const INK = 5.9
const DONE = 9.1
const DURATION = 9.8

const GROUND = 96
const KID_HEIGHT = 44
/** はしりおわった ところ(子どもの こし の x) */
const KID_STOP_X = 64
/** 子どもの 手から たこ の いとまで: 手は 右手 だけが いとを もつ */
const HOLD_LOW: Limb = { swing: 50, bend: 35 }
const HOLD_HIGH: Limb = { swing: 78, bend: 18 }
const CHEER_ARM: Limb = { swing: 112, bend: 8 }

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const rad = (deg: number): number => (deg * Math.PI) / 180

/* ───── 子ども ───── */

function kidAt(t: number): PersonProps {
  const r = run(t, { from: 104, to: KID_STOP_X, start: RUN_FROM, end: RUN_TO, build: 'child', height: KID_HEIGHT })
  const rise = span(t, RISE_FROM, RISE_TO, easeInOut)
  const cheer = span(t, RISE_FROM + 0.4, RISE_TO, easeOut)
  const rightArm = mixLimb(HOLD_LOW, HOLD_HIGH, rise)
  // はしりおわって うなだれる → 風で 見あげる(あたま は - が 見あげる)
  const head = mix(t, RUN_TO, FLOP, 0, 8) * (1 - rise) - rise * 14
  const torso = mix(t, RUN_TO, FLOP, 0, 5) * (1 - rise)
  const face = t >= RISE_FROM + 0.3 ? 'joy' : t >= GUST ? 'surprised' : t >= RUN_TO ? 'sad' : t >= RUN_FROM ? 'strain' : 'normal'
  const leftArm: Limb | undefined = r.moving ? undefined : mixLimb({ swing: 4, bend: 8 }, CHEER_ARM, cheer)
  const moving = r.moving
  return {
    ...r,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lift: r.lift + Math.sin(cheer * Math.PI) * 1.5,
    opacity: span(t, RUN_FROM - 0.4, RUN_FROM - 0.1),
    pose: { ...r.pose, rightArm, ...(leftArm ? { leftArm } : {}), torso: moving ? 6 : torso, head: moving ? 4 : head },
  }
}

/* ───── たこ ───── */

/** たこの 場所・かたむき(ひくい うちは 子どもの うしろで ずるずる、風で そらへ) */
function kitePose(t: number, kidX: number): { readonly at: Pt; readonly angle: number } {
  const trail: Pt = [kidX + 17, 90 + Math.sin(t * 9) * 1.2]
  const lying: Pt = [KID_STOP_X + 16, 91]
  const low = t < RUN_TO ? trail : [lerp(trail[0], lying[0], span(t, RUN_TO, FLOP)), lerp(trail[1], lying[1], span(t, RUN_TO, FLOP))] as Pt
  const rise = span(t, RISE_FROM, RISE_TO, easeOut)
  const wobble = wave(t, 1.3) * 2.2 * rise
  const sky: Pt = [57 + wobble, 25 + wave(t, 1.7) * 0.8]
  const at: Pt = [lerp(low[0], sky[0], rise), lerp(low[1], sky[1], rise) - Math.sin(rise * Math.PI) * 4]
  // ねている とき は よこだおし、あがると まっすぐ
  const angle = lerp(t < RUN_TO ? 75 : 82, wave(t, 1.3) * 6, easeOut(span(t, RISE_FROM, RISE_TO)))
  return { at, angle }
}

/** たこ: ひし形、4つの 色の 面、しっぽ。(0,0)=まんなか */
function Kite({ x, y, angle, t }: { readonly x: number; readonly y: number; readonly angle: number; readonly t: number }) {
  const sway = wave(t, 0.8)
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)})`}>
      {/* しっぽ(したへ ゆれる) */}
      <path d={`M0 8 q${(3 * sway).toFixed(2)} 4 0 8 t0 8`} fill="none" stroke="#f26b6b" strokeWidth="1" strokeLinecap="round" />
      <path d="M0 16 l-2.6 -1.2 l0 2.4 z M0 24 l2.6 -1.2 l0 2.4 z" fill="#ffd24a" />
      <path d="M0 -8 L6 0 L0 8 Z" fill="#f26b6b" />
      <path d="M0 -8 L-6 0 L0 8 Z" fill="#ffd24a" />
      <path d="M0 -8 L6 0 L0 0 Z" fill="#ffffff" opacity="0.35" />
      <path d="M0 -8 V8 M-6 0 H6" stroke="#8c5b3c" strokeWidth="0.6" strokeLinecap="round" />
    </g>
  )
}

/** いと: 手から たこ の まん中 まで。ゆるんでいる うち は たるむ */
function Line({ from, to, slack }: { readonly from: Pt; readonly to: Pt; readonly slack: number }) {
  const mx = (from[0] + to[0]) / 2
  const my = (from[1] + to[1]) / 2 + slack
  return <path d={`M${from[0].toFixed(2)} ${from[1].toFixed(2)} Q${mx.toFixed(2)} ${my.toFixed(2)} ${to[0].toFixed(2)} ${to[1].toFixed(2)}`} fill="none" stroke="#6b5a4a" strokeWidth="0.45" strokeLinecap="round" />
}

/** 風: とおくの 小さな ぽぷらの 葉が ながれる かんじの 小さな 葉 */
function BlownLeaf({ t }: SceneProps) {
  const p = span(t, GUST - 0.1, GUST + 1.8)
  if (p <= 0 || p >= 1) return null
  const x = -6 + p * 120
  const y = 62 - p * 20 + Math.sin(p * 11) * 5
  return <path d="M0 -2.4 Q2.2 0 0 2.4 Q-2.2 0 0 -2.4 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.4" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p * 400).toFixed(0)})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const kite = kitePose(t, kid.x)
  // いとを つなぐ 点(たこの まんなか より 少し 下)
  const knot: Pt = [kite.at[0] - Math.sin(rad(kite.angle)) * 2, kite.at[1] + Math.cos(rad(kite.angle)) * 2]
  const slack = mix(t, RISE_FROM, RISE_TO, 7, 0, easeOut)
  const field = span(t, 0, 0.7, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scaleY={field} origin={[54.5, 96]}>
          <Field x={14} y={80} width={82} depth={10} kind="paddy" grow={field} />
        </Layer>
        <Wind t={t} x={-4} y={40} dir={1} reach={120} color="#8fb0cf" show={during(t, GUST, RISE_TO + 0.6, 0.3)} />
        <BlownLeaf t={t} />
        <Layer opacity={span(t, RUN_FROM - 0.4, RUN_FROM - 0.1)}>
          <Line from={hand} to={knot} slack={slack} />
          <Kite x={kite.at[0]} y={kite.at[1]} angle={kite.angle} t={t} />
          <Person {...kid} />
          <Sigh x={head[0] - 4} y={head[1] + 5} p={span(t, RUN_TO + 0.2, FLOP + 0.3, easeOut)} show={during(t, RUN_TO + 0.2, FLOP + 0.3, 0.15)} dir={-1} />
          <Notice x={head[0]} y={head[1] - 2} r={5} show={during(t, GUST, GUST + 0.6, 0.15)} dir={1} />
        </Layer>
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
    { at: 0, label: 'さとの はらっぱ が できる', sound: 'pop' },
    { at: RUN_FROM, label: '子どもが たこを ひいて はしる' },
    { at: FLOP, label: 'たこは あがらない。ふう', sound: 'pop' },
    { at: GUST, label: '風が ふいてきた!' },
    { at: RISE_FROM, label: 'たこが そらへ! 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '童 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
