/*
 * 要(かなめ・よう): おねえさんが、りょうてを こしに あてて「えっへん」。こしは だいじな ところ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … みせの のれんを かける 木のぼう
 *   2・3画目   … のれんの ぬの(左の ふち と、ぬの の うえの ぬいめ)
 *   4・5画目   … のれんの きれこみ(まん中の 2本)
 *   6画目(一)  … のれんの すそ
 *   7・8画目   … おねえさんの からだ(かたから こし、あし)
 *   9画目(一)  … りょうてを こしに あてた、ひじを はった うで(こしの たかさ)
 *
 * ながれ
 *   みせの のれんが ななめに かかっている → おねえさんが あるいてきて、ぬのを ひっぱって まっすぐに なおす
 *   → のれんが ぴしっと そろう → りょうてを こしに あてて、むねを はって「えっへん」
 *   → ほね が ひかって、絵が うすくなり、字「要」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, byTime, CLOTHES, LOOKS, mixLimb, Notice, PALETTE, Person, Sweat, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '要'

/** くぎり の時間(秒) */
const WALK = 0.9
const TURN = 2.6
/** のれんを ひっぱって なおす */
const PULL = 3.0
const STRAIGHT = 4.0
/** こしに てを あてる */
const HIPS = 4.7
const PROUD = 5.4
const INK = 6.3
const DONE = 9.0
const DURATION = 9.8

const GROUND = 98
const HEIGHT = 58
/** おねえさんの こし(からだ の まんなか)。7・8画目に からだ が のる */
const STAND_X = 55
/** のれんの すその たかさ */
const HEM_Y = 46
/** のれんの うえの かど(ぼう) */
const NOREN_TOP = 17

/** みせの かべ・ゆか・のれんを かける ぼう(1画目) */
function Shop({ t }: SceneProps) {
  const rise = span(t, 0, 0.5, easeOut)
  return (
    <g opacity={rise}>
      <rect x="4" y="6" width="101" height="93" fill={byTime(0, '#f3e4c8', '#e8c9a0', '#8a7a68')} />
      {/* かべの したの 板 */}
      <rect x="4" y="80" width="101" height="19" fill="#d9bd92" />
      {/* ゆか(つちま) */}
      <rect x="0" y="97.5" width="109" height="11.5" fill="#b89c75" />
      <ellipse cx="55" cy="98.2" rx={24} ry="2.6" fill="#000000" opacity="0.1" />
      {/* のれんを かける ぼう(1画目) */}
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={4.2} />
      <circle cx="19" cy="17.6" r="2.4" fill={PALETTE.barkDark} />
      <circle cx="87" cy="13.6" r="2.4" fill={PALETTE.barkDark} />
    </g>
  )
}

/**
 * のれん。はじめは かたほうが さがって ななめ。おねえさんが ひっぱると まっすぐに なる。
 * ひっぱる とき、ぬのは すこし たわむ(ひっぱった 手 の ほうへ)
 */
function Noren({ t }: SceneProps) {
  const straight = span(t, PULL + 0.2, STRAIGHT, easeInOut)
  const drop = span(t, 0.2, 0.8, backOut)
  const tilt = 6.5 * (1 - straight) + wave(t, 0.5) * 0.4 * (1 - straight)
  const settle = Math.sin(span(t, STRAIGHT, STRAIGHT + 0.6) * Math.PI) * 0.7
  return (
    <Layer rotate={tilt} origin={[53, NOREN_TOP]} scaleY={Math.max(0.01, drop) + settle * 0.03}>
      {/* ぬのの みなもと(3まいの はば) */}
      <path d="M22 18 L84.5 14.4 L81 47 Q52 49.5 26 48.8 Z" fill="#3f6fb5" />
      <path d="M22 18 L84.5 14.4 L84 21 L22.4 24.6 Z" fill="#2f5a9c" />
      {/* 左の ふち(2画目) と ぬいめ(3画目) */}
      <Bone char={CHAR} n={2} color="#f4f0e6" width={1.4} />
      <Bone char={CHAR} n={3} color="#f4f0e6" width={1.2} />
      {/* きれこみ(4・5画目): かべの 色が すけて 見える */}
      {[4, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#f3e4c8" width={2.4} />
      ))}
      {/* すそ(6画目) */}
      <Bone char={CHAR} n={6} color="#f4f0e6" width={2.2} />
    </Layer>
  )
}

/** 主役の おねえさん。あるく → まえむき → のれんを ひっぱる → こしに 手 → えっへん */
function personAt(t: number): { readonly person: ReturnType<typeof walk> & { readonly lean: number }; readonly pose: PersonPose; readonly face: Expression; readonly turn: ReturnType<typeof turnAround> | null } {
  const walking = walk(t, { from: STAND_X - 52, to: STAND_X - 2, start: WALK, end: TURN, build: 'adult', height: HEIGHT, armSwing: 18 })
  const pull = span(t, TURN + 0.1, PULL, easeOut)
  const release = span(t, STRAIGHT, HIPS, easeInOut)
  const hips = span(t, HIPS, PROUD, easeInOut)
  // のれんの すそを つまんで ひっぱる → はなして たらす → こしに あてる(ひじは 外へ はる)
  const hang = { swing: 6, bend: 8 }
  const armTo = (hemX: number) => {
    const grab = mixLimb(hang, { to: [hemX, HEM_Y + 2] }, pull)
    return mixLimb(mixLimb(grab, hang, release), { swing: 42, bend: -85 }, hips)
  }
  const pose: PersonPose = { rightArm: armTo(33), leftArm: armTo(77), head: -4 * hips }
  const face: Expression = t < TURN ? 'worried' : t < STRAIGHT ? 'strain' : t < HIPS ? 'surprised' : 'joy'
  return { person: { ...walking, lean: -4 * hips }, pose: t < TURN ? { ...walking.pose, head: 6 } : pose, face, turn: t < TURN ? null : turnAround(t, TURN, 'right', 'front') }
}

/** えっへん の しるし。あたまの よこに ぱっと ひろがる すじ と 「はっ」 */
function Proud({ t }: SceneProps) {
  const show = during(t, PROUD, INK - 0.3, 0.2)
  if (show <= 0) return null
  const p = span(t, PROUD, PROUD + 0.5, easeOut)
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[-1, 1].map((side) => (
        <g key={side}>
          <path d={`M${STAND_X + side * (9 + p * 2)} ${33 - p} l${side * 3.6} -2.2`} />
          <path d={`M${STAND_X + side * (10 + p * 2)} ${39} l${side * 4.2} 0`} />
          <path d={`M${STAND_X + side * (9 + p * 2)} ${45 + p} l${side * 3.6} 2.2`} />
        </g>
      ))}
    </g>
  )
}

/** まどの そとを とぶ 小鳥(にぎやかし) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.2, 4.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={112 - p * 26} y={7 + Math.sin(p * 5) * 2} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const { person, pose, face, turn } = personAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const girlLook = { ...LOOKS.woman, top: CLOTHES.red.top }
  return (
    <>
      <Layer opacity={ink.picture}>
        <Shop t={t} />
        <Songbird t={t} />
        <Noren t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} {...(turn ?? {})} y={GROUND} look={girlLook} face={face} pose={pose} />
          <Sweat t={t} x={STAND_X - 18 + mix(t, WALK, TURN, -20, 0)} y={36} show={during(t, WALK + 0.2, TURN + 0.4, 0.2)} />
          <Notice x={STAND_X + 9} y={30} r={4} show={during(t, STRAIGHT, STRAIGHT + 0.5, 0.15)} dir={1} />
          <Proud t={t} />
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
    { at: 0, label: 'みせの のれんが ななめに かかっている', sound: 'pop' },
    { at: WALK, label: 'おねえさんが あるいてくる' },
    { at: PULL, label: 'のれんの すそを ひっぱって なおす', sound: 'pop' },
    { at: HIPS, label: 'りょうてを こしに あてて「えっへん」', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '要 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
