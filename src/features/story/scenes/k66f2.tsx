/*
 * 曲(まがる): おばあさんが、ほそい たけを くにゃっと まげて、かごを あむ。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ・たて) … かごの 左の ふち(わく)
 *   2画目(よこ・たて) … かごの 上の ふち と 右の ふち(わく)
 *   3・4画目          … かごの たての たけ(あみの たていと)
 *   5・6画目          … おばあさんが まげて とおす よこの たけ(あみの よこいと)
 *   かごは はじめ 少し ちいさく、字に なる まえに すっと 大きくなって 画の 場所に そろう
 *
 * ながれ
 *   かごの わくと たての たけが 立つ → おばあさんが ほそい たけを もつ
 *   → ぐぐっと まげる(くにゃっ!) → まげた たけを かごに とおして 1だん あむ
 *   → もう1ぽん まげて、もう1だん あむ → かごが できて おばあさんは にっこり
 *   → ほね が ひかって、絵が うすくなり、字「曲」が のこる
 *
 * 人は Person(おとしより・正面・せいざ)。手は { to, depth } で まえへ のばして たけを もたせる。
 * たけ(まげた ところ)・かご・たけやぶ は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Sweat, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '曲'

/** くぎり の時間(秒) */
const GRAB = 1.2
const BEND = 1.7
const BENT = 2.8
const TO_BASKET = 3.1
const WEAVE1 = 3.5
const WEAVE1_END = 4.6
const GRAB2 = 5.0
const WEAVE2 = 5.7
const WEAVE2_END = 6.7
const CHEER = 6.9
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
/** おばあさん(こし)の x と 背 */
const GRANDMA_X = 24
const GRANDMA_HEIGHT = 62
/** てまえ へ のばした 手の おくゆき */
const REACH = 8

/** かごの 大きさ: 画の 座標 → えの 座標。はじめ ちいさく、字に なる とき 1 に なる */
const SMALL = 0.7125
const SMALL_SHIFT: Point = [27.9, 24.6]

type Point = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** かごの 色(わく は かわいた たけ、あむ たけ は なまの みどり) */
const FRAME = '#cfa86a'
const FRAME_DARK = '#a98348'
const FRESH = '#7fbf4f'
const FRESH_LIGHT = '#b6e07f'
const STALK = '#6fae45'

/** きまった時間に きまった かたち を通り、あいだ を なめらかに つなぐ */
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

/* ───── 手の 場所(右手 = 画面の 左) ───── */

/** つくえ が ないので、ひざの 前で たけを もつ(y) */
const HOLD_Y = 77
/** まげる とき 2つの 手の まんなか */
const HOLD_X = 24
/** 1だん目・2だん目 を あむ 場所(かごの 左はし。手が かごに とどく) */
const ROW1_Y = 71
const ROW2_Y = 87.5
const BASKET_EDGE_X = 42.5
/** たけを おす 手(右手)。かごの 手前 */
const PUSH_X = 29

/** たけ を まげる あいだの 2つの 手の はば(ほそい たけ の ながさ は かわらない ので、まげると ちかづく) */
const handGap = (h: number): number => 30 - h * 1.35

interface Hands {
  readonly right: Point
  readonly left: Point
}

/** 手の まんなか から、まげた ぶん だけ ちかづいた 2つの 手 */
function holdingHands(h: number, y: number): Hands {
  const half = handGap(h) / 2
  return { right: [HOLD_X - half, y], left: [HOLD_X + half, y] }
}

/** たけ を まげる ふかさ(くにゃっ と まがって、少し はずんで おちつく) */
function bendDepth(t: number): number {
  const going = span(t, BEND, BENT - 0.35, easeOut)
  const settle = Math.sin(span(t, BENT - 0.35, BENT + 0.45) * Math.PI * 2) * 1.2 * (1 - span(t, BENT - 0.35, BENT + 0.55))
  const relax = 1 - span(t, TO_BASKET, TO_BASKET + 0.35, easeInOut)
  return (going * 9 + settle) * relax
}

/** 2ほん目の たけ(ちいさく まげる) */
function bendDepth2(t: number): number {
  const going = span(t, GRAB2 + 0.15, GRAB2 + 0.55, easeOut)
  const relax = 1 - span(t, GRAB2 + 0.6, WEAVE2, easeInOut)
  return going * 6 * relax
}

interface Work {
  readonly right: Limb
  readonly left: Limb
  /** たけを もっている あいだの まげぐあい(もっていない ときは null) */
  readonly bend: number | null
}

/** 手と、手に もった たけ。もっていない あいだは strip = null */
function workAt(t: number, rest: { readonly right: Limb; readonly left: Limb }): Work {
  const h1 = bendDepth(t)
  const h2 = bendDepth2(t)
  const hold1 = holdingHands(h1, HOLD_Y)
  const hold2 = holdingHands(h2, HOLD_Y + 1)
  const weave1: Hands = { right: [PUSH_X + wave(t, 0.5) * 1.4 * during(t, WEAVE1, WEAVE1_END, 0.1), ROW1_Y + 1.5], left: [BASKET_EDGE_X, ROW1_Y] }
  const weave2: Hands = { right: [PUSH_X + wave(t, 0.5) * 1.4 * during(t, WEAVE2, WEAVE2_END, 0.1), ROW2_Y + 1.5], left: [BASKET_EDGE_X, ROW2_Y] }
  const limb = (p: Point): Limb => ({ to: p, depth: REACH })
  const rightKeys: readonly (readonly [number, Limb])[] = [
    [GRAB - 0.3, rest.right],
    [GRAB, limb(hold1.right)],
    [TO_BASKET, limb(hold1.right)],
    [WEAVE1, limb(weave1.right)],
    [WEAVE1_END, limb(weave1.right)],
    [WEAVE1_END + 0.35, rest.right],
    [GRAB2 - 0.05, rest.right],
    [GRAB2 + 0.12, limb(hold2.right)],
    [GRAB2 + 0.6, limb(hold2.right)],
    [WEAVE2, limb(weave2.right)],
    [WEAVE2_END, limb(weave2.right)],
    [WEAVE2_END + 0.35, rest.right],
  ]
  const leftKeys: readonly (readonly [number, Limb])[] = rightKeys.map(([at], i) => {
    const holdPoints = [rest.left, hold1.left, hold1.left, weave1.left, weave1.left, rest.left, rest.left, hold2.left, hold2.left, weave2.left, weave2.left, rest.left]
    const p = holdPoints[i]
    return [at, Array.isArray(p) ? limb(p as Point) : (p as Limb)] as const
  })
  const right = keyed<Limb>(t, rightKeys, mixLimb)
  const left = keyed<Limb>(t, leftKeys, mixLimb)
  // たけは、手が にぎっている あいだ だけ 見える(ながさ は Scene で 手の 場所から きめる)
  const inFirst = t >= GRAB && t < WEAVE1_END
  const inSecond = t >= GRAB2 + 0.12 && t < WEAVE2_END
  return { right, left, bend: inFirst ? h1 : inSecond ? h2 : null }
}

/* ───── おばあさん ───── */

const SEIZA = posture('seiza', 'front')

function grandmaAt(t: number, work: Work): PersonProps {
  const bendNow = t >= BEND && t < TO_BASKET + 0.2
  const strain = bendNow && t >= BEND + 0.2
  const weaving = (t >= WEAVE1 && t < WEAVE1_END) || (t >= WEAVE2 && t < WEAVE2_END)
  const cheer = span(t, CHEER, CHEER + 0.35, easeInOut)
  const up: Limb = { swing: 150, bend: 22 + wave(t, 0.5) * 8 }
  const face = t >= CHEER ? 'joy' : strain ? 'strain' : weaving ? 'normal' : t >= WEAVE1_END ? 'smile' : 'smile'
  return {
    x: GRANDMA_X + (t >= WEAVE1 ? 1 : 0),
    y: GROUND,
    build: 'elder',
    height: GRANDMA_HEIGHT,
    facing: 'front',
    look: LOOKS.grandma,
    face,
    // 手もとの たけ を 見る。できたら こちら を 見る
    gazeY: (1 - cheer) * 0.8 * (t >= GRAB - 0.2 ? 1 : 0.2),
    opacity: span(t, 0.3, 0.55),
    pose: {
      ...SEIZA,
      rightArm: mixLimb(work.right, up, cheer),
      leftArm: mixLimb(work.left, up, cheer),
      torso: t >= CHEER ? 0 : bendNow ? 4 : 0,
      head: t >= CHEER ? -4 : 5,
    },
  }
}

/* ───── たけ・かご ───── */

/** まげた たけ。2つの 手の あいだ が うえへ ふくらむ */
function Strip({ from, to, h, color }: { readonly from: Point; readonly to: Point; readonly h: number; readonly color: string }) {
  const mid = (from[0] + to[0]) / 2
  const base = (from[1] + to[1]) / 2
  const d = `M${from[0].toFixed(2)} ${from[1].toFixed(2)} Q${mid.toFixed(2)} ${(base - h * 2).toFixed(2)} ${to[0].toFixed(2)} ${to[1].toFixed(2)}`
  return (
    <>
      <path d={d} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <path d={d} fill="none" stroke={FRESH_LIGHT} strokeWidth="0.7" strokeLinecap="round" transform="translate(0 -0.5)" opacity="0.8" />
    </>
  )
}

/** かご。画の 座標で 描いて、ちいさく して 手前に おく。ようすが できあがる とき 大きく する */
function Basket({ t }: SceneProps) {
  // わくと たてのたけ が 下から たちあがる
  const frame = span(t, 0.05, 0.75, backOut)
  const posts = span(t, 0.45, 1.0, easeOut)
  const row1 = span(t, WEAVE1, WEAVE1_END, easeInOut)
  const row2 = span(t, WEAVE2, WEAVE2_END, easeInOut)
  const grow = span(t, INK - 1.0, INK - 0.1, easeInOut)
  const scale = lerp(SMALL, 1, grow)
  const sx = lerp(SMALL_SHIFT[0], 0, grow)
  const sy = lerp(SMALL_SHIFT[1], 0, grow)
  // できあがりの はずみ
  const hop = Math.sin(span(t, CHEER, CHEER + 0.5) * Math.PI) * -1.4
  return (
    <g transform={`translate(${sx.toFixed(3)} ${(sy + hop).toFixed(3)}) scale(${scale.toFixed(4)})`}>
      <ellipse cx="54" cy="94" rx="40" ry="3.4" fill="#000000" opacity={0.1 * frame} />
      <Bone char={CHAR} n={1} color={FRAME_DARK} width={5.4} to={frame} />
      <Bone char={CHAR} n={2} color={FRAME_DARK} width={5.4} to={frame} />
      <Bone char={CHAR} n={1} color={FRAME} width={3.6} to={frame} />
      <Bone char={CHAR} n={2} color={FRAME} width={3.6} to={frame} />
      {[3, 4].map((n) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={FRAME_DARK} width={4.6} to={posts} />
          <Bone char={CHAR} n={n} color={FRAME} width={3} to={posts} />
        </g>
      ))}
      {[
        [5, row1],
        [6, row2],
      ].map(([n, p]) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={STALK} width={4.2} to={p} />
          <Bone char={CHAR} n={n} color={FRESH} width={3} to={p} />
          <Bone char={CHAR} n={n} color={FRESH_LIGHT} width={0.8} to={p} opacity={0.8} />
        </g>
      ))}
      {/* あみめ: 左の たて は よこの たけ の 上を とおる(たて と よこ が くみあう) */}
      {row1 > 0.55 && <Bone char={CHAR} n={3} color={FRAME} width={3} from={0.6} to={0.68} />}
    </g>
  )
}

/** おくの たけやぶ。ゆれる たけ の くき と 葉 */
function Bamboo({ t, x, lean }: { readonly t: number; readonly x: number; readonly lean: number }) {
  const sway = wave(t, 3.2, x) * 1.2
  const grow = span(t, 0, 0.8, backOut)
  return (
    <Layer rotate={sway + lean} origin={[x, GROUND]} scaleY={grow}>
      <rect x={x - 1.6} y="-4" width="3.2" height={GROUND + 6} rx="1.4" fill={FRESH} />
      <rect x={x - 0.4} y="-4" width="0.8" height={GROUND + 6} fill={FRESH_LIGHT} opacity="0.7" />
      {[14, 34, 54, 74].map((y) => (
        <rect key={y} x={x - 2} y={y} width="4" height="1.4" rx="0.7" fill={STALK} />
      ))}
      <path d={`M${x} 18 q-9 -2 -13 4 q8 1 13 -4 Z M${x} 38 q9 -2 13 4 q-8 1 -13 -4 Z`} fill={PALETTE.leaf} />
      <path d={`M${x} 58 q-8 -1 -11 4 q7 0 11 -4 Z`} fill={PALETTE.leafDark} />
    </Layer>
  )
}

/** はらはら おちる 竹の 葉 */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 2.0, 5.2)
  if (p <= 0 || p >= 1) return null
  const x = 96 - p * 24 + Math.sin(p * 8) * 5
  return <path d="M0 -3.6 Q1.4 0 0 3.6 Q-1.4 0 0 -3.6 Z" fill={PALETTE.leaf} transform={`translate(${x} ${14 + p * 78}) rotate(${Math.sin(p * 8) * 55 + 30})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const work = workAt(t, { right: SEIZA.rightArm ?? { swing: 24, bend: 56 }, left: SEIZA.leftArm ?? { swing: 30, bend: 50 } })
  const grandma = grandmaAt(t, work)
  const arms = personRig(grandma).world.arms
  const rp = arms.right.end
  const lp = arms.left.end
  const strip = work.bend === null ? null : { from: [rp[0] - 3.2, rp[1] + 0.8] as Point, to: [lp[0] + 1.2, lp[1]] as Point, h: work.bend }
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bamboo t={t} x={6} lean={-1} />
        <Bamboo t={t} x={102} lean={1} />
        <Basket t={t} />
        <Person {...grandma} />
        {strip && <Strip from={strip.from} to={strip.to} h={strip.h} color={FRESH} />}
        <Sweat t={t} x={GRANDMA_X + 10} y={GROUND - 36} show={during(t, BEND + 0.5, BENT + 0.4, 0.2)} />
        <FallingLeaf t={t} />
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
    { at: 0, label: 'かごの わくと たてのたけ が 立つ', sound: 'pop' },
    { at: GRAB, label: 'おばあさんが ほそい たけを もつ' },
    { at: BEND, label: 'ぐぐっ、くにゃっと まげる', sound: 'pop' },
    { at: WEAVE1, label: 'まげた たけを かごに とおして あむ' },
    { at: GRAB2, label: 'もう1ぽん まげて、もう1だん あむ' },
    { at: CHEER, label: 'かごが できた! にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '曲 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
