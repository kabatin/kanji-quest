/*
 * 敗(やぶれる・しっぱい): ぼうで 貝を たたいたら、ぱかっと われて しっぱい。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(貝) … 左の 石の上の 大きな 貝(かいがら)
 *   8〜11画目(攵) … 右がわで ぼうを もった 子。ふりあげた ぼう と、うで・体 が 右がわの 画に あたる
 *                  (ぴったりは 重ならない。だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   石の上に 貝が ぽん と のる → 子が ぼうを もって あるいてくる
 *   → 「ひらくかな?」と 貝を のぞく → ぼうを ふりあげて、こつん!
 *   → 貝に ひびが 入って ぱかっと われる → 子は「あっ」とおどろき、しょんぼり
 *   → ほね が ひかって、絵が うすくなり、字「敗」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Notice, Person, personRig, Question, Sigh, Sweat, walk, mixLimb, LOOKS, type Expression, type Point } from '../sceneFigures'

const CHAR = '敗'

/** くぎり の時間(秒) */
const SHELL_IN = 0.1
const WALK = 1.0
const ARRIVE = 2.5
const RAISE = 3.2
const HIT = 4.0
const SAD = 4.9
const INK = 6.8
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 62
const KID_HEIGHT = 44
/** 石 と 貝 */
const SHELL_X = 27
const STONE_TOP = 78
const SHELL_W = 14
const SHELL_H = 24

/** 手の 場所(ぼうを もつ: たらす・ふりあげる・たたく) */
const CARRY: Point = [KID_X - 4, 80]
const UP: Point = [KID_X - 8, 43]
const STRIKE: Point = [KID_X - 15, 67]
/** ぼうの むき(画面の 角度。0 = 右、90 = 下、180 = 左) */
const ANGLE_CARRY = 105
const ANGLE_UP = 250
const ANGLE_STRIKE = 205
const STICK_LENGTH = 22

/** 石の だい。貝を のせる */
function Stone() {
  return (
    <>
      <ellipse cx={SHELL_X} cy={95.4} rx="25" ry="2.6" fill="#000000" opacity="0.1" />
      <path d={`M${SHELL_X - 22} 95 Q${SHELL_X - 24} ${STONE_TOP + 4} ${SHELL_X - 15} ${STONE_TOP} L${SHELL_X + 15} ${STONE_TOP} Q${SHELL_X + 24} ${STONE_TOP + 4} ${SHELL_X + 22} 95 Z`} fill="#b9b3a8" />
      <path d={`M${SHELL_X - 15} ${STONE_TOP} L${SHELL_X + 15} ${STONE_TOP} Q${SHELL_X + 17} ${STONE_TOP + 2.2} ${SHELL_X + 15} ${STONE_TOP + 3.4} L${SHELL_X - 15} ${STONE_TOP + 3.4} Q${SHELL_X - 17} ${STONE_TOP + 2.2} ${SHELL_X - 15} ${STONE_TOP} Z`} fill="#d3cec4" />
    </>
  )
}

/** 貝の はんぶん(右がわの 形。左は ひっくり返して 使う)。ちょうつがい が 下の まんなか */
const HALF_PATH = `M0 0 L${SHELL_W} 0 Q${SHELL_W + 1} ${-SHELL_H * 0.7} 0 ${-SHELL_H} Z`
const HALF_RIDGES = `M0 0 L${SHELL_W * 0.45} ${-SHELL_H * 0.78} M0 0 L${SHELL_W * 0.85} ${-SHELL_H * 0.5} M0 0 L${SHELL_W * 0.98} ${-SHELL_H * 0.2}`

function ShellHalf({ side, open }: { readonly side: -1 | 1; readonly open: number }) {
  // われると、外がわの すみ を じくに ぱかっと ひらく
  return (
    <Layer scaleX={side} origin={[0, 0]}>
      <Layer rotate={open * 26} origin={[SHELL_W, 0]} x={open * 2.4}>
        <path d={HALF_PATH} fill="#f6cdbd" />
        <path d={HALF_RIDGES} fill="none" stroke="#e29a8a" strokeWidth="1.1" strokeLinecap="round" />
        <path d={`M0 0 L${SHELL_W} 0`} stroke="#e29a8a" strokeWidth="1.4" strokeLinecap="round" />
      </Layer>
    </Layer>
  )
}

/** 貝。たたかれると ゆれて、ひびが 入り、ぱかっと われる */
function Shell({ t }: SceneProps) {
  const pop = span(t, SHELL_IN, SHELL_IN + 0.5, backOut)
  const crack = span(t, HIT, HIT + 0.15)
  const open = span(t, HIT + 0.2, HIT + 0.7, backOut)
  const wobble = Math.sin(span(t, HIT, HIT + 0.6) * Math.PI * 4) * 4 * (1 - span(t, HIT, HIT + 0.6))
  return (
    <Layer x={SHELL_X} y={STONE_TOP} scale={pop} origin={[0, 0]}>
      <Layer rotate={wobble * (1 - open)} origin={[0, 0]}>
        <ShellHalf side={-1} open={open} />
        <ShellHalf side={1} open={open} />
        <path d={`M0 ${-SHELL_H} L-2.4 ${-SHELL_H * 0.72} L1.6 ${-SHELL_H * 0.48} L-1.6 ${-SHELL_H * 0.24} L0 0`} fill="none" stroke="#7a4a3a" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity={crack * (1 - open)} />
      </Layer>
    </Layer>
  )
}

/** われた かけら が 2つ ぴょん と とぶ */
function Chips({ t }: SceneProps) {
  const p = span(t, HIT + 0.1, HIT + 0.9)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p * p}>
      {[-1, 1].map((side) => (
        <path key={side} d="M0 -1.6 L1.8 1.2 L-1.8 1.2 Z" fill="#f6cdbd" transform={`translate(${SHELL_X + side * (6 + p * 9)} ${STONE_TOP - 15 - Math.sin(p * Math.PI) * 9 + p * p * 10}) rotate(${side * p * 300})`} />
      ))}
    </g>
  )
}

/** 子の 場所と ポーズ。あるく → のぞく → ふりあげる → たたく → しょんぼり */
function kidAt(t: number) {
  const walking = walk(t, { from: 122, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  // 左むき に あるく(あるき の 向きは walk が きめる)
  const raise = span(t, RAISE, HIT - 0.05, easeInOut)
  const strike = span(t, HIT - 0.12, HIT, easeIn)
  const slump = span(t, HIT + 0.5, SAD + 0.5, easeInOut)
  const afterHand = mixLimb({ to: STRIKE }, { to: CARRY }, slump)
  const upHand = mixLimb({ to: CARRY }, { to: UP }, raise)
  const hand = t < HIT - 0.12 ? upHand : strike < 1 ? mixLimb({ to: UP }, { to: STRIKE }, strike) : afterHand
  const angle = t < HIT - 0.12 ? mix(t, RAISE, HIT - 0.05, ANGLE_CARRY, ANGLE_UP, easeInOut) : strike < 1 ? mix(strike, 0, 1, ANGLE_UP, ANGLE_STRIKE) : mix(slump, 0, 1, ANGLE_STRIKE, ANGLE_CARRY)
  const face: Expression = t < ARRIVE ? 'smile' : t < HIT ? 'normal' : t < HIT + 0.6 ? 'surprised' : 'sad'
  const walkingNow = t < ARRIVE
  const pose = walkingNow ? walking.pose : { leftArm: { swing: 6, bend: 8 }, rightArm: t < RAISE ? { to: CARRY } : hand, torso: slump * 4 + strike * 5, head: slump * 10 - strike * 2 }
  return { ...walking, y: GROUND, face, pose, angle }
}

/** 子と ぼう。ぼうは 手から 角度で のびる */
function Kid({ t }: SceneProps) {
  const kid = kidAt(t)
  const props = { x: kid.x, y: kid.y, build: 'child', height: KID_HEIGHT, facing: kid.facing, look: LOOKS.boy, face: kid.face, pose: kid.pose } as const
  const gaze = t >= ARRIVE && t < HIT ? 0 : undefined
  return <Person {...props} gazeY={gaze === undefined ? 0 : 0.6} tools={{ right: { kind: 'stick', angle: kid.angle, length: STICK_LENGTH } }} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const head = personRig({ x: kid.x, y: kid.y, build: 'child', height: KID_HEIGHT, facing: kid.facing, pose: kid.pose }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stone />
        <Shell t={t} />
        <Chips t={t} />
        <Dust x={SHELL_X + 8} y={STONE_TOP - 3} p={span(t, HIT, HIT + 0.7)} />
        <Notice x={head[0] + 5} y={head[1] - 9} r={4.5} show={during(t, HIT + 0.05, HIT + 0.75, 0.1)} />
        <Question x={head[0] - 8} y={head[1] - 12} show={during(t, ARRIVE + 0.2, RAISE, 0.2)} t={t} />
        <Layer opacity={span(t, WALK - 0.2, WALK)}>
          <Kid t={t} />
        </Layer>
        <Sweat t={t} x={head[0] + 6} y={head[1] - 4} show={during(t, SAD, INK - 0.4, 0.3)} />
        <Sigh x={head[0] - 9} y={head[1] + 5} p={span(t, SAD + 0.3, INK - 0.6, easeOut)} show={during(t, SAD + 0.3, INK - 0.6, 0.3)} />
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
    { at: 0, label: '石の上に 貝が のる', sound: 'pop' },
    { at: WALK, label: 'ぼうを もった 子が あるいてくる' },
    { at: RAISE, label: 'ぼうを ふりあげる' },
    { at: HIT, label: 'こつん! 貝が ぱかっと われる', sound: 'pop' },
    { at: SAD, label: 'しっぱい… しょんぼり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '敗 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
