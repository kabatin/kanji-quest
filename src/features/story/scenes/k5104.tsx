/*
 * 億(おく): こどもが 夜空を 見あげて、かぞえきれない 星を おもう。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻)  … 夜空を 見あげる こども(2画目 = からだ と あし。1画目 = のばした うで と 見あげる 線)
 *   3〜6画目       … 空の たかい ところに ひかる 大きな 星
 *   7〜11画目(日)  … 「おもい」の ふきだし(中に 星と ハート)
 *   12〜15画目(心) … 足もとの 池。空の 星が うつって ゆれる
 *
 * ながれ
 *   夜に なる → こどもが あるいてきて 空を 見あげる → 星を ゆびさして 「いち、に、さん…」と かぞえる
 *   → 星が どんどん ふえて、かぞえきれない(こまった顔 と「?」)
 *   → あたまの 上に ふきだし。星と ハートを おもいうかべて にっこり → 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「億」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, PALETTE, Person, personRig, Pond, Question, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '億'

/** くぎり の時間(秒) */
const WALK_START = 0.9
const WALK_END = 2.1
/** 星を かぞえはじめる */
const COUNT = 2.5
/** 星が どんどん ふえる */
const BURST = 4.4
/** こまって「?」 */
const WORRY = 5.2
/** ふきだし(おもいうかべる) */
const THINK = 6.1
/** 大よろこび */
const JOY = 7.2
const INK = 8.2
const DONE = 11.0
const DURATION = 12

const GROUND = 96
const KID_X = 26.3
const KID_HEIGHT = 44

/** かぞえる 星(ゆびさす じゅんばん)。空の たかい ところに ならぶ */
const COUNTED: readonly (readonly [number, number])[] = [
  [44, 22],
  [58, 11],
  [72, 20],
  [86, 9],
  [96, 30],
]
/** 1つ かぞえる のに かかる 時間 */
const COUNT_STEP = 0.4

/** かぞえきれない 星。空に ばらまく(乱数は つかわない ので、場所を 書いておく) */
const CROWD: readonly (readonly [number, number])[] = [
  [38, 8], [50, 18], [64, 6], [78, 12], [92, 18], [100, 38], [36, 30], [48, 36], [56, 26], [66, 32],
  [80, 30], [90, 40], [102, 22], [42, 14], [70, 14], [84, 22], [60, 40], [74, 40], [96, 6], [34, 20],
  [52, 8], [62, 18], [88, 34], [46, 28], [78, 4],
]

/** 数えている 星の 位置(ゆびさき)。星から 星へ なめらかに うつる */
function fingerTarget(t: number): readonly [number, number] {
  const k = Math.min(COUNTED.length - 1, Math.max(0, (t - COUNT) / COUNT_STEP))
  const i = Math.floor(k)
  const j = Math.min(COUNTED.length - 1, i + 1)
  const p = easeInOut(k - i)
  const a = COUNTED[i]
  const b = COUNTED[j]
  return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]
}

/** 4つの とがった 星。show で ぽん と 出て、ちかちか ひかる */
function Star({ x, y, r, show, t, phase }: { readonly x: number; readonly y: number; readonly r: number; readonly show: number; readonly t: number; readonly phase: number }) {
  if (show <= 0) return null
  const size = Math.max(0, r * backOut(show) * (1 + 0.18 * wave(t, 1.2, phase)))
  const waist = size * 0.28
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={size * 1.7} fill={PALETTE.moonGlow} opacity={size > 2 ? 0.22 : 0} />
      <path d={`M0 ${-size} L${waist} ${-waist} L${size} 0 L${waist} ${waist} L0 ${size} L${-waist} ${waist} L${-size} 0 L${-waist} ${-waist} Z`} fill={PALETTE.star} />
    </g>
  )
}

/** すんだ 夜空に ひとつずつ 出る、かぞえる 星 と、かぞえきれない 星 */
function SkyStars({ t }: SceneProps) {
  return (
    <>
      {CROWD.map(([x, y], i) => (
        <Star key={`c${i}`} x={x} y={y} r={1.1 + (i % 3) * 0.4} show={span(t, BURST + i * 0.05, BURST + i * 0.05 + 0.35)} t={t} phase={i * 0.37} />
      ))}
      {COUNTED.map(([x, y], i) => (
        <Star key={`n${i}`} x={x} y={y} r={3.2} show={span(t, COUNT + i * COUNT_STEP - 0.25, COUNT + i * COUNT_STEP + 0.1)} t={t} phase={i * 0.8} />
      ))}
    </>
  )
}

/** 池。空の 星が 水に うつって ゆれる */
function StarPond({ t }: SceneProps) {
  const reflect = span(t, BURST + 0.3, BURST + 1.6)
  return (
    <>
      <Pond t={t} x={68} y={91} rx={26} ry={5} ripple={0.8} />
      <g fill={PALETTE.star} opacity={reflect * 0.85}>
        {[
          [52, 90],
          [60, 92.5],
          [68, 89.5],
          [76, 92],
          [84, 90],
          [64, 90.8],
          [72, 93],
        ].map(([x, y], i) => (
          <ellipse key={i} cx={x + wave(t, 1.6, i * 0.5) * 0.8} cy={y} rx={1.3 + (i % 2) * 0.5} ry={0.5} />
        ))}
      </g>
    </>
  )
}

/** あたまの 上の ふきだし。星と ハートを おもいうかべる */
function ThoughtBubble({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  const dots = span(t, THINK, THINK + 0.5)
  const bubble = span(t, THINK + 0.35, THINK + 1.0, backOut)
  if (dots <= 0) return null
  const beat = 1 + 0.06 * wave(t, 0.9)
  const tiny = [
    [58, 40],
    [62, 55],
    [69, 38],
    [74, 52],
    [79, 42],
    [66, 58],
    [57, 50],
    [76, 36],
  ] as const
  return (
    <>
      <circle cx={from[0] + 3} cy={from[1] - 3} r={1.3 * dots} fill="#ffffff" opacity={0.9} />
      <circle cx={from[0] + 8} cy={from[1] - 8} r={2 * dots} fill="#ffffff" opacity={0.9} />
      <Layer scale={bubble} origin={[from[0] + 8, from[1] - 8]}>
        <g fill="#ffffff" opacity={0.93}>
          <circle cx="56" cy="46" r="9" />
          <circle cx="66" cy="38" r="11" />
          <circle cx="77" cy="44" r="10" />
          <circle cx="68" cy="53" r="11" />
          <circle cx="58" cy="54" r="7" />
          <circle cx="78" cy="54" r="7" />
        </g>
        <g fill={PALETTE.star} stroke="#e8b830" strokeWidth="0.3">
          {tiny.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={Math.max(0, 1 + 0.35 * wave(t, 1.1, i * 0.4))} />
          ))}
        </g>
        {/* まんなか の ハート(おもい) */}
        <g transform={`translate(67.5 47) scale(${beat})`}>
          <path d="M0 5 C-8 -1 -5 -7 0 -3 C5 -7 8 -1 0 5 Z" fill={PALETTE.heart} />
        </g>
      </Layer>
    </>
  )
}

/** こどもの 場所・かっこう・顔 */
function kidAt(t: number) {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT })
  const tip = fingerTarget(t)
  const counting = span(t, COUNT - 0.35, COUNT - 0.05) * (1 - span(t, BURST, BURST + 0.4))
  const looking = span(t, WALK_END, WALK_END + 0.4)
  // 見あげる: あたまを うしろへ。ゆびさす うで は 星のほうへ のびる
  const hang = { swing: 4, bend: 8 }
  const point: PersonPose['leftArm'] = counting >= 1 ? { to: tip } : counting > 0 ? { swing: 4 + counting * 130, bend: 8 - counting * 8 } : hang
  const gaspUp = span(t, BURST, BURST + 0.4) * (1 - span(t, THINK, THINK + 0.4))
  const standing: PersonPose = {
    leftArm: gaspUp > 0 && counting <= 0 ? { swing: 4 + gaspUp * 38, bend: 8 + gaspUp * 20 } : point,
    rightArm: gaspUp > 0 ? { swing: 4 + gaspUp * 30, bend: 8 + gaspUp * 20 } : hang,
    head: -4 - looking * 8,
  }
  const pose = t < WALK_END ? walking.pose : standing
  const face: Expression =
    t < WALK_END ? 'normal' : t < COUNT ? 'surprised' : t < BURST ? 'smile' : t < WORRY ? 'surprised' : t < THINK ? 'worried' : t < JOY ? 'smile' : 'joy'
  const hop = during(t, JOY, JOY + 1.6, 0.05) > 0 ? Math.abs(wave(t - JOY, 0.7)) * 3 : 0
  return { ...walking, y: GROUND, pose, face, lift: hop, gazeY: t < WALK_END ? 0 : -1 }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0, 1.6, 0, 2)} moon={[100, 12]} moonPhase="crescent" />
        <SkyStars t={t} />
        <StarPond t={t} />
        <Person {...kid} look={LOOKS.girl} />
        <Question x={head[0] + 6} y={head[1] - 12} show={during(t, WORRY, THINK + 0.1, 0.25)} t={t} />
        <ThoughtBubble t={t} from={[head[0] + 3, head[1] - 7]} />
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
    { at: 0, label: '夜に なる', sound: 'pop' },
    { at: WALK_START, label: 'こどもが 夜空を 見あげる' },
    { at: COUNT, label: '星を ゆびさして かぞえる', sound: 'pop' },
    { at: BURST, label: '星が どんどん ふえる' },
    { at: WORRY, label: 'かぞえきれない…' },
    { at: THINK, label: '星と ハートを おもいうかべる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '億 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
