/*
 * 筆(ふで): 竹の えの ふで を 手に もって、さらさら 書く。
 *
 * ほね(画と絵の対応)
 *   1〜6画目   … 竹の てっぺん。左と 右に ひろがる 葉の ふさ(竹の 葉)
 *   7〜11画目  … 子の まえの 紙に 書く、よこの すじ(手で もつ ふで の 動き)
 *   12画目(丨) … 子の からだ と、ふで の じく(たけ の え)
 *   だいたい 同じ 場所・同じ むき に そろえば よい。人は ゆがめない。
 *
 * ながれ
 *   竹が のびて 葉が しげる → 子が ひくい つくえ の まえに すわり、ふでを もって「うーん?」(なにを 書こう)
 *   → ふでを すみ に ちょん と ひたす → さらさら と よこの すじを 3本 書く(かおが にっこり)
 *   → 書けて 大よろこび。竹の 葉が ひらひら おちる
 *   → ほね が ひかって、絵が うすくなり、字「筆」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, LowTable, mixLimb, personRig, Person, posture, Question, type Expression, type Placement, type Point } from '../sceneFigures'

const CHAR = '筆'

/** くぎり の時間(秒) */
const KID = 0.9
const DIP = 2.0
const WRITE = 3.5
const WRITE_END = 5.9
const CHEER = 6.1
const INK = 6.8
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96

/** 竹の いろ */
const STALK = '#7bc47f'
const STALK_DARK = '#5aa464'
const NODE = '#4a8f55'
const LEAF = '#55b86e'
const LEAF_DARK = '#3f9c59'
const PAPER_INK = '#2b2b3a'
const BRUSH_DRY = '#e8c58a'

/** ひくい つくえ。紙は 上の 面 に ひろがる(子は うしろ に すわる) */
const TABLE = { x: 54, y: 101.5, width: 34, height: 4.5, top: 6 } as const
/** すみ(すずり)の 場所: 子の 右手がわ(画面の 左) */
const WELL: Point = [41, 94.6]
/** ふで を にぎる 手は、先の 少し 上(ふで を たてて もつ) */
const HAND_ABOVE_TIP: Point = [-0.8, -6]
/** 手の おくゆき(体の まえ へ。つくえの 上) */
const REACH = 9

/** 紙の 上の すじ。[はじめ, おわり, y, 書きはじめ, 書きおわり] */
const LINES: readonly (readonly [number, number, number, number, number])[] = [
  [46, 62, 93.1, 3.5, 4.1],
  [47, 60, 94.5, 4.5, 5.0],
  [48, 58, 95.7, 5.4, 5.9],
]

/** ふでの 先の 通り道。[時間, 場所]。間は なめらかに つなぐ(すじを 書く間 だけ 紙に ついている) */
const TIP_KEYS: readonly (readonly [number, Point])[] = [
  [0, [58, 89]],
  [DIP, [58, 89]],
  [DIP + 0.5, [WELL[0], WELL[1] - 3]],
  [DIP + 0.8, [WELL[0], WELL[1] - 0.4]],
  [DIP + 1.1, [WELL[0], WELL[1] - 0.4]],
  [WRITE - 0.2, [44, 91.5]],
  [3.5, [46, 93.1]],
  [4.1, [62, 93.1]],
  [4.3, [55, 90.6]],
  [4.5, [47, 94.5]],
  [5.0, [60, 94.5]],
  [5.2, [54, 91.4]],
  [5.4, [48, 95.7]],
  [WRITE_END, [58, 95.7]],
  [CHEER, [57, 90]],
  [DURATION, [57, 90]],
]

function tipAt(t: number): Point {
  const next = TIP_KEYS.findIndex(([at]) => at > t)
  if (next <= 0) return TIP_KEYS[next === 0 ? 0 : TIP_KEYS.length - 1][1]
  const [t0, a] = TIP_KEYS[next - 1]
  const [t1, b] = TIP_KEYS[next]
  const k = easeInOut(span(t, t0, t1))
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
}

/** 竹の 葉 1まい。(x, y) が つけね、deg は むき(0 = 右、90 = 下)、len は 長さ */
function Leaf({ x, y, deg, len, dark = false }: { readonly x: number; readonly y: number; readonly deg: number; readonly len: number; readonly dark?: boolean }) {
  return <path d={`M0 0 Q${len * 0.45} ${-len * 0.2} ${len} 0 Q${len * 0.45} ${len * 0.2} 0 0 Z`} fill={dark ? LEAF_DARK : LEAF} transform={`translate(${x} ${y}) rotate(${deg})`} />
}

/** 竹 1本。ねもと から のびて、ふし が あり、てっぺんに 葉の ふさ */
function Bamboo({ t, x, top, mirror, delay }: { readonly t: number; readonly x: number; readonly top: number; readonly mirror: boolean; readonly delay: number }) {
  const grow = span(t, delay, delay + 0.7, backOut)
  const leaves = span(t, delay + 0.5, delay + 1.1, backOut)
  const sway = wave(t, 3.2, delay) * 1.6
  const m = mirror ? -1 : 1
  const nodes = [32, 46, 60, 74, 88]
  return (
    <>
      <Layer scaleY={Math.max(0, grow)} origin={[x, 98]}>
        <rect x={x - 1.8} y={top} width="3.6" height={98 - top} rx="1.6" fill={STALK} />
        <rect x={x + 0.4} y={top} width="1.4" height={98 - top} fill={STALK_DARK} opacity="0.55" />
        {nodes.filter((y) => y > top + 6).map((y) => (
          <rect key={y} x={x - 2.3} y={y} width="4.6" height="1.5" rx="0.7" fill={NODE} />
        ))}
      </Layer>
      <Layer scale={Math.max(0, leaves)} origin={[x, top + 4]} rotate={sway}>
        <Leaf x={x} y={top + 3} deg={90 + m * 50} len={17} dark />
        <Leaf x={x} y={top + 2} deg={m > 0 ? 8 : 172} len={18} />
        <Leaf x={x} y={top + 4} deg={90 - m * 25} len={12} dark />
        <Leaf x={x} y={top + 3} deg={90 + m * 85} len={13} />
        <Leaf x={x} y={top + 1} deg={m > 0 ? -25 : 205} len={11} />
      </Layer>
    </>
  )
}

/** 紙に 書いた すじ(ふで が すすんだ ところまで) */
function Strokes({ t }: SceneProps) {
  return (
    <>
      {LINES.map(([x0, x1, y, from, to]) => {
        const p = span(t, from, to)
        if (p <= 0) return null
        return <path key={y} d={`M${x0} ${y} L${x0 + (x1 - x0) * p} ${y}`} fill="none" stroke={PAPER_INK} strokeWidth="1.1" strokeLinecap="round" />
      })}
    </>
  )
}

/** すずり。ふでを ひたすと、すみ が ゆれる */
function Inkwell({ t }: SceneProps) {
  const ripple = during(t, DIP + 0.7, DIP + 1.3, 0.1)
  return (
    <g data-part="inkwell">
      <rect x={WELL[0] - 3.6} y={WELL[1] - 1.4} width="7.2" height="2.9" rx="1" fill="#59595f" />
      <ellipse cx={WELL[0]} cy={WELL[1] - 1.2} rx="2.9" ry="0.9" fill={PAPER_INK} />
      {ripple > 0 && <ellipse cx={WELL[0]} cy={WELL[1] - 1.2} rx={1 + (1 - ripple) * 1.6} ry="0.4" fill="none" stroke="#8a8a9a" strokeWidth="0.3" opacity={ripple} />}
    </g>
  )
}

/** 主役の 子。まえむき で せいざ。ふでを もつ 手が 右手(画面の 左) */
function kidAt(t: number): { readonly place: Placement; readonly face: Expression; readonly gazeY: number } {
  const seiza = posture('seiza', 'front')
  const tip = tipAt(t)
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  const lap = seiza.leftArm ?? { swing: 6, bend: -10 }
  const banzai = mixLimb(lap, { swing: 150, bend: 14 + wave(t, 0.5) * 10 }, cheer)
  const nod = t >= WRITE && t < WRITE_END ? wave(t, 0.9) * 1.5 : 0
  const pose = { ...seiza, rightArm: { to: [tip[0] + HAND_ABOVE_TIP[0], tip[1] + HAND_ABOVE_TIP[1]] as Point, depth: REACH }, leftArm: banzai, head: (t < DIP ? 6 : 4) + nod - cheer * 6 }
  const face: Expression = t < DIP ? 'worried' : t < WRITE ? 'normal' : t < CHEER ? 'smile' : 'joy'
  const gazeY = t < DIP ? 0.3 : t < CHEER ? 1 : 0
  return { place: { x: 54, y: GROUND, height: 44, facing: 'front', pose }, face, gazeY }
}

/** 竹の 葉が 1まい、ひらひら おちる(うまく 書けた よろこびの あいだ) */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, WRITE_END - 0.4, INK + 0.4)
  if (p <= 0 || p >= 1) return null
  const x = 84 - p * 14 + Math.sin(p * 9) * 5
  return <path d="M0 -4 Q1.6 0 0 4 Q-1.6 0 0 -4 Z" fill={LEAF} transform={`translate(${x} ${36 + p * 54}) rotate(${Math.sin(p * 9) * 45 + 25})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const { place, face, gazeY } = kidAt(t)
  const tip = tipAt(t)
  const brushInk = t >= DIP + 0.8 ? PAPER_INK : BRUSH_DRY
  const head = personRig(place).world.head
  const pop = span(t, KID - 0.2, KID + 0.3)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const table = (
    <>
      <LowTable {...TABLE} paper />
      <Inkwell t={t} />
      <Strokes t={t} />
    </>
  )
  // 小鳥が 竹の まえ を よこぎる(にぎやかし)
  const fly = span(t, 1.2, 3.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bamboo t={t} x={31} top={22} mirror={false} delay={0} />
        <Bamboo t={t} x={78} top={20} mirror delay={0.15} />
        {fly > 0 && fly < 1 && <Bird x={118 - fly * 130} y={40 - Math.sin(fly * Math.PI) * 8} t={t} flying facing="left" />}
        <Layer opacity={pop}>
          <Person {...place} look={LOOKS.girl} face={face} gazeY={gazeY} tools={{ right: { kind: 'brush', tip, length: 13, ink: brushInk } }} held={table} />
          <Question x={head[0] + 9} y={head[1] - 10} show={during(t, KID + 0.2, DIP, 0.2)} t={t} />
        </Layer>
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
    { at: 0, label: '竹が のびて 葉が しげる', sound: 'pop' },
    { at: KID, label: '子が ふでを もって「うーん?」' },
    { at: DIP, label: 'ふでを すみに ちょん', sound: 'pop' },
    { at: WRITE, label: 'さらさら と 書く' },
    { at: CHEER, label: '書けた! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '筆 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
