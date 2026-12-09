/*
 * 律(りつ): ろうかを はしる 子に こまった せんせいが、きまりを ふでで 紙に かいて、はりだす。
 *
 * ほね(画と絵の対応)
 *   1・2画目(彳 の ななめ 2本) … 高い まど から さす、あさの ひかり 2本
 *   3画目(彳 の たて)          … ろうかの あかり(とうろう の ような たて あんどん)の 柱
 *   4画目(聿 の 上と みぎ)      … はりだす 紙の うえ の ふち と みぎ の ふち
 *   5〜8画目(聿 の よこ)        … 紙に ふで で かいた きまりの 文(よこ の 行)
 *   9画目(聿 の たて)          … 紙を はる ろうかの 太い 柱
 *
 * ながれ
 *   朝の ろうか。せんせいが 立っている ところへ、男の子が ぜんそくりょくで はしりぬける(せんせいは びっくり)
 *   → せんせいは「そうだ」と ふでを とり、あるきながら 紙に きまりを 2行 かく
 *   → 紙の よこに テープを ぺたっと はって はりだす
 *   → さっきの 男の子が もどってきて 紙を 見あげ、「はしらないんだ」と わかって にっこり
 *   → ほね が ひかって、絵が うすくなり、字「律」が のこる
 *
 * 人は Person。はしりは run、あるきは walk、ふりむきは turnAround。
 * せんせいは ふでを もった まま 行の はしから はしへ あるき(2行目は ふりむいて もどる)、うで は 紙へ のばす。
 * あんどん・紙・テープ・ひかり は この場面だけの 物なので ここで 描く。
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { ByDepth, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Room, Sweat, turnAround, walk, run, Window, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '律'

const SUMI = '#2b2b2b'
const PAPER = '#fffaf0'
const PAPER_SHADE = '#efe4cc'
const TAPE = '#f2d27a'
const LIGHT = '#fff3b0'
const WOOD = PALETTE.furniture
const WOOD_DARK = PALETTE.furnitureDark

/** くぎり の時間(秒) */
const RUN_FROM = 0.9
const RUN_TO = 2.5
/** せんせいが 1行目 を かく あいだ(あるきながら) */
const W1_FROM = 2.9
const W1_TO = 4.1
const TURN1 = 4.15
/** 2行目(ふりむいて もどりながら) */
const W2_FROM = 4.5
const W2_TO = 5.7
const TURN2 = 5.8
/** 紙の よこを ぽんと おさえて テープを はる */
const PAT = 6.15
/** 男の子が もどってくる・とまって 読む */
const BACK_FROM = 5.9
const BACK_TO = 7.0
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const xy = (p: Pt): string => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`

/* ───── 場所 ───── */
const FLOOR = 88
const TEACHER_Y = 94
const KID_Y = 98
const TEACHER_H = 58
const KID_H = 44
/** せんせいの あるく はし(こし の x)。ふでの 先は こし より 13 まえ */
const TEACHER_LEFT = 38
const TEACHER_RIGHT = 71
const REACH_AHEAD = 13
const KID_STOP = 98

/** 紙(はしらに はる)。左・右・上・下 */
const PAPER_L = 45
const PAPER_R = 86
const PAPER_T = 22
const PAPER_B = 84
/** 文の 行(y)。左はし の x は 49、長さ は 34 */
const ROW1_Y = 56
const ROW2_Y = 70
const ROW_X = TEACHER_LEFT + REACH_AHEAD
const ROW_LEN = TEACHER_RIGHT - TEACHER_LEFT
/** 手 は ふでの 先の ななめ上(ふでを ねかせて もつ) */
const HAND_FROM_TIP = 5.5

/** 文の 1行: q(0〜1)まで かいた ところ を つなぐ。ひらがな の ような こまかい うねり */
function rowPoint(y: number, left: number, right: number, q: number): Pt {
  const x = lerp(left, right, q)
  const swell = 0.45 + 0.55 * Math.abs(Math.sin(q * 13))
  return [x + Math.sin(q * 71) * 0.8, y + Math.sin(q * 47) * 2.3 * swell + Math.sin(q * 131) * 0.9]
}

function rowPath(y: number, left: number, right: number, q: number): string {
  if (q <= 0) return ''
  const n = Math.max(2, Math.ceil(120 * q))
  return Array.from({ length: n + 1 }, (_, i) => `${i === 0 ? 'M' : 'L'}${xy(rowPoint(y, left, right, (q * i) / n))}`).join(' ')
}

/* ───── せんせい ───── */

type TeacherState = PersonProps & { readonly writing: boolean; readonly tip: Pt; readonly hand: Pt }

function teacherAt(t: number): TeacherState {
  const common = { build: 'adult', height: TEACHER_H, armSwing: 14 } as const
  const w1 = walk(t, { from: TEACHER_LEFT, to: TEACHER_RIGHT, start: W1_FROM, end: W1_TO, ...common })
  const w2 = walk(t, { from: TEACHER_RIGHT, to: TEACHER_LEFT, start: W2_FROM, end: W2_TO, ...common })
  const base = t < TURN1 ? w1 : w2
  const turn = t >= TURN2 ? turnAround(t, TURN2, 'left', 'right') : t >= TURN1 ? turnAround(t, TURN1, 'right', 'left') : { facing: 'right' as const, squash: 1 }
  const facingRight = turn.facing === 'right'

  // いま かいている 行: 1行目は 左から 右へ、2行目は 右から 左へ
  const q1 = (w1.x - TEACHER_LEFT) / ROW_LEN
  const q2 = (TEACHER_RIGHT - w2.x) / ROW_LEN
  const onRow2 = t >= TURN1
  const tip: Pt = onRow2 ? rowPoint(ROW2_Y, ROW_X, ROW_X + ROW_LEN, 1 - q2) : rowPoint(ROW1_Y, ROW_X, ROW_X + ROW_LEN, q1)
  const side = facingRight ? -1 : 1
  const hand: Pt = [tip[0] + side * HAND_FROM_TIP, tip[1] - 3]

  // うで: ふでを とる → 紙へ のばして かく → 手を そっと おさえに
  const patHand: Pt = [PAPER_L + 1, 64]
  const idle: Limb = { swing: 4, bend: 10 }
  const raise = span(t, W1_FROM - 0.4, W1_FROM)
  const pat = span(t, W2_TO + 0.1, PAT) * (1 - span(t, PAT + 0.35, PAT + 0.7))
  const writeArm = mixLimb(mixLimb(idle, { to: hand }, raise), { to: patHand }, t > W2_TO ? Math.max(pat, span(t, W2_TO + 0.1, PAT)) : 0)
  const release = span(t, PAT + 0.35, PAT + 0.75)
  const armNow: Limb = mixLimb(writeArm, idle, release)
  const writing = (t >= W1_FROM - 0.4 && t < W1_TO + 0.2) || (t >= W2_FROM - 0.3 && t < W2_TO + 0.1)
  const brushOut = t >= W1_FROM - 0.3 && t < W2_TO + 0.12

  // 1人の 人: 1行目は 左うで、2行目 の とちゅう(左むき)は 右うで
  const arms = facingRight ? { leftArm: armNow } : { rightArm: armNow }
  const pose = { ...base.pose, ...arms, torso: writing ? 7 : 0, head: writing ? 9 : -2 }
  const face = t < 1.3 ? 'smile' : t < RUN_TO + 0.2 ? 'surprised' : t < W1_FROM ? 'worried' : t < W2_TO + 0.3 ? 'normal' : 'smile'
  return {
    ...base,
    ...turn,
    y: TEACHER_Y,
    look: { ...LOOKS.woman, glasses: true },
    face,
    gazeY: writing ? 0.7 : 0,
    pose,
    tools: brushOut ? (facingRight ? { left: { kind: 'brush', tip } } : { right: { kind: 'brush', tip } }) : undefined,
    writing,
    tip,
    hand,
    opacity: span(t, 0.35, 0.6),
  }
}

/* ───── 男の子 ───── */

function kidAt(t: number): PersonProps {
  const running = run(t, { from: -12, to: 120, start: RUN_FROM, end: RUN_TO, build: 'child', height: KID_H })
  const coming = walk(t, { from: 120, to: KID_STOP, start: BACK_FROM, end: BACK_TO, build: 'child', height: KID_H, armSwing: 10 })
  const back = t >= BACK_FROM
  const base = back ? coming : running
  // 紙を 見あげる → わかって うなずく
  const read = span(t, BACK_TO, BACK_TO + 0.3)
  const nod = Math.max(0, Math.sin(span(t, BACK_TO + 1.0, BACK_TO + 1.6) * Math.PI * 2)) * 9
  const face = !back ? 'joy' : t < BACK_TO ? 'normal' : t < BACK_TO + 0.9 ? 'surprised' : 'smile'
  return {
    ...base,
    y: KID_Y,
    look: LOOKS.boy,
    pack: 'randoseru',
    face,
    gazeY: -0.6 * read,
    pose: { ...base.pose, head: back && t >= BACK_TO ? -9 * read + nod : base.pose.head },
    lift: back ? 0 : running.lift,
  }
}

/* ───── 背景の 物 ───── */

/** たかい まどと、そこから さす あさの ひかり 2本(1・2画目) */
function MorningLight({ t }: SceneProps) {
  const open = span(t, 0.2, 0.7, backOut)
  const beam = span(t, 0.5, 1.1, easeOut)
  const shimmer = 1 + wave(t, 2.2) * 0.08
  return (
    <>
      <Layer scale={open} origin={[37, 8]}>
        <Window x={29} y={2.5} width={16} height={9} />
      </Layer>
      {[1, 2].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={LIGHT} width={5.2 * shimmer} opacity={0.5} from={0} to={beam} />
      ))}
    </>
  )
}

/** ろうかの あかり(3画目): たかい 柱の 上に ほの白い あんどん */
function Lamp({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.7, backOut)
  return (
    <Layer scaleY={grow} origin={[27.6, 97]}>
      <ellipse cx="27.6" cy="97" rx="5.6" ry="1.6" fill="#000000" opacity="0.1" />
      <rect x="23.4" y="94.6" width="8.4" height="2.6" rx="1" fill={WOOD_DARK} />
      <Bone char={CHAR} n={3} color={WOOD_DARK} width={2.2} />
      <circle cx="27.6" cy="43" r="10" fill={LIGHT} opacity={0.35 + wave(t, 1.6) * 0.05} />
      <path d="M21.2 52 L23.4 38.4 H31.8 L34 52 Z" fill={LIGHT} stroke={WOOD_DARK} strokeWidth="1" strokeLinejoin="round" />
      <path d="M22.6 38.8 H32.6 L27.6 33.8 Z" fill={WOOD_DARK} strokeLinejoin="round" />
      <path d="M26.4 44 q1.2 -3 1.2 -3 q1.2 3 0 4.4" fill="none" stroke="#ffd24a" strokeWidth="0.9" strokeLinecap="round" />
    </Layer>
  )
}

/** ろうかの 太い 柱(9画目) */
function Pillar({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.6, backOut)
  return (
    <Layer scaleY={grow} origin={[64.8, 98]}>
      <Bone char={CHAR} n={9} color={WOOD} width={6} />
      <Bone char={CHAR} n={9} color={WOOD_DARK} width={1.2} opacity={0.55} from={0} to={1} />
    </Layer>
  )
}

/** 紙(4画目: 上と みぎ の ふち)。2行の 文と、ぺたっと はった テープ */
function Poster({ t, row1, row2, tip, writing }: { readonly t: number; readonly row1: number; readonly row2: number; readonly tip: Pt; readonly writing: boolean }) {
  const hang = span(t, 0.45, 0.95, backOut)
  const tapePop = span(t, PAT, PAT + 0.18, backOut)
  const sway = wave(t, 2.6) * 0.3
  return (
    <Layer scaleY={hang} origin={[65.5, PAPER_T]} rotate={sway} opacity={span(t, 0.45, 0.6)}>
      <rect x={PAPER_L + 0.8} y={PAPER_T + 1} width={PAPER_R - PAPER_L} height={PAPER_B - PAPER_T} rx="1.6" fill="#000000" opacity="0.1" />
      <rect x={PAPER_L} y={PAPER_T} width={PAPER_R - PAPER_L} height={PAPER_B - PAPER_T} rx="1.6" fill={PAPER} />
      <rect x={PAPER_L} y={PAPER_B - 5} width={PAPER_R - PAPER_L} height="5" rx="1.6" fill={PAPER_SHADE} opacity="0.7" />
      <path d={rowPath(ROW1_Y, ROW_X, ROW_X + ROW_LEN, row1)} fill="none" stroke={SUMI} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d={rowPath(ROW2_Y, ROW_X, ROW_X + ROW_LEN, row2)} fill="none" stroke={SUMI} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      {writing && <circle cx={tip[0]} cy={tip[1]} r="1.1" fill={SUMI} />}
      {/* うえの 角 の テープ(さいしょから)と、よこの テープ(せんせいが はる) */}
      {[PAPER_L + 3, PAPER_R - 3].map((x, i) => (
        <rect key={x} x={x - 3.5} y={PAPER_T - 1.8} width="7" height="3.6" rx="0.6" fill={TAPE} opacity="0.9" transform={`rotate(${i === 0 ? -18 : 18} ${x} ${PAPER_T})`} />
      ))}
      <Layer scale={tapePop} origin={[PAPER_L, 64]}>
        <rect x={PAPER_L - 2.2} y="61" width="5.4" height="6.4" rx="0.6" fill={TAPE} opacity="0.92" />
      </Layer>
      <Layer scale={tapePop} origin={[PAPER_R, 64]}>
        <rect x={PAPER_R - 3.2} y="61" width="5.4" height="6.4" rx="0.6" fill={TAPE} opacity="0.92" />
      </Layer>
    </Layer>
  )
}

/** まどの そとを とぶ 小鳥(にぎやかし) */
function Sparrow({ t }: SceneProps) {
  const p = span(t, 3.0, 6.4)
  if (p <= 0 || p >= 1) return null
  return <circle cx={lerp(112, -4, p)} cy={9 + Math.sin(p * 9) * 2.5} r="1.1" fill="#6b4a36" opacity="0.55" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const teacher = teacherAt(t)
  const kid = kidAt(t)
  const teacherHead = personRig(teacher).world.head
  const kidHead = personRig(kid).world.head
  const q1 = Math.min(1, Math.max(0, (walk(t, { from: TEACHER_LEFT, to: TEACHER_RIGHT, start: W1_FROM, end: W1_TO, build: 'adult', height: TEACHER_H }).x - TEACHER_LEFT) / ROW_LEN))
  const q2 = Math.min(1, Math.max(0, (TEACHER_RIGHT - walk(t, { from: TEACHER_RIGHT, to: TEACHER_LEFT, start: W2_FROM, end: W2_TO, build: 'adult', height: TEACHER_H }).x) / ROW_LEN))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={span(t, 0, 0.4)}>
          <Room floor={FLOOR} window={null} />
        </Layer>
        <MorningLight t={t} />
        <Pillar t={t} />
        <Lamp t={t} />
        <Poster t={t} row1={q1} row2={q2} tip={teacher.tip} writing={false} />
        <Sparrow t={t} />
        <ByDepth
          items={[
            { key: 'teacher', z: TEACHER_Y, node: <Person {...teacher} /> },
            { key: 'kid', z: KID_Y, node: <Person {...kid} /> },
          ]}
        />
        <Sweat t={t} x={teacherHead[0] - 6} y={teacherHead[1] - 6} show={during(t, RUN_TO - 0.7, RUN_TO + 0.5, 0.2)} />
        <Notice x={teacherHead[0]} y={teacherHead[1]} r={5.2} show={during(t, RUN_TO + 0.5, W1_FROM - 0.1, 0.15)} dir={1} />
        <Notice x={kidHead[0]} y={kidHead[1]} r={4} show={during(t, BACK_TO + 0.1, BACK_TO + 0.9, 0.15)} dir={1} />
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
    { at: 0, label: 'あさの ろうか', sound: 'pop' },
    { at: RUN_FROM, label: '男の子が ろうかを はしりぬける' },
    { at: W1_FROM, label: 'せんせいが ふでで きまりを かく' },
    { at: PAT, label: '紙を テープで はりだす', sound: 'pop' },
    { at: BACK_TO, label: '男の子が 読んで「はしらない」と わかる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '律 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
