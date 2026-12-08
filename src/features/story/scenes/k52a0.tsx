/*
 * 加(くわえる): つなひきで ちからを 出す。そこへ 口で 声も くわえる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(力) … つなを ひいて ふんばる 子ども(うしろへ そらした 体 と、つな を にぎる うで)
 *   3・4・5画目(口) … ともだちの 「がんばれ!」の 声(ふきだし の しかくい わく)
 *
 * ながれ
 *   つなひきの 広場。子どもが あるいてきて、地面の つなを もちあげる
 *   → ぐっと ひくが、つなの はた(しるし)は うごかない。あせが 出て、くたびれる
 *   → ともだちが 「がんばれ!」と 声を くわえる(ふきだし)
 *   → 子どもは 元気が 出て、ぐいっ ぐいっ と 3回 ひく。はた が 線を こえる
 *   → ほね が ひかって、絵が うすくなり、字「加」が のこる
 *
 * 人は Person。あるきは walk、しゃがむのは posture('squat')。
 * つなの むこうがわ(あいてチーム)は 画面の 外。つな・はた・ふきだし は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, mixPose, Person, personRig, posture, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '加'

/** くぎり の時間(秒) */
const WALK_FROM = 0.6
const ARRIVE = 1.7
/** つなを ひろって、もちあげる */
const PICK = 2.2
const RISE = 2.9
/** くたびれる → 声が かかる → ぐいっと ひく */
const TIRED = 3.7
const SHOUT = 4.2
const HEAVE = 4.7
const INK = 6.1
const DONE = 8.9
const DURATION = 9.8

const GROUND = 96
const KID_HEIGHT = 44
const KID_X = 34
/** ひく たびに、うしろへ ぴょんと とぶ 大きさ と 時刻 */
const HOP_STEP = 3
const HOPS: readonly number[] = [HEAVE + 0.1, HEAVE + 0.5, HEAVE + 0.9]
const HOP_TIME = 0.32

/** つな: 左の 画面の 外 から 子どもの 手 まで */
const ROPE_LEFT = -4
const ROPE_LEFT_Y = 66
const ROPE_REST_Y = 94
const ROPE_REST_END: Pt = [28, 93.5]
/** 子どもの こしから つなを にぎる 手まで(左へ) */
const GRIP_DX = -10
const GRIP_Y = 67.5
/** はた の しるし と、地面の 白い 線 */
const CHALK_X = 17
const FLAG_START = 6
const FLAG_TIRED = 4
const FLAG_GOAL = 32

/** ともだち(右はし) */
const FRIEND_X = 98
const WHITE = '#ffffff'
const ROPE = '#b88a4e'
const ROPE_LIGHT = '#d9b678'
const FLAG_RED = '#e5463b'
const VOICE = '#f2a93b'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった 値 を通り、あいだを なめらかに つなぐ */
function keyed(t: number, keys: readonly (readonly [number, number])[]): number {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t1, b] = keys[i]
    if (t <= t1) return lerp(keys[i - 1][1], b, span(t, keys[i - 1][0], t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** 子どもの こし の x。ひくたびに 3回 うしろへ とぶ */
function kidX(t: number): number {
  return KID_X + HOP_STEP * HOPS.reduce((sum, s) => sum + span(t, s, s + HOP_TIME, easeInOut), 0)
}

/** とんでいる間の 高さ(おわりの よろこびの ちいさな はねも) */
function kidLift(t: number): number {
  const hop = HOPS.reduce((sum, s) => sum + Math.sin(span(t, s, s + HOP_TIME) * Math.PI) * 1.8, 0)
  const joy = Math.abs(Math.sin(span(t, HEAVE + 1.5, HEAVE + 2.3) * Math.PI * 2)) * 1.2
  return hop + joy
}

/** つなの 手がわ の はし。ひろうまでは 地面、もちあげて 手の 高さへ */
function ropeEnd(t: number): Pt {
  const up = span(t, PICK, RISE, easeInOut)
  const grip: Pt = [kidX(t) + GRIP_DX, GRIP_Y]
  return [lerp(ROPE_REST_END[0], grip[0], up), lerp(ROPE_REST_END[1], grip[1], up)]
}

/** つなの 高さ(x の ところ)。ぴんと はる ほど 手の高さ の まっすぐに なる */
function ropeY(t: number, x: number): number {
  const end = ropeEnd(t)
  const taut = span(t, PICK + 0.2, RISE + 0.1, easeOut)
  const u = (x - ROPE_LEFT) / (end[0] - ROPE_LEFT)
  const lifted = lerp(ROPE_LEFT_Y, end[1], u)
  const resting = lerp(ROPE_REST_Y, end[1], u)
  // ふんばっている間は つなが ぷるぷる ふるえる
  const strain = during(t, RISE, TIRED, 0.2) + span(t, HEAVE, HEAVE + 1.2) * (1 - span(t, HEAVE + 1.2, HEAVE + 1.5))
  const tremble = Math.sin(u * Math.PI) * wave(t, 0.16) * 0.5 * Math.min(1, strain)
  return lerp(resting, lifted, taut) + tremble
}

/** はた の x。ひっぱられ ない うちは うごかず、くたびれると すこし ひかれ、さいごに 線を こえる */
function flagX(t: number): number {
  const slip = span(t, TIRED - 0.2, TIRED + 0.5, easeInOut)
  const pulled = span(t, HEAVE + 0.05, HEAVE + 1.25, easeInOut)
  return lerp(lerp(FLAG_START, FLAG_TIRED, slip), FLAG_GOAL + (kidX(t) - KID_X) * 0.15, pulled)
}

function Rope({ t }: SceneProps) {
  const end = ropeEnd(t)
  const grow = span(t, 0.1, 0.5, easeOut)
  if (grow <= 0) return null
  const points = Array.from({ length: 16 }, (_, i) => {
    const x = lerp(ROPE_LEFT, end[0] + 1.5, i / 15)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${ropeY(t, Math.min(x, end[0])).toFixed(2)}`
  }).join(' ')
  const fx = flagX(t)
  const fy = ropeY(t, fx)
  const sway = wave(t, 0.5) * 0.6
  return (
    <g opacity={grow}>
      <path d={points} fill="none" stroke={ROPE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={points} fill="none" stroke={ROPE_LIGHT} strokeWidth="1.1" strokeLinecap="round" strokeDasharray="1.2 1.6" />
      {/* しるし の 赤い はた: つなから ぶらさがる */}
      <path d={`M${fx - 1.7} ${fy} L${fx + 1.7} ${fy} L${fx + 1.7 + sway} ${fy + 6} L${fx} ${fy + 4.8} L${fx - 1.7 + sway} ${fy + 6} Z`} fill={FLAG_RED} />
    </g>
  )
}

/** 地面の 白い 線(この線を はたが こえると かち) */
function Chalk({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.7, easeOut)
  return <path d={`M${CHALK_X + 1} 92 L${CHALK_X - 1} ${92 + 13 * grow}`} stroke={WHITE} strokeWidth="2.2" strokeLinecap="round" opacity="0.95" />
}

/** 子どもの かお と 体の かたむき */
function kidMood(t: number): { readonly face: NonNullable<PersonProps['face']>; readonly lean: number } {
  const lean = keyed(t, [[RISE, 0], [RISE + 0.35, -18], [TIRED - 0.2, -18], [TIRED + 0.4, -8], [SHOUT + 0.5, -8], [HEAVE, -26], [HEAVE + 1.2, -24], [HEAVE + 1.6, -10]])
  const face: NonNullable<PersonProps['face']> =
    t >= HEAVE + 1.2 ? 'joy' : t >= HEAVE ? 'strain' : t >= SHOUT + 0.2 ? 'surprised' : t >= TIRED ? 'worried' : t >= RISE + 0.3 ? 'strain' : 'normal'
  return { face, lean }
}

/** 子ども(主役)。あるいてきて、つなを ひろい、ひく */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 82, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const x = kidX(t)
  const { face, lean } = kidMood(t)
  const squat = span(t, ARRIVE, ARRIVE + 0.4, easeInOut) * (1 - span(t, PICK, RISE, easeInOut))
  const stance = mixPose(posture('stand', 'left'), posture('squat', 'left'), squat)
  const end = ropeEnd(t)
  const near: Limb = { to: end }
  const far: Limb = { to: [end[0] + 2.5, end[1] + 0.6] }
  const hang: Limb = { swing: 3, bend: 8 }
  const reach = span(t, ARRIVE + 0.1, ARRIVE + 0.45, easeInOut)
  const pose = t < ARRIVE ? walking.pose : { ...stance, rightArm: mixLimb(hang, near, reach), leftArm: mixLimb(hang, far, reach), head: t >= TIRED && t < SHOUT ? 10 : 0 }
  return {
    ...walking,
    x: t < ARRIVE ? walking.x : x,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lean: t < ARRIVE ? 0 : lean,
    lift: kidLift(t),
    pose,
    gaze: 0,
    gazeY: t >= TIRED && t < SHOUT ? 1 : 0,
  }
}

/** ともだち(正面)。はじめは 見ている。声を くわえるとき うでを つきあげる */
function friendAt(t: number): PersonProps {
  const shout = span(t, SHOUT - 0.15, SHOUT + 0.2, easeOut)
  const cheer = shout > 0 ? shout * (0.8 + 0.2 * Math.abs(wave(t, 0.45))) : 0
  const fist: Limb = { swing: 172, bend: 6 }
  const down: Limb = { swing: 4, bend: 8 }
  return {
    x: FRIEND_X,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'front',
    look: LOOKS.girl,
    face: t >= SHOUT && t < HEAVE + 1.4 ? 'joy' : 'smile',
    gaze: -0.9,
    lift: t >= SHOUT ? Math.abs(wave(t, 0.45)) * 1.1 * during(t, SHOUT, HEAVE + 1.4, 0.2) : 0,
    opacity: span(t, 0.5, 0.8),
    pose: { rightArm: mixLimb(down, fist, cheer), leftArm: down, head: 0 },
  }
}

/** 声の ふきだし: しかくい わく が 口(3〜5画目)。ともだちの 口から ぽんと 出る */
function Shout({ t, mouth }: { readonly t: number; readonly mouth: Pt }) {
  const pop = span(t, SHOUT, SHOUT + 0.35, backOut)
  if (pop <= 0) return null
  const bar = (y: number, w: number, k: number) => <rect x="68" y={y} width={w * Math.min(1, Math.max(0, span(t, SHOUT + 0.2 + k, SHOUT + 0.5 + k)))} height="3.6" rx="1.8" fill={VOICE} />
  return (
    <Layer scale={Math.max(0, pop)} origin={[mouth[0] - 2, mouth[1]]}>
      <rect x="63" y="43.5" width="29" height="38" rx="6" fill="#000000" opacity="0.1" />
      <rect x="62" y="42" width="29" height="38" rx="6" fill={WHITE} />
      <path d={`M89 52 L89 61 L${mouth[0] - 1.5} ${mouth[1]} Z`} fill={WHITE} />
      {bar(51, 18, 0)}
      {bar(58, 13, 0.12)}
      {bar(65, 18, 0.24)}
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidAt(t)
  const friend = friendAt(t)
  const kidHead = personRig(kid).world.head
  const mouth: Pt = [personRig(friend).world.head[0] - 5.5, personRig(friend).world.head[1] + 2]
  const x = kidX(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Chalk t={t} />
        <Rope t={t} />
        <Person {...friend} />
        <Person {...kid} />
        <Shout t={t} mouth={mouth} />
        <Sweat t={t} x={kidHead[0] + 5} y={kidHead[1] - 6} show={during(t, RISE + 0.3, TIRED + 0.2, 0.2)} dir={1} />
        {HOPS.map((s) => (
          <Dust key={s} x={x + 3} y={GROUND} p={span(t, s + 0.2, s + 0.7)} />
        ))}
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
    { at: 0, label: 'つなひきの 広場', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが あるいてきて、つなを ひろう' },
    { at: RISE, label: 'ぐっと ひくけれど、はたは うごかない', sound: 'pop' },
    { at: SHOUT, label: 'ともだちが「がんばれ!」と 声を くわえる', sound: 'pop' },
    { at: HEAVE, label: 'ぐいっ ぐいっ と ひく。はたが 線を こえる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '加 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
