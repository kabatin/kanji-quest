/*
 * 危(あぶない): 高い がけの 上に 子どもが のぼって しまい、下で おかあさんが 「おりておいで」と よぶ。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … がけの 上に 立つ 子の せなか(あたま の うしろ から かた へ ななめに)
 *   2画目(コ)  … その 子の あたま(うえ)と かた
 *   3画目(一)  … がけの てっぺん(子が 立っている ところ)
 *   4画目(丨)  … がけの ひだりの かべ
 *   5・6画目   … がけの 下で 見上げて まねく おとなの からだ(だいたい の 場所)
 *
 * ながれ
 *   がけが せりあがる → 子が うれしそうに がけの 上を あるいてくる
 *   → ふちから 下を のぞくと 小石が ころがって おちる → 子は こわく なる
 *   → 下から おかあさんが かけつけて 「おりておいで」と 手まねき
 *   → 子は しゃがんで ほっと する → ほね が ひかって、絵が うすくなり、字「危」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, shade, Sigh, Sweat, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '危'

/** くぎり の時間(秒) */
const CHILD_COME = 0.7
const EDGE = 3.0
/** 小石が おちる */
const PEBBLE = 3.3
const MOM_COME = 2.3
const MOM_HERE = 4.1
const TURN = 4.4
const CALL = 4.9
const SQUAT = 6.0
const RELIEF = 6.9
const INK = 7.8
const DONE = 10.4
const DURATION = 11

const GROUND = 96.5
/** がけの てっぺん(草の 上)。子の 足もと */
const TOP = 37
const CHILD_X = 44
const CHILD_HEIGHT = 33
const MOM_X = 58
const MOM_HEIGHT = 48

const ROCK = PALETTE.rock
const ROCK_DARK = shade(PALETTE.rock, 0.22)

function Cliff({ t }: SceneProps) {
  // がけが 下から せりあがる
  const rise = span(t, 0, 0.8, backOut)
  return (
    <Layer scaleY={rise} origin={[54.5, 98]}>
      {/* みぎの はしら(がけの おく の 岩)。おかあさん は この まえを とおる */}
      <path d="M99 44 L109 44 V99 H96 Q99 70 99 44 Z" fill={ROCK_DARK} />
      {/* ひだりの かべ(4画目)。下が すこし ひろがる */}
      <path d="M9 99 Q13 96 14 90 L16 70 L18 40 L33 40 L31 70 L30 99 Z" fill={ROCK} />
      <path d="M15 92 l3 -6 l-1 -7 M25 50 l-2 7 l2 6" fill="none" stroke={ROCK_DARK} strokeWidth="1.2" strokeLinecap="round" />
      {/* てっぺん(3画目)。ひさしの ように でている */}
      <path d="M12 37 H112 V46.5 Q60 49 12 46.5 Z" fill={ROCK} />
      <path d="M12 46.5 Q60 49 112 46.5 V44.5 Q60 47 12 44.5 Z" fill={ROCK_DARK} />
      {/* 上の 草 */}
      <path d="M12 38.5 Q12 36 15 36 H112 V38.6 Q60 40.4 12 38.5 Z" fill={PALETTE.leaf} />
      <path d="M20 36 l1.4 -2.4 l1.4 2.4 M70 36 l1.2 -2.2 l1.2 2.2 M92 36 l1.2 -2 l1.2 2" fill="none" stroke={PALETTE.leafDark} strokeWidth="0.9" strokeLinecap="round" />
    </Layer>
  )
}

/** 主役の 子。あるいてくる → ふちで 下を のぞく → こわい → おかあさんを みる → しゃがんで ほっと */
function childProps(t: number) {
  const w = walk(t, { from: 124, to: CHILD_X, start: CHILD_COME, end: EDGE, build: 'child', height: CHILD_HEIGHT, step: 11 })
  const turn = turnAround(t, TURN, 'left', 'right')
  const peek = span(t, EDGE, EDGE + 0.5, easeOut)
  // こわくて ぶるぶる(ふちで のぞいた あと〜おかあさんが よぶ まで)
  const shake = during(t, PEBBLE + 0.3, SQUAT, 0.2) * wave(t, 0.14)
  const base = { ...w.pose, head: peek * 12 * (1 - span(t, TURN, TURN + 0.4)), torso: peek * 8 * (1 - span(t, TURN, TURN + 0.4)) }
  const facing = t < TURN ? ('left' as const) : ('right' as const)
  const crouch = span(t, SQUAT, SQUAT + 0.6, easeInOut)
  const pose = crouch > 0 ? mixPose(base, posture('squat', facing), crouch) : base
  const face: Expression = t < PEBBLE + 0.2 ? 'smile' : t < RELIEF ? 'worried' : 'smile'
  const gazeY = t < EDGE ? 0 : t < RELIEF ? 1 : 0
  return { ...w, ...turn, y: TOP, lean: shake * 1.5, pose, face, gazeY }
}

/** おかあさん。かけつけて、見上げて「おりておいで」と 手まねき */
function momProps(t: number) {
  const w = walk(t, { from: 124, to: MOM_X, start: MOM_COME, end: MOM_HERE, build: 'adult', height: MOM_HEIGHT, step: 14 })
  const arrive = span(t, MOM_HERE, MOM_HERE + 0.4)
  const beckon = span(t, CALL, CALL + 0.4, easeOut) * (1 - span(t, RELIEF, RELIEF + 0.5))
  // てまねき: うでを まえ上へ のばして、ひじで おいでおいで
  const arm = (phase: number) => mixLimb({ swing: 8, bend: 10 }, { swing: 96, bend: 28 + wave(t + phase, 0.7) * 22 }, beckon)
  const open = span(t, RELIEF, RELIEF + 0.5)
  const pose = t < MOM_HERE ? w.pose : { leftArm: mixLimb(arm(0), { swing: 70, bend: 25 }, open), rightArm: mixLimb(arm(0.35), { swing: 70, bend: 25 }, open), head: -10 * arrive }
  const face: Expression = t < MOM_HERE ? 'normal' : t < RELIEF ? 'worried' : 'smile'
  return { ...w, facing: 'left' as const, y: GROUND, pose, face, gazeY: t < MOM_HERE ? 0 : -1 }
}

/** ふちから おちる 小石。おちて、つちけむり */
function Pebble({ t }: SceneProps) {
  const p = span(t, PEBBLE, PEBBLE + 0.75)
  if (p <= 0 || p >= 1) return null
  const x = 29 + p * 6
  // はじめは ふちを ころがり、あとは まっすぐ おちる(だんだん はやく)
  const y = TOP - 1.4 + p * p * (GROUND - TOP)
  return (
    <>
      <circle cx={x} cy={y} r="1.5" fill="#9a8878" />
      <circle cx={x - 0.4} cy={y - 0.4} r="0.7" fill="#c3b5a6" />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const child = childProps(t)
  const mom = momProps(t)
  const childHead = personRig(child).world.head
  const momHead = personRig(mom).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flight = span(t, 0.8, 4.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[94, 14]} clouds={[]} />
        {/* ちいさな 鳥が がけの うえを とんでいく */}
        <Bird x={118 - flight * 130} y={26 + Math.sin(flight * 9) * 2} t={t} flying facing="left" size={0.5} />
        <Cliff t={t} />
        <Pebble t={t} />
        <Dust x={36} y={GROUND} p={span(t, PEBBLE + 0.75, PEBBLE + 1.5)} reach={5} />
        <Person {...child} look={LOOKS.boy} />
        <Sweat t={t} x={childHead[0] + 6} y={childHead[1] - 4} show={during(t, PEBBLE + 0.5, SQUAT, 0.2)} dir={1} />
        <Sigh x={childHead[0] + 4} y={childHead[1] + 3} p={span(t, RELIEF, RELIEF + 0.7, easeOut)} show={during(t, RELIEF, RELIEF + 0.7, 0.15)} dir={1} />
        <Person {...mom} look={LOOKS.woman} />
        <Notice x={momHead[0]} y={momHead[1] - 2} r={5} show={during(t, MOM_HERE, MOM_HERE + 0.6, 0.15)} dir={-1} />
        <Hearts t={t} x={(childHead[0] + momHead[0]) / 2} y={mix(t, RELIEF, RELIEF + 1, 56, 52)} show={during(t, RELIEF + 0.4, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'たかい がけが せりあがる', sound: 'pop' },
    { at: CHILD_COME, label: '子どもが がけの 上を あるいてくる' },
    { at: EDGE, label: 'ふちから 下を のぞくと、小石が おちる', sound: 'pop' },
    { at: MOM_HERE, label: 'おかあさんが かけつける' },
    { at: CALL, label: '「おりて おいで」と まねく' },
    { at: RELIEF, label: '子は しゃがんで ほっと する' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '危 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
