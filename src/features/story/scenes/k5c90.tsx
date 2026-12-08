/*
 * 岐(わかれる): 山道を あるく 子が、えだの ように ふたつに わかれる 道に ついて、まよって えらぶ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(山) … 左の 山。まんなかの たかい みね(1画目)と、ひくい みね ふたつ(2・3画目)
 *   4画目(一)       … おかの 上の 木の よこに のびた えだ
 *   5画目(丨)       … その 木の みき
 *   6画目(ノ)       … ふたつに わかれた 道の 左がわ(右上から 左下へ おりる 道)
 *   7画目(㇏)       … ふたつに わかれた 道の 右がわ(まんなかから 右下へ おりる 道)
 *
 * ながれ
 *   山と 木が できる → おかを こえて 子が おりてくる(にこにこ)
 *   → 道が えだの ように ふたつに わかれる(「はっ」) → 左を 見て、右を 見て「どっち?」
 *   → 「こっち!」と きめて 右の 道へ あるいていく
 *   → ほね が ひかって、絵が うすくなり、字「岐」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Hills, LOOKS, Meadow, Mountain, Notice, PALETTE, Person, personRig, Question, shade, turnAround, walk, walkDepth, type MountainShape } from '../sceneFigures'

const CHAR = '岐'

/** くぎり の時間(秒) */
const HIKE = 1.0
const ARRIVE = 2.6
const SPLIT = 2.7
const LOOK_LEFT = 3.9
const LOOK_RIGHT = 4.6
const CHOOSE = 5.4
const TURN = 5.7
const GO = 6.0
const GONE = 7.5
const INK = 7.7
const DONE = 10.3
const DURATION = 10.9

/** 道が わかれる ところ(7画目と 6画目の まじわり あたり) */
const FORK: readonly [number, number] = [66, 73]
/** おかの てっぺん(道が おかを こえて あらわれる ところ) */
const RIDGE: readonly [number, number] = [75, 50]
/** 子の 背(おくでは 小さく、ここでは この大きさ) */
const KID = 36

// 山: まんなかの たかい みね(1画目)と、ひくい 左右の みね(2・3画目)
const PEAK_MID: MountainShape = { top: [26.8, 22], foot: 78, half: 20 }
const PEAK_LEFT: MountainShape = { top: [13.5, 47], foot: 78, half: 14 }
const PEAK_RIGHT: MountainShape = { top: [40.5, 43], foot: 78, half: 14 }

function Mountains({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, easeOut)
  return (
    <>
      <Mountain shape={PEAK_MID} rise={rise} snow={30} />
      <Mountain shape={PEAK_LEFT} rise={rise} />
      <Mountain shape={PEAK_RIGHT} rise={rise} />
    </>
  )
}

/** おか。山の ふもと から 右へ せりあがり、てっぺんは 木の ねもと の あたり */
function Hillside() {
  return (
    <>
      <path d="M-4 76 Q20 71 36 77 Q50 53 70 50 Q95 48 113 57 V101 H-4 Z" fill={shade(PALETTE.grass, 0.08)} />
    </>
  )
}

/** 木。おかの 上の 1本。よこの えだ(4画目)と みき(5画目) */
function RidgeTree({ t }: SceneProps) {
  const trunk = span(t, 0.1, 0.7, backOut)
  const boughs = span(t, 0.4, 0.9, backOut)
  const leaves = span(t, 0.6, 1.1, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="64" cy="50.2" rx={9 * trunk} ry="1.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[64, 50]}>
        <path d="M59 50.4 Q63 47.6 62.2 44 L66.8 44 Q66 47.6 70 50.4 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={5.6} />
      </Layer>
      <Layer scale={boughs} origin={[64, 33]}>
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.8} />
      </Layer>
      <Layer scale={leaves} origin={[64, 33]} rotate={sway * 0.5}>
        <circle cx="46.5" cy="30.6" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="45.4" cy="28.8" r="3.2" fill={PALETTE.leaf} />
        <circle cx="88" cy="26.4" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="86.8" cy="24.8" r="3.2" fill={PALETTE.leaf} />
        <circle cx="64" cy="13" r="6.6" fill={PALETTE.leafDark} />
        <circle cx="62.4" cy="10.8" r="4.6" fill={PALETTE.leaf} />
        <circle cx="75" cy="23.4" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="73.6" cy="21.6" r="3.2" fill={PALETTE.leaf} />
        <circle cx="54" cy="22.6" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="52.8" cy="20.8" r="3.2" fill={PALETTE.leaf} />
      </Layer>
    </>
  )
}

type Pt = readonly [number, number]
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** 道の 1本。from から to へ のびる(grow で 先が のびる)。はば は てまえほど 大きい */
function Trail({ from, to, fromHalf, toHalf, bend, grow }: { readonly from: Pt; readonly to: Pt; readonly fromHalf: number; readonly toHalf: number; readonly bend: number; readonly grow: number }) {
  if (grow <= 0.02) return null
  const end = lerpPt(from, to, grow)
  const half = fromHalf + (toHalf - fromHalf) * grow
  return <TrailShape from={from} end={end} fromHalf={fromHalf} endHalf={half} bend={bend * grow} />
}

function TrailShape({ from, end, fromHalf, endHalf, bend }: { readonly from: Pt; readonly end: Pt; readonly fromHalf: number; readonly endHalf: number; readonly bend: number }) {
  // おく(from)から てまえ(end)へ。ふちの 線と 道の 色を 1本の 太さ で かさねる
  const mid: Pt = [(from[0] + end[0]) / 2 + bend, (from[1] + end[1]) / 2]
  const d = `M${from[0]} ${from[1]} Q${mid[0]} ${mid[1]} ${end[0]} ${end[1]}`
  const w = (endHalf + fromHalf) / 2
  return (
    <>
      <path d={d} fill="none" stroke={PALETTE.pathEdge} strokeWidth={w * 2 + 1.2} strokeLinecap="round" />
      <path d={d} fill="none" stroke={PALETTE.path} strokeWidth={w * 2} strokeLinecap="round" />
    </>
  )
}

/** 道。おかを こえて おりてくる 1本が、わかれ目で 左右の 2本に なる */
function Trails({ t }: SceneProps) {
  const main = span(t, 0.3, 1.0, easeOut)
  const split = span(t, SPLIT, SPLIT + 1.1, easeOut)
  return (
    <>
      <Trail from={RIDGE} to={FORK} fromHalf={1.4} toHalf={3.4} bend={5} grow={main} />
      <Trail from={FORK} to={[39.2, 95.3]} fromHalf={3.4} toHalf={5.6} bend={6} grow={split} />
      <Trail from={FORK} to={[94, 95]} fromHalf={3.4} toHalf={5.6} bend={1} grow={split} />
      {main >= 1 && <circle cx={FORK[0]} cy={FORK[1]} r="3.5" fill={PALETTE.path} />}
    </>
  )
}

/** 主役の 子。おかから おりてくる → 立ちどまって きょろきょろ → 右の 道へ あるく */
function hikerProps(t: number) {
  const coming = walkDepth(t, { from: RIDGE, to: FORK, start: HIKE, end: ARRIVE, build: 'child', height: 22, toHeight: KID })
  const lookL = span(t, LOOK_LEFT, LOOK_LEFT + 0.35, easeOut) * (1 - span(t, LOOK_RIGHT - 0.3, LOOK_RIGHT, easeOut))
  const lookR = span(t, LOOK_RIGHT, LOOK_RIGHT + 0.35, easeOut) * (1 - span(t, CHOOSE - 0.2, CHOOSE + 0.1, easeOut))
  const hop = Math.abs(wave(t - CHOOSE, 0.5)) * 2.2 * during(t, CHOOSE, TURN, 0.1)
  const walking = walk(t, { from: FORK[0], to: 88, start: GO, end: GONE, build: 'child', height: KID, step: KID * 0.34 })
  // 右の 道の かたむき(7画目)に そって、下へ おりていく
  const along = (walking.x - FORK[0]) / (88 - FORK[0])
  const phase = t < ARRIVE ? 'come' : t < TURN ? 'stand' : t < GO ? 'turn' : 'walk'
  const face = phase === 'come' ? 'smile' : t < LOOK_LEFT ? 'surprised' : t < CHOOSE ? 'worried' : 'joy'
  const standPose = {
    rightArm: { swing: 4 + 56 * lookL, bend: 6 + 10 * lookL },
    leftArm: { swing: 4 + 56 * lookR, bend: 6 + 10 * lookR },
  }
  if (phase === 'come') return { ...coming, face, pose: coming.pose, gaze: 0, lift: 0 } as const
  if (phase === 'stand') return { x: FORK[0], y: FORK[1], height: KID, build: 'child', facing: 'front', face, gaze: lookR - lookL, lift: hop, pose: standPose } as const
  if (phase === 'turn') return { x: FORK[0], y: FORK[1], height: KID, build: 'child', face, gaze: 0, lift: hop, pose: {}, ...turnAround(t, TURN, 'front', 'right') } as const
  const y = FORK[1] + (95 - FORK[1]) * 0.8 * along
  return { ...walking, y, height: KID, build: 'child', face, gaze: 0, lift: 0 } as const
}

function Hiker({ t }: SceneProps) {
  const props = hikerProps(t)
  const show = span(t, HIKE - 0.1, HIKE + 0.2)
  if (show <= 0) return null
  const head = personRig(props).world.head
  return (
    <>
      <Layer opacity={show}>
        <Person {...props} look={LOOKS.boy} pack="rucksack" />
      </Layer>
      <Notice x={head[0] + 6} y={head[1] - 5} r={4.4} show={during(t, ARRIVE + 0.2, SPLIT + 1.1, 0.15)} />
      <Question x={head[0] + 7} y={head[1] - 8} show={during(t, LOOK_LEFT, CHOOSE, 0.2)} t={t} />
    </>
  )
}

/** 木の えだの 先に、小鳥が とんできて とまる(のどかさ) */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 2.0, 3.0, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={112 - arrive * 24} y={6 + arrive * 17.6 - Math.sin(arrive * Math.PI) * 6} t={t} flying={!landed} size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Hills />
        <Clouds t={t} at={[[-2, 8, 0.8], [84, 4, 0.7]]} speed={1} />
        <Mountains t={t} />
        <Hillside />
        <Meadow tufts={[6, 20, 52, 100]} />
        <Trails t={t} />
        <RidgeTree t={t} />
        <Songbird t={t} />
        <Hiker t={t} />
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
    { at: 0, label: '山と 木が できる', sound: 'pop' },
    { at: HIKE, label: '子が おかを こえて おりてくる' },
    { at: SPLIT, label: '道が えだの ように ふたつに わかれる', sound: 'pop' },
    { at: LOOK_LEFT, label: '左を 見て、右を 見て「どっち?」' },
    { at: CHOOSE, label: '「こっち!」と きめる', sound: 'pop' },
    { at: GO, label: '右の 道へ あるいていく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '岐 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
