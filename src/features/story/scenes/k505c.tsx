/*
 * 停(とまる): 雨の日、おばあさんが バスていの こやで たちどまって、バスを まつ。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … おばあさんの かさの え(てもとから、うしろの かた ごし に のびて、かさの てっぺんへ)
 *   2画目(丨)   … おばあさんの からだ と あし
 *   3画目(丶)   … こやの やねの うえの ちいさな あかり
 *   4画目(一)   … こやの やね
 *   5画目(丿)   … やね から さがる バスていの ひょうしきの ぼう
 *   6・7画目    … ひょうしきの いた(わく と しるし の よこ線)
 *   8画目(丨)   … ベンチの せもたれの あし
 *   9画目(一)   … ベンチの せもたれ
 *   10画目(一)  … ベンチの ざめん
 *   11画目(亅)  … ベンチの まんなかの あし
 *
 * ながれ
 *   こやが たつ → 雨が ふりだす → かさを さした おばあさんが、ぬれながら いそいで くる
 *   → こやの よこで たちどまって まわりを きょろきょろ(ふあん)
 *   → 「はっ」 バスが こえと ともに ちかづく → ほっと にっこり
 *   → ほね が ひかって、絵が うすくなり、字「停」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, Notice, Person, Rain, Sigh, walk, type Expression } from '../sceneFigures'

const CHAR = '停'

/** くぎり の時間(秒) */
const COME = 1.0
const STOP = 3.4
const NOTICE = 4.9
const BUS = 5.1
const SMILE = 6.2
const INK = 6.7
const DONE = 10.2
const DURATION = 11

const GROUND = 95
/** おばあさん が たつ x(こし)。からだ が 2画目に のる */
const STAND_X = 26.6
const HEIGHT = 54
/** こし から てもと(かさの え を にぎる ところ)までの ずれ。てもと は 1画目の 書きおわり あたり */
const HAND_DX = -16
const HAND_Y = 58
/** え の むき(てもと から てっぺん への ずれ)。1画目の むき に そろえる */
const POLE_DX = 22.5
const POLE_DY = -40.3

const ROOF = '#c9573e'
const WALL = '#efe3cc'
const WOOD = '#b5834f'
const SIGN = '#3d8fd6'

/** こや。やね・ひょうしき・ベンチ が 下から じゅんに できる */
function Hut({ t }: SceneProps) {
  const base = span(t, 0, 0.5, backOut)
  const roof = span(t, 0.25, 0.75, backOut)
  const sign = span(t, 0.5, 0.95, backOut)
  return (
    <>
      <ellipse cx="68" cy="97.4" rx={30 * base} ry="2.6" fill="#000000" opacity="0.1" />
      {/* おくの かべ(線の わく は つけない) */}
      <Layer scaleY={base} origin={[68, 96]}>
        <rect x="47" y="26" width="42" height="70" rx="1.5" fill={WALL} opacity="0.85" />
        <Bone char={CHAR} n={8} color={WOOD} width={3.2} />
        <Bone char={CHAR} n={9} color={WOOD} width={4} />
        <Bone char={CHAR} n={10} color={WOOD} width={4.6} />
        <Bone char={CHAR} n={11} color={WOOD} width={4} />
      </Layer>
      <Layer scale={sign} origin={[56, 24]}>
        <Bone char={CHAR} n={5} color="#6d6d78" width={2.2} />
        <Bone char={CHAR} n={6} color={SIGN} width={5} />
        <Bone char={CHAR} n={7} color="#ffffff" width={2} />
      </Layer>
      <Layer scale={roof} origin={[67, 23]}>
        <Bone char={CHAR} n={4} color={ROOF} width={5.4} />
        <Bone char={CHAR} n={3} color="#ffd24a" width={4} />
      </Layer>
    </>
  )
}

/** おばあさん が かさを さした まま あるき、たちどまる。まわりを みて、バスに ほっとする */
function personAt(t: number) {
  const w = walk(t, { from: 128, to: STAND_X, start: COME, end: STOP, build: 'elder', height: HEIGHT, armSwing: 12 })
  const x = w.x
  const hand: readonly [number, number] = [x + HAND_DX, HAND_Y]
  // たちどまって きょろきょろ(あたま を すこし ふる)→ バスを 見つけて まっすぐ
  const look = t >= STOP && t < NOTICE ? wave(t - STOP, 1.3) : 0
  const face: Expression = t < STOP ? 'worried' : t < NOTICE ? 'worried' : t < SMILE ? 'surprised' : 'smile'
  const pose = { ...w.pose, rightArm: { to: hand }, head: 4 - look * 3 - (t >= NOTICE ? 4 : 0) }
  return { plan: { ...w, y: GROUND, pose }, face, hand }
}

/** かさ。え は てもと から 1画目の むき に のび、てっぺんに ひらいた かさ */
function Umbrella({ hand, tilt }: { readonly hand: readonly [number, number]; readonly tilt: number }) {
  const [hx, hy] = hand
  const tx = hx + POLE_DX
  const ty = hy + POLE_DY
  // え の むき(まうえ から の かたむき)
  const angle = (Math.atan2(POLE_DX, -POLE_DY) * 180) / Math.PI + tilt
  return (
    <>
      <path d={`M${hx} ${hy} L${tx} ${ty}`} stroke="#7a5230" strokeWidth="1.4" strokeLinecap="round" />
      <path d={`M${hx} ${hy} q-1.6 3.2 -3.6 1.6`} fill="none" stroke="#7a5230" strokeWidth="1.4" strokeLinecap="round" />
      <g transform={`translate(${tx} ${ty}) rotate(${angle})`}>
        <path d="M-15 0 Q-14 -12 0 -13.4 Q14 -12 15 0 Q11.2 -2.4 7.5 0 Q3.8 -2.4 0 0 Q-3.8 -2.4 -7.5 0 Q-11.2 -2.4 -15 0 Z" fill="#e8627a" />
        <path d="M-7.5 0 Q-6.2 -8 0 -13.4 Q6.2 -8 7.5 0 Z" fill="#f59ab0" opacity="0.8" />
        <circle cx="0" cy="-13.9" r="0.9" fill="#7a5230" />
      </g>
    </>
  )
}

/** バス。ひだり から ゆっくり ついて、とまる(さいごは まえ の はんぶん だけ 見える) */
function Bus({ t }: SceneProps) {
  const p = span(t, BUS, BUS + 1.3, easeOut)
  if (p <= 0) return null
  const front = -16 + 28 * p
  const bounce = (1 - p) * Math.abs(wave(t, 0.3)) * 0.5
  const wheel = (x: number) => (
    <g key={x}>
      <circle cx={x} cy="94" r="4.2" fill="#3a3a44" />
      <circle cx={x} cy="94" r="1.8" fill="#bdbdc8" />
      <path d={`M${x} 94 l${Math.cos(front * 0.5) * 3} ${Math.sin(front * 0.5) * 3}`} stroke="#3a3a44" strokeWidth="0.9" />
    </g>
  )
  return (
    <g transform={`translate(${front} ${95 - bounce}) scale(0.7) translate(0 -95)`}>
      <ellipse cx="-18" cy="98" rx="22" ry="1.8" fill="#000000" opacity="0.12" />
      <rect x="-40" y="68" width="40" height="27" rx="4" fill="#f2a93a" />
      <rect x="-40" y="86" width="40" height="3" fill="#d98a1e" />
      {[-36, -26, -16].map((x) => (
        <rect key={x} x={x} y="72" width="7.5" height="8.5" rx="1.4" fill="#cfeaf8" />
      ))}
      <path d="M-7 72 L-1 72 Q0 72 0 73 L0 87 L-7 87 Z" fill="#cfeaf8" />
      <circle cx="-2.4" cy="91.4" r="1.5" fill="#fff6c0" />
      {wheel(-31)}
      {wheel(-9)}
    </g>
  )
}

/** バスの あかり。ちかづく ときだけ ひだり から ひかる */
function Headlight({ t }: SceneProps) {
  const show = during(t, BUS - 0.1, BUS + 1.4, 0.2)
  if (show <= 0) return null
  return <circle cx="10" cy="89" r={5 + wave(t, 0.5) * 0.5} fill="#fff6c0" opacity={show * 0.35} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const { plan, face, hand } = personAt(t)
  const head = [plan.x, GROUND - HEIGHT + 4] as const
  const rain = span(t, 0.2, 1.2)
  const sway = t >= STOP ? wave(t, 1.6) * 1.5 : 0
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={mix(t, 0, 1.2, 0, 1)} />
        <Rain t={t} amount={rain} ground={97} />
        <Hut t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.1)}>
          <Umbrella hand={hand} tilt={sway} />
          <Person {...plan} look={LOOKS.grandma} face={face} />
          <Sigh x={head[0] - 8} y={head[1] + 4} p={span(t, SMILE, SMILE + 0.9, easeOut)} show={during(t, SMILE, SMILE + 0.9, 0.2)} />
          <Notice x={head[0] - 9} y={head[1] - 8} r={3} show={during(t, NOTICE, BUS + 0.9, 0.15)} />
        </Layer>
        <Headlight t={t} />
        <Bus t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'バスていの こやが たつ。雨が ふりだす', sound: 'pop' },
    { at: COME, label: 'かさを さした おばあさんが いそぐ' },
    { at: STOP, label: 'こやの よこで たちどまって まつ', sound: 'pop' },
    { at: BUS, label: 'バスが きた。ほっと する' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '停 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
