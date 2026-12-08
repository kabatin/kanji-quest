/*
 * 減(へる): うんどうの あと、すいとうの みずを ごくごく のむと、みずが どんどん へっていく。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … すいとうから こぼれた みず(さいごの しずく と、のむ ときの みず)。
 *                       「みず」の ぶぶん。だいたい 左がわ の みずの あたり
 *   4〜12画目(咸)   … 「のこらず なくなる」ほう の ぶぶん。
 *                       からっぽに なった すいとう と、それを もつ 子の かたち(だいたい)
 *
 * ながれ
 *   お日さまが かんかん → 子が はしって きて、あせ だく(つかれた)
 *   → ベンチの 上の すいとうを とって、ごくごく ごくごく(みずが どんどん へる)
 *   → あれ? もう ない! 中を のぞいて ふってみる → さいごの 1てき が ぽとり
 *   → ふう と ひといき → ほね が ひかって、絵が うすくなり、字「減」が のこる
 *
 * 人は Person。はしりは run。すいとうは この場面で 描く(Person の held に わたして、手の うしろ から にぎる)。
 * 中の みずは、すいとうの かたむき に あわせて、重力の ほうへ たまる(体積 は level で そろえる)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, PALETTE, Person, personRig, run, Sigh, Sweat, type Limb, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '減'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const rad = (deg: number): number => (deg * Math.PI) / 180
const r2 = (n: number): number => Math.round(n * 100) / 100

/** くぎり の時間(秒) */
const RUN_FROM = 0.5
const RUN_TO = 2.0
const REACH = 2.6
const LIFT = 3.0
const DRINK = 3.8
const LOWER = 5.5
const LOOK = 6.0
const SHAKE = 6.4
const LAST_DROP = 7.0
const RELAX = 7.6
const INK = 8.4
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const CHILD_X = 62
const CHILD_HEIGHT = 44

/* ───── ベンチ と すいとう ───── */
const BENCH_X = 44
const BENCH_TOP = 80
const BENCH_HALF = 10
const BOTTLE_LENGTH = 15
/** すいとうを にぎる ばしょ(くち から の きょり) */
const GRIP = 7.5
/** すいとうの ぶぶん(ローカル。くち が 原点で、そこから そこ へ x が のびる) */
const BODY_FROM = 3.4
const BODY_HALF = 3.1
/** のむとき くち が あたる、あたま の 中心 から の ずれ(あたまの 半径 に たいして) */
const MOUTH_FROM_HEAD: Pt = [-0.85, 0.6]

const REST_MOUTH: Pt = [BENCH_X, BENCH_TOP - BOTTLE_LENGTH]
const LOOK_MOUTH: Pt = [CHILD_X - 18, 68]
const END_MOUTH: Pt = [CHILD_X - 8, 72]
/** のんでいる ときの かたむき(くち が 下、そこ が 左うえ)。のむほど そこが 上がる */
const DRINK_ANGLE = 228

/** 1ごくん ごと に へる ぶん(はじめ 1 → さいご ほとんど 0) */
const GULPS: readonly (readonly [number, number])[] = [
  [DRINK + 0.05, DRINK + 0.5],
  [DRINK + 0.6, DRINK + 1.05],
  [DRINK + 1.15, DRINK + 1.6],
]
const LEVELS: readonly number[] = [1, 0.7, 0.4, 0.07]
const levelAt = (t: number): number => GULPS.reduce((level, [from, to], i) => level - (LEVELS[i] - LEVELS[i + 1]) * span(t, from, to, easeInOut), 1)

/** ごくん は ひとつ ごとに 1 になる(のどの うごき) */
const gulpBump = (t: number): number => GULPS.reduce((sum, [from, to]) => sum + Math.sin(span(t, from, to) * Math.PI), 0)

/* ───── すいとうの みず(かたむけた とき の 水面) ───── */

type Poly = readonly Pt[]

/** 多角形 を 「g と の 内積 >= c」 の ほうだけ に きりとる */
function clipHalf(poly: Poly, g: Pt, c: number): Poly {
  const out: Pt[] = []
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]
    const da = a[0] * g[0] + a[1] * g[1] - c
    const db = b[0] * g[0] + b[1] * g[1] - c
    if (da >= 0) out.push(a)
    if (da * db < 0) {
      const k = da / (da - db)
      out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)])
    }
  })
  return out
}

function area(poly: Poly): number {
  return Math.abs(poly.reduce((sum, a, i) => {
    const b = poly[(i + 1) % poly.length]
    return sum + a[0] * b[1] - b[0] * a[1]
  }, 0)) / 2
}

const BODY_POLY: Poly = [[BODY_FROM, -BODY_HALF], [BOTTLE_LENGTH, -BODY_HALF], [BOTTLE_LENGTH, BODY_HALF], [BODY_FROM, BODY_HALF]]
const BODY_AREA = area(BODY_POLY)

/** 体積 の level 分 だけ、下(g の ほう)に たまった みず の かたち */
function waterShape(g: Pt, level: number): Poly {
  if (level <= 0.005) return []
  if (level >= 0.995) return BODY_POLY
  const dots = BODY_POLY.map((p) => p[0] * g[0] + p[1] * g[1])
  let lo = Math.min(...dots)
  let hi = Math.max(...dots)
  for (let i = 0; i < 22; i += 1) {
    const mid = (lo + hi) / 2
    if (area(clipHalf(BODY_POLY, g, mid)) > BODY_AREA * level) lo = mid
    else hi = mid
  }
  return clipHalf(BODY_POLY, g, (lo + hi) / 2)
}

const polyPath = (poly: Poly): string => poly.map((p, i) => `${i === 0 ? 'M' : 'L'}${r2(p[0])} ${r2(p[1])}`).join(' ') + ' Z'

/** すいとう。mouth = くち の 場所、angle = くち から そこ への むき(画面の 角度。0 = 右、90 = 下) */
function Bottle({ mouth, angle, level, shake = 0 }: { readonly mouth: Pt; readonly angle: number; readonly level: number; readonly shake?: number }) {
  // 重力 を すいとうの 中の 座標 に なおす
  const g: Pt = [Math.sin(rad(angle)), Math.cos(rad(angle))]
  const water = waterShape(g, level)
  return (
    <g transform={`translate(${r2(mouth[0])} ${r2(mouth[1])}) rotate(${r2(angle + shake)})`}>
      <rect x={BODY_FROM - 0.4} y={-BODY_HALF - 0.4} width={BOTTLE_LENGTH - BODY_FROM + 0.8} height={BODY_HALF * 2 + 0.8} rx="2" fill="#dcecf4" />
      {water.length > 0 && <path d={polyPath(water)} fill={PALETTE.water} />}
      <path d={`M${BODY_FROM + 1.6} ${-BODY_HALF + 1} H${BOTTLE_LENGTH - 2}`} stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />
      <rect x="1.8" y="-1.9" width="2" height="3.8" rx="0.6" fill="#cfe2ec" />
      <rect x="-0.6" y="-2.3" width="2.6" height="4.6" rx="0.9" fill="#e5463b" />
    </g>
  )
}

/** ベンチ(すいとうを おく) */
function Bench({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.55, backOut)
  return (
    <Layer scale={pop} origin={[BENCH_X, GROUND]}>
      <ellipse cx={BENCH_X} cy={GROUND + 1} rx={BENCH_HALF + 3} ry="1.8" fill="#000000" opacity="0.1" />
      <rect x={BENCH_X - BENCH_HALF + 1.2} y={BENCH_TOP + 1} width="2.2" height={GROUND - BENCH_TOP - 1} rx="0.6" fill="#a5764b" />
      <rect x={BENCH_X + BENCH_HALF - 3.4} y={BENCH_TOP + 1} width="2.2" height={GROUND - BENCH_TOP - 1} rx="0.6" fill="#a5764b" />
      <rect x={BENCH_X - BENCH_HALF} y={BENCH_TOP} width={BENCH_HALF * 2} height="3" rx="1" fill={PALETTE.bark} />
    </Layer>
  )
}

/** かんかん でりの お日さま(ゆらゆら ひかる) */
function HotSun({ t }: SceneProps) {
  const glow = 1 + wave(t, 1.4) * 0.06
  return (
    <g opacity={span(t, 0, 0.5)}>
      <circle cx="84" cy="17" r={r2(17 * glow)} fill="#ffe27a" opacity="0.4" />
      <circle cx="84" cy="17" r="11" fill={PALETTE.sun} />
    </g>
  )
}

/** のんだ あと、こぼれた みず と ぽとり の しずく */
function LastDrop({ t, from }: { readonly t: number; readonly from: Pt }) {
  const p = span(t, LAST_DROP, LAST_DROP + 0.55)
  if (p <= 0) return null
  const fall = p * p
  const y = lerp(from[1], GROUND + 0.5, fall)
  if (p < 1) return <path d="M0 -2.2 Q1.8 0.6 0 1.8 Q-1.8 0.6 0 -2.2 Z" fill={PALETTE.water} transform={`translate(${r2(from[0])} ${r2(y)})`} />
  const ring = span(t, LAST_DROP + 0.55, LAST_DROP + 1.0)
  return <ellipse cx={from[0]} cy={GROUND + 0.5} rx={r2(1 + ring * 4)} ry={r2(0.4 + ring * 1.1)} fill="none" stroke={PALETTE.water} strokeWidth="0.7" opacity={r2(1 - ring)} />
}

/* ───── 子ども ───── */

/** 子の 体の かっこう(うでは まだ きめない)。あたまの 場所 を もとめる のに つかう */
function bodyAt(t: number): PersonProps & { readonly face: NonNullable<PersonProps['face']> } {
  const running = run(t, { from: CHILD_X + 66, to: CHILD_X, start: RUN_FROM, end: RUN_TO, build: 'child', height: CHILD_HEIGHT })
  const tired = span(t, RUN_TO, RUN_TO + 0.35, easeOut) * (1 - span(t, REACH, REACH + 0.4))
  const reach = during(t, REACH, LIFT + 0.4, 0.25)
  const drinking = span(t, LIFT, DRINK, easeInOut) * (1 - span(t, LOWER, LOWER + 0.5, easeInOut))
  const look = span(t, LOWER, LOOK, easeInOut) * (1 - span(t, RELAX - 0.4, RELAX + 0.2))
  const torso = tired * 11 + reach * 6 + look * 5
  const head = tired * 12 - drinking * (16 + 8 * (1 - levelAt(t))) + look * 16 + gulpBump(t) * 2 * drinking
  const face = t < RUN_TO ? 'sad' : t < DRINK ? 'sad' : t < LOWER ? 'closed' : t < SHAKE ? 'surprised' : t < RELAX ? 'sad' : 'smile'
  return { ...running, y: GROUND, face, pose: { ...running.pose, torso, head }, look: undefined }
}

/** すいとうの くち・かたむき・みず・ふり。うでの 手は にぎる 場所 に ある */
function bottleAt(t: number, headCenter: Pt, headR: number) {
  const drinkMouth: Pt = [headCenter[0] + MOUTH_FROM_HEAD[0] * headR, headCenter[1] + MOUTH_FROM_HEAD[1] * headR]
  const lift = span(t, LIFT, DRINK, easeInOut)
  const lower = span(t, LOWER, LOOK, easeInOut)
  const relax = span(t, RELAX - 0.5, RELAX + 0.3, easeInOut)
  let mouth: Pt = lerpPt(REST_MOUTH, drinkMouth, lift)
  let angle = lerp(90, DRINK_ANGLE + 22 * (1 - levelAt(t)), lift)
  if (t >= LOWER) {
    mouth = lerpPt(drinkMouth, LOOK_MOUTH, lower)
    angle = lerp(DRINK_ANGLE + 22 * (1 - LEVELS[3]), 100, lower)
  }
  // ひっくりかえして ふる(くち が 下)
  const flip = span(t, SHAKE - 0.3, SHAKE + 0.15, easeInOut) * (1 - span(t, LAST_DROP + 0.5, LAST_DROP + 0.9, easeInOut))
  angle = lerp(angle, 270, flip)
  const shake = Math.sin(span(t, SHAKE, LAST_DROP + 0.3) * Math.PI) * wave(t, 0.12) * 11
  // さいごは ふつうに もつ
  if (relax > 0) {
    mouth = lerpPt(LOOK_MOUTH, END_MOUTH, relax)
    angle = lerp(angle, 100, relax)
  }
  return { mouth, angle: angle + shake * 0.4, shake: shake * 0.6, level: levelAt(t) }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const base = bodyAt(t)
  const baseRig = personRig(base)
  const headR = baseRig.body.headR * baseRig.scale
  const bottle = bottleAt(t, baseRig.world.head, headR)
  const hold: Pt = [bottle.mouth[0] + Math.cos(rad(bottle.angle)) * GRIP, bottle.mouth[1] + Math.sin(rad(bottle.angle)) * GRIP]
  const holding = t >= REACH
  const hang: Limb = { swing: 4, bend: 10 }
  const reaching = span(t, REACH, LIFT, easeInOut)
  const arm: Limb = holding ? mixLimb(hang, { to: hold }, reaching) : (base.pose?.rightArm ?? hang)
  // はしって いる あいだ は うでを ふる。のむ ところ から は にぎった まま
  const pose: PersonPose = holding ? { ...base.pose, rightArm: arm, leftArm: { swing: 6, bend: 14 } } : base.pose ?? {}
  const child: PersonProps = { ...base, pose }
  const mouthNow = bottle.mouth
  const head = baseRig.world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[]} />
        <HotSun t={t} />
        <Bench t={t} />
        <Person {...child} held={<Layer scale={span(t, 0.25, 0.65, backOut)} origin={[BENCH_X, BENCH_TOP]}><Bottle {...bottle} /></Layer>} />
        <Sweat t={t} x={head[0] + 5} y={head[1] - 4} show={during(t, RUN_TO - 0.4, REACH + 0.4, 0.2) * span(t, RUN_FROM + 0.8, RUN_FROM + 1.1)} dir={1} />
        <Sigh x={head[0] - headR * 0.9} y={head[1] + headR * 0.6} p={span(t, RELAX, RELAX + 0.8, easeOut)} show={during(t, RELAX, RELAX + 0.8, 0.15)} />
        <LastDrop t={t} from={mouthNow} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'お日さまが かんかん', sound: 'pop' },
    { at: RUN_FROM, label: '子が はしってきて、あせだく' },
    { at: REACH, label: 'ベンチの すいとうを とる' },
    { at: DRINK, label: 'ごくごく ごくごく。みずが どんどん へる', sound: 'pop' },
    { at: LOOK, label: 'あれ? もう ない', sound: 'pop' },
    { at: RELAX, label: 'ふう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '減 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
