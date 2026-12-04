/*
 * 配(くばる): つぼの そばに すわって、みんなに のみものを くばる。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(酉) … 左がわの 大きな つぼ(1 ふち、2・3 つぼの 左右の かべ、4・5 くび、6・7 よこの おび)
 *   8〜10画目(己) … つぼの そばに すわる 人(8 あたま、9 かた、10 まるく すわった からだ)
 *                    (人は 本当の 大きさで 描く。字の 画 は だいたい 同じ 場所・向き)
 *
 * ながれ
 *   つぼが どんと できる → おとなが あるいてきて、つぼの そばに すわる
 *   → あつくて のどが かわいた 子ども2人が やってくる(あせ)
 *   → おとなが つぼの 口から カップに のみものを そそぎ、りょう手で わたす
 *   → 1人目は ごくごく のんで にっこり、さっていく。2人目が 前に 出て、同じように もらう
 *   → みんな にっこり → ほね が ひかって、絵が うすくなり、字「配」が のこる
 *
 * 人は Person。あるきは walk、すわるのは posture('seiza')、ふりむきは turnAround。
 * つぼ・カップ・つぼの 口(ほそい くだ)は ここで 描く。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '配'

type Pt = readonly [number, number]

/** くぎり の時間(秒) */
const MOM_WALK_FROM = 0.5
const MOM_WALK_TO = 1.7
const MOM_SIT = 2.05
/** 2人の カップ づくり の はじまり(手を カップへ のばす) */
const CYCLE_1 = 3.0
const CYCLE_2 = 5.5
const INK = 8.9
const DONE = 11.4
const DURATION = 12

const GROUND = 96
/** おとなの こし の x(すわる ところ) */
const MOM_X = 65
const MOM_HEIGHT = 58
const KID_X = 90
const KID_HEIGHT = 42

/* ───── カップ づくり 1回ぶんの 時間(CYCLE からの おくれ) ───── */
/** そそぎはじめ・おわり */
const POUR_FROM = 0.3
const POUR_TO = 0.9
/** カップを つかむ・むねの まえへ・りょう手で もつ・さし出す・わたした */
const GRAB = 1.05
const LIFT = 1.4
const BOTH = 1.65
const OFFER = 2.05
const HANDED = 2.35

/* ───── カップ・つぼの 口 の 場所 ───── */
const SPOUT_TIP: Pt = [54, 85]
const CUP_GROUND: Pt = [54, 92.8]
const CUP_CHEST: Pt = [63, 78]
const CUP_OFFER: Pt = [79, 77]
const CUP_HALF_H = 3
/** 手は カップの よこ に そえる(カップの まんなか から の ずれ) */
const GRIP = 2.5

const DRINK = '#f0a93c'
const DRINK_LIGHT = '#f7c871'
const CUP_BODY = '#f6efe4'
const CUP_SHADE = '#d9cdbb'
const CLAY = '#c9794a'
const CLAY_DARK = '#a95e37'
const CLAY_LIGHT = '#e09a6c'

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** きまった時間に きまった ものを 通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── 絵の 部品(つぼ・カップ) ───── */

/** 大きな つぼ(酉)。ぽん と 下から ふくらんで できる。つぼの 口の くだ も 小さく ついている */
function Jar({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  return (
    <Layer scaleX={0.7 + 0.3 * grow} scaleY={grow} origin={[31, 96]}>
      <ellipse cx="31" cy="96.4" rx="24" ry="3" fill="#000000" opacity="0.1" />
      {/* くび と ふち */}
      <path d="M23.5 24 H36.5 L37.5 38 H22.5 Z" fill={CLAY} />
      <rect x="12.5" y="20.5" width="37" height="4.6" rx="2.3" fill={CLAY_DARK} />
      {/* どう */}
      <path d="M22 37.5 Q15.5 38.5 15.3 46 L15.3 86 Q15.3 92.4 21.5 92.4 H42 Q48 92.4 48 86 L48 46 Q47.8 38.5 41 37.5 Z" fill={CLAY} />
      <path d="M41 37.5 Q47.8 38.5 48 46 L48 86 Q48 92.4 42 92.4 H38 L38 37.5 Z" fill={CLAY_DARK} opacity="0.55" />
      <path d="M19.5 45 Q19.2 41.6 22.5 41" fill="none" stroke={CLAY_LIGHT} strokeWidth="1.5" strokeLinecap="round" />
      {/* よこの おび */}
      <rect x="15.3" y="73" width="32.7" height="2.4" fill={CLAY_DARK} />
      <rect x="15.4" y="88.2" width="32.5" height="2.2" fill={CLAY_DARK} />
      {/* つぼの 口(のみものが でる ほそい くだ) */}
      <rect x="47" y="81.4" width="7.6" height="2.8" rx="1.2" fill="#8c5b3c" />
      <rect x="52" y="81.4" width="2.6" height="4.3" rx="1" fill="#8c5b3c" />
      <circle cx="49" cy="78.9" r="1.7" fill="#8c5b3c" />
    </Layer>
  )
}

/** カップ。x, y は まんなか。fill = のみものの 量(0〜1)、tilt = かたむき(度) */
function Cup({ x, y, fill, tilt = 0, show = 1 }: { readonly x: number; readonly y: number; readonly fill: number; readonly tilt?: number; readonly show?: number }) {
  if (show <= 0) return null
  const level = Math.max(0, Math.min(1, fill))
  // くち は 上が ひろい(5.4)、そこ は せまい(4.2)。のみものの 面 の はば も それに 合わせる
  const surface = 4.2 + (5.4 - 4.2) * level
  const top = CUP_HALF_H - 5.4 * level
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(1)})`} opacity={show}>
      <path d={`M-2.7 -${CUP_HALF_H} H2.7 L2.1 ${CUP_HALF_H} Q0 ${CUP_HALF_H + 0.6} -2.1 ${CUP_HALF_H} Z`} fill={CUP_BODY} />
      {level > 0.02 && <path d={`M${-surface / 2} ${top.toFixed(2)} H${surface / 2} L2.1 ${CUP_HALF_H} Q0 ${CUP_HALF_H + 0.6} -2.1 ${CUP_HALF_H} Z`} fill={DRINK} />}
      <path d={`M-2.7 -${CUP_HALF_H} H2.7 L2.5 -${CUP_HALF_H - 1} H-2.5 Z`} fill={CUP_SHADE} />
    </g>
  )
}

/** つぼの 口から そそがれる のみもの。カップの 中の 面 まで のびる */
function Pour({ amount, cup }: { readonly amount: number; readonly cup: Pt }) {
  if (amount <= 0 || amount >= 1) return null
  const surfaceY = cup[1] + CUP_HALF_H - 5.4 * amount
  const drop = (surfaceY - SPOUT_TIP[1]) * Math.min(1, amount * 8)
  return (
    <g>
      <rect x={SPOUT_TIP[0] - 0.7} y={SPOUT_TIP[1]} width="1.4" height={Math.max(0, drop)} rx="0.7" fill={DRINK} />
      <circle cx={SPOUT_TIP[0]} cy={surfaceY} r="1.2" fill={DRINK_LIGHT} opacity="0.7" />
    </g>
  )
}

/* ───── おとな ───── */

const SEIZA = posture('seiza', 'front')
const LAP_RIGHT: Limb = SEIZA.rightArm ?? { swing: 6, bend: -10 }
const LAP_LEFT: Limb = SEIZA.leftArm ?? { swing: 6, bend: -10 }

/** カップ の 場所 を たどる(つぼの 口の 下 → むねの まえ → さし出す) */
function cupPath(t: number, start: number): Pt {
  return keyed<Pt>(
    t,
    [
      [start + GRAB, CUP_GROUND],
      [start + LIFT, CUP_CHEST],
      [start + BOTH, CUP_CHEST],
      [start + OFFER, CUP_OFFER],
    ],
    lerpPt,
  )
}

/** カップを つかんで はこぶ 2回ぶんの うで(右手 = 画面の 左 が つぼがわ) */
function momArms(t: number): { readonly rightArm: Limb; readonly leftArm: Limb } {
  const side = (a: Pt, dx: number): Limb => ({ to: [a[0] + dx, a[1] + 0.6], depth: 4 })
  const rightKeys = [CYCLE_1, CYCLE_2].flatMap((s): (readonly [number, Limb])[] => [
    [s - 0.3, LAP_RIGHT],
    [s, side(CUP_GROUND, -GRIP)],
    [s + GRAB, side(CUP_GROUND, -GRIP)],
    [s + LIFT, side(CUP_CHEST, -GRIP)],
    [s + BOTH, side(CUP_CHEST, -GRIP)],
    [s + OFFER - 0.1, LAP_RIGHT],
  ])
  const leftKeys = [CYCLE_1, CYCLE_2].flatMap((s): (readonly [number, Limb])[] => [
    [s + BOTH - 0.35, LAP_LEFT],
    [s + BOTH, side(CUP_CHEST, GRIP)],
    [s + OFFER, side(CUP_OFFER, -GRIP)],
    [s + HANDED, side(CUP_OFFER, -GRIP)],
    [s + HANDED + 0.45, LAP_LEFT],
  ])
  return { rightArm: keyed<Limb>(t, [[0, LAP_RIGHT], ...rightKeys], mixLimb), leftArm: keyed<Limb>(t, [[0, LAP_LEFT], ...leftKeys], mixLimb) }
}

/** おとな。あるいてきて、つぼの 方を むいて… ではなく、まえ(こちら)を むいて せいざ する */
function momAt(t: number): PersonProps {
  const walking = walk(t, { from: 134, to: MOM_X, start: MOM_WALK_FROM, end: MOM_WALK_TO, build: 'adult', height: MOM_HEIGHT, armSwing: 20 })
  const turn = turnAround(t, MOM_WALK_TO + 0.1, 'left', 'front')
  const kneel = span(t, MOM_SIT, MOM_SIT + 0.35, easeInOut)
  const sit = mixPose(posture('stand', 'front'), SEIZA, kneel)
  const arms = momArms(t)
  const settled = t >= MOM_SIT + 0.3
  const happy = t >= CYCLE_2 + HANDED
  const noticing = t >= 2.55 && t < CYCLE_1
  const pose = t < MOM_WALK_TO + 0.1 ? walking.pose : { ...sit, ...(settled ? arms : {}), torso: noticing ? 0 : 0, head: -3 * wave(t, 2.2) }
  return {
    ...walking,
    ...(t < MOM_WALK_TO + 0.1 ? {} : turn),
    y: GROUND,
    look: LOOKS.woman,
    face: happy ? 'joy' : 'smile',
    gaze: t < CYCLE_1 + OFFER ? mix(t, 2.4, 2.8, 0, 0.7) : 0.3,
    pose,
  }
}

/* ───── 子ども ───── */

type Hand = { readonly rightArm: Limb; readonly leftArm: Limb }
const KID_STAND: Limb = { swing: 4, bend: 8 }
/** カップを もって あるく とき の うで(ひじを まげて おなかの 前) */
const KID_HOLD: Limb = { swing: 32, bend: 78 }

/** 子どもが カップを うけとり、のむ ときの うで。mouth は のむ ときの 手の 場所 */
function kidArms(t: number, start: number, mouth: Pt): Hand {
  const toCup: Limb = { to: [CUP_OFFER[0] + GRIP, CUP_OFFER[1] + 0.6], depth: 3 }
  const toMouth: Limb = { to: mouth }
  const right = keyed<Limb>(
    t,
    [
      [start + OFFER - 0.25, KID_STAND],
      [start + HANDED - 0.1, toCup],
      [start + HANDED + 0.15, toCup],
      [start + HANDED + 0.55, toMouth],
      [start + HANDED + 1.05, toMouth],
      [start + HANDED + 1.45, KID_HOLD],
    ],
    mixLimb,
  )
  return { rightArm: right, leftArm: KID_STAND }
}

/** 子どもの 頭の 場所(のむ 手の 場所 を きめる ため) */
const kidMouth = (x: number): Pt => {
  const head = personRig({ x, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left', pose: {} }).world.head
  return [head[0] - 1.4, head[1] + 3.2]
}

type KidState = {
  readonly person: PersonProps
  readonly head: Pt
  /** のみもの を もった 手の さき と その むき(カップは そこ に 重ねる) */
  readonly hand: Pt
  readonly facing: 'left' | 'right'
}

const MOUTH_A = kidMouth(KID_X)

function kidA(t: number): KidState {
  const start = CYCLE_1
  const leave = start + HANDED + 1.6
  const arrive = walk(t, { from: 152, to: KID_X, start: 1.2, end: 2.6, build: 'child', height: KID_HEIGHT })
  const away = walk(t, { from: KID_X, to: 136, start: leave + 0.25, end: leave + 1.6, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, leave, 'left', 'right')
  const going = t >= leave
  const arms = kidArms(t, start, MOUTH_A)
  const served = t >= start + HANDED
  const drinkEnd = start + HANDED + 1.05
  const base = going ? { ...away, ...(t < leave + 0.25 ? turn : {}), pose: { ...away.pose, rightArm: KID_HOLD, leftArm: KID_HOLD } } : { ...arrive, pose: t < 2.7 ? arrive.pose : { ...arrive.pose, ...arms } }
  const person: PersonProps = {
    ...base,
    y: GROUND,
    look: LOOKS.boy,
    face: t >= drinkEnd ? 'joy' : served ? 'smile' : t > 2.6 ? 'worried' : 'sad',
    gaze: 0,
  }
  const rig = personRig(person)
  const facing = person.facing === 'right' ? 'right' : 'left'
  const arm = facing === 'left' ? rig.world.arms.right : rig.world.arms.left
  return { person, head: rig.world.head, hand: arm.end, facing }
}

function kidB(t: number): KidState {
  const start = CYCLE_2
  const arrive = walk(t, { from: 172, to: KID_X + 13, start: 1.5, end: 3.0, build: 'child', height: KID_HEIGHT })
  const step = walk(t, { from: KID_X + 13, to: KID_X, start: 6.5, end: 7.3, build: 'child', height: KID_HEIGHT })
  const stepping = t >= 6.5
  const arms = kidArms(t, start, MOUTH_A)
  const served = t >= start + HANDED
  const drinkEnd = start + HANDED + 1.05
  const base = stepping ? { ...step, pose: t < start + OFFER - 0.25 ? step.pose : { ...step.pose, ...arms } } : arrive
  const person: PersonProps = {
    ...base,
    y: GROUND,
    look: LOOKS.girl,
    face: t >= drinkEnd ? 'joy' : served ? 'smile' : t > 3.0 ? 'worried' : 'sad',
    gaze: 0,
    hairSway: wave(t, 0.4) * (base.moving ? 6 : 1),
  }
  const rig = personRig(person)
  return { person, head: rig.world.head, hand: rig.world.arms.right.end, facing: 'left' }
}

/* ───── カップの いち ───── */

type CupState = { readonly pos: Pt; readonly fill: number; readonly tilt: number; readonly show: number }

/** カップ 1こ。つぼの 下に ぽんと 出て、そそがれ、おとなの 手 → 子どもの 手 → くちへ */
function cupState(t: number, start: number, kid: KidState): CupState {
  const popAt = start - 0.45
  const handed = start + HANDED
  const fillAmt = span(t, start + POUR_FROM, start + POUR_TO)
  if (t < handed) {
    const pop = span(t, popAt, popAt + 0.25, backOut)
    return { pos: t < start + GRAB ? CUP_GROUND : cupPath(t, start), fill: fillAmt, tilt: 0, show: pop }
  }
  // 子どもの 手に わたって から: てのひらの よこ に カップを おく
  const dir = kid.facing === 'left' ? 1 : -1
  const pos: Pt = [kid.hand[0] - GRIP * dir, kid.hand[1] - 0.6]
  const drinking = span(t, handed + 0.35, handed + 0.6) * (1 - span(t, handed + 0.95, handed + 1.1))
  const drained = span(t, handed + 0.6, handed + 1.0)
  return { pos, fill: 1 - 0.8 * drained, tilt: -dir * 28 * drinking, show: 1 }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const mom = momAt(t)
  const a = kidA(t)
  const b = kidB(t)
  const momHead = personRig(mom).world.head
  const cupA = cupState(t, CYCLE_1, a)
  const cupB = cupState(t, CYCLE_2, b)
  const sweatA = during(t, 2.4, CYCLE_1 + HANDED, 0.25)
  const sweatB = during(t, 3.0, CYCLE_2 + HANDED, 0.25)
  const cheer = during(t, CYCLE_2 + HANDED + 1.1, INK - 0.1, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Jar t={t} />
        <Pour amount={span(t, CYCLE_1 + POUR_FROM, CYCLE_1 + POUR_TO)} cup={CUP_GROUND} />
        <Pour amount={span(t, CYCLE_2 + POUR_FROM, CYCLE_2 + POUR_TO)} cup={CUP_GROUND} />
        <Person {...mom} opacity={span(t, MOM_WALK_FROM - 0.05, MOM_WALK_FROM + 0.1)} />
        <Notice x={momHead[0]} y={momHead[1]} r={4.6} show={during(t, 2.55, 3.0, 0.15)} dir={1} />
        <Person {...a.person} />
        <Person {...b.person} />
        <Sweat t={t} x={a.head[0] + 5} y={a.head[1] - 5} show={sweatA} dir={1} />
        <Sweat t={t} x={b.head[0] + 5} y={b.head[1] - 5} show={sweatB} dir={1} />
        <Cup x={cupA.pos[0]} y={cupA.pos[1]} fill={cupA.fill} tilt={cupA.tilt} show={cupA.show} />
        <Cup x={cupB.pos[0]} y={cupB.pos[1]} fill={cupB.fill} tilt={cupB.tilt} show={cupB.show} />
        <Hearts t={t} x={momHead[0] + 1} y={momHead[1] - 8} show={cheer} />
        <Hearts t={t} x={b.head[0]} y={b.head[1] - 8} show={cheer} />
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
    { at: 0, label: '大きな つぼが できる', sound: 'pop' },
    { at: MOM_WALK_FROM, label: 'おとなが あるいてきて、つぼの そばに すわる' },
    { at: 1.5, label: 'のどが かわいた 子どもが やってくる' },
    { at: CYCLE_1, label: 'つぼから カップに のみものを そそぐ', sound: 'pop' },
    { at: CYCLE_1 + OFFER, label: 'りょう手で わたす' },
    { at: CYCLE_2, label: 'つぎの 子にも くばる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '配 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

