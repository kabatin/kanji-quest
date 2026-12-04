/*
 * 化(ばける): にんじゃが くるりと さかさまに なって、べつの すがたに ばける。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 見まわりの 人の あたまの かみ から、かた の ほうへ ながれる 線
 *   2画目(丨)  … 見まわりの 人(亻)の どう と あし
 *   3画目(ノ)  … さかさまの にんじゃの、ななめに のびた 足
 *   4画目(乚)  … さかさまに なった にんじゃの 体(足 から どう、あたま、さいごは 下で まがる うで)
 *   (ひと=亻 と、さかさまの ひと=匕 の ならび)
 *
 * ながれ
 *   ゆうぐれ。見まわりの 人が 立っている → にんじゃが そっと しのびよる
 *   → 見まわりの 人が ふりむいて 「はっ」→ にんじゃは どきっと かたまる
 *   → ぴょんと とんで くるりと さかさま。どろん と けむり
 *   → けむりが はれると、にんじゃは 手で 立った すがた。見まわりの 人は 「?」と くびを かしげる
 *   → ほね が ひかって、絵が うすくなり、字「化」が のこる
 *
 * 人は Person。しのびあしは walk、ふりむきは turnAround。
 * くるりは Person を 入れた Layer を、こし を じくに まわして 作る(体は ゆがめない)。
 * 手で 立つ ときの うで は、まっすぐ 上へ あげた かっこう を 180度 まわして 下へ むける。
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Notice, Person, personRig, Question, Sweat, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '化'

/** くぎり の時間(秒) */
const SNEAK_FROM = 0.7
const SNEAK_TO = 2.6
const TURN = 2.8
const FREEZE = 3.1
const JUMP = 3.9
const LAND = 4.8
const PUZZLE = 5.4
const INK = 7.2
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** 見まわりの 人(亻)。どう と あし が 2画目に のる */
const GUARD_X = 30
const GUARD_HEIGHT = 76
/** にんじゃ の 背の高さ と、手で 立った ときの こし の x(4画目の たて線の あたり) */
const NINJA_HEIGHT = 64
const NINJA_START_X = 124
const NINJA_STOP_X = 82
const NINJA_END_X = 59

const NINJA_LOOK = { ...LOOKS.boy, top: '#3a4157', bottom: '#2b3045', shoes: '#262626', accent: '#e5463b' } as const
const GUARD_LOOK = { ...LOOKS.boy, top: '#9a6a43', bottom: '#5b4a3a', hat: 'cap', hatColor: '#a07a4a' } as const

/** にんじゃの はちまき(あたま の まんなか が 0,0、半径 1。右むき の 形。しっぽ は うしろ へ なびく) */
function Headband({ flutter }: { readonly flutter: number }) {
  return (
    <g fill="none" stroke="#e5463b" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-0.97 -0.3 Q0 -0.95 0.97 -0.3" strokeWidth="0.3" />
      <path d={`M-0.9 -0.42 q-0.4 ${0.1 + flutter * 0.1} -0.7 ${0.55 + flutter * 0.2}`} strokeWidth="0.2" />
    </g>
  )
}

/** ぴょんと とんで くるりと まわる あいだの 進みぐあい(0〜1) */
const flipOf = (t: number): number => span(t, JUMP, LAND)

/** 手で 立った ときの うで・あし。あげた うで を 180度 まわすと 下へ むかう */
const HANDSTAND: PersonPose = {
  leftArm: { swing: 176, bend: 2 },
  rightArm: { swing: 172, bend: 4 },
  leftLeg: { swing: 12, bend: 0 },
  rightLeg: { swing: -8, bend: 0 },
  torso: 0,
}
const HANG: PersonPose = { leftArm: { swing: 3, bend: 8 }, rightArm: { swing: 3, bend: 8 } }

/** 手で 立った ときの こし の ひくさ を 地面に 手が つく ように あわせる ずれ(y) */
function landingShift(): number {
  const rig = personRig({ x: NINJA_END_X, y: GROUND, build: 'teen', height: NINJA_HEIGHT, facing: 'left', pose: HANDSTAND })
  const [, py] = rig.world.pelvis
  const hand = Math.min(rig.world.arms.left.end[1], rig.world.arms.right.end[1])
  // 180度まわすと、こしより 上に あった 手は 同じ きょり だけ 下へ いく
  return GROUND - (2 * py - hand)
}
const LANDING_SHIFT = landingShift()

/** にんじゃの 場所・かっこう(こし を じくに まわす 角度 と ずれ も かえす) */
function ninjaAt(t: number) {
  const sneak = walk(t, { from: NINJA_START_X, to: NINJA_STOP_X, start: SNEAK_FROM, end: SNEAK_TO, build: 'teen', height: NINJA_HEIGHT, step: 7, armSwing: 10 })
  const k = flipOf(t)
  const jumpX = NINJA_STOP_X + (NINJA_END_X - NINJA_STOP_X) * easeInOut(k)
  const arms = mixLimb(HANG.leftArm as never, HANDSTAND.leftArm as never, span(t, JUMP, JUMP + 0.45, easeInOut))
  const armsR = mixLimb(HANG.rightArm as never, HANDSTAND.rightArm as never, span(t, JUMP, JUMP + 0.45, easeInOut))
  const legL = mixLimb({ swing: 0, bend: 0 }, HANDSTAND.leftLeg as never, span(t, JUMP + 0.2, LAND, easeInOut))
  const legR = mixLimb({ swing: 0, bend: 0 }, HANDSTAND.rightLeg as never, span(t, JUMP + 0.2, LAND, easeInOut))
  const frozen = t >= SNEAK_TO
  const pose: PersonPose = frozen
    ? { leftArm: arms, rightArm: armsR, leftLeg: legL, rightLeg: legR, torso: 0, head: -40 * span(t, JUMP, LAND, easeInOut) }
    : { ...sneak.pose, torso: 9, head: 6 }
  const face: Expression = t < TURN + 0.15 ? 'normal' : t < JUMP + 0.3 ? 'worried' : 'joy'
  const placement = { ...sneak, x: frozen ? jumpX : sneak.x, y: GROUND, pose } as const
  const wobble = t > LAND ? wave(t - LAND, 1.1) * 1.6 * span(t, LAND, LAND + 0.5) : 0
  const spin = -180 * easeInOut(k) + wobble
  const rise = -Math.sin(k * Math.PI) * 17 + LANDING_SHIFT * easeIn(k)
  return { placement, face, spin, rise }
}

/** どろん の けむり。にんじゃが さかさまに なる あたりで もくもく ひろがって きえる */
function Smoke({ t }: SceneProps) {
  const p = span(t, LAND - 0.7, LAND + 0.9)
  if (p <= 0 || p >= 1) return null
  const puffs: readonly (readonly [number, number, number, number])[] = [
    [-9, 8, 8, 0],
    [8, 10, 9, 0.1],
    [0, -2, 11, 0.05],
    [-12, -10, 7, 0.15],
    [11, -9, 8, 0.12],
    [0, -20, 7, 0.2],
    [-4, 22, 7, 0.1],
  ]
  return (
    <g>
      {puffs.map(([dx, dy, r, delay], i) => {
        const q = span(p, delay, 1, easeOut)
        if (q <= 0) return null
        const alpha = Math.sin(Math.min(1, q) * Math.PI) * 0.92
        return (
          <g key={i} opacity={Math.max(0, alpha)}>
            <circle cx={NINJA_END_X + dx * (0.5 + q * 0.7)} cy={58 + dy * (0.5 + q * 0.7)} r={Math.max(0, r * (0.4 + q * 0.9))} fill="#eceff4" />
            <circle cx={NINJA_END_X + dx * (0.5 + q * 0.7) + 1.4} cy={58 + dy * (0.5 + q * 0.7) + 1.6} r={Math.max(0, r * (0.4 + q * 0.9) * 0.62)} fill="#cfd5df" />
          </g>
        )
      })}
    </g>
  )
}

function guardAt(t: number) {
  const turn = turnAround(t, TURN, 'left', 'right')
  const puzzled = span(t, PUZZLE - 0.4, PUZZLE + 0.3, easeInOut)
  const pose: PersonPose = { head: 4 + puzzled * 10, torso: -puzzled * 3, leftArm: { swing: 3, bend: 8 }, rightArm: { swing: 3, bend: 8 } }
  const face = t < TURN + 0.2 ? 'normal' : t < LAND ? 'surprised' : 'worried'
  return { x: GUARD_X, y: GROUND, build: 'adult', height: GUARD_HEIGHT, look: GUARD_LOOK, ...turn, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const guard = guardAt(t)
  const guardRig = personRig(guard)
  const guardHead = guardRig.world.head
  const guardR = guardRig.body.headR * guardRig.scale
  const ninja = ninjaAt(t)
  const ninjaRig = personRig(ninja.placement)
  const pivot = ninjaRig.world.pelvis
  const ninjaOn = span(t, SNEAK_FROM - 0.2, SNEAK_FROM)
  const sweatHead = ninjaRig.world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={1} sun={[96, 74]} />
        <Bird x={-8 + span(t, 0.4, 5) * 130} y={14 + Math.sin(t * 1.6) * 3} t={t} flying facing="right" />
        <Person {...guard} headwear={<path d="M-0.5 -0.9 Q-0.6 -1.2 -0.8 -1" fill="none" stroke="#5a3b2a" strokeWidth="0.2" strokeLinecap="round" />} />
        <Notice x={guardHead[0]} y={guardHead[1]} r={guardR} show={during(t, TURN + 0.25, TURN + 0.95, 0.15)} />
        <Question x={guardHead[0] + 8} y={guardHead[1] - guardR - 9} show={during(t, PUZZLE, INK - 0.1, 0.3)} t={t} />
        {/* にんじゃの かげ は 地面に のこす(Layer と いっしょに まわさない) */}
        <ellipse cx={ninja.placement.x - 2} cy={GROUND + 0.3} rx={10} ry={2.6} fill="#000000" opacity={0.12 * ninjaOn} />
        <Layer opacity={ninjaOn} rotate={ninja.spin} y={ninja.rise} origin={[pivot[0], pivot[1]]}>
          <Person {...ninja.placement} shadow={false} face={ninja.face} look={NINJA_LOOK} headwear={<Headband flutter={wave(t, 0.5)} />} />
        </Layer>
        <Sweat t={t} x={sweatHead[0] + 7} y={sweatHead[1] - 5} show={during(t, FREEZE - 0.1, JUMP, 0.2)} dir={1} />
        <Smoke t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '見まわりの 人が 立っている', sound: 'pop' },
    { at: SNEAK_FROM, label: 'にんじゃが そっと しのびよる' },
    { at: TURN, label: 'ふりむいた! にんじゃは かたまる', sound: 'pop' },
    { at: JUMP, label: 'ぴょんと とんで くるりと さかさま' },
    { at: LAND, label: 'どろん! 手で 立った すがたに ばける', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '化 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

