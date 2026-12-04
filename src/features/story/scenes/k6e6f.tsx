/*
 * 湯(ゆ): さむい朝、子どもが 水を はこんで おけに いれ、火で わかす。ゆげが たって、お日さまが のぼる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(氵の 2てん) … といから ぽとん ぽとんと おちる 水の しずく
 *   3画目(氵の はね)    … しずくを うける おけ(水が はねる)
 *   4・5・6・7画目(日)  … やま の むこうから のぼった お日さま(たて・よこ の 4画 の わく)
 *   8画目(一)          … やま の 水平せん(お日さまが のぼる ところ)
 *   9・11・12画目(勿)   … おふろ の ゆげ・なみ の すじ(だいたい の むき)
 *   10画目             … 大きな おふろ(木の おけ)。子どもが つかる
 *
 * ながれ
 *   さむい朝。男の子が ぶるぶる ふるえながら、といの 水を おけに ためる
 *   → おけを かかえて あるき、おふろの ふち から ざばっと 水を いれる
 *   → かまどに たきぎを くべて 火を つける。お日さまが やまの 上へ のぼりはじめる
 *   → ぐつぐつ あわが たち、ゆげが ふわふわ のぼる
 *   → 子どもは とびこんで「ふう」(ぬくもって にっこり)。お日さまも ゆげも のぼりきる
 *   → ほね が ひかって、絵が うすくなり、字「湯」が のこる
 *
 * 人は Person。あるきは walk、水を もつ・あたまの 上は holdPose、しゃがむ は posture、ふりむき は turnAround。
 * おふろ・かまど・といは ここで 描く(1回きりの 物)。おふろの なかに 入った 子は、おふろの かべ の 下が かくれる ように クリップ する。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Bucket, Clouds, Flame, holdPose, LOOKS, Meadow, mixColor, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sigh, turnAround, walk, type Limb, type PersonPose, type PersonProps, type Placement } from '../sceneFigures'

const CHAR = '湯'

/** くぎり の時間(秒) */
const ARRIVE = 0.4
/** といから しずくが おちはじめる */
const DRIP = 0.7
const WALK = 2.0
const POUR = 3.1
const SETDOWN = 4.3
const POKE = 4.7
const STAND = 5.4
const JUMP = 5.9
const LAND = 6.7
const INK = 7.7
const DONE = 10.5
const DURATION = 11.3

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const fract = (x: number): number => x - Math.floor(x)

const GROUND = 96
const KID_SIZE = { build: 'child', height: 44 } as const
/** 水を くむ ところ、おふろの ふち の 水を いれる ところ */
const KID_START = 13
const KID_POUR = 46.5

/* ───── おふろ(大きな 木の おけ)。10画目の 形 ───── */
const TUB_X = 72
const TUB_HALF = 21
const RIM_Y = 67
const RIM_RY = 3.6
const TUB_FLOOR = 94
/** おけの てまえの かべ(上の ふちは だ円の 下がわ) */
const TUB_FRONT = `M${TUB_X - TUB_HALF} ${RIM_Y} A${TUB_HALF} ${RIM_RY} 0 0 0 ${TUB_X + TUB_HALF} ${RIM_Y} L${TUB_X + TUB_HALF - 3} 92 Q${TUB_X + TUB_HALF - 3} 94 ${TUB_X + TUB_HALF - 5} 94 H${TUB_X - TUB_HALF + 5} Q${TUB_X - TUB_HALF + 3} 94 ${TUB_X - TUB_HALF + 3} 92 Z`
const WOOD = '#c48a56'
const WOOD_DARK = '#a5764b'
const HOOP = '#6b6f78'
/** かまど の ひらき(おけの てまえ の 左した) */
const STOVE_X = 61

/** 水を くむ おけ(バケツ)の はば、ゆかに おいた ところ */
const PAIL_W = 12
const PAIL_FLOOR: Pt = [37, 90.5]

/* ───── 空・お日さま・やま ───── */
const SUN_X = 66
const SUN_Y = 26
const SUN_R = 12
const HORIZON = 48

/** 水の しずくが おちる はこび(といの さき) */
const SPOUT_TIP: Pt = [24, 14]

/** といの 水を うける ために、立っている 子が むねの まえで おけを もつ ところ */
const START_HOLD = holdPose({ x: KID_START, y: GROUND, facing: 'right', ...KID_SIZE }, 'chest', PAIL_W)
const PAIL_START = START_HOLD.at

/** 子どもの いま の ようす */
type Kid = {
  readonly props: PersonProps
  readonly pail: { readonly at: Pt; readonly tilt: number; readonly held: boolean; readonly water: boolean }
  readonly stick: Pt | null
}

/** 子どもの ようす(ばしょ・かっこう・かお)。1人を 1か所で 描く ために ぜんぶ ここで きめる */
function kidAt(t: number): Kid {
  const w = walk(t, { from: KID_START, to: KID_POUR, start: WALK, end: POUR, ...KID_SIZE, armSwing: 4 })
  const place: Placement = { x: w.x, y: GROUND, facing: w.facing, ...KID_SIZE, pose: w.pose }
  const chest = holdPose(place, 'chest', PAIL_W)
  const over = holdPose(place, 'overhead', PAIL_W)
  // 水を いれる: おけを あたまの 上へ もちあげ、ふちへ かたむけ、また おろす
  const up = span(t, POUR, POUR + 0.4, easeInOut) * (1 - span(t, POUR + 0.95, POUR + 1.2, easeInOut))
  const tilt = 72 * span(t, POUR + 0.4, POUR + 0.7, easeInOut) * (1 - span(t, POUR + 0.85, POUR + 1.0, easeInOut))
  const carry = lerpPt(chest.at, over.at, up)
  const carryPose = mixPose(chest.pose, over.pose, up)
  // おけを ゆかに おく
  const down = span(t, SETDOWN, SETDOWN + 0.4, easeInOut)
  const pailAt = lerpPt(carry, PAIL_FLOOR, down)
  const grab: Limb = { to: [pailAt[0], pailAt[1] - 4.5] }
  // しゃがんで たきぎを くべる → 立って 手を あたためる
  const squat = span(t, SETDOWN, SETDOWN + 0.4, easeInOut) * (1 - span(t, STAND, STAND + 0.4, easeInOut))
  const crouch = mixPose(posture('stand', 'right'), posture('squat', 'right'), squat)
  const poke = span(t, POKE + 0.15, POKE + 0.55, easeInOut) * (1 - span(t, POKE + 0.8, POKE + 1.0))
  const stickTip: Pt = lerpPt([56.5, 87.5], [63.5, 90.5], span(t, POKE + 0.15, POKE + 0.55, easeInOut))
  const showStick = t >= POKE && t < POKE + 1.0
  const stickHand: Pt = [stickTip[0] - 6.5, stickTip[1] - 0.8]
  const rub = wave(t, 0.3)
  const warm: Limb = { to: [KID_POUR + 6 + rub * 0.8, 77] }
  const hopeArm = mixLimb(mixLimb(crouch.leftArm ?? { swing: 4, bend: 8 }, { to: stickHand }, span(t, POKE, POKE + 0.15)), warm, span(t, STAND, STAND + 0.4))
  const shiver = t < WALK + 1 || (t >= STAND && t < JUMP) ? wave(t, 0.16) : 0

  // とびこむ
  const p = span(t, JUMP, JUMP + 0.8)
  const turn = turnAround(t, JUMP + 0.5, 'right', 'front')
  const tuck: PersonPose = { leftLeg: { swing: 55, bend: 85 }, rightLeg: { swing: 15, bend: 60 } }
  const cheer: Limb = { swing: 150, bend: 15 }
  const rimLeft: Limb = { to: [TUB_X - 15, RIM_Y + 3] }
  const rimRight: Limb = { to: [TUB_X + 15, RIM_Y + 3] }
  const rest = span(t, LAND, LAND + 0.5, easeInOut)
  const jumping = t >= JUMP
  const air = span(t, JUMP, JUMP + 0.2)
  const x = jumping ? lerp(KID_POUR, TUB_X, p) : w.x
  const y = jumping ? lerp(GROUND, TUB_FLOOR - 4, p) : GROUND

  let pose: PersonPose
  if (t < SETDOWN) {
    pose = { ...w.pose, ...carryPose, torso: shiver * 1.2 }
  } else if (!jumping) {
    pose = { ...crouch, leftArm: t < SETDOWN + 0.4 ? mixLimb(carryPose.leftArm ?? grab, grab, down) : hopeArm, rightArm: t < SETDOWN + 0.4 ? mixLimb(carryPose.rightArm ?? grab, grab, down) : t < STAND ? crouch.rightArm : mixLimb(crouch.rightArm ?? warm, warm, span(t, STAND, STAND + 0.4)), torso: shiver * 1.5 }
  } else {
    const arms = mixLimb(warm, cheer, air)
    pose = { ...tuck, leftArm: mixLimb(arms, rimLeft, rest), rightArm: mixLimb(arms, rimRight, rest), torso: 0, head: 0 }
  }
  const face: PersonProps['face'] = t >= JUMP ? 'joy' : t >= STAND + 0.2 ? 'smile' : t >= SETDOWN ? 'normal' : t >= POUR ? 'strain' : t >= WALK ? 'worried' : 'worried'
  // 水を うけた おけは、といの 水が おちる あいだ ふるえる
  return {
    props: {
      x,
      y,
      ...KID_SIZE,
      facing: turn.facing,
      squash: turn.squash,
      lift: jumping ? 26 * Math.sin(p * Math.PI) : 0,
      look: LOOKS.boy,
      shadow: !jumping,
      face,
      gaze: 0,
      gazeY: t >= SETDOWN && t < JUMP ? 0.5 : 0,
      opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.15),
      pose,
      headwear: t >= LAND + 0.3 ? <Towel /> : undefined,
      tools: showStick ? { left: { kind: 'stick', tip: stickTip } } : undefined,
    },
    pail: { at: pailAt, tilt, held: t < SETDOWN + 0.4, water: t >= DRIP + 0.55 && t < POUR + 0.85 },
    stick: showStick && poke >= 0 ? stickTip : null,
  }
}

/** あたまに のせた 白い てぬぐい(あたまの まんなか が 0,0、半径 1) */
function Towel() {
  return (
    <g>
      <rect x="-0.62" y="-1.32" width="1.24" height="0.5" rx="0.2" fill="#ffffff" stroke="#d6dde6" strokeWidth="0.05" />
      <path d="M-0.35 -1.14 H0.35" stroke="#9fc4e8" strokeWidth="0.09" strokeLinecap="round" />
    </g>
  )
}

/** うけた 水が おけに はいっている あいだ 見える おけ(バケツ)。かたむけると 中心 を じくに まわる */
function Pail({ at, tilt, water }: { readonly at: Pt; readonly tilt: number; readonly water: boolean }) {
  return (
    <Layer rotate={tilt} origin={[at[0], at[1]]}>
      <Bucket x={at[0]} y={at[1]} width={PAIL_W} water={water} />
    </Layer>
  )
}

/** といの 先から ぽとん と おちる しずく。おけに おちると ぱしゃっ と はねる */
function Drips({ t, pailTop }: { readonly t: number; readonly pailTop: number }) {
  const x = PAIL_START[0]
  return (
    <>
      {[0, 1, 2].map((i) => {
        const start = DRIP + i * 0.35
        const fall = span(t, start + 0.2, start + 0.75)
        const swell = span(t, start, start + 0.2, easeOut)
        const y = lerp(SPOUT_TIP[1] + 1.4, pailTop - 1, fall * fall)
        const splash = span(t, start + 0.75, start + 1.05, easeOut)
        return (
          <g key={i}>
            {swell > 0 && fall < 1 && <path d={`M${x} ${y - 2.4 * swell} Q${x + 1.5 * swell} ${y} ${x} ${y + 1.4 * swell} Q${x - 1.5 * swell} ${y} ${x} ${y - 2.4 * swell} Z`} fill={PALETTE.water} stroke={PALETTE.waterDark} strokeWidth="0.3" />}
            {splash > 0 && splash < 1 && (
              <g fill={PALETTE.water} opacity={1 - splash}>
                {[-1, 1].map((s) => <circle key={s} cx={x + s * (1.2 + splash * 3)} cy={pailTop - Math.sin(splash * Math.PI) * 4.5} r={0.9 * (1 - splash * 0.5)} />)}
              </g>
            )}
          </g>
        )
      })}
    </>
  )
}

/** かべに うめた 竹の とい(左の はし)。さきから 水が おちる */
function Spout({ t }: SceneProps) {
  const grow = span(t, 0, 0.4, backOut)
  return (
    <Layer scaleX={grow} origin={[0, 12]}>
      <rect x="-2" y="8" width="5" height="88" fill={PALETTE.bark} />
      <path d={`M-1 12 L${SPOUT_TIP[0] - 1} ${SPOUT_TIP[1] - 1.2}`} stroke="#7fae5a" strokeWidth="4.4" strokeLinecap="round" />
      <path d={`M-1 10.8 L${SPOUT_TIP[0] - 3} ${SPOUT_TIP[1] - 2.8}`} stroke="#a3cf7e" strokeWidth="1.1" strokeLinecap="round" />
      {[7, 15].map((x) => <path key={x} d={`M${x} 9.4 v5`} stroke="#5f8e42" strokeWidth="0.9" strokeLinecap="round" />)}
    </Layer>
  )
}

/** お日さま と 空。朝の つめたい 青から、だんだん あかるく。お日さまは やまの むこうから のぼる */
function Dawn({ t }: SceneProps) {
  const day = span(t, 2.0, 7.0, easeInOut)
  const sunY = mix(t, 2.5, 6.8, 62, SUN_Y, easeOut)
  const glow = 0.5 + 0.15 * wave(t, 1.4)
  return (
    <>
      <rect x="-2" y="-2" width="113" height="113" fill={mixColor('#8fa5cf', PALETTE.sky, day)} />
      <ellipse cx={SUN_X} cy={HORIZON + 4} rx="46" ry={mix(t, 2.5, 6.8, 14, 6, easeOut)} fill="#ffe0b0" opacity={0.7 * (1 - day * 0.6)} />
      <circle cx={SUN_X} cy={sunY} r={SUN_R + 5} fill="#fff1b8" opacity={glow * span(t, 2.5, 4)} />
      <circle cx={SUN_X} cy={sunY} r={SUN_R} fill={PALETTE.sun} />
      <Clouds t={t} at={[[84, 12, 0.8], [-2, 36, 0.7]]} speed={0.8} opacity={0.5 + 0.4 * day} />
    </>
  )
}

/** やま(とおくの おか)と のはら。やまの てっぺんの せんが 8画目 */
function Land({ t }: SceneProps) {
  const day = span(t, 2.0, 7.0, easeInOut)
  return (
    <>
      <path d={`M-4 ${HORIZON + 1} Q16 ${HORIZON - 4} 40 ${HORIZON} Q66 ${HORIZON - 3} 94 ${HORIZON} Q106 ${HORIZON - 2} 114 ${HORIZON + 1} V104 H-4 Z`} fill={mixColor('#a9c9a2', '#cfe8b8', day)} />
      <path d={`M-4 ${HORIZON + 14} Q30 ${HORIZON + 8} 60 ${HORIZON + 13} T114 ${HORIZON + 12} V104 H-4 Z`} fill={mixColor('#b7d5ab', PALETTE.hill, day)} />
      <Meadow y={98} tufts={[24, 40, 98]} />
    </>
  )
}

/** おふろの おく がわ。ふちの 中(木の 内がわ)と、水 */
function TubBack({ t, water }: SceneProps & { readonly water: number }) {
  const ripple = water * wave(t, 0.9)
  return (
    <g>
      <ellipse cx={TUB_X} cy={RIM_Y} rx={TUB_HALF} ry={RIM_RY} fill={WOOD_DARK} />
      <ellipse cx={TUB_X} cy={RIM_Y + 0.4} rx={TUB_HALF - 1.6} ry={RIM_RY - 0.9} fill={PALETTE.soilDark} />
      <ellipse cx={TUB_X} cy={RIM_Y + 0.4} rx={(TUB_HALF - 1.6) * water} ry={(RIM_RY - 0.9) * water} fill={PALETTE.water} />
      {water >= 1 && <ellipse cx={TUB_X - 5 + ripple * 1.5} cy={RIM_Y + 0.2} rx="4" ry="0.7" fill={PALETTE.waterLight} opacity="0.8" />}
    </g>
  )
}

/** おふろの てまえの かべ と かまど。ほのおは かまどの ひらき に のぞく */
function TubFront({ t, lit }: { readonly t: number; readonly lit: number }) {
  return (
    <g>
      <clipPath id="k6e6f-tub-wall">
        <path d={TUB_FRONT} />
      </clipPath>
      <path d={TUB_FRONT} fill={WOOD} />
      <g clipPath="url(#k6e6f-tub-wall)">
        {[-15, -9, -3, 3, 9, 15].map((dx) => <path key={dx} d={`M${TUB_X + dx} ${RIM_Y} L${TUB_X + dx * 0.88} 95`} stroke={WOOD_DARK} strokeWidth="0.5" />)}
        <path d={`M${TUB_X - TUB_HALF} 77 Q${TUB_X} 81 ${TUB_X + TUB_HALF} 77`} fill="none" stroke={HOOP} strokeWidth="1.5" />
        <path d={`M${TUB_X - TUB_HALF} 88 Q${TUB_X} 92 ${TUB_X + TUB_HALF} 88`} fill="none" stroke={HOOP} strokeWidth="1.5" />
        <path d={`M${STOVE_X - 4.5} 94.5 V89 Q${STOVE_X - 4.5} 83.5 ${STOVE_X} 83.5 Q${STOVE_X + 4.5} 83.5 ${STOVE_X + 4.5} 89 V94.5 Z`} fill="#3a2a22" />
        <circle cx={STOVE_X} cy="92" r={5.5 * lit} fill={PALETTE.flameCore} opacity={0.35 * lit} />
      </g>
      <path d={`M${TUB_X - TUB_HALF} ${RIM_Y} A${TUB_HALF} ${RIM_RY} 0 0 0 ${TUB_X + TUB_HALF} ${RIM_Y}`} fill="none" stroke="#e0b07c" strokeWidth="1.3" />
      {lit > 0 && <Flame t={t} x={STOVE_X} y={93.6} size={0.62 * lit} />}
    </g>
  )
}

/** ゆげ: おふろの 水から ふわふわ のぼって、お日さまの ほうへ きえる */
function Steam({ t, amount }: { readonly t: number; readonly amount: number }) {
  if (amount <= 0) return null
  return (
    <g fill="#ffffff" stroke="#dfeaf5" strokeWidth="0.3">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
        const col = i % 3
        const q = fract(t * 0.32 + i / 12 + col * 0.13)
        const x = TUB_X - 12 + col * 12 + Math.sin(q * 7 + i * 1.7) * 3.2
        const y = RIM_Y - 1 - q * 38
        const r = 2.8 + q * 4.6
        return <circle key={i} cx={x} cy={y} r={r} opacity={Math.sin(q * Math.PI) * 0.8 * amount} />
      })}
    </g>
  )
}

/** ぐつぐつ あわ: 水の おもてで ぷくっと ふくらんで はじける */
function Bubbles({ t, amount }: { readonly t: number; readonly amount: number }) {
  if (amount <= 0) return null
  return (
    <g fill="none" stroke="#ffffff" strokeWidth="0.5" opacity={amount}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const q = fract(t * 1.1 + i * 0.37)
        const x = TUB_X - 13 + ((i * 11) % 26)
        const r = 0.6 + q * 1.3
        return <circle key={i} cx={x} cy={RIM_Y + 0.4 - q * 1.6} r={r} opacity={1 - q * q} />
      })}
    </g>
  )
}

/** 水を いれる ところ: おけの ふちから おふろの 水の おもてへ ほそい 流れ */
function Stream({ at, tilt, show }: { readonly at: Pt; readonly tilt: number; readonly show: number }) {
  if (show <= 0) return null
  const a = (tilt * Math.PI) / 180
  const lx = PAIL_W / 2
  const ly = (-PAIL_W * 0.9) / 2
  const lip: Pt = [at[0] + lx * Math.cos(a) - ly * Math.sin(a), at[1] + lx * Math.sin(a) + ly * Math.cos(a)]
  return <path d={`M${lip[0]} ${lip[1]} Q${lip[0] + 2.5} ${lip[1] + 7} ${lip[0] + 3} ${RIM_Y - 0.5}`} fill="none" stroke={PALETTE.water} strokeWidth="2.6" strokeLinecap="round" opacity={show} />
}

/** さむくて ぶるぶる: あたまの よこに ふるえの せん */
function Shiver({ x, y, show, t }: { readonly x: number; readonly y: number; readonly show: number; readonly t: number }) {
  if (show <= 0) return null
  const k = wave(t, 0.16) * 0.6
  return (
    <g opacity={show} stroke="#5f7fd6" strokeWidth="0.7" strokeLinecap="round" fill="none">
      {[-1, 1].map((s) => (
        <path key={s} d={`M${x + s * (8 + k)} ${y - 4} q${s * 1.6} 2 0 4 q${-s * 1.6} 2 0 4`} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig({ ...kid.props, x: kid.props.x, y: kid.props.y } as Placement)
  const head = rig.world.head
  const filled = span(t, POUR + 0.45, POUR + 1.0)
  const lit = span(t, POKE + 0.5, POKE + 0.9, backOut)
  const boil = span(t, STAND, STAND + 0.8)
  const inFront = t < JUMP
  const clip = !inFront
  const pailTop = PAIL_START[1] - (PAIL_W * 0.9) / 2
  const wall = <TubFront t={t} lit={Math.max(0, lit)} />
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <clipPath id="k6e6f-out-of-tub">
        <path clipRule="evenodd" d={`M-5 -5 H115 V115 H-5 Z ${TUB_FRONT}`} />
      </clipPath>
      <Layer opacity={ink.picture}>
        <Dawn t={t} />
        <Land t={t} />
        <Spout t={t} />
        <Layer scale={span(t, 0.1, 0.5, backOut)} origin={[TUB_X, 96]}>
          <TubBack t={t} water={filled} />
          <Bubbles t={t} amount={boil} />
        </Layer>
        <Steam t={t} amount={boil} />
        {inFront && <Layer scale={span(t, 0.1, 0.5, backOut)} origin={[TUB_X, 96]}>{wall}</Layer>}
        <g clipPath={clip ? 'url(#k6e6f-out-of-tub)' : undefined}>
          <Person
            {...kid.props}
            held={kid.pail.held ? <Pail at={kid.pail.at} tilt={kid.pail.tilt} water={kid.pail.water} /> : undefined}
          />
        </g>
        {!kid.pail.held && t < JUMP && <Bucket x={PAIL_FLOOR[0]} y={PAIL_FLOOR[1]} width={PAIL_W} />}
        {!inFront && wall}
        <Stream at={kid.pail.at} tilt={kid.pail.tilt} show={during(t, POUR + 0.55, POUR + 1.0, 0.1)} />
        <Drips t={t} pailTop={pailTop} />
        <Sigh x={head[0] + 4} y={head[1] + 3} p={span(t, 0.5, 1.4)} show={during(t, 0.5, 1.5, 0.2)} dir={1} />
        <Shiver x={head[0]} y={head[1]} show={during(t, ARRIVE, WALK + 0.8, 0.2) + during(t, STAND, JUMP, 0.1)} t={t} />
        <Bird x={mix(t, 5.5, 8.5, -8, 120)} y={22} t={t} flying />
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
    { at: 0, label: 'さむい朝。竹の とい と おふろ が できる', sound: 'pop' },
    { at: DRIP, label: 'といの 水を おけに ためる' },
    { at: WALK, label: 'おけを かかえて あるく' },
    { at: POUR, label: 'おふろに ざばっと 水を いれる', sound: 'pop' },
    { at: POUR + 0.75, label: 'おけを かたむけて、ざばっ' },
    { at: POKE, label: 'かまどに たきぎを くべて 火を つける' },
    { at: POKE + 0.5, label: 'ぱっと 火が つく' },
    { at: STAND, label: 'ぐつぐつ ゆげが のぼる。お日さまも のぼる' },
    { at: JUMP, label: 'ざぶん! ぽかぽか', sound: 'pop' },
    { at: JUMP + 0.4, label: 'ぴょーん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '湯 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
