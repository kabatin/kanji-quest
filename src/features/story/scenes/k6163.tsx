/*
 * 慣(なれる): かいがらに ひもを とおす。まいにち やって、どきどき が すっかり なれる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(忄の 左右の てん) … 子どもの むね の どきどき を あらわす 2つの ハート(たかなる ほど 大きく ゆれる)
 *   3画目(忄の たて)            … ハートの あいだに 立つ、たかい はしら
 *   4・5・6画目(毋の わく)       … 「何日 やったか」の しるしを つける、かべの 日かず ふだ
 *   7画目(よこ ぼう)            … はしら から のびる かべの 横ぎ(ふだ は これに かかる)
 *   8〜12画目(貝)               … つくえの 上の かいがら(ひもを とおす あな が ある)
 *   13・14画目(貝の あし)        … つくえの ひろがった 2本の あし の あたり
 *   (字の 画に ぴったり 重ならなくても、だいたい 同じ ばしょ・同じ むき に している)
 *
 * ながれ
 *   へやが できる → 女の子が ひくい つくえの まえに 正座して、ひもを かいがらの あなに とおそうとする
 *   → 手が ふるえて 2回 はずれる(むね は どきどき、あせ、こまった 顔)→ 3回目に すっと とおる(びっくり)
 *   → よる、あさ が 2回 くる。まいにち やる(ふだ に しるし が ふえ、かいがら が ふえ)
 *   → どきどき は しずかに なり、すっかり なれて にこにこ → ほね が ひかって、絵が うすくなり、字「慣」が のこる
 *
 * 人は Person(posture('seiza'))。手は { to } で、ひも の さき へ のばす。
 * かいがら・ひも・ふだ・ハート は この場面の 中で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, LowTable, mixLimb, PALETTE, Person, personRig, posture, Room, Sweat, type Limb, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '慣'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** くぎり の時間(秒) */
const TRY1 = 1.4
const TRY2 = 2.5
const TRY3 = 3.3
const THROUGH = 3.9
const NIGHT1 = 4.5
const DAY2 = 5.2
const BEAD_A = 5.8
const NIGHT2 = 6.4
const DAY3 = 7.1
const BEAD_B = 7.6
const INK = 8.3
const DONE = 11.2
const DURATION = 12

const FLOOR = 96
const WALL_FLOOR = 78

/* ───── かべ・はしら・ふだ ───── */
const POST_X = 24
const RAIL_Y = 26
const BOARD: readonly [number, number, number, number] = [52, 14, 32, 25]
const WOOD = '#b98a5c'
const WOOD_DARK = '#8f6842'
const TALLY = '#5b4030'
/** 日かず の しるし(たて ぼう)の x と、その 日 に つく 時刻 */
const TALLIES: readonly (readonly [number, number])[] = [
  [57, THROUGH + 0.2],
  [61, BEAD_A + 0.2],
  [65, BEAD_B + 0.2],
]

/* ───── つくえ・かいがら・ひも ───── */
const TABLE_X = 76
const TABLE_TOP = 86
const SHELL_X = 68
const SHELL_BASE = 85
const SHELL_W = 15
const SHELL_H = 13
/** かいがら の あな(てっぺん の ちかく) */
const HOLE: Pt = [SHELL_X, SHELL_BASE - SHELL_H + 2.6]
/** ひも の たま(つくえ の 上、かいがら の てまえ) */
const BALL: Pt = [62, 84.6]
const CORD = '#e0584a'
const SHELL_PINK = '#f6bccb'
const SHELL_DARK = '#e48fa6'
/** とおった ひも が つくえ の 上を はしる 高さ と はし */
const TAIL_Y = 83.6
const TAIL_END = 91

/* ───── 女の子 ───── */
const KID_X = 46
const KID_HEIGHT = 44
/** ひもの さき(手)の 通り道。ふるえて はずれ、さいごに あな へ */
const REST_TIP: Pt = [58, 78]
const MISS_LOW: Pt = [66, 82]
const MISS_HIGH: Pt = [73, 71]
const AFTER_TIP: Pt = [72, 78]

/** くらく なる 時間(0 昼、2 夜) */
function clockOf(t: number): number {
  if (t < NIGHT1 - 0.4) return 0
  if (t < NIGHT1 + 0.3) return mix(t, NIGHT1 - 0.4, NIGHT1 + 0.3, 0, 2)
  if (t < DAY2 - 0.2) return 2
  if (t < DAY2 + 0.3) return mix(t, DAY2 - 0.2, DAY2 + 0.3, 2, 0)
  if (t < NIGHT2 - 0.4) return 0
  if (t < NIGHT2 + 0.3) return mix(t, NIGHT2 - 0.4, NIGHT2 + 0.3, 0, 2)
  if (t < DAY3 - 0.2) return 2
  return mix(t, DAY3 - 0.2, DAY3 + 0.3, 2, 0)
}

/** 手(ひもの さき)の いち。はずれる → もどる → はずれる → もどる → あな へ */
function tipAt(t: number): Pt {
  if (t < TRY1) return REST_TIP
  if (t < TRY1 + 0.55) return lerpPt(REST_TIP, MISS_LOW, span(t, TRY1, TRY1 + 0.55, easeInOut))
  if (t < TRY2) return lerpPt(MISS_LOW, REST_TIP, span(t, TRY1 + 0.7, TRY2 - 0.1, easeInOut))
  if (t < TRY2 + 0.55) return lerpPt(REST_TIP, MISS_HIGH, span(t, TRY2, TRY2 + 0.55, easeInOut))
  if (t < TRY3) return lerpPt(MISS_HIGH, [59, 77], span(t, TRY2 + 0.7, TRY3 - 0.1, easeInOut))
  if (t < THROUGH) return lerpPt([59, 77], HOLE, span(t, TRY3, THROUGH, easeInOut))
  // とおったら 手を ひく。まいにち やる あいだは、かいがら の よこで ちょこちょこ
  const back = lerpPt(HOLE, AFTER_TIP, span(t, THROUGH, THROUGH + 0.5, easeOut))
  const nudge = during(t, DAY2 + 0.3, BEAD_A, 0.1) + during(t, DAY3 + 0.3, BEAD_B, 0.1)
  return [back[0] + nudge * wave(t, 0.4) * 1.2, back[1] - nudge * 1.0]
}

function kidAt(t: number): PersonProps {
  const tip = tipAt(t)
  const trying = t >= TRY1 - 0.2 && t < THROUGH
  const shake = trying ? wave(t, 0.22) * mix(t, TRY1, TRY3, 1.1, 0.2) : 0
  const hand: Pt = [tip[0], tip[1] + shake]
  const early = span(t, THROUGH, THROUGH + 0.4)
  const rest: PersonPose = posture('seiza', 'right')
  const night = t >= NIGHT1 + 0.1 && t < DAY2 - 0.1
  const pose: PersonPose = {
    ...rest,
    leftArm: mixLimb(rest.leftArm as Limb, { to: [63, 80] }, span(t, TRY1 - 0.4, TRY1)),
    rightArm: mixLimb(rest.rightArm as Limb, { to: hand }, span(t, TRY1 - 0.4, TRY1)),
    torso: trying ? 5 : 2 + early,
    head: trying ? 8 : night ? 10 : 3,
  }
  const face: PersonProps['face'] =
    t < TRY3 ? 'worried' : t < THROUGH + 0.8 ? (t < THROUGH ? 'strain' : 'surprised') : night ? 'closed' : t < DAY3 + 0.5 ? 'smile' : 'joy'
  return { x: KID_X, y: FLOOR, build: 'child', height: KID_HEIGHT, facing: 'right', look: LOOKS.girl, pose, face }
}

/* ───── 絵の 部品 ───── */

function Rail({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const [bx, by, bw, bh] = BOARD
  const mid = bx + bw / 2
  return (
    <g>
      {/* かべ の 横ぎ(はしら から 右へ) */}
      <rect x={POST_X} y={RAIL_Y - 2} width={(98 - POST_X) * grow} height="4" rx="1" fill={WOOD_DARK} />
      {/* ふだ: 左 と 右 の 2まい に わかれた いた。横ぎ に かかっている */}
      <Layer scale={grow} origin={[mid, by]}>
        <rect x={bx} y={by} width={bw} height={bh} rx="1.6" fill={WOOD} />
        <rect x={bx + 1.6} y={by + 1.6} width={bw - 3.2} height={bh - 3.2} rx="1" fill="#f3dfb9" />
        <path d={`M${mid} ${by + 1.6} v${bh - 3.2}`} stroke={WOOD} strokeWidth="1.2" />
        <circle cx={bx + 4} cy={by + 1.2} r="0.9" fill={WOOD_DARK} />
        <circle cx={bx + bw - 4} cy={by + 1.2} r="0.9" fill={WOOD_DARK} />
        {TALLIES.map(([x, at]) => {
          const p = span(t, at, at + 0.35, easeOut)
          return p > 0 ? <path key={x} d={`M${x} ${by + 5} v${14 * p}`} stroke={TALLY} strokeWidth="1.5" strokeLinecap="round" /> : null
        })}
      </Layer>
    </g>
  )
}

function Post({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.75, backOut)
  return (
    <Layer scaleY={grow} origin={[POST_X, 97]}>
      <rect x={POST_X - 1.9} y="15" width="3.8" height="82" rx="1.6" fill={WOOD} />
      <rect x={POST_X - 1.9} y="15" width="1.4" height="82" rx="0.7" fill={WOOD_DARK} opacity="0.35" />
      <rect x={POST_X - 4.4} y="94" width="8.8" height="3.4" rx="1.2" fill={WOOD_DARK} />
    </Layer>
  )
}

/** ハート。cx, cy は まんなか、size は 大きさ、beat は どきどき の ふくらみ */
function Heart({ cx, cy, size, color }: { readonly cx: number; readonly cy: number; readonly size: number; readonly color: string }) {
  return <path d="M0 3.4 C-6 -1 -3.4 -5.6 0 -2.6 C3.4 -5.6 6 -1 0 3.4 Z" fill={color} transform={`translate(${cx} ${cy}) scale(${size})`} />
}

/** はしら の 左右 の どきどき ハート。さいしょは 速くて 大きく、なれると しずかに ちいさく */
function Hearts2({ t }: SceneProps) {
  const appear = span(t, TRY1 - 0.5, TRY1, backOut)
  const calm = span(t, THROUGH, DAY3, easeInOut)
  const period = lerp(0.42, 1.3, calm)
  const amp = lerp(0.3, 0.05, calm)
  const base = lerp(1.15, 0.78, calm)
  const beat = (offset: number): number => Math.max(0, base + amp * Math.max(0, wave(t + offset, period)) * 2)
  const color = mixHeart(calm)
  const stress = 1 - calm
  return (
    <>
      <Heart cx={14} cy={46} size={beat(0) * appear} color={color} />
      <Heart cx={33} cy={40} size={beat(0.1) * appear * 0.9} color={color} />
      {/* どきどき の すじ */}
      <g stroke={PALETTE.heart} strokeWidth="0.8" strokeLinecap="round" opacity={appear * stress * Math.max(0, wave(t, period)) }>
        <path d="M7 40 l-2.2 -1.8 M8 50 l-2.6 1.2 M38 34 l2.2 -1.8 M39 44 l2.6 1" />
      </g>
    </>
  )
}

function mixHeart(calm: number): string {
  return calm < 0.5 ? '#e84a66' : PALETTE.heart
}

/** かいがら(あな つき)。x は まんなか、base は 下、w・h は 大きさ */
function Shell({ x, base, w, h, hole = false }: { readonly x: number; readonly base: number; readonly w: number; readonly h: number; readonly hole?: boolean }) {
  const half = w / 2
  const top = base - h
  return (
    <g>
      <path d={`M${x - half} ${base} Q${x - half - 0.4} ${top + h * 0.2} ${x} ${top} Q${x + half + 0.4} ${top + h * 0.2} ${x + half} ${base} Q${x} ${base + h * 0.12} ${x - half} ${base} Z`} fill={SHELL_PINK} />
      <path d={`M${x} ${base} L${x - half * 0.7} ${top + h * 0.28} M${x} ${base} L${x} ${top + h * 0.1} M${x} ${base} L${x + half * 0.7} ${top + h * 0.28}`} stroke={SHELL_DARK} strokeWidth="0.9" strokeLinecap="round" fill="none" />
      <path d={`M${x - half * 0.35} ${base} h${half * 0.7} l-${half * 0.12} 1.2 h-${half * 0.46} Z`} fill={SHELL_DARK} />
      {hole && <ellipse cx={x} cy={top + 2.6} rx="1.2" ry="1.3" fill="#6b4a4f" />}
    </g>
  )
}

/** ひも の たま(まるめた ひも) */
function CordBall() {
  return (
    <g>
      <circle cx={BALL[0]} cy={BALL[1]} r="2.7" fill={CORD} />
      <path d={`M${BALL[0] - 2} ${BALL[1] - 0.8} q2 -1.4 4 0 M${BALL[0] - 2.2} ${BALL[1] + 0.6} q2.2 -1.4 4.4 0`} stroke="#b83f35" strokeWidth="0.5" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** ひも の とおった あと(かいがら の うしろ から つくえ の 上を 右へ) */
function Tail({ t }: SceneProps) {
  const p = span(t, THROUGH - 0.1, THROUGH + 0.55, easeOut)
  if (p <= 0) return null
  const end = lerp(HOLE[0], TAIL_END, p)
  return <path d={`M${HOLE[0]} ${HOLE[1]} Q${HOLE[0] + 5} ${TAIL_Y + 1} ${lerp(HOLE[0], 74, p)} ${TAIL_Y} L${end} ${TAIL_Y}`} stroke={CORD} strokeWidth="1.1" strokeLinecap="round" fill="none" />
}

/** まいにち ふえる かいがら(ひもに とおった もの) */
function Beads({ t }: SceneProps) {
  const beads: readonly (readonly [number, number])[] = [
    [79, BEAD_A],
    [86, BEAD_B],
  ]
  return (
    <>
      {beads.map(([x, at]) => {
        const p = span(t, at, at + 0.4, backOut)
        return p > 0 ? (
          <Layer key={x} scale={p} origin={[x, TAIL_Y + 1.4]}>
            <Shell x={x} base={TAIL_Y + 1.4} w={8} h={7} />
          </Layer>
        ) : null
      })}
    </>
  )
}

/** てまえ へ のびる ひも(たま → 手、とおった あとは たま → あな) */
function CordFront({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  const fromBall = span(t, TRY1 - 0.5, TRY1 - 0.2)
  if (fromBall <= 0) return null
  const end = t < THROUGH + 0.05 ? hand : HOLE
  const sag = t < THROUGH ? 5 : 2.2
  const midX = (BALL[0] + end[0]) / 2
  const midY = Math.max(BALL[1], end[1]) + sag
  return (
    <g>
      <path d={`M${BALL[0]} ${BALL[1]} Q${midX} ${midY} ${end[0]} ${end[1]}`} stroke={CORD} strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <circle cx={end[0]} cy={end[1]} r="0.9" fill="#fbe9d4" opacity={t < THROUGH ? 1 : 0} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const hand = rig.world.arms.right.end
  const appear = span(t, 0.5, 1.0)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={WALL_FLOOR} time={clockOf(t)} window={[90, 42, 14, 20]} />
        <Rail t={t} />
        <Post t={t} />
        <Hearts2 t={t} />
        <Layer opacity={span(t, 0.3, 0.8)}>
          <LowTable x={TABLE_X} y={FLOOR} width={34} height={FLOOR - TABLE_TOP} top={4} />
        </Layer>
        <Tail t={t} />
        <Layer opacity={span(t, 0.4, 0.9)}>
          <Shell x={SHELL_X} base={SHELL_BASE} w={SHELL_W} h={SHELL_H} hole />
          <CordBall />
        </Layer>
        <Beads t={t} />
        <Layer opacity={appear}>
          <Person {...kid} />
        </Layer>
        <CordFront t={t} hand={hand} />
        <Sweat t={t} x={head[0] - 9} y={head[1] - 5} show={during(t, TRY1 + 0.3, THROUGH, 0.25)} />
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
    { at: 0, label: 'かいがら と ひもが ならぶ', sound: 'pop' },
    { at: TRY1, label: 'ひもを とおそう。どきどき…', sound: 'pop' },
    { at: THROUGH, label: 'とおった!', sound: 'ok' },
    { at: DAY2, label: 'つぎの日も、そのつぎの日も' },
    { at: DAY3 + 0.6, label: 'すっかり なれて にこにこ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '慣 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
