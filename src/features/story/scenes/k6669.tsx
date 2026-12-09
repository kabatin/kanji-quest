/*
 * 晩(ばん): お日さまが しずんで、あそんでいた子が 家に かえる。ゆうがた の「ばん」。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日) … やまに しずんでいく お日さま(まるい 日が、かこみ の 日 に 重なる)
 *   5〜11画目(免) … かえってきた 子(あたま の うえ から あし の あたり)
 *   12画目        … 子が かえっていく 家(かべ と ゆか の かこみ)
 *
 * ながれ
 *   子が ひろっぱで ぴょんぴょん あそぶ → お日さまが やまに しずみ、空が ゆうやけに なる
 *   → 子が 気づいて「あっ」→ 家の ほうへ むきを かえて あるいていく
 *   → 家に ついて まどに あかり が ともる。子は にっこり「ただいま」
 *   → ほね が ひかって、絵が うすくなり、字「晩」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, byTime, House, LOOKS, mixColor, mixLimb, PALETTE, Person, Sun, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '晩'

/** くぎり の時間(秒) */
const NOTICE = 2.9
const TURN = 3.7
const WALK_START = 4.2
const ARRIVE = 6.2
const LIGHT = 6.0
/** 「ただいま」 */
const HELLO = 6.5
const INK = 7.6
const DONE = 10.8
const DURATION = 11.6

const GROUND = 95
const PLAY_X = 52
const HOME_X = 71
const HEIGHT = 44
/** 家(かべ の 下 は 地面 の すこし うえ) */
const HOUSE = { x: 94, y: 92, width: 22 } as const
/** お日さま の 場所。1〜4画目の「日」の まんなか あたり へ しずむ */
const SUN_X = 25
const SUN_R = 11

/** お日さま: たかい ところ から、やま の うしろ へ ゆっくり しずむ。しずむほど 赤く */
function Sinking({ t }: SceneProps) {
  const down = span(t, 1.0, NOTICE + 2.4, easeInOut)
  const y = mix(t, 1.0, NOTICE + 2.4, 20, 60, easeInOut)
  const color = mixColor(PALETTE.sun, '#ff7a3a', down)
  return (
    <>
      <Sun t={t} x={SUN_X} y={y} r={SUN_R} color={color} rays={1 - down * 0.8} />
      {/* やま: お日さま の まえ に かぶさって、下を かくす */}
      <path d="M-4 101 L-4 68 Q8 60 22 61 Q38 62 46 80 L50 101 Z" fill={mixColor(PALETTE.leaf, '#3a6a52', down)} />
      <path d="M-4 101 L-4 82 Q14 74 30 82 Q40 86 48 90 L50 101 Z" fill={mixColor(PALETTE.leafDark, '#2b5242', down)} opacity="0.7" />
    </>
  )
}

/** 子の 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: PLAY_X, to: HOME_X, start: WALK_START, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 14 })
  const arrived = t >= ARRIVE
  // あそんでいる: まえむき で ぴょんぴょん、りょうて を ふる
  const playing = t < NOTICE
  const hop = playing ? Math.abs(wave(t, 0.5)) * 3.2 * span(t, 0.4, 0.7) : 0
  const swing = wave(t, 0.5)
  const play: PersonPose = { rightArm: { swing: 110 + swing * 30, bend: 14 }, leftArm: { swing: 110 - swing * 30, bend: 14 } }
  if (playing) return { ...walking, x: PLAY_X, y: GROUND, facing: 'front' as const, squash: 1, lift: hop, pose: play, face: 'joy' as Expression, gaze: 0, head: 0 }
  if (t < TURN) {
    // 気づいて、お日さま の ほう(左うえ)を 見上げる
    const look = turnAround(t, NOTICE, 'front', 'left')
    return { ...walking, x: PLAY_X, y: GROUND, ...look, lift: 0, pose: { torso: -3, head: -10 }, face: 'surprised' as Expression, gaze: 0, head: 0 }
  }
  if (t < WALK_START) {
    const look = turnAround(t, TURN, 'left', 'right')
    return { ...walking, x: PLAY_X, y: GROUND, ...look, lift: 0, pose: { head: 4 }, face: 'worried' as Expression, gaze: 0, head: 0 }
  }
  if (!arrived) return { ...walking, y: GROUND, squash: 1, lift: 0, pose: { ...walking.pose, torso: 4 }, face: (t < ARRIVE - 0.8 ? 'worried' : 'smile') as Expression, gaze: 0, head: 0 }
  // ついた: 手を ふって「ただいま」
  const wave2 = span(t, HELLO, HELLO + 0.3, easeOut)
  const hello = mixLimb({ swing: 3, bend: 8 }, { swing: 112, bend: 45 + wave(t, 0.45) * 14 }, wave2)
  return { ...walking, y: GROUND, squash: 1, lift: 0, pose: { leftArm: hello, rightArm: { swing: 3, bend: 8 } } as PersonPose, face: 'joy' as Expression, gaze: 0, head: 0 }
}

/** 空を とんで ねぐら へ かえる ことり(日ぐれ の しるし) */
function HomeBird({ t }: SceneProps) {
  const p = span(t, NOTICE, ARRIVE + 0.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 80} y={30 - p * 14 + Math.sin(p * 11) * 1.2} t={t} flying facing="right" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const dusk = mix(t, 1.0, NOTICE + 2.2, 0, 1)
  const light = span(t, LIGHT, LIGHT + 0.7, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const glow = byTime(dusk, '#ffffff', '#ffe29a', '#ffe29a')
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} time={dusk} clouds={[[70, 20, 0.8], [96, 34, 0.7]]} tufts={[8, 40, 66, 100]} />
        <Sinking t={t} />
        <HomeBird t={t} />
        <House {...HOUSE} grow={span(t, 0.2, 0.9, backOut)} light={light} />
        {/* まどの あかり が 外へ ひろがる */}
        <ellipse cx={HOUSE.x + 6} cy={HOUSE.y - 4} rx={9 * light} ry={7 * light} fill={glow} opacity={0.22 * light} />
        <Layer opacity={span(t, 0.3, 0.7)}>
          <Person {...kid} look={LOOKS.boy} build="child" height={HEIGHT} />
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
    { at: 0, label: '子が ひろっぱで あそぶ', sound: 'pop' },
    { at: 1.0, label: 'お日さまが しずんでいく' },
    { at: NOTICE, label: '「あっ、ひが くれる」' },
    { at: WALK_START, label: '家へ かえる' },
    { at: LIGHT, label: '家に あかり。「ただいま」', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '晩 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
