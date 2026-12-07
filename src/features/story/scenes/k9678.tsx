/*
 * 陸(りく): ふねの 上から、土の おかが 見えた。やっと ついた、りく。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … ふねの 帆(ほ)を つるす 上の よこ木
 *   2画目(ノ)    … 風を はらんで ふくらんだ 帆の 下がわ
 *   3画目(丨)    … ふねの マスト(はしら)
 *   4画目(一)    … おかの 上に ある 木の よこに のびた えだ
 *   5画目(丨)    … その 木の みき
 *   6画目(一)    … おかの いちばん 上の 地面
 *   7・8画目     … おかの 土の 中(石ころ・ほった あと)
 *   9・11画目(一) … 土の しましま(そう)
 *   10画目(丨)   … 土の そう を つなぐ 木の ね
 *
 * ながれ
 *   ふねに のった 子が、ながい たびで つかれて しょんぼり(ふう)
 *   → 「はっ」と 見あげる。むこうに 小さな おかが 見える
 *   → ふねが すすむと、土の おかが ぐんぐん もりあがって 大きく なる
 *   → りく だ! と とびはねて よろこぶ(ばんざい) → ほね が ひかって、絵が うすくなり、字「陸」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Canopy, Clouds, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, Sun, type Expression } from '../sceneFigures'

const CHAR = '陸'

/** くぎり の時間(秒) */
const SAIL_IN = 1.8
const SIGH = 2.0
const NOTICE = 3.0
/** おかが ぐんぐん 大きく なる */
const GROW_FROM = 3.4
const GROW_TO = 6.4
const HAPPY = 6.2
const INK = 8.0
const DONE = 11.3
const DURATION = 12

/** すいへいせん と、ふねの かんぱ の たかさ */
const HORIZON = 62
const DECK = 83
/** 子の 立つ ばしょ(へさき の ちかく) */
const KID_X = 30
const KID_HEIGHT = 44
/** はじめ ふねが いる ずれ(左の 外から はいってくる) */
const BOAT_START = -22

const SKY = '#dff1fb'
const SEA = '#7cc4f2'
const SEA_DEEP = '#5eb0e6'
const SOIL = '#c99a62'
const SOIL_DARK = '#a97b46'
const GRASS = '#8bd69a'
const SAIL = '#fff6dc'
const HULL = '#b9533b'
const HULL_TOP = '#d97a54'

/** 海。なみの すじが ふねと はんたいの 向き(左)へ ながれて、すすんでいる ように 見える */
function Sea({ t }: SceneProps) {
  const drift = (t * 7) % 18
  return (
    <>
      <rect x="-2" y={HORIZON} width="113" height={50} fill={SEA} />
      <rect x="-2" y={HORIZON} width="113" height="3" fill={SEA_DEEP} opacity="0.55" />
      <g fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.7">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const row = i % 2
          const x = ((i * 18 - drift - row * 7) % 126) - 10
          const y = 70 + row * 9 + (i % 3) * 8
          return <path key={i} d={`M${x} ${y} q3 -2 6 0 t6 0`} />
        })}
      </g>
    </>
  )
}

/** ふね。マスト(3画目)・よこ木(1画目)・ふくらんだ 帆(2画目) */
function Boat({ t, x, bob }: { readonly t: number; readonly x: number; readonly bob: number }) {
  const flap = wave(t, 1.6) * 0.8
  return (
    <Layer x={x} y={bob}>
      {/* 帆: 風で ふくらむ。したの ふち が 2画目 */}
      <path d={`M19.3 24 L34 22 C${41 + flap} 27 ${38 + flap} 36 28 41 C${35 + flap} 50 ${37 + flap} 62 29 70 L19.3 70 Z`} fill={SAIL} />
      <Bone char={CHAR} n={2} color="#f1e4bf" width={1.4} />
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={2.2} />
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={2.6} />
      {/* マストの てっぺんの 小さな はた */}
      <path d={`M18.4 23.8 L18.4 19.4 L${14 + flap} 21 Z`} fill="#f06a5a" />
      {/* 船体: マストは 船の 中へ のびて、下の はし が 3画目の おわり */}
      <path d="M1 83 L38 83 Q36 93 29 96.4 L10 96.4 Q4 93 1 83 Z" fill={HULL} />
      <path d="M1 83 L38 83 L37.4 85.6 L1.6 85.6 Z" fill={HULL_TOP} />
      <circle cx="12" cy="90" r="1.5" fill="#fff6dc" />
      <circle cx="19" cy="90" r="1.5" fill="#fff6dc" />
      <circle cx="26" cy="90" r="1.5" fill="#fff6dc" />
    </Layer>
  )
}

/** 船ばたで あらう 水しぶき(ふねの すすみを 見せる) */
function Splash({ t, x, show }: { readonly t: number; readonly x: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round">
      <path d={`M${x + 0} ${96.8 + wave(t, 0.7) * 0.4} q4 -3 8 0 t8 0 t8 0 t8 0`} />
      <path d={`M${x + 3} ${99.4} q4 -3 8 0 t8 0 t8 0`} opacity="0.7" />
    </g>
  )
}

/**
 * 土の おか。いちばん 上の 地面が 6画目、木が 4・5画目、土の しましまが 9・11画目。
 * 近づくほど(scale が 1 に なるほど)大きく もりあがる。
 */
function Land({ t }: SceneProps) {
  const near = span(t, GROW_FROM, GROW_TO, easeInOut)
  const seen = span(t, NOTICE - 0.3, NOTICE + 0.5)
  if (seen <= 0) return null
  const scale = mix(t, GROW_FROM, GROW_TO, 0.4, 1, easeInOut)
  // とおい うちは すいへいせん に のって いて、近づくと てまえ へ 出てくる
  const dy = -(1 - near) * 44
  return (
    <Layer opacity={seen} scale={scale} y={dy} origin={[104, 109]}>
      {/* 水ぎわ から 土が もりあがる ぜんたい */}
      <path d="M40 109 L41 90 Q42 62 47 46 Q52 41.6 60 41.8 L88 41.4 Q99 41.4 104 47 L110 52 L110 109 Z" fill={SOIL} />
      {/* 草の 地面(6画目) */}
      <path d="M44.4 47 Q48 41.4 58 41.8 L88 41 Q100 40.8 105 47 L110 52 L110 45 Q104 38.6 90 38.8 L58 39.6 Q47 40 44.4 47 Z" fill={GRASS} />
      {/* 土の そう(9・11画目)と ねっこ(10画目) */}
      <Bone char={CHAR} n={9} color={SOIL_DARK} width={3} />
      <Bone char={CHAR} n={11} color={SOIL_DARK} width={3} />
      <Bone char={CHAR} n={10} color="#8c5b3c" width={2.4} />
      {/* 石ころ(7・8画目) */}
      <Bone char={CHAR} n={7} color="#b78650" width={3.2} />
      <Bone char={CHAR} n={8} color="#b78650" width={3.2} />
      <circle cx="84" cy="82" r="2.6" fill={SOIL_DARK} />
      <circle cx="52" cy="82" r="2" fill={SOIL_DARK} />
      {/* おかの 上の 木: みき 5画目、えだ 4画目 */}
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.4} />
      <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.4} />
      <Canopy x={67} y={9} r={19} grow={span(t, GROW_FROM + 0.6, GROW_FROM + 1.6)} sway={wave(t, 3.2) * 1.2} />
    </Layer>
  )
}

/** りく に 近づくと、小鳥が おかの ほうへ とんでくる */
function Gulls({ t }: SceneProps) {
  const p = span(t, GROW_FROM + 0.6, GROW_TO + 1.2)
  if (p <= 0) return null
  return (
    <>
      <Bird x={112 - p * 40} y={16 + p * 5 + wave(t, 1.1) * 1.4} t={t} flying size={0.8} />
      <Bird x={122 - p * 44} y={24 + p * 3 + wave(t, 1.3, 0.3) * 1.2} t={t + 0.2} flying size={0.65} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const sail = span(t, 0, SAIL_IN, easeOut)
  const boatX = BOAT_START * (1 - sail)
  const bob = wave(t, 2.2) * 0.9 * (0.5 + 0.5 * sail)

  // 子: しょんぼり → 「はっ」→ ゆびさし → ばんざいで ぴょんぴょん
  const looking = span(t, NOTICE - 0.2, NOTICE + 0.3, easeOut)
  const point = span(t, NOTICE + 0.1, NOTICE + 0.6, easeOut) * (1 - span(t, HAPPY - 0.3, HAPPY + 0.3))
  const cheer = span(t, HAPPY - 0.3, HAPPY + 0.3, easeOut)
  const hop = Math.abs(wave(t - HAPPY, 0.6)) * 2.6 * during(t, HAPPY, INK - 0.1, 0.12)
  const face: Expression = t < NOTICE ? 'sad' : t < GROW_FROM + 1.2 ? 'surprised' : t < HAPPY ? 'smile' : 'joy'
  // ふねが ゆれる ので、つかれた 子は ゆらゆら
  const droop = 1 - looking
  const pointTarget: readonly [number, number] = [KID_X + 16 + boatX, DECK - 30 + bob]
  const hang = { swing: 4, bend: 6 }
  const nearArm = mixLimb(mixLimb(hang, { to: pointTarget }, point), { swing: 135, bend: 12 + wave(t, 0.5) * 8 }, cheer)
  const farArm = mixLimb(hang, { swing: 135, bend: 12 + wave(t, 0.5, 0.2) * 8 }, cheer)
  const pose = { leftArm: nearArm, rightArm: farArm, torso: 5 * droop + wave(t, 2.2) * 1.5 * droop, head: 14 * droop - 4 * looking }
  const kid = { x: KID_X + boatX, y: DECK + bob, facing: 'right', height: KID_HEIGHT, look: LOOKS.boy, face, pose, lift: hop } as const
  const head = personRig(kid).world.head

  return (
    <>
      <Layer opacity={ink.picture}>
        <rect x="-2" y="-2" width="113" height={HORIZON + 3} fill={SKY} />
        <Sun t={t} x={96} y={14} r={5.4} />
        <Clouds t={t} at={[[22, 9, 0.8], [66, 20, 0.6]]} speed={1} />
        <Sea t={t} />
        <Land t={t} />
        <Gulls t={t} />
        <Boat t={t} x={boatX} bob={bob} />
        <Person {...kid} />
        {/* ふねの 前の みず: ふねの 下の ぶぶん を すこし かくす */}
        <path d={`M${-2 + boatX} 91.6 q4 2.4 8 0 t8 0 t8 0 t8 0 t8 0 L${38 + boatX} 100 L${-2 + boatX} 100 Z`} fill={SEA} opacity="0.55" />
        <Splash t={t} x={boatX - 2} show={span(t, 0.3, 0.8) * (1 - span(t, SAIL_IN + 0.4, SAIL_IN + 1))} />
        <Sigh x={head[0] - 7} y={head[1] + 5} p={span(t, SIGH, SIGH + 0.8, easeOut)} show={during(t, SIGH, SIGH + 0.8, 0.2)} dir={-1} />
        <Notice x={head[0] + 1} y={head[1] - 9} r={5} show={during(t, NOTICE, NOTICE + 0.9, 0.15) * backOut(span(t, NOTICE, NOTICE + 0.25))} dir={1} />
        <Hearts t={t} x={head[0] - 6} y={head[1] - 6} show={during(t, HAPPY + 0.2, INK - 0.3, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ふねに のった 子', sound: 'pop' },
    { at: SIGH, label: 'ながい たびで つかれて、ふう' },
    { at: NOTICE, label: '「はっ」 むこうに おかが 見える', sound: 'pop' },
    { at: GROW_FROM, label: 'ふねが すすむと、土の おかが もりあがる' },
    { at: HAPPY, label: 'りく だ! ばんざい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '陸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
