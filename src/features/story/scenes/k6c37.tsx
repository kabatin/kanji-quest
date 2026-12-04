/*
 * 氷(こおり): さむい あさ、池の 水が ひえて、こおりの つぶが ぽつん。
 *
 * ほね(画と絵の対応)
 *   2画目(丶)   … 池に できた 小さな こおりの つぶ。子が ひろって、手に のせて 高く かかげる(手が この点の あたり)
 *   1画目(亅)   … 池の まえに 立つ 子の からだ(あたま から あし まで)
 *   3・4・5画目 … 水(みず)。池の 水面 が ひえて、こおりが ひろがっていく ようす
 *                  (池の 絵は 字の 画と ぴったりは 重ならない。字の 形に あわせて 池を ゆがめない)
 *
 * ながれ
 *   さむい あさ。子が ぶるぶる ふるえながら 池を のぞく(息が 白い)
 *   → 池の ふちから こおりが はって いく → まんなかに 小さな こおりの つぶが ぽつん
 *   → 子は びっくり、ひろって 手に のせ、「こおりだ!」と 高く かかげて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「氷」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, Person, personRig, Pond, Sigh, Snowfall, Notice, LOOKS, type Expression } from '../sceneFigures'

const CHAR = '氷'

/** くぎり の時間(秒) */
const ICE_START = 1.3
const ICE_FULL = 3.4
/** こおりの つぶが ぽつん と できる */
const CHIP = 3.6
const NOTICED = 4.0
/** 手を のばして ひろう */
const REACH = 4.5
const GRAB = 5.1
/** 高く かかげる */
const LIFT = 5.9
const INK = 7.3
const DONE = 10.3
const DURATION = 10.9

const GROUND = 96
const CHILD_X = 54
const CHILD_H = 58
/** 池 */
const POND = { x: 54, y: 56, rx: 50, ry: 15 } as const
/** こおりの つぶ が できる 場所(池の ひだり てまえ) */
const CHIP_AT: readonly [number, number] = [34, 63]
/** かかげた 手の 先(2画目の あたり) */
const HAND_GOAL: readonly [number, number] = [31, 32]
const ICE = '#e3f4ff'
const ICE_EDGE = '#9ccdf0'

/** 池の まわりに はる こおり。ふちから まんなかへ(まんなかは 水の まま のこる) */
function IceSheet({ grow }: { readonly grow: number }) {
  if (grow <= 0) return null
  const { x, y, rx, ry } = POND
  const oy = ry * 0.9
  const open = Math.max(0, 1 - grow)
  const outer = `M${x - rx} ${y} a${rx} ${oy} 0 1 0 ${rx * 2} 0 a${rx} ${oy} 0 1 0 ${-rx * 2} 0 Z`
  const inner = open > 0.01 ? `M${x - rx * open} ${y} a${rx * open} ${oy * open} 0 1 0 ${rx * open * 2} 0 a${rx * open} ${oy * open} 0 1 0 ${-rx * open * 2} 0 Z` : ''
  return (
    <g>
      <path d={`${outer} ${inner}`} fillRule="evenodd" fill={ICE} opacity={0.95} />
      {/* ひかる すじ と ひび */}
      <g fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity={span(grow, 0.5, 1) * 0.9}>
        <path d="M14 56 Q20 52 28 52" />
        <path d="M78 50 Q86 51 92 55" />
      </g>
      <g fill="none" stroke={ICE_EDGE} strokeWidth="0.5" strokeLinecap="round" opacity={span(grow, 0.7, 1)}>
        <path d="M62 53 L70 59 L78 57" />
        <path d="M44 52 L50 57 L48 62" />
      </g>
    </g>
  )
}

/** こおりの つぶ。ぽん と できて、きらっと ひかる */
function IceChip({ x, y, scale, glint }: { readonly x: number; readonly y: number; readonly scale: number; readonly glint: number }) {
  if (scale <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-3.4 -1 L-1.2 -3.4 L2.6 -2.6 L3.6 0.6 L0.9 3.3 L-2.6 2.4 Z" fill={ICE} stroke={ICE_EDGE} strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M-1.6 -1.6 L0.4 -2 L-0.4 0 Z" fill="#ffffff" />
      {glint > 0 && (
        <g stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity={glint}>
          <path d="M4.6 -4.6 v2.6 M3.3 -3.3 h2.6" />
        </g>
      )}
    </g>
  )
}

/** 主役の 子。ふるえる → のぞく → びっくり → ひろう → かかげて にっこり */
function childProps(t: number) {
  const cold = t < NOTICED
  const shiver = cold ? wave(t, 0.13) * (0.5 + span(t, 0.3, 0.8) * 0.3) : 0
  const reach = span(t, REACH, GRAB, easeInOut)
  const lift = span(t, GRAB + 0.1, LIFT, easeOut)
  // さむい うちは うでを むねに かかえる。ひろう ときは 右手(画面の ひだり)を のばす
  const hug = { swing: 24, bend: 100, fore: 14, foreBend: 30 }
  const hugRight = { swing: 24, bend: 100, fore: 14, foreBend: 30 }
  const open = span(t, NOTICED - 0.1, NOTICED + 0.5)
  const rest = { swing: 8, bend: 6 }
  const leftArm = mixLimb(mixLimb(hug, rest, open), { swing: 125, bend: 14 + wave(t, 0.5) * 10 }, span(t, LIFT, LIFT + 0.5))
  const toChip = mixLimb(mixLimb(hugRight, { to: CHIP_AT }, reach), { to: HAND_GOAL }, lift)
  const rightArm = mixLimb(hugRight, toChip, span(t, NOTICED - 0.1, REACH, easeInOut))
  const face: Expression = t < NOTICED ? 'worried' : t < GRAB ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - LIFT, 0.5)) * 1.6 * during(t, LIFT + 0.3, INK - 0.4, 0.15)
  return {
    x: CHILD_X + shiver,
    y: GROUND,
    build: 'child',
    height: CHILD_H,
    facing: 'front',
    look: LOOKS.little,
    face,
    lift: hop,
    gaze: t < CHIP ? 0 : mix(t, CHIP, NOTICED, -0.2, 0, easeOut),
    gazeY: t < LIFT ? 0.8 : -0.4,
    pose: { rightArm, leftArm, head: t < GRAB ? 5 : -4, torso: t < NOTICED ? 3 : 0 },
  } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const child = childProps(t)
  const rig = personRig(child)
  const head = rig.world.head
  const hand = rig.world.arms.right.end
  const grow = span(t, ICE_START, ICE_FULL, easeInOut)
  const chipPop = Math.max(0, backOut(span(t, CHIP, CHIP + 0.4)))
  const held = t >= GRAB + 0.1
  const chipPos: readonly [number, number] = held ? [hand[0], hand[1] - 1.5] : CHIP_AT
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const breathP = (t * 0.7) % 1
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={0.5} sun={[96, 12]} />
        <Layer opacity={span(t, 0, 0.5)}><Pond t={t} x={POND.x} y={POND.y} rx={POND.rx} ry={POND.ry} ripple={1 - grow} fill={span(t, 0, 0.8, easeOut)} /></Layer>
        <IceSheet grow={grow} />
        <Snowfall t={t} amount={0.2} ground={92} />
        <Layer opacity={span(t, 0.3, 0.7)}>
          <Person {...child} />
          {/* さむくて 息が 白い */}
          <Sigh x={head[0] - 9} y={head[1] + 8} p={breathP} show={during(t, 0.8, NOTICED, 0.3) * (1 - breathP * 0.4)} />
          <Notice x={head[0]} y={head[1] - 3} r={9} show={during(t, NOTICED, NOTICED + 0.8, 0.15)} dir={-1} />
        </Layer>
        <IceChip x={chipPos[0]} y={chipPos[1]} scale={chipPop * 1.3} glint={during(t, GRAB, GRAB + 1.6, 0.2) * (0.6 + 0.4 * wave(t, 0.3))} />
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
    { at: 0, label: 'さむい あさ、子が ふるえる', sound: 'pop' },
    { at: ICE_START, label: '池の 水が ひえて、こおりが はる' },
    { at: CHIP, label: 'こおりの つぶが ぽつん', sound: 'pop' },
    { at: GRAB, label: 'ひろって かかげて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '氷 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
