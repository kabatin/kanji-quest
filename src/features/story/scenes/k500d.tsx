/*
 * 倍(ばい): ふうせんを ぷうっと ふくらませて、大きさが 2ばいに なる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … うしろに のばした 手が もつ 小さな ふうせんの ひも(手から ななめ上へ)
 *   2画目(丨)   … 人(ひと)の どう と あし
 *   3〜7画目    … 人の まえで ふくらむ 大きな ふうせん(立 の ぶぶん。だいたい この あたり)
 *   8〜10画目   … 大きな ふうせんの 下(口 の ぶぶん)
 *   (ふうせんは 字の 形に あわせて ゆがめず、まるい ふうせん の まま。ほね の ひかり で 字に かさなる)
 *
 * ながれ
 *   小さな ふうせんを ひもで もった 人が あるいてくる
 *   → もう1つ ふうせんを 口に あてて、ぷうっ ぷうっ と 3回 ふく(大きさが 小さい ふうせんの 2ばい に)
 *   → ならべて みて にっこり(大きい ほうが 2ばい)
 *   → ほね が ひかって、絵が うすくなり、字「倍」が のこる
 *
 * 人は Person、あるきは walk。ふうせんは ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, mixLimb, Person, personRig, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '倍'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 2.1
const TAKE = 2.4
const PUFFS: readonly number[] = [2.9, 3.6, 4.3]
const PUFF_LEN = 0.5
const BLOWN = 5.0
const INK = 6.6
const DONE = 10
const DURATION = 10.8

const GROUND = 96
const STAND_X = 27.5
const HEIGHT = 58
/** うしろの 手が ひもを もつ 場所(人の こし の x から の ずれ、y) */
const HAND_BACK_DX = -13.5
const HAND_BACK_Y = 56
/** 小さな ふうせん の 半径 と、大きな ふうせん の 半径(はば が 2ばい) */
const SMALL_R = 7
const BIG_R = 14
const RED = '#ef5b5b'
const RED_LIGHT = '#ff9a9a'
const BLUE = '#5aa8ee'
const BLUE_LIGHT = '#a8d4ff'
const STRING = '#8a7a6a'

type Pt = readonly [number, number]

/** 人の かっこう。あるいて くる あいだ も、ひもを もつ 手 は うしろ のまま */
function personAt(t: number): PersonProps {
  const walking = walk(t, { from: STAND_X - 50, to: STAND_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: HEIGHT, armSwing: 14 })
  const x = walking.x
  const backHand: Limb = { to: [x + HAND_BACK_DX, HAND_BACK_Y] }
  const rest: Limb = { swing: 4, bend: 8 }
  const base = walking.pose
  const nearArm = base.leftArm ?? rest
  // ふうせんを とりだして 口へ。手は 口の まえ(ふうせんの くち を つまむ)
  const probe = personRig({ ...walking, y: GROUND })
  const [hx, hy] = probe.world.head
  const r = probe.body.headR * probe.scale
  const mouth: Pt = [hx + r * 0.95, hy + r * 0.4]
  const toMouth: Limb = { to: [mouth[0] + 2, mouth[1] + 4] }
  const k = span(t, TAKE, TAKE + 0.45, easeInOut) * (1 - span(t, BLOWN + 0.5, BLOWN + 1.0, easeInOut))
  const puffing = PUFFS.some((p) => t >= p && t < p + PUFF_LEN)
  const breath = Math.sin(span(t, PUFFS[0], BLOWN) * Math.PI * 6) * 0.5
  const face = t < TAKE ? 'smile' : puffing ? 'strain' : t >= BLOWN ? 'joy' : 'normal'
  return {
    ...walking,
    y: GROUND,
    face,
    pose: {
      ...base,
      rightArm: backHand,
      leftArm: mixLimb(nearArm, toMouth, k),
      torso: (base.torso ?? 0) + (puffing ? 3 : 0) + k * 2,
      head: (base.head ?? 0) + k * (-6 + breath * 2) + (t >= BLOWN ? -3 : 0),
    },
  }
}

/** ふうせん。さいごの 先(むすびめ)が 下を むく。angle で むきを かえる(0 = 下) */
function Balloon({ x, y, r, color, light, angle = 0, wobble = 0 }: { readonly x: number; readonly y: number; readonly r: number; readonly color: string; readonly light: string; readonly angle?: number; readonly wobble?: number }) {
  if (r <= 0.3) return null
  const ry = r * 1.1
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${1 + wobble} ${1 - wobble * 0.6})`}>
      <path d={`M0 ${ry} L${-r * 0.2} ${ry + r * 0.28} L${r * 0.2} ${ry + r * 0.28} Z`} fill={color} />
      <ellipse cx="0" cy="0" rx={r} ry={ry} fill={color} />
      <ellipse cx={-r * 0.38} cy={-ry * 0.4} rx={r * 0.2} ry={r * 0.34} fill={light} opacity="0.85" transform={`rotate(25 ${-r * 0.38} ${-ry * 0.4})`} />
    </g>
  )
}

/** 小さな ふうせん: 手から ひもで、ふわふわ ういている */
function SmallBalloon({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  const sway = wave(t, 2.2) * 1.6
  const top: Pt = [hand[0] + 8 + sway, hand[1] - 38 - Math.abs(wave(t, 1.7)) * 1.2]
  const knot: Pt = [top[0], top[1] + SMALL_R * 1.1 + SMALL_R * 0.28]
  const grow = span(t, 0.1, 0.5, backOut)
  return (
    <>
      <path d={`M${hand[0].toFixed(2)} ${hand[1].toFixed(2)} Q${(hand[0] + 2 + sway * 0.4).toFixed(2)} ${((hand[1] + knot[1]) / 2).toFixed(2)} ${knot[0].toFixed(2)} ${knot[1].toFixed(2)}`} fill="none" stroke={STRING} strokeWidth="0.7" strokeLinecap="round" />
      <Balloon x={top[0]} y={top[1]} r={SMALL_R * Math.max(0, grow)} color={BLUE} light={BLUE_LIGHT} angle={sway * 1.5} />
    </>
  )
}

/** ふくらむ ふうせん の 大きさ(3回の ぷうっ で 小 → 大。ふくらんで ちょっと もどる) */
function blownRadius(t: number): number {
  const start = 1.6
  const steps = PUFFS.reduce((sum, p) => sum + span(t, p, p + PUFF_LEN, easeOut), 0) / PUFFS.length
  const settle = Math.sin(span(t, BLOWN - 0.05, BLOWN + 0.35) * Math.PI) * 0.7
  return t < TAKE ? 0 : start + (BIG_R - start) * steps + settle * span(t, BLOWN - 0.05, BLOWN + 0.4)
}

/** 口から ふくらむ 大きな ふうせん。くち(むすぶ ほう)が 口に つく */
function BlownBalloon({ t, mouth }: { readonly t: number; readonly mouth: Pt }) {
  const r = blownRadius(t) * span(t, TAKE, TAKE + 0.3, backOut)
  if (r <= 0.3) return null
  // くち から ふうせんの まんなか へ、少し 上むき(右上)に ふくらむ
  const dir = (-12 * Math.PI) / 180
  const reach = r * 1.1 + r * 0.28
  const c: Pt = [mouth[0] + Math.cos(dir) * reach, mouth[1] + Math.sin(dir) * reach]
  const pulse = PUFFS.reduce((m, p) => Math.max(m, Math.sin(span(t, p, p + PUFF_LEN) * Math.PI) * 0.05), 0)
  const bob = t >= BLOWN ? wave(t, 1.8) * 0.8 : 0
  return <Balloon x={c[0]} y={c[1] + bob} r={r} color={RED} light={RED_LIGHT} angle={90 + 12} wobble={pulse} />
}

/** ぷうっ と ふくとき、口から 空気の すじ が 3本 ひろがる */
function Air({ t, mouth }: { readonly t: number; readonly mouth: Pt }) {
  const show = PUFFS.reduce((m, p) => Math.max(m, during(t, p, p + PUFF_LEN, 0.12)), 0)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.8} stroke="#9fd4f5" strokeWidth="0.8" strokeLinecap="round">
      {[-28, 0, 28].map((a) => {
        const rad = (a * Math.PI) / 180
        return <path key={a} d={`M${mouth[0] + 1 + Math.cos(rad) * 2} ${mouth[1] + 4 + Math.sin(rad) * 3} l${Math.cos(rad) * 3.2} ${Math.sin(rad) * 3.2}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const person = personAt(t)
  const rig = personRig(person)
  const [hx, hy] = rig.world.head
  const headR = rig.body.headR * rig.scale
  const mouth: Pt = [hx + headR * 0.95, hy + headR * 0.4]
  const hand = rig.world.arms.right.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[94, 14]} />
        <Bird x={70 - wave(t, 3) * 2} y={12 + wave(t, 2.6) * 1.5} t={t} flying={false} facing="left" size={0.8} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.2)}>
          <Person {...person} />
          <SmallBalloon t={t} hand={hand} />
          <Sweat t={t} x={hx - 8} y={hy - 4} show={during(t, PUFFS[2] + 0.3, BLOWN, 0.2)} />
          <Hearts t={t} x={hx + 6} y={hy - 12} show={during(t, BLOWN + 0.3, INK - 0.1, 0.3)} />
        </Layer>
        <BlownBalloon t={t} mouth={mouth} />
        <Air t={t} mouth={mouth} />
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
    { at: 0, label: 'ふうせんを もった 人が あるいてくる', sound: 'pop' },
    { at: TAKE, label: 'もう1つ ふうせんを 口に あてる' },
    { at: PUFFS[0], label: 'ぷうっ! ぷうっ! ふくらませる', sound: 'pop' },
    { at: BLOWN, label: '小さい ふうせんの 2ばいに なった!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '倍 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
