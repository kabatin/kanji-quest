/*
 * 暴(あばれる): あつい 夏の日、にわで みずまき。ホースが いきおいよく くねくね あばれて、水が ふき出す。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日) … 空の お日さま(まるい 日。ひかりの はんいが 日の わく の あたり)
 *   5〜8画目     … おなじ くらいの 高さの 空と、ホースから とびちる 水しぶき の ひろがり
 *   9・10画目    … ふき出した 水が ひだり・みぎ へ おちていく 弧
 *   11画目(亅)   … まっすぐ ふき上がる 水(ホースの さきが 立ち上がった ところ)
 *   12〜15画目   … 水の つぶ・しぶき
 *   (絵は 現実の形を 守る。字の線と だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   お日さま かんかん → 子が ホースを もって あつそうに おでこの 汗 → 水を まくと 花が げんきに ひらく
 *   → とつぜん 水の いきおいが 強くなって、ホースが 手から ぴょん と はずれる
 *   → ホースが くねくね あばれて、水が あちこちに とびちる(子は びっくり、びしょぬれ)
 *   → やがて 先が 立ち上がり、水が 大きく ふき上がる → 子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「暴」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flower, LOOKS, mixLimb, PALETTE, Notice, Person, personRig, Sun, Sweat, type PersonProps } from '../sceneFigures'

const CHAR = '暴'

/** くぎり の時間(秒) */
const WATER = 2.0 // 水を まきはじめる
const SURGE = 4.0 // 水の いきおいが 急に 強くなる
const SLIP = 4.35 // ホースが 手から はずれる
const CALM = 5.5 // あばれるのが おさまっていく
const FOUNTAIN = 6.5 // 先が 立ち上がって 大きく ふき上がる
const INK = 7.9
const DONE = 10.9
const DURATION = 11.5

const GROUND = 96
/** 子の 場所(こし の x)。右がわ で、左むき */
const KID_X = 91
const KID_HEIGHT = 44
/** 手に もって いる とき の 手先 */
const HAND_TARGET: readonly [number, number] = [KID_X - 11, 72]
/** 蛇口 の ホースの 出口 */
const TAP: readonly [number, number] = [103.2, 91]
/** ふき上がる 水の ねもと(11画目の したの あたり) */
const NOZZLE_REST: readonly [number, number] = [54, 94]
/** 水の おちる はやさ(1秒に 何だけ) */
const GRAVITY = 100

type Pt = readonly [number, number]

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** ホースの さき(ノズル)の 状態: 場所 と むき(画面の 角度。0 = 右、-90 = 上) と 水の いきおい */
interface Nozzle {
  readonly at: Pt
  readonly angle: number
  readonly speed: number
  /** 水が 広がる ぐあい(0 = 1本、1 = ふんすい) */
  readonly spread: number
  readonly held: boolean
}

/** 子の ポーズ(手に もつ → 手を 上げて びっくり → 万歳) */
function kidProps(t: number): PersonProps {
  const appear = span(t, 0.2, 0.7)
  const hold = { to: HAND_TARGET }
  const up = { swing: 150, bend: 25 }
  const cheer = { swing: 118, bend: 18 }
  const raise = span(t, SLIP - 0.05, SLIP + 0.3, easeOut)
  const cheering = span(t, FOUNTAIN, FOUNTAIN + 0.5, easeOut)
  // 手を 上げる: ホースを もった 手 が はなれる。おわりに 万歳
  const rightArm = t < SLIP - 0.05 ? mixLimb({ swing: 10, bend: 8 }, hold, span(t, 0.2, 0.7)) : mixLimb(mixLimb(hold, up, raise), cheer, cheering)
  const leftArm = t < SLIP - 0.05 ? { swing: 8, bend: 10 } : mixLimb(mixLimb({ swing: 8, bend: 10 }, up, raise), cheer, cheering)
  const flinch = during(t, SURGE + 0.1, SLIP + 1.6, 0.2)
  const hop = t > FOUNTAIN + 0.3 ? Math.abs(wave(t, 0.6)) * 3.2 : 0
  const face: PersonProps['face'] = t < WATER ? 'worried' : t < SURGE ? 'joy' : t < CALM + 0.4 ? 'surprised' : t < FOUNTAIN ? 'worried' : 'joy'
  return {
    x: KID_X,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT * (0.7 + 0.3 * backOut(appear)),
    facing: 'left',
    look: LOOKS.girl,
    face,
    pose: { rightArm, leftArm, torso: -flinch * 4 },
    lean: flinch * 6,
    lift: hop,
  }
}

/** ホースの さき の うごき */
function nozzleAt(t: number): Nozzle {
  const kid = kidProps(t)
  const hand = personRig({ ...kid, pose: { ...kid.pose, rightArm: { to: HAND_TARGET } } }).world.arms.right.end
  const heldAt: Pt = [hand[0] - 1.5, hand[1] + 0.5]
  // ほとんど 水が 出ない → ふつうに まく → 急に つよく
  const flow = mix(t, WATER, WATER + 0.5, 0, 1, easeOut)
  const surge = span(t, SURGE, SURGE + 0.35, easeOut)
  if (t < SLIP) return { at: heldAt, angle: -142 + wave(t, 1.6) * 2, speed: (74 + surge * 26) * flow, spread: 0, held: true }

  // あばれる: 手から はなれて、ぐるぐる はねまわる。だんだん 大人しくなって ふき上がる
  const tau = t - SLIP
  const wild: Pt = [52 + 15 * Math.sin(tau * 5.6), 84 - 12 * (0.5 + 0.5 * Math.sin(tau * 8.4 + 1))]
  const away = span(t, SLIP, SLIP + 0.45, easeOut)
  const start: Pt = [lerp(heldAt[0], wild[0], away), lerp(heldAt[1], wild[1], away)]
  const env = 1 - span(t, CALM, FOUNTAIN, easeInOut)
  const at: Pt = [lerp(NOZZLE_REST[0], start[0], env), Math.min(NOZZLE_REST[1], lerp(NOZZLE_REST[1], start[1], env))]
  const wildAngle = -90 + 78 * Math.sin(tau * 6.2 + 0.4)
  const angle = lerp(-90, lerp(-142, wildAngle, away), env)
  const spread = span(t, FOUNTAIN - 0.1, FOUNTAIN + 0.9, easeOut)
  return { at, angle, speed: lerp(80, 100, env), spread, held: false }
}

/** ホース ぜんたい。蛇口 から のびて、先は ノズルに つながる。あばれる ときは くねくね */
function Hose({ t, nozzle }: { readonly t: number; readonly nozzle: Nozzle }) {
  const [ex, ey] = nozzle.at
  const rad = (nozzle.angle * Math.PI) / 180
  const back: Pt = [-Math.cos(rad), -Math.sin(rad)]
  const P0: Pt = TAP
  const P1: Pt = [TAP[0] - 18, 97]
  const P2: Pt = [ex + back[0] * 13, ey + back[1] * 13]
  const amp = during(t, SLIP - 0.05, FOUNTAIN + 0.4, 0.2) * 4.2 * (nozzle.held ? 0 : 1)
  const points: string[] = []
  for (let i = 0; i <= 28; i++) {
    const s = i / 28
    const m = 1 - s
    const x = m * m * m * P0[0] + 3 * m * m * s * P1[0] + 3 * m * s * s * P2[0] + s * s * s * ex
    const y = m * m * m * P0[1] + 3 * m * m * s * P1[1] + 3 * m * s * s * P2[1] + s * s * s * ey
    // 蛇口 の ところは うごかない。さきほど よく くねる
    const wob = Math.sin(s * 13 - t * 11) * amp * Math.min(1, s * 3)
    points.push(`${(x + 0).toFixed(2)} ${Math.min(96.4, y + wob).toFixed(2)}`)
  }
  const d = `M${points.join(' L')}`
  return (
    <>
      <path d={d} fill="none" stroke="#2f8f55" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#5fcf8a" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -0.5)" />
    </>
  )
}

/** ノズル(ホースの さき の 金ぐ) */
function NozzleTip({ nozzle }: { readonly nozzle: Nozzle }) {
  const [x, y] = nozzle.at
  return <path d="M-4.5 -1.8 L2.5 -1.4 L3.6 -2.4 L3.6 2.4 L2.5 1.4 L-4.5 1.8 Z" fill="#e0b040" transform={`translate(${x} ${y}) rotate(${nozzle.angle})`} />
}

/** 水の 1本 の 弧。放物線(いきおい と むき と 重さ だけ で きまる) */
function arcPath(from: Pt, vx: number, vy: number): { readonly d: string; readonly land: Pt } {
  let d = `M${from[0].toFixed(2)} ${from[1].toFixed(2)}`
  let land: Pt = from
  for (let i = 1; i <= 24; i++) {
    const s = (i / 24) * 2.2
    const x = from[0] + vx * s
    const y = from[1] + vy * s + 0.5 * GRAVITY * s * s
    if (y >= 96.8 && i > 1) {
      land = [x, 96.8]
      d += ` L${x.toFixed(2)} 96.8`
      break
    }
    d += ` L${x.toFixed(2)} ${y.toFixed(2)}`
    land = [x, y]
  }
  return { d, land }
}

/** ノズルから 出る 水。ふんすい の ときは 3〜5本に ひらく */
function Jet({ t, nozzle }: { readonly t: number; readonly nozzle: Nozzle }) {
  if (nozzle.speed <= 1) return null
  const rad = (nozzle.angle * Math.PI) / 180
  const tip: Pt = [nozzle.at[0] + Math.cos(rad) * 3.4, nozzle.at[1] + Math.sin(rad) * 3.4]
  const vx0 = Math.cos(rad) * nozzle.speed
  const vy0 = Math.sin(rad) * nozzle.speed
  const spreads = [0, -10, 10, -20, 20].filter((_, i) => i < 1 || nozzle.spread > 0.02)
  return (
    <>
      {spreads.map((dv, i) => {
        const k = i === 0 ? 1 : nozzle.spread
        const { d, land } = arcPath(tip, vx0 + dv * k, vy0)
        const w = i === 0 ? 2.1 : i < 3 ? 1.6 : 1.2
        return (
          <g key={dv}>
            <path d={d} fill="none" stroke="#a9defa" strokeWidth={w + 0.9} strokeLinecap="round" opacity="0.55" />
            <path d={d} fill="none" stroke={PALETTE.water} strokeWidth={w} strokeLinecap="round" strokeDasharray="5 1.8" strokeDashoffset={-t * 36} />
            {land[1] >= 96 && <ellipse cx={land[0]} cy="97.2" rx={2.4 + wave(t + i, 0.3) * 0.6} ry="0.9" fill="#a9defa" opacity="0.85" />}
          </g>
        )
      })}
    </>
  )
}

/** ふんすい の 足もと の 水たまり */
function Puddle({ t }: SceneProps) {
  const grow = span(t, FOUNTAIN, FOUNTAIN + 1.4, easeOut)
  if (grow <= 0) return null
  return <ellipse cx="54" cy="97.6" rx={15 * grow} ry={2.1 * grow} fill={PALETTE.water} opacity="0.5" />
}

/** 蛇口(小さな 柱 に ついている) */
function Tap() {
  return (
    <>
      <rect x="101.5" y="82" width="5.4" height="15" rx="1.2" fill="#9a9aa4" />
      <rect x="97.6" y="87.4" width="5.2" height="3.2" rx="1.2" fill="#b8b8c2" />
      <rect x="102" y="79.4" width="4.4" height="2.6" rx="1.2" fill="#e0524a" />
    </>
  )
}

/** にわ の 花。水を もらうと ぐんぐん 元気に 立つ */
function Garden({ t }: SceneProps) {
  return (
    <>
      {[14, 26, 38].map((x, i) => {
        const drink = span(t, WATER + 0.5 + i * 0.35, WATER + 1.5 + i * 0.35, easeOut)
        const colors = ['#f07f9e', '#ffb347', '#c78bf0']
        return <Flower key={x} x={x} y={93} color={colors[i]} grow={0.5 + 0.5 * drink} size={0.85 + 0.2 * drink} sway={(1 - drink) * -16 + wave(t + i, 2.4) * 3} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidProps(t)
  const nozzle = nozzleAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[]} />
        {/* 画の日(1〜4画目)の あたり に お日さま。かんかん */}
        <Sun t={t} x={52} y={24} r={9 + wave(t, 1.8) * 0.5} />
        <Garden t={t} />
        <Tap />
        <Puddle t={t} />
        <Hose t={t} nozzle={nozzle} />
        <Person {...kid} />
        <NozzleTip nozzle={nozzle} />
        <Jet t={t} nozzle={nozzle} />
        <Sweat t={t} x={head[0] - 1} y={head[1] - headR + 1} show={during(t, 0.7, WATER + 0.1, 0.2)} dir={1} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, SURGE + 0.05, SLIP + 0.5, 0.15)} dir={-1} />
        <Sweat t={t} x={head[0]} y={head[1] - headR} show={during(t, SLIP + 0.3, FOUNTAIN, 0.3)} dir={-1} />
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
    { at: 0, label: 'お日さま かんかん。あつい', sound: 'pop' },
    { at: WATER, label: 'ホースで みずまき', sound: 'pop' },
    { at: SURGE, label: 'とつぜん 水が つよく！' },
    { at: SLIP, label: 'ホースが 手から はずれて あばれる', sound: 'pop' },
    { at: FOUNTAIN, label: '水が 大きく ふき上がる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '暴 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
