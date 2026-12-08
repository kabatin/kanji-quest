/*
 * 刊(かん): こがたなで 板を ほって、かみに すった。これが しんぶんの はじまり。
 *
 * ほね(画と絵の対応)
 *   1・2画目(一 二本)  … 板に ほった 2本の 横の みぞ(こがたなで ほる)
 *   3画目(丨)          … 板に ほった たての みぞ
 *   4・5画目(刂)       … (こがたなの 部分。絵の 点は とくに 作らない。字の 刂 は <Ink> が書く)
 *   (みぞは 3本とも、小刀の 先が ほった あと。「干」の 形に ほれる)
 *
 * ながれ
 *   大きな 板が 立つ → 職人さんが こがたなを もって あるいてくる
 *   → 右から 左へ 歩きながら 1本目の みぞを ほる → もどって 2本目 → 立ちどまって たてに 3本目
 *   → かみを のせて、手で なでる(すり) → そっと はがすと、字が うつった かみ(しんぶん)ができて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「刊」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, mixPose, PALETTE, Person, posture, Room, turnAround, walk, type LimbAngles, type PersonPose, type WalkPlan } from '../sceneFigures'

const CHAR = '刊'

/** くぎり の時間(秒) */
const ARRIVE = 0.8
const CARVE_1 = 2.0
const CARVE_1_END = 3.0
const BACK_1 = 3.15
const TURN_2 = 4.0
const CARVE_2 = 4.3
const CARVE_2_END = 5.3
const BACK_2 = 5.4
const TURN_3 = 6.0
const CARVE_3 = 6.4
const CARVE_3_END = 7.3
const PAPER = 7.45
const RUB = 7.95
const RUB_END = 8.5
const PEEL = 8.6
const HOLD = 9.3
const INK = 9.5
const DONE = 11.6
const DURATION = 12

const GROUND = 96
const HEIGHT = 58
/** こがたなの 先 から 手までの はなれ(右むき の とき、手は 先の すこし てまえ・下) */
const HAND_GAP: readonly [number, number] = [6, 5]
/** 人(こし)と こがたなの 先の よこの はなれ */
const REACH = 15

const GROOVE = '#5b3a22'
const BOARD_WOOD = '#e9c993'
const BOARD_EDGE = '#c9a064'
const PAPER_WHITE = '#fffdf6'
const INK_DARK = '#2f2a28'

type Pt = readonly [number, number]

/** 板(みぞを ほる 大きな 板)。この わく の 中に 字の 画 1〜3 が ある */
const BOARD = { x: 9, y: 14, w: 52, h: 80 } as const
/** かみを 持ち上げた ときの 大きさ と 場所(頭の 上) */
const SHEET_HELD = { x: 42, y: 8, w: 18, h: 28 } as const

/** 画の 通り道の 点(scene-info の とおり)。0〜1 で 場所を 出す */
const STROKE_1: readonly Pt[] = [[17.8, 26.5], [22.6, 26.7], [27.5, 26.1], [32.3, 25.3], [37.1, 24.6], [41.9, 23.9], [46.7, 23.3], [51.5, 23.8]]
const STROKE_2: readonly Pt[] = [[11.8, 48.7], [18.3, 49], [24.7, 48.1], [31.2, 47.1], [37.7, 46.2], [44.2, 45.3], [50.7, 44.6], [57.2, 44.7]]
const STROKE_3_X = 35.5
const STROKE_3_TOP = 28.6
const STROKE_3_BOTTOM = 93.6

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1)
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

function pointOn(points: readonly Pt[], f: number): Pt {
  const u = clamp01(f) * (points.length - 1)
  const i = Math.min(Math.floor(u), points.length - 2)
  const q = u - i
  return [lerp(points[i][0], points[i + 1][0], q), lerp(points[i][1], points[i + 1][1], q)]
}

/** x が 横の 画の どこ(0〜1)に あたるか */
function along(points: readonly Pt[], x: number): number {
  const first = points[0][0]
  const last = points[points.length - 1][0]
  return clamp01((x - first) / (last - first))
}

/* ---------- 人の うごき ---------- */

const walkPlan = (from: number, to: number, start: number, end: number, fast = false): WalkPlan => ({
  from,
  to,
  start,
  end,
  build: 'adult',
  height: HEIGHT,
  armSwing: 16,
  step: fast ? HEIGHT * 0.42 : HEIGHT * 0.3,
})

/** 歩く 区間。ほる ときは ゆっくり、もどる ときは いそぎあし */
const ARRIVAL = walkPlan(104, 72, ARRIVE, 1.9)
const CARVING_1 = walkPlan(72, 32, CARVE_1, CARVE_1_END)
const RETURN_1 = walkPlan(32, 72, BACK_1, TURN_2, true)
const CARVING_2 = walkPlan(72, 27, CARVE_2, CARVE_2_END)
const RETURN_2 = walkPlan(27, 51, BACK_2, TURN_3, true)
const SEGMENTS: readonly WalkPlan[] = [ARRIVAL, CARVING_1, RETURN_1, CARVING_2, RETURN_2]

/** いまの 歩く 区間(あとの 区間が はじまったら そちら) */
function activeWalk(t: number) {
  const plan = [...SEGMENTS].reverse().find((p) => t >= p.start) ?? SEGMENTS[0]
  return walk(t, plan)
}

/** こがたなの 先(いま ほっている ところ)。ほって いない ときは null */
function knifeTip(t: number): Pt | null {
  if (t >= CARVE_1 - 0.5 && t < CARVE_1_END + 0.2) {
    const x = walk(t, CARVING_1).x - REACH
    return pointOn(STROKE_1, along(STROKE_1, x))
  }
  if (t >= CARVE_2 - 0.5 && t < CARVE_2_END + 0.2) {
    const x = walk(t, CARVING_2).x - REACH
    return pointOn(STROKE_2, along(STROKE_2, x))
  }
  if (t >= CARVE_3 - 0.3 && t < CARVE_3_END + 0.2) {
    return [STROKE_3_X, lerp(STROKE_3_TOP, STROKE_3_BOTTOM, span(t, CARVE_3, CARVE_3_END, easeInOut))]
  }
  return null
}

/** みぞが どこまで ほれたか */
function grooves(t: number) {
  const f1 = along(STROKE_1, walk(t, CARVING_1).x - REACH)
  const f2 = along(STROKE_2, walk(t, CARVING_2).x - REACH)
  const p3 = span(t, CARVE_3, CARVE_3_END, easeInOut)
  return { f1, f2, p3 }
}

/** うでを あげる 度合い(0 = たらす / 1 = こがたなを 板に あてる) */
function armRaise(t: number): number {
  const a = span(t, CARVE_1 - 0.4, CARVE_1, easeOut) * (1 - span(t, CARVE_1_END, CARVE_1_END + 0.15))
  const b = span(t, CARVE_2 - 0.3, CARVE_2, easeOut) * (1 - span(t, CARVE_2_END, CARVE_2_END + 0.15))
  const c = span(t, CARVE_3 - 0.3, CARVE_3, easeOut) * (1 - span(t, CARVE_3_END, CARVE_3_END + 0.2))
  return Math.max(a, b, c)
}

const shoulderPull = (hand: Pt, from: Pt, maxReach: number): Pt => {
  const dx = hand[0] - from[0]
  const dy = hand[1] - from[1]
  const d = Math.hypot(dx, dy)
  return d <= maxReach ? hand : [from[0] + (dx / d) * maxReach, from[1] + (dy / d) * maxReach]
}

type Craftsman = {
  readonly props: Parameters<typeof Person>[0]
  readonly tip: Pt | null
}

/** 職人さん ひとり。1か所で 描く */
function craftsman(t: number): Craftsman {
  const w = activeWalk(t)
  const turn =
    t >= TURN_2 && t < TURN_2 + 0.3
      ? turnAround(t, TURN_2, 'right', 'left')
      : t >= TURN_3 && t < TURN_3 + 0.3
        ? turnAround(t, TURN_3, 'right', 'left')
        : t >= PEEL - 0.2 && t < PEEL + 0.1
          ? turnAround(t, PEEL - 0.2, 'left', 'front')
          : null
  const facing = turn?.facing ?? (t >= CARVE_2 && t < BACK_2 ? 'left' : t >= TURN_3 + 0.3 && t < PEEL - 0.2 ? 'left' : t >= PEEL + 0.1 ? 'front' : w.facing)
  const x = t >= TURN_3 ? Math.min(w.x, 51) : w.x
  const hang: LimbAngles = { swing: 3, bend: 10 }

  const raise = armRaise(t)
  const tip = raise > 0.05 ? knifeTip(t) : null
  const holding = tip !== null && raise > 0.7
  // たての みぞは 下のほうまで ほるので、しゃがんで ほる
  const crouch = span(t, CARVE_3 + 0.25, CARVE_3_END - 0.2, easeInOut) * (1 - span(t, CARVE_3_END + 0.1, CARVE_3_END + 0.45, easeInOut))
  const carveHand: Pt = tip ? [tip[0] + HAND_GAP[0], tip[1] + HAND_GAP[1]] : [x - 8, 40]
  const knifeArm = mixLimb(w.pose.rightArm ?? hang, { to: shoulderPull(carveHand, [x - 2 * crouch, 52 + 15 * crouch], 24) }, raise)

  // すり: 右手で かみを なでおろす
  const rub = span(t, RUB - 0.3, RUB, easeOut) * (1 - span(t, RUB_END, RUB_END + 0.2))
  const rubHand: Pt = [43, 58 + 12 * Math.sin((t - RUB) * 9)]
  const rubArm = mixLimb(hang, { to: rubHand }, rub)

  // かみを もちあげる: 両手で かみの 下の はしを つかむ
  const hold = span(t, PEEL, HOLD, easeInOut)
  const sheet = sheetRect(t)
  const leftCorner: Pt = shoulderPull([sheet.x, sheet.y + sheet.h], [x - 4, 52], 24)
  const rightCorner: Pt = shoulderPull([sheet.x + sheet.w, sheet.y + sheet.h], [x + 4, 52], 24)

  const lifting = t >= PEEL - 0.2
  const rightArm = lifting ? mixLimb(rub > 0 ? rubArm : hang, { to: leftCorner }, hold) : rub > 0 ? rubArm : knifeArm
  const leftArm = lifting ? mixLimb(hang, { to: rightCorner }, hold) : (w.pose.leftArm ?? hang)

  const face = t >= PEEL + 0.4 ? 'joy' : t < CARVE_1 - 0.4 ? 'normal' : 'strain'
  const base: PersonPose = { ...w.pose, rightArm, leftArm }
  const pose: PersonPose = crouch > 0 ? mixPose(base, { ...posture('squat', 'left'), rightArm }, crouch) : base
  const props = {
    x,
    y: GROUND,
    build: 'adult',
    height: HEIGHT,
    facing,
    squash: turn?.squash,
    look: LOOKS.man,
    face: face === 'strain' && t >= RUB_END ? 'smile' : face,
    pose,
    tools: holding && tip ? { right: { kind: 'stick', tip } } : undefined,
  } as const
  return { props: props as Craftsman['props'], tip: holding ? tip : null }
}

/* ---------- 板・みぞ・かみ ---------- */

function Board({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const { f1, f2, p3 } = grooves(t)
  return (
    <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[BOARD.x + BOARD.w / 2, GROUND]}>
      {/* 板の あしと かげ */}
      <ellipse cx={BOARD.x + BOARD.w / 2} cy="97.4" rx="32" ry="2.6" fill="#000000" opacity="0.1" />
      <rect x={BOARD.x + 4} y={BOARD.y + BOARD.h - 1} width="8" height="3" rx="1" fill={PALETTE.barkDark} />
      <rect x={BOARD.x + BOARD.w - 12} y={BOARD.y + BOARD.h - 1} width="8" height="3" rx="1" fill={PALETTE.barkDark} />
      {/* 板の あつみ(右と 下の 切り口) */}
      <rect x={BOARD.x + 3} y={BOARD.y + 3} width={BOARD.w} height={BOARD.h} rx="3" fill={PALETTE.barkDark} />
      <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx="3" fill={BOARD_EDGE} />
      <rect x={BOARD.x + 1.8} y={BOARD.y + 1.8} width={BOARD.w - 3.6} height={BOARD.h - 3.6} rx="2" fill={BOARD_WOOD} />
      {/* もくめ */}
      <path d="M14 18 q6 1.6 12 0 M40 18 q6 1.6 14 0 M13 60 q8 2 14 0 M44 66 q5 1.6 10 0 M13 84 q8 1.6 16 0 M42 86 q6 1.4 12 0" fill="none" stroke={BOARD_EDGE} strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />
      {/* ほった みぞ(右から 左へ ほるので、右はしから のこる) */}
      {f1 < 0.97 && <Bone char={CHAR} n={1} color={GROOVE} width={2.6} from={f1} to={1} />}
      {f2 < 0.97 && <Bone char={CHAR} n={2} color={GROOVE} width={2.6} from={f2} to={1} />}
      <Bone char={CHAR} n={3} color={GROOVE} width={2.6} from={0} to={p3} />
    </Layer>
  )
}

/** こがたなの は(先から 手のほうへ すこしだけ、はがねの いろ) */
function Blade({ tip, hand }: { readonly tip: Pt; readonly hand: Pt }) {
  const dx = hand[0] - tip[0]
  const dy = hand[1] - tip[1]
  const d = Math.hypot(dx, dy) || 1
  const ux = dx / d
  const uy = dy / d
  const len = Math.min(5, d * 0.6)
  const nx = -uy * 1.1
  const ny = ux * 1.1
  return <path d={`M${tip[0]} ${tip[1]} L${tip[0] + ux * len + nx} ${tip[1] + uy * len + ny} L${tip[0] + ux * len - nx} ${tip[1] + uy * len - ny} Z`} fill="#c9d3dc" stroke="#8c98a4" strokeWidth="0.3" strokeLinejoin="round" />
}

/** ほる ときに とぶ 木くず */
function Chips({ t, tip }: { readonly t: number; readonly tip: Pt }) {
  return (
    <g fill="#f3dba8" stroke={BOARD_EDGE} strokeWidth="0.25">
      {[0, 1, 2, 3].map((i) => {
        const p = ((t * 2.6 + i * 0.27) % 1)
        return <ellipse key={i} cx={tip[0] + 3 + p * (5 + i * 2.2)} cy={tip[1] + 1 + p * (4 + i) - Math.sin(p * Math.PI) * 6} rx="1.1" ry="0.6" transform={`rotate(${p * 200 + i * 40} ${tip[0] + 3 + p * (5 + i * 2.2)} ${tip[1] + 1 + p * (4 + i) - Math.sin(p * Math.PI) * 6})`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** かみの 場所と 大きさ。のせる ときは 上から おりて、はがす とき 頭の 上へ */
function sheetRect(t: number) {
  const drop = span(t, PAPER, PAPER + 0.5, easeOut)
  const lift = span(t, PEEL, HOLD, easeInOut)
  return {
    x: lerp(BOARD.x + 1, SHEET_HELD.x, lift),
    y: lerp(BOARD.y + 1 - (1 - drop) * 30, SHEET_HELD.y, lift),
    w: lerp(BOARD.w - 2, SHEET_HELD.w, lift),
    h: lerp(BOARD.h - 2, SHEET_HELD.h, lift),
  }
}

function Sheet({ t }: SceneProps) {
  if (t < PAPER) return null
  const r = sheetRect(t)
  const print = span(t, RUB, RUB_END)
  const news = span(t, HOLD - 0.6, HOLD + 0.3)
  const shown = span(t, PAPER, PAPER + 0.2)
  return (
    <g opacity={shown} transform={`translate(${r.x} ${r.y}) scale(${r.w / (BOARD.w - 2)} ${r.h / (BOARD.h - 2)}) translate(${-(BOARD.x + 1)} ${-(BOARD.y + 1)})`}>
      <rect x={BOARD.x + 1} y={BOARD.y + 1} width={BOARD.w - 2} height={BOARD.h - 2} rx="1.6" fill={PAPER_WHITE} stroke="#d9d2c0" strokeWidth="0.6" />
      <Bone char={CHAR} n={1} color={INK_DARK} width={3} to={print} />
      <Bone char={CHAR} n={2} color={INK_DARK} width={3} to={print} />
      <Bone char={CHAR} n={3} color={INK_DARK} width={3} to={print} />
      {/* しんぶんの 小さな 記事の 行(かざり) */}
      <g opacity={news} stroke="#b9b2a2" strokeWidth="1.2" strokeLinecap="round">
        <path d="M40 58 h17 M40 64 h17 M40 70 h14 M40 78 h17 M40 84 h12 M12 62 h18 M12 68 h18 M12 74 h14 M12 84 h18" />
      </g>
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const man = craftsman(t)
  const tip = man.tip
  const handOf = tip ? ([tip[0] + HAND_GAP[0], tip[1] + HAND_GAP[1]] as const) : null
  const carving = tip !== null && ((t >= CARVE_1 && t < CARVE_1_END) || (t >= CARVE_2 && t < CARVE_2_END) || (t >= CARVE_3 && t < CARVE_3_END))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} />
        <Board t={t} />
        <Sheet t={t} />
        <Layer opacity={span(t, ARRIVE - 0.2, ARRIVE + 0.1)}>
          <Person {...man.props} />
          {tip && handOf ? <Blade tip={tip} hand={handOf} /> : null}
          {carving && tip ? <Chips t={t} tip={tip} /> : null}
        </Layer>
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
    { at: ARRIVE, label: '職人さんが こがたなを もって くる' },
    { at: CARVE_1, label: 'こがたなで 板に みぞを ほる', sound: 'pop' },
    { at: CARVE_3, label: 'たてにも ほる' },
    { at: PAPER, label: '板に かみを のせて なでる(すり)', sound: 'pop' },
    { at: PEEL, label: 'そっと はがすと、しんぶんの できあがり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '刊 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
