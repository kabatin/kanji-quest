/*
 * 葉(は): 大きな 木の えだに、うすい はっぱが いっぱい。かぜで ひらひら、1まい 手に ふってくる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(艹)  … 木の いちばん上の 細い えだ(1画目)と、そこから ぶらさがる 葉の ほそい くき(2・3画目)
 *   4画目(一)     … 木の 上のほうに よこへ のびた えだ
 *   5・10画目(丨) … 木の みき(5画目が 上、10画目が 下)
 *   6・7画目      … みき から わかれた 小さな えだ
 *   8画目         … (絵の 線は とくに 作らない。葉の かたまり と 字の 画は <Ink> が書く)
 *   9画目(一)     … みき から よこに のびた 下の えだ
 *   11・12画目    … 下へ たれた 左右の えだ
 *   (葉っぱ は えだの 先に、うすく ほそく しげる)
 *
 * ながれ
 *   木が そだち、えだの 先に 葉が ひらひら でてくる → 子が あるいてきて 木を 見上げる
 *   → かぜが ふいて 葉が ゆれ、何まいか ひらひら おちる(子は びっくり)
 *   → 子が 手を のばして、おちてきた 1まい を うけとめる → 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「葉」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, walk, Wind, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '葉'

/** くぎり の時間(秒) */
const WALK = 0.6
const ARRIVE = 2.7
/** かぜが ふきはじめる / おさまる */
const WIND = 3.0
const WIND_END = 6.0
/** 子が 手を のばしはじめる */
const REACH = 4.0
/** 葉が 手に おさまる */
const CATCH = 5.3
const INK = 6.6
const DONE = 9.8
const DURATION = 10.6

const GROUND = 97
/** 子の こし の x。みぎ の はし の 木の 下の えだ より 外 */
const KID_X = 93
const KID_HEIGHT = 44
/** 手を のばした とき の 手先、うけとめたあと(むね の まえ)の 手先 */
const HAND_UP: readonly [number, number] = [83, 51]
const HAND_LOW: readonly [number, number] = [85, 77]

/** 葉 1まい: つけね が (x, y)、rot = 0 で 上向き、size は 長さ。うすく ほそい かたち */
interface LeafSpec {
  readonly x: number
  readonly y: number
  readonly rot: number
  readonly size: number
  /** かぜで 枝から はなれて おちる 葉(start 秒 から dur 秒 かけて (ex, ey) へ) */
  readonly fall?: { readonly start: number; readonly dur: number; readonly ex: number; readonly ey: number; readonly catches?: boolean }
}

/** 枝の まわり に 足す 葉(むきと 大きさ だけ ちがう) */
const EXTRA_LEAVES: readonly LeafSpec[] = [
  { x: 40, y: 22, rot: 55, size: 9 },
  { x: 76, y: 19, rot: -60, size: 9 },
  { x: 20, y: 43, rot: -120, size: 9 },
  { x: 60, y: 40, rot: 150, size: 9 },
  { x: 48, y: 41, rot: -150, size: 9 },
  { x: 70, y: 39.6, rot: 150, size: 9 },
  { x: 30, y: 73, rot: 150, size: 9 },
  { x: 62, y: 71, rot: -150, size: 9 },
  { x: 70, y: 71, rot: 150, size: 9 },
  { x: 22, y: 94, rot: -120, size: 9 },
  { x: 40, y: 84, rot: -60, size: 8.5 },
  { x: 70, y: 82, rot: 20, size: 8.5 },
]

const BASE_LEAVES: readonly LeafSpec[] = [
  // いちばん上の えだ(1画目)
  { x: 24, y: 22, rot: -50, size: 8 },
  { x: 33, y: 22, rot: 30, size: 7 },
  { x: 46, y: 21, rot: -25, size: 8 },
  { x: 58, y: 20, rot: 35, size: 7.5 },
  { x: 70, y: 19, rot: -35, size: 7.5 },
  { x: 80, y: 18.5, rot: 25, size: 8 },
  { x: 88, y: 19, rot: 70, size: 8, fall: { start: 3.5, dur: 1.8, ex: 83, ey: 51, catches: true } },
  // ぶらさがる 葉の くき(2・3画目)の先
  { x: 43.3, y: 30, rot: 172, size: 8 },
  { x: 64.8, y: 28, rot: 188, size: 8 },
  // 上の よこえだ(4画目)
  { x: 15, y: 43, rot: -75, size: 8 },
  { x: 27, y: 42.5, rot: -20, size: 7.5 },
  { x: 40, y: 41.5, rot: 25, size: 7 },
  { x: 80, y: 39, rot: -30, size: 7.5 },
  { x: 90, y: 38.5, rot: 40, size: 7.5, fall: { start: 3.3, dur: 1.9, ex: 74, ey: 96 } },
  { x: 95.5, y: 38.8, rot: 80, size: 8, fall: { start: 3.9, dur: 1.7, ex: 68, ey: 96.5 } },
  // 小さな えだ(6・7画目)と 左がわ(8画目)の あたり
  { x: 73.4, y: 30, rot: -10, size: 7 },
  { x: 34.3, y: 33, rot: -15, size: 7 },
  // 下の よこえだ(9画目)
  { x: 24, y: 73, rot: -75, size: 8 },
  { x: 36, y: 71.5, rot: -25, size: 7.5 },
  { x: 76, y: 70.4, rot: 25, size: 7 },
  { x: 86, y: 70.5, rot: 75, size: 8, fall: { start: 4.3, dur: 1.5, ex: 60, ey: 96.5 } },
  // 下へ たれた えだ(11・12画目)
  { x: 18, y: 96, rot: -80, size: 7.5 },
  { x: 29, y: 91.5, rot: -35, size: 7 },
  { x: 80, y: 88, rot: 40, size: 7 },
  { x: 88.5, y: 94.5, rot: 80, size: 7 },
]

const LEAVES: readonly LeafSpec[] = [...BASE_LEAVES, ...EXTRA_LEAVES]

/** 葉の いろ: 3しょく を じゅんに(うすい 葉は 明るめ) */
/** 葉 の 大きさ の ばい(うすく ほそいまま、見やすく) */
const LEAF_SCALE = 1.3
const LEAF_COLORS = [PALETTE.leaf, PALETTE.leafLight, PALETTE.leafDark] as const

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがる(葉 は 別に ぽんぽん 出る)
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.8, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="54" cy="98.4" rx={22 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54.4, 98]}>
        {/* ねもと の ひろがり(11・12画目 の えだ の つけね を かくす) */}
        <path d="M46 99 Q53 92 52.2 84 L56.8 84 Q56 92 63 99 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={10} color={PALETTE.bark} width={7} />
        {/* 5画目 と 10画目 の あいだ(みき) */}
        <path d="M54.6 50 L54.4 63" stroke={PALETTE.bark} strokeWidth="6.4" strokeLinecap="butt" fill="none" />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={5.8} />
        <path d="M53.4 66 q1.4 5 0 10 M55.6 80 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[54.5, 45]} rotate={sway * 0.4}>
        {/* みき の てっぺん から 1画目の えだ へ */}
        <path d="M54.4 33 Q54.6 26 54.2 21.2" stroke={PALETTE.bark} strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={3.2} />
        {[2, 3].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={1.5} />
        ))}
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={4.6} />
        {[6, 7].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={2.4} />
        ))}
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={4.2} />
        {[11, 12].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={3.8} />
        ))}
      </Layer>
    </>
  )
}

/** 葉 1まい。ほそい しずく の かたち + しん の すじ */
function Leaf({ x, y, rot, size, fill, scale = 1 }: { readonly x: number; readonly y: number; readonly rot: number; readonly size: number; readonly fill: string; readonly scale?: number }) {
  if (scale <= 0) return null
  const w = size * 0.32
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <path d={`M0 0 Q${w} ${-size * 0.45} 0 ${-size} Q${-w} ${-size * 0.45} 0 0 Z`} fill={fill} />
      <path d={`M0 -0.4 L0 ${-size * 0.82}`} stroke={PALETTE.leafDark} strokeWidth="0.5" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

/** 子の 場所と かっこう。あるいてきて、木を 見上げ、手を のばして 葉を うけとる */
function kidAt(t: number) {
  const w = walk(t, { from: 132, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const reach = span(t, REACH, REACH + 0.55, easeOut)
  const lower = span(t, CATCH + 0.3, CATCH + 1.0, easeInOut)
  const catching = t >= CATCH
  const face: Expression = t < WIND ? 'normal' : t < REACH ? 'surprised' : catching ? 'joy' : 'smile'
  const looking = span(t, ARRIVE, ARRIVE + 0.4) * (1 - span(t, CATCH + 0.3, CATCH + 0.9))
  const hang = { swing: 5, bend: 8 }
  const raised = mixLimb(hang, { to: HAND_UP }, reach)
  const rightArm = mixLimb(raised, { to: HAND_LOW }, lower)
  const pose: PersonPose = t < ARRIVE ? w.pose : { rightArm, leftArm: hang, head: -10 * looking }
  // うれしくて ちいさく はねる
  const hop = Math.abs(wave(t - CATCH, 0.5)) * 2.2 * during(t, CATCH + 0.1, CATCH + 1.3, 0.15)
  return { ...w, y: GROUND, look: LOOKS.girl, face, gazeY: -1 * looking, pose, lift: hop }
}

/** 葉の いまの 場所。えだに ついている あいだ は かぜで ゆれ、おちる 葉 は ひらひら おちる */
function Leaves({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const gust = during(t, WIND, WIND_END, 0.4)
  const amp = 0.3 + 0.7 * gust
  return (
    <>
      {LEAVES.map((leaf, i) => {
        const fill = LEAF_COLORS[i % 3]
        const appear = span(t, 0.9 + (i % 8) * 0.07, 1.5 + (i % 8) * 0.07, backOut)
        const flutter = wave(t, 0.55 + (i % 3) * 0.13, i * 0.7) * 16 * amp
        const fall = leaf.fall
        if (!fall || t < fall.start) {
          return <Leaf key={i} x={leaf.x} y={leaf.y} rot={leaf.rot + flutter} size={leaf.size * LEAF_SCALE} fill={fill} scale={Math.max(0, appear)} />
        }
        const p = span(t, fall.start, fall.start + fall.dur)
        if (p >= 1 && fall.catches) return null // 手に おさまった 葉は Held が 描く
        const drift = Math.sin(p * 8 + i) * 5 * (1 - p)
        const x = leaf.x + (fall.ex - leaf.x) * easeInOut(p) + drift
        const y = leaf.y + (fall.ey - leaf.y) * p * (0.4 + 0.6 * p)
        const spin = leaf.rot + Math.sin(p * 8 + i) * 55 * (1 - p) + 70 * p
        return <Leaf key={i} x={x} y={y} rot={p >= 1 ? 80 + (i % 3) * 25 : spin} size={leaf.size * LEAF_SCALE} fill={fill} />
      })}
      {/* 手の ひら に のった 葉 */}
      {t >= CATCH ? <Leaf x={hand[0] + 0.5} y={hand[1] - 0.6} rot={78 + wave(t, 0.7) * 6} size={11} fill={PALETTE.leafLight} /> : null}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 11]} tufts={[8, 40, 70, 104]} />
        <Tree t={t} />
        <Leaves t={t} hand={hand} />
        <Person {...kid} />
        <Notice x={head[0] - 4} y={head[1] - 9} r={4} show={during(t, WIND + 0.3, WIND + 1.2, 0.15)} dir={-1} />
        <Hearts t={t} x={head[0] + 1} y={head[1] - 8} show={during(t, CATCH + 0.2, CATCH + 1.6, 0.25)} />
        <Wind t={t} x={4} y={48} dir={1} reach={70} show={during(t, WIND, WIND_END, 0.4) * 0.9} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: WALK, label: '子が あるいてきて 木を 見上げる' },
    { at: 1.0, label: 'えだの 先に うすい 葉が しげる' },
    { at: WIND, label: 'かぜで 葉が ひらひら', sound: 'pop' },
    { at: REACH, label: '手を のばす' },
    { at: CATCH, label: '1まい うけとめて 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '葉 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
