/*
 * 阪(さか): おかの さかみちを、よいしょ よいしょ と のぼる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(⻖ おか) … 左の たかい おか(のぼりきった ところ)。いえ と おばあちゃん が いる
 *   4〜7画目(反)     … 右がわの ながい のぼりざか。7画目(ななめ線)が、子が のぼる さかみち の すじ
 *   (字の 線 の すぐ よこに 山はだ の すじ は 描かない。さかみち は 1本の 道だけ)
 *
 * ながれ
 *   おかが せりあがる → てっぺんの いえの まえで おばあちゃんが 手を ふって まっている
 *   → 子が ふもとから「よいしょ」と のぼりはじめる → あせ が 出て、とちゅうで ふう と ひとやすみ
 *   → おばあちゃんが「おいで」と 大きく 手を ふる → 子は にっこり、また のぼる
 *   → のぼりきって 大よろこび → ほね が ひかって、絵が うすくなり、字「阪」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Flower, Hearts, House, LOOKS, mixLimb, PALETTE, Person, Sigh, Sun, Sweat, Tuft, walk, type Expression } from '../sceneFigures'

const CHAR = '阪'

/** くぎり の時間(秒) */
const CLIMB1 = 1.1
const REST1 = 2.7
const CLIMB2 = 3.6
const ARRIVE = 5.2
const INK = 6.4
const DONE = 9.4
const DURATION = 10

/** さか の かたち。てっぺん(左)は ほぼ たいら、右へ ゆるく くだる */
const TOP_X = 12
const TOP_Y = 58
const FOOT_X = 104
const FOOT_Y = 95
function surface(x: number): number {
  const u = Math.min(1, Math.max(0, (x - TOP_X) / (FOOT_X - TOP_X)))
  return TOP_Y + (FOOT_Y - TOP_Y) * Math.pow(u, 1.1)
}

/** 子の あるく はんい と、おばあちゃんの いる 場所 */
const KID_START = 98
const KID_MID = 68
const KID_TOP = 48
const GRAN_X = 23
const SLOPE_LEAN = 10

/** おか。下から せりあがる。さかみち は 1本だけ 土の いろ で 描く */
function Hill({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const pts: string[] = []
  for (let x = -2; x <= 112; x += 4) pts.push(`${x} ${surface(x).toFixed(1)}`)
  const top = `M${pts.join(' L')}`
  const road: string[] = []
  for (let x = 24; x <= 104; x += 4) road.push(`${x} ${(surface(x) + 0.8).toFixed(1)}`)
  return (
    <Layer scaleY={Math.max(0.01, rise)} origin={[54, 100]}>
      <path d={`${top} L112 102 L-2 102 Z`} fill={PALETTE.grass} />
      <path d={`M${road.join(' L')}`} fill="none" stroke={PALETTE.dust} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <Tuft x={6} y={TOP_Y + 1} color={PALETTE.leaf} />
      <Tuft x={50} y={surface(50) - 1.5} color={PALETTE.leaf} />
      <Tuft x={84} y={surface(84) - 1.5} color={PALETTE.leaf} />
    </Layer>
  )
}

/** 子の 場所 と かっこう。さか を のぼる(しゃめん に そって 足もと の y が かわる) */
function Kid({ t }: SceneProps) {
  const first = walk(t, { from: KID_START, to: KID_MID, start: CLIMB1, end: REST1, build: 'child', height: 44, step: 11, armSwing: 26 })
  const second = walk(t, { from: KID_MID, to: KID_TOP, start: CLIMB2, end: ARRIVE, build: 'child', height: 44, step: 12, armSwing: 30 })
  const w = t >= CLIMB2 ? second : first
  const resting = t >= REST1 && t < CLIMB2
  const arrived = span(t, ARRIVE, ARRIVE + 0.5, easeOut)
  const hop = Math.abs(wave(t - ARRIVE, 0.6)) * 2.6 * during(t, ARRIVE + 0.2, INK, 0.2)
  const face: Expression = t < CLIMB1 ? 'worried' : t < REST1 ? 'strain' : t < CLIMB2 - 0.5 ? 'sad' : t < ARRIVE ? 'smile' : 'joy'
  const baseArms = w.pose
  const cheer = { swing: 165, bend: 12 + wave(t, 0.6) * 8 }
  const pose = resting
    ? { ...baseArms, torso: 22 + wave(t, 1.0) * 3, head: 12, rightArm: { swing: 18, bend: 20 }, leftArm: { swing: 18, bend: 20 } }
    : {
        ...baseArms,
        torso: 8 * (1 - arrived),
        head: -4 * (1 - arrived),
        rightArm: mixLimb(baseArms.rightArm ?? { swing: 4, bend: 8 }, cheer, arrived),
        leftArm: mixLimb(baseArms.leftArm ?? { swing: 4, bend: 8 }, cheer, arrived),
      }
  const y = surface(w.x)
  const pop = span(t, 0.5, 0.9, backOut)
  if (pop <= 0) return null
  return (
    <Layer scale={pop} origin={[w.x, y]}>
      <Person {...w} y={y} lean={SLOPE_LEAN * (1 - arrived) * (resting ? 0.4 : 1)} lift={hop} look={{ ...LOOKS.boy, hat: 'cap' }} face={face} gaze={0} gazeY={t < CLIMB2 ? -0.6 : 0} pose={pose} pack="randoseru" />
    </Layer>
  )
}

/** おばあちゃん。まっている あいだ ずっと 手を ふる。「おいで」の ときは 大きく */
function Grandma({ t }: SceneProps) {
  const pop = span(t, 0.5, 1.0, backOut)
  if (pop <= 0) return null
  const big = during(t, REST1, CLIMB2 + 0.4, 0.2)
  const happy = span(t, ARRIVE, ARRIVE + 0.4)
  const wavePose = { swing: 150 + big * 10, bend: 18 + wave(t, 0.5) * (12 + big * 12) }
  const rest = { swing: 4, bend: 8 }
  const arm = mixLimb(mixLimb(rest, wavePose, span(t, 0.9, 1.3)), { swing: 80, bend: 50 }, happy)
  return (
    <Layer scale={pop} origin={[GRAN_X, TOP_Y]}>
      <Person x={GRAN_X} y={surface(GRAN_X)} facing="right" build="elder" height={50} look={LOOKS.grandma} face="smile" pose={{ leftArm: arm, rightArm: { swing: 6, bend: 10 } }} />
    </Layer>
  )
}

/** のぼる 子の あせ・ふう */
function Effects({ t }: SceneProps) {
  const kidX = t >= CLIMB2 ? walk(t, { from: KID_MID, to: KID_TOP, start: CLIMB2, end: ARRIVE, build: 'child', height: 44 }).x : walk(t, { from: KID_START, to: KID_MID, start: CLIMB1, end: REST1, build: 'child', height: 44 }).x
  const kidY = surface(kidX)
  const headX = kidX
  const headY = kidY - 44
  return (
    <>
      <Sweat t={t} x={headX + 4} y={headY + 2} show={during(t, CLIMB1 + 0.4, CLIMB2 - 0.6, 0.3)} dir={1} />
      <Sigh x={headX - 13} y={headY + 17} p={span(t, REST1 + 0.1, REST1 + 0.8, easeOut)} show={during(t, REST1 + 0.1, REST1 + 0.9, 0.2)} />
      <Hearts t={t} x={(kidX + GRAN_X) / 2} y={headY - 6} show={during(t, ARRIVE + 0.3, INK + 0.2, 0.3)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const birdP = span(t, 2.6, 4.8)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={96} y={12} r={5.4} />
        <Clouds t={t} at={[[60, 10, 0.8]]} speed={1} />
        <Hill t={t} />
        <House x={10} y={TOP_Y + 1} width={18} grow={span(t, 0.4, 0.9)} />
        <Flower x={34} y={surface(34)} grow={span(t, 0.6, 1.1)} sway={wave(t, 2.4) * 4} />
        <Flower x={88} y={surface(88)} grow={span(t, 0.7, 1.2)} color="#ffffff" sway={wave(t, 2.1) * 4} />
        <Grandma t={t} />
        <Kid t={t} />
        <Effects t={t} />
        {birdP > 0 && birdP < 1 && <Bird x={108 - birdP * 50} y={20 + Math.sin(birdP * 6) * 3} t={t} flying facing="left" />}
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
    { at: 0, label: 'おかが せりあがる', sound: 'pop' },
    { at: CLIMB1, label: '子が さかみちを のぼりはじめる' },
    { at: REST1, label: 'ふう と ひとやすみ。おばあちゃんが「おいで」', sound: 'pop' },
    { at: CLIMB2, label: 'また よいしょ と のぼる' },
    { at: ARRIVE, label: 'のぼりきって 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '阪 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
