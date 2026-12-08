/*
 * 雑(ざつ): いろんな 鳥が 木に とまって、ごちゃまぜ。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)
 *   1・2画目   … 左の 木の 上の ほう、葉が しげった 大きな えだ
 *   3画目(一)  … 左の 木の よこに のびた えだ(鳥が ならんで とまる)
 *   4画目(丨)  … 左の 木の みき
 *   5・6画目   … 左の 木の 下の えだ
 *   7・9画目   … とまり木の てっぺんの 小さな かざり(ななめの えだ)
 *   8・11画目  … とまり木の 2本の はしら
 *   10・12・13・14画目 … とまり木の よこ木(鳥が とまる ところ)。「隹」は 鳥が ずらり と とまった すがた
 *
 * ながれ
 *   木と とまり木が 立つ → 女の子が ひとり、鳥の いない 木を 見上げて さびしそう
 *   → 口笛を ふくと、鳥が 1わ また 1わ と とんでくる(いろんな 色・大きさ)
 *   → 木も とまり木も 鳥で いっぱい、ぴいちく がやがや。女の子は びっくり → 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「雑」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, LOOKS, mixLimb, PALETTE, Person, personRig, type PersonProps } from '../sceneFigures'

const CHAR = '雑'

/** くぎり の時間(秒) */
const GIRL = 0.9
/** 口笛を ふきはじめる */
const WHISTLE = 2.2
/** 鳥が とんでくる(さいしょ の 1わ → さいご の 1わ) */
const FIRST = 3.0
const LAST = 5.2
/** ぜんぶ そろって、びっくり → よろこぶ */
const AMAZED = 5.6
const JOY = 6.4
const INK = 7.6
const DONE = 11.0
const DURATION = 11.6

const GIRL_X = 46
const GROUND = 96
const GIRL_HEIGHT = 44

/** 鳥の いろ(はね, かげ)。ぜんぶ ちがう 色にして「ごちゃまぜ」を 出す */
const COLORS = {
  sparrow: { color: PALETTE.bird, dark: PALETTE.birdDark },
  blue: { color: '#5aa7e8', dark: '#3b78bd' },
  yellow: { color: '#f6cf3e', dark: '#d79a22' },
  red: { color: '#e8624f', dark: '#b8402f' },
  green: { color: '#6cc46d', dark: '#3f9c59' },
  crow: { color: '#4a4a55', dark: '#2c2c36' },
  dove: { color: '#f1eee8', dark: '#bdb7ad' },
  pink: { color: '#f29bb7', dark: '#cf6b8e' },
  orange: { color: '#f2a03c', dark: '#c4701e' },
} as const

interface Visitor {
  /** とまる ところ(体の まんなか) */
  readonly x: number
  readonly y: number
  readonly size: number
  readonly facing: 'left' | 'right'
  readonly look: { readonly color: string; readonly dark: string }
  /** とんでくる はじまりの 場所 */
  readonly from: readonly [number, number]
  /** 空を とぶ とちゅうの もちあがり */
  readonly arc: number
  /** 着く 時刻 */
  readonly arrive: number
}

/*
 * とまる 高さ = よこ木の 上の 面 から 鳥の 体の はんぶん ぶん うえ。
 * よこ木の 高さ(はば 5 ほど): 3画目 y≈62、10画目 y≈36、12画目 y≈54、13画目 y≈70、14画目 y≈90
 */
/** 鳥は ぜんぶ この ばい に 大きく する(よこ木 に くらべて 小さすぎない ように) */
const BIG = 1.25
const perch = (rail: number, size: number): number => rail - 1.7 - 3.0 * size * BIG

const VISITORS: readonly Visitor[] = [
  { x: 13, y: perch(62.6, 1), size: 1, facing: 'right', look: COLORS.sparrow, from: [-10, 30], arc: 14, arrive: FIRST + 0.9 },
  { x: 70, y: perch(54.4, 1), size: 1, facing: 'left', look: COLORS.blue, from: [120, 20], arc: 12, arrive: FIRST + 1.2 },
  { x: 90, y: perch(35, 0.9), size: 0.9, facing: 'left', look: COLORS.yellow, from: [120, 4], arc: 8, arrive: FIRST + 1.5 },
    { x: 86, y: perch(89.6, 1.5), size: 1.5, facing: 'left', look: COLORS.crow, from: [122, 50], arc: 18, arrive: FIRST + 2.0 },
  { x: 69, y: perch(71, 1), size: 1, facing: 'right', look: COLORS.red, from: [-10, 80], arc: 22, arrive: FIRST + 1.9 },
  { x: 34, y: perch(61.5, 1.1), size: 1.1, facing: 'right', look: COLORS.dove, from: [-10, 52], arc: 16, arrive: FIRST + 2.1 },
  { x: 88, y: perch(54, 0.9), size: 0.9, facing: 'left', look: COLORS.green, from: [120, 38], arc: 14, arrive: FIRST + 2.2 },
  { x: 67, y: perch(35.5, 0.8), size: 0.8, facing: 'right', look: COLORS.pink, from: [50, -8], arc: 10, arrive: FIRST + 2.0 },
  { x: 88, y: perch(69.4, 1), size: 1, facing: 'left', look: COLORS.orange, from: [120, 66], arc: 14, arrive: FIRST + 2.2 },
  { x: 68, y: perch(91, 0.9), size: 0.9, facing: 'right', look: COLORS.blue, from: [20, -8], arc: 12, arrive: FIRST + 2.2 },
]

/** 木・とまり木・葉。ほねの 画を そのまま 木の かたち に 使う */
function Trees({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.8, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="33" cy="97.6" rx={14 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <ellipse cx="68" cy="97.8" rx={20 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      {/* 左の 木: みき(4画目)と 下の えだ */}
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[33, 97]}>
        <path d="M27 98 Q31.5 93 31 86 L35 86 Q34.6 93 39.5 98 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={7.6} />
        <path d="M31.4 66 q1.4 4 0 9 M34.4 80 q-1 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[33, 60]}>
        {[3, 5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 3 ? 5 : 4.6} />
        ))}
      </Layer>
      {/* 左の 木の 上の しげみ(1・2画目 は 葉の ふさ) */}
      <Layer scale={leaves} origin={[30, 56]} rotate={sway}>
        <Canopy x={28} y={26} r={25} grow={span(t, 0.5, 1)} sway={0} />
        {[1, 2].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.leaf} width={6} />
        ))}
      </Layer>
      {/* とまり木: 2本の はしら(8・11画目)と よこ木、てっぺんの かざり(7・9画目) */}
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[68, 97]}>
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={3.8} />
        <Bone char={CHAR} n={11} color={PALETTE.barkDark} width={3.8} />
      </Layer>
      <Layer scale={boughs} origin={[68, 60]}>
        {[10, 12, 13, 14].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={3.4} />
        ))}
        {[7, 9].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={3} />
        ))}
      </Layer>
    </>
  )
}

/** 鳥の いちわ。とんでくる → とまる → ときどき ぴょん */
function Visitor({ v, t, index }: { readonly v: Visitor; readonly t: number; readonly index: number }) {
  const start = v.arrive - 1.0
  if (t < start) return null
  const p = span(t, start, v.arrive, easeOut)
  const flying = t < v.arrive
  const fx = mix(p, 0, 1, v.from[0], v.x)
  const fy = mix(p, 0, 1, v.from[1], v.y) - Math.sin(p * Math.PI) * v.arc
  // とんでいる あいだ は すすむ むき、とまったら きめた むき
  const heading = v.x >= v.from[0] ? 'right' : 'left'
  const settle = span(t, v.arrive, v.arrive + 0.25)
  const hop = flying ? 0 : Math.abs(wave(t - v.arrive + index * 0.37, 1.1 + (index % 3) * 0.2)) > 0.93 ? 0.9 : 0
  return <Bird x={fx} y={fy - hop * settle} t={t + index * 0.07} flying={flying} facing={flying ? heading : v.facing} size={v.size * BIG} color={v.look.color} dark={v.look.dark} />
}

/** ぴいちく の おんぷ。鳥が そろった あと、あちこちで ちいさく うかぶ */
function Chatter({ t }: SceneProps) {
  const show = during(t, LAST + 0.4, INK, 0.3)
  if (show <= 0) return null
  const spots: readonly [number, number, number][] = [
    [13, 52, 0],
    [70, 45, 0.5],
    [88, 62, 0.9],
    [86, 27, 0.3],
    [34, 50, 0.7],
    [68, 83, 0.2],
  ]
  return (
    <g opacity={show} fill="#f07f9e" stroke="#f07f9e" strokeWidth="0.7">
      {spots.map(([x, y, off]) => {
        const p = (((t - LAST + off) % 1.1) + 1.1) % 1.1 / 1.1
        return (
          <g key={`${x}:${y}`} opacity={Math.sin(p * Math.PI)} transform={`translate(${x + Math.sin(p * 6) * 1.2} ${y - p * 6})`}>
            <path d="M0 0 v-4.2 l2.4 -0.8 v4" fill="none" strokeLinecap="round" />
            <ellipse cx="-0.8" cy="0" rx="1.1" ry="0.8" stroke="none" />
            <ellipse cx="1.6" cy="-0.8" rx="1.1" ry="0.8" stroke="none" />
          </g>
        )
      })}
    </g>
  )
}

/** 口笛の おんぷ。女の子の 口から 上へ */
function Whistle({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, WHISTLE + 0.2, LAST, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#f0a43c" stroke="#f0a43c" strokeWidth="0.8">
      {[0, 0.55].map((off) => {
        const p = (((t - WHISTLE + off) % 1.1) + 1.1) % 1.1 / 1.1
        return (
          <g key={off} opacity={Math.sin(p * Math.PI)} transform={`translate(${x + 4 + p * 7} ${y - 2 - p * 8})`}>
            <path d="M0 0 v-4.6 l2.6 -0.9 v4.4" fill="none" strokeLinecap="round" />
            <ellipse cx="-0.9" cy="0" rx="1.2" ry="0.9" stroke="none" />
            <ellipse cx="1.7" cy="-0.9" rx="1.2" ry="0.9" stroke="none" />
          </g>
        )
      })}
    </g>
  )
}

/** 主役の 女の子。見上げて さびしそう → 口笛 → びっくり → 大よろこび */
function girlProps(t: number): PersonProps {
  const whistle = span(t, WHISTLE, WHISTLE + 0.5, easeInOut)
  const joy = span(t, JOY, JOY + 0.5, easeOut)
  const face = t < WHISTLE ? 'worried' : t < AMAZED ? 'smile' : t < JOY ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - JOY, 0.6)) * 2.4 * during(t, JOY, INK - 0.3, 0.2)
  // 口笛の ときは 手を ひろげて 少し あげる。よろこびで りょうてを 上へ
  const open = { swing: 6 + 34 * whistle, bend: 6 + 10 * whistle }
  const up = { swing: 150, bend: 14 + wave(t, 0.5) * 10 }
  const arm = mixLimb(open, up, joy)
  const looking = t < AMAZED ? -0.35 : 0
  return {
    x: GIRL_X,
    y: GROUND,
    build: 'child',
    height: GIRL_HEIGHT,
    facing: 'front',
    look: LOOKS.girl,
    face,
    gaze: 0,
    gazeY: looking,
    lift: hop,
    pose: { rightArm: arm, leftArm: arm, head: t < WHISTLE ? -3 : 0 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const girl = girlProps(t)
  const head = personRig(girl).world.head
  const pop = span(t, 0.3, GIRL + 0.3, backOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[4, 48, 104]} />
        <Trees t={t} />
        {VISITORS.map((v, i) => (
          <Visitor key={`${v.x}:${v.y}`} v={v} t={t} index={i} />
        ))}
        <Layer scale={pop} origin={[GIRL_X, GROUND]}>
          <Person {...girl} />
        </Layer>
        <Whistle t={t} x={head[0]} y={head[1] + 3} />
        <Chatter t={t} />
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
    { at: 0, label: '木と とまり木が 立つ', sound: 'pop' },
    { at: GIRL, label: '鳥の いない 木を 見上げる' },
    { at: WHISTLE, label: '口笛を ふく', sound: 'pop' },
    { at: FIRST, label: 'いろんな 鳥が とんでくる' },
    { at: AMAZED, label: 'ぴいちく がやがや、ごちゃまぜ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '雑 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
