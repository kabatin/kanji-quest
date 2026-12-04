/*
 * 乗(のる): 子どもが 木に よじのぼって、たかい えだに ちょこんと のる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 小鳥が とんでいく 空の みち(右上 から 左へ、えだの そばへ おりる)
 *   2画目(一)  … 木の いちばん 上の ほそい えだ(小鳥が うたっている)
 *   3画目(一)  … 子どもが こしかける えだ(のぼった ところ)
 *   4・5画目   … えだ から たれた つる(子どもの りょうわき。うでの かたち では ない)
 *   6画目(一)  … 子どもの あしが とどく ひくい えだ(のぼる ときの 足がかり)
 *   7画目(丨)  … 木の みき
 *   8・9画目   … 左右に たれた 大きな えだ
 *
 * ながれ
 *   木が そだつ。てっぺんの えだで 小鳥が うたう
 *   → 子どもが あるいてきて、小鳥に 気づき「あそこまで いきたい!」と 見上げる
 *   → うしろむきで ぴょんと はねて えだに ぶらさがり、ぐーんと よじのぼる(ちからを こめた 顔)
 *   → くるっと むきを かえて、えだに ちょこんと こしかける
 *   → 小鳥が とんできて となりに とまり、子どもは にっこり
 *   → ほね が ひかって、絵が うすくなり、字「乗」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、こしかけは posture('sitChair')。
 * ぶらさがる うで は、手先を えだの 上の 点で 指定する({ to })。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, seatHeight, Sweat, turnAround, walk, type Facing, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '乗'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.3
/** 木のほうを むいて、うしろむきに なる */
const FACE_TREE = 2.5
const JUMP = 3.0
/** ぶらさがって、よじのぼる */
const PULL = 3.9
const TOP = 5.1
/** うしろむき → 横 → 正面 と まわって こしかける */
const SIT_TURN = 4.45
const BIRD_FLY = 6.0
const INK = 8.4
const DONE = 11.0
const DURATION = 11.6

const GROUND = 96
const KID_X = 54
const KID_HEIGHT = 44
/** こしかける えだ(3画目)の うえの 面 */
const SEAT_TOP = 43.4
const SIT_Y = SEAT_TOP + seatHeight('child', KID_HEIGHT)
/** ぶらさがる とき の 手の 場所(3画目の 上) */
const GRIP_LEFT: readonly [number, number] = [50, 45.4]
const GRIP_RIGHT: readonly [number, number] = [58, 45]

/** 小鳥が いる 場所(2画目の えだの 右がわ)と、おりる 場所(左がわ) */
const PERCH: readonly [number, number] = [80, 24.6]
const LANDING: readonly [number, number] = [31, 28.2]
/** 1画目の はじまり(右上)と おわり(左) */
const SWOOP_FROM: readonly [number, number] = [68, 10.4]
const SWOOP_TO: readonly [number, number] = [32.6, 22.2]

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

function Tree({ t }: SceneProps) {
  // みき が 下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.8, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="54" cy="97.6" rx={22 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54, 96]}>
        <path d="M44.5 97.4 Q50 91 49.4 82 L58.6 82 Q58.2 91 63.6 97.4 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={9.4} />
        <path d="M52 70 q1.4 5 0 10 M56.4 84 q-1.2 4.4 0.2 9" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[54, 60]}>
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={5.6} />
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={5.6} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={5.4} />
      </Layer>
      <Layer scale={boughs} origin={[54, 38]}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={5.8} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.4} />
      </Layer>
      {/* たれた えだの 先の 小さな しげみ */}
      <Layer scale={leaves} origin={[54, 60]} rotate={sway * 0.6}>
        <circle cx="17.5" cy="89" r="6" fill={PALETTE.leafDark} />
        <circle cx="19.5" cy="86.4" r="4.2" fill={PALETTE.leaf} />
        <circle cx="90.5" cy="87.6" r="6" fill={PALETTE.leafDark} />
        <circle cx="88.5" cy="85" r="4.2" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={54} y={2} r={34} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** うでの まっすぐ たらした かっこう */
const ARM_HANG: Limb = { swing: 3, bend: 8 }

/** 子どもの 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const turnUp = turnAround(t, FACE_TREE, 'right', 'back')
  const turnSit = turnAround(t, SIT_TURN, 'back', 'front', 0.25, 'right')
  const climbing = t >= FACE_TREE
  const facing: Facing = t < FACE_TREE ? 'right' : t < SIT_TURN ? turnUp.facing : turnSit.facing
  const squash = t < FACE_TREE ? 1 : t < SIT_TURN ? turnUp.squash : turnSit.squash

  // 1) はねて えだに つかまる → ぶらさがる(足は ぷらぷら)
  const hop = span(t, JUMP, JUMP + 0.3, easeOut)
  const HANG_LIFT = 12
  const grab = span(t, JUMP + 0.05, JUMP + 0.3, easeOut)
  // 2) よじのぼって、こしかける
  const pull = span(t, PULL, TOP, easeInOut)
  const y = t < PULL ? GROUND - HANG_LIFT * hop : lerp(GROUND - HANG_LIFT, SIT_Y, pull)
  const swing = wave(t, 0.7) * (1 - span(t, PULL - 0.1, PULL + 0.2)) * span(t, JUMP + 0.3, JUMP + 0.5)
  // ひざを まげて ひきあげる → こしかけ
  const tuck = span(t, PULL + 0.1, TOP - 0.2, easeInOut)
  const legs = mixPose(posture('stand', facing), posture('sitChair', facing), tuck)
  const kick = (side: 1 | -1): Limb => ({ swing: 3, bend: 0, fore: 14 + side * swing * 10, foreBend: 24 + side * swing * 24 })
  const hangLegs = { leftLeg: kick(1), rightLeg: kick(-1) }
  const sitting = t >= TOP - 0.1
  // さいごに りょううでは えだの 両わきに おく
  const rest = span(t, SIT_TURN + 0.2, TOP + 0.3, easeInOut)
  const reachL: Limb = mixLimb(ARM_HANG, { to: GRIP_LEFT }, grab)
  const reachR: Limb = mixLimb(ARM_HANG, { to: GRIP_RIGHT }, grab)
  const sideL: Limb = { swing: 22, bend: 8 }
  const sideR: Limb = { swing: 22, bend: 8 }

  const bird = span(t, BIRD_FLY + 0.1, BIRD_FLY + 1.6, easeInOut)
  const joy = t >= BIRD_FLY + 1.6
  const face = t < WALK_TO - 0.3 ? 'normal' : t < FACE_TREE ? 'surprised' : t < PULL + 0.2 ? 'normal' : t < TOP ? 'strain' : joy ? 'joy' : 'smile'

  const base: PersonProps = {
    x: KID_X,
    y,
    build: 'child',
    height: KID_HEIGHT,
    look: LOOKS.boy,
    facing,
    squash,
    face,
    gaze: sitting ? mix(t, BIRD_FLY, BIRD_FLY + 0.6, 0, 0.9) * (1 - bird) + bird * -0.9 : 0,
    gazeY: sitting ? -0.4 * span(t, BIRD_FLY, BIRD_FLY + 0.4) * (1 - bird) : 0,
  }
  if (t < FACE_TREE) {
    const lookUp = span(t, WALK_TO - 0.4, WALK_TO, easeOut)
    return { ...base, ...walking, facing, squash, face, pose: { ...walking.pose, head: -16 * lookUp } }
  }
  const armsUp = { leftArm: reachL, rightArm: reachR }
  const armsSit = { leftArm: mixLimb(reachL, sideL, rest), rightArm: mixLimb(reachR, sideR, rest) }
  const hang = tuck < 0.02 ? hangLegs : {}
  return { ...base, pose: { ...legs, ...hang, ...(climbing && t < SIT_TURN ? armsUp : armsSit), head: sitting ? 0 : -6 } }
}

/** 小鳥の 場所。てっぺんの えだで うたい、子どもが のぼると とんで、となりに とまる */
function BirdFlight({ t }: SceneProps) {
  const sing = during(t, 1.0, 2.6, 0.2) + during(t, 5.4, BIRD_FLY, 0.2)
  const up = span(t, BIRD_FLY, BIRD_FLY + 0.5, easeOut)
  const glide = span(t, BIRD_FLY + 0.5, BIRD_FLY + 1.3, easeInOut)
  const land = span(t, BIRD_FLY + 1.3, BIRD_FLY + 1.7, easeOut)
  let x: number = PERCH[0]
  let y: number = PERCH[1]
  if (t >= BIRD_FLY + 1.3) {
    x = lerp(SWOOP_TO[0], LANDING[0], land)
    y = lerp(SWOOP_TO[1], LANDING[1], land)
  } else if (t >= BIRD_FLY + 0.5) {
    x = lerp(SWOOP_FROM[0], SWOOP_TO[0], glide)
    y = lerp(SWOOP_FROM[1], SWOOP_TO[1], glide) - Math.sin(glide * Math.PI) * 7
  } else if (t >= BIRD_FLY) {
    x = lerp(PERCH[0], SWOOP_FROM[0], up)
    y = lerp(PERCH[1], SWOOP_FROM[1], up)
  }
  const flying = t >= BIRD_FLY && t < BIRD_FLY + 1.7
  const hop = flying ? 0 : Math.max(0, wave(t, 1.0)) * 0.9
  const nx = PERCH[0] - 7 - wave(t, 1.2) * 1.2
  const ny = PERCH[1] - 9 - ((t * 5) % 5)
  return (
    <>
      <Layer opacity={span(t, 0.7, 0.95)}>
        <Bird x={x} y={y - hop} t={t} flying={flying} facing="left" />
      </Layer>
      <g opacity={Math.min(1, sing)}>
        <path d={`M${nx} ${ny} v-4.2 l2.6 -0.8 v4`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
        <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" fill="#f07f9e" />
        <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" fill="#f07f9e" />
      </g>
    </>
  )
}

/** のぼる あいだ、葉が 1まい ひらひら おちる(木が ゆれた わけ) */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, PULL, PULL + 1.8)
  if (p <= 0 || p >= 1) return null
  const x = 70 - p * 10 + Math.sin(p * 9) * 4
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${22 + p * 66}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <FallingLeaf t={t} />
        <Person {...kid} opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)} />
        <Notice x={head[0] + 9} y={head[1] - 6} r={3} show={during(t, WALK_TO - 0.25, FACE_TREE + 0.1, 0.12)} />
        <Sweat t={t} x={head[0] - 9} y={head[1] - 2} show={during(t, PULL + 0.3, TOP - 0.1, 0.2)} />
        <Hearts t={t} x={head[0] + 11} y={head[1] - 4} show={during(t, BIRD_FLY + 1.7, INK - 0.2, 0.3)} />
        <BirdFlight t={t} />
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
    { at: 0, label: '木が そだつ。てっぺんで 小鳥が うたう', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが あるいてきて 小鳥に 気づく' },
    { at: JUMP, label: 'はねて えだに つかまる', sound: 'pop' },
    { at: PULL, label: 'よいしょ、よじのぼる' },
    { at: TOP, label: 'えだに ちょこんと のる', sound: 'pop' },
    { at: BIRD_FLY, label: '小鳥が とんできて、となりに とまる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '乗 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
