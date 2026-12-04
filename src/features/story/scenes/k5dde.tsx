/*
 * 州(しゅう): かわの なかの すなの しま で、かもが ひとやすみ。
 * (空から 見おろした 川の 絵。かもも 上から 見た 形で 描く)
 *
 * ほね(画と絵の対応)
 *   2・4・6画目(ながい たて線) … 川の ながれ(3本の すじ)
 *   1・3・5画目(みじかい はね) … 川の なかに できた すなの しま(ながれの むきに ほそながい)
 *                                 3画目の しま に、かもが のっている
 *
 * ながれ
 *   川が ながれる → つかれた かもが、ながれに のって およいでくる
 *   → 上から ながれてきた すなが たまって、しまが できる → かもが「あっ」と 気づく
 *   → しまに あがって ほっと ひといき → くびを せなかに うずめて ぐうぐう ひとやすみ
 *   → ほね が ひかって、絵が うすくなり、字「州」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Notice, PALETTE, Sigh, Sweat } from '../sceneFigures'

const CHAR = '州'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const TIRED_END = 3.6
const SWIM_TO_ISLAND = 4.1
const LANDED = 5.2
const TUCK = 5.8
const INK = 7.7
const DONE = 10.6
const DURATION = 11

/** 川の ながれ(2・4・6画目)の x。すな が ながれてくる もと */
const STREAMS: readonly number[] = [29.5, 57.6, 88.5]
/** すなの しま(1・3・5画目): まんなか・ながさ(半分)・はば(半分)・かたむき(度)・できはじめる時間 */
const ISLANDS: readonly { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number; readonly rot: number; readonly from: number; readonly stream: number }[] = [
  { cx: 17, cy: 50.3, rx: 9.6, ry: 4.6, rot: 111, from: 2.2, stream: 0 },
  { cx: 44.8, cy: 49.6, rx: 11.5, ry: 6.8, rot: 60, from: 1.7, stream: 1 },
  { cx: 73, cy: 48.9, rx: 9.6, ry: 4.6, rot: 59, from: 2.6, stream: 2 },
]
const NEST = ISLANDS[1]

const WATER = '#9fd6f6'
const SAND = '#ecd49a'
const SAND_LIGHT = '#f7e8bd'
const SAND_DARK = '#d6b878'
const DUCK_BODY = '#c29a66'
const DUCK_WING = '#9a7448'
const DUCK_HEAD = '#3f9c6a'
const DUCK_FOOT = '#f08a3c'

/** 川の水・きし・ながれの すじ */
function River({ t }: SceneProps) {
  const open = span(t, 0, 0.8, easeOut)
  const flow = (t * 0.22) % 1
  return (
    <>
      <rect x="0" y="0" width="109" height="109" fill={WATER} />
      {/* ながれ の すじ(2・4・6画目): 上から 下へ のびて、白い すじが ながれる */}
      {[2, 4, 6].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.waterDark} width={8} to={open} />
      ))}
      <FlowStreaks flow={flow} open={open} />
      {/* きし(左と右) */}
      <path d="M0 0 H6 Q9.5 30 5.5 56 Q2.5 82 7 109 H0 Z" fill={PALETTE.grass} />
      <path d="M109 0 H104 Q101 28 105 55 Q108 82 103.5 109 H109 Z" fill={PALETTE.grass} />
      <path d="M6 0 Q9.5 30 5.5 56 Q2.5 82 7 109" fill="none" stroke={PALETTE.hill} strokeWidth="1.6" />
      <path d="M104 0 Q101 28 105 55 Q108 82 103.5 109" fill="none" stroke={PALETTE.hill} strokeWidth="1.6" />
    </>
  )
}

/** ながれる 白い すじ(川の すじに そって、下へ すすむ) */
function FlowStreaks({ flow, open }: { readonly flow: number; readonly open: number }) {
  if (open < 0.5) return null
  const lines = [
    'M29.24 20.93 C31.4 72 26 79 13.56 90.49',
    'M56 17.88 C57.7 22 57.6 78 57.5 85.4',
    'M87.31 17.13 C89.3 22 89.2 88 89.1 94.9',
  ]
  return (
    <>
      {lines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity={0.55} pathLength={1} strokeDasharray="0.05 0.17" strokeDashoffset={-(flow + i * 0.07)} />
      ))}
    </>
  )
}

/** すなの しま。すなが たまって だんだん ふくらむ */
function Island({ t, index }: { readonly t: number; readonly index: number }) {
  const is = ISLANDS[index]
  const grow = span(t, is.from + 0.7, is.from + 2.2, easeOut)
  if (grow <= 0) return null
  return (
    <g transform={`translate(${is.cx} ${is.cy}) rotate(${is.rot - 90}) scale(${Math.max(0, grow)})`}>
      {/* うみ の 上に でる すな: 外がわ は ぬれた 色 */}
      <ellipse cx="0" cy="0" rx={is.ry + 1.8} ry={is.rx + 1.8} fill={PALETTE.waterLight} opacity={0.75} />
      <ellipse cx="0" cy="0" rx={is.ry} ry={is.rx} fill={SAND_DARK} />
      <ellipse cx="0" cy="-0.5" rx={is.ry - 0.6} ry={is.rx - 0.9} fill={SAND} />
      <ellipse cx={-is.ry * 0.25} cy={-is.rx * 0.3} rx={is.ry * 0.45} ry={is.rx * 0.38} fill={SAND_LIGHT} />
      <circle cx={is.ry * 0.35} cy={is.rx * 0.35} r="0.7" fill={SAND_DARK} />
      <circle cx={-is.ry * 0.4} cy={is.rx * 0.5} r="0.55" fill={SAND_DARK} />
    </g>
  )
}

/** 上から ながれてきた すなの つぶが、しま に たまる(しまが できる わけ) */
function SandGrains({ t, index }: { readonly t: number; readonly index: number }) {
  const is = ISLANDS[index]
  const sx = STREAMS[is.stream]
  const grains = [0, 1, 2, 3, 4, 5]
  return (
    <>
      {grains.map((k) => {
        const start = is.from - 0.9 + k * 0.28
        const p = span(t, start, start + 1.6)
        if (p <= 0 || p >= 1) return null
        // ながれに のって 下へ、しまの 上で とまる
        const x = mix(p, 0, 1, sx + ((k % 3) - 1) * 2, is.cx + ((k % 3) - 1) * 2, easeInOut)
        const y = mix(p, 0, 1, -3, is.cy - 2 + (k % 2) * 3, easeOut)
        return <circle key={k} cx={x + Math.sin(p * 9 + k) * 0.8} cy={y} r={0.9} fill={SAND_DARK} opacity={Math.min(1, p * 5) * (1 - span(p, 0.8, 1))} />
      })}
    </>
  )
}

interface DuckState {
  readonly x: number
  readonly y: number
  /** むき(度)。0 = 右、90 = 下 */
  readonly angle: number
  readonly scale: number
  /** あしの かき(0〜1)。1 で せっせと */
  readonly paddle: number
  /** くびを せなかに うずめる(0〜1) */
  readonly tuck: number
  readonly eyes: 'open' | 'tired' | 'happy' | 'closed'
  readonly onWater: boolean
}

function duckAt(t: number): DuckState {
  const river = STREAMS[1]
  const swim = span(t, ARRIVE, TIRED_END, easeOut)
  const toNest = span(t, SWIM_TO_ISLAND, LANDED, easeInOut)
  const turnBack = span(t, LANDED, TUCK, easeInOut)
  const startY = 36
  const stopY = 36
  const x = mix(toNest, 0, 1, river + wave(t, 1.4) * 0.5, NEST.cx)
  const y = t < SWIM_TO_ISLAND ? mix(swim, 0, 1, -9, startY) : mix(toNest, 0, 1, stopY, NEST.cy)
  const angle = mix(span(t, TIRED_END, SWIM_TO_ISLAND, easeInOut), 0, 1, 90 + wave(t, 1.1) * 4, 150) + mix(turnBack, 0, 1, 0, 85)
  const hop = Math.sin(span(t, LANDED - 0.45, LANDED) * Math.PI) * 0.14
  const tuck = span(t, TUCK, TUCK + 0.6, easeInOut)
  const breath = t > TUCK + 0.6 ? wave(t - TUCK, 1.8) * 0.025 : 0
  const paddle = t < TIRED_END ? mix(t, ARRIVE, TIRED_END, 1, 0.45) : t < LANDED - 0.5 ? 0.7 : 0
  const eyes = t < TIRED_END ? 'tired' : t < LANDED ? 'open' : t < TUCK + 0.1 ? 'happy' : 'closed'
  return { x, y, angle, scale: 1 + hop + breath, paddle: t < ARRIVE ? 1 : paddle, tuck, eyes, onWater: t < LANDED - 0.3 }
}

/** かもの あたまの 場所(しるし を 出すため) */
function duckHead(d: DuckState): readonly [number, number] {
  const a = (d.angle * Math.PI) / 180
  const reach = mix(d.tuck, 0, 1, 7, 2)
  return [d.x + Math.cos(a) * reach, d.y + Math.sin(a) * reach]
}

/** 上から 見た かも。むこう(+x)が あたま。かたちは 上から 見た まま */
function Duck({ t, d }: { readonly t: number; readonly d: DuckState }) {
  const kick = wave(t, 0.5) * 1.6 * d.paddle
  // くびを うずめる: あたま が せなかの よこ へ まわりこむ
  const hx = mix(d.tuck, 0, 1, 6.4, 1.6)
  const hy = mix(d.tuck, 0, 1, 0, 3)
  const headTurn = d.tuck * 160
  return (
    <g transform={`translate(${d.x} ${d.y}) rotate(${d.angle}) scale(${d.scale})`}>
      {/* あし(水の中。かきながら すすむ) */}
      {d.onWater && (
        <>
          <ellipse cx={-4.8 + kick} cy="-3.4" rx="2" ry="1.1" fill={DUCK_FOOT} />
          <ellipse cx={-4.8 - kick} cy="3.4" rx="2" ry="1.1" fill={DUCK_FOOT} />
        </>
      )}
      {/* おしり(おび) */}
      <path d="M-5.2 -2.6 L-10 0 L-5.2 2.6 Z" fill={DUCK_WING} />
      {/* どう と、たたんだ はね */}
      <ellipse cx="0" cy="0" rx="6.6" ry="4.4" fill={DUCK_BODY} />
      <ellipse cx="-1.4" cy="-2" rx="4.4" ry="1.9" fill={DUCK_WING} />
      <ellipse cx="-1.4" cy="2" rx="4.4" ry="1.9" fill={DUCK_WING} />
      {/* くび(あたま との つなぎ) */}
      <ellipse cx={mix(d.tuck, 0, 1, 5, 2.4)} cy={mix(d.tuck, 0, 1, 0, 1.8)} rx="2.2" ry="1.9" fill={DUCK_HEAD} />
      {/* あたま */}
      <g transform={`translate(${hx} ${hy}) rotate(${headTurn})`}>
        <circle cx="0" cy="0" r="2.9" fill={DUCK_HEAD} />
        <ellipse cx="3.1" cy="0" rx="2.1" ry="1.45" fill={PALETTE.beak} />
        <DuckEyes mode={d.eyes} />
      </g>
    </g>
  )
}

function DuckEyes({ mode }: { readonly mode: DuckState['eyes'] }) {
  const ys = [-1.6, 1.6]
  return (
    <>
      {ys.map((y) => {
        if (mode === 'closed') return <path key={y} d={`M0.2 ${y - 0.7} Q1.3 ${y} 0.2 ${y + 0.7}`} fill="none" stroke={PALETTE.eye} strokeWidth="0.45" strokeLinecap="round" />
        if (mode === 'happy') return <path key={y} d={`M-0.1 ${y + 0.7} Q1.2 ${y} -0.1 ${y - 0.7}`} fill="none" stroke={PALETTE.eye} strokeWidth="0.45" strokeLinecap="round" />
        return <ellipse key={y} cx="0.5" cy={y} rx={mode === 'tired' ? 0.42 : 0.62} ry={mode === 'tired' ? 0.75 : 0.75} fill={PALETTE.eye} />
      })}
      {mode === 'tired' && (
        <>
          <path d="M-0.5 -2.6 L1.2 -1.9 M-0.5 2.6 L1.2 1.9" stroke={PALETTE.eye} strokeWidth="0.4" strokeLinecap="round" />
        </>
      )}
    </>
  )
}

/** かもが およぐと できる なみの わ */
function Ripples({ t, d }: { readonly t: number; readonly d: DuckState }) {
  if (!d.onWater || t < ARRIVE - 0.4) return null
  const fade = 1 - span(t, LANDED - 0.7, LANDED - 0.3)
  return (
    <>
      {[0, 0.5].map((k) => {
        const p = ((t * 0.9 + k) % 1)
        return <ellipse key={k} cx={d.x} cy={d.y} rx={7 + p * 9} ry={5 + p * 6} transform={`rotate(${d.angle} ${d.x} ${d.y})`} fill="none" stroke="#ffffff" strokeWidth="0.7" opacity={(1 - p) * 0.55 * fade} />
      })}
    </>
  )
}

/** ひとやすみ の「ぐうぐう」 */
function Snore({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, TUCK + 0.5, INK + 0.2, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t - TUCK + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={x + p * 12 + Math.sin(p * 7) * 1.4} y={y - p * 12} fontSize={5.6 + i * 1.6 + p * 2.4} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

/** ながれて くる はっぱ(にぎやかし) */
function DriftLeaf({ t }: SceneProps) {
  const p = span(t, 0.6, 6.4)
  if (p <= 0 || p >= 1) return null
  const x = 89 + Math.sin(p * 8) * 2.4
  const y = -4 + p * 114
  return <path d="M0 -2.6 Q2.4 0 0 2.6 Q-2.4 0 0 -2.6 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.4" transform={`translate(${x} ${y}) rotate(${90 + Math.sin(p * 8) * 25})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const d = duckAt(t)
  const head = duckHead(d)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const shown = span(t, ARRIVE - 0.3, ARRIVE, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <River t={t} />
        <DriftLeaf t={t} />
        {ISLANDS.map((_, i) => (
          <SandGrains key={`g${i}`} t={t} index={i} />
        ))}
        {ISLANDS.map((_, i) => (
          <Island key={`i${i}`} t={t} index={i} />
        ))}
        <Ripples t={t} d={d} />
        {shown > 0 && (
          <>
            <Duck t={t} d={d} />
            <Sweat t={t} x={head[0] + 5} y={head[1] - 6} show={during(t, ARRIVE + 0.8, TIRED_END, 0.2)} />
            <Notice x={head[0] + 2} y={head[1] - 8} r={3.2} show={during(t, TIRED_END + 0.05, SWIM_TO_ISLAND + 0.2, 0.15)} />
            <Sigh x={head[0] + 7} y={head[1] - 4} p={span(t, LANDED, LANDED + 0.6, easeOut)} show={during(t, LANDED, LANDED + 0.6, 0.15)} />
            <Snore t={t} x={head[0] + 3} y={head[1] - 5} />
          </>
        )}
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
    { at: 0, label: '川が ながれる', sound: 'pop' },
    { at: ARRIVE, label: 'つかれた かもが ながされてくる' },
    { at: TIRED_END, label: 'すなが たまって、しまが できた', sound: 'pop' },
    { at: LANDED, label: 'しまに あがって ほっと ひといき' },
    { at: TUCK, label: 'ぐうぐう ひとやすみ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '州 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
