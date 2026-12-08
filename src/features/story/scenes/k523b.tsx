/*
 * 刻(きざむ): 子が ちょうこくとうで、大きな 板に いのししを きざむ。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(亥)  … 板に きざまれる いのしし(あたま・せなか・おなか・4本の あし・しっぽ)
 *   7画目(丨)      … 子の 手の ちょうこくとう(たてに もって きざむ ところ)
 *   8画目(亅)      … 板を ささえる たて木(右の あし。したの はね が 足もと の かぎ)
 *
 * ながれ
 *   板の まえに 子が くる → 「どうしよう?」と まっしろな 板を ながめる
 *   → 「はっ」と ひらめく(うり年の いのしし が あたまに うかぶ)
 *   → ちょうこくとうを もって、右から 左へ すこし ずつ うごきながら きざむ(木くずが とぶ)
 *   → できた! と にっこり。ほね が ひかって、絵が うすくなり、字「刻」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, Notice, PALETTE, Person, personRig, Question, Room, turnAround, walk, type Point } from '../sceneFigures'

const CHAR = '刻'

const GROUND = 96
const HEIGHT = 51
/** 板の まえで 立つ 場所(右から 左へ)。きざむ ところに 手が とどく ように うごく */
const STATIONS: readonly number[] = [80, 68, 56, 44]
const ENTER_FROM = 118
const ENTER_START = 0.5
const ENTER_END = 1.7
const WORRY_END = 2.4
const IDEA_END = 3.0
/** きざみはじめ */
const CARVE_START = 3.3
const MOVE = 0.3
const GAP = 0.05

/** きざんだ みぞ の 色 と、ふちの けずった あと */
const GROOVE = '#6d3f22'
const GROOVE_EDGE = '#f6dcae'
const BOARD = '#e4b67c'

/** いのししの 線(板の 上。1本ずつ きざむ。station は きざむ ときに 立つ 場所の 番号) */
type Piece = { readonly points: readonly Point[]; readonly station: number; readonly width: number }
const BOAR: readonly Piece[] = [
  // しっぽ
  { points: [[58, 56], [62.5, 52], [63, 46.5]], station: 0, width: 1.7 },
  // おしり から せなか
  { points: [[58, 63], [58.5, 52], [53, 46], [46, 44.5]], station: 1, width: 1.9 },
  // うしろの あし 2本
  { points: [[57, 64], [57.5, 77]], station: 1, width: 1.9 },
  { points: [[49, 65.5], [49.5, 77]], station: 1, width: 1.9 },
  // おなか
  { points: [[52, 65.5], [44, 65.5], [36, 64.5]], station: 2, width: 1.9 },
  // せなか の まえ
  { points: [[46, 44.5], [38, 44], [31, 46.5]], station: 2, width: 1.9 },
  // みみ
  { points: [[34, 46], [35.5, 41], [39.5, 45]], station: 2, width: 1.7 },
  // まえの あし(1本め)
  { points: [[36.5, 64.5], [37, 77]], station: 2, width: 1.9 },
  // あたま から はな
  { points: [[31, 46.5], [25.5, 50], [21, 56], [19.5, 60.5]], station: 3, width: 1.9 },
  // はな の したと あご
  { points: [[19.5, 60.5], [22, 63.5], [28, 63.5], [33, 63]], station: 3, width: 1.9 },
  // まえの あし(2本め)
  { points: [[30, 63.5], [30, 77]], station: 3, width: 1.9 },
  // きば
  { points: [[24.5, 62.5], [23, 59.5], [24, 57]], station: 3, width: 1.4 },
  // め
  { points: [[25.5, 53.8], [26.6, 53.8]], station: 3, width: 2.2 },
]

const pieceLength = (points: readonly Point[]): number => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0)

type Timed = Piece & { readonly start: number; readonly end: number }
type Move = { readonly from: number; readonly to: number; readonly start: number; readonly end: number }

/** きざむ じゅんばん と 時間、立つ 場所の いどう を 先に きめる */
const PLAN = BOAR.reduce<{ readonly cur: number; readonly timed: readonly Timed[]; readonly moves: readonly Move[]; readonly prev: number }>(
  (acc, piece) => {
    const moving = piece.station !== acc.prev
    const move: readonly Move[] = moving ? [{ from: STATIONS[acc.prev], to: STATIONS[piece.station], start: acc.cur, end: acc.cur + MOVE }] : []
    const start = acc.cur + (moving ? MOVE : 0)
    const end = start + 0.05 + pieceLength(piece.points) * 0.009
    return { cur: end + GAP, timed: [...acc.timed, { ...piece, start, end }], moves: [...acc.moves, ...move], prev: piece.station }
  },
  { cur: CARVE_START, timed: [], moves: [], prev: 0 },
)
const PIECES = PLAN.timed
const CARVE_END = PIECES[PIECES.length - 1].end
/** 板から はなれて、できあがりを ながめる */
const RETREAT_START = CARVE_END + 0.2
const RETREAT_END = RETREAT_START + 0.75
const INK = RETREAT_END + 0.6
const DONE = INK + 2.7
const DURATION = DONE + 0.6

const WALKS: readonly Move[] = [
  { from: ENTER_FROM, to: STATIONS[0], start: ENTER_START, end: ENTER_END },
  ...PLAN.moves,
  { from: STATIONS[STATIONS.length - 1], to: 84, start: RETREAT_START, end: RETREAT_END },
]

/** 線の とちゅうまで(p は 0〜1)の 道すじ と、そこの 点 */
function partial(points: readonly Point[], p: number): { readonly d: string; readonly tip: Point } {
  const total = pieceLength(points)
  const target = total * Math.min(1, Math.max(0, p))
  const walked = points.slice(1).reduce<{ readonly pts: readonly Point[]; readonly left: number }>(
    (acc, next, i) => {
      const from = points[i]
      const seg = Math.hypot(next[0] - from[0], next[1] - from[1])
      if (acc.left <= 0) return acc
      const k = seg === 0 ? 1 : Math.min(1, acc.left / seg)
      const point: Point = [from[0] + (next[0] - from[0]) * k, from[1] + (next[1] - from[1]) * k]
      return { pts: [...acc.pts, point], left: acc.left - seg }
    },
    { pts: [points[0]], left: target },
  )
  return { d: `M${walked.pts.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join(' L')}`, tip: walked.pts[walked.pts.length - 1] }
}

const lerp = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** 立ち 場所 と あるき(いまの 時刻に 合う あるきを えらぶ) */
function walkAt(t: number) {
  const index = WALKS.reduce((found, w, i) => (t >= w.start ? i : found), 0)
  const w = WALKS[index]
  return walk(t, { from: w.from, to: w.to, start: w.start, end: w.end, build: 'teen', height: HEIGHT, armSwing: 14 })
}

/** ちょうこくとうの 先。きざむ ところ では 板の 上、そのほか では 体の まえ(手に もって いる) */
function tipAt(t: number, x: number, victory: number): { readonly tip: Point; readonly carving: boolean; readonly progress: number } {
  const carry: Point = lerp([x - 11, 68], [x - 10, 33], victory)
  const first = PIECES[0]
  const last = PIECES[PIECES.length - 1]
  const startPoint = first.points[0]
  const endPoint = last.points[last.points.length - 1]
  if (t < first.start) return { tip: lerp(carry, startPoint, easeInOut(span(t, first.start - 0.5, first.start))), carving: false, progress: 0 }
  if (t >= last.end) return { tip: lerp(endPoint, carry, easeInOut(span(t, last.end, last.end + 0.5))), carving: false, progress: 1 }
  const i = PIECES.findIndex((p, idx) => t >= p.start && (t < p.end || idx === PIECES.length - 1))
  const now = i >= 0 && t < PIECES[i].end ? PIECES[i] : null
  if (now) {
    const p = span(t, now.start, now.end)
    return { tip: partial(now.points, p).tip, carving: true, progress: p }
  }
  // つぎの 線へ うつる あいだ
  const before = PIECES.filter((p) => p.end <= t)
  const prev = before[before.length - 1]
  const next = PIECES[before.length]
  return { tip: lerp(prev.points[prev.points.length - 1], next.points[0], easeInOut(span(t, prev.end, next.start))), carving: false, progress: 1 }
}

/** 主役の 子。立ち 場所・かお・うで を まとめて きめる */
function childAt(t: number) {
  const w = walkAt(t)
  const turn = turnAround(t, RETREAT_END, 'right', 'left')
  const victory = span(t, RETREAT_END, RETREAT_END + 0.5, easeOut)
  const carvingTime = t >= CARVE_START - 0.3 && t < CARVE_END + 0.3
  const tool = tipAt(t, w.x, victory)
  // 手は ちょうこくとうの おしり がわ(体の ほう)に ある
  const handDir = lerp([11, -4], [3, 11], victory)
  const hand: Point = [tool.tip[0] + handDir[0], tool.tip[1] + handDir[1]]
  const face = t < WORRY_END ? 'worried' : t < IDEA_END ? 'surprised' : t < CARVE_START ? 'smile' : t < CARVE_END + 0.3 ? 'strain' : 'joy'
  const sway = tool.carving ? wave(t, 0.22) * 1.2 : 0
  const pose = {
    ...w.pose,
    rightArm: { to: [hand[0], hand[1] + sway] as Point },
    torso: carvingTime ? 9 : t < WORRY_END ? 3 : 0,
    head: carvingTime ? 8 : t < WORRY_END ? 7 : 0,
  }
  return { placement: { ...w, ...(t < RETREAT_END ? {} : turn), y: GROUND, pose, face } as const, tool, hand }
}

/** 板と たて木 */
function BoardStand({ t }: SceneProps) {
  const rise = span(t, 0, 0.6, backOut)
  return (
    <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[50, 94]}>
      <ellipse cx="50" cy="95.4" rx="46" ry="2.4" fill="#000000" opacity="0.1" />
      {/* 左の たて木 と あし */}
      <rect x="5" y="14" width="5.2" height="79" rx="2.2" fill={PALETTE.bark} />
      <rect x="4" y="89.5" width="11" height="3.6" rx="1.6" fill={PALETTE.bark} />
      {/* 板 */}
      <rect x="10" y="16" width="80.5" height="74" rx="2.4" fill={BOARD} />
      <path d="M12 24 H88 M12 36 H88 M12 83 H88" stroke="#d6a368" strokeWidth="0.7" strokeLinecap="round" fill="none" />
      <path d="M18 29 q14 -1.2 28 0 M50 70 q16 1.4 32 0 M60 20 q10 -1 20 0" stroke="#d6a368" strokeWidth="0.6" strokeLinecap="round" fill="none" />
      {/* 右の たて木(8画目) */}
      <Bone char={CHAR} n={8} color={PALETTE.bark} width={4.6} />
    </Layer>
  )
}

/** いのししの みぞ(きざんだ ぶん だけ) */
function Carved({ t, scale = 1 }: { readonly t: number; readonly scale?: number }) {
  return (
    <>
      {PIECES.map((piece, i) => {
        const p = scale === 1 ? span(t, piece.start, piece.end) : 1
        if (p <= 0) return null
        const { d } = partial(piece.points, p)
        return (
          <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={d} stroke={GROOVE_EDGE} strokeWidth={piece.width + 1.3} opacity="0.9" />
            <path d={d} stroke={GROOVE} strokeWidth={piece.width} />
          </g>
        )
      })}
    </>
  )
}

/** あたまの 上の ふきだし。まっさらな 板に きざむ いのししが うかぶ */
function Idea({ t, head }: { readonly t: number; readonly head: Point }) {
  const show = during(t, IDEA_END - 0.4, CARVE_START + 0.5, 0.25)
  if (show <= 0) return null
  const cx = head[0] - 6
  const cy = head[1] - 22
  const k = 0.42
  return (
    <g opacity={show}>
      <circle cx={head[0] - 2.6} cy={head[1] - 9.4} r="1.1" fill="#ffffff" stroke="#c9c9c9" strokeWidth="0.4" />
      <circle cx={head[0] - 4.2} cy={head[1] - 13.2} r="1.8" fill="#ffffff" stroke="#c9c9c9" strokeWidth="0.4" />
      <ellipse cx={cx} cy={cy} rx="14" ry="10.5" fill="#ffffff" stroke="#c9c9c9" strokeWidth="0.5" />
      <g transform={`translate(${cx - 41 * k} ${cy - 60 * k}) scale(${k})`}>
        <Carved t={t} scale={k} />
      </g>
    </g>
  )
}

/** 木くず。きざんでいる ところから ぽん ぽん と とぶ */
function Chips({ t, tip, active }: { readonly t: number; readonly tip: Point; readonly active: boolean }) {
  if (!active) return null
  return (
    <>
      {[0, 1, 2].map((i) => {
        const q = (t * 4.5 + i / 3) % 1
        const x = tip[0] + q * (5 + i * 2.2)
        const y = tip[1] - q * (4.5 + i) + q * q * 11
        return <ellipse key={i} cx={x} cy={y} rx="0.9" ry="0.5" fill="#f3d6a4" stroke="#c99a5f" strokeWidth="0.25" opacity={1 - q} transform={`rotate(${q * 220 + i * 40} ${x} ${y})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const { placement, tool, hand } = childAt(t)
  const head = personRig(placement).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const ahead = placement.facing === 'left' ? -1 : 1
  // ちょうこくとうの はがね(先の 3だけ)
  const dx = hand[0] - tool.tip[0]
  const dy = hand[1] - tool.tip[1]
  const len = Math.hypot(dx, dy) || 1
  const steelEnd: Point = [tool.tip[0] + (dx / len) * 4, tool.tip[1] + (dy / len) * 4]
  const joy = span(t, RETREAT_END, RETREAT_END + 0.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={null} />
        <BoardStand t={t} />
        <Carved t={t} />
        <Person
          {...placement}
          look={LOOKS.student}
          tools={{ right: { kind: 'stick', tip: tool.tip, length: 14 } }}
        />
        <line x1={tool.tip[0]} y1={tool.tip[1]} x2={steelEnd[0]} y2={steelEnd[1]} stroke="#b9c2cc" strokeWidth="1.5" strokeLinecap="round" />
        <Chips t={t} tip={tool.tip} active={tool.carving} />
        <Question x={head[0] - 4} y={head[1] - 12} show={during(t, ENTER_END, WORRY_END, 0.2)} t={t} size={9} />
        <Notice x={head[0]} y={head[1] - 2} r={5} show={during(t, WORRY_END, IDEA_END, 0.1)} dir={ahead} />
        <Idea t={t} head={head} />
        {joy > 0 && <Notice x={head[0]} y={head[1] - 2} r={5} show={during(t, RETREAT_END, RETREAT_END + 0.7, 0.2)} dir={1} />}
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
    { at: 0, label: '大きな 板が 立つ', sound: 'pop' },
    { at: ENTER_START, label: '子が 板の まえに くる' },
    { at: WORRY_END, label: 'はっ! いのししを きざもう', sound: 'pop' },
    { at: CARVE_START, label: 'ちょうこくとうで こりこり きざむ', sound: 'stroke' },
    { at: RETREAT_START, label: 'できた! と にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '刻 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
