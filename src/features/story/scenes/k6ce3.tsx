/*
 * 泣(なく): ころんだ 子どもが、立ちあがって、なみだを ぽろぽろ。しくしく なく。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … 子どもの めから とび出して 左へ ちる なみだの つぶ 3つ
 *   4画目           … 子どもの あたまの てっぺん
 *   5画目           … 左右の かた(目を こする うでの ひじ あたり。だいたい 同じ たかさ)
 *   6・7画目        … 子どもの どう と あし(ふんばって 立つ)
 *   8画目           … 子どもが 立っている 地面
 *
 * ながれ
 *   野原を 子どもが あるいてくる → 石に つまずいて ころぶ(びっくり)
 *   → おしりを ついて じんじん(いたいよ…) → よいしょ と 立ちあがる
 *   → りょう手で 目を こすって しくしく。なみだが ぽろぽろ 左へ とぶ
 *   → ほね が ひかって、絵が うすくなり、字「泣」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、すわりは posture('sitFloor')。
 * 石・なみだの つぶ は ここで 描く。
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, mixPose, Person, personRig, posture, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '泣'

/** くぎり の時間(秒) */
const WALK = 0.4
const TRIP = 1.8
const SIT = 2.5
const GETUP = 3.5
const STAND = 4.2
const INK = 6.6
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 60
const KID_HEIGHT = 46
const STONE_X = 76

const TEAR = '#7cc4f2'
const TEAR_DARK = '#4fa3de'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** なみだの つぶ 3つ の おちつく 先(1〜3画目の あたり) */
const TEAR_TARGETS: readonly Pt[] = [
  [28, 24],
  [22, 48],
  [24, 78],
]
/** なみだ が とびはじめる 時間 */
const TEAR_FROM = [STAND + 0.5, STAND + 0.85, STAND + 1.2] as const
const TEAR_FLIGHT = 1.5

const SIT_FLOOR = posture('sitFloor', 'front')
const STAND_FRONT = posture('stand', 'front')

/** 子どもの 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 122, to: STONE_X - 6, start: WALK, end: TRIP, build: 'child', height: KID_HEIGHT })
  // 石に つまずいて つんのめり、くるっと こちらを むいて おしりを つく
  const turn = turnAround(t, SIT - 0.1, 'left', 'front')
  const tumble = span(t, TRIP, SIT, easeOut)
  const down = mixPose(STAND_FRONT, SIT_FLOOR, tumble)
  const up = span(t, GETUP, STAND, easeInOut)
  const body = mixPose(down, STAND_FRONT, up)
  // 立ってから: りょう手で 目を こする
  const cry = span(t, STAND, STAND + 0.4)
  const shake = wave(t, 0.5) * cry
  const base = personRig({ x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'front', pose: body })
  const [hx, hy] = base.world.head
  const rub = wave(t, 0.34) * 1.2 * cry
  const rightEye: Limb = { to: [hx - 4.6, hy + 2 + rub], depth: 2 }
  const leftEye: Limb = { to: [hx + 4.6, hy + 2 - rub], depth: 2 }
  const lap: Limb = { swing: 8, bend: 10 }
  const stand = { ...body, rightArm: cry > 0 ? mixLimb(body.rightArm ?? lap, rightEye, cry) : body.rightArm, leftArm: cry > 0 ? mixLimb(body.leftArm ?? lap, leftEye, cry) : body.leftArm }
  const trip = t >= TRIP && t < SIT
  const face = t < TRIP ? 'smile' : t < TRIP + 0.7 ? 'surprised' : t < GETUP ? 'sad' : t < STAND ? 'worried' : 'cry'
  return {
    ...(t < TRIP ? walking : { x: KID_X }),
    ...(t < TRIP ? {} : turn),
    y: GROUND,
    look: LOOKS.girl,
    face,
    lean: trip ? mix(t, TRIP, TRIP + 0.25, 0, 14) : 0,
    gazeY: t < TRIP ? 0 : t < STAND ? 0.4 : 1,
    hairSway: t < TRIP ? 0 : shake * 6,
    pose: t < TRIP ? { ...walking.pose, torso: 0 } : { ...stand, torso: shake * 3, head: shake * 6 },
  }
}

/** つまずく 石 */
function Stone({ t }: SceneProps) {
  const pop = span(t, 0, 0.35, easeOut)
  return (
    <Layer scale={pop} origin={[STONE_X, GROUND]}>
      <ellipse cx={STONE_X} cy={GROUND + 0.8} rx="6.4" ry="1.4" fill="#000000" opacity="0.1" />
      <path d={`M${STONE_X - 6} ${GROUND + 0.4} Q${STONE_X - 5.6} ${GROUND - 6} ${STONE_X} ${GROUND - 6} Q${STONE_X + 5.6} ${GROUND - 5.6} ${STONE_X + 6} ${GROUND + 0.4} Z`} fill="#a9a29a" />
      <path d={`M${STONE_X - 3.6} ${GROUND - 3} Q${STONE_X - 2} ${GROUND - 5.2} ${STONE_X + 0.4} ${GROUND - 5}`} fill="none" stroke="#cfc9c1" strokeWidth="1" strokeLinecap="round" />
    </Layer>
  )
}

/** なみだの しずく(上が とがった つぶ) */
function Drop({ x, y, size, rotate }: { readonly x: number; readonly y: number; readonly size: number; readonly rotate: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotate.toFixed(1)}) scale(${size.toFixed(2)})`}>
      <path d="M0 -3.2 Q2.4 0.6 1.9 1.8 Q1.2 3.2 0 3.2 Q-1.2 3.2 -1.9 1.8 Q-2.4 0.6 0 -3.2 Z" fill={TEAR} />
      <path d="M-0.6 0.4 Q-1 1.6 -0.2 2.2" fill="none" stroke="#ffffff" strokeWidth="0.5" strokeLinecap="round" opacity="0.8" />
    </g>
  )
}

/** 目から とび出す なみだ。左へ ふんわり とんで、1〜3画目の あたりで ふわっと とまって 見える */
function Tears({ t, eye }: { readonly t: number; readonly eye: Pt }) {
  return (
    <>
      {TEAR_TARGETS.map((target, i) => {
        const p = span(t, TEAR_FROM[i], TEAR_FROM[i] + TEAR_FLIGHT, easeOut)
        if (p <= 0) return null
        // 上に ふくらんで とぶ ひと山(ほうぶつせん ふう)
        const arch = Math.sin(p * Math.PI) * (6 + i * 2)
        const x = lerp(eye[0], target[0], p)
        const y = lerp(eye[1], target[1], p) - arch
        const sink = Math.max(0, t - (TEAR_FROM[i] + TEAR_FLIGHT)) * 1.2
        return <Drop key={TEAR_FROM[i]} x={x} y={y + sink} size={0.9 + (1 - p) * 0.2} rotate={-50 + p * 50} />
      })}
      {/* ほっぺ を つたう なみだ */}
      <Cheeks t={t} eye={eye} />
    </>
  )
}

function Cheeks({ t, eye }: { readonly t: number; readonly eye: Pt }) {
  const show = span(t, STAND + 0.2, STAND + 0.5) * (1 - span(t, INK - 0.2, INK))
  if (show <= 0) return null
  const run = (t * 3) % 1
  return (
    <g opacity={show} fill={TEAR_DARK}>
      {[-1, 1].map((side) => (
        <ellipse key={side} cx={eye[0] + 4 + side * 3.4} cy={eye[1] + 3 + run * 3} rx="0.7" ry="1" opacity={1 - run} />
      ))}
    </g>
  )
}

/** ころんだ しゅんかん の ちりぢり の ほこり */
function Puff({ t }: SceneProps) {
  const p = span(t, SIT - 0.2, SIT + 0.7)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={(1 - p) * 0.7} fill="#e4dcc9">
      <circle cx={KID_X - 10 - p * 5} cy={GROUND - 1 - p * 4} r={1.6 + p * 2} />
      <circle cx={KID_X + 11 + p * 5} cy={GROUND - 1 - p * 3} r={1.4 + p * 2} />
      <circle cx={KID_X + p * 2} cy={GROUND - 2 - p * 6} r={1.2 + p * 2} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, y: GROUND })
  const [hx, hy] = rig.world.head
  const eye: Pt = [hx - 3, hy + 3]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stone t={t} />
        <Puff t={t} />
        <Person {...kid} />
        <Tears t={t} eye={eye} />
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
    { at: 0, label: '野原に 石が ある', sound: 'pop' },
    { at: WALK, label: '子どもが あるいてくる' },
    { at: TRIP, label: '石に つまずいて ころぶ', sound: 'pop' },
    { at: GETUP, label: 'よいしょ と 立ちあがる' },
    { at: STAND, label: 'しくしく。なみだが ぽろぽろ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '泣 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
