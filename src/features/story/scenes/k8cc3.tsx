/*
 * 賃(ちん): おかあさんに おつかいを まかされた 子が、お店で かいものを して、おだちん を もらう。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻)   … おかあさん。かみ から せなか、まっすぐ 立った からだ
 *   3画目           … お店の かんばんの ぼうの てっぺん から おりる ロープ
 *   4画目           … かんばんを つるす よこぼう
 *   5画目           … かんばんを つるす ひも
 *   6画目           … ぶらさがった かんばん(いた)
 *   7〜11画目(貝)  … お店の ならべだな(たて枠、よこ枠、3だんの たな)
 *   12・13画目      … お店の 左右に ひらいた 足
 *   (字の 貝 は おかね の かい。さいごに おだちん の コインが もどる)
 *
 * ながれ
 *   お店が たつ → おかあさんが 「おつかい おねがいね」と コインを わたす(子は ちょっと ふあん)
 *   → 子は うなずいて お店へ あるき、コインを だして りんごを かう
 *   → かごを もって もどる → おかあさんが よろこんで、おだちんの コインを かごへ いれる
 *   → 子は 大よろこび → ほね が ひかって、絵が うすくなり、字「賃」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、かごは holdPose。
 * お店と コインは この場面の 中で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Hearts, holdPose, LOOKS, mixLimb, mixPose, Person, personRig, shade, turnAround, walk, type Limb, type Placement, type PersonPose } from '../sceneFigures'

const CHAR = '賃'

/** くぎり の時間(秒) */
const HAND_OVER = 0.9
const TURN_OUT = 2.0
const WALK_OUT = 2.3
const ARRIVE = 3.1
const PAY = 3.2
const BASKET = 3.8
const TURN_BACK = 4.2
const WALK_BACK = 4.6
const HOME = 5.4
const REWARD = 5.6
const INK = 7.4
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const MOTHER_X = 9
const CHILD_HOME = 22
const CHILD_SHOP = 29
/** コインを わたす 場所 / お店で はらう 場所 */
const HANDOFF: readonly [number, number] = [16, 69]
const COUNTER: readonly [number, number] = [38, 70]

const WOOD = '#c99766'
const WOOD_DARK = '#a5764b'
const COIN = '#ffd24a'
const COIN_EDGE = '#e0a82e'
const FRUITS = ['#e5463b', '#ff9a3c', '#8bd69a']

const MOTHER = { x: MOTHER_X, y: GROUND, build: 'adult', height: 58, facing: 'right' } as const satisfies Placement
const HANG: Limb = { swing: 3, bend: 8 }
/** コインを にぎって、むねの まえに もつ うで */
const HOLD_COIN: Limb = { swing: 35, bend: 85 }

/** 小さな コイン */
function Coin({ x, y, show = 1, r = 2.1 }: { readonly x: number; readonly y: number; readonly show?: number; readonly r?: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <circle cx={x} cy={y} r={r} fill={COIN_EDGE} />
      <circle cx={x} cy={y} r={r * 0.72} fill={COIN} />
      <rect x={x - r * 0.12} y={y - r * 0.42} width={r * 0.24} height={r * 0.84} rx={r * 0.1} fill={COIN_EDGE} />
    </g>
  )
}

/** お店: かんばん(3〜6画目)、ならべだな(7〜11画目)、足(12・13画目) */
function Shop({ t }: SceneProps) {
  const build = span(t, 0, 0.8, backOut)
  const sign = span(t, 0.3, 0.9, backOut)
  return (
    <Layer scale={Math.max(0.001, build)} origin={[56, 99]}>
      {/* かんばんの ぼう(うしろ)。ならべだなの うしろを 通る */}
      <rect x="95.4" y="5" width="3.2" height="94" rx="1.6" fill={WOOD_DARK} />
      <rect x="66.6" y="40" width="2.4" height="58" rx="1.2" fill={WOOD_DARK} />
      <Layer opacity={sign}>
        <Bone char={CHAR} n={3} color={shade(WOOD_DARK, 0.1)} width={1.4} />
        <path d="M97 5.4 L78 9" fill="none" stroke={shade(WOOD_DARK, 0.1)} strokeWidth="1.4" strokeLinecap="round" />
        <Bone char={CHAR} n={4} color={WOOD_DARK} width={3.2} />
        <Bone char={CHAR} n={5} color={shade(WOOD_DARK, 0.1)} width={1.2} />
        <path d="M52 29.6 V40" fill="none" stroke={shade(WOOD_DARK, 0.1)} strokeWidth="1.2" strokeLinecap="round" />
        <Bone char={CHAR} n={6} color="#e3b985" width={7} />
        <Coin x={85} y={41} r={2.4} />
      </Layer>
      {/* ならべだな */}
      <rect x="36.4" y="50" width="39" height="37" rx="3" fill={WOOD} />
      {[84, 74, 64].map((y, row) =>
        [45, 56, 67].map((x, i) => <circle key={`${row}-${i}`} cx={x + (row % 2) * 2} cy={y - 2.6} r="2.7" fill={FRUITS[(row + i) % 3]} />),
      )}
      {[7, 8, 9, 10, 11].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={n <= 8 ? 2.8 : 2.2} />
      ))}
      <Bone char={CHAR} n={12} color={WOOD_DARK} width={3.2} />
      <Bone char={CHAR} n={13} color={WOOD_DARK} width={3.2} />
    </Layer>
  )
}

type ChildState = { readonly place: Placement; readonly pose: PersonPose; readonly face: 'worried' | 'smile' | 'joy'; readonly lift: number; readonly held: boolean }

/** 子どもの 場所・かっこう */
function childAt(t: number): ChildState {
  const common = { build: 'child', height: 44, armSwing: 10 } as const
  const out = walk(t, { from: CHILD_HOME, to: CHILD_SHOP, start: WALK_OUT, end: ARRIVE, ...common })
  const back = walk(t, { from: CHILD_SHOP, to: CHILD_HOME, start: WALK_BACK, end: HOME, ...common })
  const turn = t < WALK_OUT ? turnAround(t, TURN_OUT, 'left', 'right') : t >= TURN_BACK && t < WALK_BACK ? turnAround(t, TURN_BACK, 'right', 'left') : {}
  const moving = t < WALK_BACK ? { ...out, ...turn } : back
  const squash = 'squash' in turn ? (turn.squash as number) : undefined
  const base: Placement = { x: moving.x, y: GROUND, build: 'child', height: 44, facing: moving.facing, squash, pose: moving.pose }
  const arm = base.facing === 'left' ? 'rightArm' : 'leftArm'

  // はじめ: おかあさんから コインを うけとる → にぎって むねの まえに
  const receive = mixLimb(mixLimb(HANG, { to: HANDOFF }, span(t, HAND_OVER + 0.2, HAND_OVER + 0.7)), HOLD_COIN, span(t, HAND_OVER + 1.0, HAND_OVER + 1.4))
  // お店で コインを だして、はらう
  const pay = t < PAY + 0.4 ? mixLimb(HOLD_COIN, { to: COUNTER }, span(t, PAY, PAY + 0.35)) : { to: COUNTER }

  if (t < PAY) return { place: { ...base, pose: { ...base.pose, [arm]: receive, head: t < HAND_OVER + 1.4 ? 4 : 0 } }, pose: {}, face: t < HAND_OVER + 1.0 ? 'worried' : 'smile', lift: 0, held: false }
  const hold = holdPose(base, 'chest', 12)
  if (t < BASKET + 0.5) {
    const k = span(t, BASKET, BASKET + 0.5, easeInOut)
    const reach: PersonPose = { [arm]: pay, torso: 4 }
    return { place: { ...base, pose: mixPose(reach, hold.pose, k) }, pose: {}, face: 'smile', lift: 0, held: t >= BASKET + 0.25 }
  }
  // かごを もって あるく。おだちん を もらうと ぴょん と はねる
  const hop = Math.max(0, Math.sin(span(t, REWARD + 0.9, REWARD + 1.5) * Math.PI)) * 2.5
  return { place: { ...base, pose: { ...base.pose, ...hold.pose } }, pose: {}, face: t >= REWARD + 0.4 ? 'joy' : 'smile', lift: hop, held: true }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const child = childAt(t)
  const childPlace: Placement = { ...child.place, lift: child.lift }
  const hold = holdPose(child.place, 'chest', 12)

  // おかあさん: コインを わたす → おだちんを かごへ いれる
  const give1 = span(t, HAND_OVER, HAND_OVER + 0.5) * (1 - span(t, HAND_OVER + 1.0, HAND_OVER + 1.5))
  const give2 = span(t, REWARD - 0.2, REWARD + 0.3) * (1 - span(t, REWARD + 1.2, REWARD + 1.7))
  const reach = Math.max(give1, give2)
  const motherPlace: Placement = { ...MOTHER, pose: { leftArm: mixLimb(HANG, { to: HANDOFF }, reach), head: reach * -3 } }
  const motherHand = personRig(motherPlace).world.arms.left.end
  const side = childPlace.facing === 'left' ? 'right' : 'left'
  const childHand = personRig(childPlace).world.arms[side].end

  // コインの うごき
  const lerp = (a: readonly [number, number], b: readonly [number, number], k: number): [number, number] => [mix(k, 0, 1, a[0], b[0]), mix(k, 0, 1, a[1], b[1])]
  const handing = t < HAND_OVER + 0.9
  const coin1: readonly [number, number] = handing ? [motherHand[0], motherHand[1]] : [childHand[0], childHand[1]]
  const paid = span(t, PAY + 0.2, PAY + 0.55, easeOut)
  const coin1At = paid > 0 ? lerp([childHand[0], childHand[1]], COUNTER, paid) : coin1
  const coin1Show = (t >= HAND_OVER + 0.1 ? 1 : 0) * (t >= TURN_OUT - 0.02 && t < WALK_OUT ? 0 : 1) * (1 - span(t, BASKET - 0.1, BASKET + 0.2))
  const drop = span(t, REWARD + 0.35, REWARD + 0.85, easeIn2)
  const intoBasket: [number, number] = [hold.at[0], hold.at[1] - 3.2]
  const coin2At = lerp([motherHand[0], motherHand[1]], intoBasket, drop)
  const coin2Show = t >= REWARD - 0.1 ? 1 : 0

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shop t={t} />
        <Person {...motherPlace} look={LOOKS.woman} face={t >= REWARD ? 'joy' : 'smile'} />
        <Person
          {...childPlace}
          look={LOOKS.boy}
          face={child.face}
          held={child.held ? <Basket x={hold.at[0]} y={hold.at[1]} width={12} items={FRUITS.slice(0, 2)} /> : undefined}
        />
        <Coin x={coin1At[0]} y={coin1At[1]} show={coin1Show} />
        <Coin x={coin2At[0]} y={coin2At[1]} show={coin2Show} r={drop >= 1 ? 1.6 : 2.1} />
        <Hearts t={t} x={MOTHER_X + 6} y={34} show={during(t, REWARD + 0.9, REWARD + 2.2, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** ちょっと おそめに おちる うごき */
function easeIn2(x: number): number {
  return x * x
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'お店が たつ', sound: 'pop' },
    { at: HAND_OVER, label: 'おかあさんが おつかいを まかせる' },
    { at: WALK_OUT, label: 'お店へ いって、りんごを かう' },
    { at: WALK_BACK, label: 'かごを もって もどる' },
    { at: REWARD, label: 'おれいに おだちんを もらう', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '賃 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
