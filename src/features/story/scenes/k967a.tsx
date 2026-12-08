/*
 * 険(けわしい): でこぼこの けわしい おかを、がんばって のぼる ぼうけん。
 *
 * ほね(画と絵の対応)
 *   ⻖(おか)  1〜3画目 … 左がわの おか。3画目(たて線)は おかの ふち(がけ)、
 *                          1・2画目 は おかの てっぺん あたり
 *   㑒(けん) 4〜11画目 … のぼる 子どもと、じゃまな 岩・でこぼこ の みち
 *                          (絵の 形は 字と ぴったり 重ねず、だいたい 同じ あたり)
 *
 * ながれ
 *   けわしい おかが せりあがる → ランドセルの 子どもが のぼりはじめる
 *   → 大きな 岩が ふさぐ。こまって 汗(ふうっと ためいき)
 *   → 「よいしょ」と 岩を こえて、ぐっと 力を 入れて のぼる
 *   → てっぺんに ついて 大よろこび(旗が ぽん と 立つ)
 *   → ほね が ひかって、絵が うすくなり、字「険」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Hearts, LOOKS, mixLimb, PALETTE, Person, Rock, Sigh, Sun, Sweat, Tuft, posture, turnAround, walk } from '../sceneFigures'

const CHAR = '険'

/** くぎり の時間(秒) */
const CLIMB1 = 1.4
const STOP = 3.2
const CLIMB2 = 4.6
const TOP = 6.6
const INK = 7.8
const DONE = 11
const DURATION = 12

const KID_HEIGHT = 44
/** 岩の 場所(おか の みち の 上) */
const ROCK_X = 60
/** てっぺんで 止まる x */
const SUMMIT_X = 34
const START_X = 106

/** おか の ふち(みぎ の ふもと から ひだり の てっぺん へ)。でこぼこ に のぼる */
const PROFILE: readonly (readonly [number, number])[] = [
  [112, 93],
  [98, 91],
  [88, 87],
  [78, 85],
  [70, 79],
  [62, 78],
  [54, 72],
  [46, 69],
  [40, 63],
  [30, 62],
  [16, 62],
]
const LOWLAND = 97

/** x での おか の たかさ(y) */
function hillY(x: number): number {
  if (x >= PROFILE[0][0]) return PROFILE[0][1]
  for (let i = 0; i < PROFILE.length - 1; i += 1) {
    const [x0, y0] = PROFILE[i]
    const [x1, y1] = PROFILE[i + 1]
    if (x <= x0 && x >= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)
  }
  return PROFILE[PROFILE.length - 1][1]
}

/** おか。ひだり は がけ(3画目の たて線の あたり) */
function Hill({ t }: SceneProps) {
  const rise = span(t, 0, 1.1, backOut)
  const edge = PROFILE.map(([x, y]) => `${x} ${y}`).join(' L')
  return (
    <Layer scaleY={Math.max(0.001, rise)} origin={[60, LOWLAND]}>
      {/* がけの 土 */}
      <path d={`M${PROFILE[0][0]} 110 L${edge} L16 110 Z`} fill={PALETTE.soil} />
      {/* くさの おもて(ふち に そって うすく) */}
      <path d={`M${PROFILE[0][0]} ${PROFILE[0][1]} L${edge}`} fill="none" stroke={PALETTE.grass} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" transform="translate(0 2)" />
      <path d={`M${PROFILE[0][0]} ${PROFILE[0][1]} L${edge}`} fill="none" stroke={PALETTE.leaf} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" opacity="0.7" transform="translate(0 -0.6)" />
      {/* 土の かげ(ごつごつ) */}
      <path d="M22 70 q4 -2 6 1 M24 82 q5 -3 8 0 M44 86 q4 -2 7 1 M70 92 q4 -2 7 1 M96 97 q4 -2 6 0" fill="none" stroke={PALETTE.soilDark} strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx="34" cy="76" rx="3" ry="2" fill={PALETTE.soilDark} opacity="0.55" />
      <ellipse cx="82" cy="95" rx="3.4" ry="1.8" fill={PALETTE.soilDark} opacity="0.55" />
      {/* ひだり の ひくい 土地 */}
      <rect x="0" y={LOWLAND} width="16" height="14" fill={PALETTE.grass} />
    </Layer>
  )
}

/** みち の でこぼこ(小さな 石) と 大きな 岩 */
function Bumps({ t }: SceneProps) {
  const grow = span(t, 0.6, 1.3, backOut)
  return (
    <>
      <Rock x={92} y={hillY(92) + 1} size={3.2} grow={grow} />
      <Rock x={74} y={hillY(74) + 1} size={3.6} grow={grow} />
      <Rock x={50} y={hillY(50) + 1} size={3} grow={grow} />
      <Rock x={ROCK_X} y={hillY(ROCK_X) + 1.5} size={8} grow={grow} />
      <Tuft x={104} y={hillY(104) + 1} />
      <Tuft x={26} y={hillY(26) + 1} size={1.2} />
      <Tuft x={42} y={hillY(42) + 1} />
    </>
  )
}

/** 子どもの 場所・向き・かっこう */
function kidAt(t: number) {
  const first = walk(t, { from: START_X, to: ROCK_X + 8, start: CLIMB1, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const second = walk(t, { from: ROCK_X + 8, to: SUMMIT_X, start: CLIMB2, end: TOP, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  const w = t < CLIMB2 ? first : second
  const x = w.x
  // 岩を こえる とき、ぴょんと うく
  const hop = t >= CLIMB2 ? Math.max(0, 1 - ((x - ROCK_X) / 6) ** 2) * 5 : 0
  return { w, x, y: hillY(x), hop }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const { w, x, y, hop } = kidAt(t)
  const arrived = t >= TOP
  const stopped = t >= STOP && t < CLIMB2
  // 止まって ためいき → ぐっと 力を 入れる → ついたら 大よろこび
  const face = t < STOP - 0.9 ? 'worried' : stopped ? 'worried' : t < TOP ? 'strain' : 'joy'
  const flag = span(t, TOP + 0.5, TOP + 1.1, backOut)
  const cheer = span(t, TOP, TOP + 0.5, easeOut)
  const turn = turnAround(t, TOP + 0.1, 'left', 'front')
  const topPose = { ...posture('banzai', 'front'), head: -4 }
  const lean = t < TOP ? mix(t, CLIMB2, CLIMB2 + 0.4, 4, 8, easeInOut) * (t >= CLIMB2 ? 1 : 0.5) : 0
  const person = arrived
    ? { ...w, ...turn, lean: 0, x: SUMMIT_X, y, pose: { ...topPose, rightArm: mixLimb({ swing: 6, bend: 0 }, { swing: 155, bend: 4 }, cheer), leftArm: mixLimb({ swing: 6, bend: 0 }, { swing: 155, bend: 4 }, cheer) }, lift: Math.abs(wave(t - TOP, 0.6)) * 1.6 * cheer }
    : { ...w, squash: 1, x, y, lean, lift: hop, pose: w.pose }
  const headY = y - KID_HEIGHT
  const birdP = span(t, 2.0, 5.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={92} y={14} />
        <Clouds t={t} at={[[24, 14, 1], [60, 24, 0.8]]} />
        <Hill t={t} />
        <Bumps t={t} />
        {birdP > 0 && birdP < 1 && <Bird x={112 - birdP * 120} y={30 + Math.sin(birdP * 6) * 3} t={t} flying size={0.9} />}
        <Layer opacity={span(t, CLIMB1 - 0.3, CLIMB1 + 0.1)}>
          <Person
            x={person.x}
            y={person.y}
            build="child"
            height={KID_HEIGHT}
            facing={person.facing}
            squash={person.squash}
            look={LOOKS.boy}
            pack="randoseru"
            face={face}
            pose={person.pose}
            lean={person.lean ?? 0}
            lift={person.lift ?? 0}
          />
          <Sweat t={t} x={x - 6} y={headY + 3} show={during(t, STOP - 0.6, CLIMB2 + 0.4, 0.2)} />
          <Sigh x={x - 4} y={headY + 9} p={span(t, STOP + 0.3, STOP + 1.2, easeOut)} show={during(t, STOP + 0.3, STOP + 1.2, 0.2)} />
          <Hearts t={t} x={SUMMIT_X + 10} y={headY - 2} show={during(t, TOP + 0.6, INK - 0.3, 0.25)} />
        </Layer>
        <Flag x={20} y={62} grow={flag} t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** てっぺんの 旗(のぼりきった しるし) */
function Flag({ x, y, grow, t }: { readonly x: number; readonly y: number; readonly grow: number; readonly t: number }) {
  if (grow <= 0) return null
  const flutter = wave(t, 0.9) * 1.2
  return (
    <Layer scale={grow} origin={[x, y]}>
      <rect x={x - 0.6} y={y - 24} width="1.2" height="24" rx="0.6" fill={PALETTE.bark} />
      <path d={`M${x + 0.6} ${y - 24} Q${x + 6} ${y - 25 + flutter} ${x + 11} ${y - 22} Q${x + 6} ${y - 20 - flutter} ${x + 0.6} ${y - 18} Z`} fill={PALETTE.fruit} />
    </Layer>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'けわしい おかが せりあがる', sound: 'pop' },
    { at: CLIMB1, label: '子どもが のぼりはじめる' },
    { at: STOP, label: '大きな 岩! こまって ふうっ', sound: 'pop' },
    { at: CLIMB2, label: 'よいしょ と 岩を こえて のぼる' },
    { at: TOP, label: 'てっぺんに ついて 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '険 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
