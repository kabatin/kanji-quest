/*
 * 第(だい): おとうとが たけの ふしを したから じゅんばんに かぞえる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目 … たけの てっぺんから ひろがる 葉(左に 3まい・右に 3まい)
 *   7・8・9画目 … かぞえた ふしに むすぶ 3本の リボン(上の ふし から 7・8・9。したから かぞえた じゅん で 9 → 8 → 7)
 *   10画目   … たけの くき
 *   11画目   … たけを ささえる ななめの ぼう
 *
 * ながれ
 *   たけが のびて 葉が しげる → おとうと と おにいさんが あるいてくる
 *   → おにいさんが たけを さして「ふしは いくつ?」 おとうとは こまった かお
 *   → ぼうの 先で したの ふしから「いち、に、さん」と さして、かぞえるたびに リボンを むすぶ
 *   → 3つ かぞえおわって 大よろこび(小鳥も とびたつ) → ほね が ひかり、絵が うすくなって 字になる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '第'

/** くぎり の時間(秒) */
const KID_ARRIVE = 1.95
const BRO_ARRIVE = 2.4
const WORRY = 2.0
/** 1・2・3 つめの ふしを さす しゅんかん */
const COUNTS = [3.3, 4.4, 5.4] as const
const CHEER = COUNTS[2] + 0.7
const INK = 6.9
const DONE = 9.8
const DURATION = 10.5

const GROUND = 96
const KID_X = 77
const BRO_X = 101
const KID_HEIGHT = 44
const BRO_HEIGHT = 52

/** たけの くき(10画目)の x。ふしの 高さ は 下から 1・2・3 つめ(リボン 9・8・7 の 高さ) */
const STALK_X = 56
const NODE_Y = [70, 52, 38] as const
const RIBBONS = [9, 8, 7] as const
const RIBBON_COLORS = ['#e5463b', '#f2c230', '#4f9be0'] as const

const BAMBOO = '#7bc47f'
const BAMBOO_DARK = '#4f9a62'
const NODE = '#3f7d50'
const GLOW = '#fff3a0'

/** ぼう で さす とき の 手 の 位置(ふし の 先から みぎした へ) と ぼう の むき */
const HAND_FROM_TIP: readonly [number, number] = [9, 11]
const STICK_ANGLE = -129
const STICK_LENGTH = 16

const REST: Limb = { swing: 4, bend: 8 }
const CHEER_ARM: Limb = { swing: 150, bend: 15 }
const handFor = (i: number): Limb => ({ to: [STALK_X + 2 + HAND_FROM_TIP[0], NODE_Y[i] + HAND_FROM_TIP[1]] })

/** きまった時間に きまった うで を 通り、あいだ を なめらかに つなぐ */
function keyed(t: number, keys: readonly (readonly [number, Limb])[]): Limb {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return mixLimb(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** たけ: くき(10画目)が のびて、てっぺんに 葉(1〜6画目)が しげり、ささえの ぼう(11画目)が たつ */
function Bamboo({ t }: SceneProps) {
  const stalk = span(t, 0, 0.6, easeOut)
  const leaves = span(t, 0.45, 1.0, backOut)
  const stake = span(t, 0.55, 0.9, easeOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <>
      <ellipse cx={STALK_X} cy="98.6" rx={14 * stalk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={stalk} origin={[STALK_X, 100]}>
        <path d={`M${STALK_X} 44 L${STALK_X} 14`} stroke={BAMBOO} strokeWidth="4.2" strokeLinecap="round" fill="none" />
        <Bone char={CHAR} n={10} color={BAMBOO} width={5.6} />
        <path d={`M${STALK_X + 1.6} 46 L${STALK_X + 1.6} 96`} stroke={BAMBOO_DARK} strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.7" />
        {NODE_Y.map((y) => (
          <rect key={y} x={STALK_X - 4.4} y={y - 1} width="8.8" height="2.2" rx="1.1" fill={NODE} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[STALK_X, 22]} rotate={sway}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.leafDark} width={n === 2 || n === 5 ? 3.8 : 3.2} />
        ))}
      </Layer>
      <Layer scale={stake} origin={[23, 96]}>
        <Bone char={CHAR} n={11} color={PALETTE.bark} width={3.2} />
      </Layer>
    </>
  )
}

/** かぞえた ふし: ぽっと ひかり、リボンが するする むすばれる */
function Marks({ t }: SceneProps) {
  return (
    <>
      {COUNTS.map((c, i) => {
        const glow = during(t, c, c + 0.9, 0.15)
        const grow = span(t, c + 0.1, c + 0.7, easeOut)
        return (
          <g key={c}>
            {glow > 0 && <circle cx={STALK_X} cy={NODE_Y[i]} r={6.5 + glow * 1.5} fill={GLOW} opacity={glow * 0.8} />}
            {grow > 0 && <Bone char={CHAR} n={RIBBONS[i]} color={RIBBON_COLORS[i]} width={1.5} from={0} to={grow} />}
          </g>
        )
      })}
    </>
  )
}

/** こどもの 場所と かっこう。あるいてきて、ぼうで ふしを したから さしていく */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 52, to: KID_X, start: 0.8, end: KID_ARRIVE, build: 'child', height: KID_HEIGHT })
  const count = COUNTS.filter((c) => t >= c + 0.3).length
  const face = t >= CHEER ? 'joy' : count > 0 || t >= COUNTS[0] - 0.4 ? 'normal' : t >= WORRY ? 'worried' : 'smile'
  const rightArm = keyed(t, [[2.5, REST], [3.2, handFor(0)], [3.9, handFor(0)], [4.3, handFor(1)], [4.9, handFor(1)], [5.2, handFor(2)], [COUNTS[2] + 0.5, handFor(2)], [CHEER + 0.3, CHEER_ARM]])
  const leftArm = keyed(t, [[CHEER, REST], [CHEER + 0.3, CHEER_ARM]])
  const jump = span(t, CHEER + 0.2, CHEER + 0.9)
  const looking = span(t, 2.4, 3.0) * (1 - span(t, CHEER, CHEER + 0.3))
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lift: Math.sin(jump * Math.PI) * 3,
    pose: t < KID_ARRIVE ? walking.pose : { rightArm, leftArm, head: -9 * looking },
  }
}

/** おにいさん: あとから あるいてきて、たけの てっぺんを さす。かぞえおわると いっしょに よろこぶ */
function brotherAt(t: number): PersonProps {
  const walking = walk(t, { from: BRO_X + 52, to: BRO_X, start: 1.0, end: BRO_ARRIVE, build: 'teen', height: BRO_HEIGHT })
  const point: Limb = { to: [90, 36] }
  const rightArm = keyed(t, [[2.5, REST], [2.9, point], [3.2, point], [3.6, REST], [CHEER + 0.1, REST], [CHEER + 0.4, CHEER_ARM]])
  const leftArm = keyed(t, [[CHEER + 0.1, REST], [CHEER + 0.4, CHEER_ARM]])
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.student,
    face: t >= CHEER ? 'joy' : 'smile',
    pose: t < BRO_ARRIVE ? walking.pose : { rightArm, leftArm, head: -6 * during(t, 2.5, 3.6, 0.2) },
  }
}

/** たけの 葉に とまった 小鳥。よろこぶ 声に おどろいて とんでいく */
function Sparrow({ t }: SceneProps) {
  const arrive = span(t, 1.3, 2.0, easeOut)
  const leave = span(t, CHEER + 0.1, CHEER + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: readonly [number, number] = [40, 20.4]
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? perch[0] - 60 * (1 - arrive) : perch[0] - leave * 50
  const y = arrive < 1 ? perch[1] - 14 * (1 - arrive) - Math.sin(arrive * Math.PI) * 5 : perch[1] - leave * 22
  const hop = flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.8
  return <Bird x={x} y={y - hop} t={t} flying={flying} facing={leave > 0 ? 'left' : 'right'} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const brother = brotherAt(t)
  const head = personRig(kid).world.head
  const stick = t >= 2.5 && t < CHEER + 0.3 + 0.001 ? { right: { kind: 'stick' as const, angle: STICK_ANGLE, length: STICK_LENGTH } } : t >= CHEER + 0.3 ? { right: { kind: 'stick' as const, angle: -100, length: STICK_LENGTH } } : undefined
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bamboo t={t} />
        <Marks t={t} />
        <Sparrow t={t} />
        <Layer opacity={span(t, 0.8, 1.1)}>
          <Person {...brother} />
          <Person {...kid} tools={stick} />
        </Layer>
        <Question x={head[0] + 2} y={head[1] - 11} show={during(t, WORRY, COUNTS[0] - 0.2, 0.2)} t={t} />
        {COUNTS.map((c, i) => {
          const pop = span(t, c + 0.2, c + 0.45, backOut)
          return pop > 0 ? <circle key={c} cx={head[0] - 4 + i * 5} cy={head[1] - 12} r={Math.max(0, 1.8 * pop)} fill="#f2a93b" /> : null
        })}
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
    { at: 0, label: 'たけが のびて 葉が しげる', sound: 'pop' },
    { at: 0.8, label: 'おとうと と おにいさんが あるいてくる' },
    { at: WORRY, label: 'おにいさんが たけを さす。ふしは いくつ?' },
    { at: COUNTS[0], label: 'したから いち、に、さん と かぞえる', sound: 'pop' },
    { at: CHEER, label: 'かぞえられた! 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '第 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
