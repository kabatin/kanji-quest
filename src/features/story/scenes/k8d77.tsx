/*
 * 起(おきる): ねていた 子が、ぱっと おきて はしりだす。
 *
 * ほね(画と絵の対応)
 *   走(1〜7画目) … はしりだした 子。あたまから あしまで が 左がわ いっぱいに のびる
 *   己(8〜10画目) … (絵の 点は とくに 作らない。朝日が のぼる 右がわ に あたる。字の 画は <Ink> が書く)
 *   → 子が「おきて はしる」ことで 走、おきあがる ことで 起 の 意味に なる
 *
 * ながれ
 *   よる、子が くさはらで ぐうぐう ねている → 朝日が のぼり、小鳥が とんできて ちゅんちゅん
 *   → 子が 目を さまして ぱっと おきあがる → すっくと 立って にっこり
 *   → はしりだす(つちけむり) → ほね が ひかって、絵が うすくなり、字「起」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixPose, Notice, Person, personRig, posture, run, lieDown, type Expression, type Placement } from '../sceneFigures'

const CHAR = '起'

/** くぎり の時間(秒) */
const BIRD = 1.9
/** 目を さまして おきあがる */
const WAKE = 3.5
/** すわった まま びっくり → 立つ */
const STAND = 4.1
const RUN = 4.8
const RUN_END = 6.5
const INK = 6.9
const DONE = 9.7
const DURATION = 10.3

const GROUND = 96
/** ねている 子の こし の x。ねころぶ と あたま は 左へ のびる */
const HIP_X = 40
const KID = 44
/** かけだして とまる ばしょ */
const GOAL_X = 92

/** 子の 場所と かっこう。1人 を 1か所 で 描く(ねる → すわる → 立つ → はしる) */
function kidAt(t: number): Placement & { readonly face: Expression } {
  if (t < WAKE) {
    const bed = lieDown({ x: HIP_X, y: GROUND, build: 'child', height: KID, headTo: 'left' })
    const breath = wave(t, 1.8) * 0.6
    return { ...bed, lift: bed.lift + breath * 0.3, face: t > WAKE - 0.5 ? 'sleepy' : 'closed' }
  }
  const sit = { facing: 'right', pose: posture('sitFloor', 'right') } as const
  const up = span(t, STAND, STAND + 0.35, easeInOut)
  if (t < RUN) {
    // すわる(うでを うしろへ ついて おきあがった かっこう)→ 立つ
    const pose = up <= 0 ? sit.pose : mixPose(sit.pose, posture('stand', 'right'), up)
    return { x: HIP_X, y: GROUND, build: 'child', height: KID, facing: 'right', pose, face: t < STAND ? 'surprised' : 'smile' }
  }
  const r = run(t, { from: HIP_X, to: GOAL_X, start: RUN, end: RUN_END, build: 'child', height: KID })
  // とまったら うれしくて ぴょん と 1回 はねる
  const hop = Math.sin(span(t, RUN_END, RUN_END + 0.45) * Math.PI) * 3
  return { ...r, y: GROUND, lift: r.lift + hop, face: 'joy' }
}

/** 朝日: 右の おかの うしろから のぼる。ひかりの わ が ひろがる */
function Sunrise({ t }: SceneProps) {
  const rise = span(t, 0.4, 3.2, easeOut)
  const y = mix(t, 0.4, 3.2, 74, 16, easeOut)
  return (
    <g opacity={rise}>
      <circle cx="90" cy={y} r={11 + rise * 3} fill="#ffe9a6" opacity={0.45} />
    </g>
  )
}

/** ねている あいだの「ぐうぐう」 */
function Snore({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, 0.7, WAKE - 0.2, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#7a8bd6" fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={x - p * 9 + Math.sin(p * 7) * 1.2} y={y - p * 13} fontSize={4.2 + i * 1.2 + p * 2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

/** 小鳥: とんできて、ちかくの 地面に とまり、ちゅんちゅん。子が はしりだすと とびたつ */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, BIRD, BIRD + 0.9, easeOut)
  if (arrive <= 0) return null
  const leave = span(t, RUN + 0.1, RUN + 1.0)
  const flying = arrive < 1 || leave > 0
  const hop = !flying ? Math.abs(wave(t, 0.7)) * 0.9 : 0
  const x = 118 - arrive * 40 + leave * 30
  const y = 10 + arrive * 76 - Math.sin(arrive * Math.PI) * 9 - leave * 40 - hop
  const note = during(t, BIRD + 1.0, WAKE + 0.3, 0.25)
  const nx = 74 - wave(t, 1.2) * 1.2
  const ny = 80 - ((t * 5) % 6)
  return (
    <>
      <Bird x={x} y={y} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} />
      <g opacity={note} fill="#f07f9e">
        <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
        <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" />
        <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" />
      </g>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0.3, 3.2, 2, 0)} sun={[90, mix(t, 0.4, 3.2, 74, 16, easeOut)]} moon={null} clouds={[[-4, 36, 1]]} tufts={[8, 56, 78, 100]} />
        <Sunrise t={t} />
        <Songbird t={t} />
        <Person {...kid} look={{ ...LOOKS.boy }} />
        <Snore t={t} x={head[0] - 9} y={head[1] - 4} />
        <Notice x={head[0]} y={head[1]} r={5} show={during(t, WAKE, WAKE + 0.6, 0.15)} />
        <Dust x={HIP_X - 4} y={GROUND + 1} p={span(t, RUN, RUN + 0.7)} reach={12} />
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
    { at: 0, label: 'よる、子が ぐうぐう ねている', sound: 'pop' },
    { at: BIRD, label: '朝日が のぼり、小鳥が ちゅんちゅん' },
    { at: WAKE, label: '子が ぱっと おきる', sound: 'pop' },
    { at: RUN, label: 'はしりだす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '起 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
