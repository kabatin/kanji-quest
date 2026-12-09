/*
 * 訳(やく): 外国の ことばを ものさしで はかって、ぴったりの 日本語に うつす。
 *
 * ほね(画と絵の対応)
 *   言(いう)
 *   1画目(てん)   … 手紙を とめている 赤い ピン
 *   2・3・4画目   … 手紙に 書かれた 外国の ことば 3ぎょう
 *   5・6・7画目   … 手紙の 下に ある 木の はこ(口)
 *   尺(ものさし)
 *   8・9画目      … 日本語の ふだ(かべの ふだ と その したの だい)
 *   10画目(ノ)    … ふだに たてかけた 大きな ものさし
 *   11画目(ヽ)    … もう1本、ふだから ななめに かけた ものさし
 *
 * ながれ
 *   手紙が とどく(ピン・はこ) → 子どもが あるいて きて、読めなくて こまる
 *   → ものさしを たてかけて 1ぎょうずつ あてて はかる → ことば が まるい 日本語の かたちに かわる
 *   → ふだにも 日本語が うかび、子どもが ぴょんと よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「訳」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { mixLimb, PALETTE, Person, LOOKS, personRig, Question, Room, Sigh, walk, type PersonPose } from '../sceneFigures'

const CHAR = '訳'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const ARRIVE = 2.5
const FETCH = 3.9
const MEASURE = 5.0
const MEASURE_STEP = 0.6
const JOY = 6.7
const INK = 7.3
const DONE = 10.6
const DURATION = 11.6

const GROUND = 96
const KID_X = 60
const KID_HEIGHT = 44
/** 子どもが ものさしに さわる 手の さき */
const HAND_AT: readonly [number, number] = [46.5, 72]

const RULER = '#f1cf72'
const RULER_EDGE = '#c9a23c'
const PAPER = '#fffdf4'
const FOREIGN = '#4f74c9'
const JAPANESE = '#e5683c'

/** 3ぎょう の ことば の いち(2・3・4画目 の たかさ)と はば */
const LINES: readonly { readonly y: number; readonly x0: number; readonly x1: number }[] = [
  { y: 32, x0: 15, x1: 41 },
  { y: 44, x0: 17, x1: 38 },
  { y: 55, x0: 18, x1: 38 },
]

/** 外国の ことば(とがった ぎざぎざ)と 日本語(まるい なみ)を、同じ ぎょうに 描く */
function wordPoints(line: (typeof LINES)[number], round: boolean, from: number, to: number) {
  const pts: string[] = []
  for (let x = from; x <= to + 0.01; x += 1.2) {
    const phase = (x - line.x0) / 3.2
    const zigzag = Math.abs((phase % 2) - 1) * 2 - 1
    const wavy = Math.sin(phase * Math.PI)
    pts.push(`${x.toFixed(1)},${(line.y + 2.2 * (round ? wavy : zigzag)).toFixed(1)}`)
  }
  return pts.join(' ')
}

function Words({ t }: SceneProps) {
  return (
    <>
      {LINES.map((line, i) => {
        const k = span(t, MEASURE + i * MEASURE_STEP, MEASURE + i * MEASURE_STEP + MEASURE_STEP * 0.95)
        const mx = line.x0 + (line.x1 - line.x0) * k
        return (
          <g key={line.y} fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {k < 1 && <polyline points={wordPoints(line, false, mx, line.x1)} stroke={FOREIGN} />}
            {k > 0 && <polyline points={wordPoints(line, true, line.x0, mx)} stroke={JAPANESE} />}
          </g>
        )
      })}
    </>
  )
}

/** はかっている あいだ、ぎょうの 上を すべる 小さな ものさし(はかる ばしょ の しるし) */
function Gauge({ t }: SceneProps) {
  return (
    <>
      {LINES.map((line, i) => {
        const from = MEASURE + i * MEASURE_STEP
        const k = span(t, from, from + MEASURE_STEP * 0.95)
        const show = during(t, from - 0.05, from + MEASURE_STEP * 0.95 + 0.1, 0.08)
        if (show <= 0) return null
        const x = line.x0 + (line.x1 - line.x0) * k
        return (
          <g key={line.y} opacity={show}>
            <rect x={x - 1.2} y={line.y - 5} width="2.4" height="10" rx="1" fill={RULER} stroke={RULER_EDGE} strokeWidth="0.4" />
            <path d={`M${x - 1.2} ${line.y - 2.5} h1 M${x - 1.2} ${line.y} h1.6 M${x - 1.2} ${line.y + 2.5} h1`} stroke={RULER_EDGE} strokeWidth="0.35" />
          </g>
        )
      })}
    </>
  )
}

/** ものさし の めもり(画の とおり道の 点に ぬいめ を つける) */
const POLE_TICKS: readonly (readonly [number, number])[] = [
  [56.6, 33.4],
  [56.4, 44.4],
  [55.5, 55.5],
  [53.8, 66.4],
  [50.9, 77],
  [46.2, 87],
]
const PLANK_TICKS: readonly (readonly [number, number])[] = [
  [68.3, 52.1],
  [72, 59.4],
  [75.8, 66.7],
  [79.7, 73.9],
  [83.9, 80.9],
  [88.6, 87.6],
]

function Ticks({ points, dir }: { readonly points: readonly (readonly [number, number])[]; readonly dir: readonly [number, number] }) {
  return (
    <g stroke={RULER_EDGE} strokeWidth="0.6" strokeLinecap="round">
      {points.map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} l${dir[0] * (i % 2 === 0 ? 2.6 : 1.6)} ${dir[1] * (i % 2 === 0 ? 2.6 : 1.6)}`} />
      ))}
    </g>
  )
}

function Rulers({ t }: SceneProps) {
  const pole = span(t, FETCH, FETCH + 0.7, backOut)
  const plank = span(t, FETCH + 0.5, FETCH + 1.2, easeOut)
  return (
    <>
      {plank > 0 && (
        <g>
          <Bone char={CHAR} n={11} color={RULER_EDGE} width={5} to={Math.min(1, plank)} />
          <Bone char={CHAR} n={11} color={RULER} width={3.8} to={Math.min(1, plank)} />
          <g opacity={plank >= 1 ? 1 : 0}>
            <Ticks points={PLANK_TICKS} dir={[-0.8, 0.6]} />
          </g>
        </g>
      )}
      {pole > 0 && (
        <g>
          <Bone char={CHAR} n={10} color={RULER_EDGE} width={6.2} from={Math.max(0, 1 - pole)} />
          <Bone char={CHAR} n={10} color={RULER} width={4.8} from={Math.max(0, 1 - pole)} />
          <g opacity={pole >= 1 ? 1 : 0}>
            <Ticks points={POLE_TICKS} dir={[1, 0.1]} />
          </g>
        </g>
      )}
    </>
  )
}

/** かべの ふだ。はかり おわる ころ、日本語の ことばが うかぶ */
function Board({ t }: SceneProps) {
  const result = span(t, JOY - 0.8, JOY + 0.1)
  return (
    <>
      <rect x="52.5" y="19" width="33" height="23" rx="2.5" fill={PAPER} stroke={PALETTE.bark} strokeWidth="2" />
      {result > 0 && (
        <g opacity={result} fill="none" stroke={JAPANESE} strokeWidth="1.4" strokeLinecap="round">
          {[26, 31, 36].map((y, i) => (
            <polyline key={y} points={wordPoints({ y, x0: 58, x1: i === 2 ? 72 : 80 }, true, 58, i === 2 ? 72 : 80)} />
          ))}
        </g>
      )}
      <Bone char={CHAR} n={9} color={PALETTE.barkDark} width={3} />
    </>
  )
}

/** 手紙(2〜4画目)・ピン(1画目)・はこ(5〜7画目) */
function Letter({ t }: SceneProps) {
  const pop = span(t, 0, 0.7, backOut)
  const crate = span(t, 0.2, 0.9, backOut)
  const swing = wave(t, 1.6) * (1 - span(t, 1.5, 2.5)) * 2
  return (
    <>
      <Layer scale={Math.max(0.01, crate)} origin={[26.5, 93]}>
        <rect x="14" y="68" width="25" height="24.5" rx="1.5" fill="#c58b55" />
        <rect x="14" y="68" width="25" height="4" rx="1.5" fill="#d9a06a" />
        <path d="M14.5 78 H38.5 M14.5 86 H38.5 M20 72 V92 M33 72 V92" stroke="#a87040" strokeWidth="1" fill="none" />
        <rect x="21.5" y="77" width="10" height="8" rx="1" fill={PAPER} />
        <polyline points="23,81 24.5,79 26,83 27.5,79 29,83 30.5,81" fill="none" stroke={FOREIGN} strokeWidth="0.8" strokeLinejoin="round" />
      </Layer>
      <Layer scale={Math.max(0.01, pop)} origin={[27, 17]} rotate={swing}>
        <path d="M27.5 18 V27" stroke={PALETTE.barkDark} strokeWidth="0.7" />
        <rect x="11.5" y="26" width="31" height="35.5" rx="2" fill="#000000" opacity="0.08" transform="translate(1 1.2)" />
        <rect x="11.5" y="26" width="31" height="35.5" rx="2" fill={PAPER} stroke="#d9d2b8" strokeWidth="0.8" />
        <Words t={t} />
        <Gauge t={t} />
        <circle cx="27.5" cy="17" r="3.2" fill="#e64a4a" />
        <circle cx="26.6" cy="16" r="1" fill="#ff9a8a" />
      </Layer>
    </>
  )
}

/** 子ども の いち と かっこう。きて・こまって・ものさしを さして・よろこぶ */
function kidAt(t: number) {
  const w = walk(t, { from: 118, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const reach = span(t, FETCH - 0.2, FETCH + 0.5, easeInOut)
  const hang: PersonPose['rightArm'] = { swing: 4, bend: 10 }
  const tilt = during(t, ARRIVE + 0.1, FETCH - 0.2, 0.2)
  const hop = Math.abs(Math.sin(span(t, JOY, JOY + 0.7) * Math.PI)) * 3.5
  const resting: PersonPose = {
    rightArm: mixLimb(hang, { to: HAND_AT }, reach),
    leftArm: { swing: 4, bend: 8 },
    head: 4 - tilt * 6 + wave(t, 1.3) * tilt * 4,
  }
  const face = t < ARRIVE ? 'normal' : t < FETCH ? 'worried' : t < JOY ? 'normal' : 'joy'
  return { ...w, y: GROUND, lift: hop, pose: t < ARRIVE ? w.pose : resting, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const head = personRig({ ...kid, build: "child", height: KID_HEIGHT }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={94} window={null} />
        <Board t={t} />
        <Letter t={t} />
        <Rulers t={t} />
        <Person {...kid} look={LOOKS.girl} />
        <Question x={head[0] - 4} y={head[1] - 12} show={during(t, ARRIVE + 0.1, FETCH - 0.1, 0.2)} t={t} />
        <Sigh x={head[0] - 6} y={head[1] + 2} p={span(t, ARRIVE + 0.3, FETCH - 0.3, easeOut)} show={during(t, ARRIVE + 0.3, FETCH - 0.3, 0.2)} dir={-1} />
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
    { at: 0, label: '外国の 手紙が とどく', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが きて、読めなくて こまる' },
    { at: FETCH, label: 'ものさしを たてかける', sound: 'pop' },
    { at: MEASURE, label: '1ぎょうずつ はかって 日本語に' },
    { at: JOY, label: 'ぴったりの 日本語! やった', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '訳 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
