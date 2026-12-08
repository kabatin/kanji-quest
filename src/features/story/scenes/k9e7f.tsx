/*
 * 鹿(しか): えだの ような つのを もった しかを、よこから みた かたち。ほそい あしで ぴょん。
 *
 * ほね(画と絵の対応)  ※ 分けない字なので、しか 1ぴきが 字ぜんたい
 *   1〜6画目 … あたまの うえの、えだ わかれした 大きな つの
 *   7〜9画目 … あたま・くび・むね(よこむき)
 *   10・11画目 … ほそい まえあし と うしろあし
 *   (さいごに しかが 立ちどまって、字の 場所に おさまる。だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   しかが のはらで くさを もぐもぐ → 木の えだが ぽきっと おちて、小鳥が とびたつ
 *   → びっくり! あたまを あげて ぴたっと 止まる(つのが 立つ)
 *   → ほそい あしで ぴょん ぴょん ぴょん と にげる → ほっと して むねを はる
 *   → ほね が ひかって、絵が うすくなり、字「鹿」が のこる
 */
import { backOut, during, easeIn, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Notice, PALETTE, Sigh, Tree, Tuft } from '../sceneFigures'

const CHAR = '鹿'

/** くぎり の時間(秒) */
const SNAP = 2.6 // えだが おちはじめる
const LAND = 3.1 // えだが じめんに ぶつかる(ぽきっ)
const FREEZE_END = 4.0 // ぴたっと 止まって いる のは ここまで
const HOP_END = 5.6 // 3回 ぴょん して とまる
const INK = 6.8
const DONE = 9.8
const DURATION = 10.6

const GROUND = 96
const START_X = 35
const END_X = 50

const COAT = '#c98b52'
const COAT_FAR = '#a8693a'
const BELLY = '#e8c79c'
const ANTLER = '#8a5a33'
const SPOT = '#f6e4c8'

/** 小鳥の とびたち と えだ の おちる ばしょ */
const TREE_X = 3
const BRANCH_X = 11

type DeerState = {
  readonly x: number
  readonly lift: number
  /** 空中の 度合い(足を たたむ) */
  readonly air: number
  /** あたまを あげた 度合い 0=くさを たべる 1=まっすぐ */
  readonly up: number
  /** 耳・しっぽ を ぴんと 立てる 度合い */
  readonly alert: number
  readonly mood: 'eat' | 'shock' | 'calm'
  /** ほっと して むねを はる 度合い */
  readonly proud: number
  readonly bob: number
}

function deerAt(t: number): DeerState {
  const hop = span(t, FREEZE_END, HOP_END)
  const f = (hop * 3) % 1
  const hopping = hop > 0 && hop < 1
  const up = t < LAND ? 0 : span(t, LAND, LAND + 0.3, backOut)
  const mood = t < LAND ? 'eat' : t < HOP_END ? 'shock' : 'calm'
  return {
    x: START_X + (END_X - START_X) * hop,
    lift: hopping ? Math.sin(f * Math.PI) * 9 : 0,
    air: hopping ? Math.sin(f * Math.PI) : 0,
    up: Math.min(up, 1.12),
    alert: during(t, LAND, HOP_END + 0.4, 0.2),
    mood,
    proud: span(t, HOP_END + 0.2, HOP_END + 0.9, easeOut),
    // もぐもぐ(くさを たべている とき だけ)
    bob: t < LAND ? wave(t, 0.55) : 0,
  }
}

/** あし 1ほん(つけね → ひざ → ひづめ)。x は つけね。front は まえあし */
function Leg({ x, air, front, color }: { readonly x: number; readonly air: number; readonly front: boolean; readonly color: string }) {
  const dir = front ? 1 : -1
  const hipY = -24
  // 空中では まえあし は まえへ、うしろあし は うしろへ のばして たたむ
  const footX = x + dir * 9 * air
  const footY = -9 * air
  const kneeX = x + (footX - x) * 0.5 + dir * (front ? 2.5 : -2.5) * (1 - air * 0.4)
  const kneeY = (hipY + footY) / 2
  return (
    <g>
      <path d={`M${x} ${hipY} L${kneeX} ${kneeY} L${footX} ${footY}`} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={footX + 0.4} cy={footY - 0.3} rx="2" ry="1.4" fill="#4a3226" />
    </g>
  )
}

/** しか(よこむき、右むき)。足もとの まんなかが 0,0、じめんが y=0 */
function Deer({ state, t }: { readonly state: DeerState; readonly t: number }) {
  const { up, alert, proud, bob, air } = state
  // くびの さき(あたまの つけね)。くさを たべる ひくい いち ↔ まっすぐ あげた いち
  const baseX = 29 - 5 * up - 1 * proud
  const baseY = -14 - 40 * up - 2 * proud + bob * 0.8
  const headAngle = 62 * (1 - up) + -14 * up - 6 * proud + bob * 4
  const shoulderX = 14
  const shoulderY = -35
  const tailUp = -35 * alert
  const eyeOpen = state.mood === 'shock' ? 1.55 : 1
  return (
    <g>
      {/* むこうがわの あし */}
      <Leg x={-9} air={air} front={false} color={COAT_FAR} />
      <Leg x={9} air={air} front color={COAT_FAR} />
      {/* しっぽ */}
      <g transform={`translate(-19 -35) rotate(${tailUp})`}>
        <ellipse cx="-2" cy="0" rx="3.2" ry="2" fill="#fff6e6" />
      </g>
      {/* くび */}
      <path d={`M${shoulderX} ${shoulderY} L${baseX} ${baseY}`} fill="none" stroke={COAT} strokeWidth="9" strokeLinecap="round" />
      {/* どう */}
      <ellipse cx="0" cy="-31" rx="21" ry="10.5" fill={COAT} />
      <ellipse cx="1" cy="-26.5" rx="17" ry="5" fill={BELLY} />
      {[[-9, -37], [-2, -39.5], [6, -38], [-14, -33], [2, -33.5]].map(([sx, sy]) => (
        <circle key={`${sx}:${sy}`} cx={sx} cy={sy} r="1.3" fill={SPOT} />
      ))}
      {/* てまえがわの あし */}
      <Leg x={-14} air={air} front={false} color={COAT} />
      <Leg x={14} air={air} front color={COAT} />
      {/* あたま(つけね が 0,0。右へ むく) */}
      <g transform={`translate(${baseX} ${baseY}) rotate(${headAngle})`}>
        {/* つの: あたまの うえで えだ わかれ */}
        <g fill="none" stroke={ANTLER} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-1 -3 Q-6 -11 -3 -20 Q-1 -26 -5 -33" />
          <path d="M-4 -10 L3 -15" />
          <path d="M-3.4 -18 L4.4 -24" />
          <path d="M-2 -25 L-9 -28" />
          <path d="M1 -3.5 Q4 -12 8 -17 Q11 -21 10 -27" />
          <path d="M5 -12 L11 -12" />
        </g>
        {/* みみ */}
        <ellipse cx="-3" cy="-3.2" rx="1.6" ry="4.2" fill={COAT_FAR} transform={`rotate(${-30 - 25 * alert} -3 -3)`} />
        {/* かお */}
        <ellipse cx="3" cy="0" rx="8.5" ry="4.4" fill={COAT} />
        <ellipse cx="9" cy="1.6" rx="4.4" ry="3.2" fill={BELLY} />
        <circle cx="12.6" cy="1" r="1.1" fill="#4a3226" />
        {/* め */}
        <circle cx="3.4" cy="-0.8" r={eyeOpen * 1.5} fill={state.mood === 'shock' ? '#ffffff' : 'none'} />
        {state.mood === 'calm' ? (
          <path d="M1.8 -0.6 Q3.4 -2.2 5 -0.6" fill="none" stroke="#2d2018" strokeWidth="0.9" strokeLinecap="round" />
        ) : (
          <circle cx="3.4" cy="-0.8" r={state.mood === 'shock' ? 0.9 : 1.1} fill="#2d2018" />
        )}
        <ellipse cx="6.4" cy="1.4" rx="1.5" ry="0.9" fill="#f08a8a" opacity="0.6" />
      </g>
      {t < 0 ? null : null}
    </g>
  )
}

/** 木から おちる えだ。じめんに ぶつかる と ぽきっ と ころがって とまる */
function FallenBranch({ t }: SceneProps) {
  const fall = span(t, SNAP, LAND, easeIn)
  const y = 44 + fall * 51
  const angle = 80 - 72 * fall
  const bounce = t > LAND ? Math.max(0, Math.sin(span(t, LAND, LAND + 0.25) * Math.PI)) * 2.5 : 0
  return (
    <g transform={`translate(${BRANCH_X} ${y - bounce}) rotate(${angle})`}>
      <path d="M0 0 L16 0" stroke={PALETTE.bark} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8 0 L13 -4" stroke={PALETTE.bark} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="16" cy="0" r="2.6" fill={PALETTE.leaf} />
    </g>
  )
}

/** えだの おとで 小鳥が びっくり して とびたつ */
function StartledBird({ t }: SceneProps) {
  const p = span(t, LAND, LAND + 1.4)
  if (p <= 0) return null
  return <Bird x={6 + p * 60} y={24 - p * 22 + Math.sin(p * 9) * 1.5} t={t} flying size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const deer = deerAt(t)
  const headX = START_X
  void headX
  // あたまの 大体の いち(しるし を 出すため)
  const markX = deer.x + 29 - 5 * deer.up
  const markY = GROUND - 14 - 40 * deer.up
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0, 0.5)}>
          <Tree x={TREE_X} y={98} height={76} grow={span(t, 0, 0.6, backOut)} sway={wave(t, 3.2) * 1.2} />
          <Tuft x={78} y={98} />
          <Tuft x={92} y={97} />
          <FallenBranch t={t} />
          <StartledBird t={t} />
          <g transform={`translate(${deer.x} ${GROUND - deer.lift})`}>
            <Deer state={deer} t={t} />
          </g>
          <ellipse cx={deer.x} cy={GROUND + 1} rx={20 - deer.lift} ry="2.4" fill="#000000" opacity={0.08} />
          <Dust x={BRANCH_X + 8} y={GROUND} p={span(t, LAND, LAND + 0.5)} reach={6} />
          <Notice x={markX + 9} y={markY - 3} r={5} show={during(t, LAND, FREEZE_END, 0.15)} dir={1} />
          <Sigh x={markX + 8} y={markY} p={span(t, HOP_END + 0.2, HOP_END + 1.2, easeOut)} show={during(t, HOP_END + 0.2, HOP_END + 1.2, 0.2)} dir={1} />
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
    { at: 0, label: 'しかが くさを もぐもぐ', sound: 'pop' },
    { at: LAND, label: 'えだが おちて、びっくり!', sound: 'pop' },
    { at: FREEZE_END, label: "ほそい あしで ぴょん ぴょん" },
    { at: 4.27, label: "ぴょん!" },
    { at: 4.8, label: "ぴょん!" },
    { at: HOP_END, label: 'ほっと ひといき' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '鹿 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
