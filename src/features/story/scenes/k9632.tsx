/*
 * 防(ふせぐ): 大雨で 水が ふえる。むらの 人が すきで つちを もりあげて おかを つくり、水を ふせぐ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(阝の うえ)… もりあがった おか(つち の やま)の てっぺん あたり
 *   3画目(丨)         … おかの ひだりの かべ(水が あたる がわ)
 *   4〜7画目(方)       … すきを もって つちを もりあげる 人たち(だいたい 右がわ)
 *   (絵は 字に ぴったり 重ねない。人や すきの 形を まもる)
 *
 * ながれ
 *   雨が ふり、水が ひだりから ふえてくる → 子が 水を みて「たいへん」
 *   → おとなが すきを かついで かけつける → 2人で つちを すくっては おかに もる
 *   → おかが だんだん 高くなる(水も ふえる)→ どっと 大水が おしよせるが、おかが ふせぐ
 *   → 子が ばんざい → ほね が ひかって、絵が うすくなり、字「防」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, House, LOOKS, PALETTE, Notice, Person, personRig, Rain, Sweat, walk, type Expression, type Point } from '../sceneFigures'

const CHAR = '防'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 1.5
const ARRIVE = 3.0
const DIG0 = 3.2
/** ひとかき(すくう → もちあげる → おかに もる)の 長さ と 回数 */
const PERIOD = 1.2
const ROUNDS = 3
const SURGE = 6.9
const CHEER = 7.5
const INK = 8.5
const DONE = 11.5
const DURATION = 12

const GROUND = 96
/** おかの ひだりの すそ(ここは うごかない) */
const MOUND_LEFT = 14
const BLADE = 7
const SOIL_COLOR = PALETTE.soil

/** おかの たかさ(0〜1)。人が つちを もるほど 高くなる */
function moundAt(t: number): number {
  return span(t, DIG0 + 0.6, DIG0 + PERIOD * ROUNDS - 0.2, easeInOut)
}

/** おかの みぎの すそ の x(だんだん ひろがる) */
function moundRight(g: number): number {
  return MOUND_LEFT + 50 * (0.8 + 0.2 * g)
}

/** 水の たかさ(地面から)。おかが 高くなるほど ふえるが、てっぺん までは こない */
function waterDepth(t: number): number {
  const surge = Math.sin(span(t, SURGE, SURGE + 1.1) * Math.PI)
  return 4 + 36 * moundAt(t) + surge * 6
}

function Mound({ t }: SceneProps) {
  const g = moundAt(t)
  if (g <= 0.01) return null
  const grass = span(t, 6.0, 7.2)
  return (
    <Layer scaleX={0.8 + 0.2 * g} scaleY={g} origin={[MOUND_LEFT, GROUND + 1]}>
      <path d="M14 98 C16 66 22 42 36 42 C50 42 58 66 64 98 Z" fill={SOIL_COLOR} />
      {/* ひかげ(みぎがわ)は 少し うすく */}
      <path d="M36 42 C50 42 58 66 64 98 L42 98 C44 74 40 54 36 42 Z" fill={PALETTE.soilDark} opacity="0.35" />
      {/* もりあげたあとの つちの すじ */}
      <path d="M26 80 q3 -2 6 0 M36 66 q3 -2 6 0 M32 90 q3 -2 6 0 M47 82 q3 -2 6 0 M44 70 q3 -2 6 0" fill="none" stroke={PALETTE.soilDark} strokeWidth="1.1" strokeLinecap="round" />
      {/* しばらくすると 草が はえる */}
      <path d="M23 62 C26 48 29 42 36 42 C44 42 49 49 52 62 Q38 54 23 62 Z" fill={PALETTE.grass} opacity={grass} />
    </Layer>
  )
}

/** ひだりから ふえてくる 水。おかの うしろ(ひだり)に たまる */
function Flood({ t }: SceneProps) {
  const front = Math.min(mix(t, 0.4, 3.4, -4, 40), MOUND_LEFT + 6)
  if (front <= 0) return null
  const depth = waterDepth(t) * span(t, 0.4, 1.4)
  const top = GROUND + 1.5 - depth
  const surge = Math.sin(span(t, SURGE, SURGE + 1.1) * Math.PI)
  const pts: string[] = []
  for (let x = -2; x <= front; x += 2) {
    // おしよせた 水は おかに ぶつかって もりあがる
    const slap = surge * 7 * Math.exp(-(((x - MOUND_LEFT + 3) / 7) ** 2))
    pts.push(`${x} ${(top + Math.sin(x * 0.45 + t * 3) * 0.9 - slap).toFixed(2)}`)
  }
  return (
    <g>
      <path d={`M-2 100 L${pts.join(' L')} L${front + 2} ${GROUND + 1.5} L${front + 2} 100 Z`} fill={PALETTE.water} />
      <path d={`M${pts.join(' L')}`} fill="none" stroke={PALETTE.waterLight} strokeWidth="1" strokeLinecap="round" opacity="0.8" />
      {/* おかに あたって はじける しぶき */}
      {surge > 0.05 &&
        [0, 1, 2, 3].map((i) => {
          const p = (i + 1) / 5
          return <circle key={i} cx={MOUND_LEFT - 3 + i * 3 - surge * 2} cy={top - 4 - surge * (6 + i * 3) + Math.sin(i * 2) * 2} r={(1 + i * 0.3) * surge} fill={PALETTE.waterLight} opacity={0.4 + p * 0.5} />
        })}
    </g>
  )
}

/** すきを もつ 手の かたち(おとな 基準の くらい。ざ標は 足もとの x と 地面から の 高さ) */
type Key = { readonly u: number; readonly dx: number; readonly up: number; readonly a: number }
const DIG_KEYS: readonly Key[] = [
  { u: 0, dx: -4, up: 27, a: 105 }, // つちに さす
  { u: 0.3, dx: -4, up: 27, a: 105 },
  { u: 0.55, dx: -2, up: 36, a: 118 }, // もちあげる
  { u: 0.7, dx: -2, up: 38, a: 130 }, // おかの ほうへ ふる
  { u: 0.78, dx: -2, up: 38, a: 130 },
  { u: 1, dx: -4, up: 27, a: 105 },
]
const CHEER_KEY: Key = { u: 0, dx: 0, up: 48, a: 270 }

function keyAt(u: number): Key {
  for (let i = 1; i < DIG_KEYS.length; i++) {
    const b = DIG_KEYS[i]
    if (u <= b.u) {
      const a = DIG_KEYS[i - 1]
      const k = easeInOut(span(u, a.u, b.u))
      return { u, dx: a.dx + (b.dx - a.dx) * k, up: a.up + (b.up - a.up) * k, a: a.a + (b.a - a.a) * k }
    }
  }
  return DIG_KEYS[0]
}

type Digger = {
  readonly x: number
  readonly height: number
  readonly start: number
  readonly cheers: boolean
  readonly look: typeof LOOKS.boy
}

/** すきの 先(はの すぐ まえ)から はの 先 まで の ざ標 */
function bladeEnd(hand: Point, angle: number, length: number, scale: number): { readonly tip: Point; readonly end: Point } {
  const r = (angle * Math.PI) / 180
  const dir: Point = [Math.cos(r), Math.sin(r)]
  const tip: Point = [hand[0] + dir[0] * length, hand[1] + dir[1] * length]
  return { tip, end: [tip[0] + dir[0] * BLADE * scale, tip[1] + dir[1] * BLADE * scale] }
}

/** すきの は。tip から angle の むきに のびる */
function Blade({ tip, angle, scale, soil }: { readonly tip: Point; readonly angle: number; readonly scale: number; readonly soil: number }) {
  return (
    <g transform={`translate(${tip[0].toFixed(2)} ${tip[1].toFixed(2)}) rotate(${angle.toFixed(1)}) scale(${scale})`}>
      <path d="M-0.6 -2.8 L5.4 -2.4 Q7.6 0 5.4 2.4 L-0.6 2.8 Z" fill="#a9b4c0" />
      <path d="M2 -2.6 L5.4 -2.4 Q7.6 0 5.4 2.4 L2 2.6 Z" fill="#8995a3" />
      {soil > 0 && <path d="M0.4 -2.4 Q4 -5.6 7 -1.6 Q8 0 6.4 1.8 Q3 4 0.4 2.4 Z" fill={SOIL_COLOR} opacity={soil} />}
    </g>
  )
}

/** すきで つちを もる 人。ざ標から すきの はの 先 まで 計算し、つちの とぶ 時刻も かえす */
function digPlan(t: number, d: Digger) {
  const scale = d.height / 58
  const length = 21 * scale
  const te = Math.min(Math.max(t - d.start, 0), ROUNDS * PERIOD)
  const u = (te % PERIOD) / PERIOD
  const base = keyAt(u)
  const cheer = d.cheers ? span(t, CHEER, CHEER + 0.4, easeOut) : 0
  const dx = base.dx + (CHEER_KEY.dx - base.dx) * cheer
  const up = base.up + (CHEER_KEY.up - base.up) * cheer
  const angle = base.a + (CHEER_KEY.a - base.a) * cheer
  const hand: Point = [d.x + dx * scale, GROUND - up * scale]
  return { scale, length, hand, angle, u, digging: t >= d.start && t < d.start + ROUNDS * PERIOD }
}

/** 人が すくった つち が、おかへ とんでいく */
function SoilThrow({ t, d }: { readonly t: number; readonly d: Digger }) {
  const scale = d.height / 58
  const releaseKey = DIG_KEYS[3]
  const handAt: Point = [d.x + releaseKey.dx * scale, GROUND - releaseKey.up * scale]
  const from = bladeEnd(handAt, releaseKey.a, 21 * scale, scale).end
  return (
    <>
      {Array.from({ length: ROUNDS }, (_, k) => {
        const p = span(t, d.start + k * PERIOD + 0.7 * PERIOD, d.start + k * PERIOD + 0.7 * PERIOD + 0.55)
        if (p <= 0 || p >= 1) return null
        const g = moundAt(t)
        const to: Point = [moundRight(g) - 2, 90 - 26 * g]
        const x = from[0] + (to[0] - from[0]) * p
        const y = from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 12
        return (
          <g key={k} fill={SOIL_COLOR}>
            <circle cx={x} cy={y} r={2 * scale + 0.4} />
            <circle cx={x + 2.2} cy={y - 1.2} r={1.1 * scale + 0.3} />
            <circle cx={x - 1.8} cy={y + 1} r={0.9 * scale + 0.3} />
          </g>
        )
      })}
    </>
  )
}

function Adult({ t }: SceneProps) {
  const d: Digger = { x: 78, height: 58, start: DIG0, cheers: false, look: LOOKS.man }
  const w = walk(t, { from: 128, to: d.x, start: ARRIVE_FROM, end: ARRIVE, build: 'adult', height: d.height, step: d.height * 0.38, armSwing: 14 })
  const plan = digPlan(t, d)
  // 着いたら すきを かたから おろして つちに さす
  const settle = span(t, ARRIVE, DIG0, easeInOut)
  const walking = t < ARRIVE
  let props
  let hand: Point
  let angle: number
  if (walking) {
    const rig = personRig({ ...w, y: GROUND })
    hand = rig.world.arms.right.end as Point
    angle = 300
    props = { ...w, y: GROUND, face: 'worried' as Expression }
  } else {
    const rig = personRig({ ...w, y: GROUND })
    const stand = rig.world.arms.right.end as Point
    hand = [stand[0] + (plan.hand[0] - stand[0]) * settle, stand[1] + (plan.hand[1] - stand[1]) * settle]
    angle = 300 + (465 - 300) * settle
    if (settle >= 1) angle = plan.angle
    const face: Expression = t < SURGE ? 'strain' : t < CHEER ? 'surprised' : 'smile'
    props = {
      ...w,
      y: GROUND,
      facing: 'left' as const,
      face,
      pose: { rightArm: { to: hand }, leftArm: { to: [hand[0] + 0.6 * Math.cos((angle * Math.PI) / 180) * 2, hand[1] + 0.6 * Math.sin((angle * Math.PI) / 180) * 2] as Point }, torso: plan.digging ? 4 : 0 },
    }
  }
  const tools = bladeEnd(hand, angle, plan.length, plan.scale)
  const soil = plan.digging && plan.u > 0.3 && plan.u < 0.72 ? 1 : 0
  return (
    <>
      <Person {...props} look={LOOKS.man} tools={{ right: { kind: 'stick', tip: tools.tip } }} />
      <Blade tip={tools.tip} angle={angle} scale={plan.scale} soil={soil} />
      <SoilThrow t={t} d={d} />
      <Sweat t={t} x={d.x + 2} y={GROUND - 56} show={during(t, DIG0 + 0.8, SURGE, 0.3)} dir={1} />
    </>
  )
}

/** 主役の 子。水を みて あわて、すきを もって つちを もり、さいごに ばんざい */
function Kid({ t }: SceneProps) {
  const d: Digger = { x: 91, height: 44, start: DIG0 + 0.3, cheers: true, look: LOOKS.girl }
  const plan = digPlan(t, d)
  const face: Expression = t < 1.4 ? 'sad' : t < ARRIVE ? 'worried' : t < SURGE ? 'strain' : t < CHEER ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - CHEER, 0.6)) * 3 * during(t, CHEER + 0.2, CHEER + 2.2, 0.2)
  // 水が ふえているあいだ、ひだり(水の ほう)を みている
  const look = t < DIG0 ? -0.4 : 0
  const tools = bladeEnd(plan.hand, plan.angle, plan.length, plan.scale)
  const soil = plan.digging && plan.u > 0.3 && plan.u < 0.72 ? 1 : 0
  const cheering = span(t, CHEER, CHEER + 0.4)
  return (
    <>
      <Person
        x={d.x}
        y={GROUND}
        build="child"
        height={d.height}
        facing="left"
        look={d.look}
        face={face}
        gaze={look}
        lift={hop}
        pose={{
          rightArm: { to: [plan.hand[0], plan.hand[1] - hop] },
          leftArm: { to: [plan.hand[0] + 0.6 * Math.cos((plan.angle * Math.PI) / 180) * 2, plan.hand[1] - hop + 0.6 * Math.sin((plan.angle * Math.PI) / 180) * 2] },
          torso: plan.digging ? 5 : 0,
          head: cheering > 0 ? -8 : 0,
        }}
        tools={{ right: { kind: 'stick', tip: [tools.tip[0], tools.tip[1] - hop] } }}
      />
      <g transform={`translate(0 ${-hop})`}>
        <Blade tip={tools.tip} angle={plan.angle} scale={plan.scale} soil={soil} />
      </g>
      <SoilThrow t={t} d={d} />
      <Notice x={d.x - 2} y={GROUND - 54} r={3} show={during(t, 1.3, 2.4, 0.2)} />
      <Sweat t={t} x={d.x + 2} y={GROUND - 42} show={during(t, DIG0 + 1.2, SURGE, 0.3)} dir={1} />
    </>
  )
}

/** がけ下の つちから 出る 小さな つち ぼこり(雨の 日の しるし) */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const rain = span(t, 0.1, 1.0) * (1 - span(t, 5.6, 7.6))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={0.85 * (1 - span(t, 6.6, 7.8))} sun={[104, 12]} />
        <House x={104} y={95} width={12} />
        <Flood t={t} />
        <Mound t={t} />
        <Kid t={t} />
        <Adult t={t} />
        <Rain t={t} amount={rain * 0.8} ground={96} />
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
    { at: 0, label: '雨で 水が ふえてくる', sound: 'pop' },
    { at: ARRIVE_FROM, label: 'おとなが すきを もって かけつける' },
    { at: DIG0, label: 'すきで つちを もりあげて おかを つくる', sound: 'pop' },
    { at: SURGE, label: '大水が おしよせても、おかが 水を ふせぐ', sound: 'pop' },
    { at: CHEER, label: 'ふせげた！ ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '防 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
