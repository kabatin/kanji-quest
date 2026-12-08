/*
 * 造(つくる): 牛が ざいもくを はこんできて、人が それで 家を つくる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(牛)  … 丘の上に たつ 家の 骨ぐみ。
 *                    1画目 = 屋根に たてかけた いた、2画目 = 屋根の したの よこ木、
 *                    3画目 = 家の まんなかの はしら、4画目 = 丘の ふちの どだい(土台)
 *   5〜7画目(口)  … 牛の からだ(口の かたち の 四角)。もーと 鳴く 牛
 *   8画目(丶)    … 人の あたまの 上の ひとつぶ(あせ・ひかり)
 *   9画目         … 牛を つれてきた 人の からだ
 *   10画目(辶)   … 牛が あるく みち(ななめに 下る 長い 道)
 *
 * ながれ
 *   みち が のびる → 牛が ざいもくを せおって、人と いっしょに あるいてくる(重くて あせが出る)
 *   → 「もー」と 鳴く → ついて ほっと する → 人が ざいもくを おろす → 牛は かるくなって にっこり
 *   → 人が とんとん 木を うち、丘の上に 家が 立つ → 牛は うれしそう → ほね が ひかって、絵が うすくなり、字「造」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Clouds, Dust, Hearts, Hills, LOOKS, mixLimb, PALETTE, Person, Sigh, Sun, Sweat, walk, type Limb, type LimbAngles } from '../sceneFigures'

const CHAR = '造'

/** くぎり の時間(秒) */
const COME = 0.5
const MOO = 2.0
const STOP = 3.8
const UNTIE = 4.4
const SLIDE = 5.0
const RELIEF = 6.3
const BUILD = 6.8
const CHEER = 8.2
const INK = 8.8
const DONE = 11.3
const DURATION = 12

/** 牛の まんなか(x)。道を あるいて ついた ところ */
const OX_STOP = 62
/** 人(こし)の x。からだ が 9画目に のる */
const MAN_STOP = 21
/** 丘の 上の おおきさ(4画目 の たかさ) */
const HILL_TOP = 47

/** みち の 中心線(x, y)。10画目 の かたち。みぎ下がり */
const ROAD: readonly (readonly [number, number])[] = [
  [-12, 83.8],
  [15.5, 83.8],
  [28, 83.2],
  [47.6, 86.9],
  [63.75, 91.25],
  [79, 94.9],
  [90, 96],
  [122, 96.6],
]

/** みち の 高さ(y)。まわりの 2点から つなぐ */
function roadY(x: number): number {
  for (let i = 1; i < ROAD.length; i += 1) {
    const [x1, y1] = ROAD[i]
    if (x <= x1 || i === ROAD.length - 1) {
      const [x0, y0] = ROAD[i - 1]
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
    }
  }
  return ROAD[ROAD.length - 1][1]
}

/** みち の かたむき(度) */
function roadAngle(x: number): number {
  return (Math.atan2(roadY(x + 8) - roadY(x - 8), 16) * 180) / Math.PI
}

const OX = {
  coat: '#b27a4c',
  coatDark: '#8f5d38',
  patch: '#f6ead4',
  muzzle: '#f2c9b4',
  horn: '#f8efd6',
  hoof: '#4a3426',
  rope: '#d8b06a',
  mouth: '#a8403a',
} as const

const DOWN_TO_UP = (a: number, b: number, k: number) => a + (b - a) * k

/** 牛の うごき(いちど ここで きめる) */
function oxState(t: number) {
  const x = mix(t, COME, STOP - 0.3, -3, OX_STOP, easeInOut)
  const walking = span(t, COME, COME + 0.3) * (1 - span(t, STOP - 0.5, STOP))
  // 鳴く(1回目は あるきながら、2回目は ほっと したあと)
  const moo1 = during(t, MOO, MOO + 1.1, 0.2)
  const moo2 = during(t, RELIEF + 0.3, RELIEF + 1.1, 0.2)
  const moo = Math.max(moo1, moo2)
  const mouth = moo * (0.55 + 0.45 * Math.abs(wave(t, 0.5)))
  // あたま: おもくて うなだれる → 鳴くとき 上げる → ほっと して すこし 上
  const tired = 1 - span(t, RELIEF - 0.2, RELIEF + 0.4)
  const headAngle = DOWN_TO_UP(-6, 15, tired) - moo1 * 22 - moo2 * 10 + wave(t, 1.2) * 1.5
  const relieved = t >= RELIEF
  return { x, walking, moo, moo1, moo2, mouth, headAngle, relieved }
}

/** あし 1本。つけね(hx)を じくに ふる。うごく ときだけ ふる */
function Leg({ hx, swing, color }: { readonly hx: number; readonly swing: number; readonly color: string }) {
  return (
    <g transform={`translate(${hx} -15) rotate(${swing})`}>
      <rect x="-2.1" y="0" width="4.2" height="12.4" rx="1.8" fill={color} />
      <rect x="-2.4" y="11.2" width="4.8" height="3.8" rx="1.5" fill={OX.hoof} />
    </g>
  )
}

/** 牛の あたま。くびの つけね が 原点。みぎむき。mouth 0〜1 で 口を あける */
function OxHead({ mouth, happy, tired }: { readonly mouth: number; readonly happy: boolean; readonly tired: number }) {
  return (
    <>
      {/* むこうがわの つの と みみ */}
      <path d="M3 -6 Q1.4 -11.4 5.4 -12.6 Q4 -9.6 5.6 -6 Z" fill={OX.horn} opacity="0.85" />
      {/* くび から あたま */}
      <ellipse cx="3.2" cy="2.4" rx="8.4" ry="7.4" fill={OX.coat} />
      <ellipse cx="9.4" cy="3" rx="8.2" ry="7.2" fill={OX.coat} />
      {/* ひたいの しろ い もよう */}
      <ellipse cx="11.2" cy="-1.6" rx="2.2" ry="3" fill={OX.patch} />
      {/* した あご(口を あけると さがる) */}
      <ellipse cx="16" cy={8.6 + mouth * 3.2} rx="5.2" ry="2.8" fill={OX.muzzle} />
      {/* 口の なか */}
      {mouth > 0.05 && <ellipse cx="18" cy={7.8 + mouth * 1.5} rx="4.3" ry={0.4 + mouth * 2.7} fill={OX.mouth} />}
      {/* うえの はな(ふくらんだ 鼻) */}
      <ellipse cx="17.2" cy="4.6" rx="6.4" ry="4.4" fill={OX.muzzle} />
      <ellipse cx="21.2" cy="3.4" rx="0.9" ry="1.3" fill={OX.hoof} />
      {/* ほっぺ */}
      <ellipse cx="12.4" cy="5.8" rx="2.3" ry="1.6" fill="#ff9d9d" opacity="0.65" />
      {/* め: つかれて 半分 / ふつう / にっこり */}
      {happy ? (
        <path d="M8.8 0.6 Q10.6 -1.6 12.4 0.6" fill="none" stroke={PALETTE.eye} strokeWidth="1.1" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx="10.8" cy="0.6" rx="1.15" ry={1.2 - tired * 0.7} fill={PALETTE.eye} />
          {tired > 0.3 && <path d="M8.9 -0.4 Q10.8 -1.4 12.7 -0.4" fill="none" stroke={OX.coatDark} strokeWidth="1" strokeLinecap="round" />}
        </>
      )}
      {/* てまえの みみ と つの */}
      <ellipse cx="2.6" cy="-4.6" rx="4" ry="1.9" fill={OX.coatDark} transform="rotate(-28 2.6 -4.6)" />
      <path d="M6.2 -6 Q4.4 -12.4 9.6 -13.6 Q7.4 -10 8.8 -5.4 Z" fill={OX.horn} />
    </>
  )
}

/** ざいもく 1本。x, y は まんなか。よこむき。右の 切り口 が 見える */
function Log({ x, y, length, angle = 0 }: { readonly x: number; readonly y: number; readonly length: number; readonly angle?: number }) {
  const r = 2.3
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x={-length / 2} y={-r} width={length} height={r * 2} rx="1.2" fill={PALETTE.bark} />
      <rect x={-length / 2 + 1} y={-r + 0.7} width={length - 2} height="1" rx="0.5" fill={PALETTE.barkDark} opacity="0.5" />
      <ellipse cx={length / 2} cy="0" rx="1.5" ry={r} fill="#f3d3a0" />
      <ellipse cx={length / 2} cy="0" rx="0.7" ry="1.1" fill="#d9ae72" />
    </g>
  )
}

const LOG_LENGTH = 22
/** せなかに つんだ 3本(した から)。ox の ぶんの y(せなか=-33) */
const RACK = [
  { dx: 0.5, dy: -35.4 },
  { dx: -0.8, dy: -40, },
  { dx: 0.8, dy: -44.6 },
] as const
/** おろした 山。ひとつ めが いちばん 下 */
const PILE = [
  { x: 35, dy: -2.4 },
  { x: 36.4, dy: -7 },
  { x: 34.4, dy: -11.6 },
] as const

/** 牛の 体と あし と しっぽ(ざいもくは べつ) */
function OxBody({ t, state }: { readonly t: number; readonly state: ReturnType<typeof oxState> }) {
  const stride = state.x * 0.37
  const swing = (k: number) => Math.sin(stride + k) * 17 * state.walking
  const bob = Math.abs(Math.sin(stride)) * 0.5 * state.walking
  const tailSway = wave(t, 1.3) * 5
  return (
    <>
      {/* むこうがわの あし */}
      <Leg hx={-8.5} swing={swing(Math.PI)} color={OX.coatDark} />
      <Leg hx={11.5} swing={swing(0)} color={OX.coatDark} />
      <g transform={`translate(0 ${-bob})`}>
        {/* しっぽ */}
        <g transform={`rotate(${tailSway} -16.5 -28)`}>
          <path d="M-16.4 -29 Q-21 -24 -19.6 -15.5" fill="none" stroke={OX.coatDark} strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="-19.6" cy="-14" rx="1.9" ry="3" fill={PALETTE.hairDark} />
        </g>
        {/* どう */}
        <rect x="-17.5" y="-33" width="35" height="20" rx="9.5" fill={OX.coat} />
        <rect x="-15" y="-19.4" width="30" height="5.6" rx="2.8" fill={OX.coatDark} opacity="0.55" />
        <ellipse cx="-7" cy="-27" rx="6" ry="4" fill={OX.patch} />
        {/* くび から あたま */}
        <g transform={`translate(15 -24.5) rotate(${state.headAngle})`}>
          <OxHead mouth={state.mouth} happy={state.relieved} tired={1 - span(t, RELIEF - 0.2, RELIEF + 0.4)} />
        </g>
      </g>
      {/* てまえの あし */}
      <Leg hx={-12.5} swing={swing(0)} color={OX.coat} />
      <Leg hx={7.5} swing={swing(Math.PI)} color={OX.coat} />
    </>
  )
}

/** せなかの ざいもく(おろす まで)と、ひもの かけ ぐあい */
function Load({ t, cx, g, angle }: { readonly t: number; readonly cx: number; readonly g: number; readonly angle: number }) {
  return (
    <g transform={`translate(${cx} ${g}) rotate(${angle})`}>
      {RACK.map((p, i) => {
        // うえの 1本 から じゅんに おろす
        const out = 2 - i
        const start = SLIDE + out * 0.35
        const k = span(t, start, start + 0.65, easeIn)
        if (k >= 1) return null
        const fall = k
        const drop = PILE[i]
        const px = mix(t, start, start + 0.65, p.dx, drop.x - cx, easeIn)
        const py = DOWN_TO_UP(p.dy, drop.dy + (roadY(drop.x) - g), fall)
        return <Log key={i} x={px} y={py} length={LOG_LENGTH} angle={-angle * (1 - fall)} />
      })}
      {/* ひも(まだ ざいもくが ある あいだ) */}
      {t < SLIDE + 0.4 && (
        <g opacity={1 - span(t, UNTIE, SLIDE)}>
          <rect x="-6.6" y="-46.6" width="1.5" height="15" rx="0.7" fill={OX.rope} />
          <rect x="5.4" y="-46.6" width="1.5" height="15" rx="0.7" fill={OX.rope} />
        </g>
      )}
    </g>
  )
}

/** おろした ざいもくの 山(道の うえ) */
function LogPile({ t }: SceneProps) {
  return (
    <>
      {PILE.map((p, i) => {
        const out = 2 - i
        const start = SLIDE + out * 0.35
        const land = span(t, start + 0.6, start + 0.7)
        if (land <= 0) return null
        // いえに なる ころ、1本ずつ へっていく
        const used = span(t, BUILD + 0.3 + i * 0.4, BUILD + 0.8 + i * 0.4)
        if (used >= 1) return null
        return (
          <g key={i} opacity={1 - used}>
            <Log x={p.x} y={roadY(p.x) + p.dy} length={LOG_LENGTH} angle={i === 1 ? -3 : i === 2 ? 2 : 0} />
          </g>
        )
      })}
    </>
  )
}

/** 丘 と その 上の ふち(4画目) */
function Mound({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, easeOut)
  return (
    <Layer scaleY={rise} origin={[66, 92]}>
      <path d={`M14 92 C24 72 30 ${HILL_TOP + 2} 42 ${HILL_TOP} L92 ${HILL_TOP} C104 ${HILL_TOP + 2} 110 72 124 92 Z`} fill="#b9e0a0" />
      <path d={`M36 ${HILL_TOP + 3} C37 ${HILL_TOP + 1} 40 ${HILL_TOP} 44 ${HILL_TOP} L92 ${HILL_TOP} C98 ${HILL_TOP} 100 ${HILL_TOP + 2} 101 ${HILL_TOP + 3} Z`} fill="#98cf7c" />
      <path d="M38 62 q3 -2 6 0 M96 66 q3 -2 6 0 M30 76 q3 -2 6 0" fill="none" stroke="#98cf7c" strokeWidth="1.3" strokeLinecap="round" />
    </Layer>
  )
}

/** 道と 手前の 地面。道は 10画目 の かたち(まっすぐ ではなく ななめに 下る) */
function Road({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, easeOut)
  const line = ROAD.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
  const ground = `${line} L122 112 L-12 112 Z`
  const reveal = mix(t, 0, 0.8, -12, 122, easeOut)
  return (
    <>
      <path d={ground} fill={PALETTE.grass} opacity={grow} />
      <path d={line} fill="none" stroke={PALETTE.soilDark} strokeWidth="7.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="300" strokeDashoffset={(1 - grow) * 300} opacity={grow} />
      <path d={line} fill="none" stroke={PALETTE.soil} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="300" strokeDashoffset={(1 - grow) * 300} />
      {/* 手前の 草 */}
      {[6, 34, 58, 88, 104].map((x) => (
        <path key={x} d={`M${x} ${roadY(x) + 6.5} l1.4 -3.4 l1 3 l1.5 -3.8 l0.8 4.2 Z`} fill={PALETTE.leaf} opacity={reveal > x ? 1 : 0} />
      ))}
    </>
  )
}

/** 丘の 上に 立つ 家。骨ぐみ(1〜4画目)が 立って、かべ と 屋根 が つく */
function HouseOnHill({ t }: SceneProps) {
  const sill = span(t, BUILD, BUILD + 0.5, backOut)
  const post = span(t, BUILD + 0.35, BUILD + 0.85, backOut)
  const wall = span(t, BUILD + 0.8, BUILD + 1.2)
  const roof = span(t, BUILD + 1.0, BUILD + 1.5, backOut)
  const plank = span(t, BUILD + 1.4, BUILD + 1.8, backOut)
  if (sill <= 0) return null
  return (
    <>
      {/* どだい(4画目) */}
      <Layer scaleX={sill} origin={[67, HILL_TOP]}>
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={4.4} />
      </Layer>
      {/* かべ */}
      <Layer opacity={wall}>
        <rect x="52" y="31" width="31" height={HILL_TOP - 31} fill={PALETTE.wall} />
        <rect x="55" y="35.4" width="6.4" height="6" rx="1" fill={PALETTE.windowLight} stroke={PALETTE.wood} strokeWidth="1" />
        <rect x="71.6" y="35.4" width="6.4" height="6" rx="1" fill={PALETTE.windowLight} stroke={PALETTE.wood} strokeWidth="1" />
      </Layer>
      {/* まんなかの はしら(3画目) */}
      <Layer scaleY={post} origin={[66, HILL_TOP]}>
        <rect x="64.6" y="31" width="3.2" height={HILL_TOP - 31} fill={PALETTE.bark} />
        <rect x="64.6" y="31" width="1" height={HILL_TOP - 31} fill={PALETTE.barkDark} opacity="0.5" />
      </Layer>
      {/* 屋根 */}
      <Layer scale={roof} origin={[66, 32]}>
        <path d="M66 12.5 L42 31.4 L90 31.4 Z" fill={PALETTE.roof} />
        <path d="M66 12.5 L90 31.4 L82 31.4 Z" fill="#000000" opacity="0.08" />
        <rect x="51" y="30.2" width="33" height="2.4" rx="1.1" fill={PALETTE.bark} />
        <circle cx="66" cy="22.4" r="2.2" fill={PALETTE.windowLight} stroke={PALETTE.wood} strokeWidth="0.9" />
      </Layer>
      {/* たてかけた いた(1画目) */}
      <Layer scale={plank} origin={[42.2, 42.4]}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={3} from={0.12} />
      </Layer>
    </>
  )
}

/** 鳴き声の すじ: 口から みぎ へ ひろがる 3本 */
function Voice({ show, x, y, t }: { readonly show: number; readonly x: number; readonly y: number; readonly t: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.3" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (((t + offset) % 1) + 1) % 1
        const cx = x + 3 + p * 7
        const h = 2.2 + p * 3.2
        return <path key={offset} d={`M${cx} ${y - h} Q${cx + 2.6} ${y} ${cx} ${y + h}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** 牛を つれてきた 人 */
function Man({ t }: SceneProps) {
  const w = walk(t, { from: -34, to: MAN_STOP, start: 1.0, end: STOP + 0.1, build: 'adult', armSwing: 12 })
  const hang: LimbAngles = { swing: 3, bend: 8 }
  const base = w.pose.rightArm ?? hang
  // ひもを ほどく: ざいもくの ほうへ 手を のばす
  const untie = span(t, UNTIE, UNTIE + 0.4, easeInOut) * (1 - span(t, SLIDE + 0.5, SLIDE + 1.0))
  const reach = { to: [43 + wave(t, 0.5) * 0.8, 51] as [number, number] }
  // とんとん うつ(つちで ざいもくを うって 家に する)
  const hammerOn = span(t, BUILD - 0.2, BUILD + 0.2) * (1 - span(t, CHEER - 0.3, CHEER))
  const hand: [number, number] = [31, 60 + 7 * wave(t, 0.55)]
  let right: Limb = mixLimb(base, reach, untie)
  right = mixLimb(right, { to: hand }, hammerOn)
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  right = mixLimb(right, { swing: 160 + wave(t, 0.5) * 6, bend: 12 }, cheer)
  const leftBase = w.pose.leftArm ?? hang
  const left = mixLimb(leftBase, { swing: 150 - wave(t, 0.5) * 6, bend: 12 }, cheer)
  const face = t < STOP ? 'normal' : t < BUILD ? 'smile' : t < CHEER ? 'strain' : 'joy'
  const hopHeight = Math.abs(wave(t - CHEER, 0.7)) * 2 * span(t, CHEER + 0.3, CHEER + 0.5)
  const tools = hammerOn > 0.5 && cheer < 0.3 ? ({ right: { kind: 'stick', tip: [hand[0] + 4, hand[1] + 8] } } as const) : undefined
  return (
    <Person
      {...w}
      y={83.8}
      look={{ ...LOOKS.man, hairStyle: 'short' }}
      face={face}
      lift={hopHeight}
      tools={tools}
      pose={{ ...w.pose, rightArm: right, leftArm: left, torso: hammerOn * (1 - cheer) * 6 }}
    />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const ox = oxState(t)
  const ground = roadY(ox.x)
  const angle = roadAngle(ox.x)
  const stopped = t >= STOP
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // あたま の 場所(ほぼ): あせ・ためいき・ハート・声 に つかう
  const headX = ox.x + 28
  const headY = ground - 24 + ox.headAngle * 0.25
  const tired = during(t, COME + 0.3, STOP + 0.9, 0.2) * (1 - span(t, RELIEF - 0.4, RELIEF))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={98} y={12} r={5.4} />
        <Hills y={-6} />
        <Clouds t={t} at={[[22, 10, 0.8], [84, 22, 0.7]]} speed={0.8} />
        <Mound t={t} />
        <Road t={t} />
        <HouseOnHill t={t} />
        <LogPile t={t} />
        <Layer opacity={span(t, 0.3, 0.6)}>
          <g transform={`translate(${ox.x} ${ground}) rotate(${angle})`}>
            <OxBody t={t} state={ox} />
          </g>
          <Load t={t} cx={ox.x} g={ground} angle={angle} />
          <Man t={t} />
          <Sweat t={t} x={headX - 4} y={headY - 8} show={tired} dir={1} />
          <Sigh x={headX + 6} y={headY + 6} p={span(t, STOP, STOP + 0.8, easeOut)} show={during(t, STOP, STOP + 0.8, 0.15)} dir={1} />
          <Voice t={t} x={headX + 4} y={headY + 4} show={ox.moo} />
          <Hearts t={t} x={headX - 2} y={headY - 8} show={during(t, RELIEF + 1.2, INK, 0.3)} />
          <Dust x={OX_STOP - 8} y={roadY(OX_STOP - 8)} p={span(t, SLIDE + 1.0, SLIDE + 1.6)} reach={8} />
          <Dust x={OX_STOP - 26} y={roadY(OX_STOP - 26) + 0.4} p={stopped ? span(t, BUILD + 1.4, BUILD + 2.0) : 0} reach={9} />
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
    { at: 0, label: '道が のびる', sound: 'pop' },
    { at: COME, label: '牛が ざいもくを せおって あるいてくる' },
    { at: MOO, label: '「もー」と 鳴く', sound: 'pop' },
    { at: STOP, label: 'ついて ほっと する' },
    { at: SLIDE, label: 'ざいもくを おろす', sound: 'pop' },
    { at: BUILD, label: 'とんとん 木を うって 家を つくる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '造 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
