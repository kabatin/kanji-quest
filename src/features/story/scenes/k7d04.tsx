/*
 * 約(やくそく): ふたりで 糸を むすんで、やくそくの しるし。
 *
 * ほね(画と絵の対応)
 *   糸(1〜6画目) … 左の子と、その 手もとの 赤い 糸・むすびめ(左の子の どう と あしが 4画目の あたり)
 *   勺(7〜9画目) … 右の子。糸を さし出した 友だち(だいたい 同じ 場所・むき)
 *
 * ながれ
 *   左の子が とぼとぼ やってくる(ひっこすのかな? と ふあん)。右の子が 糸を さし出して にっこり
 *   → ふたりで 糸を 手に とって、きゅっと むすぶ(むすびめが ぽん と できる)
 *   → 糸を ぴんと ひいて、ふたりとも 大よろこび。ハートが ふわり
 *   → ほね が ひかって、絵が うすくなり、字「約」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, personRig, Person, Sweat, walk, type Placement, type PersonPose } from '../sceneFigures'

const CHAR = '約'

/** くぎり の時間(秒) */
const OFFER = 1.9
const GRAB = 2.7
const TIE = 3.3
const KNOT = 4.2
const JOY = 4.9
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const HEIGHT = 44
const LEFT_X = 33
const RIGHT_X = 76
/** 糸の いろ */
const THREAD = '#e0524a'
const THREAD_DARK = '#b83a34'

type Kid = {
  readonly place: Placement
  readonly face: 'worried' | 'sad' | 'smile' | 'joy'
  /** 糸を もつ 手(てまえ の 手) */
  readonly hand: readonly [number, number]
}

/** 手を ひたいの まえで あわせる 場所(むすぶ ところ) */
const KNOT_AT: readonly [number, number] = [54.5, 62]

function kidAt(t: number, side: 'left' | 'right'): Kid {
  const isLeft = side === 'left'
  const w = isLeft
    ? walk(t, { from: -14, to: LEFT_X, start: 0.2, end: 1.5, build: 'child', height: HEIGHT, armSwing: 10 })
    : walk(t, { from: 124, to: RIGHT_X, start: 0.4, end: 1.6, build: 'child', height: HEIGHT, armSwing: 14 })
  const dir = isLeft ? 1 : -1
  const baseX = isLeft ? LEFT_X : RIGHT_X
  // 手の 場所: さし出す → 手に とる → まんなかで むすぶ → ぴんと ひく → 糸を かかげる
  const hang = { swing: 3, bend: 10 }
  const offer = { to: [baseX + dir * (isLeft ? 13 : 14), 67] as const }
  const tie = { to: [KNOT_AT[0] - dir * (4 + wave(t, 0.35) * 0.7), KNOT_AT[1] + wave(t, 0.5) * 0.8] as const }
  const taut = { to: [KNOT_AT[0] - dir * 8, 64] as const }
  const raise = { to: [KNOT_AT[0] - dir * 8.5, 58] as const }
  const toOffer = mixLimb(hang, offer, span(t, OFFER, OFFER + 0.5, easeInOut))
  const toTie = mixLimb(toOffer, tie, span(t, TIE, TIE + 0.6, easeInOut))
  const toTaut = mixLimb(toTie, taut, span(t, KNOT, KNOT + 0.4, easeOut))
  const arm = mixLimb(toTaut, raise, span(t, JOY + 0.3, JOY + 0.9, easeInOut))
  const pose: PersonPose = { [isLeft ? 'leftArm' : 'rightArm']: arm, [isLeft ? 'rightArm' : 'leftArm']: mixLimb(toOffer, { to: [KNOT_AT[0] - dir * (4.5 + wave(t, 0.35) * 0.7), KNOT_AT[1] + 2] as const }, span(t, TIE, TIE + 0.6, easeInOut)), head: isLeft ? 6 - span(t, GRAB, GRAB + 0.4) * 6 : 0 }
  const placed: Placement = { ...w, y: GROUND, pose: w.moving ? w.pose : pose }
  const face: Kid['face'] = isLeft ? (t < GRAB ? 'worried' : t < JOY ? 'smile' : 'joy') : t < KNOT ? 'smile' : 'joy'
  const rig = personRig(placed)
  const near = isLeft ? 'left' : 'right'
  return { place: placed, face, hand: rig.world.arms[near].end }
}

/** 糸: 左の手 から 右の手 へ。むすぶ まえは たるみ、むすんだ あとは ぴんと はる */
function Thread({ t, a, b }: { readonly t: number; readonly a: readonly [number, number]; readonly b: readonly [number, number] }) {
  const show = span(t, OFFER - 0.1, OFFER + 0.3)
  if (show <= 0) return null
  const sag = mix(t, GRAB, GRAB + 0.4, 7, 5, easeOut) * (1 - span(t, KNOT, KNOT + 0.4, easeOut)) + 0.8
  const mx = (a[0] + b[0]) / 2
  const my = (a[1] + b[1]) / 2
  return (
    <g opacity={show}>
      <path d={`M${a[0]} ${a[1]} Q${mx} ${my + sag * 2} ${b[0]} ${b[1]}`} fill="none" stroke={THREAD} strokeWidth="1.3" strokeLinecap="round" />
    </g>
  )
}

/** むすびめ: ぽん と できて、小さな 糸の はし が ふたつ たれる */
function Knot({ t, at }: { readonly t: number; readonly at: readonly [number, number] }) {
  const k = span(t, KNOT - 0.15, KNOT + 0.25, backOut)
  if (k <= 0) return null
  const [x, y] = at
  const r = Math.max(0, k)
  const swing = wave(t, 1.6) * 0.5
  return (
    <Layer scale={r} origin={[x, y]}>
      <path d={`M${x} ${y} q-3 ${2 + swing} -3.6 5.4 M${x} ${y} q3 ${2 - swing} 3.4 5`} fill="none" stroke={THREAD} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx={x} cy={y} r="2.1" fill={THREAD} />
      <circle cx={x - 0.6} cy={y - 0.6} r="0.9" fill={THREAD_DARK} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const left = kidAt(t, 'left')
  const right = kidAt(t, 'right')
  const knotAt: readonly [number, number] = [(left.hand[0] + right.hand[0]) / 2, (left.hand[1] + right.hand[1]) / 2]
  const head = personRig(left.place).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Person {...left.place} look={LOOKS.girl} face={left.face} gazeY={0} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, 1.5, GRAB, 0.2)} />
        <Person {...right.place} look={LOOKS.boy} face={right.face} />
        <Thread t={t} a={left.hand} b={right.hand} />
        <Knot t={t} at={knotAt} />
        <Hearts t={t} x={knotAt[0]} y={knotAt[1] - 8} show={during(t, JOY, INK + 0.2, 0.3)} />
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
    { at: 0, label: 'ふたりが あつまる', sound: 'pop' },
    { at: OFFER, label: '糸を さし出す' },
    { at: TIE, label: 'ふたりで 糸を むすぶ', sound: 'pop' },
    { at: JOY, label: 'やくそくの しるし。大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '約 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
