/*
 * 隊(たい): こぶたたちが 一列に ならんで、おかを のぼる。(たんけんたい)
 *
 * ほね(画と絵の対応)
 *   ⻖(おか)
 *   1画目(つ の上) … 山の てっぺんの はたざお の よこぼう と、そこから さがる はた
 *   2画目         … はた の 下に ながく たれた リボン
 *   3画目(丨)     … はたざお(上)と、おかの 左がわ の きりぎし(下)
 *   㒸(こぶたの 一列)
 *   4〜7画目      … さきがけの こぶたの ぼうし の かざり・せなか・おしり の あたり(だいたいの 場所)
 *   8〜12画目     … 一列に ならんだ こぶたたち が おかの 上に つくる ならび(だいたいの 場所)
 *   (こぶたは 本来の形で 描く。字の画に ぴったり 重ねることは しない)
 *
 * ながれ
 *   おか が せりあがり、てっぺんに はた が たつ
 *   → リーダーの こぶたが「あの はた まで」と 見あげ、うしろに 3びきが 一列で ついてくる
 *   → さかが きつくて、あせを かき、ふうふう(のぼるほど おそく なる)
 *   → リーダーが てっぺんに ついて ぴょん ぴょん。つづく 3びきも ならんで ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「隊」が のこる
 */
import type { ReactNode } from 'react'
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Notice, PALETTE, Sweat } from '../sceneFigures'

const CHAR = '隊'

/** くぎり の時間(秒) */
const HILL_UP = 0.8
const MARCH = 0.9
/** リーダーが てっぺんに つく */
const ARRIVE = 6.0
const INK = 7.6
const DONE = 10.7
const DURATION = 11.4

/** おかの かたち(てっぺんは たいらで、右へ ゆるやかに くだる) */
const SUMMIT_Y = 72
const FOOT_Y = 96
const SLOPE_FROM = 40
const SLOPE_TO = 104
const HILL_LEFT = 20

/** リーダーの いちばん さいしょ と おわり の x、うしろの こぶたとの あいだ */
const LEAD_START = 112
const LEAD_END = 34
const GAP = 20
const PIGS = 4
/** 足を 一歩 はこぶ きょり */
const STRIDE = 7.5

const PINK = '#f7a8b8'
const PINK_DARK = '#e98aa0'
const PINK_SNOUT = '#f08ca4'

type Mood = 'brave' | 'tired' | 'joy'

/** おかの たかさ(x に おける 地面の y)。てっぺんから ふもとへ なめらかに くだる */
function hillY(x: number): number {
  const u = Math.min(1, Math.max(0, (x - SLOPE_FROM) / (SLOPE_TO - SLOPE_FROM)))
  return SUMMIT_Y + (FOOT_Y - SUMMIT_Y) * u * u * (3 - 2 * u)
}

/** おかの かたむき(度)。左が 高いので、左むきの こぶたは 左がわ を 上げる(時計まわり) */
function hillAngle(x: number): number {
  const slope = (hillY(x + 1) - hillY(x - 1)) / 2
  return (Math.atan(slope) * 180) / Math.PI
}

/** おかの 上の線(てっぺん〜ふもと)を 点で つなぐ */
const HILL_RIDGE = (() => {
  const points = Array.from({ length: 33 }, (_, i) => {
    const x = SLOPE_FROM + ((SLOPE_TO - SLOPE_FROM) * i) / 32
    return `L${x.toFixed(1)} ${hillY(x).toFixed(2)}`
  })
  return `M${HILL_LEFT} ${SUMMIT_Y} L${SLOPE_FROM} ${SUMMIT_Y} ${points.join(' ')} L112 ${FOOT_Y}`
})()

/** リーダーの x。さいごは ゆっくり(つかれて、てっぺんで とまる) */
function leaderX(t: number): number {
  return mix(t, MARCH, ARRIVE, LEAD_START, LEAD_END, easeOut)
}

/** リーダーの 進む はやさ(1秒あたり) */
function speedAt(t: number): number {
  return Math.abs(leaderX(t + 0.03) - leaderX(t - 0.03)) / 0.06
}

/** 地面を 左へ すすんだ きょり から 足の ふり(ラジアン) を きめる。足が すべらない */
function gaitPhase(t: number): number {
  return ((LEAD_START - leaderX(t)) / STRIDE) * Math.PI * 2
}

/** ぴょん と はねる 高さ(2回) */
function hop(t: number, start: number): number {
  const p = (t - start) / 0.9
  if (p < 0 || p > 1) return 0
  return Math.abs(Math.sin(p * Math.PI * 2)) * 4.2
}

/** こぶたの 顔(横むき・左向き) */
function PigFace({ mood, breath }: { readonly mood: Mood; readonly breath: number }) {
  return (
    <>
      <ellipse cx="-10.2" cy="-6.2" rx="2.1" ry={1.8 + breath * 0.15} fill={PINK_SNOUT} />
      <circle cx="-10.8" cy="-6.3" r="0.45" fill="#a84f66" />
      <circle cx="-9.5" cy="-6.3" r="0.45" fill="#a84f66" />
      <circle cx="-5.2" cy="-5.8" r="1.1" fill={PALETTE.cheek} opacity="0.7" />
      {mood === 'brave' && (
        <>
          <circle cx="-7.6" cy="-7.8" r="0.75" fill={PALETTE.eye} />
          <path d="M-9 -4.6 q1.4 0.9 2.6 0" fill="none" stroke={PALETTE.mouth} strokeWidth="0.5" strokeLinecap="round" />
        </>
      )}
      {mood === 'tired' && (
        <>
          {/* まぶた が おちた 目 と、ふうふう あける 口 */}
          <path d="M-8.4 -7.7 l1.6 0.3" fill="none" stroke={PALETTE.eye} strokeWidth="0.7" strokeLinecap="round" />
          <ellipse cx="-8.4" cy="-4.4" rx="1" ry={0.5 + Math.max(0, breath) * 0.5} fill={PALETTE.mouth} />
        </>
      )}
      {mood === 'joy' && (
        <>
          <path d="M-8.6 -7.2 q0.9 -1.5 1.8 0" fill="none" stroke={PALETTE.eye} strokeWidth="0.7" strokeLinecap="round" />
          <path d="M-9.6 -4.7 q1.8 2.6 3.6 0 z" fill={PALETTE.mouth} />
        </>
      )}
    </>
  )
}

type PigProps = {
  readonly x: number
  readonly lift: number
  readonly size: number
  readonly phase: number
  readonly gait: number
  readonly mood: Mood
  readonly breath: number
  readonly scarf?: boolean
  readonly flutter: number
}

/** こぶた(左むき)。足もと が (x, おかの 上) に つく。おかの かたむき に 合わせて ななめに たつ */
function Pig({ x, lift, size, phase, gait, mood, breath, scarf = false, flutter }: PigProps) {
  const y = hillY(x) - lift
  const swing = Math.sin(phase) * gait * 28
  const bob = Math.abs(Math.sin(phase)) * gait * 0.5
  const leg = (hipX: number, angle: number, color: string) => (
    <g transform={`translate(${hipX} -3.2) rotate(${angle.toFixed(1)})`}>
      <rect x="-1.1" y="-0.4" width="2.2" height="3.6" rx="1" fill={color} />
      <rect x="-1.2" y="2.4" width="2.4" height="0.9" rx="0.45" fill="#8a5365" />
    </g>
  )
  return (
    <>
      <ellipse cx={x} cy={hillY(x) + 0.4} rx={7 * size} ry={1} fill="#000000" opacity={0.12 * (1 - Math.min(1, lift / 5))} />
      <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${hillAngle(x).toFixed(1)}) scale(${size})`}>
        {/* むこうがわ の 足(うしろ) */}
        {leg(-4, -swing, PINK_DARK)}
        {leg(4, swing, PINK_DARK)}
        <g transform={`translate(0 ${-bob})`}>
          <path d="M6.6 -7.2 q3.2 -0.6 2.6 -2.8 q-0.8 -1.6 -2 -0.2" fill="none" stroke={PINK_DARK} strokeWidth="0.9" strokeLinecap="round" />
          <ellipse cx="0" cy="-6" rx="7" ry="4.8" fill={PINK} />
          <path d="M-6 -3 Q0 -0.6 6 -3 Q4 -1.4 0 -1.2 Q-4 -1.4 -6 -3 Z" fill={PINK_DARK} opacity="0.6" />
          <circle cx="-6.6" cy="-6.8" r="3.7" fill={PINK} />
          <path d="M-7 -9.6 L-4.4 -12.2 L-3.4 -8.4 Z" fill={PINK_DARK} />
          <PigFace mood={mood} breath={breath} />
          {scarf && (
            <>
              {/* リーダー の しるし: あかい スカーフ */}
              <path d="M-3.6 -9.6 q-1.4 4.2 0.6 8.4" fill="none" stroke={PALETTE.fruit} strokeWidth="1.8" strokeLinecap="round" />
              <path d={`M-3.2 -8.8 q3 ${-1 + flutter} 6 ${0.6 + flutter * 1.4}`} fill="none" stroke={PALETTE.fruit} strokeWidth="1.2" strokeLinecap="round" />
            </>
          )}
        </g>
        {/* てまえ の 足 */}
        {leg(-4, swing, PINK)}
        {leg(4, -swing, PINK)}
      </g>
    </>
  )
}

/** おかと、てっぺんの はた */
function Hill({ t }: SceneProps) {
  const rise = Math.max(0, span(t, 0, HILL_UP, backOut))
  const pole = span(t, 0.5, 1.1, easeOut)
  const unfurl = span(t, 1.0, 1.7, backOut)
  const gust = wave(t, 1.3)
  // リーダーが ついたら はたが はげしく ゆれる
  const cheer = span(t, ARRIVE, ARRIVE + 0.4)
  const sway = gust * (3 + cheer * 6)
  return (
    <>
      <Layer scaleY={rise} origin={[60, 99]}>
        <path d={`${HILL_RIDGE} L112 100 L${HILL_LEFT} 100 Z`} fill={PALETTE.soil} />
        <path d={`M${HILL_LEFT + 3} 90 q16 3 32 -1 M60 96 q10 -2 20 0`} fill="none" stroke={PALETTE.soilDark} strokeWidth="1" strokeLinecap="round" opacity="0.5" />
        <path d={HILL_RIDGE} fill="none" stroke={PALETTE.leafLight} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        {/* おかの 左がわ の きりぎし(3画目の 下がわ) */}
        <Bone char={CHAR} n={3} color={PALETTE.soilDark} width={2.6} from={0.68} to={1} />
      </Layer>
      <Layer scaleY={pole} origin={[HILL_LEFT, SUMMIT_Y]}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={2.6} from={0} to={0.68} />
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={2.4} from={0} to={0.5} />
        <Layer scaleX={unfurl} origin={[HILL_LEFT, 24]}>
          <path d="M19.8 23.4 L35.4 21.8 L26.6 43 Z" fill={PALETTE.fruit} />
          <Bone char={CHAR} n={1} color="#cf4038" width={2.2} from={0.5} to={1} />
          <Layer rotate={sway} origin={[26.5, 43]}>
            <Bone char={CHAR} n={2} color={PALETTE.fruit} width={2.8} />
          </Layer>
        </Layer>
      </Layer>
    </>
  )
}

type PigState = { readonly node: ReactNode; readonly head: readonly [number, number]; readonly mood: Mood; readonly x: number }

function moodOf(t: number, i: number): Mood {
  const joyAt = ARRIVE + 0.12 + i * 0.28
  if (t >= joyAt) return 'joy'
  const tiredAt = 2.4 + i * 0.35
  return t >= tiredAt ? 'tired' : 'brave'
}

function pigsOf(t: number): readonly PigState[] {
  const lead = leaderX(t)
  const gait = Math.min(1, speedAt(t) / 6)
  const phase = gaitPhase(t)
  return Array.from({ length: PIGS }, (_, i) => {
    const x = lead + GAP * i
    const size = i === 0 ? 1.12 : i === PIGS - 1 ? 0.86 : 0.94
    const mood = moodOf(t, i)
    const lift = mood === 'joy' ? hop(t, ARRIVE + 0.12 + i * 0.28) : 0
    const breath = mood === 'tired' ? wave(t + i * 0.2, 0.7) : 0
    const angle = (hillAngle(x) * Math.PI) / 180
    // あたま の 場所(あせ・しるし の 目じるし)。ローカル (-6.6, -9) を かたむけて おく
    const hx = -6.6 * size
    const hy = -9 * size
    const head: readonly [number, number] = [
      x + hx * Math.cos(angle) - hy * Math.sin(angle),
      hillY(x) - lift + hx * Math.sin(angle) + hy * Math.cos(angle),
    ]
    const node = <Pig key={i} x={x} lift={lift} size={size} phase={phase + i * 1.1} gait={gait} mood={mood} breath={breath} scarf={i === 0} flutter={wave(t, 0.5) * 0.8} />
    return { node, head, mood, x }
  })
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const pigs = pigsOf(t)
  const leader = pigs[0]
  const visible = pigs.filter((pig) => pig.x < 124)
  const birdP = span(t, 1.6, 5.6)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[90, 13]} clouds={[[58, 12, 0.7], [102, 34, 0.8]]} />
        <Hill t={t} />
        {/* うしろ の こぶた から 先に(てまえに ならぶ じゅんは おなじ たかさ なので 前後は かわらない) */}
        <Layer opacity={span(t, MARCH - 0.1, MARCH + 0.1)}>
          {[...visible].reverse().map((pig) => pig.node)}
          {/* リーダーが はたを 見つけて「あれだ!」 */}
          <Notice x={leader.head[0] - 1} y={leader.head[1] - 4} r={4} show={during(t, 1.4, 2.4, 0.2)} dir={-1} />
          {pigs.map((pig, i) => (
            <Sweat key={i} t={t + i * 0.3} x={pig.head[0] + 5} y={pig.head[1] - 1} show={pig.mood === 'tired' && t < ARRIVE + 0.1 ? 1 : 0} dir={1} />
          ))}
          <Dust x={LEAD_END + 5} y={SUMMIT_Y} p={span(t, ARRIVE - 0.3, ARRIVE + 0.5)} reach={7} />
        </Layer>
        {birdP > 0 && birdP < 1 && <Bird x={118 - birdP * 130} y={30 + Math.sin(birdP * 6) * 3} t={t} flying facing="left" />}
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
    { at: 0, label: 'おかが せりあがり、はたが たつ', sound: 'pop' },
    { at: MARCH, label: 'こぶたたちが 一列で おかを のぼる' },
    { at: 2.8, label: 'さかが きつくて ふうふう' },
    { at: ARRIVE, label: 'てっぺんに ついて ばんざい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '隊 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
