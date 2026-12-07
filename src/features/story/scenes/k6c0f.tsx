/*
 * 氏(し): テストが くばられた。いちばん 上に、じぶんの 名前を 書く。(氏名の 氏)
 *
 * ほね(画と絵の対応)  ※ 分けない字。ぜんぶで 1つの お話の絵
 *   1画目(ノ)  … 先生が 紙を はこぶ うで と、あたまの 上の ほう(左上から 右むき)
 *   2画目(丨)  … 子どもの どう と あし(たての 線)
 *   3画目(一)  … 子どもの まえの つくえ の よこ
 *   4画目(ノ)  … 名前を かく えんぴつ の うごき と、よろこんで あげた 手
 *   (字と ぴったり 重ならなくても、だいたい 同じ 場所・同じ むき なら よい)
 *
 * ながれ
 *   きょうしつ。女の子が つくえに すわって ぼんやり している
 *   → 先生が 紙を もって あるいてきて、つくえの 上に テストを おいていく
 *   →「テスト!」と びっくり、どきどき(あせ)
 *   → えんぴつを とって、いちばん 上の らんに じぶんの 名前を かく
 *   → かけた! と よろこんで 両手を あげる
 *   → ほね が ひかって、絵が うすくなり、字「氏」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Chair, deskHeight, Desk, LOOKS, mixLimb, Notice, Person, personRig, posture, Room, Sweat, Tool, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '氏'

/** くぎり の時間(秒) */
const COME = 0.9
const ARRIVE = 2.5
const PLACED = 3.1
const LEAVE_TURN = 3.4
const LEAVE = 3.7
const WRITE_FROM = 4.7
const WRITE_TO = 6.3
const CHEER = 6.5
const INK = 7.1
const DONE = 9.9
const DURATION = 10.6

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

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

/* ───── 場所 ───── */
const FLOOR = 96
const KID_X = 66
const KID_HEIGHT = 44
const DESK_WIDTH = 36
const DESK_TOP = 5
const SURF = FLOOR - deskHeight('child', KID_HEIGHT)
const TEACHER_X = 44
const TEACHER_HEIGHT = 58
const TEACHER_START = -24

/** 紙: つくえの 上(中心)と、かく らん(上の ほう の 1行) */
const PAPER_C: Pt = [67, SURF - DESK_TOP / 2]
const NAME_X0 = 62
const NAME_LEN = 11
const NAME_Y = SURF - DESK_TOP + 1.8
/** つくえの 上の えんぴつ(左はし) */
const PENCIL_TIP_REST: Pt = [57, SURF - 1.6]
const PENCIL_END_REST: Pt = [50, SURF - 1.0]
/** 手の 場所 と えんぴつの 先 の ずれ(ふつうに にぎる) */
const HAND_FROM_TIP: Pt = [0.6, -3.6]
const REACH = 9
/** 紙の かたち(中心 から の ずれ): 先生が もつ 紙 → つくえの 上の 紙 */
const CARRY_SHAPE: readonly Pt[] = [[-3, -4.5], [3, -4.5], [3, 4.5], [-3, 4.5]]
const DESK_SHAPE: readonly Pt[] = [[-8, -2.2], [8, -2.2], [10, 2.2], [-10, 2.2]]

function paperPoints(c: Pt, k: number): string {
  return CARRY_SHAPE.map((p, i) => `${(c[0] + lerp(p[0], DESK_SHAPE[i][0], k)).toFixed(2)},${(c[1] + lerp(p[1], DESK_SHAPE[i][1], k)).toFixed(2)}`).join(' ')
}

/** 名前の せん(らん の 上を よこに ゆれながら すすむ) */
function namePoint(q: number): Pt {
  return [NAME_X0 + q * NAME_LEN, NAME_Y + Math.sin(q * Math.PI * 7) * 0.7]
}

function namePath(q: number): string {
  if (q <= 0) return ''
  const n = Math.max(2, Math.ceil(60 * q))
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = namePoint((q * i) / n)
    return `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`
  }).join(' ')
}

const writtenAt = (t: number): number => span(t, WRITE_FROM, WRITE_TO)

/** えんぴつの 先: つくえの 上 → かきはじめ → 名前の せん。かきおわると 手と いっしょに あがる */
function pencilTip(t: number): Pt {
  const grab = span(t, 4.2, WRITE_FROM, easeInOut)
  const start = namePoint(0)
  const rest: Pt = [lerp(PENCIL_TIP_REST[0], start[0], grab), lerp(PENCIL_TIP_REST[1], start[1], grab)]
  return t < WRITE_FROM ? rest : namePoint(writtenAt(t))
}

/* ───── 人 ───── */

const SIT = posture('sitChair', 'front')
const REST_RIGHT: Limb = { to: [58, SURF - 1.5], depth: REACH }
const REST_LEFT: Limb = { to: [75, SURF - 1.5], depth: REACH }
const CHEER_ARM: Limb = { swing: 150, bend: 12 }

/** 子どもの 場所と かっこう(うで の 位置を きめる) */
function kidAt(t: number): PersonProps {
  const tip = pencilTip(t)
  const hand: Limb = { to: [tip[0] + HAND_FROM_TIP[0], tip[1] + HAND_FROM_TIP[1]], depth: REACH }
  // えんぴつを とりに いく → かく → 手を あげる
  const right = keyed<Limb>(t, [[3.9, REST_RIGHT], [4.2, hand], [WRITE_TO, hand], [CHEER + 0.4, CHEER_ARM]], mixLimb)
  const left = keyed<Limb>(t, [[CHEER, REST_LEFT], [CHEER + 0.2, { swing: 55, bend: 85 }], [CHEER + 0.45, CHEER_ARM]], mixLimb)
  const writing = t >= WRITE_FROM - 0.2 && t < WRITE_TO + 0.1
  const face = t >= CHEER ? 'joy' : writing ? 'normal' : t >= 4.0 ? 'strain' : t >= 3.9 ? 'worried' : t >= 3.15 ? 'surprised' : 'smile'
  const jump = span(t, CHEER + 0.05, CHEER + 0.5)
  return {
    x: KID_X,
    y: FLOOR,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'front',
    look: LOOKS.girl,
    face,
    gaze: -0.8 * during(t, 1.6, 3.4, 0.3),
    gazeY: writing ? 1 : t >= 3.5 && t < 4.9 ? 0.7 : 0,
    lift: Math.sin(jump * Math.PI) * 1.5,
    hairSway: Math.sin(jump * Math.PI) * wave(t, 0.36) * 12,
    pose: { ...SIT, rightArm: right, leftArm: left },
  }
}

/** 先生の 場所と かっこう。紙を もって あるいてきて、つくえに おき、立ち去る */
function teacherAt(t: number): PersonProps {
  const plan = { build: 'adult', height: TEACHER_HEIGHT, armSwing: 10 } as const
  const wIn = walk(t, { from: TEACHER_START, to: TEACHER_X, start: COME, end: ARRIVE, ...plan })
  const wOut = walk(t, { from: TEACHER_X, to: TEACHER_START, start: LEAVE, end: LEAVE + 1.8, ...plan })
  const out = t >= LEAVE_TURN
  const base = out ? wOut : wIn
  const carry: Limb = { to: [wIn.x + 9, 66] }
  const give: Limb = { to: [PAPER_C[0] - 4, PAPER_C[1] - 1] }
  const leftArm = keyed<Limb>(t, [[ARRIVE - 0.4, carry], [ARRIVE + 0.2, give], [PLACED + 0.1, give], [LEAVE_TURN, { swing: 4, bend: 8 }]], mixLimb)
  return {
    ...base,
    ...(out ? turnAround(t, LEAVE_TURN, 'right', 'left') : {}),
    y: FLOOR,
    look: LOOKS.woman,
    face: 'smile',
    pose: out && t >= LEAVE ? wOut.pose : { ...base.pose, leftArm },
  }
}

/* ───── つくえ・紙・えんぴつ ───── */

function Table({ t }: SceneProps) {
  const paper = span(t, PLACED - 0.05, PLACED)
  const name = namePath(writtenAt(t))
  return (
    <>
      <Desk x={KID_X} y={FLOOR} width={DESK_WIDTH} height={FLOOR - SURF} top={DESK_TOP} />
      {paper > 0 && <polygon points={paperPoints(PAPER_C, 1)} fill="#fffdf6" />}
      {paper > 0 && <path d={`M${PAPER_C[0] - 7.5} ${NAME_Y + 1.6} H${PAPER_C[0] + 7.5}`} stroke="#c9d8ee" strokeWidth="0.35" />}
      {name && <path d={name} fill="none" stroke="#2b2b2b" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />}
      {t < 4.2 && <Tool kind="pencil" end={PENCIL_END_REST} tip={PENCIL_TIP_REST} />}
    </>
  )
}

/** 先生の 手に ある 紙(おくまでは 手の あとを おう) */
function CarriedPaper({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  if (t >= PLACED || t < COME) return null
  const k = span(t, ARRIVE, PLACED - 0.05, easeInOut)
  const c: Pt = [lerp(hand[0], PAPER_C[0], k), lerp(hand[1], PAPER_C[1], k)]
  return <polygon points={paperPoints(c, k)} fill="#fffdf6" stroke="#d9d4c4" strokeWidth="0.3" />
}

/** まどの そとを とぶ 小鳥(うれしい ときに うたう) */
function WindowBird({ t }: SceneProps) {
  const p = span(t, 0.2, 2.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={lerp(98, 60, p)} y={28 + Math.sin(p * 6) * 2} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const kid = kidAt(t)
  const kidRig = personRig(kid)
  const head = kidRig.world.head
  const handEnd = kidRig.world.arms.right.end
  const teacher = teacherAt(t)
  const teacherHand = personRig(teacher).world.arms.left.end
  // えんぴつ を にぎって いる あいだ。よろこんで 手を あげた ときは えんぴつ も うえへ
  const holding = t >= 4.2
  const tip: Pt = t >= WRITE_TO + 0.1 ? [handEnd[0] - 0.4, handEnd[1] - 6] : pencilTip(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={72} />
        <WindowBird t={t} />
        <Layer scale={span(t, 0.1, 0.5, backOut)} origin={[KID_X, FLOOR]}>
          <Chair {...kid} />
          <Person {...kid} tools={holding ? { right: { kind: 'pencil', tip } } : undefined} held={<Table t={t} />} />
        </Layer>
        <Person {...teacher} />
        <CarriedPaper t={t} hand={teacherHand} />
        <Notice x={head[0] + 7} y={head[1] - 8} r={3.2} show={during(t, 3.2, 3.9, 0.15)} />
        <Sweat t={t} x={head[0] + 8} y={head[1] - 5} show={during(t, 3.7, 4.7, 0.2)} />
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
    { at: 0, label: 'きょうしつ。女の子が つくえに すわっている', sound: 'pop' },
    { at: COME, label: '先生が 紙を もって やってくる' },
    { at: PLACED, label: 'テストが くばられた!', sound: 'pop' },
    { at: WRITE_FROM, label: 'いちばん 上に、名前を かく' },
    { at: CHEER, label: 'かけた! 手を あげて よろこぶ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '氏 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
