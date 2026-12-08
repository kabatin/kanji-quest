/*
 * 脈(みゃく): はしった あと、てくびが どくどく。からだの なかを 血が わかれて ながれる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(月) … 立っている 子ども の からだ(すこし 左がわ)。からだの 左右の たて線 と、むねの よこ線 に あたる
 *   5・6画目     … 心ぞうから 出て、まっすぐ 下へ 分かれ ていく 太い 血の くだ(左)
 *   7・8画目     … まん中で 分かれた もう 1本の くだ
 *   9・10画目    … 右へ 分かれていく くだ。さいごは 右下へ ひろがる
 *   (うで の 中を 「ぐーん」と 大きく 見た 窓 の 中に、血の くだ を 描く)
 *
 * ながれ
 *   はしって きた 子が 息を きらして 止まる(汗・ふう)
 *   → こちらを むいて、右手 で 左の てくび を おさえる。「どくん どくん」(おどろく)
 *   → てくび から 窓が ふくらんで、うで の 中の 血が 3本の くだ に 分かれて ながれる(心ぞう も どくん)
 *   → 子どもは にっこり。ほね が ひかって、絵が うすくなり、字「脈」が のこる
 *
 * 人は Person。はしりは run、むきがえは turnAround。てくび を おさえる うで は { to, depth } で まえへ のばす。
 * 心ぞう・血の つぶ・窓 は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Person, personRig, Sigh, Sweat, run, turnAround, type Limb, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '脈'

/** くぎり の時間(秒) */
const RUN_FROM = 0.4
const RUN_TO = 2.2
/** 止まって 息を きらす → こちらを むく */
const TURN = 2.8
/** てくびを おさえる */
const HOLD = 3.2
/** 窓が ふくらむ */
const WINDOW = 4.0
/** 血が ながれはじめる */
const FLOW = 4.7
const INK = 7.2
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
const KID_X = 22
const KID_HEIGHT = 44
/** てくび(左手 = 画面の 右)の 場所。ここに みゃく が うつ */
const WRIST: readonly [number, number] = [27.5, 72]

/** 窓(うで の 中を 大きく 見た 図) */
const PANEL = { x: 36, y: 2, w: 66, h: 93 } as const
const BLOOD = '#e8656c'
const BLOOD_DARK = '#a8232d'
const HEART = '#e04a55'
/** みゃく の 1どくん の 長さ(秒) */
const BEAT = 0.8

type Pt = readonly [number, number]

/** 血の くだ 3本。画の線(5→6、7→8、9→10)を そのまま とおる。点は scene-info の 通り道 */
const VESSELS: readonly { readonly strokes: readonly [number, number]; readonly points: readonly Pt[] }[] = [
  { strokes: [5, 6], points: [[71.3, 13.3], [67, 20.1], [61.3, 26.1], [55, 31.4], [51.8, 34], [48.7, 34.8], [50.3, 51.2], [49.5, 67.9], [44.7, 83.9], [39.8, 90.7]] },
  { strokes: [7, 8], points: [[81.1, 26.8], [78, 31.8], [73.5, 36], [68.7, 39.6], [66.1, 41.3], [62.6, 41.8], [63.8, 56.6], [63.8, 71.8], [63.9, 86.9], [63.9, 94.5]] },
  { strokes: [9, 10], points: [[87.6, 41.5], [85.6, 45.2], [82.5, 48.3], [79.1, 51.1], [77.4, 52.4], [74.3, 51.9], [80, 64.5], [86.6, 76.7], [94.7, 87.9]] },
]

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** 点の 列の 上の、p(0〜1)の ところ */
function along(points: readonly Pt[], p: number): Pt {
  const f = Math.min(Math.max(p, 0), 1) * (points.length - 1)
  const i = Math.min(Math.floor(f), points.length - 2)
  const k = f - i
  return [lerp(points[i][0], points[i + 1][0], k), lerp(points[i][1], points[i + 1][1], k)]
}

/** どくん の つよさ(0〜1)。1回ごとに ぽんと 大きく なって すぐ もどる */
function beat(t: number, from: number): number {
  if (t < from) return 0
  const k = ((t - from) / BEAT) % 1
  return k < 0.4 ? Math.sin((k / 0.4) * Math.PI) : 0
}

/** 子どもの 場所と かっこう。はしって きて 止まり、こちらを むいて てくびを おさえる */
function kidAt(t: number): PersonProps {
  const running = run(t, { from: KID_X - 48, to: KID_X, start: RUN_FROM, end: RUN_TO, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'front')
  const press = span(t, HOLD, HOLD + 0.5, easeInOut)
  // 左手 を てくびの たかさへ だし、右手 が その てくびを おさえる(正面 なので 右手 は 画面の 左)
  const hang: Limb = { swing: 4, bend: 8 }
  const leftArm = mixLimb(hang, { to: WRIST, depth: 5 }, press)
  const rightArm = mixLimb(hang, { to: [WRIST[0] - 0.8, WRIST[1] + 0.4], depth: 8 }, press)
  // はしった あとは 前かがみ で 肩で 息。止まっている あいだ だけ
  const pant = t < TURN ? wave(t, 0.5) : 0
  const pose: PersonPose = t < TURN ? { ...running.pose, torso: t < RUN_TO ? running.pose.torso : 12 + pant * 2, head: 6 } : { leftArm, rightArm, torso: 0, head: 3 }
  const face = t < RUN_TO ? 'joy' : t < HOLD + 0.2 ? 'normal' : t < FLOW ? 'surprised' : 'smile'
  return { ...running, ...(t < TURN ? {} : turn), y: GROUND, look: LOOKS.boy, pose, face, gazeY: press > 0 ? 1 : 0 }
}

/** てくびの みゃく: 「どくん」と 小さな 弧が ひろがる */
function PulseMarks({ t }: SceneProps) {
  const b = beat(t, HOLD + 0.45)
  const show = span(t, HOLD + 0.4, HOLD + 0.6) * (1 - span(t, INK - 0.3, INK))
  if (show <= 0 || b <= 0) return null
  const [x, y] = WRIST
  return (
    <g fill="none" stroke={HEART} strokeWidth="0.9" strokeLinecap="round" opacity={show * b}>
      <path d={`M${x + 5 + b * 1.5} ${y - 3.5} q2 3.5 0 7`} />
      <path d={`M${x + 8 + b * 2.5} ${y - 5} q3.4 5 0 10`} />
    </g>
  )
}

/** てくび から ふくらむ 窓。ふきだしの まるが 2つ ならんで、窓が ひらく */
function Window({ t, children }: SceneProps & { readonly children: React.ReactNode }) {
  const open = Math.max(0, span(t, WINDOW, WINDOW + 0.55, backOut))
  const dots = span(t, WINDOW - 0.35, WINDOW)
  if (dots <= 0) return null
  return (
    <>
      <circle cx="31.6" cy="68.4" r={1 * dots} fill="#ffffff" stroke="#f0b49c" strokeWidth="0.5" />
      <circle cx="33.4" cy="64.8" r={1.6 * dots} fill="#ffffff" stroke="#f0b49c" strokeWidth="0.5" />
      <Layer scale={open} origin={[WRIST[0] + 6, WRIST[1] - 5]} opacity={Math.min(1, open * 2)}>
        <rect x={PANEL.x - 1.2} y={PANEL.y - 1.2} width={PANEL.w + 2.4} height={PANEL.h + 2.4} rx="9" fill="#f0b49c" />
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx="8" fill="#fff0e4" />
        {children}
      </Layer>
    </>
  )
}

/** 心ぞう: 5画目の はじまり の 上。どくんと ふくらむ */
function HeartPump({ t }: SceneProps) {
  const b = beat(t, FLOW)
  const grow = span(t, WINDOW + 0.2, WINDOW + 0.6, backOut)
  const s = Math.max(0, grow) * (1.6 + b * 0.35)
  return (
    <g transform={`translate(74 8) scale(${s.toFixed(3)})`}>
      <path d="M0 1.6 C-3 -0.6 -1.6 -3 0 -1.4 C1.6 -3 3 -0.6 0 1.6 Z" fill={HEART} />
    </g>
  )
}

/** 血の くだ と、ながれる 血の つぶ */
function Vessels({ t }: SceneProps) {
  const b = beat(t, FLOW)
  const grow = span(t, WINDOW + 0.25, FLOW, easeOut)
  const flowing = span(t, FLOW, FLOW + 0.4)
  return (
    <>
      {VESSELS.map(({ strokes, points }, v) => (
        <g key={v}>
          {strokes.map((n) => (
            <Bone key={n} char={CHAR} n={n} color={BLOOD} width={4.4 + b * 0.9} from={0} to={grow} />
          ))}
          {flowing > 0 &&
            [0, 1, 2, 3, 4].map((i) => {
              const p = (t * 0.26 + i / 5 + v * 0.13) % 1
              const [x, y] = along(points, p)
              return <circle key={i} cx={x} cy={y} r="1.25" fill={BLOOD_DARK} opacity={flowing * Math.sin(Math.min(p * 8, 1) * Math.PI * 0.5)} />
            })}
        </g>
      ))}
    </>
  )
}

/** 汗の しずく と 息の「ふう」(止まって、息を きらす あいだ) */
function Panting({ t, head }: SceneProps & { readonly head: readonly [number, number] }) {
  return (
    <>
      <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, RUN_TO - 0.2, TURN + 0.3, 0.2)} />
      <Sigh x={head[0] + 6} y={head[1] + 5} p={span(t, RUN_TO + 0.1, TURN, easeOut)} show={during(t, RUN_TO + 0.1, TURN, 0.2)} dir={1} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 14]} clouds={[[70, 12, 0.7]]} />
        <Person {...kid} opacity={span(t, RUN_FROM - 0.1, RUN_FROM + 0.1)} />
        <Panting t={t} head={head} />
        <PulseMarks t={t} />
        <Window t={t}>
          <Vessels t={t} />
          <HeartPump t={t} />
        </Window>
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
    { at: 0, label: 'はしって きた 子が いる', sound: 'pop' },
    { at: RUN_TO, label: '止まって 息を きらす' },
    { at: HOLD, label: 'てくびを おさえる。どくん どくん', sound: 'pop' },
    { at: WINDOW, label: 'うで の 中の 血が 見える' },
    { at: FLOW, label: '血が 3本に 分かれて ながれる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '脈 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
