/*
 * 資(し): 子どもが かいがらを ひとつ、また ひとつ、たなに ためていく。たくわえ。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(次) … たなの 上の あたり。かいがらを おく 子どもの うで・かたの うえ(だいたいの 場所)
 *                   「つぎ つぎ」と ならんでいく ようす
 *   7・8画目      … かいがらを ためる たなの わく(ひだり の はしら・うえ・みぎ の はしら)
 *   9・10・11画目 … たなの 3だんの いた
 *   12・13画目    … たなの 2本の あし
 *
 * ながれ
 *   たなが できる(からっぽ) → 女の子が かごを もって あるいてくる。たなが からっぽで しょんぼり
 *   → かごから かいがらを ひとつ とって、たなに おく。また ひとつ、また ひとつ(だんだん うれしく)
 *   → たなに かいがらが ならんで、「たくわえが できた!」と 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「資」が のこる
 *
 * 人は Person、あるきは walk。かいがら・たな は ここで 描く(1回きり の 物)。
 * たな は 貝 の 字と おなじ つくり(わく・3だんの いた・2本の あし)なので Bone で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Hearts, LOOKS, mixLimb, Person, personRig, Sweat, walk, type PersonPose, type Placement, type Point } from '../sceneFigures'

const CHAR = '資'

const WOOD = '#b5835a'
const WOOD_DARK = '#8c5b3c'
const BACK_PANEL = '#f1dcc0'
const SHELL = '#fbe3ea'
const SHELL_EDGE = '#e59ab0'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.9
const ARRIVE_TO = 2.0
/** 1ぴき ならぬ 1つ あたり の 時間。かいがらを とって、おいて、もどる */
const ROUND = 1.2
const FIRST = 2.4
const ROUNDS = 4
const ALL_PLACED = FIRST + ROUND * ROUNDS
const INK = 7.6
const DONE = 10.4
const DURATION = 11

const GROUND = 96
const KID_X = 20
const KID_HEIGHT = 44
/** 子どもが かごから とる ところ(かご の 上) */
const BASKET_AT: Point = [29, 91]
/** たなの うえ に かいがらを おく 場所(下の だん から 順に) */
const SLOTS: readonly Point[] = [
  [39, 79],
  [46, 79],
  [40.5, 67.5],
  [47, 67.5],
]

/** たな(貝の 字と おなじ つくり)。できてから、かいがらを のせる */
function Shelf({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[53, 98]} opacity={span(t, 0, 0.25)}>
      <rect x="34" y="47" width="39" height="38" rx="1.5" fill={BACK_PANEL} />
      {[12, 13].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={3.6} />
      ))}
      {[7, 8].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={3.4} />
      ))}
      {[9, 10, 11].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={2.8} />
      ))}
    </Layer>
  )
}

/** 1この かいがら(おうぎがた)。x, y は 下の まんなか */
function Shell({ x, y, size = 1, tilt = 0 }: { readonly x: number; readonly y: number; readonly size?: number; readonly tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size})`}>
      <path d="M-3.2 0 Q-4.2 -4 0 -5.4 Q4.2 -4 3.2 0 Z" fill={SHELL} stroke={SHELL_EDGE} strokeWidth="0.45" strokeLinejoin="round" />
      <path d="M0 0 V-4.6 M-1.8 0 L-2 -4 M1.8 0 L2 -4" fill="none" stroke={SHELL_EDGE} strokeWidth="0.4" strokeLinecap="round" />
    </g>
  )
}

/** この 回の はじまり の 時間 */
const roundStart = (k: number) => FIRST + ROUND * k

/** いま 何回目 か(まだ はじまっていなければ -1)と、その中の 進み 0〜1 */
function currentRound(t: number): { readonly k: number; readonly q: number } {
  if (t < FIRST || t >= ALL_PLACED) return { k: -1, q: 0 }
  const k = Math.min(ROUNDS - 1, Math.floor((t - FIRST) / ROUND))
  return { k, q: (t - roundStart(k)) / ROUND }
}

/** 子どもの 場所と かっこう。かいがらを とる(おじぎ)→ たなへ ← もどる */
function kidAt(t: number): { readonly person: Placement & { readonly face: PersonFace; readonly pose: PersonPose }; readonly hand: Point | null; readonly k: number; readonly q: number } {
  const walking = walk(t, { from: -22, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT })
  const { k, q } = currentRound(t)
  const idle: PersonPose = { leftArm: { swing: 4, bend: 8 }, rightArm: { swing: 4, bend: 8 }, torso: 0, head: 0 }
  if (t < ARRIVE_TO) {
    const sad = t < ARRIVE_TO
    return { person: { ...walking, y: GROUND, pose: { ...walking.pose, head: 8, torso: 4 }, face: sad ? 'sad' : 'normal' }, hand: null, k, q }
  }
  // 手の うごき: かごへ → ひろう → たなへ → もどる
  const slot = SLOTS[Math.max(0, k)] ?? SLOTS[0]!
  const toBasket = k < 0 ? 0 : span(q, 0, 0.3, easeInOut)
  const toShelf = k < 0 ? 0 : span(q, 0.45, 0.75, easeInOut)
  const back = k < 0 ? 0 : span(q, 0.82, 1, easeInOut)
  const toBasketPose = mixLimb({ swing: 4, bend: 8 }, { to: BASKET_AT }, toBasket)
  const toShelfPose = mixLimb(toBasketPose, { to: [slot[0] - 1.5, slot[1] - 3] }, toShelf)
  const arm = mixLimb(toShelfPose, { swing: 4, bend: 8 }, back)
  const bow = k < 0 ? 0 : 20 * toBasket * (1 - toShelf) + 6 * toShelf * (1 - back)
  const hand = k < 0 ? null : personRig({ ...walking, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'right', pose: { ...idle, leftArm: arm, torso: bow } }).world.arms.left.end
  // 気もち: はじめ しょんぼり → だんだん うれしく → さいごは 大よろこび
  const done = t >= ALL_PLACED
  const cheer = span(t, ALL_PLACED, ALL_PLACED + 0.5, easeOut)
  const face: PersonFace = done ? 'joy' : k < 0 ? 'sad' : k <= 0 ? 'normal' : k < 2 ? 'smile' : 'joy'
  const jump = done ? Math.abs(wave(t - ALL_PLACED, 0.7)) * 3 * cheer : 0
  const pose: PersonPose = done
    ? { leftArm: { swing: 120, bend: 20 }, rightArm: { swing: 120, bend: 20 }, torso: -3, head: -6 }
    : { ...idle, leftArm: arm, torso: bow, head: bow * 0.3 }
  return { person: { ...walking, y: GROUND, lift: jump, pose, face }, hand, k, q }
}

type PersonFace = 'sad' | 'normal' | 'smile' | 'joy'

/** かごの かいがら。取るたびに へる */
function BasketShells({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const { k, q } = currentRound(t)
  const taken = t >= ALL_PLACED ? ROUNDS : Math.max(0, k) + (k >= 0 && q > 0.3 ? 1 : 0)
  const spots: readonly (readonly [number, number, number])[] = [
    [-2.6, 0.4, -12],
    [2.4, 0.2, 10],
    [-0.4, -1.4, 0],
    [0.6, 0.6, 18],
    [-3.4, -0.6, -20],
  ]
  return (
    <>
      <Basket x={x} y={y} width={13} />
      {spots.slice(0, Math.max(0, spots.length - taken)).map(([dx, dy, tilt]) => (
        <Shell key={`${dx}-${dy}`} x={x + dx} y={y - 4.4 + dy} size={0.8} tilt={tilt} />
      ))}
    </>
  )
}

/** たなに おかれた かいがら と、手に もっている かいがら */
function PlacedShells({ t, hand }: { readonly t: number; readonly hand: Point | null }) {
  const { k, q } = currentRound(t)
  return (
    <>
      {SLOTS.map((slot, i) => {
        const placedAt = roundStart(i) + ROUND * 0.75
        if (t < placedAt) return null
        const pop = 1 + Math.sin(span(t, placedAt, placedAt + 0.3) * Math.PI) * 0.25
        return <Shell key={i} x={slot[0]} y={slot[1]} size={pop} tilt={i % 2 === 0 ? -6 : 7} />
      })}
      {hand !== null && k >= 0 && q > 0.3 && q < 0.75 ? <Shell x={hand[0] + 0.5} y={hand[1] + 1.4} size={0.9} /> : null}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const { person, hand, k, q } = kidAt(t)
  const rig = personRig({ ...person, build: 'child', height: KID_HEIGHT, facing: 'right' })
  const head = rig.world.head
  const placedNow = k >= 0 ? during(t, roundStart(k) + ROUND * 0.75, roundStart(k) + ROUND * 0.75 + 0.5, 0.15) : 0
  const sparkle = Math.max(placedNow, 0)
  // さいごの よろこび
  const joy = during(t, ALL_PLACED + 0.1, INK, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shelf t={t} />
        <BasketShells t={t} x={BASKET_AT[0]} y={GROUND - 1.5} />
        <PlacedShells t={t} hand={hand} />
        <Person {...person} build="child" height={KID_HEIGHT} facing="right" look={LOOKS.girl} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, ARRIVE_FROM + 0.3, ARRIVE_TO + 0.2, 0.2)} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - 9} show={joy} />
        <Bird x={86 + wave(t, 2.2) * 2} y={14 + wave(t, 1.6) * 1.5} t={t} flying={false} />
        <g opacity={sparkle}>
          <circle cx={SLOTS[Math.max(0, k)]![0]} cy={SLOTS[Math.max(0, k)]![1] - 6} r={1 + q} fill="#fff6c8" />
        </g>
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
    { at: 0, label: 'からっぽの たなが できる', sound: 'pop' },
    { at: ARRIVE_FROM, label: '女の子が かごを もって あるいてくる' },
    { at: FIRST, label: 'かいがらを ひとつ ずつ たなに おく', sound: 'pop' },
    { at: ALL_PLACED, label: 'たくわえが できて 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '資 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
