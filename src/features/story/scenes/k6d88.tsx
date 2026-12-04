/*
 * 消(きえる・けす): たき火に 水を ざぶん とかけると、火が 小さく なって きえる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵) … バケツから とびだす 水の しずく
 *   4画目(丨)    … 火の まんなかの 高い ほのお
 *   5・6画目     … その 左右に とぶ 小さな ひのこ(小さく なった 火)
 *   7〜10画目(月) … たき火の まき・バケツの あたり
 *   (字の 形に 合わせて 絵を ゆがめない。だいたい 同じ あたり を 目あてに する)
 *
 * ながれ
 *   たき火が ごうごう もえる → 女の子が 水の バケツを もって、こまった 顔で あるいてくる
 *   → バケツを 持ち上げて かたむけ、火に 水を ざぶん
 *   → 火が 小さく なって、けむりに なって きえる
 *   → ほっと うれしい → ほね が ひかって、絵が うすくなり、字「消」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bucket, Campfire, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, walk, type Placement } from '../sceneFigures'

const CHAR = '消'

/** くぎり の時間(秒) */
const LIGHT = 0.7
const WALK = 0.6
const ARRIVE = 2.5
/** バケツを かたむけ はじめる */
const POUR = 3.1
/** 水が 火に あたる */
const HIT = 3.7
/** 火が きえきる */
const OUT = 5.6
const CALM = 6.0
const INK = 7.0
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const GIRL_X = 29
const GIRL_HEIGHT = 44
const FIRE_X = 74
const FIRE_Y = 93
const FIRE_SIZE = 1.6

/** バケツを もつ うで の 2つの かたち */
const CARRY = { swing: 16, bend: 24 }
const RAISE = { swing: 78, bend: 14 }

/** バケツの うで の もちあがり(0〜1) */
function liftOf(t: number): number {
  return span(t, ARRIVE, POUR, easeInOut) * (1 - span(t, HIT + 1.0, HIT + 1.6, easeInOut))
}

/** 火の おおきさ(0〜1)。ついて、ごうごう もえ、水で 小さく なって きえる */
function fireOf(t: number): number {
  const lit = span(t, 0.1, LIGHT, backOut)
  const drown = span(t, HIT, OUT, easeOut)
  return Math.max(0, lit * (1 - drown))
}

/** 女の子の 場所と かっこう(あるく → たちどまる → かかげる → ほっと) */
function girlAt(t: number): Placement & { readonly face: 'worried' | 'strain' | 'smile' | 'joy' } {
  const w = walk(t, { from: -14, to: GIRL_X, start: WALK, end: ARRIVE, build: 'child', height: GIRL_HEIGHT, armSwing: 10 })
  const arm = mixLimb(CARRY, RAISE, liftOf(t))
  const relief = span(t, OUT - 0.4, CALM)
  const hop = Math.abs(wave(t - CALM, 0.55)) * 2.2 * during(t, CALM, INK - 0.4, 0.15)
  const face = t < POUR ? 'worried' : t < OUT - 0.6 ? 'strain' : t < CALM ? 'smile' : 'joy'
  return { ...w, y: GROUND, lift: hop, pose: { ...w.pose, leftArm: arm, torso: 4 - relief * 3 + liftOf(t) * 4, head: 2 }, face }
}

/** バケツを かたむけた 角度(度)。ひらいた くち が 火の ほうへ むく */
function tiltOf(t: number): number {
  return span(t, POUR, HIT, easeInOut) * 100 * (1 - span(t, HIT + 0.9, HIT + 1.5, easeInOut))
}

/** バケツ。手の すぐ下に ぶらさげ、手を じくに かたむける */
function GirlBucket({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const tilt = tiltOf(t)
  return (
    <Layer rotate={tilt} origin={[hand[0], hand[1]]}>
      <Bucket x={hand[0]} y={hand[1] + 4.6} width={8.4} water={t < POUR + 0.5} />
    </Layer>
  )
}

/** バケツの ふち(水が こぼれる ところ)の 場所。手を じくに まわした 点 */
function lipOf(t: number, hand: readonly [number, number]): readonly [number, number] {
  const a = (tiltOf(t) * Math.PI) / 180
  const dx = 4.2
  const dy = 1.0
  return [hand[0] + dx * Math.cos(a) - dy * Math.sin(a), hand[1] + dx * Math.sin(a) + dy * Math.cos(a)]
}

/** 水の しずく。ふちから 山なりに とんで、火の まんなかへ */
function WaterThrow({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const lip = lipOf(t, hand)
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const p = (t - (HIT - 0.45 + i * 0.09)) / 0.5
        if (p <= 0 || p >= 1) return null
        const x = mix(p, 0, 1, lip[0], FIRE_X - 3 + (i % 3) * 3)
        const y = mix(p, 0, 1, lip[1], FIRE_Y - 8) - Math.sin(p * Math.PI) * 9
        return <ellipse key={i} cx={x} cy={y} rx={1.5} ry={2} fill={PALETTE.water} opacity={0.95} transform={`rotate(${20 + p * 60} ${x} ${y})`} />
      })}
    </>
  )
}

/** 水が あたった ところの はねかえり(「ざぶん」) */
function Splash({ t }: { readonly t: number }) {
  const p = span(t, HIT, HIT + 0.6, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p} fill={PALETTE.water}>
      {[-1, -0.5, 0.5, 1].map((d) => (
        <circle key={d} cx={FIRE_X + d * (6 + p * 8)} cy={FIRE_Y - 6 - Math.sin(p * Math.PI) * 9 * (1.2 - Math.abs(d) * 0.4)} r={1.3} />
      ))}
    </g>
  )
}

/** 水が かかった とき の「しゅうう」の 白い けむり。火の 上から ふわふわ のぼる */
function Smoke({ t }: { readonly t: number }) {
  const show = during(t, HIT + 0.1, OUT + 1.8, 0.4)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.85}>
      {[0, 0.25, 0.5, 0.75].map((offset, i) => {
        const p = (((t - HIT) * 0.55 + offset) % 1 + 1) % 1
        const x = FIRE_X + (i - 1.5) * 3.4 + Math.sin(p * 6 + i) * 2.4
        const y = FIRE_Y - 8 - p * 30
        return <circle key={offset} cx={x} cy={y} r={3 + p * 5} fill="#e6eaef" opacity={Math.sin(p * Math.PI) * 0.9} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const girl = girlAt(t)
  const rig = personRig(girl)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Campfire t={t} x={FIRE_X} y={FIRE_Y} size={FIRE_SIZE} lit={fireOf(t)} />
        <Smoke t={t} />
        <Person {...girl} look={LOOKS.girl} />
        <GirlBucket t={t} hand={hand} />
        <WaterThrow t={t} hand={hand} />
        <Splash t={t} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, ARRIVE - 0.8, POUR + 0.2, 0.2)} />
        <Sigh x={head[0] - 6} y={head[1] + 4} p={span(t, OUT - 0.2, CALM, easeOut)} show={during(t, OUT - 0.2, CALM, 0.2)} />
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
    { at: 0, label: 'たき火が ごうごう もえる', sound: 'pop' },
    { at: WALK, label: '女の子が 水を もって あるいてくる' },
    { at: POUR, label: 'バケツを かたむけて、水を ざぶん', sound: 'pop' },
    { at: HIT + 0.4, label: '火が 小さく なって、きえる' },
    { at: CALM, label: 'ほっと うれしい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '消 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
