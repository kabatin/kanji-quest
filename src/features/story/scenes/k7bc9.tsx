/*
 * 築(きずく): だいくさんが 木を くみあわせて、大きな たてものを たてる。
 *
 * ほね(画と絵の対応)
 *   13画目(一)    … はしらの 上に のせる、よこに ながい はり(木)
 *   14画目(丨)    … たてた はしら(木の みき)
 *   15・16画目    … はしら と はり を ささえる、ななめの うけ木(木の えだ)
 *   1〜12画目(筑) … 上に のる やね と その まわり(組みあげた 上の ぶぶん)
 *
 * ながれ
 *   はしらが 立つ → だいくさんが あるいてきて、地面の はりを よいしょと もちあげる
 *   → はしらの 上に のせる → ななめの うけ木を うって がっちり させる
 *   → なわを ひいて やねを つりあげる(子どもが 見ている) → できあがり、二人で ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「築」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, mixLimb, mixPose, PALETTE, Person, posture, TiledRoof, walk, LOOKS, CLOTHES, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '築'

/** くぎり の時間(秒) */
const ENTER_FROM = 0.3
const ENTER_TO = 1.6
const LIFT_FROM = 1.95
const LIFT_TO = 3.4
const BRACE_1 = 4.2
const BRACE_2 = 4.8
const FRAME_UP = 5.5
const PULL_FROM = 6.0
const PULL_TO = 7.4
const CHEER = 7.7
const INK = 8.5
const DONE = 11.4
const DURATION = 12

const GROUND = 96
const CARPENTER_X = 101
const CARPENTER_HEIGHT = 58
const KID_X = 11

/** はり(13画目)の 右はし。もちあげる ときの 手の 場所 */
const BEAM_END_X = 91.7
const BEAM_END_Y = 67.8
/** 地面に ねている はり は、できあがりより これだけ 下 */
const BEAM_LIE = 27
/** やね(まんなか x・したの y)。はしらの 上に のる 高さ */
const ROOF_X = 55
const ROOF_BASE = 54
const ROOF_LIFT = 30
const PULLEY: readonly [number, number] = [55, 7]

/** 木の ざいもく(はしら・はり・うけ木)。ほね の 線に そのまま 重なる */
function Timber({ t }: SceneProps) {
  const post = span(t, 0, 0.6, backOut)
  const beamAppear = span(t, 0.9, 1.3)
  const lift = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const settle = Math.sin(span(t, LIFT_TO, LIFT_TO + 0.35) * Math.PI) * 1.2
  const beamY = BEAM_LIE * (1 - lift) + settle
  const brace1 = span(t, BRACE_1, BRACE_1 + 0.5, backOut)
  const brace2 = span(t, BRACE_2, BRACE_2 + 0.5, backOut)
  return (
    <>
      <Layer opacity={beamAppear} y={beamY}>
        <Bone char={CHAR} n={13} color={PALETTE.bark} width={6} />
      </Layer>
      <Layer scaleY={post} origin={[55, 99]}>
        <Bone char={CHAR} n={14} color={PALETTE.bark} width={7.5} />
      </Layer>
      <Layer scale={Math.max(0, brace1)} origin={[51.8, 70.8]}>
        <Bone char={CHAR} n={15} color={PALETTE.barkDark} width={5} />
      </Layer>
      <Layer scale={Math.max(0, brace2)} origin={[56, 71]}>
        <Bone char={CHAR} n={16} color={PALETTE.barkDark} width={5} />
      </Layer>
    </>
  )
}

/** はりの うえの ぶぶん(かべ・はしら・やね)。なわで つりあげる */
function Upper({ t }: SceneProps) {
  const up = span(t, FRAME_UP, FRAME_UP + 0.4)
  const pull = span(t, PULL_FROM, PULL_TO, easeInOut)
  const off = ROOF_LIFT * (1 - pull) + Math.sin(span(t, PULL_TO, PULL_TO + 0.3) * Math.PI) * 1.1
  const ropeShow = span(t, FRAME_UP - 0.2, FRAME_UP + 0.2)
  const roofY = ROOF_BASE + off
  const wallTop = Math.min(roofY - 2, 68)
  return (
    <>
      {/* やね と かべ は なわで いっしょに せりあがり、できあがりで はしらの 上に のる */}
      <Layer opacity={up}>
        <TiledRoof x={ROOF_X} y={roofY} width={80} height={14} />
      </Layer>
      <Layer opacity={up}>
        <rect x="26" y={wallTop} width="58" height={68 - wallTop} fill="#ead3a6" />
        <rect x="24.5" y={wallTop} width="3.4" height={68 - wallTop} rx="1" fill={PALETTE.bark} />
        <rect x="82.2" y={wallTop} width="3.4" height={68 - wallTop} rx="1" fill={PALETTE.bark} />
      </Layer>
      {/* かっしゃ(わ)と なわ */}
      <g opacity={ropeShow}>
        <line x1={PULLEY[0]} y1="0" x2={PULLEY[0]} y2={PULLEY[1]} stroke={PALETTE.barkDark} strokeWidth="0.8" />
        <line x1={ROOF_X} y1={PULLEY[1]} x2={ROOF_X} y2={roofY - 14} stroke="#c9a56a" strokeWidth="0.9" />
        <circle cx={PULLEY[0]} cy={PULLEY[1]} r="2.6" fill="#8b8f99" />
        <circle cx={PULLEY[0]} cy={PULLEY[1]} r="0.9" fill="#4a4d55" />
      </g>
    </>
  )
}

/** だいくさん の かっこう */
function carpenterAt(t: number) {
  const walkPlan = walk(t, { from: 135, to: CARPENTER_X, start: ENTER_FROM, end: ENTER_TO, build: 'adult', height: CARPENTER_HEIGHT, armSwing: 14 })
  const arrived = t >= ENTER_TO
  const crouch = t < LIFT_FROM ? span(t, 1.65, 1.95, easeInOut) : 1 - span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const stance = mixPose(posture('stand', 'left'), posture('squat', 'left'), crouch)
  const banzai = { rightArm: { swing: 150, bend: 12 }, leftArm: { swing: 135, bend: 15 } } as const

  const lift = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const beamY = BEAM_END_Y + BEAM_LIE * (1 - lift)
  const handY = Math.min(91, beamY + 2.5)
  const grab = span(t, 1.7, 1.95) * (1 - span(t, LIFT_TO + 0.1, LIFT_TO + 0.5))
  const tap = Math.sin(t * 9) * 2.2
  const point = span(t, BRACE_1 - 0.1, BRACE_1 + 0.2) * (1 - span(t, FRAME_UP - 0.1, FRAME_UP + 0.3))
  const pullK = span(t, PULL_FROM - 0.2, PULL_FROM + 0.1) * (1 - span(t, PULL_TO + 0.1, PULL_TO + 0.5))
  const handPull = 44 + 18 * span(t, PULL_FROM, PULL_TO, easeInOut)
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)

  const hang: Limb = { swing: 4, bend: 8 }
  const rightGrab: Limb = { to: [BEAM_END_X + 1, handY] }
  const leftGrab: Limb = { to: [BEAM_END_X - 7, handY + 1] }
  const rightPoint: Limb = { to: [76 + tap, 86 - tap * 0.5] }
  const pullHand: Limb = { to: [95, handPull] }
  const mixed = (grabTo: Limb, pointTo: Limb, banzaiTo: Limb | undefined): Limb =>
    mixLimb(mixLimb(mixLimb(mixLimb(hang, grabTo, grab), pointTo, point), pullHand, pullK), banzaiTo ?? hang, cheer)

  const pose: PersonPose = arrived
    ? {
        ...stance,
        rightArm: mixed(rightGrab, rightPoint, banzai.rightArm),
        leftArm: mixed(leftGrab, hang, banzai.leftArm),
        head: t > PULL_FROM - 0.3 && t < PULL_TO ? -8 : 2,
      }
    : { ...walkPlan.pose, torso: 3 }
  const face = t < LIFT_FROM ? 'normal' : t < LIFT_TO ? 'strain' : t < PULL_FROM - 0.2 ? 'smile' : t < PULL_TO + 0.2 ? 'strain' : t < CHEER ? 'surprised' : 'joy'
  return { ...walkPlan, y: GROUND, pose, face } as const
}

/** 見ている 子ども。はじめは ぽかん、できあがりで 大よろこび */
function kidAt(t: number) {
  const cheer = span(t, CHEER + 0.1, CHEER + 0.5, easeOut)
  const bounce = t > CHEER + 0.3 && t < INK ? Math.abs(wave(t, 0.7)) * 2.5 : 0
  const face = t < 3.4 ? 'normal' : t < CHEER ? 'surprised' : 'joy'
  const arm = (): Limb => mixLimb({ swing: 4, bend: 8 }, { swing: 150, bend: 12 }, cheer)
  return { x: KID_X, y: GROUND, facing: 'right', build: 'child', height: 40, lift: bounce, face, pose: { leftArm: arm(), rightArm: arm(), head: t < CHEER ? -6 : 0 } } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const carpenter = carpenterAt(t)
  const kid = kidAt(t)
  const kidShow = span(t, 0.1, 0.4)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Upper t={t} />
        <Timber t={t} />
        <Layer opacity={kidShow}>
          <Person {...kid} look={{ ...LOOKS.boy, top: CLOTHES.red.top }} />
        </Layer>
        <Person {...carpenter} build="adult" look={{ ...LOOKS.boy, hat: 'cap' }} />
        {/* ひく なわ。かっしゃ から だいくさんの 手まで */}
        <g opacity={span(t, FRAME_UP - 0.2, FRAME_UP + 0.2) * (1 - span(t, PULL_TO + 0.3, PULL_TO + 0.6))}>
          <line x1={PULLEY[0]} y1={PULLEY[1]} x2="95" y2={44 + 18 * span(t, PULL_FROM, PULL_TO, easeInOut)} stroke="#c9a56a" strokeWidth="0.9" />
        </g>
        <Dust x={BEAM_END_X - 18} y={GROUND + 1} p={span(t, LIFT_TO, LIFT_TO + 0.6)} reach={16} />
        <Dust x={ROOF_X} y={ROOF_BASE + 1} p={span(t, PULL_TO, PULL_TO + 0.6)} reach={22} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'はしらが 立つ', sound: 'pop' },
    { at: ENTER_FROM, label: 'だいくさんが やってくる' },
    { at: LIFT_FROM, label: 'はりを よいしょと もちあげる' },
    { at: LIFT_TO, label: 'はしらの 上に のせる', sound: 'pop' },
    { at: BRACE_1, label: 'ななめの 木で ささえる', sound: 'pop' },
    { at: PULL_FROM, label: 'なわを ひいて やねを あげる' },
    { at: CHEER, label: 'たてものが できた', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '築 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
