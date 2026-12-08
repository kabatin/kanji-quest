/*
 * 仲(なか): ふたりの まんなかに ともだちが はいって、手を つなぐ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … 左がわの 子(ひだりの ともだち)。あたま から あし まで
 *   3画目(丨)    … ひだりの 子 と 主役 が つないだ 手 の あたり(はこの ひだり)
 *   4画目(コ)    … 主役の 上を こえる つないだ うで の 道(はこの 上と みぎ)
 *   5画目(一)    … つないだ 手 の たかさ(はこの した)
 *   6画目(丨)    … まんなかに はいった 主役の からだ(あたま から あし まで)
 *   (絵は 字の 形に むりに 合わせない。人は ふつうの 大きさで、手を つなぐ ところが 字の まんなかに 来る)
 *
 * ながれ
 *   ふたりの 子が、はなれた まま 手を のばして さびしそう
 *   → むこうから 主役の 子が あるいてきて、ふたりの まんなかに はいる
 *   → りょうてを ぎゅっと つなぐ。みんな にっこり、ハートが ふわり
 *   → つないだ 手を ゆらして ぴょんぴょん → ほね が ひかり、絵が うすくなって 字「仲」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Flower, Hearts, LOOKS, mixLimb, Person, Question, walkDepth, type Expression, type Point } from '../sceneFigures'

const CHAR = '仲'

/** くぎり の時間(秒) */
const FRIENDS = 0.3
/** 主役が うしろから あるきはじめる */
const COME = 1.9
/** まんなかに ついて、手を つなぐ */
const JOIN = 3.7
const CLASP = 4.4
const INK = 5.9
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
const HEIGHT = 44
/** ひだり・みぎ の ともだち と、主役の x(こし)。ひだりの 子 は 1・2画目 の 上、主役 は 6画目 の 上 */
const LEFT_X = 29
const MID_X = 67
const RIGHT_X = 92
/** 手を つなぐ ところ(はこの ひだり・みぎ)。かた の すこし 下 の たかさ */
const HAND_Y = 68
const LEFT_HANDS: Point = [48, HAND_Y]
const RIGHT_HANDS: Point = [80, HAND_Y]

/** ふたり が はなれた まま のばす 手(とどかない)。つないだら そこへ */
function reachFor(side: 'left' | 'right', t: number): ReturnType<typeof mixLimb> {
  // とどかない ので、うで を まっすぐ よこへ のばして ゆらす(外むき は + )
  const lonely = { swing: 78 + wave(t, 1.6) * 4, bend: 6 }
  const target = side === 'left' ? LEFT_HANDS : RIGHT_HANDS
  const hold = span(t, JOIN, CLASP, easeInOut)
  const bounce = Math.sin(Math.max(0, t - CLASP) * 7) * 2.2 * span(t, CLASP, CLASP + 0.4) * (1 - span(t, INK - 0.5, INK))
  return mixLimb(lonely, { to: [target[0], target[1] + bounce] as Point }, hold)
}

function friendFace(t: number): Expression {
  if (t < COME + 0.6) return 'sad'
  if (t < JOIN) return 'surprised'
  return t < CLASP ? 'smile' : 'joy'
}

/** ひだり の ともだち。みぎ(主役の ほう)へ 手を のばす。ひだりの手(画面の みぎ)で つなぐ */
function LeftFriend({ t }: SceneProps) {
  const pop = span(t, FRIENDS, FRIENDS + 0.5, backOut)
  if (pop <= 0) return null
  const hop = Math.abs(wave(t - CLASP, 0.6)) * 1.8 * during(t, CLASP + 0.2, INK - 0.3, 0.2)
  return (
    <Layer scale={pop} origin={[LEFT_X, GROUND]}>
      <Person x={LEFT_X} y={GROUND} facing="front" height={HEIGHT} look={{ ...LOOKS.girl, top: CLOTHES.red.top }} face={friendFace(t)} gaze={0.8} lift={hop} pose={{ leftArm: reachFor('left', t), head: -3 }} />
    </Layer>
  )
}

/** みぎ の ともだち。ひだり へ 手を のばす。みぎの手(画面の ひだり)で つなぐ */
function RightFriend({ t }: SceneProps) {
  const pop = span(t, FRIENDS + 0.15, FRIENDS + 0.65, backOut)
  if (pop <= 0) return null
  const hop = Math.abs(wave(t - CLASP - 0.15, 0.6)) * 1.8 * during(t, CLASP + 0.2, INK - 0.3, 0.2)
  return (
    <Layer scale={pop} origin={[RIGHT_X, GROUND]}>
      <Person x={RIGHT_X} y={GROUND} facing="front" height={HEIGHT} look={{ ...LOOKS.boy, top: CLOTHES.blue.top }} face={friendFace(t)} gaze={-0.8} lift={hop} pose={{ rightArm: reachFor('right', t), head: 3 }} />
    </Layer>
  )
}

/** 主役。うしろ から てまえ へ あるいて きて、ふたりの まんなかで りょうてを つなぐ */
function Hero({ t }: SceneProps) {
  if (t < COME) return null
  const walking = walkDepth(t, { from: [MID_X, 79], to: [MID_X, GROUND], start: COME, end: JOIN - 0.3, height: 30, toHeight: HEIGHT })
  const arrived = t >= JOIN - 0.3
  const hold = span(t, JOIN, CLASP, easeInOut)
  const bounce = Math.sin(Math.max(0, t - CLASP) * 7) * 2.2 * span(t, CLASP, CLASP + 0.4) * (1 - span(t, INK - 0.5, INK))
  // ひだり(画面)の 手 は ひだりの 子 と、みぎ(画面)の 手 は みぎの 子 と
  const armL = mixLimb({ swing: 6, bend: 6 }, { to: [LEFT_HANDS[0], LEFT_HANDS[1] + bounce] as Point }, hold)
  const armR = mixLimb({ swing: 6, bend: 6 }, { to: [RIGHT_HANDS[0], RIGHT_HANDS[1] + bounce] as Point }, hold)
  const face: Expression = t < JOIN - 0.3 ? 'normal' : t < CLASP ? 'smile' : 'joy'
  const hop = Math.abs(wave(t - CLASP - 0.07, 0.6)) * 1.8 * during(t, CLASP + 0.2, INK - 0.3, 0.2)
  const pose = arrived ? { rightArm: armL, leftArm: armR } : walking.pose
  return <Person {...walking} look={{ ...LOOKS.student, top: CLOTHES.yellow.top }} build="child" face={face} lift={hop} pose={pose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flap = mix(t, 0, 4, 0, 1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={8} y={98} grow={span(t, 0.2, 0.9, backOut)} />
        <Flower x={104} y={99} grow={span(t, 0.3, 1.0, backOut)} />
        <LeftFriend t={t} />
        <RightFriend t={t} />
        <Hero t={t} />
        <Question x={60} y={52} show={during(t, FRIENDS + 0.9, COME + 0.7, 0.25)} t={t} />
        <Hearts t={t} x={MID_X} y={40} show={during(t, CLASP, INK - 0.2, 0.3)} />
        <Bird x={112 - flap * 26} y={14 + Math.sin(flap * 5) * 2} t={t} flying facing="left" />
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
    { at: 0, label: 'ふたりの 子が はなれて さびしそう', sound: 'pop' },
    { at: COME, label: 'ともだちが あるいてくる' },
    { at: JOIN, label: 'ふたりの まんなかに はいって 手を つなぐ', sound: 'pop' },
    { at: CLASP, label: 'みんな にっこり なかよし' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '仲 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
