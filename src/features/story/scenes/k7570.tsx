/*
 * 異(ことなる): せつぶんの ひ、おにの おめん を かぶって りょうてを あげると、いつもと すがたが ちがう。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(田) … おにの おめん(おおきな 顔。たて・よこの すじ は 顔の ひたい・はな すじ・ほほ)
 *   6画目(一)    … めん を もつ 子の りょううで(うえに あげた かた から て)
 *   7・8画目(丨) … 子の うで と どう の すじ
 *   9画目(一)    … 子の かた(うで の つけね)
 *   10・11画目   … 子の 左右の あし
 *   (めん と 子 は だいたい 同じ 場所・同じ むき。うで は ほんとうの 長さの まま)
 *
 * ながれ
 *   へや の はこ の 上に、おにの おめん。子どもが あるいてきて、おそるおそる 見る(こまった 顔)
 *   → おめん を 手に とって ふりむき、顔の まえに あてる(ぎゃおー と まねっこ)
 *   → まんぞく して、りょうてを 高く あげて おめん を かかげる(大よろこび)
 *   → ほね が ひかって、絵が うすくなり、字「異」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Crate, LOOKS, mixLimb, Person, Room, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '異'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const ARRIVE = 2.4
/** おめん に 手を のばして とる */
const GRAB = 3.1
const TURN = 3.5
/** 顔の まえに あてる → あたまの 上へ かかげる */
const RAISE = 5.0
const UP = 5.9
const INK = 6.9
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const KID_X = 55
const KID_HEIGHT = 46
const BOX_X = 76
const MASK_W = 27
const MASK_H = 21
/** はこ の 上に おいた おめん の まんなか */
const MASK_REST: Pt = [BOX_X, 75]

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

const ONI_RED = '#e0523f'
const ONI_DARK = '#b83a2c'
const HORN = '#fff0c4'
const BEAN = '#c99a5b'

/** おめん の ばしょ(まんなか)。はこ → 手 → 顔の まえ → あたまの 上 */
function maskCenter(t: number, faceAt: Pt): Pt {
  const take = span(t, GRAB, TURN + 0.2, easeInOut)
  const lift = span(t, RAISE, UP, easeInOut)
  const held = lerpPt(MASK_REST, faceAt, take)
  return lerpPt(held, [KID_X, 40], lift)
}

/** おにの おめん。まんなか が (cx, cy)。つの 2本・まゆ・ぎょろ目・きば */
function OniMask({ cx, cy, tilt = 0 }: { readonly cx: number; readonly cy: number; readonly tilt?: number }) {
  const w = MASK_W
  const h = MASK_H
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${tilt})`} data-part="oni-mask">
      {/* つの */}
      <path d={`M${-w * 0.3} ${-h * 0.4} L${-w * 0.36} ${-h * 0.78} L${-w * 0.14} ${-h * 0.46} Z`} fill={HORN} />
      <path d={`M${w * 0.3} ${-h * 0.4} L${w * 0.36} ${-h * 0.78} L${w * 0.14} ${-h * 0.46} Z`} fill={HORN} />
      {/* 顔 */}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.38} fill={ONI_RED} />
      <path d={`M${-w / 2} ${h * 0.1} Q0 ${h * 0.62} ${w / 2} ${h * 0.1} L${w / 2 - 1.5} ${h * 0.2} Q0 ${h * 0.7} ${-w / 2 + 1.5} ${h * 0.2} Z`} fill={ONI_DARK} opacity="0.55" />
      {/* まゆ と 目 */}
      <path d={`M${-w * 0.36} ${-h * 0.28} L${-w * 0.08} ${-h * 0.12} M${w * 0.36} ${-h * 0.28} L${w * 0.08} ${-h * 0.12}`} stroke="#3a1f18" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx={-w * 0.22} cy={-h * 0.04} rx="2.5" ry="2.1" fill="#ffffff" />
      <ellipse cx={w * 0.22} cy={-h * 0.04} rx="2.5" ry="2.1" fill="#ffffff" />
      <circle cx={-w * 0.2} cy={-h * 0.03} r="1.1" fill="#3a1f18" />
      <circle cx={w * 0.2} cy={-h * 0.03} r="1.1" fill="#3a1f18" />
      {/* はな と 口 と きば */}
      <ellipse cx="0" cy={h * 0.1} rx="1.5" ry="1.1" fill={ONI_DARK} />
      <path d={`M${-w * 0.24} ${h * 0.27} Q0 ${h * 0.4} ${w * 0.24} ${h * 0.27}`} fill="none" stroke="#3a1f18" strokeWidth="1.2" strokeLinecap="round" />
      <path d={`M${-w * 0.17} ${h * 0.3} l1.6 3 l1.6 -2.6 M${w * 0.17} ${h * 0.3} l-1.6 3 l-1.6 -2.6`} fill="#ffffff" stroke="#ffffff" strokeWidth="0.6" strokeLinejoin="round" />
    </g>
  )
}

/** はこ の よこ に おいてある まめ(せつぶん) */
function Beans({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g fill={BEAN}>
      <ellipse cx={x} cy={y} rx="1.5" ry="1.1" />
      <ellipse cx={x + 3} cy={y - 0.4} rx="1.5" ry="1.1" />
      <ellipse cx={x + 1.4} cy={y - 1.9} rx="1.5" ry="1.1" />
    </g>
  )
}

function kidAt(t: number): Placement & { readonly pose: PersonPose; readonly face: 'worried' | 'surprised' | 'smile' | 'joy' | 'strain' } {
  const walking = walk(t, { from: -22, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'front')
  const faceAt = faceMask()
  const mask = maskCenter(t, faceAt)
  const reach = span(t, ARRIVE + 0.1, GRAB, easeInOut)
  if (t < TURN) {
    // よこむき: てまえ の 左手 を おめん へ のばす。むこうの 右手 は たらす
    const hang = { swing: 4, bend: 8 }
    const pose: PersonPose = t < ARRIVE ? { ...walking.pose, torso: 4, head: 6 } : { leftArm: mixLimb(hang, { to: [mask[0] - 3, mask[1] + 3] }, reach), rightArm: hang, torso: 6 * reach, head: 4 }
    const face = t < GRAB - 0.5 ? 'worried' : 'surprised'
    return { ...walking, y: GROUND, pose, face }
  }
  // 正面: りょうてで おめん の 左右の ふち を もつ
  const lifted = span(t, RAISE, UP)
  const sideX = MASK_W * 0.3
  const handY = mask[1] + MASK_H * 0.38
  const pose: PersonPose = {
    leftArm: { to: [mask[0] + sideX, handY], depth: 5 * (1 - lifted) },
    rightArm: { to: [mask[0] - sideX, handY], depth: 5 * (1 - lifted) },
    torso: 0,
    head: 0,
  }
  const face = lifted > 0.55 ? 'joy' : t < RAISE ? 'strain' : 'smile'
  return { ...walking, ...turn, x: KID_X, y: GROUND, pose, face }
}

/** 顔の まえ の おめん の ばしょ(あたま の まんなか) */
function faceMask(): Pt {
  return [KID_X, GROUND - KID_HEIGHT * 0.8]
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const mask = maskCenter(t, faceMask())
  const raised = t >= RAISE + 0.5
  const appear = span(t, 0, 0.6, backOut)
  const tilt = t < GRAB ? 0 : wave(t - GRAB, 0.9) * 3 * span(t, UP, UP + 0.4)
  const beanGlow = span(t, 0.2, 0.7)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const maskNode = <OniMask cx={mask[0]} cy={mask[1]} tilt={tilt} />
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={null} />
        <Layer scale={appear} origin={[BOX_X, GROUND]}>
          <Crate x={BOX_X} y={GROUND - 5.6} width={20} tape={false} />
          <Beans x={BOX_X + 14} y={GROUND - 1.5} />
        </Layer>
        <g opacity={beanGlow}>{!raised && maskNode}</g>
        <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.boy} />
        {raised && maskNode}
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
    { at: 0, label: 'はこの 上に おにの おめん', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが おそるおそる あるいてくる' },
    { at: GRAB, label: 'おめん を 手に とる', sound: 'pop' },
    { at: TURN + 0.3, label: '顔の まえに あてて、ぎゃおー' },
    { at: RAISE, label: 'りょうてを 高く あげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '異 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene