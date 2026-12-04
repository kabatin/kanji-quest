/*
 * 対(むかいあう): ふたりが てがみを 手に もって、むかいあう。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)  … 左の 女の子の あたま(てっぺん)
 *   2画目(一)  … 左の 女の子が まえへ さし出した うで(てがみを もつ 手)
 *   3・4画目   … 左の 女の子の 立った あし(だいたい の むき)
 *   5画目(一)  … 右の 男の子が さし出した うで(てがみを うける 手)
 *   6画目(丨)  … 右の 男の子の からだ(あたま から あし まで)
 *   7画目       … 右の 男の子の もう 1本の 手 のあたり(だいたい)
 *   (左が 文、右が 寸。てがみは 2人の まんなかで つながる)
 *
 * ながれ
 *   左から 女の子、右から 男の子が あるいてくる(女の子は てがみを むねに かかえて どきどき)
 *   → むかいあって 立ちどまる(女の子は もじもじ、男の子は 「え?」)
 *   → 女の子が 思いきって てがみを さし出す → 男の子が 手を のばして うけとる
 *   → ふたりとも にっこり、ハートが ふわっと うかぶ
 *   → ほね が ひかって、絵が うすくなり、字「対」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Person, personRig, Sweat, walk, type Expression, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '対'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 3.0
/** 女の子が てがみを さし出す */
const OFFER = 3.9
/** 男の子が 手を のばして うけとる */
const TAKE = 4.7
const HAPPY = 5.4
const INK = 6.4
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const GIRL_X = 30
const BOY_X = 80
/** 2人の せの たかさ(あたま の てっぺん が 1画目・6画目 の はじまり) */
const GIRL_HEIGHT = 76
const BOY_HEIGHT = 80
/** てがみを わたす 手の 高さ と 場所(2画目・5画目 の 上) */
const HAND_Y = 38
const GIRL_HAND: readonly [number, number] = [51.5, HAND_Y]
const BOY_HAND: readonly [number, number] = [55.5, HAND_Y + 1]

type Pt = readonly [number, number]

function Letter({ x, y, tilt }: { readonly x: number; readonly y: number; readonly tilt: number }) {
  // ふうとう。うらの ふた(三角)と、まんなかの ハートの シール
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <rect x="-5" y="-3.4" width="10" height="6.8" rx="0.9" fill="#fffaf0" stroke="#d9c7a8" strokeWidth="0.5" />
      <path d="M-5 -3 L0 0.6 L5 -3" fill="none" stroke="#d9c7a8" strokeWidth="0.6" strokeLinejoin="round" />
      <circle cx="0" cy="0.6" r="1.1" fill="#ef6f8a" />
    </g>
  )
}

/** 女の子: 左から あるいてきて、てがみを さし出す */
function girlAt(t: number): PersonProps {
  const w = walk(t, { from: GIRL_X - 48, to: GIRL_X, start: WALK_FROM, end: WALK_TO, build: 'teen', height: GIRL_HEIGHT, armSwing: 14 })
  // てがみは むねの まえに かかえる(てがみを もつ のは てまえの 左手)
  const hold: Limb = { to: [GIRL_X + 8, 60] }
  const offer: Limb = { to: GIRL_HAND }
  const arm = mixLimb(hold, offer, span(t, OFFER, OFFER + 0.6, easeInOut))
  const face: Expression = t >= HAPPY ? 'joy' : t >= TAKE ? 'smile' : 'worried'
  const bow = (mix(t, WALK_TO + 0.2, OFFER, 0, 6) + wave(t, 0.5) * 1.5 * during(t, WALK_TO, OFFER, 0.2)) * (1 - span(t, OFFER, OFFER + 0.5))
  return {
    ...w,
    y: GROUND,
    look: LOOKS.studentGirl,
    face,
    gaze: 0,
    pose: { ...w.pose, leftArm: arm, torso: bow, head: t >= OFFER ? 0 : 6 },
    opacity: span(t, WALK_FROM - 0.1, WALK_FROM + 0.1),
  }
}

/** 男の子: 右から あるいてきて、手を のばして てがみを うけとる */
function boyAt(t: number): PersonProps {
  const w = walk(t, { from: BOY_X + 48, to: BOY_X, start: WALK_FROM + 0.1, end: WALK_TO, build: 'teen', height: BOY_HEIGHT, armSwing: 14 })
  const rest: Limb = { swing: 4, bend: 8 }
  const take: Limb = { to: BOY_HAND }
  const arm = mixLimb(rest, take, span(t, TAKE, TAKE + 0.5, easeInOut))
  const face: Expression = t >= HAPPY ? 'joy' : t >= TAKE - 0.4 ? 'smile' : t >= WALK_TO + 0.1 ? 'surprised' : 'normal'
  return {
    ...w,
    y: GROUND,
    look: LOOKS.student,
    face,
    gaze: 0,
    pose: { ...w.pose, rightArm: arm, head: 0 },
    opacity: span(t, WALK_FROM, WALK_FROM + 0.2),
  }
}

/** てがみの 場所。はじめは 女の子の むね、さし出す とちゅう は 女の子の 手、うけとると ふたりの まんなか */
function letterAt(t: number, girlHand: Pt, boyHand: Pt): { readonly x: number; readonly y: number; readonly tilt: number } {
  const took = span(t, TAKE + 0.3, TAKE + 0.6, easeOut)
  const x = girlHand[0] + (boyHand[0] - girlHand[0]) * 0.5 * took + 0.5
  const y = girlHand[1] + (boyHand[1] - girlHand[1]) * 0.5 * took - 3.6
  return { x, y, tilt: -6 + took * 6 + Math.sin(took * Math.PI) * 5 }
}

/** そらを とぶ 小鳥(にぎやかし) */
function Flyer({ t }: SceneProps) {
  const p = span(t, 1.2, 5.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 7) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const girl = girlAt(t)
  const boy = boyAt(t)
  const girlHand = personRig(girl).world.arms.left.end
  const boyHand = personRig(boy).world.arms.right.end
  const letter = letterAt(t, girlHand, boyHand)
  const girlHead = personRig(girl).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={span(t, 0, 0.5)}>
          <Backdrop t={t} />
        </Layer>
        <Flyer t={t} />
        <Person {...girl} />
        <Person {...boy} />
        <Layer opacity={span(t, WALK_FROM, WALK_FROM + 0.2)}>
          <Letter {...letter} />
        </Layer>
        <Sweat t={t} x={girlHead[0] - 8} y={girlHead[1] - 5} show={during(t, WALK_TO - 0.2, OFFER, 0.2)} />
        <Hearts t={t} x={54} y={22 - mix(t, HAPPY, INK, 0, 4)} show={during(t, HAPPY, INK, 0.25)} />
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
    { at: 0, label: 'ふたりが あるいてくる', sound: 'pop' },
    { at: WALK_TO, label: 'むかいあって 立ちどまる' },
    { at: OFFER, label: '女の子が てがみを さし出す', sound: 'pop' },
    { at: TAKE, label: '男の子が 手に とる' },
    { at: HAPPY, label: 'ふたりとも にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '対 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
