/*
 * 建(たてる): だいくさんが、てで ながい はしらを もって、じめんに まっすぐ たてる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目 … はしらに しばりつけた 5本の よこぎ(よこの き)
 *   6画目    … ながい はしら(まんなかを たてに とおる)。手で もって たてる ぼう
 *   7・8画目 … ひだりの つっかえぼう(さきが また になった 木)。はしらを うけて いた
 *   9画目    … ななめに もりあがった つち(はしらを たてる あなの ある おか)
 *
 * ながれ
 *   だいくさんが あるいてきて、つっかえぼうに のっている ながい はしらを 見あげる
 *   → 両手で ぐっと おしあげる(とちゅうで ずるっと すべって、あせを かく)
 *   → もういちど ふんばって、はしらが まっすぐ 立つ。どすん と つちけむり、大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「建」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '建'

/** くぎり の時間(秒) */
const ARRIVE_START = 0.3
const ARRIVE_END = 1.7
/** はしらを 見あげて、手を かける */
const GRAB = 1.8
const PUSH = 2.5
const SLIP = 3.6
const REGAIN = 4.4
/** はしらが どすん と 立つ */
const PLANTED = 5.7
const INK = 7.4
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** はしらの ねもと(あなの 中)。6画目の 下 から 少し のばした ところ */
const FOOT: readonly [number, number] = [68.1, 91]
/** はしらの ながさ(ねもと から てっぺん まで) */
const PILLAR_LEN = 80.2
/** さいしょ の かたむき(度。マイナスは てっぺんが ひだり) */
const LEAN_START = -24
/** だいくさん の x(こし)。はじめの ばしょ → はしらを おして すすんだ ばしょ */
const CARPENTER_X0 = 33
const CARPENTER_X1 = 47
const CARPENTER_HEIGHT = 58

const DIRT = '#b58a5c'
const DIRT_DARK = '#8f6a43'
const BEAM = '#b07a4b'
/** 9画目 の 線(つちの おかの うえの ふち) */
const MOUND_TOP = 'M13.05 64.69c5.42-0.17 34.87 21.46 63.9 29.23c4.93 1.32 9.86 2.24 14.65 2.58'

/** はしらの かたむき(度)。ずるっと すべって、もういちど ふんばって 立つ */
function pillarAngle(t: number): number {
  const lift1 = mix(t, PUSH, SLIP, LEAN_START, -12, easeInOut)
  const slip = mix(t, SLIP, SLIP + 0.5, 0, -5, easeOut)
  const lift2 = mix(t, REGAIN, PLANTED, 0, 17, easeInOut)
  if (t < SLIP) return lift1
  if (t < REGAIN) return -12 + slip
  // ふんばって 立つ。立った あと は ぶるっと ゆれて とまる
  const settle = t > PLANTED ? Math.sin((t - PLANTED) * 26) * 0.9 * Math.max(0, 1 - (t - PLANTED) / 0.5) : 0
  return -17 + lift2 + settle
}

/** はしらの 上の 点(ねもと から s の ところ)の 画面の 場所 */
function pillarPoint(angle: number, s: number): [number, number] {
  const a = (angle * Math.PI) / 180
  return [FOOT[0] + s * PILLAR_LEN * Math.sin(a), FOOT[1] - s * PILLAR_LEN * Math.cos(a)]
}

/** あなの ある おか(9画目)と、つっかえぼう(7・8画目) */
function Ground({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, easeOut)
  return (
    <>
      <Layer opacity={grow} scaleY={0.6 + 0.4 * grow} origin={[52, 98]}>
        <path d={`${MOUND_TOP} L91.6 99 L13 99 Z`} fill={DIRT} />
        <path d={MOUND_TOP} fill="none" stroke={PALETTE.leaf} strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
        <Bone char={CHAR} n={9} color={PALETTE.leafDark} width={1.4} />
        {/* はしらを たてる あな */}
        <ellipse cx={FOOT[0]} cy={FOOT[1] + 0.4} rx="5.2" ry="1.7" fill={DIRT_DARK} />
      </Layer>
      <Layer opacity={span(t, 0.1, 0.6)}>
        <Bone char={CHAR} n={7} color={PALETTE.barkDark} width={4.4} />
        <Bone char={CHAR} n={8} color={PALETTE.barkDark} width={4.4} />
      </Layer>
    </>
  )
}

/** ながい はしら と、しばった 5本の よこぎ */
function Pillar({ t }: SceneProps) {
  const angle = pillarAngle(t)
  return (
    <Layer opacity={span(t, 0.1, 0.55)} rotate={angle} origin={FOOT}>
      <rect x={FOOT[0] - 3.5} y={82} width="7" height={FOOT[1] - 82} fill={PALETTE.bark} />
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={7} />
      {[1, 2, 3, 4, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={BEAM} width={3.4} />
      ))}
    </Layer>
  )
}

/** だいくさん。両手で はしらを おして あげる */
function carpenterAt(t: number) {
  const arrive = walk(t, { from: -15, to: CARPENTER_X0, start: ARRIVE_START, end: ARRIVE_END, build: 'adult', height: CARPENTER_HEIGHT })
  const push = walk(t, { from: CARPENTER_X0, to: CARPENTER_X1, start: PUSH, end: PLANTED, build: 'adult', height: CARPENTER_HEIGHT, step: 6, armSwing: 4 })
  const w = t < GRAB ? arrive : push
  const angle = pillarAngle(t)
  const hold = span(t, GRAB, GRAB + 0.6, easeInOut)
  const cheer = span(t, PLANTED + 0.2, PLANTED + 0.7, easeOut)
  const hang = { swing: 3, bend: 8 }
  const near = pillarPoint(angle, 0.55)
  const far = pillarPoint(angle, 0.42)
  const raised = { swing: 150, bend: 12 }
  const reaching = (to: [number, number]) => mixLimb(mixLimb(hang, { to }, hold), raised, cheer)
  const pushing = t >= PUSH && t < PLANTED
  const effort = pushing ? Math.abs(wave(t, 0.7)) * 2 : 0
  const pose: PersonPose = {
    leftArm: reaching(near),
    rightArm: reaching(far),
    torso: pushing ? 8 + effort : t >= GRAB ? 3 : 0,
    head: t >= GRAB && t < PUSH ? -8 : pushing ? -4 : 0,
  }
  const face = t < GRAB ? 'normal' : t < PUSH ? 'worried' : t < PLANTED ? (t >= SLIP && t < REGAIN ? 'worried' : 'strain') : 'joy'
  return { ...w, y: GROUND, pose: t < GRAB ? w.pose : pose, face } as const
}

/** とおくを とぶ 小鳥(にぎやかし) */
function Flyer({ t }: SceneProps) {
  const p = span(t, 0.8, 3.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={122 - p * 140} y={13 + Math.sin(p * 6) * 2.2} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const carpenter = carpenterAt(t)
  const head = personRig(carpenter).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Ground t={t} />
        <Pillar t={t} />
        <Flyer t={t} />
        <Layer opacity={span(t, ARRIVE_START - 0.1, ARRIVE_START + 0.1)}>
          <Person {...carpenter} look={LOOKS.man} />
          <Sweat t={t} x={head[0] - 4} y={head[1] - 4} show={during(t, 3.0, 5.4, 0.3)} dir={-1} />
          <Hearts t={t} x={head[0] - 2} y={head[1] - 9} show={during(t, PLANTED + 0.4, INK, 0.3)} />
        </Layer>
        <Dust x={FOOT[0]} y={FOOT[1] + 1} p={span(t, PLANTED - 0.05, PLANTED + 0.8)} reach={13} />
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
    { at: 0, label: 'つっかえぼうに ながい はしら', sound: 'pop' },
    { at: ARRIVE_START, label: 'だいくさんが あるいてくる' },
    { at: PUSH, label: '両手で はしらを おしあげる' },
    { at: SLIP, label: 'ずるっ。もういちど ふんばる' },
    { at: PLANTED, label: 'どすん! まっすぐ 立った', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '建 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
