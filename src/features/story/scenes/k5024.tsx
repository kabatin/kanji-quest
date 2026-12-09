/*
 * 値(ね・あたい): お店の人が 品物を よく 見て、値札を はる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … (絵には ださず) 亻の はらい。字に なるとき だけ あらわれる
 *   2画目(丨)   … お店の人の どう と あし
 *   3画目(一)   … 店の ひさしの はり(赤白の ひさしを ささえる 木)
 *   4画目(丨)   … ひさしを つきぬけて たつ はた ざお(はたは 店の しるし)
 *   5画目(丨)   … 品物だなの 左の はしら
 *   6画目(┐)   … 品物だなの 上の いた と 右の はしら
 *   7・8・9画目 … 品物を のせる 3だんの たな
 *   10画目(L)   … 品物だなを のせた 台(左の いた と 下の いた)
 *
 * ながれ
 *   お店が できて、品物が ならぶ → 店の人が あるいてきて、ねだんが わからず こまる(「?」)
 *   → 品物を 前かがみに よく 見る → 「そうだ!」と ひらめく
 *   → 値札を 手に とり、たなに はる → 小鳥が ひさしに とまり、店の人は にっこり
 *   → ほね が ひかって、絵が うすくなり、字「値」が のこる
 *
 * 人は Person。あるきは walk。値札は 手の 先に もたせて、はる ところで たなに とめる。
 * 品物(りんご・みかん・はこ)・ひさし・はた は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, mixLimb, Notice, PALETTE, Person, personRig, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '値'

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const ARRIVE = 2.3
const LOOK = 2.9
const IDEA = 4.5
const TAKE = 4.9
const REACH = 5.5
const STICK = 6.0
const BACK = 6.5
const INK = 7.3
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const SHOP_X = 26.8
const HEIGHT = 58

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const WOOD = PALETTE.bark
const WOOD_DARK = '#a5764b'
const BOARD = '#f6e4bd'
const RED = '#e5463b'
const CREAM = '#f6e6c4'
const APPLE = '#e8504a'
const ORANGE = '#f5a031'

/** 値札を はる ところ(5画目の はしら の よこ、たなの 前) */
const TAG_AT: Pt = [53.2, 58.6]
/** 手に もつ とき、手先 から 札の まんなか まで */
const TAG_IN_HAND: Pt = [1.2, -1.2]

/** たなの 3だん(7・8・9画目)の、x での たなの 高さ。品物は この 上に のる */
const shelfY = (row: 0 | 1 | 2, x: number): number => (row === 0 ? 55.5 - (x - 56) * 0.107 : row === 1 ? 67.2 - (x - 56.5) * 0.103 : 79.3 - (x - 56) * 0.093)

type Good = { readonly row: 0 | 1 | 2; readonly x: number; readonly kind: 'apple' | 'orange' | 'box'; readonly at: number }
/** 品物。ひとつずつ ぽん と ならぶ */
const GOODS: readonly Good[] = [
  { row: 2, x: 62, kind: 'apple', at: 0.7 },
  { row: 2, x: 71, kind: 'apple', at: 0.85 },
  { row: 2, x: 81, kind: 'orange', at: 1.0 },
  { row: 1, x: 63, kind: 'orange', at: 0.9 },
  { row: 1, x: 73, kind: 'box', at: 1.05 },
  { row: 1, x: 82, kind: 'apple', at: 1.2 },
  { row: 0, x: 63, kind: 'box', at: 1.1 },
  { row: 0, x: 72, kind: 'orange', at: 1.25 },
  { row: 0, x: 81, kind: 'apple', at: 1.4 },
]

function GoodItem({ t, good }: { readonly t: number; readonly good: Good }) {
  const base = shelfY(good.row, good.x) - 1.1
  const pop = span(t, good.at, good.at + 0.3, backOut)
  const r = 3.1
  return (
    <Layer x={good.x} y={base} scale={Math.max(0, pop)} origin={[0, 0]}>
      {good.kind === 'box' ? (
        <>
          <rect x={-3.4} y={-5.2} width={6.8} height={5.2} rx={0.8} fill="#d9a35f" />
          <rect x={-3.4} y={-5.2} width={6.8} height={1.6} rx={0.6} fill="#c28845" />
          <rect x={-0.6} y={-5.2} width={1.2} height={5.2} fill="#f2d9a6" />
        </>
      ) : (
        <>
          <circle cx={0} cy={-r} r={r} fill={good.kind === 'apple' ? APPLE : ORANGE} />
          <circle cx={-1} cy={-r - 1} r={0.9} fill="#ffffff" opacity={0.45} />
          <path d={`M0 ${-2 * r + 0.2} q0.2 -1.4 1 -1.8`} fill="none" stroke={good.kind === 'apple' ? '#6b4528' : '#3f9c59'} strokeWidth={0.6} strokeLinecap="round" />
        </>
      )}
    </Layer>
  )
}

/** ひさし: 赤白の ぬの。はり(3画目)の 上に かかり、すそは はり の 下へ ひだに なる */
function Awning({ t }: SceneProps) {
  const drop = mix(t, 0.35, 0.8, -14, 0, backOut)
  const stripes = [0, 1, 2, 3, 4, 5]
  const left = 46
  const w = 8.4
  return (
    <Layer y={drop} opacity={span(t, 0.35, 0.5)}>
      {stripes.map((i) => (
        <g key={i}>
          <path d={`M${left + i * w + 1.2} 17.5 H${left + (i + 1) * w - 1.2} L${left + (i + 1) * w} 27 H${left + i * w} Z`} fill={i % 2 === 0 ? RED : CREAM} />
          <path d={`M${left + i * w} 26.6 H${left + (i + 1) * w} a${w / 2} 3.8 0 0 1 ${-w} 0 Z`} fill={i % 2 === 0 ? RED : CREAM} />
        </g>
      ))}
      <Bone char={CHAR} n={3} color={WOOD} width={2.4} />
    </Layer>
  )
}

/** はたざお: ひさし を つきぬけて たつ。てっぺんで 赤い はた が ゆれる */
function Banner({ t }: SceneProps) {
  const grow = span(t, 0.5, 0.9, backOut)
  const flutter = wave(t, 0.9) * 1.2
  return (
    <Layer scaleY={grow} origin={[69.5, 41]}>
      <Bone char={CHAR} n={4} color={WOOD} width={1.8} />
      <circle cx={70.6} cy={14.4} r={1.5} fill="#f2c14b" />
      <path d={`M69.6 16 Q${75 + flutter} ${15.2 + flutter * 0.4} 80 ${16.4 + flutter} Q${75 + flutter} ${19 - flutter * 0.3} 69.4 21 Z`} fill="#3f8fd8" />
    </Layer>
  )
}

/** 品物だな と 台(5・6・7・8・9画目 と 10画目) */
function Rack({ t }: SceneProps) {
  const up = span(t, 0.1, 0.6, backOut)
  return (
    <Layer scaleY={up} origin={[70, 96]}>
      <ellipse cx={72} cy={97.6} rx={34} ry={2.6} fill="#000000" opacity={0.1} />
      <rect x={55.2} y={41} width={32.8} height={39.5} fill={BOARD} />
      {/* たなの うらがわ に、うすい かげ */}
      <rect x={55.2} y={41} width={32.8} height={39.5} fill="#e9cf9a" opacity={0.35} />
      {[7, 8, 9].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={2.2} />
      ))}
      <Bone char={CHAR} n={5} color={WOOD} width={2.4} />
      <Bone char={CHAR} n={6} color={WOOD} width={2.6} />
      <Bone char={CHAR} n={10} color={WOOD_DARK} width={3.2} />
    </Layer>
  )
}

/** 値札: ひもで とめた 小さな 札(まんなかが 0,0)。赤い ふち に しろい ところ、ねだんの しるし(2本線) */
function Tag({ x, y, rotate, scale }: { readonly x: number; readonly y: number; readonly rotate: number; readonly scale: number }) {
  if (scale <= 0) return null
  return (
    <Layer x={x} y={y} rotate={rotate} scale={scale} origin={[0, -2.4]}>
      <path d="M0 -2.4 Q-1.6 -4.6 0 -5.4" fill="none" stroke="#7a5a3a" strokeWidth={0.5} strokeLinecap="round" />
      <rect x={-3} y={-2.2} width={6} height={4.4} rx={0.9} fill={RED} />
      <rect x={-2.3} y={-1.5} width={4.6} height={3} rx={0.5} fill={CREAM} />
      <circle cx={-1.5} cy={-0.6} r={0.45} fill={RED} />
      <path d="M-0.6 -0.6 H1.7 M-1.6 0.7 H1.7" stroke="#3b3b3b" strokeWidth={0.5} strokeLinecap="round" />
    </Layer>
  )
}

/** 店の 人の 場所と かっこう */
function keeperAt(t: number): PersonProps & { readonly reachTo: Pt } {
  const walking = walk(t, { from: SHOP_X - 46, to: SHOP_X, start: WALK_FROM, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 14 })
  const hang: Limb = { swing: 3, bend: 8 }
  // 前かがみ: 品物を よく 見る(あたまを 前へ、うでは ま下)
  const peer = span(t, LOOK, LOOK + 0.6, easeInOut) * (1 - span(t, IDEA - 0.1, IDEA + 0.2))
  // 手を のばして 値札を はる ときは 体も 前へ
  const reach = span(t, REACH - 0.1, STICK, easeInOut) * (1 - span(t, STICK + 0.1, BACK + 0.3, easeInOut))
  // 手 の うごき: たれる → 胸の まえ で 札を もつ → たなへ のばす → もどす
  const chestHand: Limb = { to: [40, 60] }
  const shelfHand: Limb = { to: [TAG_AT[0] - 1.2, TAG_AT[1] + 1.2] }
  const left = t < TAKE ? hang : t < REACH ? mixLimb(hang, chestHand, span(t, TAKE, TAKE + 0.4, easeInOut)) : t < STICK ? mixLimb(chestHand, shelfHand, span(t, REACH, STICK, easeInOut)) : mixLimb(shelfHand, hang, span(t, STICK + 0.15, BACK + 0.4, easeInOut))
  const worried = t < LOOK
  const face = worried ? 'worried' : t < IDEA ? 'normal' : t < IDEA + 0.5 ? 'surprised' : t < STICK ? 'smile' : 'joy'
  const pose = t < ARRIVE ? { ...walking.pose, torso: 4, head: 6 } : { leftArm: left, rightArm: hang, torso: peer * 12 + reach * 12, head: peer * 10 + reach * 2 }
  return { ...walking, y: GROUND, lean: peer * 3 + reach * 4, face, pose, reachTo: shelfHand.to as unknown as Pt }
}

/** ひさしの 上に 小鳥が とまる(店の人が にっこり する あたり) */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, STICK + 0.2, STICK + 1.0, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const hop = landed ? Math.max(0, wave(t, 0.9)) * 0.8 : 0
  return <Bird x={lerp(118, 86, arrive)} y={lerp(4, 14.6, arrive) - Math.sin(arrive * Math.PI) * 8 - hop} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const keeper = keeperAt(t)
  const rig = personRig(keeper)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const hand = rig.world.arms.left.end
  // 札: とる まで なし → 手の 中 → はる とき たなへ とまる(とまった あと は ゆらゆら)
  const appear = span(t, TAKE - 0.05, TAKE + 0.25, backOut)
  const toShelf = span(t, REACH + 0.2, STICK, easeInOut)
  const inHand: Pt = [hand[0] + TAG_IN_HAND[0], hand[1] + TAG_IN_HAND[1]]
  const stuck = t >= STICK
  const tagX = stuck ? TAG_AT[0] : lerp(inHand[0], TAG_AT[0], toShelf)
  const tagY = stuck ? TAG_AT[1] : lerp(inHand[1], TAG_AT[1], toShelf)
  const swing = stuck ? wave(t - STICK, 1.1) * 7 * (1 - span(t, STICK, STICK + 2.2)) : 0
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Rack t={t} />
        {GOODS.map((g) => (
          <GoodItem key={`${g.row}-${g.x}`} t={t} good={g} />
        ))}
        <Awning t={t} />
        <Banner t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...keeper} />
        </Layer>
        <Tag x={tagX} y={tagY} rotate={swing - (1 - toShelf) * 10} scale={appear * (1 + Math.sin(span(t, STICK, STICK + 0.3) * Math.PI) * 0.25)} />
        <Question x={head[0] + 4} y={head[1] - headR - 7} show={during(t, ARRIVE + 0.1, IDEA - 0.2, 0.25)} t={t} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, IDEA, IDEA + 0.5, 0.15)} dir={1} />
        <Hearts t={t} x={head[0] - 1} y={head[1] - headR - 3} show={during(t, STICK + 0.3, INK - 0.1, 0.25)} />
        <Songbird t={t} />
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
    { at: 0, label: 'お店が できて、品物が ならぶ', sound: 'pop' },
    { at: WALK_FROM, label: 'お店の人が やってくる' },
    { at: LOOK, label: '品物を よく 見る' },
    { at: IDEA, label: 'そうだ! ねだんを つけよう', sound: 'pop' },
    { at: REACH, label: '値札を たなに はる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '値 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
