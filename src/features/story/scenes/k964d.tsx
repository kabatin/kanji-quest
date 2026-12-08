/*
 * 降(おりる): ハイキングの かえり、子どもが おかの 上から とことこ おりる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(阝) … おか(左がわ の たかい ところ)。画の線 は おかの ふち に だいたい あたる
 *   4〜6画目(夂) … あしを したに むけて あるきだす ところ(おかを おりる 足)
 *   7〜9画目     … おりきった あとの 子の まわり(うでを ひろげて よろこぶ)
 *   10画目(丨)   … おりきった 子の からだ(あたま から あし まで)
 *
 * ながれ
 *   おかの 上を、つかれた 子が とぼとぼ あるいてくる(あせ・ためいき)
 *   → ふもとに 家の えんとつから けむり。「はっ」と 気づいて にこにこ
 *   → おかの 坂を とことこ おりる(足は したへ したへ)
 *   → ふもとに ついて、りょうてを あげて ばんざい
 *   → ほね が ひかり、絵が うすくなって 字「降」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, House, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, posture, Sigh, Sweat, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '降'

/** くぎり の時間(秒) */
const COME = 0.6
const TOP = 2.4
/** 家の けむり に 気づく */
const NOTICE = 2.5
const DOWN = 3.2
const ARRIVE = 6.2
const CHEER = 6.9
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

/** おかの 上(たいら)・ふもと の 地面 */
const TOP_Y = 62
const FOOT_Y = 96
/** おかを おりはじめる x と、おりきる x */
const SLOPE_FROM = 14
const SLOPE_TO = 60
/** 子が おりきって 立つ x(10画目 の 線の x) */
const STAND_X = 67.7
const HEIGHT = 44

/** おかの 表面 の たかさ(子の 足は これに のる) */
function ground(x: number): number {
  const k = Math.min(1, Math.max(0, (x - SLOPE_FROM) / (SLOPE_TO - SLOPE_FROM)))
  return TOP_Y + (FOOT_Y - TOP_Y) * (k * k * (3 - 2 * k))
}

/** おかの かたち。上は たいら、右へ なだらかに さがって のはらに つづく */
function hillPath(): string {
  const points: string[] = []
  for (let x = -6; x <= 116; x += 4) points.push(`${x} ${ground(x).toFixed(1)}`)
  return `M-6 110 L${points.join(' L')} L116 110 Z`
}

/** 坂みち(つちの みち)。おかの 表面 より 少し 上に のせる */
function trailPath(): string {
  const points: string[] = []
  for (let x = -6; x <= SLOPE_TO + 4; x += 4) points.push(`${x} ${(ground(x) + 0.4).toFixed(1)}`)
  return `M${points.join(' L')}`
}

/** とおくに かすむ、もっと たかい おか(うしろ) */
function FarHill() {
  return <path d="M-8 70 Q-6 32 10 30 Q24 30 34 52 Q42 64 50 70 Z" fill="#cfe8bd" />
}

function Hill() {
  return (
    <>
      <path d={hillPath()} fill="#b9e08f" />
      <path d={trailPath()} fill="none" stroke={PALETTE.dust} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

/** ふもとの 家。えんとつ から けむり が ふわふわ のぼる(ごはんの しるし) */
function Home({ t }: SceneProps) {
  const grow = span(t, 0.3, 0.9)
  const smoke = span(t, 0.9, 1.2)
  return (
    <>
      <Layer scale={Math.max(0, backOut(grow))} origin={[100, 96]}>
        <rect x="103" y="76.5" width="3.4" height="6" fill="#a05a43" />
      </Layer>
      <House x={100} y={96} width={16} grow={grow} light={span(t, NOTICE, NOTICE + 0.6)} />
      {smoke > 0 && (
        <g opacity={smoke}>
          {[0, 0.8, 1.6].map((offset) => {
            const p = ((t + offset) % 2.4) / 2.4
            return <circle key={offset} cx={104.7 - p * 2 + Math.sin(p * 6) * 1.2} cy={75.5 - p * 18} r={1.6 + p * 2.6} fill="#ffffff" stroke="#dfe6ee" strokeWidth="0.5" opacity={0.95 * (1 - p)} />
          })}
        </g>
      )}
    </>
  )
}

/** 子の 場所と かっこう。おかの 上 → 立ちどまる → 坂 → ふもと → ばんざい */
function kidAt(t: number): Placement & { readonly face: 'sleepy' | 'worried' | 'surprised' | 'joy' | 'smile' } {
  const tired = walk(t, { from: -14, to: SLOPE_FROM, start: COME, end: TOP, build: 'child', height: HEIGHT, armSwing: 10 })
  const down = walk(t, { from: SLOPE_FROM, to: STAND_X, start: DOWN, end: ARRIVE, build: 'child', height: HEIGHT, step: HEIGHT * 0.34 })
  const plan = t < DOWN - 0.01 ? tired : down
  const base = { ...plan, y: ground(plan.x) }

  if (t < NOTICE) {
    // つかれて、うなだれて あるく
    return { ...base, pose: { ...plan.pose, torso: 6, head: 10 }, face: t < TOP ? 'sleepy' : 'worried' }
  }
  if (t < ARRIVE) {
    // 立ちどまって「はっ」→ ゆびさして にこにこ → あるきだす
    const point = span(t, NOTICE + 0.2, NOTICE + 0.55, easeOut) * (1 - span(t, DOWN, DOWN + 0.3))
    const arm = mixLimb(plan.pose.leftArm ?? { swing: 3, bend: 8 }, { swing: 82, bend: 6 }, point)
    return { ...base, pose: { ...plan.pose, leftArm: arm, head: -4 * point }, face: t < NOTICE + 0.5 ? 'surprised' : 'joy' }
  }
  // ふもと: こちらを むいて、りょうてを あげる
  const turn = turnAround(t, ARRIVE + 0.1, 'right', 'front')
  const cheer = span(t, CHEER - 0.4, CHEER + 0.3, backOut)
  const hop = Math.abs(wave(t - CHEER, 0.6)) * 2.2 * during(t, CHEER, INK + 1.2, 0.2)
  const banzai: PersonPose = posture('banzai', 'front')
  const calm: PersonPose = { leftArm: { swing: 6, bend: 6 }, rightArm: { swing: 6, bend: 6 } }
  const pose: PersonPose = {
    leftArm: mixLimb(calm.leftArm ?? { swing: 6, bend: 6 }, banzai.leftArm ?? { swing: 150, bend: 10 }, cheer),
    rightArm: mixLimb(calm.rightArm ?? { swing: 6, bend: 6 }, banzai.rightArm ?? { swing: 150, bend: 10 }, cheer),
  }
  return { ...base, x: STAND_X, y: FOOT_Y, ...(t < ARRIVE + 0.1 ? {} : turn), pose: t < ARRIVE + 0.1 ? down.pose : pose, lift: hop, face: 'joy' }
}

/** おかの 上を とんでいく 小鳥(にぎやかし) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 3.6, 7.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={112 - p * 130} y={16 + Math.sin(p * 5) * 2.5} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: HEIGHT })
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const tiredShow = during(t, COME + 0.5, TOP + 0.3, 0.25)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 13]} clouds={[[40, 12, 0.8]]} tufts={[70, 84, 112]} />
        <Layer scaleY={mix(t, 0, 0.6, 0.4, 1, backOut)} origin={[20, 100]}>
          <FarHill />
          <Hill />
        </Layer>
        <Layer opacity={span(t, 0.5, 0.9)}>
          <Flower x={26} y={ground(26) + 1} grow={span(t, 0.7, 1.2)} />
          <Flower x={40} y={ground(40) + 4} grow={span(t, 0.8, 1.3)} color="#ffd24a" />
        </Layer>
        <Home t={t} />
        <Person
          {...kid}
          build="child"
          height={HEIGHT}
          look={LOOKS.girl}
          pack="rucksack"
        />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={tiredShow} />
        <Sigh x={head[0] - 3} y={head[1] + 6} p={span(t, TOP - 0.7, TOP + 0.3, easeOut)} show={during(t, TOP - 0.7, TOP + 0.3, 0.15)} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
        <Songbird t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'おかが できる', sound: 'pop' },
    { at: COME, label: 'ハイキングの かえり。つかれた 子が おかの 上を あるく' },
    { at: NOTICE, label: 'ふもとの 家の けむりに 気づく', sound: 'pop' },
    { at: DOWN, label: 'とことこ おかを おりる' },
    { at: ARRIVE, label: 'ふもとに ついて ばんざい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '降 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
