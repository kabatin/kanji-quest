/*
 * 温(あたたかい): おさらの 水に お日さまが さして、ぽかぽか。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵)  … おさらに そそぐ 水。水さしの くちから おちる 水の しずく
 *                        (だいたい 左上から 右下へ。3画目は 水が はねる 弧)
 *   4〜7画目(日)      … 空の お日さま(かこみ と まんなかの 線)
 *   8〜12画目(皿)     … 水の はいった おさら(りょうはしの そこ と、ふち・あし)
 *
 * ながれ
 *   くもり空。女の子が 水さしを かかえて あるいてきて、台の おさらに 水を そそぐ
 *   → 指を ちょん と つけて「つめたい!」(ぶるぶる)
 *   → 雲が ながれて、お日さまが かおを出す。ひかりが おさらに さして ゆげが たつ
 *   → もういちど 指を つけると「あったかい!」 にっこり
 *   → ほね が ひかって、絵が うすくなり、字「温」が のこる
 *
 * 人は Person。あるきは walk。水さしは 手の いちに あわせて 場面で 描く(1回きりの 物)。
 * 水さしを もつ あいだ・さげる あいだ は、てまえの 手が 水さしの とって を にぎる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Cloud, LOOKS, mixLimb, PALETTE, Person, personRig, Sun, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '温'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 2.1
/** 水を そそぐ(かたむける → そそぐ → もどす) */
const TILT_FROM = 2.2
const POUR_FROM = 2.9
const POUR_TO = 3.6
const TILT_BACK = 3.9
/** 1回目に 指を つける(つめたい) */
const TOUCH1 = 4.3
const PULL1 = 4.9
/** 雲が ながれて、お日さま */
const CLOUD_GO = 4.9
const SUN_UP = 5.5
const STEAM = 6.2
/** 2回目に 指を つける(あったかい) */
const TOUCH2 = 6.8
const INK = 8.2
const DONE = 11.3
const DURATION = 12

const GROUND = 96
const KID_X = 44
const KID_HEIGHT = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/* ───── おさら と 台 ───── */
const DISH_X = 74
const DISH_RX = 25
const RIM_Y = 77
const RIM_RY = 4.8
const WATER_EMPTY = 81
const WATER_FULL = 77.6
const CERAMIC = '#f7f1e6'
const CERAMIC_SHADE = '#ddd3c1'
const DISH_BLUE = '#6b9fd6'
const DISH_BASE_Y = 90
/** 指を つける 水面の 点(おさらの 左がわ) */
const TOUCH_X = 57

/** 水の たかさ(そそぐ あいだに たまる) */
const waterLevel = (t: number): number => lerp(WATER_EMPTY, WATER_FULL, span(t, POUR_FROM + 0.2, POUR_TO, easeOut))

function Dish({ t }: SceneProps) {
  const pop = span(t, 0.05, 0.5, backOut)
  const wy = waterLevel(t)
  const full = span(t, POUR_FROM + 0.2, POUR_TO)
  const warm = span(t, SUN_UP + 0.4, STEAM + 1)
  const left = DISH_X - DISH_RX
  const right = DISH_X + DISH_RX
  const water = warm > 0.5 ? '#8fd2f2' : PALETTE.water
  return (
    <Layer scale={Math.max(0, pop)} origin={[DISH_X, 96]}>
      {/* 台(うすい いた と 2本の あし) */}
      <rect x={left + 3} y={92} width={DISH_RX * 2 - 6} height="3.4" rx="1" fill={PALETTE.bark} />
      <rect x={left + 6} y={95} width="3.2" height="2.4" fill={PALETTE.barkDark} />
      <rect x={right - 9.2} y={95} width="3.2" height="2.4" fill={PALETTE.barkDark} />
      <rect x={DISH_X - 12} y={DISH_BASE_Y} width="24" height="2.6" rx="1" fill={CERAMIC_SHADE} />
      {/* おさらの うちがわ(おくの かべ)と 水 */}
      <ellipse cx={DISH_X} cy={RIM_Y} rx={DISH_RX} ry={RIM_RY} fill={CERAMIC_SHADE} />
      <ellipse cx={DISH_X} cy={RIM_Y + 0.4} rx={DISH_RX - 1.6} ry={RIM_RY - 1.1} fill="#c9bfae" />
      {full > 0 && <ellipse cx={DISH_X} cy={wy} rx={DISH_RX - 2.4} ry={RIM_RY - 1.5} fill={water} />}
      {full > 0 && <ellipse cx={DISH_X - 6} cy={wy - 0.4} rx="6" ry="0.9" fill={PALETTE.waterLight} opacity="0.7" />}
      {/* まえがわ(水の まえを かくす) */}
      <path d={`M${left} ${RIM_Y} Q${left + 1} ${DISH_BASE_Y - 2} ${left + 13} ${DISH_BASE_Y} L${right - 13} ${DISH_BASE_Y} Q${right - 1} ${DISH_BASE_Y - 2} ${right} ${RIM_Y} A${DISH_RX} ${RIM_RY} 0 0 1 ${left} ${RIM_Y} Z`} fill={CERAMIC} />
      <path d={`M${left + 1.2} ${RIM_Y + 6} Q${left + 3} ${DISH_BASE_Y - 3} ${left + 13} ${DISH_BASE_Y - 0.2} L${right - 13} ${DISH_BASE_Y - 0.2} Q${right - 3} ${DISH_BASE_Y - 3} ${right - 1.2} ${RIM_Y + 6} Q${DISH_X} ${RIM_Y + 11} ${left + 1.2} ${RIM_Y + 6} Z`} fill={CERAMIC_SHADE} opacity="0.55" />
      <path d={`M${left} ${RIM_Y} A${DISH_RX} ${RIM_RY} 0 0 0 ${right} ${RIM_Y}`} fill="none" stroke={DISH_BLUE} strokeWidth="1.3" strokeLinecap="round" />
      <path d={`M${left + 7} ${RIM_Y + 6.2} Q${DISH_X} ${RIM_Y + 11} ${right - 7} ${RIM_Y + 6.2}`} fill="none" stroke={DISH_BLUE} strokeWidth="0.9" strokeLinecap="round" />
      <ellipse cx={left + 6} cy={RIM_Y + 6} rx="1.2" ry="3" fill="#ffffff" opacity="0.6" transform={`rotate(20 ${left + 6} ${RIM_Y + 6})`} />
    </Layer>
  )
}

/* ───── 水さし ───── */

/** 水さしの かたち(まんなかが 0,0。くちは 右上、とって は 左) */
function Jug({ x, y, tilt }: { readonly x: number; readonly y: number; readonly tilt: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(1)})`}>
      <path d="M-5.2 -2.2 Q-9.6 -1.6 -8.6 2.4 Q-8 4.6 -5.2 4.4" fill="none" stroke={DISH_BLUE} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M-3.4 -6 L3.4 -6 L4 -7.6 L6 -6.4 L4.4 -4.6 Q5.8 0 4.8 3.6 Q4.2 6.2 1.8 6.4 L-1.8 6.4 Q-4.2 6.2 -4.8 3.6 Q-5.8 0 -4.4 -4.6 Z" fill={CERAMIC} stroke={DISH_BLUE} strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M-4.9 0.4 Q0 2.2 4.9 0.4" fill="none" stroke={DISH_BLUE} strokeWidth="1" />
      <ellipse cx="-2.2" cy="-1.6" rx="0.8" ry="2.2" fill="#ffffff" opacity="0.7" />
    </g>
  )
}

/** 水さしの くち(水が 出る ところ) */
function lipOf(x: number, y: number, tilt: number): Pt {
  const a = (tilt * Math.PI) / 180
  const lx = 5
  const ly = -6.6
  return [x + lx * Math.cos(a) - ly * Math.sin(a), y + lx * Math.sin(a) + ly * Math.cos(a)]
}

/** 水さしを かかえる いち(あるく あいだ → おさらの 上 → 手で さげる) */
const CARRY_DX = 9
const CARRY_Y = 76
const POUR_AT: Pt = [54.5, 72]
const POUR_TILT = 62

/* ───── 女の子 ───── */

const HANG_ARM: Limb = { swing: 6, bend: 8 }

interface Kid {
  readonly props: PersonProps
  readonly tilt: number
  /** 水さしが 手に ついてくる 割合(0 = かかえる・そそぐ、1 = ぶらさげる) */
  readonly hang: number
}

function kidAt(t: number): Kid {
  const w = walk(t, { from: -22, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const carry: Pt = [w.x + CARRY_DX, CARRY_Y]
  const toPour = span(t, TILT_FROM - 0.2, TILT_FROM + 0.5, easeInOut)
  const back = span(t, TILT_BACK, TILT_BACK + 0.5, easeInOut)
  const jugAt = lerpPt(carry, POUR_AT, toPour)
  const tilt = POUR_TILT * span(t, TILT_FROM, POUR_FROM, easeInOut) * (1 - back)
  // 水さしを さげた あとの てまえの うで(おもみで ま下に たれる)
  const nearArm = mixLimb({ to: jugAt } as Limb, HANG_ARM, back)
  // むこうの うで: 水さしを ささえる → ひだり ぎわ に おろす → 指を 水に つける
  const hold: Limb = { to: [jugAt[0] + 1.5, jugAt[1] + 3] }
  const water = [TOUCH_X, waterLevel(t) + 0.6] as const
  const touch1 = span(t, TOUCH1 - 0.5, TOUCH1) * (1 - span(t, PULL1 - 0.4, PULL1))
  const touch2 = span(t, TOUCH2 - 0.5, TOUCH2)
  const dip = Math.max(touch1, touch2)
  const farArm = mixLimb(mixLimb(hold, HANG_ARM, back), { to: [water[0], water[1] + 0.3] } as Limb, dip)
  const lean = 18 * dip + 3 * span(t, TILT_FROM, POUR_FROM)
  // つめたい: ぶるぶる ふるえる。あったかい: くつろぐ
  const shiver = during(t, PULL1 - 0.4, SUN_UP, 0.1) * Math.sin(t * 38) * 0.35
  const looking = during(t, SUN_UP + 0.1, STEAM + 0.5, 0.2)
  const face = t < TILT_FROM ? 'smile' : t < TOUCH1 - 0.5 ? 'normal' : t < PULL1 - 0.4 ? 'normal' : t < SUN_UP ? 'worried' : t < TOUCH2 ? 'surprised' : 'joy'
  const pose = t < WALK_TO ? { ...w.pose, leftArm: { to: carry }, rightArm: { to: [carry[0] + 1.5, carry[1] + 3] } as Limb, torso: 4 } : { leftArm: nearArm, rightArm: farArm, torso: lean, head: -8 * looking + (t < TOUCH1 ? 6 : 0) }
  return {
    props: {
      ...w,
      x: w.x + shiver,
      y: GROUND,
      look: LOOKS.girl,
      face,
      gazeY: t < SUN_UP ? 1 : looking > 0.3 ? -0.5 : 1,
      hairSway: wave(t, 0.4) * (w.moving ? 6 : 1.2),
      pose,
    } as PersonProps,
    tilt,
    hang: back,
  }
}

/* ───── 空 ───── */

/** 雲: はじめ お日さまの 前に ある。やがて ゆっくり みぎへ ながれていく */
function SkyCloud({ t }: SceneProps) {
  const arrive = span(t, 0, 0.9, easeOut)
  const leave = span(t, CLOUD_GO, CLOUD_GO + 3.2, easeInOut)
  const x = lerp(10, 62, arrive) + leave * 90
  return (
    <>
      <Cloud x={x} y={29} size={2.3} opacity={0.95} color="#b8c2cf" />
      <Cloud x={x - 14} y={34} size={1.5} opacity={0.9} color="#c7d0db" />
    </>
  )
}

/** お日さまの ひかり: おさらへ ななめに さす ひかりの たば */
function Beam({ t }: SceneProps) {
  const k = span(t, SUN_UP + 0.2, SUN_UP + 1.0, easeOut)
  if (k <= 0) return null
  return (
    <g opacity={k * (0.32 + wave(t, 1.3) * 0.05)}>
      <path d={`M54 38 L72 38 L${DISH_X + 21} ${RIM_Y - 1} L${DISH_X - 12} ${RIM_Y - 1} Z`} fill="#fff2a8" />
      <path d={`M60 38 L66 38 L${DISH_X + 6} ${RIM_Y - 1} L${DISH_X - 4} ${RIM_Y - 1} Z`} fill="#fff7c8" />
    </g>
  )
}

/** ゆげ: 水面から ゆらゆら のぼる */
function Steam({ t }: SceneProps) {
  const amount = span(t, STEAM, STEAM + 0.9)
  if (amount <= 0) return null
  const wy = WATER_FULL
  return (
    <>
      {[-12, 0, 11].map((dx, i) => {
        const p = (((t * 0.42 + i * 0.37) % 1) + 1) % 1
        const x = DISH_X + dx + Math.sin(p * 9 + i * 2) * 1.6
        const y = wy - 1 - p * 22
        return (
          <path
            key={dx}
            d={`M${x.toFixed(2)} ${y.toFixed(2)} q2.4 -2.4 0 -4.8 q-2.4 -2.4 0 -4.8`}
            fill="none"
            stroke="#ffffff"
            strokeWidth={1.4 + p * 0.6}
            strokeLinecap="round"
            opacity={Math.sin(p * Math.PI) * 0.85 * amount}
          />
        )
      })}
    </>
  )
}

/** 水さしから おちる 水 と、水面の わっか */
function Stream({ t, tilt, lip }: { readonly t: number; readonly tilt: number; readonly lip: Pt }) {
  const on = during(t, POUR_FROM, POUR_TO, 0.12)
  if (on <= 0 || tilt < 30) return null
  const endY = waterLevel(t) + 0.3
  const grow = span(t, POUR_FROM, POUR_FROM + 0.2)
  const y = lerp(lip[1], endY, grow)
  const ring = ((t - POUR_FROM) * 1.8) % 1
  return (
    <g opacity={on}>
      <path d={`M${lip[0].toFixed(2)} ${lip[1].toFixed(2)} Q${(lip[0] + 3.2).toFixed(2)} ${(lip[1] + 1).toFixed(2)} ${(lip[0] + 3.6).toFixed(2)} ${y.toFixed(2)}`} fill="none" stroke={PALETTE.water} strokeWidth="1.7" strokeLinecap="round" />
      <path d={`M${(lip[0] + 0.4).toFixed(2)} ${(lip[1] + 0.5).toFixed(2)} Q${(lip[0] + 3).toFixed(2)} ${(lip[1] + 1.4).toFixed(2)} ${(lip[0] + 3.2).toFixed(2)} ${(y - 0.5).toFixed(2)}`} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.5" strokeLinecap="round" opacity="0.8" />
      {grow >= 1 && <ellipse cx={lip[0] + 3.6} cy={endY} rx={1.5 + ring * 4} ry={0.5 + ring * 1.1} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.6" opacity={1 - ring} />}
    </g>
  )
}

/** 指を つけた ところの わっか */
function Ripples({ t }: SceneProps) {
  const a = during(t, TOUCH1 - 0.1, PULL1 - 0.2, 0.1)
  const b = span(t, TOUCH2, TOUCH2 + 0.3) * (1 - span(t, INK - 0.4, INK))
  const show = Math.max(a, b)
  if (show <= 0) return null
  const wy = waterLevel(t) + 0.6
  const ring = ((t * 1.3) % 1)
  return <ellipse cx={TOUCH_X} cy={wy} rx={1.4 + ring * 3.4} ry={0.4 + ring * 0.9} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.55" opacity={(1 - ring) * show} />
}

/** ぶるぶる の しるし(つめたい とき) */
function Shiver({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, PULL1 - 0.35, SUN_UP - 0.1, 0.15)
  if (show <= 0) return null
  const j = Math.sin(t * 30) * 0.5
  return (
    <g opacity={show} fill="none" stroke="#6aa8e0" strokeWidth="0.7" strokeLinecap="round">
      <path d={`M${x - 7 + j} ${y - 4} l1.6 1.4 l-1.6 1.4 l1.6 1.4`} />
      <path d={`M${x + 7 - j} ${y - 4} l-1.6 1.4 l1.6 1.4 l-1.6 1.4`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig(kid.props)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  // 水さしは てまえの 手に ついてくる(さげた あとは 手の 少し下)
  const jugX = hand[0]
  const jugY = hand[1] + 5.5 * kid.hang
  const lip = lipOf(jugX, jugY, kid.tilt)
  const cloudy = 1 - span(t, CLOUD_GO, CLOUD_GO + 1.5)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[]} ground={106} tufts={[6, 100]} overcast={0.55 * cloudy} />
        <Sun t={t} x={63} y={29} r={9.5} from={SUN_UP} />
        <SkyCloud t={t} />
        <Beam t={t} />
        <Dish t={t} />
        <Stream t={t} tilt={kid.tilt} lip={lip} />
        <Ripples t={t} />
        <Steam t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.05, WALK_FROM + 0.1)}>
          <Person {...kid.props} held={<Jug x={jugX} y={jugY} tilt={kid.tilt} />} />
          <Shiver t={t} x={head[0]} y={head[1]} />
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
    { at: 0, label: 'くもり空。おさらの 台が できる', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が 水さしを もって くる' },
    { at: POUR_FROM, label: 'おさらに 水を そそぐ', sound: 'pop' },
    { at: TOUCH1, label: '指を つけると「つめたい!」' },
    { at: SUN_UP, label: '雲が ながれて、お日さまが さす', sound: 'pop' },
    { at: TOUCH2, label: 'もういちど 指を つけると「あったかい!」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '温 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
