/*
 * 助(たすける): ころんだ ともだちに 手を かして、ぐっと ひっぱって たすけおこす。
 *
 * ほね(画と絵の対応)
 *   1〜4画目  … 左の はこの つみ木(且): 左の たて線・上と右の ふち・まん中の 2本の しきり
 *   5画目     … はこの 下に しいた いた
 *   6画目     … 力: たすける 子の 手を のばして ひっぱる ひじ から 手(だいたい の 向き)
 *   7画目     … たすける 子の からだ と、ともだちへ のばした うで(左 下 へ ななめ)
 *   (字の 左がわ「且」は つみ木、右がわ「力」は ひっぱる 力)
 *
 * ながれ
 *   はこが つまれる → ともだち が 走ってきて、いしに つまずいて しりもちを つく(なく)
 *   → 女の子が かけつけて、手を さしだす → ぐっと 力を こめて ひっぱる
 *   → ともだちが 立ちあがって にっこり → ほね が ひかり、絵が うすくなって 字「助」が のこる
 *
 * 人は Person。あるきは walk、すわりは posture('sitFloor')、ふりむきは turnAround。
 * 手と手は おなじ 点を 目あてに { to } で とどかせる。いし は Rock、つみ木 は この場面で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Hearts, LOOKS, mixLimb, mixPose, Person, posture, Rock, Sweat, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '助'

/** くぎり の時間(秒) */
const RUN = 0.9
const TRIP = 2.4
const HELPER = 3.1
const REACH = 4.4
const PULL = 4.9
const UP = 5.8
const INK = 7.0
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
/** ともだち が すわる ところ(こし) */
const FRIEND_X = 56
const HELPER_X = 80
const ROCK_X = 66
/** 手と手 が あう 点。ひっぱる と すこし 上がる */
const HAND_LOW: readonly [number, number] = [67, 74]
const HAND_HIGH: readonly [number, number] = [67, 66]
const FRIEND_HEIGHT = 44
const HELPER_HEIGHT = 52

const BOX = '#d9a45f'
const BOX_DARK = '#b87f3c'
const BOX_BAND = '#f0c98a'

/** つみ木の はこ(左の はこ)。下から ぽん ぽん と 3つ つまれる */
function Crates({ t }: SceneProps) {
  const board = span(t, 0, 0.3, backOut)
  // 3つの はこ(下から)。1・2画目の ふち と 3・4画目の しきり に のる
  const rows = [
    { top: 58, bottom: 73, at: 0.2 },
    { top: 41, bottom: 58, at: 0.45 },
    { top: 24, bottom: 41, at: 0.7 },
  ] as const
  return (
    <>
      <Layer scaleX={board} origin={[32, 82]}>
        <Bone char={CHAR} n={5} color={BOX_DARK} width={4} />
      </Layer>
      {rows.map(({ top, bottom, at }) => {
        const p = span(t, at, at + 0.3, backOut)
        return (
          <Layer key={top} y={(1 - p) * -10} opacity={span(t, at, at + 0.1)}>
            <rect x="24" y={top + 0.8} width="21.4" height={bottom - top - 1.6} rx="1.4" fill={BOX} />
            <rect x="24" y={top + 0.8} width="21.4" height="2.4" rx="1" fill={BOX_BAND} />
            <path d={`M26.5 ${top + 7} H43`} stroke={BOX_DARK} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
          </Layer>
        )
      })}
    </>
  )
}

/** ともだち の 場所と かっこう */
function friendAt(t: number): PersonProps {
  const run = walk(t, { from: 126, to: ROCK_X - 2, start: RUN, end: TRIP, build: 'child', height: FRIEND_HEIGHT, step: 14, armSwing: 40 })
  // つまずいて、まえ(左)へ ずるっと すべって しりもち
  const fall = span(t, TRIP, TRIP + 0.55, easeOut)
  const x = t < TRIP ? run.x : ROCK_X - 2 - (ROCK_X - 2 - FRIEND_X) * fall
  const sit = posture('sitFloor', 'left')
  // ふりむいて、ひっぱられて たちあがる
  const turn = turnAround(t, HELPER + 0.3, 'left', 'right')
  const sitRight = posture('sitFloor', 'right')
  const standRight = posture('stand', 'right')
  const stand = span(t, PULL + 0.2, UP, easeInOut)
  const handK = span(t, PULL, UP, easeInOut)
  const handTarget = mixLimb({ to: HAND_LOW }, { to: HAND_HIGH }, handK)
  const base = mixPose(sitRight, standRight, stand)
  const reaching = span(t, REACH - 0.5, REACH, easeOut)
  const hang = base.leftArm ?? { swing: 20, bend: 20 }
  const pose = t < TRIP + 0.05 ? run.pose : t < HELPER + 0.3 ? { ...sit, torso: 8 + wave(t, 0.5) * 2 } : { ...base, leftArm: mixLimb(hang, handTarget, reaching) }
  const face = t >= UP + 0.2 ? 'joy' : t >= PULL ? 'worried' : t >= TRIP ? 'cry' : 'normal'
  return {
    ...run,
    ...(t >= HELPER + 0.3 ? turn : {}),
    x,
    y: GROUND,
    look: { ...LOOKS.boy, top: '#4f9be0' },
    face,
    gazeY: t >= TRIP && t < HELPER ? 1 : 0,
    pose,
    // たちあがる とき すこし 立つ
    lift: 0,
  }
}

/** たすける子 の 場所と かっこう */
function helperAt(t: number): PersonProps {
  const walking = walk(t, { from: 130, to: HELPER_X, start: HELPER, end: REACH - 0.4, build: 'child', height: HELPER_HEIGHT, step: 18, armSwing: 40 })
  const hand = mixLimb({ to: HAND_LOW }, { to: HAND_HIGH }, span(t, PULL, UP, easeInOut))
  const reach = span(t, REACH - 0.4, REACH, easeOut)
  const arm = mixLimb(walking.pose.rightArm ?? { swing: 10, bend: 10 }, hand, reach)
  // ぐっと ひっぱる とき、体を うしろへ かたむける
  const lean = mix(t, PULL, PULL + 0.35, 0, -12) * (1 - span(t, UP, UP + 0.4))
  const face = t >= UP + 0.2 ? 'smile' : t >= PULL ? 'strain' : t >= HELPER ? 'worried' : 'normal'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lean,
    opacity: span(t, HELPER - 0.05, HELPER + 0.1),
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 1),
    pose: { ...walking.pose, rightArm: arm, leftArm: t >= REACH - 0.4 ? { swing: 14, bend: 20 } : walking.pose.leftArm },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const friend = friendAt(t)
  const helper = helperAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Crates t={t} />
        <Rock x={ROCK_X} y={GROUND + 1} size={6} grow={span(t, 0.3, 0.7, backOut)} />
        <Person {...friend} />
        <Dust x={ROCK_X - 4} y={GROUND} p={span(t, TRIP, TRIP + 0.7)} />
        <Sweat t={t} x={helper.x - 9} y={GROUND - 54} show={during(t, PULL + 0.1, UP, 0.15)} />
        <Person {...helper} />
        <Hearts t={t} x={(friend.x ?? 56) + 10} y={GROUND - 54} show={during(t, UP + 0.4, INK, 0.2)} />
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
    { at: 0, label: 'はこが つまれる', sound: 'pop' },
    { at: RUN, label: 'ともだちが 走ってくる' },
    { at: TRIP, label: 'いしに つまずいて ころぶ', sound: 'pop' },
    { at: HELPER, label: '女の子が かけつける' },
    { at: PULL, label: '手を かして ぐっと ひっぱる', sound: 'pop' },
    { at: UP, label: 'ともだちが 立ちあがる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '助 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
