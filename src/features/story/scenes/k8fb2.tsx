/*
 * 農(のう): かいがらの かまで 草を かり、畑を たがやす。
 *
 * ほね(画と絵の対応)
 *   曲(1〜6画目)  … 畑の うえの 高い 草(のび ほうだいの 草むら)と 空
 *   辰(7〜13画目) … かいがらで つくった かま(かりとる 道具)と、それを もつ 人
 *   (字は 大きいので、絵と ぴったりは 重ねない。人と 畑は 字の 下の はんぶんに ある)
 *
 * ながれ
 *   のび ほうだいの 草むらが 畑に しげる
 *   → むぎわら ぼうしの 農夫が あるいてきて「こまったな」と 汗を ふく
 *   → かいがらの かまを 手に とって、ざっ ざっ と 草を かる
 *   → かった あとの 土を かまで ほり おこす(たがやす)と、畑の うねが でて 芽が ぷくっと 出る
 *   → 農夫が にっこり。ほね が ひかって、絵が うすくなり、字「農」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Field, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Expression, type Limb, type LimbAngles, type Placement } from '../sceneFigures'

const CHAR = '農'

/** くぎり の時間(秒) */
const COME = 0.8
const ARRIVE = 2.1
/** かまを 手に とる */
const TAKE = 2.5
/** 1ほんめ の 草を かる(ここから 4かい) */
const CUTS = [3.2, 3.75, 5.0, 5.55] as const
/** 草を かった あと、土を ほり おこす */
const DIGS = [6.2, 6.75] as const
/** 2かいめ の 草かり の まえに 1歩 すすむ */
const STEP_FROM = 4.1
const STEP_TO = 4.85
const HAPPY = 7.1
const INK = 7.9
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const FARMER_HEIGHT = 58
const FARMER_X1 = 38
const FARMER_X2 = 53
/** 草の 位置(根もとの x)と 高さ */
const WEEDS = [
  { x: 60, h: 27 },
  { x: 68, h: 30 },
  { x: 77, h: 28 },
  { x: 85, h: 31 },
] as const
/** かった あと 草が のこる 高さ(根もと) */
const STUB = 0.28
/** 畑(かった あと に あらわれる) */
const FIELD = { x: 62, y: 84, width: 44, depth: 13 } as const

/** かいがらの かま の いろ */
const SHELL = '#f7e6d8'
const SHELL_RIDGE = '#d9a98f'

/** 草の 1ほん 1ほん(根もと base から 高さ h まで)。かりとった 上の はんぶん にも 使う */
function Blades({ x, base, h, sway }: { readonly x: number; readonly base: number; readonly h: number; readonly sway: number }) {
  const blades = [
    { dx: -3.6, k: 0.72, lean: -3.5, c: PALETTE.leafDark },
    { dx: -1.8, k: 1, lean: -1.2, c: PALETTE.leaf },
    { dx: 0, k: 0.86, lean: 1.6, c: PALETTE.leafDark },
    { dx: 1.9, k: 1, lean: 3, c: PALETTE.leaf },
    { dx: 3.7, k: 0.7, lean: 4.5, c: PALETTE.leafDark },
  ]
  return (
    <>
      {blades.map((b) => {
        const top = h * b.k
        const lean = b.lean + sway * (top / 30)
        const bx = x + b.dx
        return <path key={b.dx} d={`M${bx - 1.3} ${base} Q${bx + lean * 0.4 - 0.5} ${base - top * 0.55} ${bx + lean} ${base - top} Q${bx + lean * 0.4 + 0.8} ${base - top * 0.5} ${bx + 1.3} ${base} Z`} fill={b.c} />
      })}
    </>
  )
}

/** 草むら 1つ。かられると 根もと だけ のこり、上の ぶぶん は たおれて きえる */
function Weed({ t, x, h, cutAt, bornAt }: { readonly t: number; readonly x: number; readonly h: number; readonly cutAt: number; readonly bornAt: number }) {
  const grow = span(t, bornAt, bornAt + 0.7, backOut)
  const sway = wave(t + x, 2.6) * 1.6
  const stubH = h * STUB
  if (t < cutAt) {
    return (
      <Layer scaleY={Math.max(0, grow)} scaleX={0.7 + 0.3 * Math.min(1, grow)} origin={[x, GROUND]}>
        <Blades x={x} base={GROUND} h={h} sway={sway} />
      </Layer>
    )
  }
  const p = span(t, cutAt, cutAt + 0.8)
  const fall = easeOut(p)
  return (
    <>
      <Blades x={x} base={GROUND} h={stubH} sway={0} />
      {/* かられた 上の ぶぶん: きりくち を じく に まえへ たおれ、地面へ おちて きえる */}
      <Layer rotate={72 * fall} origin={[x, GROUND - stubH]} x={7 * fall} y={(6 + stubH) * fall * fall} opacity={1 - span(t, cutAt + 0.3, cutAt + 0.65)}>
        <Blades x={x} base={GROUND - stubH} h={h - stubH} sway={sway * (1 - p)} />
      </Layer>
    </>
  )
}

/** かいがらの かま。手(こぶし)を 原点 に、前わん(ひじ→手)の むきへ のびる */
function ShellSickle({ hand, mid, show }: { readonly hand: readonly [number, number]; readonly mid: readonly [number, number]; readonly show: number }) {
  if (show <= 0) return null
  const angle = (Math.atan2(hand[1] - mid[1], hand[0] - mid[0]) * 180) / Math.PI
  // かいがら は ふの かたち(ひろがる うねの すじ)。えの さきに ちょうつがい を むけて つける
  const ridges = [-82, -64, -46, -28].map((deg) => {
    const r = (deg * Math.PI) / 180
    return `M7 0 L${7 + 6.2 * Math.cos(r)} ${6.2 * Math.sin(r)}`
  })
  return (
    <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${angle}) scale(${show})`}>
      <path d="M-2.2 0 L7.4 0" stroke={PALETTE.bark} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M7 0 L5.9 -6.6 A6.8 6.8 0 0 1 13.4 -1.3 Z" fill={SHELL} stroke={SHELL_RIDGE} strokeWidth="0.5" strokeLinejoin="round" />
      <path d={ridges.join(' ')} stroke={SHELL_RIDGE} strokeWidth="0.45" fill="none" strokeLinecap="round" />
      <circle cx="7" cy="0" r="1" fill={PALETTE.barkDark} />
    </g>
  )
}

type ArmSet = { readonly ready: LimbAngles; readonly wind: LimbAngles; readonly slash: LimbAngles }

/** 草かり: 横に ふりぬく。ふりかぶる → ざっ → もどす */
const MOW: ArmSet = {
  ready: { swing: 72, bend: 30 },
  wind: { swing: 38, bend: 62 },
  slash: { swing: 104, bend: 8 },
}
/** ほり おこし: 上から 土へ うちおろす */
const DIG: ArmSet = {
  ready: { swing: 22, bend: 30 },
  wind: { swing: -8, bend: 70 },
  slash: { swing: 48, bend: 10 },
}

/** 1かい の ふり(c = 当たる しゅんかん)。ふりかぶる → うつ → もどす の 3つの ぶぶん */
function swingAt(t: number, c: number, set: ArmSet): Limb | null {
  if (t < c - 0.38 || t > c + 0.42) return null
  if (t < c - 0.08) return mixLimb(set.ready, set.wind, span(t, c - 0.38, c - 0.08, easeOut))
  if (t < c + 0.1) return mixLimb(set.wind, set.slash, span(t, c - 0.08, c + 0.1))
  return mixLimb(set.slash, set.ready, span(t, c + 0.1, c + 0.42, easeInOut))
}

function armFor(t: number): Limb {
  const times: readonly { readonly c: number; readonly set: ArmSet }[] = [...CUTS.map((c) => ({ c, set: MOW })), ...DIGS.map((c) => ({ c, set: DIG }))]
  for (const { c, set } of times) {
    const arm = swingAt(t, c, set)
    if (arm) return arm
  }
  // 手に とる まえは たらす。とってからは、かまを かまえて まつ
  const dig = t > CUTS[CUTS.length - 1] + 0.6
  const idle = dig ? DIG.ready : MOW.ready
  return mixLimb({ swing: 4, bend: 8 }, idle, span(t, TAKE - 0.2, TAKE + 0.4, easeOut))
}

/** 農夫の 場所と かっこう */
function farmerAt(t: number): Placement & { readonly face: Expression } {
  const arrive = walk(t, { from: -20, to: FARMER_X1, start: COME, end: ARRIVE, build: 'adult', height: FARMER_HEIGHT, armSwing: 16 })
  const step = walk(t, { from: FARMER_X1, to: FARMER_X2, start: STEP_FROM, end: STEP_TO, build: 'adult', height: FARMER_HEIGHT, armSwing: 8 })
  const walking = t < STEP_FROM - 0.01 ? arrive : step
  const moving = t < ARRIVE || (t >= STEP_FROM && t < STEP_TO)
  // 草を かる ときは すこし まえかがみ、土を ほる ときは もっと かがむ
  const stoop = mix(t, TAKE, TAKE + 0.5, 0, 14) + mix(t, CUTS[3] + 0.6, CUTS[3] + 1.1, 0, 26) - mix(t, HAPPY - 0.3, HAPPY + 0.2, 0, 24)
  const arm = armFor(t)
  const rightArm: Limb = { swing: -4, bend: 8 }
  const pose = moving
    ? { ...walking.pose, torso: t < ARRIVE ? 6 : 4, head: t < ARRIVE ? 8 : 0 }
    : { leftArm: arm, rightArm: t < TAKE ? { swing: 4, bend: 8 } : rightArm, torso: stoop, head: -stoop * 0.3 }
  const face = t < TAKE ? 'worried' : t < HAPPY - 0.2 ? (t < DIGS[0] - 0.4 ? 'strain' : 'normal') : t < HAPPY + 0.5 ? 'smile' : 'joy'
  return { ...walking, y: GROUND, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const farmer = farmerAt(t)
  const rig = personRig({ ...farmer, build: 'adult', height: FARMER_HEIGHT })
  const head = rig.world.head
  const near = rig.world.arms.left
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const fieldIn = span(t, DIGS[0] - 0.1, DIGS[1] + 0.4)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* たがやした はたけ: ほり おこす たびに、うねが でて 芽が ぷくっと 出る */}
        <Layer opacity={span(t, DIGS[0] + 0.05, DIGS[0] + 0.4)} scaleY={0.55 + 0.45 * fieldIn} origin={[FIELD.x, GROUND + 1]}>
          <Field x={FIELD.x} y={FIELD.y} width={FIELD.width} depth={FIELD.depth} grow={span(t, DIGS[1], DIGS[1] + 0.9, backOut)} />
        </Layer>
        {WEEDS.map((w, i) => (
          <Weed key={w.x} t={t} x={w.x} h={w.h} cutAt={CUTS[i]} bornAt={0.15 + i * 0.15} />
        ))}
        <Layer opacity={span(t, COME - 0.15, COME + 0.15)}>
          <Person {...farmer} build="adult" height={FARMER_HEIGHT} look={{ ...LOOKS.man, hat: 'straw' }} />
          <ShellSickle hand={near.end} mid={near.mid} show={span(t, TAKE, TAKE + 0.35, backOut)} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 6} show={during(t, ARRIVE - 0.2, TAKE + 0.1, 0.2)} />
          <Hearts t={t} x={head[0] + 2} y={head[1] - 12} show={during(t, HAPPY + 0.3, INK + 0.2, 0.3)} />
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
    { at: 0, label: '草が のび ほうだい', sound: 'pop' },
    { at: COME, label: '農夫が あるいてきて、こまった' },
    { at: TAKE, label: 'かいがらの かまを 手に とる', sound: 'pop' },
    { at: CUTS[0], label: 'ざっ ざっ と 草を かる', sound: 'pop' },
    { at: DIGS[0], label: '土を ほり おこして たがやす', sound: 'pop' },
    { at: HAPPY, label: '畑が できて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '農 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
