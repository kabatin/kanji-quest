/*
 * 芽(め): 子が うめた たねから、雨を うけて、とがった 芽が にょきっと 出る。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 雨ぐも の 下の ふち(くも が 雨を ふらせる)
 *   2・3画目     … くも から おちる 大きな 雨つぶ 2本
 *   4画目(一)    … 芽の 上の ほうの 葉(みき の 左右に ひらく)
 *   5画目(丨)    … 葉の 上から ぶらさがる みずの しずく
 *   6画目(一)    … 芽の まん中の 葉(よこに ひらく)
 *   7画目(亅)    … 芽の くき(根もとは たねの ところで くるりと まがる)
 *   8画目(ノ)    … くきから 下へ たれる 長い 葉
 *
 * ながれ
 *   子が たねを もって あるいてきて、しゃがんで つちに うめる
 *   → すこし はなれて 待つが、芽は 出ない(しょんぼり)
 *   → 雨ぐも が きて 雨が ふる → たねの ところから 芽が にょきっ と のびて 葉が ひらく
 *   → 子は びっくり して 大よろこび → ほね が ひかり、絵が うすくなって 字「芽」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Rain, turnAround, walk, type Placement } from '../sceneFigures'

const CHAR = '芽'

/** くぎり の時間(秒) */
const COME = 0.1
const SQUAT = 1.4
const PLANT = 2.0
const STAND = 2.7
const LEAVE = 3.0
const TURN = 4.0
/** くも が きて、雨が ふる */
const CLOUD = 4.3
const RAIN = 5.0
/** 芽が のびる */
const GROW = 5.5
const JOY = 6.4
const INK = 8.0
const DONE = 11.0
const DURATION = 11.6

const GROUND = 96
const CHILD = { build: 'child', height: 44 } as const
/** 子が しゃがむ ところ(こし の x) と、うめる たね の 場所(7画目の 根もと) */
const KNEEL_X = 46
const WATCH_X = 11
const SEED: readonly [number, number] = [62.5, 94.5]
/** 芽の みき の 根もと(くき を のばす とき の じく) */
const ROOT: readonly [number, number] = [62, 94]

const LEAF = '#7cc96a'
const LEAF_DARK = '#3f9c59'
const SOIL = '#8a6244'
const SOIL_DARK = '#6f4d35'
const SEED_COLOR = '#c98a3c'
const CLOUD_COLOR = '#c9d3e0'
const CLOUD_DARK = '#a9b6c8'
const DROP = '#8fd0f6'

/** 子の 場所と かっこう。もって あるく → しゃがんで うめる → はなれて ふりむく */
function childAt(t: number): Placement & { readonly face: 'normal' | 'smile' | 'worried' | 'surprised' | 'joy' } {
  const standing = posture('stand', 'right')
  const squat = posture('squat', 'right')
  const bring = walk(t, { from: -12, to: KNEEL_X, start: COME, end: SQUAT, ...CHILD, armSwing: 14 })
  if (t < LEAVE) {
    // しゃがむ → たね を つちに おく → たちあがる
    const down = span(t, SQUAT, SQUAT + 0.35, easeInOut) * (1 - span(t, STAND, STAND + 0.3, easeInOut))
    const reach = span(t, SQUAT + 0.3, PLANT, easeInOut) * (1 - span(t, PLANT + 0.1, PLANT + 0.5, easeInOut))
    // たね を もって あるく ときは、てまえの うで を むね の まえで ひじ を まげる
    const hold = { swing: 38, bend: 75 }
    const holding = t < SQUAT ? mixLimb(hold, hold, 0) : hold
    const arm = mixLimb(holding, { to: [SEED[0] - 1.5, SEED[1] - 1.5] }, reach)
    const body = mixPose(standing, squat, down)
    const pose = t < SQUAT ? { ...bring.pose, leftArm: holding } : { ...body, leftArm: arm }
    return { ...bring, y: GROUND, pose, face: t < PLANT ? 'normal' : 'smile' }
  }
  const away = walk(t, { from: KNEEL_X, to: WATCH_X, start: LEAVE, end: TURN - 0.2, ...CHILD, armSwing: 10 })
  const turn = turnAround(t, TURN, 'left', 'right')
  const sky = span(t, CLOUD, CLOUD + 0.5)
  // はなれて たね を みつめる(しょんぼり)→ そらを みあげる(びっくり)→ 大よろこび
  const face = t < CLOUD ? 'worried' : t < JOY - 0.3 ? 'surprised' : 'joy'
  const cheer = span(t, JOY, JOY + 0.4, easeOut)
  const arms = { swing: 8 + cheer * 125, bend: cheer * 25 + wave(t, 0.4) * 10 * cheer }
  const idle = { head: -14 * sky + 6 * (1 - sky), torso: 0 }
  const pose = t < TURN - 0.2 ? { ...away.pose, head: 6 } : { ...idle, leftArm: arms, rightArm: arms }
  return { ...away, ...(t < TURN ? {} : turn), y: GROUND, pose, face }
}

/** たね。子の 手 から つち の 中へ。うまると つちが もりあがる */
function Seed({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const put = span(t, PLANT, PLANT + 0.35, easeOut)
  const sink = span(t, PLANT + 0.3, PLANT + 0.7)
  const x = hand[0] + (SEED[0] - hand[0]) * put
  const y = hand[1] + (SEED[1] - hand[1]) * put
  const mound = span(t, PLANT + 0.3, PLANT + 0.8, backOut)
  return (
    <>
      <ellipse cx={SEED[0]} cy={96.8} rx={14} ry={3.2} fill={SOIL_DARK} opacity="0.5" />
      <ellipse cx={SEED[0]} cy={96} rx={Math.max(0, 11 * mound)} ry={Math.max(0, 3.4 * mound)} fill={SOIL} />
      {sink < 1 && t >= COME && <ellipse cx={t < PLANT ? hand[0] : x} cy={t < PLANT ? hand[1] : y} rx="1.5" ry="1.9" fill={SEED_COLOR} opacity={1 - sink} />}
    </>
  )
}

/** 雨ぐも。右から ながれてきて、1画目の 位置で とまる */
function RainCloud({ t }: SceneProps) {
  const p = span(t, CLOUD, CLOUD + 0.9, easeOut)
  if (p <= 0) return null
  const dx = (1 - p) * 40
  const bob = wave(t, 2.6) * 0.5
  return (
    <Layer x={dx} y={bob} opacity={Math.min(1, p * 2)}>
      <g fill={CLOUD_DARK}>
        <rect x="21" y="14" width="72" height="9.6" rx="4.8" />
        <circle cx="38" cy="14" r="7" />
        <circle cx="56" cy="10.5" r="9.5" />
        <circle cx="76" cy="13" r="8" />
      </g>
      <g fill={CLOUD_COLOR}>
        <rect x="21" y="13" width="72" height="8" rx="4" />
        <circle cx="38" cy="12.5" r="6.5" />
        <circle cx="56" cy="9" r="9" />
        <circle cx="76" cy="11.5" r="7.5" />
      </g>
    </Layer>
  )
}

/** 大きな 雨つぶ 2つ(2・3画目)。くも の したから おちて、つちの ほうへ */
function BigDrops({ t }: SceneProps) {
  const show = span(t, RAIN - 0.2, RAIN + 0.2)
  if (show <= 0) return null
  // 字に なる ころは 画の 位置で とまる
  const settle = span(t, INK - 0.5, INK - 0.1)
  return (
    <>
      {([[2, 0], [3, 0.5]] as const).map(([n, phase]) => {
        const p = (((t - RAIN) * 0.9 + phase) % 1 + 1) % 1
        const dy = (p * 34 - 6) * (1 - settle)
        return (
          <Layer key={n} y={dy} opacity={show * (p < 0.85 ? 1 : (1 - p) / 0.15)}>
            <Bone char={CHAR} n={n} color={DROP} width={2.4} />
          </Layer>
        )
      })}
    </>
  )
}

/** 芽。たね の ところから くき が のび、葉が ひらき、しずく が たれる */
function Sprout({ t }: SceneProps) {
  const stem = span(t, GROW, GROW + 0.9, easeOut)
  if (stem <= 0) return null
  const upper = span(t, GROW + 0.6, GROW + 1.2, backOut)
  const middle = span(t, GROW + 0.4, GROW + 1.0, backOut)
  const droop = span(t, GROW + 0.8, GROW + 1.5, backOut)
  const drip = span(t, GROW + 1.3, GROW + 2.1)
  const sway = wave(t, 2.8) * 1.2
  return (
    <Layer rotate={sway * 0.5} origin={ROOT}>
      {/* 下の 長い 葉(8画目): くき から ななめ下へ たれる */}
      <Layer scale={droop} origin={[62, 60]}>
        <Bone char={CHAR} n={8} color={LEAF_DARK} width={5.6} to={0.86} />
        <Bone char={CHAR} n={8} color={LEAF} width={3.4} to={0.86} />
      </Layer>
      {/* くき(7画目): 根もと が くるり と まがって、たね に つながる */}
      <Bone char={CHAR} n={7} color={LEAF_DARK} width={4.2} from={1 - stem} to={1} />
      <Bone char={CHAR} n={7} color={LEAF} width={2.4} from={1 - stem} to={1} />
      {/* まん中の 葉(6画目)・上の 葉(4画目): みき の 左右へ ひらく */}
      <Layer scale={middle} origin={[67, 60]}>
        <Bone char={CHAR} n={6} color={LEAF_DARK} width={4.6} from={0.14} />
        <Bone char={CHAR} n={6} color={LEAF} width={2.8} from={0.14} />
      </Layer>
      <Layer scale={upper} origin={[67, 39]}>
        <Bone char={CHAR} n={4} color={LEAF_DARK} width={4.6} />
        <Bone char={CHAR} n={4} color={LEAF} width={2.8} />
      </Layer>
      {/* しずく(5画目): 上の 葉の 先から ぶらさがる */}
      <Bone char={CHAR} n={5} color={DROP} width={2.6} to={drip} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const child = childAt(t)
  const rig = personRig({ ...child, ...CHILD })
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const rain = mix(t, RAIN, RAIN + 0.8, 0, 0.55) * (1 - span(t, INK - 0.6, INK - 0.1))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={span(t, CLOUD, CLOUD + 0.9) * 0.6} />
        <Seed t={t} hand={hand} />
        <BigDrops t={t} />
        <RainCloud t={t} />
        <Rain t={t} amount={rain} top={24} ground={96} left={24} right={90} />
        <Sprout t={t} />
        <Layer opacity={span(t, COME, COME + 0.2)}>
          <Person {...child} {...CHILD} look={LOOKS.girl} lift={Math.abs(wave(t - JOY, 0.5)) * 2.6 * during(t, JOY, INK - 0.4, 0.2)} />
          <Notice x={head[0]} y={head[1]} r={5} show={during(t, CLOUD + 0.3, CLOUD + 1.1, 0.15)} dir={1} />
          <Hearts t={t} x={head[0] + 8} y={head[1] - 6} show={during(t, JOY, INK - 0.3, 0.3)} />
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

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '子が たねを もって あるいてくる', sound: 'pop' },
    { at: SQUAT, label: 'しゃがんで つちに うめる' },
    { at: LEAVE, label: 'はなれて まつけど、芽は 出ない' },
    { at: CLOUD, label: '雨ぐもが きて 雨が ふる', sound: 'pop' },
    { at: GROW, label: 'たねから とがった 芽が にょきっ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '芽 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
