/*
 * 桜(さくら): まんかいの 桜の 木の下で、女の子が 花びらを つないで くびかざりを つくる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 木の よこに のびた えだ
 *   2画目(丨)    … 木の みき
 *   3・4画目     … 左右に のびた えだ
 *   5・6・7画目  … 桜の 花ぶさ(5・6)と、ひらひら おちてくる 花びら(7)
 *   8・9・10画目 … 女の子。からだ(8)・くびかざりを もつ 手(10)・すそ(9)
 *                   (だいたい 同じ 場所・同じ 向きで よい)
 *
 * ながれ
 *   木に 桜が ぱっと さく → 女の子が あるいてくる → 花びらが ひらひら おちてくる
 *   → 手で うけて、1まいずつ 糸に とおして つなぐ → くびに かけて うれしくて
 *   りょうてを ひろげる → ほね が ひかって、絵が うすくなり、字「桜」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, turnAround, walk, type Placement } from '../sceneFigures'

const CHAR = '桜'

/** くぎり の時間(秒) */
const COME = 0.9
const ARRIVE = 2.2
/** 手を 前へ だして 花びらを うける */
const CATCH = 2.5
/** 花びらが ぜんぶ つながる */
const STRUNG = 4.9
/** くびに かける */
const WEAR = 5.2
/** りょうてを ひろげて よろこぶ */
const CHEER = 6.1
const INK = 7.2
const DONE = 10.2
const DURATION = 10.8

const GROUND = 96
const GIRL_X = 68
const HEIGHT = 44

/** 花の いろ(桜) */
const PINK = '#f7b2c8'
const PINK_DEEP = '#ee8fb0'
const PINK_PALE = '#fde3ec'
const THREAD = '#d9c3a3'

type Point = readonly [number, number]

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPoint = (a: Point, b: Point, k: number): Point => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 桜の 花の しげみ。木の 上から よこへ ひろがる(まるい 花の つぶ を かさねる) */
const CROWN: readonly (readonly [number, number, number])[] = [
  [12, 30, 8], [22, 20, 9], [34, 14, 9], [46, 11, 9], [58, 12, 9], [70, 11, 9], [82, 15, 8], [90, 24, 6],
  [8, 38, 5], [18, 30, 8], [30, 24, 8], [42, 22, 8], [54, 22, 8], [66, 21, 8], [78, 25, 8], [86, 31, 5],
  [28, 34, 6], [40, 32, 6], [52, 31, 6], [64, 30, 6], [74, 34, 5],
]

function Blossoms({ t }: SceneProps) {
  const bloom = span(t, 0.35, 0.95, backOut)
  const sway = wave(t, 3.6) * 0.8
  return (
    <Layer scale={Math.max(0, bloom)} rotate={sway} origin={[44, 30]}>
      {CROWN.map(([x, y, r]) => <circle key={`d${x}:${y}`} cx={x + 0.8} cy={y + 1.4} r={r} fill={PINK_DEEP} />)}
      {CROWN.map(([x, y, r]) => <circle key={`m${x}:${y}`} cx={x} cy={y} r={r * 0.9} fill={PINK} />)}
      {CROWN.filter((_, i) => i % 2 === 0).map(([x, y, r]) => <circle key={`l${x}:${y}`} cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.42} fill={PINK_PALE} />)}
    </Layer>
  )
}

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 花が ぱっと さく
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  return (
    <>
      <ellipse cx="29" cy="97.6" rx={17 * trunk} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[28.5, 96]}>
        <path d="M20 97 Q25.5 91 24.4 83 L32.6 83 Q32 91 38 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={8.6} />
        <path d="M27 56 q1.4 5 0 11 M30.4 70 q-1.2 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[28, 40]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5.6 : 5} />
        ))}
      </Layer>
      <Blossoms t={t} />
    </>
  )
}

/** 花びら 1まい(ひらひら おちる) */
function Petal({ x, y, turn, size = 1, color = PINK }: { readonly x: number; readonly y: number; readonly turn: number; readonly size?: number; readonly color?: string }) {
  return <path d="M0 -2.4 Q2.2 -0.4 0.9 2.2 L0 1.2 L-0.9 2.2 Q-2.2 -0.4 0 -2.4 Z" fill={color} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} />
}

/** 糸に とおす 花びらの かず と、それぞれ おちる はじまり */
const BEADS = 7
const FALL_FROM = 1.9
const FALL_GAP = 0.2
const FALL_TIME = 1.5
const beadStart = (i: number): number => FALL_FROM + i * FALL_GAP
const beadEnd = (i: number): number => beadStart(i) + FALL_TIME

/** 女の子の 手もとへ おちてくる 花びら */
function FallingPetals({ t }: SceneProps) {
  return (
    <>
      {Array.from({ length: BEADS }, (_, i) => {
        const p = span(t, beadStart(i), beadEnd(i))
        if (p <= 0 || p >= 1) return null
        const xEnd = GIRL_X + (i - 3) * 1.6
        const x = lerp(46 + i * 6, xEnd, easeInOut(p)) + Math.sin(p * 9 + i) * 3.2 * (1 - p)
        return <Petal key={i} x={x} y={lerp(26, 77, p)} turn={Math.sin(p * 9 + i) * 55 + i * 40} />
      })}
    </>
  )
}

/** 地面に おちて つもる 花びら(にぎやかし) */
const DRIFTS = [
  { x0: 12, x1: 6, start: 2.4, tone: 0 },
  { x0: 36, x1: 44, start: 3.1, tone: 1 },
  { x0: 52, x1: 40, start: 4.0, tone: 0 },
  { x0: 90, x1: 98, start: 3.5, tone: 1 },
  { x0: 20, x1: 18, start: 5.2, tone: 0 },
] as const

function DriftPetals({ t }: SceneProps) {
  return (
    <>
      {DRIFTS.map((d) => {
        const p = span(t, d.start, d.start + 2.6)
        if (p <= 0) return null
        const x = lerp(d.x0, d.x1, p) + Math.sin(p * 11) * 3
        return <Petal key={d.x0} x={x} y={lerp(28, 95, easeOut(p) * 0.6 + p * 0.4)} turn={Math.sin(p * 11) * 50 + 30} size={0.9} color={d.tone === 0 ? PINK : PINK_PALE} />
      })}
    </>
  )
}

/** 小鳥: 木の えだ(花ぶさの上)へ とんできて とまり、ちゅん と なく */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 3.4, 4.3, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={120 - arrive * 28} y={4 + arrive * 3 - Math.sin(arrive * Math.PI) * 4 - (landed ? Math.abs(wave(t, 0.8)) * 0.7 : 0)} t={t} flying={!landed} />
}

// 手の 場所(まえむき。女の子の 右手 は 画面の 左)
const HOLD_R: Point = [61.5, 76]
const HOLD_L: Point = [74.5, 76]
const NECK_R: Point = [62, 68]
const NECK_L: Point = [74, 68]
const WIDE_R: Point = [53, 64]
const WIDE_L: Point = [83, 64]

/** 女の子の 場所・向き・かっこう */
function girlAt(t: number): Placement & { readonly face: 'smile' | 'surprised' | 'joy' | 'normal' } {
  const walking = walk(t, { from: 126, to: GIRL_X, start: COME, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 14 })
  if (t < ARRIVE + 0.35) {
    return { ...walking, ...turnAround(t, ARRIVE, 'left', 'front'), y: GROUND, face: 'smile' }
  }
  const hang = { swing: 5, bend: 8 }
  const reach = span(t, CATCH, CATCH + 0.6, easeInOut)
  const lift = span(t, STRUNG, WEAR + 0.2, easeInOut)
  const spread = span(t, CHEER, CHEER + 0.7, easeOut)
  const toNeckR = lerpPoint(HOLD_R, NECK_R, lift)
  const toNeckL = lerpPoint(HOLD_L, NECK_L, lift)
  const rightArm =
    t < CATCH + 0.6 ? mixLimb(hang, { to: HOLD_R }, reach) : t < CHEER ? { to: toNeckR } : { to: lerpPoint(NECK_R, WIDE_R, spread) }
  const leftArm =
    t < CATCH + 0.6 ? mixLimb(hang, { to: HOLD_L }, reach) : t < CHEER ? { to: toNeckL } : { to: lerpPoint(NECK_L, WIDE_L, spread) }
  const hop = Math.abs(wave(t - CHEER, 0.55)) * 2.2 * during(t, CHEER + 0.3, INK + 0.3, 0.15)
  const face = t < CATCH + 0.4 ? 'surprised' : t < WEAR + 0.3 ? 'smile' : 'joy'
  return { x: GIRL_X, facing: 'front', y: GROUND, build: 'child', height: HEIGHT, lift: hop, pose: { rightArm, leftArm, head: t < STRUNG ? 4 : 0 }, face }
}

/** くびかざり。てもとで つながって、くびに かかる */
function Necklace({ t, hands, neck }: { readonly t: number; readonly hands: readonly [Point, Point]; readonly neck: readonly [Point, Point] }) {
  const worn = span(t, WEAR, WEAR + 0.6, easeInOut)
  const a = lerpPoint(hands[0], neck[0], worn)
  const b = lerpPoint(hands[1], neck[1], worn)
  const sag = lerp(7, 5.5, worn)
  const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2]
  const count = Array.from({ length: BEADS }, (_, i) => t >= beadEnd(i)).filter(Boolean).length
  if (count <= 0) return null
  // 糸の 長さは はじめから おなじ。花びらが ふえるのは まんなかから 両がわへ
  const point = (u: number): Point => [
    (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * mid[0] + u * u * b[0],
    (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * mid[1] + u * u * b[1],
  ]
  const order = [3, 2, 4, 1, 5, 0, 6]
  return (
    <>
      <path d={`M${a[0]} ${a[1]} Q${mid[0]} ${mid[1]} ${b[0]} ${b[1]}`} fill="none" stroke={THREAD} strokeWidth="0.6" strokeLinecap="round" />
      {order.slice(0, count).map((slot) => {
        const [bx, by] = point((slot + 0.5) / BEADS)
        const pop = Math.max(0, backOut(span(t, beadEnd(order.indexOf(slot)), beadEnd(order.indexOf(slot)) + 0.3)))
        return <Petal key={slot} x={bx} y={by + 0.4} turn={(slot - 3) * 14} size={1.15 * pop} color={slot % 2 === 0 ? PINK : PINK_DEEP} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const girl = girlAt(t)
  const rig = personRig(girl)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const neckY = head[1] + headR * 1.2
  const rightHand = rig.world.arms.right.end
  const leftHand = rig.world.arms.left.end
  const handsNow: readonly [Point, Point] = [rightHand, leftHand]
  const neck: readonly [Point, Point] = [[head[0] - 5.2, neckY], [head[0] + 5.2, neckY]]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 14]} />
        <Tree t={t} />
        <DriftPetals t={t} />
        <Songbird t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.15)}>
          <Person {...girl} look={LOOKS.girl} gazeY={t < CATCH + 0.9 ? -0.8 : t < STRUNG ? 1 : 0} />
          <Necklace t={t} hands={handsNow} neck={neck} />
        </Layer>
        <FallingPetals t={t} />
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
    { at: 0, label: '木に 桜が さく', sound: 'pop' },
    { at: COME, label: '女の子が あるいてくる' },
    { at: FALL_FROM, label: '花びらが ひらひら おちてくる', sound: 'pop' },
    { at: CATCH, label: '手で うけて、糸に つなぐ' },
    { at: WEAR, label: 'くびに かけて、にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '桜 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
