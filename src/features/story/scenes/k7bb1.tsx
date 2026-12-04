/*
 * 箱(はこ): たけ で あんだ 箱に、おもちゃを しまう。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … 左の たけの くき(上から のびる)に ついた、たれた 葉
 *   4・5・6画目 … 右の たけの くき に ついた、たれた 葉
 *   7画目(一)   … 木の よこに のびた えだ
 *   8画目(丨)   … 木の みき
 *   9・10画目   … 左右に たれた えだ
 *   11画目(丨)  … たけの 箱の 左はしの かど(はしら)
 *   12画目      … 箱の ふち(ふた の ほう の へり と 右がわ)
 *   13・14・15画目 … 箱を あんだ たけの おび(3だん)
 *
 * ながれ
 *   たけ と 木が のびて、たけ の 箱が あみあがる
 *   → おもちゃを ちらかした 女の子が あるいてきて、箱に 気づく「はっ」
 *   → しゃがんで おもちゃ(ボール と つみ木)を ひろい、箱の ところへ はこぶ
 *   → 1つずつ 箱へ ぽいっ と 入れる → 手を のばして ふたを とじる → 「できた!」
 *   → ほね が ひかって、絵が うすくなり、字「箱」が のこる
 *
 * 人は Person。あるきは walk、しゃがむのは posture('squat')、おもちゃを もつのは holdPose。
 * 箱・おもちゃ・たけ・木 は この場面で 描く(1回きりの 物)。
 */
import type { ReactNode } from 'react'
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sigh, walk, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '箱'

/** くぎり の時間(秒) */
const ARRIVE = 1.4
const STOP = 2.6
const NOTICE = 2.7
const SQUAT = 3.2
const RISE = 3.95
const CARRY = 4.3
const ARRIVED = 5.0
const TOSS = [5.2, 5.7] as const
const FLIGHT = 0.5
const LID = 6.5
const CHEER = 7.1
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const KID_HEIGHT = 44
const KID_START = -14
/** おもちゃを ひろう ところ / 箱の まえで とまる ところ */
const PICK_X = 26
const BOX_STAND_X = 50

/** 色(たけ・箱) */
const BAMBOO = '#c9d77a'
const BAMBOO_DARK = '#8fae4a'
const WEAVE = '#e6cd7c'
const WEAVE_SHADE = '#cfb25a'
const WEAVE_BAND = '#a8842f'
const INSIDE = '#b79a4c'
const BALL = '#e5594f'
const BLOCK = '#4f9be0'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── 箱(11〜15画目) ───── */
const BOX_LEFT = 59
const BOX_RIGHT = 89
/** ふち の たかさ(ここから ふた が ひらく) */
const BOX_TOP = 46.5
const BOX_BOTTOM = 96
/** おもちゃが 入る ところ(箱の まんなかの 上) */
const BOX_MOUTH: readonly [Pt, Pt] = [[72, BOX_TOP], [80, BOX_TOP]]
/** ふたの たかさ(ひらいた とき) */
const LID_OPEN = 12.5
const LID_CLOSED = 3

/** たけで あんだ 箱(ふた は うしろ に ひらいて いる。とじると 上の ふち に なる) */
function Box({ t, lid, bump, children }: { readonly t: number; readonly lid: number; readonly bump: number; readonly children?: ReactNode }) {
  const weave = span(t, 0.5, 1.5, easeOut)
  const bands = [13, 14, 15].map((_, i) => span(t, 0.9 + i * 0.35, 1.3 + i * 0.35))
  const lidH = lerp(LID_OPEN, LID_CLOSED, lid)
  return (
    <Layer scaleY={1 - bump} origin={[74, BOX_BOTTOM]}>
      {/* ふた(うしろ に ひらく): ひらいて いるあいだ は うちがわ が 見える */}
      <rect x={BOX_LEFT + 2} y={BOX_TOP - lidH} width={BOX_RIGHT - BOX_LEFT - 4} height={lidH + 1} rx="1.6" fill={lid > 0.6 ? WEAVE : INSIDE} opacity={weave} />
      {children}
      <Layer scaleY={weave} origin={[74, BOX_BOTTOM]}>
        <rect x={BOX_LEFT} y={BOX_TOP} width={BOX_RIGHT - BOX_LEFT} height={BOX_BOTTOM - BOX_TOP} rx="2.2" fill={WEAVE} />
        <rect x={BOX_RIGHT - 6} y={BOX_TOP} width="6" height={BOX_BOTTOM - BOX_TOP} rx="2.2" fill={WEAVE_SHADE} />
        <Bone char={CHAR} n={11} color={WEAVE_BAND} width={2.4} />
        <Bone char={CHAR} n={12} color={WEAVE_BAND} width={2.2} />
      </Layer>
      {bands.map((p, i) => (p > 0 ? <Bone key={i} char={CHAR} n={13 + i} color={WEAVE_BAND} width={2.2} to={p} /> : null))}
    </Layer>
  )
}

/* ───── たけ(1〜6画目)と 木(7〜10画目) ───── */

/** 上から のびる たけの くき と、たれた 葉 */
function Bamboo({ t }: SceneProps) {
  const grow = span(t, 0, 0.9, backOut)
  const sway = wave(t, 3.2) * 1.2
  const stalk = (x: number, bottom: number) => (
    <g>
      <rect x={x - 1.5} y={-4} width="3" height={(bottom + 4) * grow} rx="1.5" fill={BAMBOO} />
      {[4, 11, 18].map((y) => (y < bottom * grow ? <rect key={y} x={x - 1.9} y={y} width="3.8" height="1.1" rx="0.5" fill={BAMBOO_DARK} /> : null))}
    </g>
  )
  const leaves = span(t, 0.35, 1.1, backOut)
  return (
    <>
      {stalk(29.3, 27)}
      {stalk(61.2, 24)}
      <Layer scale={leaves} origin={[45, 10]} rotate={sway}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={n % 2 === 0 ? PALETTE.leafDark : PALETTE.leaf} width={n === 3 || n === 6 ? 2.6 : 3.2} />
        ))}
      </Layer>
    </>
  )
}

/** 木(みき と えだ)。えだの 先に 小さな しげみ */
function TreeWood({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.25, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.6) * 1.2
  const tufts: readonly Pt[] = [[16.8, 55.5], [49.8, 51.8], [14.8, 85.8], [48.2, 71.8], [35, 41]]
  return (
    <>
      <ellipse cx="36" cy="97.6" rx={14 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[36, 97]}>
        <path d="M30 97.4 Q34 92 33.6 86 L38.6 86 Q38.4 92 43 97.4 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={5.4} />
      </Layer>
      <Layer scale={boughs} origin={[36, 56]}>
        {[7, 9, 10].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 7 ? 3.6 : 3.2} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[36, 56]} rotate={sway * 0.5}>
        {tufts.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="4.6" fill={PALETTE.leafDark} />
            <circle cx={x - 0.8} cy={y - 1.2} r="3.2" fill={PALETTE.leaf} />
          </g>
        ))}
      </Layer>
    </>
  )
}

/* ───── おもちゃ ───── */

/** 地面に ちらかった おもちゃの 場所(ボール・つみ木) */
const TOY_GROUND: readonly Pt[] = [[33, 93.2], [39.5, 93.5]]
/** 手に もったとき の 左右の ずれ */
const TOY_HOLD_DX = [-2.4, 2.6] as const
/** 箱に 入る ばしょ(ふちの 上) */
const TOY_TARGET: readonly Pt[] = [BOX_MOUTH[0], BOX_MOUTH[1]]

function Toy({ index, x, y, angle }: { readonly index: number; readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)})`}>
      {index === 0 ? (
        <>
          <circle r="2.8" fill={BALL} />
          <path d="M-2.6 -0.8 Q0 1 2.6 -0.8" fill="none" stroke="#ffffff" strokeWidth="0.7" />
          <circle cx="-0.9" cy="-1.1" r="0.6" fill="#ffffff" opacity="0.7" />
        </>
      ) : (
        <>
          <rect x="-2.6" y="-2.6" width="5.2" height="5.2" rx="0.9" fill={BLOCK} />
          <rect x="-2.6" y="-2.6" width="5.2" height="1.5" rx="0.7" fill="#8cc4f2" />
          <circle cx="0" cy="0.5" r="0.8" fill="#ffffff" opacity="0.85" />
        </>
      )}
    </g>
  )
}

/* ───── 女の子 ───── */

const STAND = posture('stand', 'right')
const SQUAT_POSE = posture('squat', 'right')
const IDLE_ARM: Limb = { swing: 3, bend: 8 }
const CHEER_ARM: Limb = { swing: 132, bend: 6 }
/** 箱の ふたへ とどく うで(手先が ふたの すぐ 手前) */
const LID_REACH: Limb = { swing: 135, bend: 4 }
/** 投げる とき、うでを ふりあげる 先 */
const THROW_REACH: Limb = { swing: 125, bend: 10 }

type KidState = {
  readonly props: ReturnType<typeof walk> & { readonly y: number; readonly pose: PersonPose; readonly face: 'worried' | 'surprised' | 'smile' | 'strain' | 'joy'; readonly lift: number; readonly gazeY: number }
  readonly toys: readonly { readonly x: number; readonly y: number; readonly angle: number; readonly stage: 'ground' | 'hand' | 'air' | 'box' | 'gone' }[]
}

function kidAt(t: number): KidState {
  const first = walk(t, { from: KID_START, to: PICK_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const second = walk(t, { from: PICK_X, to: BOX_STAND_X, start: CARRY, end: ARRIVED, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const base = t < CARRY ? first : second
  const place = { ...base, y: GROUND, pose: STAND }
  const hold = holdPose(place, 'chest', 8)
  // しゃがむ → ひろう → 立つ
  const squat = span(t, SQUAT, SQUAT + 0.4, easeInOut) * (1 - span(t, RISE - 0.05, RISE + 0.3, easeInOut))
  const reach = span(t, SQUAT + 0.3, SQUAT + 0.5)
  const holdK = span(t, RISE - 0.1, RISE + 0.3)
  const squatBody = mixPose(STAND, SQUAT_POSE, squat)
  // 投げる/ふたを とじる とき の うで(手前の うで = 左)
  const throwK = Math.max(...TOSS.map((at) => during(t, at - 0.2, at + 0.2, 0.1)))
  const lidK = during(t, LID - 0.3, LID + 0.65, 0.25)
  const cheer = span(t, CHEER, CHEER + 0.3, easeOut)
  const nearHold = hold.pose.leftArm ?? IDLE_ARM
  const farHold = hold.pose.rightArm ?? IDLE_ARM
  const nearBase = mixLimb(mixLimb(squatBody.leftArm ?? IDLE_ARM, { to: [TOY_GROUND[0][0] + 1, 91.5] }, reach), nearHold, holdK)
  const tossed = t >= TOSS[1] + 0.2 ? 1 : 0
  const nearArm = t >= CHEER ? mixLimb(IDLE_ARM, CHEER_ARM, cheer) : mixLimb(mixLimb(mixLimb(nearBase, THROW_REACH, throwK), LID_REACH, lidK), IDLE_ARM, t >= TOSS[1] + 0.4 && t < LID - 0.3 ? 1 : 0)
  const farArm = t >= CHEER ? mixLimb(IDLE_ARM, CHEER_ARM, cheer) : mixLimb(mixLimb(squatBody.rightArm ?? IDLE_ARM, farHold, holdK), IDLE_ARM, tossed)
  const pose: PersonPose = { ...(squat > 0.001 ? squatBody : base.pose), leftArm: nearArm, rightArm: farArm, torso: squatBody.torso ?? 0, head: squatBody.head ?? 0 }
  const lift = cheer > 0 ? Math.abs(Math.sin(span(t, CHEER + 0.1, CHEER + 0.9) * Math.PI * 2)) * 3.2 : lidK > 0.6 ? 1.6 : 0
  const face = t >= CHEER ? 'joy' : t < NOTICE ? 'worried' : t < SQUAT ? 'surprised' : throwK > 0.3 ? 'strain' : 'smile'
  // おもちゃ
  const toys = TOY_GROUND.map((ground, i) => {
    const handAt: Pt = [hold.at[0] + TOY_HOLD_DX[i], hold.at[1]]
    const target = TOY_TARGET[i]
    const flight = span(t, TOSS[i], TOSS[i] + FLIGHT)
    const fall = span(t, TOSS[i] + FLIGHT, TOSS[i] + FLIGHT + 0.35, (k) => k * k)
    if (t < 0.9) return { x: ground[0], y: ground[1], angle: 0, stage: 'gone' as const }
    if (t >= TOSS[i] + FLIGHT) return { x: target[0], y: lerp(target[1], target[1] + 24, fall), angle: i === 0 ? 40 : -12, stage: 'box' as const }
    if (flight > 0) {
      const e = easeOut(flight)
      return { x: lerp(handAt[0], target[0], flight), y: lerp(handAt[1], target[1], e) - Math.sin(flight * Math.PI) * 16, angle: flight * 300, stage: 'air' as const }
    }
    const lift2 = span(t, RISE - 0.1, RISE + 0.3 + i * 0.1, easeInOut)
    if (t >= RISE - 0.1) return { x: lerp(ground[0], handAt[0], lift2), y: lerp(ground[1], handAt[1], lift2) - Math.sin(lift2 * Math.PI) * 3, angle: 0, stage: lift2 >= 1 ? ('hand' as const) : ('air' as const) }
    return { x: ground[0], y: ground[1], angle: 0, stage: 'ground' as const }
  })
  return { props: { ...base, y: GROUND, pose, face, lift, gazeY: t < NOTICE || (t >= SQUAT && t < RISE) ? 0.8 : 0 }, toys }
}

/* ───── 小鳥 と おちば ───── */

/** たけの 葉に とまる 小鳥。女の子が 「できた!」と とびはねると とんでいく */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 0.9, 1.7, easeOut)
  const leave = span(t, CHEER + 0.05, CHEER + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Pt = [48.5, 21.6]
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? lerp(118, perch[0], arrive) : lerp(perch[0], -10, leave)
  const y = arrive < 1 ? lerp(6, perch[1], arrive) - Math.sin(arrive * Math.PI) * 6 : lerp(perch[1], 2, leave)
  const hop = flying ? 0 : Math.max(0, wave(t, 1.3)) * 0.8
  return <Bird x={x} y={y - hop} t={t} flying={flying} facing={leave > 0 ? 'left' : 'left'} />
}

function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 3.0, 6.6)
  if (p <= 0 || p >= 1) return null
  const x = 18 + p * 6 + Math.sin(p * 9) * 5
  return <path d="M0 -2.8 Q2.4 0 0 2.8 Q-2.4 0 0 -2.8 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.45" transform={`translate(${x.toFixed(2)} ${(38 + p * 56).toFixed(2)}) rotate(${(Math.sin(p * 9) * 50 + 20).toFixed(1)})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const rig = personRig(kid.props)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const lid = span(t, LID, LID + 0.55, easeInOut)
  // おもちゃが 箱に ぽとん と おちると、箱が 少し へこむ
  const bump = Math.max(...TOSS.map((at) => Math.sin(span(t, at + FLIGHT + 0.25, at + FLIGHT + 0.5) * Math.PI) * 0.025))
  const air = kid.toys.map((toy, i) => ({ toy, i })).filter(({ toy }) => toy.stage === 'air' || toy.stage === 'hand')
  const inBox = kid.toys.map((toy, i) => ({ toy, i })).filter(({ toy }) => toy.stage === 'box')
  const onGround = kid.toys.map((toy, i) => ({ toy, i })).filter(({ toy }) => toy.stage === 'ground')
  const bump2 = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <TreeWood t={t} />
        <Bamboo t={t} />
        <Songbird t={t} />
        <FallingLeaf t={t} />
        {/* ちらかった おもちゃ */}
        <Layer opacity={span(t, 0.8, 1.1)}>
          {onGround.map(({ toy, i }) => <Toy key={i} index={i} x={toy.x} y={toy.y} angle={toy.angle} />)}
        </Layer>
        {/* 箱の おく(うしろの ふた)→ 中へ おちる おもちゃ → 箱の 手前の かべ */}
        <Layer scale={span(t, 0.5, 1.2, backOut)} opacity={span(t, 0.5, 0.7)} origin={[74, GROUND]}>
          <Box t={t} lid={lid} bump={bump}>
            {inBox.map(({ toy, i }) => <Toy key={i} index={i} x={toy.x} y={toy.y} angle={toy.angle} />)}
          </Box>
        </Layer>
        <Layer opacity={span(t, ARRIVE - 0.05, ARRIVE + 0.1)}>
          <Person {...kid.props} look={LOOKS.girl} />
          <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, SQUAT - 0.1, 0.15)} dir={1} />
          <Sigh x={head[0] - 4} y={head[1] - 5} p={span(t, 2.0, 2.5)} show={during(t, 2.0, 2.5, 0.15) * (t < NOTICE ? 1 : 0)} dir={-1} />
        </Layer>
        {air.map(({ toy, i }) => <Toy key={i} index={i} x={toy.x} y={toy.y} angle={toy.angle} />)}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump2} origin={[54.5, 54.5]}>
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
    { at: 0, label: 'たけ と 木が のびて、たけの 箱が あみあがる', sound: 'pop' },
    { at: ARRIVE, label: 'おもちゃを ちらかした 女の子が くる' },
    { at: NOTICE, label: '箱に 気づく', sound: 'pop' },
    { at: SQUAT, label: 'おもちゃを ひろう' },
    { at: TOSS[0], label: '箱に ぽいっ と 入れる', sound: 'pop' },
    { at: LID, label: 'ふたを とじる', sound: 'pop' },
    { at: CHEER, label: 'できた! かたづいた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '箱 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
