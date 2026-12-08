/*
 * 試(こころみる・ためす): せんせいが「はじめ!」と 言って、子どもが しきを かいて ためす。
 *
 * ほね(画と絵の対応)
 *   言(いう) 1〜7画目 … 左がわ。せんせいの くちから でる 声の すじ(2・3・4画目あたり)と、
 *                       せんせいが わたす テストの 紙(5〜7画目の しかく あたり)
 *   式(しき) 8〜13画目 … 右がわ。こくばんの うえの もんだい(8・9画目)、つくえに むかう 子どもの
 *                       どう と あし(10・11画目)、のびあがって かかげた 手(12・13画目)
 *   (字の画に ぴったり 重ねる より、人や 物の 形を 正しく 守る。だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   きょうしつ が できて、子どもが つくえに ついている
 *   → せんせいが あるいてきて「はじめ!」(声の すじ)。子どもは こまった かお(あせ・「?」)
 *   → せんせいが こくばんを ぼうで さす。もんだいは まるい 点の たし算
 *   → 子どもが「はっ」と きづいて、えんぴつで しきを かく
 *   → せんせいが まる を つけて くれる。子どもは 紙を かかげて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「試」が のこる
 *
 * 人は Person(せんせいの あるきは walk)。子どもの いす は Chair、つくえ は Desk を 子どもの held に わたす。
 * 紙・こくばん の もんだい は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Blackboard, Chair, Desk, deskHeight, holdPose, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, posture, Question, Room, Sweat, walk, type Limb, type Placement } from '../sceneFigures'

const CHAR = '試'

/** くぎり の時間(秒) */
const ENTER = 0.9
const SAY = 2.4
const POINT = 3.4
const NOTICE = 4.4
const WRITE_FROM = 4.7
const WRITE_TO = 6.0
const MARU = 6.2
const INK = 7.6
const DONE = 10.9
const DURATION = 11.6

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── 場所 ───── */
const TEACHER_X = 20
const TEACHER_HEIGHT = 58
const FLOOR = 96
const KID_X = 80
const KID_HEIGHT = 44
const KID_Y = 98
const DESK = deskHeight('child', KID_HEIGHT)
/** つくえの 上の 面(おく の はし)。ここから 3 だけ てまえ に ひろがる */
const DESK_BACK = KID_Y - DESK - 3
/** 紙の はば(つくえの まんなか) */
const PAPER_X0 = KID_X - 7
const PAPER_X1 = KID_X + 7
/** しきを かく 2 ぎょう の たかさ */
const ROW_Y: readonly [number, number] = [DESK_BACK + 1.1, DESK_BACK + 2.2]
const CHALK = PALETTE.chalk
const MARU_RED = '#e5463b'

/** こくばんの もんだい(まるい 点の たし算)。あらわれる じゅんに ならべる */
const BOARD = { x: 50, y: 10, width: 48, height: 27 }
const BOARD_MID = BOARD.y + BOARD.height / 2
const DOTS: readonly number[] = [56, 61, 66, 78, 83]

function BoardProblem({ t }: SceneProps) {
  const at = (i: number) => span(t, POINT + 0.15 + i * 0.12, POINT + 0.4 + i * 0.12, backOut)
  return (
    <g stroke={CHALK} strokeWidth="0.9" strokeLinecap="round" fill="none">
      {DOTS.map((x, i) => (
        <circle key={x} cx={x} cy={BOARD_MID} r={Math.max(0, 1.7 * at(i))} fill={CHALK} stroke="none" />
      ))}
      {/* たす */}
      <g opacity={Math.min(1, at(3))}>
        <path d={`M71.5 ${BOARD_MID} h4 M73.5 ${BOARD_MID - 2} v4`} />
      </g>
      {/* は */}
      <g opacity={Math.min(1, at(5))}>
        <path d={`M87.5 ${BOARD_MID - 1.2} h4 M87.5 ${BOARD_MID + 1.2} h4`} />
      </g>
      <Question x={95} y={BOARD_MID} show={Math.min(1, at(6))} size={7} color={CHALK} />
    </g>
  )
}

/* ───── せんせい ───── */
function teacherAt(t: number) {
  const walking = walk(t, { from: -14, to: TEACHER_X, start: ENTER, end: SAY - 0.1, build: 'adult', height: TEACHER_HEIGHT })
  const point = span(t, POINT, POINT + 0.5, easeInOut)
  const cheer = span(t, MARU, MARU + 0.4, easeOut)
  const rest: Limb = { swing: 14, bend: 22 }
  const pointing: Limb = { swing: 84, bend: 8 }
  const cheering: Limb = { swing: 150, bend: 20 }
  const idle = t < SAY - 0.1 ? walking.pose : { torso: 0, head: 0 }
  // ぼうを もつ 手 は さしたまま。あいて がわ の 手 で よろこぶ(ぼうを うえに ふりまわさない)
  const leftArm = t < SAY - 0.1 ? walking.pose.leftArm : mixLimb(rest, pointing, point * (1 - cheer * 0.9))
  const rightCheer = mixLimb({ swing: 8, bend: 14 }, cheering, cheer)
  const speakNod = Math.max(0, wave(t, 0.5)) * during(t, SAY, POINT, 0.2) * 4
  return {
    ...walking,
    y: FLOOR,
    look: { ...LOOKS.woman, glasses: true },
    face: t >= MARU ? ('joy' as const) : ('smile' as const),
    pose: { ...idle, leftArm, rightArm: t < SAY - 0.1 ? walking.pose.rightArm : rightCheer, head: speakNod },
    stickAngle: lerp(72, -28, point * (1 - cheer * 0.9)),
  }
}

/** せんせいの こえ。くち の まえから 3本の すじ が ひろがる(言) */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SAY, POINT + 0.1, 0.2)
  if (show <= 0) return null
  const grow = 0.7 + 0.3 * wave(t, 0.4)
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="1" strokeLinecap="round">
      {[-34, 0, 34].map((a) => {
        const r = (a * Math.PI) / 180
        const x0 = x + Math.cos(r) * 4
        const y0 = y + Math.sin(r) * 4
        return <path key={a} d={`M${x0.toFixed(2)} ${y0.toFixed(2)} L${(x0 + Math.cos(r) * 5.5 * grow).toFixed(2)} ${(y0 + Math.sin(r) * 5.5 * grow).toFixed(2)}`} />
      })}
    </g>
  )
}

/* ───── 子ども ───── */
const SIT = posture('sitChair', 'front')

function kidAt(t: number) {
  const base: Placement = { x: KID_X, y: KID_Y, facing: 'front', height: KID_HEIGHT, pose: SIT }
  const write = span(t, WRITE_FROM, WRITE_TO)
  const row = write < 0.5 ? 0 : 1
  const rowFrac = write < 0.5 ? write * 2 : (write - 0.5) * 2
  const wobble = wave(t, 0.3) * 0.4
  const pen: Pt = [PAPER_X0 + 1 + (PAPER_X1 - PAPER_X0 - 2) * rowFrac + wobble, ROW_Y[row] - 0.4]
  const writing = t >= WRITE_FROM - 0.2 && t < MARU - 0.1
  const sitLeft = SIT.leftArm ?? { swing: 4, bend: 8 }
  const sitRight = SIT.rightArm ?? { swing: 4, bend: 8 }
  const reach = mix(t, WRITE_FROM - 0.4, WRITE_FROM - 0.1, 0, 1, easeInOut)
  const writeArm: Limb = { to: [pen[0] - 0.6, pen[1] - 3.4], depth: 7 }
  const hold = holdPose(base, 'overhead', 15)
  const raise = span(t, MARU - 0.1, MARU + 0.45, easeInOut)
  const rightArm = mixLimb(mixLimb(sitRight, writeArm, reach), hold.pose.rightArm ?? sitRight, raise)
  const leftArm = mixLimb(sitLeft, hold.pose.leftArm ?? sitLeft, raise)
  const face = t >= MARU ? ('joy' as const) : t >= NOTICE + 0.4 ? ('normal' as const) : t >= NOTICE ? ('surprised' as const) : t >= SAY + 0.3 ? ('worried' as const) : ('normal' as const)
  const down = t >= NOTICE + 0.4 && t < MARU - 0.1
  return {
    ...base,
    look: LOOKS.boy,
    face,
    gaze: t < POINT ? 0 : 0,
    gazeY: down ? 1 : t >= SAY && t < NOTICE ? -0.4 : 0,
    lift: Math.sin(span(t, MARU + 0.1, MARU + 0.6) * Math.PI) * 1.6,
    pose: { ...SIT, leftArm, rightArm, head: down ? 6 : 0 },
    pen,
    writing,
    raise,
    hold,
    write,
  }
}

/** 紙(つくえの 上)に かいた しき。ぎょうごとに ひだりから ぬられる */
function PaperOnDesk({ write }: { readonly write: number }) {
  const w = PAPER_X1 - PAPER_X0
  const rows = [Math.min(1, write * 2), Math.max(0, Math.min(1, write * 2 - 1))]
  return (
    <g data-part="paper">
      <path d={`M${PAPER_X0 + 0.8} ${DESK_BACK + 0.4} H${PAPER_X1 - 0.8} L${PAPER_X1} ${DESK_BACK + 2.9} H${PAPER_X0} Z`} fill="#ffffff" />
      {rows.map((p, i) => (
        <path key={i} d={`M${PAPER_X0 + 1.2} ${ROW_Y[i]} h${((w - 2.4) * p).toFixed(2)}`} stroke="#6a6a7a" strokeWidth="0.55" strokeLinecap="round" />
      ))}
    </g>
  )
}

/** かかげた 紙。大きな 赤い まる(はなまる)が ついている */
function RaisedPaper({ at, pop }: { readonly at: Pt; readonly pop: number }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`} data-part="paper-raised">
      <rect x="-7.5" y="-5.5" width="15" height="11" rx="0.8" fill="#ffffff" />
      <path d="M-5.5 -3 h6 M-5.5 -0.6 h8 M-5.5 1.8 h5" stroke="#8a8a9a" strokeWidth="0.55" strokeLinecap="round" fill="none" />
      <circle cx="3.2" cy="0.4" r={Math.max(0, 3.4 * pop)} fill="none" stroke={MARU_RED} strokeWidth="1.1" />
    </g>
  )
}

/** しゅんかん の ひかり(まる が つく しゅんかん) */
function Flash({ at, show }: { readonly at: Pt; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
      {[-150, -90, -30].map((a) => {
        const r = (a * Math.PI) / 180
        return <path key={a} d={`M${(at[0] + Math.cos(r) * 11).toFixed(2)} ${(at[1] + Math.sin(r) * 9).toFixed(2)} L${(at[0] + Math.cos(r) * 15).toFixed(2)} ${(at[1] + Math.sin(r) * 13).toFixed(2)}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const teacher = teacherAt(t)
  const { stickAngle, ...teacherProps } = teacher
  const teacherHead = personRig(teacherProps).world.head
  const kid = kidAt(t)
  const { pen, writing, raise, hold, write, ...kidProps } = kid
  const kidHead = personRig(kidProps).world.head
  const maru = span(t, MARU + 0.3, MARU + 0.7, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const roomPop = span(t, 0, 0.5, easeOut)
  const kidPop = span(t, 0.35, 0.8, backOut)
  const held = (
    <>
      <Desk x={KID_X} y={KID_Y + 4} width={26} height={DESK + 4} top={3} />
      {raise < 0.5 && <PaperOnDesk write={write} />}
      {raise >= 0.5 && <RaisedPaper at={hold.at} pop={maru} />}
    </>
  )
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={roomPop}>
          <Room floor={78} window={null} />
          <Blackboard x={BOARD.x} y={BOARD.y} width={BOARD.width} height={BOARD.height} />
        </Layer>
        <BoardProblem t={t} />
        <Layer scale={kidPop} opacity={span(t, 0.35, 0.5)} origin={[KID_X, KID_Y]}>
          <Chair {...kidProps} />
          <Person {...kidProps} tools={writing ? { right: { kind: 'pencil', tip: pen } } : undefined} held={held} />
        </Layer>
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.15)}>
          <Person {...teacherProps} tools={{ left: { kind: 'stick', angle: stickAngle, length: 24 } }} />
        </Layer>
        <Voice t={t} x={teacherHead[0] + 8} y={teacherHead[1] + 2} />
        <Sweat t={t} x={kidHead[0] + 6} y={kidHead[1] - 5} show={during(t, SAY + 0.4, NOTICE, 0.2)} />
        <Question x={kidHead[0] - 9} y={kidHead[1] - 10} show={during(t, SAY + 0.5, NOTICE, 0.2)} t={t} size={7} />
        <Notice x={kidHead[0]} y={kidHead[1]} r={5} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} />
        <Flash at={hold.at} show={during(t, MARU + 0.3, MARU + 0.9, 0.2)} />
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
    { at: 0, label: 'きょうしつ。子どもが つくえに ついている', sound: 'pop' },
    { at: ENTER, label: 'せんせいが あるいてくる' },
    { at: SAY, label: '「はじめ!」 テストが はじまる', sound: 'pop' },
    { at: POINT, label: 'こくばんの もんだいを さす' },
    { at: NOTICE, label: 'はっ! しきを かいて ためす', sound: 'pop' },
    { at: MARU, label: 'まる が ついて 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '試 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
