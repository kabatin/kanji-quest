/*
 * 島(しま): うみに うかぶ 山で、とりが はねを やすめる。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(鳥)  … 山の てっぺんに おりた 大きな とり(あたまの かんむり・あたま・むね・はね・しっぽ)
 *   8〜10画目(山) … うみから 出た 3つの みね(まんなかの 高い みね が 8画目、左右の みね が 9・10画目)
 *   (とりの 体は だいたい 同じ 場所・同じ 向きに 重なれば よい)
 *
 * ながれ
 *   うみから 山(しま)が せりあがる → わたりどりが つかれて とんでくる(あせ・ゆっくりの はばたき)
 *   → しまを 見つけて「はっ」→ げんきに はばたいて おりてくる → てっぺんに とまって、はねを たたむ
 *   → 「ふう」と ひといき、目を とじて ひとやすみ(はねが ひらひら おちる)
 *   → ほね が ひかって、絵が うすくなり、字「島」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Clouds, Notice, PALETTE, PineTree, Sigh, Sun, Sweat } from '../sceneFigures'

const CHAR = '島'

/** くぎり の時間(秒) */
const ENTER = 0.5
/** しまを 見つける */
const SEE = 3.1
/** てっぺんに ついて、はねを たたむ */
const LAND = 5.3
const INK = 6.9
const DONE = 9.9
const DURATION = 10.5

/** うみ の水平線 と、しまの すそ(水ぎわ) */
const HORIZON = 56
const WATERLINE = 91.5
/** 山の てっぺん(まんなかの みね) */
const PEAK: readonly [number, number] = [47.2, 71]
/** とりの 大きさ(すこし 大きい わたりどり) */
const SIZE = 1.25
/** とまった ときの、体の まんなか → 足もと の きょり(体の 大きさ 1 のとき) */
const FOOT = 9.5

/** とりの 色 */
const BODY = '#f6f3ec'
const WING = '#7aa0cf'
const WING_FAR = '#5b82b3'
const OUTLINE = '#6d84a3'
const LEG = '#f08a3c'

const r2 = (n: number) => Math.round(n * 100) / 100

/** 点(x, y)を 原点 まわりに deg 度(下まわり が +)まわす */
function rot(x: number, y: number, deg: number): readonly [number, number] {
  const a = (deg * Math.PI) / 180
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
}

/** うみ から 出た 山(3つの みね)。すそ から せりあがる */
function Island({ t }: SceneProps) {
  const rise = span(t, 0.1, 1.1, backOut)
  return (
    <Layer scaleY={rise} scaleX={0.85 + 0.15 * rise} origin={[48, WATERLINE]} opacity={span(t, 0.1, 0.3)}>
      <path d="M18 92 L25.4 77.6 Q26.6 75.6 28 77.4 L36 83.6 Q38.2 84.6 40.2 82.4 L44.4 72.8 Q46 70.2 47.8 71 Q49.2 71.4 50.4 73 L55.4 81.6 Q58 85 61 82.2 L68.2 73 Q70 70.6 71.8 72.8 L80 92 Z" fill={PALETTE.mountain} />
      {/* ひかげ(右がわの 山はだ) */}
      <path d="M47.8 71 Q49.2 71.4 50.4 73 L55.4 81.6 Q58 85 61 82.2 L66 75.5 L68 92 L47.8 92 Z M28 77.4 L36 83.6 Q38.2 84.6 40.2 82.4 L41 92 L28 92 Z M71.8 72.8 L80 92 L70.4 92 Z" fill={PALETTE.mountainShade} />
      {/* すその 岩はだ */}
      <path d="M18 92 L20.4 87 Q48 91.6 77.6 87 L80 92 Z" fill={PALETTE.rockLight} />
      <path d="M26 89.4 q2 -1.4 4 0 M58 89.6 q2.4 -1.4 4.4 0" fill="none" stroke={PALETTE.rockDark} strokeWidth="0.8" strokeLinecap="round" />
      {/* まんなかの みね の すじ(8画目の ひだ) */}
      <Bone char={CHAR} n={8} color={PALETTE.mountainShade} width={0.9} />
      <PineTree x={33.4} y={85.4} height={8} grow={span(t, 0.9, 1.4)} sway={wave(t, 3.2)} />
      <PineTree x={62} y={84.6} height={7} grow={span(t, 1.0, 1.5)} sway={wave(t, 3.6)} />
    </Layer>
  )
}

/** うみ。水平線 から 下 いっぱい。なみ の すじ が ゆっくり ながれる */
function Sea({ t }: SceneProps) {
  const drift = Math.sin((t / 3) * Math.PI * 2) * 2
  const arcs: readonly (readonly [number, number, number])[] = [
    [8, 62, 0.8],
    [86, 60, 0.7],
    [24, 70, 1],
    [100, 72, 1.1],
    [10, 84, 1.2],
    [96, 90, 1.2],
    [20, 100, 1.3],
    [70, 101, 1.3],
    [98, 104, 1.2],
  ]
  return (
    <g>
      <rect x="-2" y={HORIZON} width="113" height={113 - HORIZON} fill={PALETTE.sea} />
      <rect x="-2" y={HORIZON} width="113" height="2.4" fill={PALETTE.seaDark} />
      <rect x="-2" y="97" width="113" height="16" fill={PALETTE.seaDark} opacity="0.35" />
      <g stroke="#ffffff" strokeLinecap="round" fill="none" opacity="0.8" transform={`translate(${r2(drift)} 0)`}>
        {arcs.map(([x, y, s]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y} q${r2(3 * s)} ${r2(-1.6 * s)} ${r2(6 * s)} 0`} strokeWidth={r2(0.9 + s * 0.3)} />
        ))}
      </g>
    </g>
  )
}

/** しまの すそに よせる なみ(みずぎわ の しろい あわ) */
function Surf({ t }: SceneProps) {
  const show = span(t, 0.5, 1.2)
  const sway = Math.sin((t / 2.2) * Math.PI * 2) * 1.2
  return (
    <g opacity={show} fill="none" stroke="#ffffff" strokeLinecap="round">
      <path d={`M15 ${r2(92.6 + sway * 0.3)} Q32 ${r2(96 + sway)} 49 ${r2(94.2 - sway * 0.5)} Q66 ${r2(96 - sway)} 83 ${r2(92.6 + sway * 0.3)}`} strokeWidth="1.8" />
      <path d={`M22 ${r2(97.6 - sway * 0.4)} q8 ${r2(2 + sway)} 16 0 M58 ${r2(98 + sway * 0.4)} q8 ${r2(-2 - sway)} 16 0`} strokeWidth="1.1" opacity="0.7" />
    </g>
  )
}

/** うみ から ときどき 小さな さかなが はねる(にぎやかし) */
function Fish({ t }: SceneProps) {
  const p = span(t, 1.7, 2.5)
  if (p <= 0 || p >= 1) return null
  const x = 96 - p * 16
  const y = 99 - Math.sin(p * Math.PI) * 11
  const angle = Math.atan2(-Math.cos(p * Math.PI) * 11 * Math.PI, -16) * (180 / Math.PI)
  return (
    <Layer x={x} y={y} rotate={angle - 180}>
      <path d="M3.4 0 L6.6 -2.4 L6.6 2.4 Z" fill="#ff8a5c" />
      <ellipse cx="0" cy="0" rx="3.8" ry="2" fill="#ffb27a" />
      <circle cx="-2.2" cy="-0.5" r="0.45" fill={PALETTE.eye} />
    </Layer>
  )
}

/** はばたき の 角度(はね の つけねから、うしろ・ななめ上 を 0 に した 回転) */
function flapAngle(t: number): number {
  // つかれている: ゆっくり ちいさく / 見つけた あと: はやく 大きく
  const tired = 1 - span(t, SEE, SEE + 0.4)
  const period = mix(t, SEE, SEE + 0.4, 1.15, 0.46)
  const amp = mix(t, SEE, SEE + 0.4, 24, 44) + 14 * span(t, LAND - 1.0, LAND - 0.3) * (1 - span(t, LAND - 0.3, LAND))
  const base = -18 + 10 * tired
  return base + wave(t, period) * amp
}

interface FlightState {
  readonly x: number
  readonly y: number
  /** 体の 立ちぐあい(0 = よこむき に とぶ、1 = 立って とまる) */
  readonly up: number
  readonly fold: number
}

/** とりの 場所と かっこう */
function flightAt(t: number): FlightState {
  const up = span(t, LAND - 1.0, LAND, easeInOut)
  const fold = span(t, LAND - 0.1, LAND + 0.55, easeOut)
  const perchY = PEAK[1] + 0.5 - FOOT * SIZE
  if (t < SEE) {
    const p = span(t, ENTER, SEE)
    const x = 128 - 46 * p
    const y = 14 + 13 * easeInOut(p) + wave(t, 1.15) * 1.6
    return { x, y, up, fold }
  }
  const p = span(t, SEE + 0.1, LAND, easeInOut)
  const x = mix(t, SEE + 0.1, LAND, 82, PEAK[0] + 0.3, easeInOut)
  const y = 27 + (perchY - 27) * easeOut(p) + wave(t, 0.46) * 1.2 * (1 - span(t, LAND - 0.6, LAND))
  return { x: t >= LAND ? PEAK[0] + 0.3 : x, y: t >= LAND ? perchY : y, up, fold }
}

type Eye = 'tired' | 'wide' | 'normal' | 'closed'

function eyeAt(t: number): Eye {
  if (t < ENTER + 0.4) return 'normal'
  if (t < SEE) return 'tired'
  if (t < SEE + 0.8) return 'wide'
  if (t < LAND + 0.5) return 'normal'
  return 'closed'
}

function EyeMark({ eye }: { readonly eye: Eye }) {
  // あたまの 中で、くちばし の ほう(左)に よった 目
  if (eye === 'closed') return <path d="M-4 -2 q1 1.1 2 0" fill="none" stroke={PALETTE.eye} strokeWidth="0.6" strokeLinecap="round" />
  const r = eye === 'wide' ? 0.95 : 0.7
  return (
    <>
      <circle cx="-3.1" cy="-1.9" r={r} fill={PALETTE.eye} />
      {eye === 'wide' && <circle cx="-3.4" cy="-2.2" r="0.3" fill="#ffffff" />}
      {eye === 'tired' && <path d="M-4.4 -3 L-1.8 -2.1" stroke={OUTLINE} strokeWidth="1.1" strokeLinecap="round" />}
    </>
  )
}

/** はね(つけね が 0,0。うしろへ のびる)。far は むこう がわ */
function Wing({ angle, far }: { readonly angle: number; readonly far?: boolean }) {
  return (
    <Layer rotate={angle} origin={[-1.2, -1.2]} x={far ? 1.4 : 0} y={far ? -0.8 : 0}>
      <path d="M-1.2 -1.2 Q2.6 -6.2 12 -3.6 Q15.6 -2 13.4 0.4 Q5 3.6 -1.2 -1.2 Z" fill={far ? WING_FAR : WING} stroke={OUTLINE} strokeWidth="0.4" strokeLinejoin="round" />
      {!far && <path d="M3 -2.6 Q8 -3.6 11.6 -1.8" fill="none" stroke="#a8c4e6" strokeWidth="0.6" strokeLinecap="round" />}
    </Layer>
  )
}

/** 主役の とり。向きは 左。とんでいる とき は よこむき、とまる とき は 体が 立つ */
function Heron({ t }: SceneProps) {
  const flight = flightAt(t)
  const eye = eyeAt(t)
  const tired = 1 - span(t, SEE, SEE + 0.4)
  const wingAngle = mix(flight.fold, 0, 1, flapAngle(t), 24)
  const farAngle = mix(flight.fold, 0, 1, flapAngle(t - 0.07) + 14, 30)
  const breath = t >= LAND + 0.5 ? wave(t - LAND, 1.8) * 0.5 : 0
  const bodyAngle = -14 * tired - 6 * span(t, SEE + 0.1, LAND - 1.0) * (1 - flight.up) + 46 * flight.up
  const legs = span(t, LAND - 0.7, LAND - 0.2)
  const hip = rot(-1.2, 3.6, bodyAngle)
  // 着地の ひとことで、体が すこし しずむ
  const settle = Math.sin(span(t, LAND, LAND + 0.4) * Math.PI) * 0.8
  return (
    <Layer x={flight.x} y={flight.y + settle * SIZE} scale={SIZE}>
      {/* 足(体の むき に かかわらず ま下に のびる)。とんでいる ときは たたんで かくれる */}
      {legs > 0 && (
        <g opacity={legs} stroke={LEG} strokeWidth="0.9" strokeLinecap="round" fill="none">
          <path d={`M${r2(hip[0] - 1)} ${r2(hip[1] - 0.6)} L${r2(hip[0] - 1.4)} ${r2(FOOT)} l-1.8 0.1`} />
          <path d={`M${r2(hip[0] + 1)} ${r2(hip[1] - 0.6)} L${r2(hip[0] + 0.8)} ${r2(FOOT)} l-1.8 0.1`} strokeWidth="0.8" />
          <path d={`M${r2(hip[0] - 2.2)} ${r2(FOOT - 0.1)} l-0.6 0.2 M${r2(hip[0] - 0.4)} ${r2(FOOT - 0.1)} l-0.6 0.2`} strokeWidth="0.5" />
        </g>
      )}
      <Layer rotate={bodyAngle} y={breath * -0.3} scaleY={1 + breath * 0.03}>
        {/* むこうの はね → しっぽ → 体 → あたま → くちばし・目 → てまえの はね */}
        <Wing angle={farAngle} far />
        <path d="M6.6 -1.4 L15 -2.8 L14 0.2 L15.4 2.6 L6.2 2.8 Z" fill={WING_FAR} stroke={OUTLINE} strokeWidth="0.4" strokeLinejoin="round" />
        <ellipse cx="0" cy="0" rx="8" ry="4.5" fill={BODY} stroke={OUTLINE} strokeWidth="0.4" />
        <circle cx="-8" cy="-1.4" r="3.5" fill={BODY} stroke={OUTLINE} strokeWidth="0.4" />
        {/* あたまの かんむり(1画目の はねた かみ) */}
        <path d="M-9 -4.6 Q-10.4 -7.4 -8.2 -7.8 M-7.4 -4.8 Q-8 -8 -5.6 -8.2" fill="none" stroke={WING} strokeWidth="0.9" strokeLinecap="round" />
        <path d="M-11.2 -2.2 L-16.4 -0.4 L-11 0.8 Z" fill={PALETTE.beak} stroke="#d99a1e" strokeWidth="0.3" strokeLinejoin="round" />
        <g transform="translate(-5 -1)">
          <EyeMark eye={eye} />
        </g>
        {eye === 'closed' && <circle cx="-8" cy="0.6" r="0.9" fill={PALETTE.cheek} opacity="0.7" />}
        <Wing angle={wingAngle} />
      </Layer>
    </Layer>
  )
}

/** とりの あたま の 画面での 場所(しるし を そえる ため) */
function headSpot(t: number): { readonly x: number; readonly y: number } {
  const f = flightAt(t)
  const tired = 1 - span(t, SEE, SEE + 0.4)
  const angle = -14 * tired - 6 * span(t, SEE + 0.1, LAND - 1.0) * (1 - f.up) + 46 * f.up
  const [hx, hy] = rot(-8, -1.4, angle)
  return { x: f.x + hx * SIZE, y: f.y + hy * SIZE }
}

/** とまった あと、はねが 1まい ひらひら おちる(とりが ここに おりた しるし) */
function Feather({ t }: SceneProps) {
  const p = span(t, LAND + 0.2, LAND + 2.4)
  if (p <= 0 || p >= 1) return null
  const x = 56 + Math.sin(p * 8) * 5 + p * 10
  const y = 56 + p * 36
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(Math.sin(p * 8) * 55 + 20)})`} opacity={1 - span(t, LAND + 1.9, LAND + 2.4)}>
      <path d="M-3.2 0 Q0 -1.6 3.2 0 Q0 1.6 -3.2 0 Z" fill={BODY} stroke={OUTLINE} strokeWidth="0.35" />
      <path d="M-3.2 0 L3.2 0" stroke={OUTLINE} strokeWidth="0.3" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const head = headSpot(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={14} y={14} r={5.4} />
        <Clouds t={t} at={[[52, 8, 0.7], [92, 28, 0.55]]} speed={1} />
        <Sea t={t} />
        <Island t={t} />
        <Surf t={t} />
        <Fish t={t} />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.25)}>
          <Heron t={t} />
        </Layer>
        <Sweat t={t} x={head.x + 3} y={head.y - 6} show={during(t, ENTER + 0.5, SEE, 0.3)} dir={1} />
        <Notice x={head.x} y={head.y} r={5} show={during(t, SEE, SEE + 0.9, 0.2)} />
        <Sigh x={head.x - 7} y={head.y + 2} p={span(t, LAND + 0.6, LAND + 1.6, easeOut)} show={during(t, LAND + 0.6, LAND + 1.6, 0.2)} />
        <Feather t={t} />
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
    { at: 0, label: 'うみから 山が せりあがる', sound: 'pop' },
    { at: ENTER, label: 'つかれた とりが とんでくる' },
    { at: SEE, label: 'しまを 見つけた', sound: 'pop' },
    { at: LAND - 0.7, label: 'はばたいて おりてくる' },
    { at: LAND, label: 'てっぺんに とまって、はねを たたむ', sound: 'pop' },
    { at: LAND + 0.6, label: 'ふう。ひとやすみ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '島 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
