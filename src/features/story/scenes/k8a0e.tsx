/*
 * 討(とうろん): 学級会で、手を あげて 意見を 言う。(共通部品 sceneFigures で 書いた もの)
 *
 * ほね(画と絵の対応)
 *   言(いう)
 *     1〜4画目 … こくばんに かかれた 意見の チョークの 線(ちょこんと した 点と、よこ線 3本)
 *     5・6・7画目(口) … こくばんの 下の 台に おいた「いけんばこ」(みんなの 意見が はいる はこ)
 *   寸(て)
 *     8画目  … かべの たな(よこに ながい いた)
 *     9画目  … 「はい!」と あげた 手(男の子の うで)と、すっと 立った 体
 *     10画目 … 男の子の となりで 聞いている 女の子の あたま
 *
 * ながれ
 *   学級会。こくばんに みんなの 意見が かかれていく。男の子は いすに すわって、ずっと 考えこんでいる
 *   → 「そうだ!」と 思いついて、ぱっと 立ち、「はい!」と 手を あげる
 *   → 自分の 意見を 言うと、声が こくばんまで とどいて、その 意見が チョークで かかれる
 *   → となりの 女の子が うんうんと うなずいて にっこり。男の子も にっこり
 *   → ほね が ひかって、絵が うすくなり、字「討」が のこる
 *
 * 人は Person。すわりは posture('sitChair')、いすは Chair。立ちあがる とちゅうは mixPose で つなぐ。
 * 手を あげる うでは { to } で 手先の 場所を きめる(9画目の 上のほうへ)。
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Blackboard, Chair, Crate, Desk, LOOKS, mixPose, Notice, PALETTE, Person, personRig, posture, Question, Room, type PersonPose } from '../sceneFigures'

const CHAR = '討'

/** くぎり の時間(秒) */
const THINK = 1.0
const IDEA = 3.0
const STAND = 3.15
const RAISE = 3.55
const SPEAK = 4.4
const CHEER = 6.3
const INK = 7.2
const DONE = 10.4
const DURATION = 11.4

const FLOOR = 96
const CHILD_HEIGHT = 44
/** 男の子(手を あげる)と 女の子(となりで きく)の こし の x。男の子の あげた うで が 9画目に のる */
const BOY_X = 79
const GIRL_X = 62
/** 手を あげた ときの 手先(9画目の 上のほう) */
const HAND_UP: readonly [number, number] = [83, 33]

const CHALK = PALETTE.chalk
const SHELF = PALETTE.furniture

const SIT = posture('sitChair', 'front')
const STAND_UP = posture('stand', 'front')

/** すわった まま の ばしょ(いす は これで おく) */
const boySeat = { x: BOY_X, y: FLOOR, facing: 'front', height: CHILD_HEIGHT, pose: SIT } as const
const girlSeat = { x: GIRL_X, y: FLOOR, facing: 'front', height: CHILD_HEIGHT, pose: SIT } as const

/** 男の子: すわって かんがえる → ぱっと 立つ → 手を あげる → 言う → にっこり */
function boyAt(t: number): { readonly pose: PersonPose; readonly face: 'worried' | 'surprised' | 'joy' | 'smile'; readonly head: number } {
  const up = span(t, STAND, STAND + 0.45, backOut)
  const hand = span(t, RAISE, RAISE + 0.5, easeOut)
  const raised: PersonPose = { ...STAND_UP, leftArm: { swing: 168, bend: 4 }, rightArm: { swing: 6, bend: 10 } }
  // 考えているあいだは、うで を くんで うつむく かんじ(あたま を すこし かたむける)
  const think = Math.min(1, span(t, 0.7, 1.2)) * (1 - span(t, IDEA, IDEA + 0.2))
  const sit: PersonPose = { ...SIT, head: 6 * think, torso: 3 * think }
  const base = mixPose(sit, STAND_UP, Math.min(1, up))
  const pose = mixPose(base, raised, hand)
  const speaking = t >= SPEAK && t < CHEER
  const face = t < IDEA ? 'worried' : t < RAISE ? 'surprised' : speaking ? 'joy' : t < CHEER ? 'joy' : 'smile'
  return { pose: speaking ? { ...pose, head: wave(t, 0.4) * 2 } : pose, face, head: 0 }
}

/** 女の子: 話を きいて、うなずき、にっこり */
function girlAt(t: number): { readonly pose: PersonPose; readonly face: 'normal' | 'smile' | 'joy' } {
  const nod = during(t, CHEER - 0.1, CHEER + 1.8, 0.1) > 0 ? Math.max(0, Math.sin((t - CHEER) * 7)) * 8 : 0
  const listening = during(t, SPEAK, CHEER, 0.2) * 4
  return { pose: { ...SIT, head: listening + nod }, face: t < SPEAK ? 'normal' : t < CHEER ? 'normal' : 'smile' }
}

/** かべ の たな(8画目)。本やと はちうえ が のっている */
function Shelf({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.7, backOut)
  return (
    <Layer scaleX={grow} origin={[49, 40]} opacity={span(t, 0, 0.3)}>
      {/* たなの いた(まっすぐ よこに。画の線の すぐ 上) */}
      <rect x="50" y="39.6" width="47.6" height="2.8" rx="1" fill={SHELF} />
      <rect x="50" y="42.2" width="47.6" height="0.9" fill={PALETTE.furnitureDark} />
      {/* たなを ささえる 金具 */}
      <path d="M58 43 l-4 4 M90 43 l4 4" stroke={PALETTE.furnitureDark} strokeWidth="1.2" strokeLinecap="round" fill="none" />
      {/* 本 */}
      <rect x="53" y="32.6" width="3.4" height="7" rx="0.5" fill="#e5675b" />
      <rect x="56.6" y="31.4" width="3" height="8.2" rx="0.5" fill="#4f9be0" />
      <rect x="59.8" y="33.4" width="3.2" height="6.2" rx="0.5" fill="#f2b84b" />
      {/* はちうえ */}
      <path d="M92.5 36.4 h6 l-0.8 3.4 h-4.4 Z" fill="#d98a52" />
      <circle cx="95.5" cy="33.4" r="2.8" fill={PALETTE.leaf} />
      <circle cx="93.6" cy="35" r="1.8" fill={PALETTE.leafDark} />
    </Layer>
  )
}

/** こくばん に かかれる 意見(1〜4画目)。チョークの 線が のびていく */
function Writing({ t }: SceneProps) {
  // 2・3画目は みんなの 意見(さいしょに)、4・1画目は 男の子の 意見(話した あとで)
  const w2 = span(t, 1.4, 2.0)
  const w3 = span(t, 2.1, 2.7)
  const w4 = span(t, SPEAK + 0.9, SPEAK + 1.4)
  const w1 = span(t, SPEAK + 1.5, SPEAK + 1.8)
  return (
    <g opacity={0.92}>
      <Bone char={CHAR} n={2} color={CHALK} width={1.5} to={w2} />
      <Bone char={CHAR} n={3} color={CHALK} width={1.5} to={w3} />
      <Bone char={CHAR} n={4} color="#ffd24a" width={1.5} to={w4} />
      <Bone char={CHAR} n={1} color="#ffd24a" width={1.6} to={w1} />
    </g>
  )
}

/** 男の子の 声。口から こくばんへ、小さな 弧が 3つ とんでいく */
function Voice({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  const show = during(t, SPEAK, SPEAK + 1.6, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f2a33a" strokeWidth="1" strokeLinecap="round">
      {[0, 0.35, 0.7].map((offset) => {
        const p = span(t, SPEAK + offset, SPEAK + offset + 0.9)
        if (p <= 0 || p >= 1) return null
        const x = from[0] - 4 - p * 28
        const y = from[1] - 4 - p * 26
        const r = 2.6 + p * 1.6
        return <path key={offset} d={`M${x + r * 0.5} ${y - r} Q${x - r * 0.6} ${y} ${x + r * 0.5} ${y + r}`} opacity={1 - p * 0.5} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const boy = boyAt(t)
  const girl = girlAt(t)
  const boyRig = personRig({ ...boySeat, pose: boy.pose })
  const boyHead = boyRig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const fadeIn = span(t, 0.2, 0.9)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={89} window={null} />
        <Layer opacity={span(t, 0, 0.5)} y={mix(t, 0, 0.6, -8, 0, backOut)}>
          <Blackboard x={11} y={9} width={37} height={50} />
        </Layer>
        <Writing t={t} />
        <Shelf t={t} />
        {/* いけんばこ(口の 形): 台の 上に おく */}
        <Layer opacity={span(t, 0.3, 0.8)}>
          <Desk x={32.5} y={FLOOR} width={29} height={7.4} />
          <Crate x={32.5} y={80.5} width={23} />
          <rect x="26.5" y="70.6" width="12" height="1.4" rx="0.7" fill={PALETTE.furnitureDark} />
        </Layer>
        <Layer opacity={fadeIn}>
          <Chair {...girlSeat} />
          <Person {...girlSeat} look={LOOKS.girl} pose={girl.pose} face={girl.face} />
          <Chair {...boySeat} />
          <Person {...boySeat} look={{ ...LOOKS.boy, top: '#4f9be0' }} pose={boy.pose} face={boy.face} />
        </Layer>
        {/* かんがえる「?」→ ひらめく「はっ」→ 「はい!」 */}
        <Question x={boyHead[0] - 2} y={boyHead[1] - 12} show={during(t, THINK + 0.2, IDEA, 0.25)} t={t} />
        <Notice x={boyHead[0]} y={boyHead[1]} r={5.2} show={during(t, IDEA, STAND + 0.5, 0.1)} dir={1} />
        <Notice x={HAND_UP[0] - 1} y={HAND_UP[1] + 1} r={3} show={during(t, RAISE + 0.3, SPEAK + 0.6, 0.15)} dir={1} />
        <Voice t={t} from={[boyHead[0], boyHead[1] + 2]} />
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
    { at: 0, label: '学級会。こくばんに 意見が かかれる', sound: 'pop' },
    { at: THINK, label: '男の子は すわって 考える' },
    { at: IDEA, label: 'そうだ! と 立って 手を あげる', sound: 'pop' },
    { at: SPEAK, label: '「はい!」意見を 言う' },
    { at: CHEER, label: 'となりの 女の子も うんうん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '討 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
