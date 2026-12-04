/*
 * 式(しき): だいくさんが、図面(ずめん)の とおり、きまった やりかたで 木を くんでいく。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … いちばん 上に わたす、長い はり(よこ木)
 *   2・3・4画目  … 工(こう)。うえの よこ木・まんなかの はしら・下の だい木 で くんだ「工」の かたち(作業だい)
 *   5画目(弋)    … 長い たて木。さいごに 足もとが ひっかかる ように まがる(つよい ささえ)
 *   6画目(丶)    … たて木の 上に うつ、小さな くい
 *
 * ながれ
 *   木ざいを まえに、だいくさんが こまって あるいてくる(どう くめば いい?)
 *   → 「はっ」と ずめんを ひろげる
 *   → ずめんの じゅんばん どおりに、手で さしずして 木を 1本ずつ くんでいく(1 → 2 → 3 → 4 → 5 → 6)
 *   → くみあがって だいくさんが とびあがって よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「式」が のこる
 *
 * 人は Person。あるきは walk。ずめん・木ざい・ほこり は ここで 描く(1回きり の もの)。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, Notice, Person, personRig, Question, shade, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '式'

/** 木ざいの 色(あかるい 木、かげ、きりくち) */
const TIMBER = '#d9a566'
const TIMBER_DARK = shade(TIMBER, 0.16)
const TIMBER_LIGHT = '#f0cb92'
const PAPER = '#fffaf0'
const PAPER_LINE = '#6aa4d8'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.5
const ARRIVE_TO = 1.9
const IDEA = 2.7
const DRAW = 3.2
/** 1本 くむ のに かける時間(さしずの 手が つぎの 木へ うつる 時間 も ふくむ) */
const STEP = 0.7
const GROW = 0.5
const BUILT = DRAW + STEP * 6 - 0.2
const INK = 7.6
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const CARPENTER_X = 12
const HEIGHT = 56

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** 画の 通り道の 点(scene-info の 点)。木が のびていく 先 の ばしょ を 出すのに つかう */
const STROKES: readonly (readonly Pt[])[] = [
  [[17.5, 39.5], [28.3, 39.9], [39, 38.7], [49.8, 37.5], [60.5, 36.3], [71.3, 35.3], [82.1, 34.6], [92.9, 34.8]],
  [[22.5, 60.9], [26.7, 61.1], [31, 60.6], [35.3, 60], [39.5, 59.3], [43.8, 58.6], [48, 58.2], [52.3, 58.5]],
  [[36.7, 62.1], [38, 64.6], [38.1, 67.5], [38.1, 70.4], [38, 73.3], [38, 76.2], [38, 79.1], [38, 82]],
  [[17.5, 88.6], [23.1, 88.5], [28.6, 86.4], [34, 84.3], [39.5, 82.3], [45, 80.3], [50.5, 78.3], [56, 76.3]],
  [[55.5, 10.5], [59.5, 25.4], [62, 40.9], [65.9, 56.2], [71.7, 70.9], [80.2, 84.1], [92.1, 94.3], [95.3, 84]],
  [[78, 11.3], [79.9, 12.4], [81.7, 13.6], [83.4, 15], [85.1, 16.4], [86.6, 18], [88.1, 19.7], [89.3, 21.5]],
]
/** 木の 太さ(画ごと)。はり・だい木 は 太く、くい は 短く ずんぐり */
const WIDTHS: readonly number[] = [5.6, 4.8, 4.8, 5.2, 5.2, 4.4]

/** 画 n(0 から)の、p(0〜1)の ところ の 点 */
function strokePoint(n: number, p: number): Pt {
  const pts = STROKES[n]
  const f = Math.min(1, Math.max(0, p)) * (pts.length - 1)
  const i = Math.min(pts.length - 2, Math.floor(f))
  const k = f - i
  return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]
}

/** 画 n が のびはじめる 時刻 */
const startOf = (n: number): number => DRAW + n * STEP
/** 画 n が どこまで のびたか */
const grown = (t: number, n: number): number => span(t, startOf(n), startOf(n) + GROW, easeOut)

/** さしずの 手が いま 指している 場所。のびていく 木の 先 を おいかけ、つぎの 木へ うつる */
function pointerAt(t: number): Pt {
  const n = Math.min(5, Math.max(0, Math.floor((t - DRAW) / STEP)))
  const local = t - startOf(n)
  if (local < GROW || n === 5) return strokePoint(n, grown(t, n))
  return [lerp(strokePoint(n, 1)[0], strokePoint(n + 1, 0)[0], span(local, GROW, STEP, easeInOut)), lerp(strokePoint(n, 1)[1], strokePoint(n + 1, 0)[1], span(local, GROW, STEP, easeInOut))]
}

/** 木ざい 1本。ほね(画の線)を 木いろ で ふとく 描き、うえに ハイライト の 細い線 */
function Timber({ t, n }: { readonly t: number; readonly n: number }) {
  const p = grown(t, n)
  if (p <= 0) return null
  const w = WIDTHS[n]
  return (
    <>
      <Bone char={CHAR} n={n + 1} color={TIMBER_DARK} width={w + 1.2} to={p} />
      <Bone char={CHAR} n={n + 1} color={TIMBER} width={w} to={p} />
      <Bone char={CHAR} n={n + 1} color={TIMBER_LIGHT} width={1.1} to={p} opacity={0.8} />
    </>
  )
}

/** 木を くみ おわった とき、とんとん と ほこり が たつ(各 画の 先) */
function Chips({ t }: SceneProps) {
  return (
    <>
      {STROKES.map((_, n) => {
        const at = startOf(n) + GROW
        const p = span(t, at, at + 0.4)
        const [x, y] = strokePoint(n, 1)
        return <Dust key={n} x={x} y={Math.min(y + 2, GROUND)} p={p} reach={4} color="#f4e0bd" />
      })}
    </>
  )
}

/** 図面(ずめん): 手で ひろげて もつ 紙。じゅんばん を あらわす 小さな 線 が ならぶ */
function Plan({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={Math.min(1, show)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * Math.min(1, show)})`}>
      <rect x="-5.5" y="-7" width="11" height="14" rx="1" fill={PAPER} stroke="#c9b894" strokeWidth="0.5" />
      <path d="M-3.4 -3.8 H3.4 M-3.4 -1 H1 M-3.4 1.8 H3.4 M-3.4 4.6 H0" stroke={PAPER_LINE} strokeWidth="0.9" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** だいくさん の 場所と かっこう */
function carpenterAt(t: number): PersonProps {
  const walking = walk(t, { from: CARPENTER_X - 30, to: CARPENTER_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'adult', height: HEIGHT, armSwing: 14 })
  const hang: Limb = { swing: 4, bend: 8 }
  // ずめん を とりだす(左手を むね の まえ へ)→ さしずする(右手を 木の 先へ)→ ばんざい
  const plan = span(t, IDEA + 0.15, IDEA + 0.55, easeOut)
  const planAway = span(t, BUILT + 0.2, BUILT + 0.5)
  const chest: Limb = { to: [CARPENTER_X + 8, 66] }
  const point = span(t, DRAW - 0.25, DRAW, easeInOut) * (1 - span(t, BUILT, BUILT + 0.3, easeInOut))
  const pointing: Limb = { to: pointerAt(t) }
  const hurray: Limb = { swing: 150, bend: 10 }
  const cheer = span(t, BUILT + 0.25, BUILT + 0.55, easeOut)
  const rightArm = mixLimb(mixLimb(hang, pointing, point), hurray, cheer)
  const leftArm = mixLimb(mixLimb(hang, chest, plan * (1 - planAway)), hurray, cheer)
  const wondering = t >= ARRIVE_TO && t < IDEA
  const face = t >= BUILT + 0.2 ? 'joy' : t >= IDEA + 0.35 ? 'smile' : t >= IDEA ? 'surprised' : 'worried'
  const jump = span(t, BUILT + 0.3, BUILT + 0.9)
  const builtLean = t >= DRAW && t < BUILT ? 4 : 0
  const walkingNow = t < ARRIVE_TO
  return {
    ...walking,
    y: GROUND,
    facing: 'right',
    look: { ...LOOKS.man, top: '#e0a23a', bottom: '#4b5f86', hat: 'cap', hatColor: '#f2eee0' },
    face,
    gazeY: wondering ? 0.4 : 0,
    lift: Math.sin(jump * Math.PI) * 3.4,
    pose: walkingNow ? { ...walking.pose, torso: 5, head: 6 } : { leftArm, rightArm, torso: builtLean, head: wondering ? 8 + wave(t, 1.4) * 4 : 0 },
  }
}

/** 空を とぶ 小鳥(木を くむ 音に つられて とおりすぎる) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 4.4, 8.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={20 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const carpenter = carpenterAt(t)
  const rig = personRig(carpenter)
  const head = rig.world.head
  const leftHand = rig.world.arms.left.end
  const planShow = span(t, IDEA + 0.15, IDEA + 0.55) * (1 - span(t, BUILT + 0.2, BUILT + 0.5))
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <PassingBird t={t} />
        {/* 木ざいは 絵の おく(だいくさんの うしろ) */}
        {STROKES.map((_, n) => <Timber key={n} t={t} n={n} />)}
        <Chips t={t} />
        <Layer opacity={span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.15)}>
          <Person {...carpenter} />
          <Plan x={leftHand[0] + 1} y={leftHand[1] - 1} show={planShow} />
          <Question x={head[0] + 8} y={head[1] - 13} t={t} show={during(t, ARRIVE_TO - 0.1, IDEA, 0.2)} />
          <Notice x={head[0]} y={head[1]} r={7} show={during(t, IDEA, IDEA + 0.5, 0.1)} dir={1} />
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
    { at: 0, label: 'だいくさんが こまって あるいてくる', sound: 'pop' },
    { at: IDEA, label: 'はっ。ずめん を ひろげる' },
    { at: DRAW, label: 'ずめん の じゅんばん どおり、木を 1本ずつ くむ', sound: 'pop' },
    { at: BUILT + 0.25, label: 'できた! だいくさんが よろこぶ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '式 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
