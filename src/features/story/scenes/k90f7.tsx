/*
 * 郷(ふるさと): なつやすみ、ふるさとの 町に かえって、みんなで ごちそうを かこむ。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(卿の 左) … ごちそうを かこむ 左がわの 人(せなかから あたま、うでと あし)
 *   4〜8画目(卿の まんなか) … ごちそうの うつわ(わく と ちゅうしん の たて線)
 *   9・10画目(阝の 上) … 町の しるしの 赤い はた
 *   11画目(阝の たて線) … はたを たてた ポール(町の いりぐち)
 *
 * ながれ
 *   町の ポールと はたが たち、家が ならぶ
 *   → ランドセルの 子が あつい中を あるいて かえってくる(あせ・つかれた顔)
 *   → ポールの 下で おばあちゃんが 手を ふって まっている。子は ぱっと えがお
 *   → ざしきで ざぶとんに すわる。おかあさんが ごちそうを はこんできて、まんなかに おく
 *   → みんな にっこり、ゆげが たちのぼって「いただきます」
 *   → ほね が ひかって、絵が うすくなり、字「郷」が のこる
 *
 * 人は Person。あるきは walk、すわるのは posture('seiza')。おかあさんの はこぶ うで は holdPose('offer')。
 * ごちそう・ゆげ・町の はた・家 は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, holdPose, House, LOOKS, LowTable, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '郷'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.7
const SIT = 3.2
const SERVE = 3.7
const EAT = 5.0
const INK = 6.6
const DONE = 10.0
const DURATION = 10.8

const FLOOR = 96
const CHILD_X = 27
const ELDER_X = 85
const TABLE_X = 55
const TABLE_HEIGHT = 9
const TABLE_TOP = 3
/** つくえの 上の 面の まんなかの たかさ */
const DISH_Y = FLOOR - TABLE_HEIGHT - TABLE_TOP * 0.5
const MOTHER_Y = 94

const FLAG = '#e5463b'
const BRASS = '#d9a441'
const BOWL = '#f3efe6'
const BOWL_EDGE = '#c9c2b2'
const RICE = '#ffffff'

/** 町の しるし: ポール(11画目)と 赤い はた(9・10画目)。下から のびて、はたが ひらく */
function TownSign({ t }: SceneProps) {
  const pole = span(t, 0, 0.55, backOut)
  const flag = span(t, 0.35, 0.85, backOut)
  const flutter = wave(t, 1.6) * 1.2
  return (
    <>
      <ellipse cx="75.5" cy="96.2" rx={5 * pole} ry="1.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={pole} origin={[75.5, 95]}>
        <Bone char={CHAR} n={11} color={PALETTE.bark} width={2.4} />
        <circle cx="74.8" cy="23" r="1.8" fill={BRASS} />
      </Layer>
      <Layer scale={flag} origin={[75, 24]} rotate={flutter}>
        <Bone char={CHAR} n={9} color={FLAG} width={4.6} />
        <Bone char={CHAR} n={10} color={FLAG} width={4.6} />
      </Layer>
    </>
  )
}

/** ごちそうの うつわ: あしの ついた 大きな はちに ごはんが こんもり。両わきに 小ざら */
function Feast({ t }: SceneProps) {
  const pop = span(t, SERVE + 0.35, SERVE + 0.8, backOut)
  if (pop <= 0) return null
  const x = TABLE_X
  const y = DISH_Y
  return (
    <Layer scale={pop} origin={[x, y]}>
      {/* 小ざら(おさかな と おひたし) */}
      <ellipse cx={x - 8.6} cy={y} rx="3.8" ry="1.1" fill={BOWL} stroke={BOWL_EDGE} strokeWidth="0.3" />
      <path d={`M${x - 11} ${y - 0.6} Q${x - 8.6} ${y - 3.4} ${x - 6} ${y - 0.6} Z`} fill="#f0954a" />
      <ellipse cx={x + 8.6} cy={y} rx="3.8" ry="1.1" fill={BOWL} stroke={BOWL_EDGE} strokeWidth="0.3" />
      <circle cx={x + 7.6} cy={y - 1.4} r="1.5" fill="#55b86e" />
      <circle cx={x + 9.8} cy={y - 1.2} r="1.3" fill="#3f9c59" />
      {/* あしの ついた はち */}
      <rect x={x - 1} y={y - 3} width="2" height="3" fill={BOWL_EDGE} />
      <ellipse cx={x} cy={y} rx="3.8" ry="0.8" fill={BOWL_EDGE} />
      <path d={`M${x - 6} ${y - 7} Q${x - 5.6} ${y - 2.6} ${x} ${y - 2.6} Q${x + 5.6} ${y - 2.6} ${x + 6} ${y - 7} Z`} fill={BOWL} stroke={BOWL_EDGE} strokeWidth="0.3" />
      <path d={`M${x - 5.3} ${y - 7} Q${x} ${y - 13} ${x + 5.3} ${y - 7} Z`} fill={RICE} />
      <circle cx={x - 1.2} cy={y - 8.8} r="0.9" fill="#f6f1e4" />
    </Layer>
  )
}

/** ごちそうから たちのぼる ゆげ(いい におい) */
function Steam({ t }: SceneProps) {
  const show = span(t, SERVE + 0.7, SERVE + 1.2) * (1 - span(t, INK - 0.1, INK + 0.4))
  if (show <= 0) return null
  return (
    <g opacity={show * 0.75} fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round">
      {[-3, 0, 3].map((dx, i) => {
        const p = ((t * 0.55 + i * 0.33) % 1)
        const sway = Math.sin(p * 6 + i) * 1.6
        const y = DISH_Y - 11 - p * 14
        return <path key={dx} opacity={Math.sin(p * Math.PI)} d={`M${TABLE_X + dx + sway} ${y} q2.4 -2.2 0 -4.4 q-2.4 -2.2 0 -4.4`} />
      })}
    </g>
  )
}

/** 町の 家(とおく)。ポールの 右がわ */
function Town({ t }: SceneProps) {
  return (
    <>
      <House x={101} y={96} width={17} grow={span(t, 0.25, 0.7)} wall="#f6d9b0" roof="#c9684f" />
      <House x={7} y={96} width={14} grow={span(t, 0.4, 0.85)} wall="#e9e2c6" roof="#6f8fc9" />
    </>
  )
}

/** 町の ポールの てっぺんに 小鳥が ちょん。子が わらうと とんでいく */
function PerchBird({ t }: SceneProps) {
  const arrive = span(t, 0.9, 1.6, easeOut)
  const leave = span(t, EAT, EAT + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const flying = arrive < 1 || leave > 0
  const px = arrive < 1 ? 118 - arrive * 41 : 77 + leave * 50
  const py = arrive < 1 ? 6 + arrive * 14 - Math.sin(arrive * Math.PI) * 5 : 20 - leave * 18
  return <Bird x={px} y={py - (flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.7)} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} />
}

const STAND_RIGHT = posture('stand', 'right')
const SEIZA_RIGHT = posture('seiza', 'right')
const STAND_LEFT = posture('stand', 'left')
const SEIZA_LEFT = posture('seiza', 'left')

/** 手を あわせて「いただきます」 */
const PRAY = { swing: 38, bend: 100 }

/** 子ども: ランドセルで あるいてきて、えがおに なり、ざぶとんに すわる */
function childAt(t: number): PersonProps {
  const walking = walk(t, { from: -16, to: CHILD_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: 44, armSwing: 14 })
  const sit = span(t, SIT, SIT + 0.5, easeInOut)
  const body = mixPose(STAND_RIGHT, SEIZA_RIGHT, sit)
  const pray = span(t, EAT - 0.5, EAT - 0.1, easeInOut)
  const tired = t < WALK_TO - 0.4
  const face = t >= EAT - 0.4 ? 'joy' : tired ? 'sad' : 'smile'
  // とちゅう つかれて うつむき、ポールを 見つけて 顔が あがる
  const head = tired ? 8 : 0
  const pose = t < WALK_TO ? { ...walking.pose, torso: tired ? 6 : 0, head } : { ...body, rightArm: mixLimb(body.rightArm ?? { swing: 6, bend: -10 }, PRAY, pray), leftArm: mixLimb(body.leftArm ?? { swing: 6, bend: -10 }, PRAY, pray), head: 0 }
  return { ...walking, y: FLOOR, look: LOOKS.girl, pack: 'randoseru', face, gaze: 0, gazeY: 0, pose }
}

/** おばあちゃん: ポールの そばで 手を ふって まつ → ざぶとんに すわる */
function elderAt(t: number): PersonProps {
  const sit = span(t, SIT + 0.1, SIT + 0.6, easeInOut)
  const body = mixPose(STAND_LEFT, SEIZA_LEFT, sit)
  const wave1 = during(t, 1.7, SIT, 0.25)
  const hello = { swing: 150, bend: 22 + wave(t, 0.5) * 9 }
  const pray = span(t, EAT - 0.5, EAT - 0.1, easeInOut)
  const rest = body.rightArm ?? { swing: 6, bend: -10 }
  const nearArm = mixLimb(mixLimb(rest, hello, wave1), PRAY, pray)
  const farArm = mixLimb(body.leftArm ?? { swing: 6, bend: -10 }, PRAY, pray)
  return {
    x: ELDER_X,
    y: FLOOR,
    build: 'elder',
    height: 54,
    facing: 'left',
    look: LOOKS.grandma,
    face: t >= EAT - 0.4 ? 'joy' : 'smile',
    pose: { ...body, leftArm: farArm, rightArm: nearArm },
    opacity: span(t, 1.0, 1.3),
  }
}

/** おかあさん: つくえの むこうで ごちそうを さしだし、おく */
function motherAt(t: number): PersonProps {
  const place = { x: TABLE_X, y: MOTHER_Y, facing: 'front', build: 'adult', height: 52, pose: {} } as const
  const hold = holdPose(place, 'offer', 12)
  const give = span(t, SERVE - 0.3, SERVE + 0.1, easeInOut) * (1 - span(t, SERVE + 0.6, SERVE + 1.0, easeInOut))
  const down = { swing: 4, bend: 8 }
  const pose = { leftArm: mixLimb(down, hold.pose.leftArm ?? down, give), rightArm: mixLimb(down, hold.pose.rightArm ?? down, give), torso: 0 }
  return { ...place, look: LOOKS.woman, face: t >= EAT - 0.4 ? 'joy' : 'smile', gaze: 0, pose, opacity: span(t, SERVE - 0.6, SERVE - 0.3) }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const child = childAt(t)
  const childHead = personRig(child).world.head
  const elderHead = personRig(elderAt(t)).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 12]} clouds={[[40, 14, 0.7]]} tufts={[18, 64]} />
        <Town t={t} />
        <TownSign t={t} />
        <PerchBird t={t} />
        <Person {...motherAt(t)} />
        <Layer scale={span(t, SIT - 0.6, SIT - 0.1, backOut)} origin={[TABLE_X, FLOOR]}>
          <LowTable x={TABLE_X} y={FLOOR} width={26} height={TABLE_HEIGHT} top={TABLE_TOP} />
        </Layer>
        <Feast t={t} />
        <Steam t={t} />
        <Person {...elderAt(t)} />
        <Person {...child} />
        <Sweat t={t} x={childHead[0] - 7} y={childHead[1] - 4} show={during(t, WALK_FROM + 0.2, WALK_TO - 0.5, 0.25)} />
        <Hearts t={t} x={childHead[0] + 3} y={childHead[1] - 9} show={during(t, EAT - 0.2, INK, 0.3)} />
        <Hearts t={t} x={elderHead[0] - 3} y={elderHead[1] - 9} show={during(t, EAT, INK, 0.3)} />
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
    { at: 0, label: '町の ポールと はたが たつ', sound: 'pop' },
    { at: WALK_FROM, label: 'つかれた 子が ふるさとへ あるいてくる' },
    { at: 1.7, label: 'おばあちゃんが 手を ふって まっている' },
    { at: SIT, label: 'みんなで ざぶとんに すわる', sound: 'pop' },
    { at: SERVE, label: 'ごちそうが はこばれてくる', sound: 'pop' },
    { at: EAT, label: 'いただきます! みんな えがお' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '郷 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
