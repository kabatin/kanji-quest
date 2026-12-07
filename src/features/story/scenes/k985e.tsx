/*
 * 類(るい): 子どもが かおを ちかづけて、大きい こめつぶだけ えらびだす。なかまわけ。
 *
 * ほね(画と絵の対応)
 *   1〜9画目(类)  … 左がわの、つくえの うえの こめつぶ・おさら・おわん の ある あたり
 *                     (「米」の かたち = こめつぶ。したの「大」= つくえの うえに ひろがる ところ)
 *   10〜18画目(頁) … 右がわに 立つ 子どもの あたま(頁 = あたま・かお)
 *                     かおを ちかづけて じっと 見るのが、字の「頁」の ところ
 *
 * ながれ
 *   へやに つくえが できて、おさらに こめつぶが ざらざら もられる
 *   → 子どもが あるいてきて「どれが 大きいかな?」と こまった かお
 *   → かおを ちかづけて じっと 見て、大きい つぶを 1つずつ ゆびで つまみ、おわんへ なかまわけ
 *   → 4つ そろって にっこり
 *   → ほね が ひかって、絵が うすくなり、字「類」が のこる
 *
 * 人は Person。あるきは walk。うで は { to } で つぶ と おわん へ とどかせる。
 * つくえ・おさら・こめつぶ・おわん は この場面の 中で 描く。
 */
import { backOut, during, easeIn, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Notice, Person, personRig, Question, Room, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '類'

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const ARRIVE = 2.4
const LEAN_DONE = 3.3
/** 1つめの 大きい つぶを つまむ。あとは 1.05 秒ごと */
const FIRST_PICK = 3.6
const PICK_GAP = 1.05
const PICK_COUNT = 4
const ALL_DONE = FIRST_PICK + PICK_GAP * (PICK_COUNT - 1) + 0.9
const INK = 7.9
const DONE = 11.3
const DURATION = 12

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/* ───── ばしょ ───── */
const FLOOR = 96
const CHILD_X = 75
const CHILD_HEIGHT = 44
/** つくえの 上の 面 */
const SURFACE = 75
const TABLE_LEFT = 12
const TABLE_RIGHT = 68
/** おさら と おわん */
const PLATE: Pt = [44, SURFACE]
const BOWL: Pt = [62, SURFACE]
/** おわん の 上で ひとやすみ する 手の 場所 */
const HOVER: Pt = [61, 67]

interface Grain {
  readonly x: number
  readonly y: number
  readonly rot: number
  readonly big: boolean
}

/** おさらの こめつぶ。大きい つぶ は 手前(右)から 4つ、あとは 小さな つぶ */
const GRAINS: readonly Grain[] = [
  { x: 53, y: 73.9, rot: -14, big: true },
  { x: 49, y: 74.5, rot: 10, big: true },
  { x: 44.4, y: 73.8, rot: -22, big: true },
  { x: 40, y: 74.4, rot: 16, big: true },
  { x: 55.6, y: 74.7, rot: 20, big: false },
  { x: 51.2, y: 74.4, rot: -40, big: false },
  { x: 47, y: 74.2, rot: 30, big: false },
  { x: 42, y: 74.6, rot: -10, big: false },
  { x: 37.4, y: 74.1, rot: 44, big: false },
  { x: 34.4, y: 74.6, rot: -28, big: false },
  { x: 53.6, y: 75.2, rot: 60, big: false },
  { x: 46, y: 75.3, rot: -50, big: false },
  { x: 38.6, y: 75.3, rot: 8, big: false },
  { x: 49.8, y: 73.4, rot: 36, big: false },
  { x: 41.6, y: 73.5, rot: -34, big: false },
  { x: 35.8, y: 73.9, rot: 20, big: false },
]
const BIG = GRAINS.filter((g) => g.big)
const SMALL = GRAINS.filter((g) => !g.big)

/** おわん の なかに つもる 大きい つぶ の ばしょ(1つめ から) */
const PILE: readonly Pt[] = [
  [59.6, 70.3],
  [64.2, 70.3],
  [61.9, 68.6],
  [62.2, 70.9],
]
const PILE_ROT = [-8, 10, 24, -30]

const GRAIN_WHITE = '#fffdf2'
const GRAIN_SHADE = '#e3dac0'
const TABLE_TOP_LIGHT = '#dcb07a'
const TABLE_FRONT = '#b98550'
const TABLE_LEG = '#a5764b'
const PLATE_RIM = '#f4efe6'
const PLATE_IN = '#dfe7ee'
const BOWL_OUT = '#e8765a'
const BOWL_IN = '#b84a35'

const pickAt = (i: number): number => FIRST_PICK + PICK_GAP * i

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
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

/* ───── 子ども ───── */

const HANG: Limb = { swing: 3, bend: 8 }

/** つまむ ときの 手: つぶの すぐ 上 */
const handTo = (g: Grain): Limb => ({ to: [g.x, g.y - 0.9] })
const hoverLimb: Limb = { to: HOVER }

/** みぎ手(あるく 向き=左 の ときの てまえの 手)の うごき。つぶ → おわん を 4かい */
function armKeys(): readonly (readonly [number, Limb])[] {
  const keys: (readonly [number, Limb])[] = [
    [ARRIVE + 0.2, HANG],
    [FIRST_PICK - 0.55, hoverLimb],
  ]
  BIG.forEach((g, i) => {
    const b = pickAt(i)
    keys.push([b, handTo(g)], [b + 0.12, handTo(g)], [b + 0.5, hoverLimb], [b + PICK_GAP - 0.55, hoverLimb])
  })
  keys.push([ALL_DONE + 0.45, HANG])
  return keys
}
const ARM_KEYS = armKeys()

/** 子どもの ばしょ と かっこう。あるいてきて、かおを ちかづけ、つぶを つまんで おわんへ */
function childAt(t: number): PersonProps {
  const walking = walk(t, { from: CHILD_X + 62, to: CHILD_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: CHILD_HEIGHT })
  // かおを ちかづける: 足もと を じく に まえ(左)へ かたむく。つぶを えらびおわると おきあがる
  const lean = mix(t, ARRIVE + 0.1, LEAN_DONE, 0, 14, easeInOut) * (1 - span(t, ALL_DONE, ALL_DONE + 0.5, easeInOut))
  const bow = mix(t, ARRIVE + 0.1, LEAN_DONE, 0, 1, easeInOut) * (1 - span(t, ALL_DONE, ALL_DONE + 0.5))
  const done = span(t, ALL_DONE, ALL_DONE + 0.4)
  const face = t < LEAN_DONE ? 'worried' : t < pickAt(1) ? 'normal' : t < ALL_DONE ? 'smile' : 'joy'
  const jump = span(t, ALL_DONE + 0.1, ALL_DONE + 0.5)
  const rightArm = keyed<Limb>(t, ARM_KEYS, mixLimb)
  const arrived = t >= ARRIVE
  return {
    ...walking,
    y: FLOOR,
    look: LOOKS.boy,
    lean,
    lift: Math.sin(jump * Math.PI) * 2.4,
    face,
    gazeY: 0.9 * bow,
    pose: arrived ? { rightArm, leftArm: { swing: 6 + lean * 0.3, bend: 14 }, torso: 6 * bow, head: 8 * bow - 6 * done } : walking.pose,
  }
}

/* ───── つくえ・おさら・こめつぶ・おわん ───── */

function Grain1({ g, shine }: { readonly g: Grain; readonly shine?: number }) {
  const rx = g.big ? 2.9 : 1.3
  const ry = g.big ? 1.45 : 0.7
  return (
    <g transform={`translate(${g.x} ${g.y}) rotate(${g.rot})`}>
      <ellipse cx="0" cy="0.35" rx={rx} ry={ry} fill={GRAIN_SHADE} />
      <ellipse cx="0" cy="0" rx={rx} ry={ry} fill={GRAIN_WHITE} />
      {shine ? <path d="M0 -3 L0.6 -0.6 L3 0 L0.6 0.6 L0 3 L-0.6 0.6 L-3 0 L-0.6 -0.6 Z" fill="#ffe27a" opacity={shine} transform={`translate(${rx * 0.5} ${-ry * 1.6}) scale(${0.8 * shine})`} /> : null}
    </g>
  )
}

function Table({ t }: SceneProps) {
  // 足が のびて、上の 板が のる
  const legs = span(t, 0, 0.45, backOut)
  const top = span(t, 0.2, 0.6, backOut)
  return (
    <>
      <ellipse cx={(TABLE_LEFT + TABLE_RIGHT) / 2} cy={FLOOR + 1.4} rx={29 * legs} ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleY={legs} origin={[40, FLOOR]}>
        <rect x={TABLE_LEFT + 3} y={SURFACE + 4} width="3.4" height={FLOOR - SURFACE - 4} rx="0.8" fill={TABLE_LEG} />
        <rect x={TABLE_RIGHT - 6.4} y={SURFACE + 4} width="3.4" height={FLOOR - SURFACE - 4} rx="0.8" fill={TABLE_LEG} />
      </Layer>
      <Layer scale={top} origin={[40, SURFACE]}>
        <rect x={TABLE_LEFT} y={SURFACE - 1.6} width={TABLE_RIGHT - TABLE_LEFT} height="2.2" rx="1" fill={TABLE_TOP_LIGHT} />
        <rect x={TABLE_LEFT} y={SURFACE + 0.2} width={TABLE_RIGHT - TABLE_LEFT} height="4.2" rx="1.2" fill={TABLE_FRONT} />
      </Layer>
    </>
  )
}

/** おさら と、その うえの こめつぶ(おさらへ ざらざら もられる)。手に とった 大きい つぶ は のぞく */
function Plate({ t, taken }: { readonly t: number; readonly taken: number }) {
  const pop = span(t, 0.5, 0.9, backOut)
  const pour = (i: number): number => span(t, 0.75 + i * 0.03, 1.0 + i * 0.03, easeIn)
  const shineOf = (i: number): number => Math.max(0, wave(t + i * 0.7, 1.6)) * during(t, LEAN_DONE, ALL_DONE, 0.3)
  return (
    <Layer scale={pop} origin={[PLATE[0], PLATE[1]]}>
      <ellipse cx={PLATE[0]} cy={PLATE[1] - 0.2} rx="17.5" ry="3" fill={PLATE_RIM} />
      <ellipse cx={PLATE[0]} cy={PLATE[1] - 0.5} rx="14.8" ry="2.2" fill={PLATE_IN} />
      {SMALL.map((g, i) => (
        <g key={`s${g.x}-${g.y}`} opacity={pour(i)} transform={`translate(0 ${(1 - pour(i)) * -9})`}>
          <Grain1 g={g} />
        </g>
      ))}
      {BIG.map((g, i) =>
        i < taken ? null : (
          <g key={`b${g.x}`} opacity={pour(i + 4)} transform={`translate(0 ${(1 - pour(i + 4)) * -9})`}>
            <Grain1 g={g} shine={shineOf(i)} />
          </g>
        ),
      )}
    </Layer>
  )
}

/** おわん の うしろ半分(うち がわ)・つぶ・まえ半分 を 分けて 描く */
function BowlBack() {
  return <ellipse cx={BOWL[0]} cy={BOWL[1] - 3.6} rx="6.2" ry="1.4" fill={BOWL_IN} />
}
function BowlFront() {
  const x = BOWL[0]
  const y = BOWL[1]
  return <path d={`M${x - 6.2} ${y - 3.6} Q${x - 6} ${y} ${x} ${y} Q${x + 6} ${y} ${x + 6.2} ${y - 3.6} Q${x} ${y - 2.2} ${x - 6.2} ${y - 3.6} Z`} fill={BOWL_OUT} />
}

/* ───── ようす ───── */

/** 大きい つぶ が 手から おわんへ おちる あいだ の ばしょ */
function Carried({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  return (
    <>
      {BIG.map((g, i) => {
        const b = pickAt(i)
        if (t < b - 0.02) return null
        const pile = PILE[i]
        const grab = span(t, b - 0.02, b + 0.1)
        const from = lerpPt([g.x, g.y], hand, grab)
        const drop = span(t, b + 0.52, b + 0.8, easeIn)
        const p = drop > 0 ? lerpPt(hand, pile, drop) : from
        const rot = lerp(g.rot, PILE_ROT[i], drop)
        // おわんの うち がわ に おさまった つぶ は、おわんの まえ半分 より うしろ
        return <Grain1 key={g.x} g={{ x: p[0], y: p[1], rot, big: true }} />
      })}
    </>
  )
}

/** おわん に たまった 大きい つぶ と、できたての ぴかっ */
function Pile({ t }: { readonly t: number }) {
  return (
    <>
      {BIG.map((g, i) => {
        const settled = t >= pickAt(i) + 0.8
        if (!settled) return null
        const glint = Math.sin(span(t, pickAt(i) + 0.8, pickAt(i) + 1.15) * Math.PI)
        return <Grain1 key={g.x} g={{ x: PILE[i][0], y: PILE[i][1], rot: PILE_ROT[i], big: true }} shine={glint} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const child = childAt(t)
  const rig = personRig(child)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const hand = rig.world.arms.right.end
  const taken = BIG.filter((_, i) => t >= pickAt(i) - 0.02).length
  const dropped = BIG.filter((_, i) => t >= pickAt(i) + 0.52).length
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={86} window={[8, 16, 28, 22]} curtain="#f2a7a0" />
        <Table t={t} />
        <Plate t={t} taken={taken} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...child} />
        </Layer>
        <Layer opacity={span(t, 0.7, 1.0)}>
          <BowlBack />
          <Pile t={t} />
          <BowlFront />
        </Layer>
        <Carried t={t} hand={hand} />
        <Question x={head[0] + headR * 0.6} y={head[1] - headR - 6} show={during(t, ARRIVE + 0.1, LEAN_DONE + 0.1, 0.2)} t={t} size={8} />
        <Notice x={head[0]} y={head[1]} r={headR + 1.2} show={during(t, FIRST_PICK - 0.5, FIRST_PICK + 0.1, 0.15)} dir={-1} />
        <Hearts t={t} x={head[0] - 2} y={head[1] - headR - 4} show={during(t, ALL_DONE + 0.2, INK - 0.1, 0.2) * (dropped >= PICK_COUNT ? 1 : 0)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'つくえが できて、おさらに こめつぶが もられる', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが あるいてくる' },
    { at: ARRIVE, label: 'どれが 大きいかな? かおを ちかづける', sound: 'pop' },
    { at: FIRST_PICK, label: '大きい つぶを えらんで おわんへ', sound: 'pop' },
    { at: ALL_DONE, label: '4つ そろった! なかまわけ できた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '類 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
