/*
 * 効(きく): くすりを みずに まぜて のむと、からだに ちからが わいてくる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(交) … 左がわ。つくえの 上で くすりを まぜる ところ
 *                    (5・6画目 の ななめ線 は、つくえ・コップ・スプーン の あたり に かさなる)
 *   7画目(力の よこ)  … 力こぶを つくった 子の どう と うで の まわり(右がわ)
 *   8画目(力の ながい ノ) … からだの 中から わきあがる「ちから」の ひかり。足もとから あたまの 上へ のぼる
 *
 * ながれ
 *   つくえ が できる → ぐったり した 子が、スプーンの こな を コップの みず に いれて まぜる
 *   → みず が くすりの いろに かわる → ごくごく のむ
 *   → おなかが ぽわっと ひかる → 子は 元気に なって、右へ あるく
 *   → 正面を むいて、りょううで で 力こぶ。ひかり が 足もとから わきあがる
 *   → ほね が ひかって、絵が うすくなり、字「効」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixColor, mixLimb, Person, personRig, Sweat, Tool, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '効'

/** くぎり の時間(秒) */
const POP = 0.8
const POWDER = 1.1
const STIR_FROM = 2.0
const STIR_TO = 2.9
const PUT_SPOON = 3.2
const GRAB = 3.45
const LIFT = 3.95
const TILT_TO = 4.6
const LOWER = 5.1
const GLOW = 4.6
const TURN1 = 5.3
const WALK0 = 5.5
const WALK1 = 6.5
const TURN2 = 6.55
const FLEX = 6.95
const INK = 8.0
const DONE = 10.6
const DURATION = 11.4

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]

/** きまった時間に きまった 値を 通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

const GROUND = 96
const KID_X = 40
const GOAL_X = 70
const KID_HEIGHT = 44

/* ───── つくえ・コップ・スプーン ───── */
const TABLE_TOP = 80
const CUP: Pt = [22, 76.5] // コップの まんなか(つくえの 上)
const CUP_H = 7
const WATER = '#bfe6fb'
const MEDICINE = '#f2b8d8'
const POWDER_COLOR = '#f1cf85'
const SPOON_REST: { readonly end: Pt; readonly tip: Pt } = { end: [10.5, 79.4], tip: [17.5, 79.4] }
/** スプーン の さき から 手 まで(手は さきの 右上) */
const SPOON_GRIP: Pt = [5, -8]

/** 手の 場所(右手)。スプーンを もつ → コップを とる → のむ → もどす */
function handPoint(t: number, mouth: Pt): Pt {
  const stir = (STIR_TO - STIR_FROM) > 0 ? ((t - STIR_FROM) / (STIR_TO - STIR_FROM)) * Math.PI * 4 : 0
  const stirring: Pt = [27 + Math.cos(stir) * 1.6, 68.5 + Math.sin(stir) * 0.7]
  const cupHand: Pt = [CUP[0] + 3.2, CUP[1]]
  return keyed<Pt>(
    t,
    [
      [POP, [31, 72]],
      [POP + 0.4, [27, 64]],
      [STIR_FROM - 0.1, [27, 64]],
      [STIR_FROM, stirring],
      [STIR_TO, stirring],
      [PUT_SPOON, add(SPOON_REST.tip, SPOON_GRIP)],
      [GRAB, cupHand],
      [LIFT, add(mouth, [3.6, 0.5])],
      [LOWER - 0.1, add(mouth, [3.6, 0.5])],
      [LOWER + 0.4, cupHand],
    ],
    lerpPt,
  )
}

/** コップ(まんなか が 0,0)。水の たかさ level は 0〜1、tint は くすりの いろの 濃さ */
function Cup({ level, tint }: { readonly level: number; readonly tint: number }) {
  const top = CUP_H / 2 - (CUP_H - 0.8) * level
  const halfAt = (y: number): number => 2.5 + (CUP_H / 2 - y) / CUP_H
  const water = level > 0 ? `M${-halfAt(top)} ${top} L${halfAt(top)} ${top} L2.5 ${CUP_H / 2 - 0.4} L-2.5 ${CUP_H / 2 - 0.4} Z` : ''
  return (
    <>
      <path d={`M-3.5 ${-CUP_H / 2} L3.5 ${-CUP_H / 2} L2.5 ${CUP_H / 2} L-2.5 ${CUP_H / 2} Z`} fill="#ffffff" opacity="0.75" stroke="#9ab8c8" strokeWidth="0.5" strokeLinejoin="round" />
      {water && <path d={water} fill={mixColor(WATER, MEDICINE, tint)} />}
    </>
  )
}

function TableScene({ t }: SceneProps) {
  const pop = span(t, 0, POP - 0.2, backOut)
  const spoonOnTable = t >= PUT_SPOON
  return (
    <Layer scale={pop} origin={[21, GROUND]}>
      <rect x="8" y={TABLE_TOP} width="24" height="3.4" rx="1" fill="#b98558" />
      <rect x="8" y={TABLE_TOP + 3.4} width="24" height="1.2" fill="#8c5b3c" opacity="0.5" />
      <rect x="11.5" y={TABLE_TOP + 4} width="3" height={GROUND - TABLE_TOP - 4} fill="#a5764b" />
      <rect x="27.5" y={TABLE_TOP + 4} width="3" height={GROUND - TABLE_TOP - 4} fill="#a5764b" />
      {spoonOnTable && <Tool kind="stick" end={SPOON_REST.end} tip={SPOON_REST.tip} ink="#c9ccd2" width={1} />}
    </Layer>
  )
}

/* ───── 子ども ───── */

const HANG: Limb = { swing: 3, bend: 8 }

function kidAt(t: number, mouth: Pt): PersonProps & { readonly hand: Pt } {
  const walking = walk(t, { from: KID_X, to: GOAL_X, start: WALK0, end: WALK1, build: 'child', height: KID_HEIGHT })
  const place = t < TURN1 ? { x: KID_X, facing: 'left' as const, squash: 1 } : { x: walking.x, ...(t < TURN2 ? turnAround(t, TURN1, 'left', 'right') : turnAround(t, TURN2, 'right', 'front')) }
  const weak = 1 - span(t, GLOW, GLOW + 0.5)
  const drinking = during(t, GRAB, LOWER + 0.3, 0.3)
  const tilt = span(t, LIFT, TILT_TO, easeInOut) * (1 - span(t, TILT_TO + 0.2, LOWER))
  const hand = handPoint(t, mouth)
  const holding = t >= POP && t < LOWER + 0.45
  const flexK = span(t, FLEX, FLEX + 0.35, backOut)
  const tx = place.x
  const flexR: Limb = { to: [tx - 11.5, 57] }
  const flexL: Limb = { to: [tx + 11.5, 57] }
  let pose: NonNullable<PersonProps['pose']>
  if (t < TURN1) {
    const arm: Limb = holding ? mixLimb(HANG, { to: hand }, span(t, POP - 0.1, POP + 0.2)) : HANG
    pose = { rightArm: arm, leftArm: HANG, torso: 9 * weak - 2 * drinking, head: 9 * weak - 11 * tilt }
  } else if (t < TURN2) {
    pose = { ...walking.pose, torso: 2 }
  } else {
    pose = { leftArm: mixLimb(HANG, flexL, flexK), rightArm: mixLimb(HANG, flexR, flexK), torso: 0, head: -4 * flexK }
  }
  const face = t >= FLEX ? 'joy' : t >= GLOW ? 'smile' : tilt > 0.1 ? 'closed' : 'worried'
  return {
    ...walking,
    ...place,
    y: GROUND,
    look: LOOKS.boy,
    build: 'child',
    height: KID_HEIGHT,
    face,
    gazeY: t < GLOW ? 0.4 * weak : 0,
    opacity: span(t, 0.15, 0.4),
    pose,
    hand,
  }
}

/** 水の のこり と くすりの いろ */
function waterLevel(t: number): number {
  const filled = 0.8 * span(t, 0.2, POP)
  const drunk = 0.85 * span(t, LIFT + 0.2, TILT_TO) // ごくごく のんで、すこし のこす
  return filled * (1 - drunk)
}
const tintAt = (t: number): number => span(t, POWDER + 0.5, STIR_TO)

/** こな が スプーン から コップへ おちる */
function Powder({ t }: SceneProps) {
  return (
    <>
      {[0, 1, 2].map((i) => {
        const p = span(t, POWDER + i * 0.14, POWDER + i * 0.14 + 0.4)
        if (p <= 0 || p >= 1) return null
        return <circle key={i} cx={CUP[0] - 1 + i * 1.2} cy={lerp(71, 75, p)} r="0.75" fill={POWDER_COLOR} />
      })}
    </>
  )
}

/** かきまぜた みず の うず */
function Swirl({ t }: SceneProps) {
  const show = during(t, STIR_FROM, STIR_TO + 0.2, 0.15)
  if (show <= 0) return null
  const a = (t - STIR_FROM) * 7
  return (
    <ellipse cx={CUP[0]} cy={CUP[1] - 0.8} rx={1.6 + Math.sin(a) * 0.2} ry="0.5" fill="none" stroke="#ffffff" strokeWidth="0.4" opacity={show * 0.8} />
  )
}

/** のんだ しゅんかん、おなかが ぽわっと ひかる */
function BellyGlow({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const p = span(t, GLOW, GLOW + 0.7, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <>
      <circle cx={x} cy={y} r={3 + p * 11} fill="#ffe27a" opacity={(1 - p) * 0.55} />
      <circle cx={x} cy={y} r={2 + p * 6} fill="#fff6c8" opacity={(1 - p) * 0.8} />
    </>
  )
}

/** ちから の ひかり。8画目 の 足もとから あたまの 上へ のぼる */
function PowerBeam({ t }: SceneProps) {
  const beam = span(t, FLEX + 0.05, FLEX + 0.6, easeOut)
  if (beam <= 0) return null
  const shimmer = 1 + wave(t, 0.7) * 0.1
  return (
    <>
      <Bone char={CHAR} n={8} color="#fff1b8" width={5.4 * shimmer} opacity={0.7} from={1 - beam} to={1} />
      <Bone char={CHAR} n={8} color="#ffd24a" width={2} from={1 - beam} to={1} />
    </>
  )
}

/** 力こぶの まわり の ぐっ という 線 */
function Burst({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const p = span(t, FLEX, FLEX + 0.5, easeOut)
  if (p <= 0) return null
  const fade = 1 - span(t, FLEX + 0.8, FLEX + 1.4)
  return (
    <g stroke="#f2a93b" strokeWidth="1" strokeLinecap="round" opacity={fade}>
      {[-150, -120, -90, -60, -30].map((deg) => {
        const r = (deg * Math.PI) / 180
        const a = 12 + p * 3
        const b = a + 3 + p * 2
        return <path key={deg} d={`M${x + Math.cos(r) * a} ${y + Math.sin(r) * a} L${x + Math.cos(r) * b} ${y + Math.sin(r) * b}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // くちの 場所は 手の もとに なるので、うで を ぬいた すがた で さきに 求める
  const weak = 1 - span(t, GLOW, GLOW + 0.5)
  const tilt = span(t, LIFT, TILT_TO, easeInOut) * (1 - span(t, TILT_TO + 0.2, LOWER))
  const bare = personRig({ x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left', pose: { torso: 9 * weak - 2, head: 9 * weak - 11 * tilt } })
  const headR = bare.body.headR * bare.scale
  const mouth: Pt = [bare.world.head[0] - headR * 0.9, bare.world.head[1] + headR * 0.45]
  const kid = kidAt(t, mouth)
  const { hand, ...kidProps } = kid
  const holdingCup = t >= GRAB && t < LOWER + 0.4
  const holdingSpoon = t >= POP && t < PUT_SPOON
  const cupAt: Pt = holdingCup ? [hand[0] - 3.2, hand[1]] : CUP
  const cupTilt = holdingCup ? -tilt * 45 : 0
  const tools = holdingSpoon ? ({ right: { kind: 'stick', tip: add(hand, [-SPOON_GRIP[0], -SPOON_GRIP[1]]) } } as const) : undefined
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const headPos = personRig(kidProps).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[6, 100]} />
        <TableScene t={t} />
        {!holdingCup && (
          <g transform={`translate(${CUP[0]} ${CUP[1]})`}>
            <Cup level={waterLevel(t)} tint={tintAt(t)} />
          </g>
        )}
        <Swirl t={t} />
        <Powder t={t} />
        <Person {...kidProps} tools={tools} />
        {holdingCup && (
          <g transform={`translate(${cupAt[0]} ${cupAt[1]}) rotate(${cupTilt})`}>
            <Cup level={waterLevel(t)} tint={tintAt(t)} />
          </g>
        )}
        <Sweat t={t} x={headPos[0] - 7} y={headPos[1] - 5} show={during(t, 0.5, GRAB, 0.3) * weak} />
        <BellyGlow t={t} x={KID_X} y={74} />
        <PowerBeam t={t} />
        <Burst t={t} x={GOAL_X} y={62} />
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
    { at: 0, label: 'つくえ と コップ。ぐったり した 子', sound: 'pop' },
    { at: POWDER, label: 'くすりの こな を みず に いれて まぜる' },
    { at: GRAB, label: 'ごくごく のむ', sound: 'pop' },
    { at: GLOW, label: 'おなかが ぽわっと あたたかく なる' },
    { at: FLEX, label: 'ちからが わいて、力こぶ!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '効 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
