/*
 * 挙(あげる): せんせいの しつもんに、みんなが いっせいに 手を あげる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … 手を あげた 3人の うで と 手(左の子・まんなかの子・右の子)
 *   4画目(一)  … 3人の まえに ならんだ つくえの よこ線(うで の 上に そろう 高さ)
 *   5・6画目    … 左右に のびた うで と かた
 *   7・8・9画目 … 手の 3本の よこ線(つくえ・むね・ひざの たかさ で ならぶ)
 *   10画目(はね) … まんなかの子の どう と あし
 *
 * ながれ
 *   きょうしつ。せんせいが あるいてきて「わかる ひと?」と 聞く(?の しるし)
 *   → 子どもたちは 首を かしげる。まんなかの子が「はっ」と 気づいて、手を あげる
 *   → つられて 左の子、右の子も 手を あげる(はい、はい!)
 *   → せんせいが にっこり うなずく
 *   → ほね が ひかって、絵が うすくなり、字「挙」が のこる
 *
 * 人は Person。あるきは walk、こしかけは posture('sitChair')、いす は Chair、つくえ は Desk。
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Chair, Desk, deskHeight, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, posture, Question, Room, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '挙'

/** くぎり の時間(秒) */
const ARRIVE = 0.8
const ASK = 2.2
const NOTICE = 3.6
/** 手を あげはじめる じかん(まんなか → 左 → 右) */
const RAISE_MID = 4.0
const RAISE_LEFT = 4.5
const RAISE_RIGHT = 4.8
const RAISE_TIME = 0.55
const NOD = 6.0
const INK = 7.0
const DONE = 10.6
const DURATION = 11.6

const FLOOR = 97
const KID_HEIGHT = 42
const TEACHER_HEIGHT = 58
/** せんせいの 立つ x */
const TEACHER_X = 12
/** 子の こし の x(左・まんなか・右) */
const KIDS = [
  { x: 41, raiseAt: RAISE_LEFT, look: LOOKS.girl, face: 'worried' },
  { x: 64, raiseAt: RAISE_MID, look: LOOKS.boy, face: 'normal' },
  { x: 87, raiseAt: RAISE_RIGHT, look: LOOKS.girl, face: 'normal' },
] as const

type Kid = (typeof KIDS)[number]

/** 子が すわる ときの 基本の props(いす と 人で 同じものを わたす) */
function seatOf(kid: Kid): PersonProps {
  return { x: kid.x, y: FLOOR, build: 'child', height: KID_HEIGHT, facing: 'front', pose: posture('sitChair', 'front') }
}

/** 手を あげる 進み具合(0 = 机の上、1 = まっすぐ 上) */
const raised = (t: number, kid: Kid): number => span(t, kid.raiseAt, kid.raiseAt + RAISE_TIME, backOut)

/** 子 1人の すがた。手を あげると 顔が ぱっと 明るくなる */
function Kid({ t, kid }: { readonly t: number; readonly kid: Kid }) {
  const seat = seatOf(kid)
  const up = raised(t, kid)
  const base = seat.pose ?? {}
  // まず かた の 外へ 手 を あげ、ぴん と のばす。手首の 高さは 頭の ずっと 上
  const rest = { swing: 8, bend: 14 }
  const hand = { swing: 152 + (up >= 1 ? wave(t, 0.5, kid.x) * 5 : 0), bend: 2 }
  const think = wave(t, 2.2, kid.x) * 4
  const hesitating = t < kid.raiseAt
  const face = up > 0.3 ? 'joy' : t < ASK ? 'normal' : kid.face
  const pose = { ...base, rightArm: mixLimb(rest, hand, Math.min(1, up)), head: hesitating && t > ASK ? think : -3 * up }
  const props = { ...seat, pose, face, gaze: -0.8 * (1 - up), gazeY: 0 } as const
  return (
    <>
      <Chair {...seat} />
      <Person {...props} look={kid.look} />
    </>
  )
}

/** せんせい: あるいて きて 立ち止まり、しつもんを して、さいごに うなずく */
function teacherProps(t: number): PersonProps & { readonly face: 'normal' | 'smile' | 'joy' } {
  const w = walk(t, { from: -26, to: TEACHER_X, start: ARRIVE, end: ASK, build: 'adult', height: TEACHER_HEIGHT })
  const asking = span(t, ASK, ASK + 0.4, easeOut) * (1 - span(t, NOTICE + 0.4, NOTICE + 0.9))
  // 「わかる ひと?」と 手の ひら を 子どもの ほうへ ひらく
  const open = { swing: 62, bend: 24 }
  const nod = Math.sin(span(t, NOD, NOD + 0.8) * Math.PI * 2) * 4
  const arm = mixLimb(w.pose.leftArm ?? { swing: 0, bend: 0 }, open, asking)
  const pose = t < ASK ? w.pose : { ...w.pose, leftArm: arm, head: nod + 2 }
  const face = t >= NOD ? 'smile' : 'normal'
  return { ...w, y: FLOOR, pose, face }
}

/** あたまの 上に 出る しるしの 場所 */
function headOf(props: PersonProps): readonly [number, number] {
  return personRig(props).world.head
}

function Classroom({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, easeOut)
  return (
    <Layer opacity={grow}>
      <Room floor={66} />
    </Layer>
  )
}

/** 子の まえの つくえ(うで と 体の まえ) */
function Desks({ t }: SceneProps) {
  const h = deskHeight('child', KID_HEIGHT)
  return (
    <Layer opacity={span(t, 0.1, 0.7)}>
      {KIDS.map((kid) => (
        <Desk key={kid.x} x={kid.x} y={FLOOR + 1} width={17} height={h} top={3} />
      ))}
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const teacher = teacherProps(t)
  const th = headOf(teacher)
  const mid = KIDS[1]
  const midHead = headOf({ ...seatOf(mid), pose: {} })
  const allUp = Math.min(...KIDS.map((k) => raised(t, k)))
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture * span(t, 0, 0.5)}>
        <Classroom t={t} />
        <Layer opacity={span(t, ARRIVE - 0.1, ARRIVE + 0.2)}>
          <Person {...teacher} look={LOOKS.woman} />
        </Layer>
        <Question x={th[0] + 6} y={th[1] - 13} show={during(t, ASK + 0.2, NOTICE + 0.6, 0.3)} t={t} />
        {KIDS.map((kid) => (
          <Kid key={kid.x} t={t} kid={kid} />
        ))}
        <Desks t={t} />
        <Sweat t={t} x={KIDS[0].x - 8} y={FLOOR - KID_HEIGHT + 4} show={during(t, ASK + 0.6, NOTICE + 0.3, 0.2) * (1 - raised(t, KIDS[0]))} />
        <Notice x={midHead[0]} y={midHead[1] - 10} r={3} show={during(t, NOTICE, RAISE_MID + 0.3, 0.15)} />
        <Layer opacity={allUp}>
          <Pop t={t} />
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

/** みんなの 手が そろった しゅんかんの ぴかっと した しるし(手の まわりの 小さな ひかり) */
function Pop({ t }: SceneProps) {
  const k = mix(t, RAISE_RIGHT + RAISE_TIME, NOD, 0, 1)
  const a = 1 - k
  if (a <= 0) return null
  return (
    <g opacity={a} stroke={PALETTE.sun} strokeWidth="1" strokeLinecap="round">
      {KIDS.map((kid) => (
        <g key={kid.x} transform={`translate(${kid.x - 8} ${FLOOR - KID_HEIGHT - 3})`}>
          <path d="M-5 -2 l-2.6 -1.4 M5 -2 l2.6 -1.4 M0 -5 v-3" />
        </g>
      ))}
    </g>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'きょうしつ', sound: 'pop' },
    { at: ARRIVE, label: 'せんせいが あるいてくる' },
    { at: ASK, label: '「わかる ひと?」と しつもん' },
    { at: NOTICE, label: 'まんなかの子が はっと 気づく', sound: 'pop' },
    { at: RAISE_MID, label: 'はい! と 手を あげる。みんなも つづく' },
    { at: NOD, label: 'せんせいが にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '挙 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

