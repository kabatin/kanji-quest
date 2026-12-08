/*
 * 芸(うえる): おばあちゃんが しゃがんで、花の なえを うえる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 花の つるを のぼらせる 棚(たな)の よこぼう
 *   2・3画目   … 棚を こえて のびた 2本の つる(さきに 花が さく)
 *   4・5画目   … 棚の 下の 草の 上に のびた つるの はっぱ(こい 緑の よこ線)
 *   6・7画目   … しゃがんで 土を かける おばあちゃんの せなか と あし
 *   (4〜7画目は「だいたい 同じ 場所」。人の 形は ゆがめず、字の 下がわ に そろえる)
 *
 * ながれ
 *   花の 棚が たつ → おばあちゃんが なえの かごを もって あるいてくる
 *   → しゃがんで 右の なえ、むきを かえて 左の なえを うえる
 *   → 立って じょうろで 水を やる(左 → 右)→ つるが のびて 棚を こえ、花が さく
 *   → おばあちゃんは 大よろこび → ほね が ひかって、絵が うすくなり、字「芸」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, holdPose, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '芸'

/** くぎり の時間(秒) */
const WALK = 0.6
const SQUAT = 2.0
const TURN_L = 3.3
const STAND = 4.45
const TURN_R = 5.65
const INK = 8.2
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** おばあちゃん の 立つ x(こし) と 背 */
const GRAN_X = 55
const GRAN_H = 54
/** なえを うえる 場所(右・左)。つるは ここから のびる */
const SPOT_R = 69
const SPOT_L = 41.5
/** 棚: 左右の はしら の x と、よこぼう の y */
const POST_L = 21
const POST_R = 89
const BEAM_Y = 26

const SOIL = '#a67550'
const SOIL_DARK = '#8a5d3d'
const CAN = '#6ea8d9'
const CAN_DARK = '#4f86b8'
const BLOOM_R = '#f07f9e'
const BLOOM_L = '#ffb347'

type Pt = readonly [number, number]
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** 棚(はしら 2本 と よこぼう)。下から 組み上がる */
function Trellis({ t }: SceneProps) {
  const up = span(t, 0, 0.55, easeOut)
  const beam = span(t, 0.35, 0.8, easeOut)
  return (
    <g>
      <Layer scaleY={up} origin={[55, GROUND]}>
        {[POST_L, POST_R].map((x) => (
          <rect key={x} x={x - 1.3} y={BEAM_Y - 1} width="2.6" height={GROUND - BEAM_Y + 1.5} rx="1.1" fill={PALETTE.bark} />
        ))}
      </Layer>
      <Layer scaleX={beam} origin={[55, BEAM_Y]}>
        <rect x={POST_L - 3} y={BEAM_Y - 1.4} width={POST_R - POST_L + 6} height="2.8" rx="1.3" fill={PALETTE.bark} />
        <rect x={POST_L - 3} y={BEAM_Y - 1.4} width={POST_R - POST_L + 6} height="1" rx="0.5" fill="#a5764b" />
      </Layer>
    </g>
  )
}

/** うめた なえ(土の もりあがり と 小さな 芽)。つるが のびはじめると つるに かわる */
function Sprout({ x, show }: { readonly x: number; readonly show: number }) {
  if (show <= 0) return null
  const g = Math.max(0, backOut(show))
  return (
    <Layer scale={g} origin={[x, GROUND - 1]}>
      <ellipse cx={x} cy={GROUND - 0.4} rx="4.6" ry="1.9" fill={SOIL} />
      <ellipse cx={x} cy={GROUND - 0.4} rx="3" ry="1.1" fill={SOIL_DARK} opacity="0.5" />
      <path d={`M${x} ${GROUND - 1} Q${x - 0.4} ${GROUND - 4} ${x} ${GROUND - 6}`} fill="none" stroke={PALETTE.leafDark} strokeWidth="1" strokeLinecap="round" />
      <path d={`M${x} ${GROUND - 4} q-3.2 -2.2 -4.4 0.2 q2.6 1.6 4.4 -0.2 Z`} fill={PALETTE.leaf} />
      <path d={`M${x} ${GROUND - 5} q3.2 -2.2 4.4 0.2 q-2.6 1.6 -4.4 -0.2 Z`} fill={PALETTE.leafLight} />
    </Layer>
  )
}

/** のびる つる。根もと から 棚の よこぼう を こえて、さきに 花。pathLength で 少しずつ 描く */
function Vine({ x, grow, bloom, side }: { readonly x: number; readonly grow: number; readonly bloom: number; readonly side: 'l' | 'r' }) {
  if (grow <= 0) return null
  const dir = side === 'l' ? 1 : -1
  const top: Pt = side === 'l' ? [43, 13.5] : [67.5, 13]
  const d = `M${x} ${GROUND - 1} C${x - 3.5 * dir} 80 ${x + 3 * dir} 64 ${x + 0.3 * dir} 50 C${x - 1.5 * dir} 40 ${x + 1.5 * dir} 30 ${top[0]} ${top[1]}`
  const color = side === 'l' ? BLOOM_L : BLOOM_R
  const leaves: readonly (readonly [number, number, number])[] = [
    [0.25, -1, 78],
    [0.4, 1, 66],
    [0.55, -1, 54],
    [0.7, 1, 42],
    [0.85, -1, 31],
  ]
  return (
    <g>
      <path d={d} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - grow} fill="none" stroke={PALETTE.leafDark} strokeWidth="1.7" strokeLinecap="round" />
      {leaves.map(([at, flip, y]) => {
        const k = Math.max(0, Math.min(1, (grow - at) / 0.12))
        if (k <= 0) return null
        const lx = x + (flip * dir > 0 ? 1 : -1) * 0.6 + (y < 60 ? 0 : 0)
        const s = flip * dir
        return (
          <Layer key={y} scale={backOut(k)} origin={[lx, y]}>
            <path d={`M${lx} ${y} q${s * 5.4} -3.4 ${s * 7.2} 0.2 q${-s * 4} 3.2 ${-s * 7.2} -0.2 Z`} fill={y % 2 === 0 ? PALETTE.leaf : PALETTE.leafLight} />
          </Layer>
        )
      })}
      {bloom > 0 && (
        <Layer scale={Math.max(0, backOut(bloom))} origin={top}>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={top[0] + Math.cos((i / 5) * Math.PI * 2 - 1.2) * 3.4} cy={top[1] + Math.sin((i / 5) * Math.PI * 2 - 1.2) * 3.4} r="2.6" fill={color} />
          ))}
          <circle cx={top[0]} cy={top[1]} r="2" fill={PALETTE.sun} />
        </Layer>
      )}
    </g>
  )
}

/** 手に もった なえ(たねから 出た ばかりの 小さな 芽) */
function Seedling({ at, show }: { readonly at: Pt; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <path d={`M${at[0]} ${at[1]} q-0.3 -2.4 0 -4.4`} fill="none" stroke={PALETTE.leafDark} strokeWidth="0.9" strokeLinecap="round" />
      <path d={`M${at[0]} ${at[1] - 2.8} q-2.6 -1.6 -3.4 0.2 q2 1.2 3.4 -0.2 Z`} fill={PALETTE.leaf} />
      <path d={`M${at[0]} ${at[1] - 3.6} q2.6 -1.6 3.4 0.2 q-2 1.2 -3.4 -0.2 Z`} fill={PALETTE.leafLight} />
      <ellipse cx={at[0]} cy={at[1] + 0.6} rx="1.8" ry="1.2" fill={SOIL} />
    </g>
  )
}

/** じょうろ。かたむけると 水が 出る(手の 場所 と むき を わたす) */
function WateringCan({ at, dir, tilt }: { readonly at: Pt; readonly dir: 1 | -1; readonly tilt: number }) {
  return (
    <Layer x={at[0]} y={at[1]} rotate={dir * tilt * 28} origin={[0, 0]}>
      <g transform={dir === -1 ? 'scale(-1 1)' : undefined}>
        <path d="M-3 -2 Q-1 -6 2 -2" fill="none" stroke={CAN_DARK} strokeWidth="0.9" strokeLinecap="round" />
        <path d="M-3.4 -2 H3.4 L3 4.2 Q0 5 -3 4.2 Z" fill={CAN} />
        <path d="M3.2 1.4 L8.4 -1.6" stroke={CAN_DARK} strokeWidth="1.2" strokeLinecap="round" />
        <path d="M7.4 -2.6 L9.6 -0.8 L8.4 -0.2 Z" fill={CAN_DARK} />
      </g>
    </Layer>
  )
}

/** じょうろ の 水(口 から 地面へ ぱらぱら ふる) */
function WaterDrops({ t, from, to, show }: { readonly t: number; readonly from: Pt; readonly to: Pt; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#7cc4f2">
      {[0, 0.2, 0.4, 0.6, 0.8].map((offset, i) => {
        const p = (t * 1.9 + offset) % 1
        const x = from[0] + (to[0] - from[0]) * (0.55 * p) + (i - 2) * 0.5
        const y = from[1] + (to[1] - from[1]) * p * p
        return <ellipse key={offset} cx={x} cy={y} rx="0.6" ry="0.95" />
      })}
    </g>
  )
}

/** 手の とどく 場所: かご → もちあげ → 土 → かるく もどる(k は 0〜1) */
function plantingHand(k: number, basket: Pt, goal: Pt): Pt {
  const lift: Pt = [(basket[0] + goal[0]) / 2, GROUND - 13]
  if (k < 0.25) return lerpPt(basket, lift, easeInOut(k / 0.25))
  if (k < 0.6) return lerpPt(lift, goal, easeInOut((k - 0.25) / 0.35))
  return lerpPt(goal, lift, easeInOut((k - 0.6) / 0.4))
}

const BASKET_AT: Pt = [GRAN_X + 7, GROUND - 3]
const PLANT_R: readonly [number, number] = [2.3, 3.1]
const PLANT_L: readonly [number, number] = [3.65, 4.35]
/** じょうろ: 左 → 右 */
const WATER_L: readonly [number, number] = [4.9, 5.55]
const WATER_R: readonly [number, number] = [5.95, 6.6]
const CHEER = 7.35

/** 0→1→0 の 山(はいる 0.1秒 と でる 0.15秒 で なめらかに) */
const window01 = (t: number, [from, to]: readonly [number, number]): number => span(t, from - 0.12, from) * (1 - span(t, to, to + 0.15))

/** おばあちゃん の 場所・向き・かっこう と、いま 手を 出している がわ */
function granAt(t: number) {
  const walking = walk(t, { from: GRAN_X - 78, to: GRAN_X, start: WALK, end: SQUAT - 0.1, build: 'elder', height: GRAN_H, armSwing: 14 })
  const turn = t < 5.4 ? turnAround(t, TURN_L, 'right', 'left') : t < CHEER ? turnAround(t, TURN_R, 'left', 'right') : turnAround(t, CHEER, 'right', 'front')
  const dir: 1 | -1 = turn.facing === 'left' ? -1 : 1
  const side = dir === 1 ? 'leftArm' : 'rightArm'
  const nearName = dir === 1 ? 'left' : 'right'
  const squat = posture('squat', dir === 1 ? 'right' : 'left')
  const stand: PersonPose = { leftArm: { swing: 3, bend: 8 }, rightArm: { swing: 3, bend: 8 }, torso: 0, head: 0 }
  const crouch = span(t, SQUAT, SQUAT + 0.4, easeInOut) * (1 - span(t, STAND, STAND + 0.4, easeInOut))
  let pose: PersonPose = t < SQUAT ? { ...walking.pose, torso: 3, head: 4 } : mixPose(stand, squat, crouch)

  // うえる: 近い がわの 手が かご から 土へ。上体も 少し まえへ
  const kR = span(t, PLANT_R[0], PLANT_R[1])
  const kL = span(t, PLANT_L[0], PLANT_L[1])
  const wR = window01(t, PLANT_R)
  const wL = window01(t, PLANT_L)
  const planting = Math.max(wR, wL)
  const handGoal: Pt = wR > 0 ? plantingHand(kR, BASKET_AT, [SPOT_R - 1, GROUND - 2]) : plantingHand(kL, BASKET_AT, [SPOT_L + 1, GROUND - 2])
  // みずやり: 手を のばして、じょうろを かたむける
  const watering = Math.max(window01(t, WATER_L), window01(t, WATER_R))
  const waterGoal: Pt = [GRAN_X + dir * 17, GROUND - 31]
  const tiltOf = (w: readonly [number, number]) => span(t, w[0], w[0] + 0.2) * (1 - span(t, w[1] - 0.1, w[1] + 0.05))
  const caneTilt = Math.max(tiltOf(WATER_L), tiltOf(WATER_R))

  const rest = pose[side] ?? stand[side] ?? { swing: 3, bend: 8 }
  if (planting > 0) pose = { ...pose, [side]: mixLimb(rest, { to: handGoal }, planting), torso: (pose.torso ?? 0) + 6 * planting }
  if (watering > 0) pose = { ...pose, [side]: mixLimb(rest, { to: waterGoal }, watering) }
  if (t >= CHEER) pose = mixPose(pose, posture('banzai', 'front'), span(t, CHEER, CHEER + 0.4, easeInOut))

  const face = t >= CHEER ? 'joy' : t >= STAND ? 'smile' : t >= SQUAT ? 'normal' : 'worried'
  const placement = { ...walking, ...turn, y: GROUND, pose }
  const held = t < SQUAT ? holdPose(placement, 'chest', 12) : undefined
  return { placement: held ? { ...placement, pose: { ...placement.pose, ...held.pose } } : placement, held, face, nearName, dir, caneTilt, kR, kL } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const g = granAt(t)
  const rig = personRig(g.placement)
  const hand = rig.world.arms[g.nearName].end
  const growL = span(t, 5.2, 6.7, easeOut)
  const growR = span(t, 6.15, 7.5, easeOut)
  const canAlpha = span(t, 4.8, 4.95) * (1 - span(t, 6.7, 6.9))
  const waterL = during(t, WATER_L[0] + 0.15, WATER_L[1] - 0.05, 0.1)
  const waterR = during(t, WATER_R[0] + 0.15, WATER_R[1] - 0.05, 0.1)
  // 手に もった なえ(かごから とって、土に うめる まで)
  const carrying = (k: number) => (k > 0.08 && k < 0.6 ? 1 : 0)
  const heldSeedling = Math.max(carrying(g.kR) * (g.kR < 1 ? 1 : 0), carrying(g.kL))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const perch = span(t, 6.9, 7.7, easeOut)
  const heldBasket = g.held ? <Basket x={g.held.at[0]} y={g.held.at[1]} width={12} items={[PALETTE.leaf, PALETTE.leafLight]} /> : undefined
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Trellis t={t} />
        <Sprout x={SPOT_R} show={growR > 0.12 ? 0 : (g.kR >= 0.6 ? 1 : 0) * span(t, 3.0, 3.2)} />
        <Sprout x={SPOT_L} show={growL > 0.12 ? 0 : (g.kL >= 0.6 ? 1 : 0) * span(t, 4.35, 4.55)} />
        <Vine x={SPOT_L} grow={growL} bloom={span(t, 6.9, 7.5)} side="l" />
        <Vine x={SPOT_R} grow={growR} bloom={span(t, 7.3, 7.9)} side="r" />
        {t >= SQUAT && <Basket x={BASKET_AT[0] + 1} y={GROUND - 2} width={12} items={[PALETTE.leaf, PALETTE.leafLight]} />}
        <Person {...g.placement} look={LOOKS.grandma} face={g.face} held={heldBasket} />
        <Seedling at={hand} show={heldSeedling} />
        <g opacity={canAlpha}>
          <WateringCan at={hand} dir={g.dir} tilt={g.caneTilt} />
        </g>
        <WaterDrops t={t} from={[hand[0] + g.dir * 9, hand[1] + 1]} to={[SPOT_L, GROUND - 4]} show={waterL} />
        <WaterDrops t={t} from={[hand[0] + g.dir * 9, hand[1] + 1]} to={[SPOT_R, GROUND - 4]} show={waterR} />
        <Bird x={118 - perch * 40} y={8 + perch * 14 - Math.sin(perch * Math.PI) * 8} t={t} flying={perch < 1} facing="left" />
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
    { at: 0, label: '花の 棚が たつ', sound: 'pop' },
    { at: WALK, label: 'おばあちゃんが なえを もって あるいてくる' },
    { at: SQUAT, label: 'しゃがんで なえを うえる', sound: 'pop' },
    { at: STAND, label: '立って じょうろで 水を やる' },
    { at: 6.2, label: 'つるが のびて 花が さく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '芸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
