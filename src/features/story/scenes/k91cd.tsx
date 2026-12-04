/*
 * 重(おもい): 人が 大きな にもつを せなかに せおって「よいしょ」。
 *
 * ほね(画と絵の対応)  ※ この字は 分けない字。絵ぜんたいで 字に なる
 *   1・2画目  … にもつの うえの むすびめ と、いちばん上の ふくろの ふち
 *   3〜6画目  … せおった 大きな にもつ(ふくろ)の かたまり
 *   7画目(丨) … にもつを せおった 人の からだ と あし
 *   8・9画目  … 人の あしもと の じめん
 *
 * ながれ
 *   大きな にもつが どんと おいてある → 人が あるいてきて「おもそう…」とおどろく
 *   → くるっと せなかを むけて こしを おとし、「よいしょ」と もちあげる
 *   → 汗を かきながら、のしのし あるく → ほね が ひかって、絵が うすくなり、字「重」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Notice, Person, personRig, Sigh, Sweat, LOOKS, mixLimb, turnAround, walk, type LimbAngles, type PersonPose } from '../sceneFigures'

const CHAR = '重'

/** くぎり の時間(秒) */
const POP = 0.6
const COME = 0.9
const STOP = 2.5
const TURN = 3.3
const BEND = 3.8
const LIFT = 4.5
const CARRY = 5.7
const ARRIVE = 7.7
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const HEIGHT = 58
/** にもつの 大きさ(はば・たかさ) */
const BAG_W = 34
const BAG_H = 36
/** にもつが じめんに あるとき の まんなか */
const BAG_GROUND: readonly [number, number] = [28, GROUND - BAG_H / 2]
/** 人が とまる ところ(にもつの すぐ よこ) */
const STOP_X = 55
/** せおって あるいた さいごの ところ */
const END_X = 68

/** 人が にもつを せおったときの、にもつの まんなか(人の x から) */
function bagOnBack(x: number): readonly [number, number] {
  return [x - 15, 57]
}

/** 人の 場所と かっこう */
function manAt(t: number): { readonly body: ReturnType<typeof walk>; readonly torso: number; readonly pose: PersonPose; readonly face: 'normal' | 'surprised' | 'worried' | 'strain' | 'smile' } {
  const coming = walk(t, { from: 128, to: STOP_X, start: COME, end: STOP, build: 'adult', height: HEIGHT })
  const carrying = walk(t, { from: STOP_X, to: END_X, start: CARRY, end: ARRIVE, build: 'adult', height: HEIGHT, step: 9, armSwing: 6 })
  const bend = span(t, BEND, LIFT, easeInOut) * (1 - span(t, LIFT, LIFT + 0.9, easeInOut))
  const load = span(t, LIFT, LIFT + 0.9, easeInOut)
  // せおうと、おもみで 体が まえへ かたむく
  const torso = bend * 36 + load * 20
  const reachBack: LimbAngles = { swing: -62, bend: 16 }
  const hold: LimbAngles = { swing: 28, bend: 78 }
  const arm = mixLimb(mixLimb({ swing: 3, bend: 8 }, reachBack, span(t, BEND, BEND + 0.5, easeOut)), hold, load)
  const carryPose = t < CARRY ? {} : carrying.pose
  const pose: PersonPose = { ...(t < TURN ? coming.pose : carryPose), leftArm: t < TURN ? coming.pose.leftArm : arm, rightArm: t < TURN ? coming.pose.rightArm : arm, torso, head: -load * 12 + bend * 4 }
  const body = t < TURN ? coming : carrying
  const face = t < STOP ? 'normal' : t < BEND ? 'surprised' : t < LIFT ? 'worried' : t < ARRIVE ? 'strain' : 'smile'
  return { body, torso, pose, face }
}

/** 大きな にもつ。ふろしきづつみ。x y は まんなか */
function Bag({ x, y, rotate, scale = 1, shadow = false }: { readonly x: number; readonly y: number; readonly rotate: number; readonly scale?: number; readonly shadow?: boolean }) {
  const w = BAG_W
  const h = BAG_H
  return (
    <Layer x={x} y={y} rotate={rotate} scale={scale} origin={[0, 0]}>
      {shadow && <ellipse cx="0" cy={h / 2 + 1.2} rx={w * 0.55} ry="2.6" fill="#000000" opacity="0.1" />}
      <path d={`M${-w / 2} ${h / 2 - 3} Q${-w / 2 - 3} 0 ${-w * 0.36} ${-h * 0.28} Q0 ${-h / 2 - 1} ${w * 0.36} ${-h * 0.28} Q${w / 2 + 3} 0 ${w / 2} ${h / 2 - 3} Q0 ${h / 2 + 3} ${-w / 2} ${h / 2 - 3} Z`} fill="#c8693a" />
      <path d={`M${w / 2 - 6} ${-h * 0.18} Q${w / 2 + 2} 2 ${w / 2 - 2} ${h / 2 - 4} Q${w / 2 - 8} ${h / 2} ${w / 2 - 12} ${h / 2 - 2} Q${w / 2 - 6} 4 ${w / 2 - 6} ${-h * 0.18} Z`} fill="#a9522a" />
      <path d={`M${-w * 0.3} ${-h * 0.05} q${w * 0.3} 6 ${w * 0.6} 0 M${-w * 0.34} ${h * 0.2} q${w * 0.34} 6 ${w * 0.68} 0`} fill="none" stroke="#e3a06f" strokeWidth="1.2" strokeLinecap="round" />
      {/* むすびめ */}
      <path d={`M0 ${-h / 2 + 1} q-6 -5 -7.5 -1 q1 4 7.5 1 q6 3 7.5 -1 q-1.5 -4 -7.5 1 Z`} fill="#e2a46a" />
      <circle cx="0" cy={-h / 2 + 1} r="1.6" fill="#a9522a" />
    </Layer>
  )
}

/** 人の せなかの にもつ(つかむ ひもつき) */
function Load({ t, mx }: { readonly t: number; readonly mx: number }) {
  const lift = span(t, LIFT, LIFT + 0.9, easeInOut)
  const pop = span(t, 0.1, POP, backOut)
  const [bx, by] = BAG_GROUND
  if (t < LIFT) return <Bag x={bx} y={by} rotate={0} scale={Math.max(0, pop)} shadow />
  const [tx, ty] = bagOnBack(mx)
  // もちあげるとき、ぐらっと ゆれる
  const wobble = Math.sin(lift * Math.PI) * 5
  const x = mix(lift, 0, 1, bx, tx)
  const y = mix(lift, 0, 1, by, ty)
  const carry = 14 * lift
  return <Bag x={x} y={y} rotate={carry + wobble} />
}

/** 人の 手と にもつ を つなぐ ひも */
function Strap({ t, from, to }: { readonly t: number; readonly from: readonly [number, number]; readonly to: readonly [number, number] }) {
  const show = span(t, LIFT + 0.7, LIFT + 1.0)
  if (show <= 0) return null
  return <path d={`M${from[0]} ${from[1]} Q${(from[0] + to[0]) / 2} ${from[1] + 3} ${to[0]} ${to[1]}`} fill="none" stroke="#e2a46a" strokeWidth="1.3" strokeLinecap="round" opacity={show} />
}

/** 「おもい…」の しるし。にもつの まわり に のしかかる 線 */
function Heavy({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, LIFT + 0.8, CARRY + 0.4, 0.2)
  if (show <= 0) return null
  const p = (t * 3) % 1
  return (
    <g opacity={show} fill="none" stroke="#8a7a6a" strokeWidth="1" strokeLinecap="round">
      {[-9, 0, 9].map((dx) => (
        <path key={dx} d={`M${x + dx} ${y - 8 + p * 4} v6`} opacity={1 - p * 0.5} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const man = manAt(t)
  const mx = man.body.x
  const turn = t < TURN ? { facing: man.body.facing } : turnAround(t, TURN, 'left', 'right')
  const person = { x: mx, y: GROUND, build: 'adult' as const, height: HEIGHT, facing: turn.facing, squash: 'squash' in turn ? turn.squash : 1, pose: man.pose, look: LOOKS.man }
  const rig = personRig(person)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sweat = during(t, LIFT + 0.6, ARRIVE, 0.2)
  const [tx, ty] = bagOnBack(mx)
  const bird = span(t, 1.2, 3.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Load t={t} mx={mx} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.15)}>
          <Person {...person} face={man.face} gaze={0} />
          <Strap t={t} from={[tx + 8, ty - 12]} to={hand} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={sweat} />
          <Sigh x={head[0] + 8} y={head[1] + 4} p={span(t, ARRIVE - 0.6, ARRIVE + 0.1, easeOut)} show={during(t, ARRIVE - 0.6, ARRIVE + 0.2, 0.15)} />
          <Notice x={head[0] + 4} y={head[1] - 12} r={3} show={during(t, STOP + 0.1, BEND, 0.15)} dir={-1} />
        </Layer>
        <Heavy t={t} x={tx} y={ty - 22} />
        {bird > 0 && bird < 1 && <Bird x={115 - bird * 130} y={14 + Math.sin(bird * 6) * 2} t={t} flying facing="left" />}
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
    { at: 0, label: '大きな にもつが どん', sound: 'pop' },
    { at: COME, label: '人が あるいてくる' },
    { at: STOP, label: 'おもそう…と おどろく' },
    { at: BEND, label: 'こしを おとして よいしょ', sound: 'pop' },
    { at: LIFT, label: 'せなかに せおう' },
    { at: CARRY, label: 'のしのし あるく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '重 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
