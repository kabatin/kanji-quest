/*
 * 整(ととのえる): ばらばらの えんぴつを たばねて、とんとん たたいて そろえる。
 *
 * ほね(画と絵の対応)  ※ えんぴつは 人に くらべて 大きめに 描いた(字の 左上 に のせる ため)
 *   1〜7画目(束)    … ひとたばに まとめた えんぴつ(5画目の たて線 が たばの まんなか)
 *   8〜11画目(攵)   … たばを もって、つくえを とんとん たたく うで(てまえの うで が 右がわ で 下へ)
 *   12画目          … つくえの 上の 面
 *   13・15画目      … つくえの あし
 *   14画目          … つくえの なか の いた
 *   16画目          … ゆか
 *
 * ながれ
 *   へやと つくえが できる。つくえの 上は えんぴつが ばらばら
 *   → 女の子が あるいてきて「あれあれ?」と こまる(?)
 *   → えんぴつを ひろいあげて、ゴムで ひとたばに する
 *   → つくえを とんとん とんとん。ながい えんぴつ から じゅんに 下がって そろう
 *   → ぴったり そろって 大よろこび → ほね が ひかり、絵が うすくなって 字「整」が のこる
 *
 * 人は Person(あるきは walk)。両手で もつ えんぴつ は held(てまえの 手と むこうの 手 の あいだ)。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Desk, Dust, LOOKS, mixLimb, PALETTE, Person, Question, Room, shade, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '整'

/** くぎり の時間(秒) */
const ARRIVE = 2.1
const WORRY = 2.0
const GATHER = 2.7
const BAND = 3.5
/** つくえを たたく 時刻(とんとん とん) */
const TAPS = [4.1, 4.6, 5.1] as const
const CHEER = 5.5
const INK = 6.6
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const CHILD_X = 40
const CHILD_HEIGHT = 44

/** つくえ(上の 面 が y = 74) */
const DESK_X = 72
const DESK_WIDTH = 44
const DESK_TOP = 74

/** えんぴつ 1ぽん の 大きさ */
const PENCIL_LEN = 16
const PENCIL_W = 2
const PENCIL_GAP = 2.1

/** たば を もつ 手 の はこび(x は 手の まんなか、y は たば の まんなか) */
const GRIP_X = 56
const TAP_LIFT = 9
/** たたく まえ・あと に 手で もっている たかさ(TAP_LIFT の わりあい) */
const HOVER = 0.45
/** たば の まんなか の たかさ(底 が つくえ に とどく とき) */
const TAP_Y = DESK_TOP - PENCIL_LEN / 2
const COLORS = [PALETTE.sun, '#e5463b', '#4f9be0', '#55b86e', '#9b6fd6'] as const

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── えんぴつ ───── */

/** はじめの ばらばら(つくえ の 上。x、よこ たおし の かたむき(90 = まよこ)、のっている 高さ) */
const SCATTER: readonly { readonly x: number; readonly angle: number; readonly rise: number }[] = [
  { x: 63, angle: 84, rise: 0 },
  { x: 67, angle: -98, rise: 2 },
  { x: 71, angle: 101, rise: 0 },
  { x: 74, angle: -80, rise: 2 },
  { x: 69, angle: 94, rise: 4 },
]
/** たばに した とき の、1ぽんずつ の とびだし(たたくと 下がって そろう) */
const STAGGER: readonly number[] = [0, 3.6, 1.4, 4.4, 2.2]

/** たたく たびに とびだし が へる(1 → 0) */
function stagger(t: number): number {
  return 1 - 0.5 * span(t, TAPS[0], TAPS[0] + 0.12, easeOut) - 0.35 * span(t, TAPS[1], TAPS[1] + 0.12, easeOut) - 0.15 * span(t, TAPS[2], TAPS[2] + 0.12, easeOut)
}

/** たば の 中心の たかさ: たばの 底 が つくえ に とどく ときが TAP_Y。たたく まえに 持ちあげて、すとんと おろす */
function bundleY(t: number): number {
  const [first] = TAPS
  const last = TAPS[TAPS.length - 1]
  const cycles = TAPS.reduce((sum, tap) => sum + span(t, tap - 0.45, tap - 0.25, easeOut) * (1 - span(t, tap - 0.25, tap, easeIn)), 0)
  const hover = HOVER * (1 - span(t, first - 0.45, first - 0.25)) + HOVER * span(t, last + 0.05, last + 0.3)
  return TAP_Y - TAP_LIFT * (hover + cycles) - 7 * span(t, CHEER, CHEER + 0.45, easeOut)
}
/** えんぴつ 1ぽん(中心が 0,0、さき が 上、けしゴム が 下) */
function Pencil({ x, y, angle, color }: { readonly x: number; readonly y: number; readonly angle: number; readonly color: string }) {
  const h = PENCIL_LEN / 2
  const w = PENCIL_W / 2
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)})`}>
      <rect x={-w} y={h - 2.2} width={PENCIL_W} height={2.2} rx="0.5" fill="#f4a0b0" />
      <rect x={-w} y={h - 3.2} width={PENCIL_W} height={1.1} fill="#c9ced6" />
      <rect x={-w} y={-h + 2.6} width={PENCIL_W} height={PENCIL_LEN - 5.8} fill={color} />
      <rect x={0.1} y={-h + 2.6} width={w - 0.1} height={PENCIL_LEN - 5.8} fill={shade(color, 0.2)} />
      <path d={`M${-w} ${-h + 2.6} L0 ${-h} L${w} ${-h + 2.6} Z`} fill="#f3d3a0" />
      <path d={`M-0.45 ${-h + 0.9} L0 ${-h} L0.45 ${-h + 0.9} Z`} fill="#4a4a4a" />
    </g>
  )
}

/** ゴムで たばねた しるし(たば の まんなか に ぱちん と かかる) */
function Band({ x, y, t }: { readonly x: number; readonly y: number; readonly t: number }) {
  const snap = span(t, BAND, BAND + 0.25, backOut)
  if (snap <= 0) return null
  const half = ((PENCIL_GAP * 4 + PENCIL_W) / 2 + 0.5) * (1 + Math.max(0, 1 - snap) * 0.6)
  return <rect x={x - half} y={y - 0.9} width={half * 2} height={1.8} rx="0.9" fill="#e5463b" opacity={Math.min(1, snap * 2)} />
}

/** てに もつ ぶん の すべて(ばらばら → たば)。held に わたす */
function Pencils({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  const f = stagger(t)
  return (
    <>
      {SCATTER.map((s, i) => {
        const k = span(t, GATHER + i * 0.1, GATHER + 0.55 + i * 0.1, easeInOut)
        const off = (i - 2) * PENCIL_GAP
        const bottom = hand[1] + PENCIL_LEN / 2 - STAGGER[i] * f
        const endX = hand[0] + off
        const endY = bottom - PENCIL_LEN / 2
        const startY = DESK_TOP - PENCIL_W / 2 - s.rise
        const x = lerp(s.x, endX, k)
        const y = lerp(startY, endY, k) - Math.sin(k * Math.PI) * 5
        return <Pencil key={COLORS[i]} x={x} y={y} angle={lerp(s.angle, 0, k)} color={COLORS[i]} />
      })}
      <Band x={hand[0]} y={hand[1] + 0.5} t={t} />
    </>
  )
}

/* ───── 女の子 ───── */

const HANG: Limb = { swing: 3, bend: 8 }

function childAt(t: number, hand: Pt): PersonProps {
  const walking = walk(t, { from: CHILD_X - 62, to: CHILD_X, start: 0.8, end: ARRIVE, build: 'child', height: CHILD_HEIGHT })
  const reach: Limb = { to: [60, DESK_TOP - 3] }
  // てまえの 手(左)と むこうの 手(右)で、たばを はさんで もつ
  const near: Limb = { to: [hand[0] - 0.6, hand[1]] }
  const far: Limb = { to: [hand[0] + 0.7, hand[1] - 0.7] }
  const leftArm = keyed<Limb>(t, [[WORRY + 0.4, HANG], [GATHER, reach], [GATHER + 0.7, near]], mixLimb)
  const rightArm = keyed<Limb>(t, [[WORRY + 0.4, HANG], [GATHER + 0.1, reach], [GATHER + 0.8, far]], mixLimb)
  const tapping = t >= TAPS[0] - 0.3 && t < CHEER
  const face = t >= CHEER ? 'joy' : tapping ? 'strain' : t >= GATHER + 0.9 ? 'smile' : t >= WORRY ? 'worried' : 'normal'
  const bend = mix(t, WORRY, GATHER, 0, 5) * (1 - span(t, GATHER + 0.8, GATHER + 1.2))
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gazeY: t < GATHER + 0.9 ? 0.6 * span(t, WORRY, WORRY + 0.3) : 0.5,
    pose: t < ARRIVE ? walking.pose : { leftArm, rightArm, torso: bend + (tapping ? 4 : 0), head: t >= CHEER ? -4 : 3 },
  }
}

/** できた とき の きらきら(たば の まわり) */
function Twinkle({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, CHEER + 0.2, INK - 0.1, 0.25)
  if (show <= 0) return null
  const spots: readonly (readonly [number, number, number])[] = [[-8, -8, 0], [9, -4, 0.35], [6, 8, 0.7]]
  return (
    <g stroke="#f2b233" strokeWidth="0.9" strokeLinecap="round" opacity={show}>
      {spots.map(([dx, dy, lag]) => {
        const s = 1.4 + 1.2 * Math.abs(wave(t - lag, 0.7))
        return <path key={dx} d={`M${x + dx - s} ${y + dy} h${2 * s} M${x + dx} ${y + dy - s} v${2 * s}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const hand: Pt = [GRIP_X, bundleY(t)]
  const child = childAt(t, hand)
  const pop = span(t, 0, 0.5, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={84} />
        <Layer scale={pop} opacity={span(t, 0, 0.15)} origin={[DESK_X, GROUND]}>
          <Desk x={DESK_X} y={GROUND} width={DESK_WIDTH} height={GROUND - DESK_TOP} />
        </Layer>
        <Person {...child} held={<Layer opacity={span(t, 0.25, 0.55)}><Pencils t={t} hand={hand} /></Layer>} />
        <Question x={CHILD_X + 6} y={GROUND - CHILD_HEIGHT - 8} show={during(t, WORRY, GATHER + 0.2, 0.2)} t={t} size={9} />
        {TAPS.map((tap) => (
          <Dust key={tap} x={GRIP_X} y={DESK_TOP} p={span(t, tap, tap + 0.35)} reach={5} />
        ))}
        <Twinkle t={t} x={GRIP_X} y={hand[1]} />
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
    { at: 0, label: 'つくえの 上は えんぴつが ばらばら', sound: 'pop' },
    { at: WORRY, label: '女の子が あれあれ? と こまる' },
    { at: GATHER, label: 'えんぴつを ひろいあげる' },
    { at: BAND, label: 'ゴムで ひとたばに する', sound: 'pop' },
    { at: TAPS[0], label: 'とんとん とん と たたいて そろえる', sound: 'pop' },
    { at: CHEER, label: 'ぴったり そろった!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '整 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
