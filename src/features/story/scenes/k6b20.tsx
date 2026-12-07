/*
 * 欠(かける): ふわあ と 大きな あくび。まえばが 1本 かけて いる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … あくびで 上へ のばした 子どもの 左うで(画面の 右ではなく、字の 左がわ)
 *   2画目(フ)  … あくびで 大きく あいた 口と あご、そこから ひろげた もう1本の うで
 *   3・4画目   … 子どもの どう と、ふんばった 左右の あし(ハの字に ひらく)
 *   (人は 字より 小さいので、だいたい 同じ 場所・同じ むき に そろえる)
 *
 * ながれ
 *   朝。ねむそうな 子が めを こすりながら あるいてくる → こちらを むいて 立ちどまる
 *   → 手を ぐーっと 上げて、ふわあ と 大きな あくび。そのとき 前歯が ぽろっと とれて とんでいく
 *   → はっと して 口を おさえ、ゆびで さわって たしかめる(1本 ない!)→ 地面の 歯を みつけて
 *   → 「しかたないな」と にっこり わらう(まえばが 1本 かけて いる)
 *   → ほね が ひかって、絵が うすくなり、字「欠」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '欠'

/** くぎり の時間(秒) */
const WALK = 0.8
const TURN = 2.6
/** あくびが はじまる・いちばん 大きい・おわる */
const YAWN = 3.2
const PEAK = 4.0
const YAWN_END = 5.0
/** 歯が ぽろっと とれる */
const POP = 4.15
const LAND = 5.0
/** 手で たしかめる・歯を みつける・わらう */
const TOUCH = 5.3
const SPOT = 6.4
const GRIN = 7.0
const INK = 7.9
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const KID_X = 54.5
const KID_HEIGHT = 50

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** あくび の 口の あき具合(0〜1) */
const yawnOpen = (t: number): number => span(t, YAWN, PEAK, easeInOut) * (1 - span(t, PEAK + 0.5, YAWN_END, easeInOut))
/** にっこり の 口(前歯の かけた ところが 見える ように 少しだけ あける) */
const GRIN_OPEN = 0.5

/** 上の 前歯 の よこ はば と ならび(あたま の 半径 を 1 と した 目盛り)。まんなか よりの 1本 が とれる */
const TEETH_X = [-0.2, -0.065, 0.07, 0.205] as const
const LOST = 2
const MOUTH_Y = 0.38

/** 口の 中。あくびの とき の 大きな 口 と、にっこり の 口。head の まんなか が 0,0 */
function Mouth({ open, tooth }: { readonly open: number; readonly tooth: boolean }) {
  if (open <= 0.02) return null
  const rx = 0.14 + 0.26 * open
  const ry = 0.05 + 0.4 * open
  const top = MOUTH_Y - ry * 0.35
  return (
    <g data-part="mouth">
      <ellipse cx="0" cy={MOUTH_Y} rx={rx} ry={ry} fill="#8a2f3c" />
      <ellipse cx="0" cy={MOUTH_Y + ry * 0.55} rx={rx * 0.65} ry={ry * 0.4} fill="#e8808c" />
      {TEETH_X.map((x, i) => (i === LOST && !tooth ? null : <rect key={x} x={x - 0.057} y={top - ry * 0.55} width="0.114" height={Math.min(0.2, 0.06 + ry * 0.4)} rx="0.035" fill="#ffffff" />))}
    </g>
  )
}

/** 人の 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK, end: TURN - 0.05, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const open = yawnOpen(t)

  const hang: Limb = { swing: 8, bend: 6 }
  // あくび: りょううで を 上へ ぐーっと のばす
  const stretch = open
  const up: Limb = { swing: 168, bend: 6 }
  const out: Limb = { swing: 120, bend: 10 }
  const rub: Limb = { swing: 140, bend: 120 } // 手を 目の ほうへ(あるいてくる とき)
  const rubOn = t < TURN ? 0.6 + 0.4 * wave(t, 0.9) : 0
  // 口を ゆびで たしかめる(右手 = 画面の 左) → ばんざい 気味に ひろげる
  const touchK = span(t, TOUCH, TOUCH + 0.35, easeInOut) * (1 - span(t, SPOT, SPOT + 0.35, easeInOut))
  const cheer = span(t, GRIN, GRIN + 0.5, easeOut)
  const touch: Limb = { swing: 150, bend: 135 }
  const wide: Limb = { swing: 118, bend: 6 }

  const leftArmYawn = mixLimb(hang, up, stretch)
  const rightArmYawn = mixLimb(hang, out, stretch)
  const rightHand = mixLimb(mixLimb(rightArmYawn, touch, touchK), wide, cheer)
  const leftHand = mixLimb(leftArmYawn, wide, cheer)
  const stand = t < TURN ? { leftArm: mixLimb(hang, rub, rubOn * 0.4), rightArm: hang } : { leftArm: leftHand, rightArm: rightHand }

  // あし は あくびで ふんばり、わらった ときも ハの字に ひらく
  const spread = Math.max(stretch * 0.7, cheer)
  const legs = { leftLeg: { swing: 3 + 15 * spread, bend: 0 }, rightLeg: { swing: 3 + 15 * spread, bend: 0 } }

  const face = t < TURN ? 'sleepy' : t < YAWN ? 'sleepy' : t < YAWN_END ? 'strain' : t < SPOT ? 'surprised' : t < GRIN ? 'worried' : 'smile'
  return {
    ...walking,
    ...(t < TURN ? {} : turn),
    y: GROUND,
    height: KID_HEIGHT,
    build: 'child',
    look: LOOKS.boy,
    face,
    gaze: 0,
    gazeY: t >= SPOT - 0.2 && t < GRIN ? 1 : 0,
    // あくび の とき は 少し のけぞり、あとで うなだれる
    pose: {
      ...(t < TURN ? { ...walking.pose, head: 10 } : { ...stand, ...legs }),
      torso: t < TURN ? 4 : -4 * stretch,
      head: t < TURN ? 10 : -6 * stretch + (t >= SPOT - 0.2 && t < GRIN ? 8 : 0),
    },
    headwear: undefined,
  }
}

/** 口の かたち を あたま に のせる(正面を むいて いる あいだ だけ) */
function withMouth(t: number, kid: PersonProps): PersonProps {
  if (t < TURN + 0.05) return kid
  const open = t < GRIN ? yawnOpen(t) : GRIN_OPEN * span(t, GRIN, GRIN + 0.3)
  const tooth = t < POP
  return { ...kid, headwear: <Mouth open={open} tooth={tooth} /> }
}

/** ぽろっと とれた 歯。とんで、おちて、地面に のこる */
function LostTooth({ t, from }: { readonly t: number; readonly from: Pt }) {
  const p = span(t, POP, LAND)
  if (p <= 0) return null
  const x = lerp(from[0], 74, easeOut(p))
  const ground = GROUND - 1.5
  const fall = p * p
  const y = lerp(from[1], ground, fall) - Math.sin(Math.min(1, p * 1.2) * Math.PI) * 12 * (1 - p * 0.3)
  const spin = (1 - p) * 540
  const rest = p >= 1
  // おちた あと 小さく はねる
  const hop = rest ? Math.max(0, Math.sin(span(t, LAND, LAND + 0.4) * Math.PI)) * 2.4 : 0
  const glint = rest ? during(t, SPOT - 0.3, SPOT + 0.5, 0.2) : 0
  return (
    <g transform={`translate(${x.toFixed(2)} ${(y - hop).toFixed(2)}) rotate(${rest ? 12 : spin})`}>
      <rect x="-2.2" y="-3" width="4.4" height="6" rx="1.4" fill="#ffffff" stroke="#d9d4cc" strokeWidth="0.4" />
      {glint > 0 && (
        <g stroke="#ffd24a" strokeWidth="0.7" strokeLinecap="round" opacity={glint}>
          <path d="M-4 -4 L-6 -6 M4 -4 L6 -6 M0 -6 V-8.5" />
        </g>
      )}
    </g>
  )
}

/** ちいさな にぎやかし: あさの 小鳥 が とんで、あくびに おどろく */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.0, 2.0, easeOut)
  const leave = span(t, POP, POP + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Pt = [92, 66]
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? lerp(122, perch[0], arrive) : lerp(perch[0], 124, leave)
  const y = arrive < 1 ? lerp(8, perch[1], arrive) - Math.sin(arrive * Math.PI) * 6 : lerp(perch[1], -4, leave)
  return <Bird x={x} y={y} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} />
}

/** 朝の 小さな 木の 切りかぶ(小鳥 の とまりぎ) */
function Stump({ t }: SceneProps) {
  const k = span(t, 0, 0.5, backOut)
  return (
    <Layer scale={k} origin={[92, 97]}>
      <ellipse cx="92" cy="97.6" rx="8" ry="2" fill="#000000" opacity="0.1" />
      <path d="M86.5 97 L87.5 71 Q92 69 96.5 71 L97.5 97 Z" fill={PALETTE.bark} />
      <ellipse cx="92" cy="71" rx="4.6" ry="1.5" fill="#d9b08a" />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const kid = withMouth(t, kidAt(t))
  const rig = personRig(kid)
  const head = rig.world.head
  const r = rig.body.headR * rig.scale
  const mouth: Pt = [head[0] + TEETH_X[LOST] * r, head[1] + MOUTH_Y * r]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stump t={t} />
        <Songbird t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Person {...kid} />
          <Notice x={head[0]} y={head[1] - 2} r={r} show={during(t, TOUCH + 0.1, TOUCH + 0.8, 0.15)} dir={1} />
        </Layer>
        <LostTooth t={t} from={mouth} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'あさ。', sound: 'pop' },
    { at: WALK, label: 'ねむそうな 子が あるいてくる' },
    { at: YAWN, label: 'ふわあ、と 大きな あくび' },
    { at: POP, label: 'まえばが ぽろっと とれる', sound: 'pop' },
    { at: TOUCH, label: 'ゆびで さわって たしかめる' },
    { at: GRIN, label: 'まえばが 1本 かけて いる。にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '欠 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
