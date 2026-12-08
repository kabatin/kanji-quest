/*
 * 積(つむ): のうかの ひとが、かりとった いねの たばを、どんどん かさねて、たかく つむ。
 *
 * ほね(画と絵の対応)
 *   禾(1〜5画目)    … ひだり。穂(ほ)が たれた いね と、かりとって たてた いねの たば
 *                      (たばを とりに くる ばしょ。字の 禾 は「いね」の しるし)
 *   責(6〜16画目)   … みぎ。いねの たばを つみあげた やま
 *     15・16画目    … やまを のせる 木の だい の 2本の あし(ほんとうに この形で ひらく)
 *     12・13・14画目 … かさねた たばの 3だん
 *     6〜9画目      … いちばん うえの、とがった ぼうし(たばを ほうりあげて のせる)
 *
 * ながれ
 *   いねの たばが 4つ ならぶ → のうかの ひとは「こんなに」と こまった かお
 *   → たばを かかえて はこぶ → 1だん め・2だん め・3だん め と おしこむ(くるしそう → にっこり)
 *   → 4つめは うえに のせたい ので、ぐっと うえへ ほうりあげる → ぼうしの ように のって やまが たかくなる
 *   → 「やった!」と てを あげる → ほね が ひかり、絵が うすくなって 字「積」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixLimb, PALETTE, Person, Sweat, turnAround, walk, type Limb, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '積'

/** くぎり の時間(秒) */
const START = 0.7
/** 1回 たばを はこぶ 時間。むきを かえる → とりに行く → むきを かえる → もどる → つむ */
const TRIP = 1.8
const TRIPS = 4
const INK = 8.9
const DONE = 11.4
const DURATION = 12

const GROUND = 96
const HEIGHT = 58
/** のうかの ひとが たばを つむ とき に 立つ ばしょ(やまの すぐ てまえ) */
const HOME = 51
/** たばを とりに行く とき に 立つ ばしょ */
const PILE = 39
/** ひだり の たば の ばしょ(とる じゅん = みぎ から) */
const SHEAF_X = [11, 17.5, 24, 30.5] as const
const SHEAF_H = 16
/** やまの 3だん の たかさ(した から)と、はば */
const ROW_Y = [79, 68, 58] as const
const ROW_LEFT = 59
const ROW_RIGHT = 87
const ROW_THICK = 9.4
/** 4つめを ほうりあげて のせる、ぼうしの てっぺん */
const PEAK: readonly [number, number] = [71, 22]

const STRAW = '#e8c860'
const STRAW_DARK = '#c9a23a'
const GOLD = '#f0c94a'
const TIE = '#a0643c'

const tripStart = (k: number): number => START + k * TRIP

/** たばを もちあげる 1つの たば。(cx, cy) は まんなか。rotate 0 で たて(穂が うえ)、90 で みぎむきに よこたえる */
function Sheaf({ cx, cy, h = SHEAF_H, rotate = 0 }: { readonly cx: number; readonly cy: number; readonly h?: number; readonly rotate?: number }) {
  const b = h / 2
  const top = -h / 2
  const neck = b - 0.45 * h
  const tie = b - 0.4 * h
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotate})`}>
      <path d={`M-2.2 ${b} L2.2 ${b} L2.9 ${neck} L-2.9 ${neck} Z`} fill={STRAW} />
      <path d={`M-2.9 ${neck} Q-6.4 ${neck - 0.3 * h} -4.6 ${top} Q0 ${top - 0.12 * h} 4.6 ${top} Q6.4 ${neck - 0.3 * h} 2.9 ${neck} Z`} fill={GOLD} />
      <path d={`M-1.8 ${top + 0.08 * h} v${0.2 * h} M1.8 ${top + 0.08 * h} v${0.2 * h} M0 ${top + 0.02 * h} v${0.26 * h}`} stroke={STRAW_DARK} strokeWidth="0.7" strokeLinecap="round" fill="none" />
      <path d={`M-3.4 ${tie} Q0 ${tie + 0.9} 3.4 ${tie}`} stroke={TIE} strokeWidth="1.3" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** ひだり の はたけ。穂が おもく たれた いね(まだ かりとって いない ぶん) */
function RicePlants({ t }: SceneProps) {
  return (
    <>
      {[2.5, 6, 9.5].map((x, i) => {
        const sway = wave(t, 3.2, i * 1.3) * 0.8
        const hgt = 31 + (i % 2) * 3
        const topY = GROUND - hgt
        return (
          <g key={x}>
            <path d={`M${x} ${GROUND + 1} Q${x + 0.8} ${GROUND - hgt * 0.6} ${x + sway} ${topY}`} fill="none" stroke="#b7a847" strokeWidth="1.1" strokeLinecap="round" />
            <path d={`M${x + 0.2} ${GROUND - 9} Q${x - 5} ${GROUND - 14} ${x - 7} ${GROUND - 11}`} fill="none" stroke="#7fbf64" strokeWidth="0.9" strokeLinecap="round" />
            <path d={`M${x + sway} ${topY} Q${x + sway + 4} ${topY - 2} ${x + sway + 5.5} ${topY + 6}`} fill="none" stroke={GOLD} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )
      })}
    </>
  )
}

/** ひだり に ならべた たば。のうかの ひとが とる たびに 1つずつ へる */
function SheafPile({ t }: SceneProps) {
  return (
    <>
      {SHEAF_X.map((x, i) => {
        // みぎ の たば から とる(i = 3 が 1回め)
        const taken = TRIPS - 1 - i
        if (t >= tripStart(taken) + 0.75) return null
        const reach = span(t, tripStart(taken) + 0.55, tripStart(taken) + 0.75)
        return <Sheaf key={x} cx={x} cy={GROUND - SHEAF_H / 2 - 0.5 - reach * 0.5} rotate={((i % 2) * 2 - 1) * 4} />
      })}
    </>
  )
}

/** やまを のせる 木の だい。15・16画目 の あし が ひらく */
function Stand({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  return (
    <Layer scaleY={grow} origin={[70, 98]} opacity={span(t, 0, 0.2)}>
      <ellipse cx="72" cy="98.4" rx="30" ry="2.6" fill="#000000" opacity="0.1" />
      {[15, 16].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={3.6} />
      ))}
      <rect x="54" y="84" width="38" height="3.6" rx="1.4" fill={PALETTE.bark} />
      <rect x="54" y="84" width="38" height="1.3" rx="0.65" fill={PALETTE.barkDark} opacity="0.5" />
    </Layer>
  )
}

/** かさねた たば の 1だん。ひだり から おしこまれて ひろがる */
function Row({ y, grow }: { readonly y: number; readonly grow: number }) {
  if (grow <= 0) return null
  const w = ROW_RIGHT - ROW_LEFT
  const ears = Array.from({ length: 7 }, (_, i) => ROW_LEFT + 2.5 + i * 4.2)
  return (
    <Layer scaleX={grow} origin={[ROW_LEFT, y]}>
      <rect x={ROW_LEFT} y={y - ROW_THICK / 2} width={w} height={ROW_THICK} rx="3.4" fill={STRAW} />
      <rect x={ROW_LEFT} y={y + ROW_THICK / 2 - 2.6} width={w} height="2.6" rx="1.3" fill={STRAW_DARK} opacity="0.55" />
      {ears.map((x) => (
        <path key={x} d={`M${x} ${y - 2.8} l2.2 4.4`} stroke={STRAW_DARK} strokeWidth="0.8" strokeLinecap="round" fill="none" />
      ))}
      <path d={`M${ROW_LEFT + 9} ${y - ROW_THICK / 2 + 0.6} v${ROW_THICK - 1.2} M${ROW_LEFT + 19} ${y - ROW_THICK / 2 + 0.6} v${ROW_THICK - 1.2}`} stroke={TIE} strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </Layer>
  )
}

/** 4つめの たば が のって できる、とがった ぼうし(6〜9画目) */
function Cap({ grow }: { readonly grow: number }) {
  if (grow <= 0) return null
  return (
    <Layer scale={grow} origin={[71, 53.5]}>
      <path d="M57 53.5 Q63 40 71 12.5 Q79 40 85 53.5 Z" fill={STRAW} />
      <path d="M71 12.5 Q79 40 85 53.5 L77 53.5 Q75 36 71 12.5 Z" fill={STRAW_DARK} opacity="0.5" />
      <path d="M62 44 Q71 41 80 44 M65.5 33 Q71 31 76.5 33" fill="none" stroke={TIE} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M71 12.5 q1 -3.2 -0.4 -5.4 M71 12.5 q2.6 -2.2 2.8 -4.6" fill="none" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
    </Layer>
  )
}

interface Farmer {
  readonly placement: Placement
  readonly face: 'worried' | 'normal' | 'strain' | 'smile' | 'joy'
  /** もっている たば の まんなか と かたむき(もっていなければ null) */
  readonly carry: { readonly at: readonly [number, number]; readonly rotate: number } | null
  /** いま なんかいめ(0〜) と、そのなかの じかん */
  readonly k: number
  readonly u: number
}

const toArm = (limb: Limb | undefined): Limb => limb ?? { swing: 4, bend: 8 }

/** のうかの ひとの 場所・ポーズ・もっている たば */
function farmerAt(t: number): Farmer {
  const k = Math.min(TRIPS - 1, Math.max(0, Math.floor((t - START) / TRIP)))
  const s = tripStart(k)
  const u = t - s
  const sheafX = SHEAF_X[TRIPS - 1 - k]
  // 行き(HOME → PILE)と もどり(PILE → HOME)
  const go = walk(t, { from: HOME, to: PILE, start: s + 0.15, end: s + 0.7, build: 'adult', height: HEIGHT, step: HEIGHT * 0.4, armSwing: 14 })
  const back = walk(t, { from: PILE, to: HOME, start: s + 0.85, end: s + 1.4, build: 'adult', height: HEIGHT, step: HEIGHT * 0.34, armSwing: 4 })
  const base = u < 0.85 ? go : back
  const turn = u < 0.4 ? turnAround(t, s, 'right', 'left', 0.15) : turnAround(t, s + 0.7, 'left', 'right', 0.15)
  const firstWait = t < START
  // はじめは たばを みて、右むきの まま こまって 立つ
  const placement: Placement = { ...base, ...(firstWait ? { facing: 'right' as const, squash: 1 } : turn), y: GROUND, pose: base.pose }

  const grip: readonly [number, number] = [sheafX + 1.5, GROUND - SHEAF_H * 0.55]
  const reach = span(u, 0.5, 0.72)
  const lift = span(u, 0.75, 0.95, easeOut)
  const carrying = u >= 0.75 && u < 1.4
  const hold = holdPose(placement, 'chest', 13)
  const dir = placement.facing === 'left' ? -1 : 1

  if (firstWait) {
    return { placement: { ...placement, pose: { head: 6, torso: 3 } }, face: 'worried', carry: null, k, u }
  }

  if (u < 0.75) {
    const arm = reach > 0 ? mixLimb(toArm(base.pose.leftArm), { to: grip }, reach) : base.pose.leftArm
    const pose: PersonPose = reach > 0 ? { ...base.pose, leftArm: arm, rightArm: arm, torso: 10 * reach, head: 6 * reach } : base.pose
    return { placement: { ...placement, pose }, face: u > 0.15 ? 'normal' : k === 0 ? 'worried' : 'smile', carry: null, k, u }
  }

  if (carrying) {
    const from = mixLimb({ to: grip }, toArm(hold.pose.leftArm), lift)
    const pose: PersonPose = { ...base.pose, ...hold.pose, leftArm: from, rightArm: from, torso: 4 }
    const at: readonly [number, number] = [mix(lift, 0, 1, grip[0], hold.at[0]), mix(lift, 0, 1, grip[1], hold.at[1])]
    return { placement: { ...placement, pose }, face: 'strain', carry: { at, rotate: dir * 90 * lift }, k, u }
  }

  // つむ(2〜4つめ の だん は おしこむ、4つめ は ほうりあげる)
  const place = span(u, 1.4, 1.75, easeInOut)
  if (k < TRIPS - 1) {
    const target: readonly [number, number] = [ROW_LEFT + 1, ROW_Y[k]]
    const at: readonly [number, number] = [mix(place, 0, 1, hold.at[0], target[0]), mix(place, 0, 1, hold.at[1], target[1])]
    const arm = { to: at } as const
    const done = u >= 1.75
    return { placement: { ...placement, pose: { ...base.pose, leftArm: arm, rightArm: arm, torso: 10 * place } }, face: done ? 'smile' : 'strain', carry: done ? null : { at, rotate: 90 }, k, u }
  }
  // 4つめ: ひざを のばして うえへ ほうる
  const aim: readonly [number, number] = [HOME + 8, 34]
  const up = span(u, 1.4, 1.62, easeOut)
  const released = u >= 1.62
  const at: readonly [number, number] = [mix(up, 0, 1, hold.at[0], aim[0]), mix(up, 0, 1, hold.at[1], aim[1])]
  const fly = span(u, 1.62, 2.3)
  const flyAt: readonly [number, number] = [mix(fly, 0, 1, aim[0], PEAK[0]), mix(fly, 0, 1, aim[1], PEAK[1]) - Math.sin(fly * Math.PI) * 14]
  const armUp = released ? mixLimb({ to: aim }, { swing: 5, bend: 8 }, span(u, 1.7, 2.1)) : { to: at }
  const cheer = span(u, 2.35, 2.7, easeOut)
  const wave2 = mixLimb(armUp, { swing: 160, bend: 18 + wave(t, 0.45) * 14 }, cheer)
  const pose: PersonPose = { ...base.pose, leftArm: wave2, rightArm: wave2, torso: -4 * up, head: -10 * up * (1 - cheer * 0.5) }
  const carry = released && fly < 1 ? { at: flyAt, rotate: 90 + fly * 300 } : released ? null : { at, rotate: 90 }
  return { placement: { ...placement, pose }, face: cheer > 0 ? 'joy' : released ? 'smile' : 'strain', carry, k, u }
}

/** 「ふう」の あせ。しごとが つづく ほど でる */
function sweatShow(t: number): number {
  return during(t, tripStart(1) + 0.9, tripStart(3) + 1.5, 0.3)
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const farmer = farmerAt(t)
  const head = [farmer.placement.x, GROUND - HEIGHT + 4]
  const pileTop = tripStart(TRIPS - 1) + 2.3
  const rowGrow = (k: number) => span(t, tripStart(k) + 1.5, tripStart(k) + 1.8, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const birdP = span(t, 2.4, 7.4)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 14]} tufts={[40, 92, 104]} />
        <RicePlants t={t} />
        <SheafPile t={t} />
        <Stand t={t} />
        <Row y={ROW_Y[0]} grow={rowGrow(0)} />
        <Row y={ROW_Y[1]} grow={rowGrow(1)} />
        <Row y={ROW_Y[2]} grow={rowGrow(2)} />
        <Cap grow={span(t, pileTop - 0.05, pileTop + 0.45, backOut)} />
        <Layer opacity={span(t, 0.2, 0.5)}>
          <Person {...farmer.placement} look={LOOKS.man} face={farmer.face} lift={farmer.u > 2.4 && farmer.k === TRIPS - 1 ? Math.abs(wave(t - 1, 0.5)) * 2 * during(t, pileTop, INK - 0.2, 0.1) : 0} />
        </Layer>
        {farmer.carry && <Sheaf cx={farmer.carry.at[0]} cy={farmer.carry.at[1]} h={13} rotate={farmer.carry.rotate} />}
        <Sweat t={t} x={head[0] - 7} y={head[1] - 2} show={sweatShow(t)} />
        {birdP > 0 && birdP < 1 && <Bird x={118 - birdP * 140} y={13 + Math.sin(birdP * 7) * 3} t={t} flying facing="left" />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'いねの たばが ならぶ', sound: 'pop' },
    { at: START, label: 'のうかの ひとが たばを はこぶ' },
    { at: tripStart(1), label: 'どんどん かさねる', sound: 'pop' },
    { at: tripStart(3) + 1.4, label: '4つめは うえへ ほうりあげる', sound: 'pop' },
    { at: tripStart(3) + 2.4, label: 'たかく つめた!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '積 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
