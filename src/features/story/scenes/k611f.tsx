/*
 * 感(かんじる): 夜、はなびが どーん。こころに ずしんと ひびいて、きれいだなあ。
 *
 * ほね(画と絵の対応)
 *   咸(1〜9画目)… 夜空に ひらく 大きな はなび(上の ほう いっぱい)。
 *                    7画目の 大きな カーブ は、ひゅーっと あがる はなび と ひろがる 光
 *   心(10〜13画目)… 子の こころ(むね)。ずしんと ゆれて、あたたかい ハートが ひびく
 *                    (字の 心は 絵の 下の ほう。子の むね から したに かけて)
 *
 * ながれ
 *   夜、子が ひとり 空を 見あげて「まだかな」 → ひゅーっと 光が のぼる
 *   → どーん! おおきな はなび。子は びっくりして のけぞる
 *   → むねに ハートが ずしんと ひびく。りょうてを むねに あてて 「きれいだなあ」
 *   → ふたつ めと みっつ めの はなび。 → ほね が ひかって、絵が うすくなり、字「感」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Person, personRig, Meadow, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '感'

/** くぎり の時間(秒) */
const RISE = 1.4
/** 1つめの はなびが ひらく(どーん) */
const BANG = 2.5
/** こころに ひびく */
const THUMP = 3.1
/** 2つめ・3つめ の はなび */
const SECOND = 4.7
const THIRD = 5.5
const INK = 6.6
const DONE = 9.6
const DURATION = 10.3

const GROUND = 96
const KID_X = 54
/** 子の 背(低学年の 体格 の まま) */
const KID_HEIGHT = 44

type Spark = { readonly x: number; readonly y: number; readonly t: number }

/** 1つの はなび。ひらく しゅんかん から、光の つぶが ひろがって、しだれて きえる */
function Burst({ t, at, x, y, r, color, inner }: { readonly t: number; readonly at: number; readonly x: number; readonly y: number; readonly r: number; readonly color: string; readonly inner: string }) {
  const p = span(t, at, at + 1.7)
  if (p <= 0 || p >= 1) return null
  const out = easeOut(Math.min(1, p * 1.6))
  const fade = Math.max(0, 1 - Math.max(0, p - 0.45) / 0.55)
  // しだれ: ひろがった あと、光が ゆっくり 下へ おちる
  const droop = Math.max(0, p - 0.35) * Math.max(0, p - 0.35) * 16
  const flash = Math.max(0, 1 - p * 7)
  const rays = 20
  const sparks: Spark[] = []
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2
    const len = i % 2 === 0 ? 1 : 0.7
    sparks.push({ x: x + Math.cos(a) * r * out * len, y: y + Math.sin(a) * r * out * len + droop, t: i })
  }
  const core: Spark[] = []
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.4
    core.push({ x: x + Math.cos(a) * r * 0.45 * out, y: y + Math.sin(a) * r * 0.45 * out + droop * 0.6, t: i })
  }
  return (
    <g opacity={fade}>
      <circle cx={x} cy={y} r={r * 1.1 * flash} fill="#ffffff" opacity={0.55 * flash} />
      {sparks.map((s) => (
        <g key={s.t}>
          {/* 光の しっぽ: すこし うちがわ に うすい つぶ */}
          <circle cx={x + (s.x - x) * 0.82} cy={y + (s.y - y) * 0.82} r={0.9} fill={color} opacity={0.5} />
          <circle cx={s.x} cy={s.y} r={2} fill={color} />
        </g>
      ))}
      {core.map((s) => (
        <circle key={s.t} cx={s.x} cy={s.y} r={1.5} fill={inner} />
      ))}
    </g>
  )
}

/** ひゅーっと のぼる 光の たま。のぼった さきで はなびに なる */
function Rocket({ t, at, x, fromY, toY }: { readonly t: number; readonly at: number; readonly x: number; readonly fromY: number; readonly toY: number }) {
  const p = span(t, at, at + 1.05)
  if (p <= 0 || p >= 1) return null
  const y = fromY + (toY - fromY) * p
  const tail = Math.min(14, (y - toY) * 0.8)
  return (
    <g>
      <path d={`M${x} ${y} L${x + Math.sin(p * 20) * 0.8} ${y + tail}`} stroke="#ffe9a8" strokeWidth="1.2" strokeLinecap="round" opacity={0.7} />
      <circle cx={x} cy={y} r={1.6} fill="#fff3c4" />
    </g>
  )
}

/** むねの ハート。ずしん ずしん と ひびいて、輪が ひろがる */
function HeartBeat({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const born = span(t, THUMP, THUMP + 0.35, backOut)
  if (born <= 0) return null
  const beat = Math.max(0, wave(t - THUMP, 0.7)) * 0.28
  const size = Math.max(0, born) * (0.9 + beat)
  const k = 1.2 * size
  const rings = [0, 0.35].map((offset) => {
    const p = ((t - THUMP + offset * 0.7) % 0.7) / 0.7
    return { p, offset }
  })
  const show = during(t, THUMP, INK - 0.1, 0.25)
  return (
    <g opacity={show}>
      {rings.map(({ p, offset }) => (
        <circle key={offset} cx={x} cy={y} r={3 + p * 11} fill="none" stroke="#ff7a8e" strokeWidth="1" opacity={(1 - p) * 0.7} />
      ))}
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <path d="M0 4.6 C-8 -0.6 -4.6 -6.4 0 -2.6 C4.6 -6.4 8 -0.6 0 4.6 Z" fill="#ef4f6c" />
        <path d="M-3.4 -2.6 C-4.4 -1.4 -4.2 -0.4 -3.4 0.4" fill="none" stroke="#ffb3c0" strokeWidth="0.9" strokeLinecap="round" />
      </g>
    </g>
  )
}

/** 子の ようす。「まだかな」→ びっくり → むねに りょうて → にっこり */
function kidAt(t: number) {
  const bangP = span(t, BANG, BANG + 0.25, easeOut)
  const settle = span(t, BANG + 0.25, THUMP + 0.4, easeInOut)
  // どーん の とき うしろへ のけぞり、すこし もどる
  const lean = -7 * bangP * (1 - settle * 0.8)
  const chestHands = span(t, THUMP, THUMP + 0.5, easeInOut)
  const look = (): number => {
    if (t < RISE) return mix(t, 0.4, RISE, 0.2, 0.2)
    // 光を 目で おう: のぼる あいだ 上を 見あげて いく
    return -1 * span(t, RISE, BANG - 0.3)
  }
  const gazeY = t < BANG + 1.8 ? look() : mix(t, SECOND - 0.3, THIRD + 0.3, -1, -0.6)
  const face: Expression = t < RISE ? 'normal' : t < BANG ? 'normal' : t < THUMP ? 'surprised' : t < INK + 0.5 ? 'joy' : 'smile'
  const hang = { swing: 6, bend: 8 }
  // どーん で りょうて が ぱっと ひらく → むねへ
  const startle = { swing: 28, bend: 14 }
  const armIn = (side: -1 | 1) => ({ to: [KID_X + side * 2.5, 77.5] as const, depth: 5 })
  const base = mixLimb(hang, startle, bangP * (1 - settle))
  const pose: PersonPose = {
    leftArm: mixLimb(base, armIn(1), chestHands),
    rightArm: mixLimb(base, armIn(-1), chestHands),
    torso: 0,
    head: -4 * span(t, RISE, BANG - 0.2) + 3 * settle,
  }
  return { x: KID_X, y: GROUND, facing: 'front' as const, height: KID_HEIGHT, lean, pose, face, gazeY }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const pop = span(t, 0.2, 0.7, backOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} moon={[94, 12]} moonPhase="crescent" />
        <Rocket t={t} at={RISE} x={72} fromY={94} toY={28} />
        <Burst t={t} at={BANG} x={72} y={28} r={26} color="#ffd24a" inner="#fff3c4" />
        <Rocket t={t} at={SECOND - 0.9} x={26} fromY={94} toY={38} />
        <Burst t={t} at={SECOND} x={26} y={38} r={20} color="#ff7aa8" inner="#ffd6e4" />
        <Rocket t={t} at={THIRD - 0.9} x={90} fromY={94} toY={42} />
        <Burst t={t} at={THIRD} x={90} y={42} r={18} color="#7cc4f2" inner="#d6f0ff" />
        <Meadow tufts={[8, 100]} />
        <Layer scale={Math.max(0, pop)} origin={[KID_X, GROUND]} opacity={span(t, 0.2, 0.45)}>
          <Person {...kid} look={LOOKS.little} />
          <HeartBeat t={t} x={head[0]} y={head[1] + 19} />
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
    { at: 0, label: '夜、子が 空を 見あげる', sound: 'pop' },
    { at: RISE, label: 'ひゅーっと 光が のぼる' },
    { at: BANG, label: 'どーん! はなびが ひらく', sound: 'pop' },
    { at: THUMP, label: 'こころに ずしんと ひびく' },
    { at: SECOND, label: 'つぎの はなびも きれいだなあ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '感 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
