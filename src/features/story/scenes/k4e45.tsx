/*
 * 久(ひさしい): とおくへ いった ともだちが、ながい みちを あるいて、ひさしぶりに かえってきた。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … おかの うえに ななめに のびた 木(ずっと まっていた 木)
 *   2画目      … とおくの おかを こえて ぐるっと まがり、てまえへ おりてくる ながい みち
 *   3画目      … みぎの おかの なだらかな すそ(ともだちを まつ 子の うしろ)
 *
 * ながれ
 *   おかと 木と みちが できる → 女の子が みちの さきを みて まっている(さびしそう)
 *   → つかれた ともだちが ひだりから あるいてくる(あせ・おもい にもつ)
 *   → 女の子が 気づいて はしりより、ふたり とも にっこり(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「久」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, LOOKS, Notice, PALETTE, Person, personRig, run, Sigh, Sweat, walk } from '../sceneFigures'

const CHAR = '久'

/** くぎり の時間(秒) */
const WALK_START = 1.3
const WALK_END = 4.3
const NOTICE = 3.7
const RUN_START = 4.1
const RUN_END = 5.0
const INK = 6.8
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** ともだち が たちどまる x と、女の子 が まっている x */
const FRIEND_STOP = 33
const GIRL_WAIT = 74
const GIRL_MEET = 53

const HILL_GREEN = '#7fc58a'
const HILL_SHADE = '#6ab478'
const ROAD = '#e8cf9c'

/** おか・木・みち。ほね の 線に そって 描く */
function Land({ t }: SceneProps) {
  const hills = span(t, 0, 0.5, easeOut)
  const tree = span(t, 0.2, 0.8, backOut)
  const road = span(t, 0.4, 1.4, easeInOut)
  return (
    <>
      {/* ひだりの おかの もりあがり(木が たっている ところ) */}
      <Layer scaleY={hills} origin={[22, 96]}>
        <ellipse cx="20" cy="64" rx="26" ry="9" fill={HILL_SHADE} />
        <path d="M-6 96 L-6 64 Q20 52 48 66 L56 96 Z" fill={HILL_GREEN} />
      </Layer>
      {/* みぎの おか: 3画目 が その すそ(おかの せんぷくの せん) */}
      <Layer scaleY={hills} origin={[80, 96]}>
        <path d="M54 56 Q70 66 92 90 Q101 94 109 94 L109 96 L50 96 Z" fill={HILL_SHADE} opacity="0.85" />
        <Bone char={CHAR} n={3} color={HILL_GREEN} width={5} />
      </Layer>
      {/* 木: 1画目 が みき。おか の うえから ななめに のびる */}
      <Layer scale={tree} origin={[20.5, 55.3]}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={4.6} />
        <Canopy x={43} y={9} r={13} grow={span(t, 0.5, 1.1)} sway={wave(t, 3.4) * 1.2} />
      </Layer>
      {/* ながい みち: おか の むこうから ぐるっと まわって てまえへ */}
      <Bone char={CHAR} n={2} color={ROAD} width={4.4} to={road} />
    </>
  )
}

/** 女の子: みちの さきを みて まつ → 気づく → かけよる → にっこり */
function Girl({ t }: SceneProps) {
  const run1 = run(t, { from: GIRL_WAIT, to: GIRL_MEET, start: RUN_START, end: RUN_END, build: 'child', height: 44 })
  const waiting = t < RUN_START
  const happy = t >= RUN_END - 0.2
  const face = happy ? 'joy' as const : t >= NOTICE ? ('surprised' as const) : ('worried' as const)
  // まっている あいだ は 左(みちの さき)を みて、ためいき
  const pose = waiting ? { leftArm: { swing: 4, bend: 8 }, rightArm: { swing: 4, bend: 8 }, head: 2 } : run1.pose
  const placed = waiting ? { x: GIRL_WAIT, facing: 'left' as const, lift: 0 } : run1
  const person = { ...placed, y: GROUND, build: 'child' as const, height: 44, look: LOOKS.girl, face, pose }
  const head = personRig(person).world.head
  return (
    <>
      <Person {...person} />
      <Sigh x={head[0] - 4} y={head[1] + 3} p={span(t, 1.6, 2.6, easeOut)} show={during(t, 1.6, 2.8, 0.25)} />
      <Notice x={head[0]} y={head[1]} r={7} show={during(t, NOTICE, NOTICE + 0.7, 0.12)} />
      <Hearts t={t} x={(GIRL_MEET + FRIEND_STOP) / 2 + 2} y={head[1] - 8} show={span(t, RUN_END, RUN_END + 0.4) * during(t, RUN_END, INK + 0.4, 0.3)} />
    </>
  )
}

/** ともだち: おもい にもつ を せおい、へとへとで あるいてきて、ほっと にっこり */
function Friend({ t }: SceneProps) {
  const w = walk(t, { from: -22, to: FRIEND_STOP, start: WALK_START, end: WALK_END, build: 'teen', height: 51, armSwing: 14 })
  const arrived = t >= WALK_END
  const face = t >= RUN_START + 0.5 ? 'joy' as const : arrived || t >= NOTICE ? ('smile' as const) : ('sad' as const)
  const walking = t < WALK_END
  const pose = walking ? { ...w.pose, torso: 6, head: 7 } : { leftArm: { swing: 6, bend: 10 }, rightArm: { swing: -8, bend: 20 }, head: -3 }
  const person = { ...w, y: GROUND, look: { ...LOOKS.student, hat: 'cap' as const }, pack: 'rucksack' as const, face, pose }
  const head = personRig(person).world.head
  return (
    <>
      <Person {...person} />
      <Sweat t={t} x={head[0] - 7} y={head[1] - 6} show={during(t, WALK_START + 0.3, WALK_END - 0.3, 0.3)} dir={-1} />
    </>
  )
}

/** にぎやかし: とおくを とぶ 小鳥 */
function FarBird({ t }: SceneProps) {
  const p = span(t, 1.8, 6.5)
  return <Bird x={112 - p * 70} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Land t={t} />
        <FarBird t={t} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.2)}>
          <Friend t={t} />
        </Layer>
        <Girl t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おかと 木と ながい みちが できる', sound: 'pop' },
    { at: 0.9, label: '女の子が みちの さきを みて まっている' },
    { at: WALK_START, label: 'つかれた ともだちが あるいてくる' },
    { at: NOTICE, label: '気づいて かけよる', sound: 'pop' },
    { at: RUN_END, label: 'ひさしぶり! にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '久 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
