/*
 * 健(すこやか): せすじを ぴんと たてて、げんきに あるく おじいさん。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻)  … おじいさん(ひと)。あたまから あしまで ぴんと のびた せすじ(2画目)
 *   3画目        … ほこらしげに はためく 赤い はた(さいごに たれる)
 *   4〜7画目      … 高い まっすぐな はしら の よこぎ(4本)
 *   8画目(丨)    … その まっすぐ たった はしら(建てた もの)
 *   9〜11画目    … (絵の 点は とくに 作らない。字の 点・はらいは <Ink> が書く)
 *
 * ながれ
 *   こしの まがった おじいさんが、つえを ついて とぼとぼ あるいてくる(つかれた かお)
 *   → はしらの そばで、男の子が むねを はって ぴんと 立っている
 *   → 「はっ」と 気づいて、おじいさんも せすじを ぴーんと のばす(にっこり)
 *   → つえを かるく ふって、元気に ずんずん あるいていく
 *   → ほね が ひかって、絵が うすくなり、字「健」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, Sweat, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '健'

/** くぎり の時間(秒) */
const COME = 0.3
const STOP = 2.9
/** 「はっ」と 気づく */
const NOTICE = 3.1
/** せすじを のばす */
const STRAIGHTEN = 3.5
const STRAIGHT_DONE = 4.5
/** げんきに あるきだす */
const STRIDE = 4.7
const STRIDE_END = 7.2
const INK = 7.6
const DONE = 10.7
const DURATION = 11.5

const GROUND = 96
/** おじいさんの 立つ x: 2画目の 上に さいごに のる */
const ELDER_END = 24
const ELDER_STOP = 90
const ELDER_START = 124
const ELDER_HEIGHT = 54
/** はしら と 男の子 */
const POLE_X = 71
const BOY_X = 55
const BOY_FEET = 92

const FLAG_RED = '#e4574b'
const FLAG_RED_DARK = '#c2433a'
const INSULATOR = '#f2efe6'

/** まっすぐ たった はしら(8画目)と、4本の よこぎ(4〜7画目)、てっぺんの はた(3画目) */
function Pole({ t }: SceneProps) {
  const flutter = wave(t, 1.1) * 1.2
  return (
    <>
      <ellipse cx={POLE_X} cy="96.4" rx="9" ry="2.6" fill="#000000" opacity="0.1" />
      {/* ねもとは 地面まで とどかせる(8画目は 83.9 まで) */}
      <path d={`M${POLE_X - 3.4} 83 L${POLE_X + 3.4} 83 L${POLE_X + 4.2} 95.6 L${POLE_X - 4.2} 95.6 Z`} fill={PALETTE.bark} />
      {[4, 5, 6, 7].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.barkDark} width={3.4} />
      ))}
      <Bone char={CHAR} n={8} color={PALETTE.bark} width={5.6} />
      {/* よこぎの はしの しろい がいし */}
      {[
        [52.6, 38.2],
        [97, 35.8],
        [53.6, 72.3],
        [92.4, 69.8],
      ].map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y - 2.4} r="1.7" fill={INSULATOR} />
      ))}
      {/* 3画目: はた。さおの 先から ひらひら ゆれる */}
      <Layer rotate={flutter} origin={[56, 27]}>
        <Bone char={CHAR} n={3} color={FLAG_RED} width={5} />
        <Bone char={CHAR} n={3} color={FLAG_RED_DARK} width={1.8} from={0.1} to={0.6} />
      </Layer>
    </>
  )
}

/** はしらの そばで、むねを はって ぴんと 立つ 男の子(おじいさんの おてほん) */
function Boy({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.7, backOut)
  // おじいさんが 気づく あたりで、ぐっと せのびを して じまんする
  const proud = span(t, NOTICE - 0.3, NOTICE + 0.3, easeOut)
  const bounce = Math.abs(wave(t, 0.9)) * 0.8 * proud
  const face: Expression = t < NOTICE - 0.3 ? 'smile' : 'joy'
  return (
    <Layer scale={pop} origin={[BOY_X, BOY_FEET]}>
      <Person x={BOY_X} y={BOY_FEET} facing="front" build="child" height={44} look={LOOKS.boy} face={face} gaze={0.9} gazeY={0} lift={bounce} pose={{ rightArm: { swing: 6 + 10 * proud, bend: 4 }, leftArm: { swing: 6 + 10 * proud, bend: 4 }, head: -3 * proud }} />
    </Layer>
  )
}

type ElderPlace = Placement & { readonly face: Expression }

/** おじいさんの 場所と かっこう。こしを まげて とぼとぼ → せすじを のばして ずんずん */
function elderAt(t: number): ElderPlace {
  const slow = walk(t, { from: ELDER_START, to: ELDER_STOP, start: COME, end: STOP, build: 'elder', height: ELDER_HEIGHT, armSwing: 8, step: 14 })
  const brisk = walk(t, { from: ELDER_STOP, to: ELDER_END, start: STRIDE, end: STRIDE_END, build: 'elder', height: ELDER_HEIGHT, armSwing: 26, step: ELDER_HEIGHT * 0.42 })
  const gait = t < STRIDE ? slow : brisk
  // こしの まがり: 0 = ぴんと、1 = まがっている
  const bent = 1 - span(t, STRAIGHTEN, STRAIGHT_DONE, easeInOut)
  const breath = t >= STOP && t < STRAIGHTEN ? wave(t, 1.6) * 1.2 : 0
  // つえを ついた うで は、まえへ かるく のばす(まがって いる あいだは 体重を あずける)
  const caneArm = mixLimb({ swing: 30, bend: 22 }, { swing: 20 + wave(t, 0.5) * 14, bend: 26 }, 1 - bent)
  const pose: PersonPose = { ...gait.pose, torso: 22 * bent + breath, head: 14 * bent - 4 * (1 - bent), rightArm: caneArm }
  const face: Expression = t < NOTICE ? 'sad' : t < STRAIGHT_DONE - 0.3 ? 'strain' : 'smile'
  return { ...gait, y: GROUND, pose, face }
}

/** つえ。こしが まがっている あいだは 地面に つき、のびたら かるく ふる */
function caneOf(t: number, place: ElderPlace) {
  const hand = personRig(place).world.arms.right.end
  const bent = 1 - span(t, STRAIGHTEN, STRAIGHT_DONE, easeInOut)
  const swing = (1 - bent) * wave(t, 0.5) * 16
  const angle = 100 + swing
  // 地面に とどく 長さ(まがっている とき)と、すこし みじかく もつ(のびた とき)
  const reachDown = Math.max(GROUND - hand[1], 14) / Math.sin((100 * Math.PI) / 180)
  return { kind: 'stick' as const, angle, length: reachDown * 0.93 }
}

/** ひとやすみ の ように 空を とぶ 小鳥(にぎやかし) */
function Swallow({ t }: SceneProps) {
  const p = span(t, 1.0, 5.2)
  if (p <= 0 || p >= 1) return null
  const x = 118 - p * 130
  const y = 16 + Math.sin(p * 6) * 3
  return (
    <path d={`M${x - 3} ${y} Q${x - 1.5} ${y - 2.4 - wave(t, 0.4) * 1.2} ${x} ${y} Q${x + 1.5} ${y - 2.4 - wave(t, 0.4) * 1.2} ${x + 3} ${y}`} fill="none" stroke="#5b6b83" strokeWidth="0.9" strokeLinecap="round" />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const elder = elderAt(t)
  const rig = personRig(elder)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 13]} />
        <Pole t={t} />
        <Boy t={t} />
        <Swallow t={t} />
        <Person {...elder} look={LOOKS.elder} gaze={0} tools={{ right: caneOf(t, elder) }} />
        <Sweat t={t} x={head[0] + 7} y={head[1] - 6} show={during(t, COME + 0.4, STOP, 0.25)} dir={1} />
        <Sigh x={head[0] - 6} y={head[1] + 3} p={span(t, STOP - 0.2, NOTICE, easeOut)} show={during(t, STOP - 0.2, NOTICE, 0.15)} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, STRAIGHTEN + 0.4, 0.15)} />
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
    { at: 0, label: 'はしらの そばに 男の子が 立っている', sound: 'pop' },
    { at: COME, label: 'こしの まがった おじいさんが、つえで とぼとぼ あるいてくる' },
    { at: NOTICE, label: '「はっ」ぴんと 立つ 男の子を 見て 気づく', sound: 'pop' },
    { at: STRAIGHTEN, label: 'せすじを ぴーんと のばす' },
    { at: STRIDE, label: 'げんきに ずんずん あるく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '健 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
