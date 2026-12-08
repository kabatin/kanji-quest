/*
 * 視(しりょくけんさ): せんせいが ぼうで しめした 輪の あいた ほうを、子どもが じっと 見て こたえる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(礻)   … 左がわ。ぼうを もって 立つ せんせい(3画目 が せんせい の どう と あし、
 *                      2画目 が ななめに のばした うで と ぼう)
 *   5・6画目        … しりょくけんさ の 表の わく(左と 上・右)
 *   7・8・9画目     … 表の 3だん の 輪の ならび(うえ が 大きく、したへ いくほど 小さい)
 *   10・11画目      … 表の あしもと。見る子どもの 足に あたる(だいたい 同じ 場所)
 *
 * ながれ
 *   表が 立ち、せんせいが あるいてくる → 子どもが とおくの 線の ところへ きて 立つ
 *   → せんせいが ぼうで 一ばん 上の 輪を さす(輪が ひかる)
 *   → 子どもは「?」。目を ほそめて 身を のりだし、じっと 見る(目から 線が のびる)
 *   → あいた ほうが わかって「はっ」。うで を のばして こたえる → せんせいも にっこり
 *   → ほね が ひかって、絵が うすくなり、字「視」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Question, Room, walk, type PersonPose } from '../sceneFigures'

const CHAR = '視'

/** くぎり の時間(秒) */
const TEACHER_IN = 0.4
const KID_IN = 1.1
const POINT = 2.7
const LOOK = 3.3
const AHA = 5.3
const ANSWER = 5.7
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const TEACHER_X = 30
const TEACHER_HEIGHT = 58
const KID_X = 93
const KID_HEIGHT = 44

/** 表(ひょう) の わく(5・6画目 の 内がわ) */
const CHART = { x: 53, y: 16, w: 30, h: 47 } as const
/** 一ばん 上の 輪 の まんなか と 大きさ。あいた ほう は ひだり */
const TOP_RING = { x: 68, y: 27, r: 6 } as const
/** ぼうの 先(輪の あいた ところ の すぐ そと)と、ぼうの 長さ */
const STICK_TIP: readonly [number, number] = [TOP_RING.x - TOP_RING.r - 1.5, TOP_RING.y + 1]
const STICK_LENGTH = 23

type Pt = readonly [number, number]

/** 輪(ランドルト環)。gap は あいた ほうの かくど(0 = 右、180 = ひだり、90 = した) */
function Ring({ x, y, r, gap, width }: { readonly x: number; readonly y: number; readonly r: number; readonly gap: number; readonly width: number }) {
  const half = 24
  const a0 = ((gap + half) * Math.PI) / 180
  const a1 = ((gap - half + 360) * Math.PI) / 180
  const p = (a: number) => `${(x + r * Math.cos(a)).toFixed(2)} ${(y + r * Math.sin(a)).toFixed(2)}`
  return <path d={`M${p(a0)} A${r} ${r} 0 1 1 ${p(a1)}`} fill="none" stroke="#2b2b2b" strokeWidth={width} strokeLinecap="butt" />
}

/** しりょくけんさ の 表。わく が 5・6画目、3だん の 輪 が 7・8・9画目 */
function Chart({ t }: SceneProps) {
  const pop = span(t, 0, 0.6, backOut)
  const glow = during(t, POINT + 0.4, AHA + 0.6, 0.25)
  const pulse = 0.6 + 0.4 * Math.abs(wave(t, 0.9))
  return (
    <Layer scale={pop} origin={[68, 63]}>
      {/* あし(2本の たて足) */}
      <path d="M58 62 L56 96 M78 62 L80 96" stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M52 96.5 h8 M76 96.5 h8" stroke={PALETTE.barkDark} strokeWidth="1.6" strokeLinecap="round" />
      <rect x={CHART.x} y={CHART.y} width={CHART.w} height={CHART.h} rx="2" fill="#fffdf4" stroke={PALETTE.bark} strokeWidth="1.6" />
      {/* ひかり: 先生が さしている 輪 */}
      <circle cx={TOP_RING.x} cy={TOP_RING.y} r={TOP_RING.r + 3.4} fill="#ffe27a" opacity={glow * pulse * 0.55} />
      <Ring x={TOP_RING.x} y={TOP_RING.y} r={TOP_RING.r} gap={180} width={2.6} />
      {[62, 74].map((x, i) => (
        <Ring key={x} x={x + 0.5} y={41} r={3.6} gap={i === 0 ? 90 : 0} width={1.5} />
      ))}
      {[60.5, 68, 75.5].map((x, i) => (
        <Ring key={x} x={x} y={54} r={2.2} gap={[270, 180, 90][i]} width={0.95} />
      ))}
    </Layer>
  )
}

/** 立っている ところ の 目じるし(線) */
function StandLine({ t }: SceneProps) {
  return <path d={`M${KID_X - 9} 97.4 h18`} stroke="#fff6d8" strokeWidth="1.6" strokeLinecap="round" opacity={span(t, 0.2, 0.7)} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)

  /* せんせい: あるいてきて、ぼうで 輪を さす → こたえを 見て にっこり */
  const tWalk = walk(t, { from: -16, to: TEACHER_X, start: TEACHER_IN, end: KID_IN + 0.6, build: 'adult', height: TEACHER_HEIGHT, armSwing: 20 })
  const hang = { swing: 4, bend: 10 }
  const aim = span(t, POINT - 0.5, POINT, easeInOut) * (1 - span(t, ANSWER + 1.1, ANSWER + 1.7, easeInOut))
  const tBase = { ...tWalk, y: GROUND, build: 'adult' as const, height: TEACHER_HEIGHT }
  const idleRig = personRig({ ...tBase, pose: { leftArm: hang, rightArm: hang } })
  const shoulderHand = idleRig.world.arms.left.end
  // ぼうは 手から まっすぐ のびる。ねらう むき は 手 から 輪 へ
  const toward: Pt = [STICK_TIP[0] - shoulderHand[0], STICK_TIP[1] - shoulderHand[1]]
  const aimAngle = (Math.atan2(toward[1], toward[0]) * 180) / Math.PI
  const restAngle = 80
  const angle = restAngle + (aimAngle - restAngle) * aim
  const handGoal: Pt = [STICK_TIP[0] - Math.cos((aimAngle * Math.PI) / 180) * STICK_LENGTH, STICK_TIP[1] - Math.sin((aimAngle * Math.PI) / 180) * STICK_LENGTH]
  const walking = t < KID_IN + 0.6
  const teacherPose: PersonPose = walking
    ? tWalk.pose
    : { leftArm: aim > 0 ? mixLimb(hang, { to: handGoal }, aim) : hang, rightArm: hang, head: -4 * aim, torso: -2 * aim }
  const teacherFace = t < ANSWER ? 'normal' : 'smile'
  const stickLen = STICK_LENGTH
  const teacherTool = { left: { kind: 'stick' as const, angle, length: stickLen } }

  /* 子ども: とおくの 線 まで あるいてきて、目を ほそめて 見る */
  const kWalk = walk(t, { from: 130, to: KID_X, start: KID_IN, end: KID_IN + 1.3, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const arrived = t >= KID_IN + 1.3
  const peer = span(t, LOOK, LOOK + 0.8, easeInOut) * (1 - span(t, AHA, AHA + 0.4, easeOut))
  const answer = span(t, ANSWER, ANSWER + 0.5, easeOut) * (1 - span(t, ANSWER + 1.5, ANSWER + 2.0, easeInOut))
  const kHang = { swing: 3, bend: 8 }
  const kidPose: PersonPose = arrived
    ? { leftArm: kHang, rightArm: mixLimb(kHang, { swing: 100, bend: 8 }, answer), torso: 8 * peer - 2 * span(t, AHA, AHA + 0.4), head: 6 * peer }
    : kWalk.pose
  const kidFace = t < KID_IN + 1.3 ? 'normal' : t < LOOK + 0.9 ? (t < LOOK ? 'worried' : 'strain') : t < AHA ? 'strain' : 'joy'
  const kidProps = { ...kWalk, y: GROUND, look: LOOKS.girl, face: kidFace as 'normal', pose: kidPose }
  const kidRig = personRig({ ...kidProps })
  const head = kidRig.world.head
  const headR = kidRig.body.headR * kidRig.scale

  /* 目から 輪へ のびる 見る線 */
  const gaze = span(t, LOOK + 0.2, LOOK + 1.1) * (1 - span(t, AHA + 0.2, AHA + 0.6))
  const gx = head[0] - 3
  const gy = head[1] - 0.5
  const gaze1: Pt = [gx + (TOP_RING.x - TOP_RING.r - gx) * gaze, gy + (TOP_RING.y - gy) * gaze]

  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={74} />
        <StandLine t={t} />
        <Chart t={t} />
        <Person {...tBase} pose={teacherPose} face={teacherFace} look={{ ...LOOKS.man }} tools={teacherTool} />
        <Person {...kidProps} />
        <path d={`M${gx.toFixed(1)} ${gy.toFixed(1)} L${gaze1[0].toFixed(1)} ${gaze1[1].toFixed(1)}`} stroke="#ffd24a" strokeWidth="0.9" strokeDasharray="1.6 1.6" strokeLinecap="round" opacity={gaze * 0.9} />
        <Question x={head[0] + 1} y={head[1] - headR - 8} show={during(t, LOOK - 0.1, LOOK + 1.1, 0.2)} t={t} size={8} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, AHA, AHA + 0.5, 0.1)} dir={-1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'しりょくけんさ の 表', sound: 'pop' },
    { at: POINT, label: 'せんせいが ぼうで 輪を さす' },
    { at: LOOK, label: 'あいた ほうを じっと 見る' },
    { at: AHA, label: 'はっ! わかった', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '視 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
