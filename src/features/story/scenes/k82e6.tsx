/*
 * 苦(にがい): おなかを すかせた うさぎが、草を ぱくり。うわっ、にがい!
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 草の いちばん上の、よこに のびた 大きな 葉
 *   2・3画目(丨) … 葉の 上に のびる 2本の わかめ(先に つぼみ)   ここまでが 艹(くさ)
 *   4画目(一)    … 草の まんなかの、よこに のびた 葉(うさぎが かじる 葉)
 *   5画目(丨)    … 草の くき
 *   6・7・8画目  … 草が はえている 岩(口の 形の 岩)               ここまでが 古(く)
 *
 * ながれ
 *   草が はえる → うさぎが ぴょんぴょん はねてきて、岩の上に とびのる
 *   → 立ちあがって 葉を ぱくり、もぐもぐ → うわっ にがい!(耳が たれて、舌を だす)
 *   → ほね が ひかって、絵が うすくなり、字「苦」が のこる
 *
 * うさぎ は まだ 共通部品が ないので、この場面の中で 小さな関数に して 描いている。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Notice, PALETTE, Sweat } from '../sceneFigures'

const CHAR = '苦'

/** くぎり の時間(秒) */
const HOP_START = 1.0
const JUMP_START = 2.0
const TOP_START = 2.6
const STAND_START = 3.4
const BITE_START = 3.9
const BITE_END = 5.1
const SHOCK = 5.15
const BITTER = 5.45
const INK = 6.9
const DONE = 9.8
const DURATION = 10.6

const GROUND = 96
/** 岩の 上の めん(うさぎの あしもと) */
const ROCK_TOP = 71
/** 岩の 上で うさぎが 立つ x(葉の さきの 近く) */
const STAND_X = 70
const RABBIT_SCALE = 1.3

const FUR = '#f4ece0'
const FUR_SHADE = '#e0d3c1'
const PINK = '#f5a9b0'

type RabbitState = {
  readonly x: number
  readonly y: number
  /** 0 = 4本あしで かがむ、1 = 立ちあがる */
  readonly up: number
  /** 空中で あたまを もちあげる(0〜1) */
  readonly airTilt: number
}

/** うさぎの いる 場所と かっこう */
function rabbitAt(t: number): RabbitState {
  const up = span(t, STAND_START, STAND_START + 0.5, easeOut)
  if (t < HOP_START) return { x: -12, y: GROUND, up: 0, airTilt: 0 }
  if (t < JUMP_START) {
    // 岩の まえまで 3回 はねる
    const p = span(t, HOP_START, JUMP_START)
    return { x: -12 + p * 39, y: GROUND - Math.abs(Math.sin(p * Math.PI * 3)) * 5, up: 0, airTilt: 0 }
  }
  if (t < TOP_START) {
    // 岩の かどを こえて 上へ とびのる(はじめは 岩の 手前、あとから 上へ)
    const p = span(t, JUMP_START, TOP_START)
    return { x: 27 + 14 * easeIn(p), y: GROUND - (GROUND - ROCK_TOP) * easeOut(p) - Math.sin(p * Math.PI) * 8, up: 0, airTilt: Math.sin(p * Math.PI) }
  }
  if (t < STAND_START) {
    const p = span(t, TOP_START, STAND_START)
    return { x: 41 + p * (STAND_X - 41), y: ROCK_TOP - Math.abs(Math.sin(p * Math.PI * 2)) * 4, up: 0, airTilt: 0 }
  }
  return { x: STAND_X, y: ROCK_TOP, up, airTilt: 0 }
}

type Mood = 'hope' | 'chew' | 'wide' | 'bitter'

function moodAt(t: number): Mood {
  if (t < BITE_START) return 'hope'
  if (t < SHOCK) return 'chew'
  if (t < BITTER) return 'wide'
  return 'bitter'
}

/** うさぎの あたま(まんなかが 0,0・半径 4.4・みぎ むき) */
function RabbitHead({ mood, chew, droop }: { readonly mood: Mood; readonly chew: number; readonly droop: number }) {
  const earBack = droop * 78
  const mouthOpen = mood === 'bitter' ? 1.9 : 0.6 + chew * 1.1
  return (
    <>
      {/* 耳: あたまの うしろから のびる。にがいと うしろへ たれる */}
      <Layer rotate={-14 - earBack} origin={[-1.8, -3.2]}>
        <ellipse cx="-1.8" cy="-9.6" rx="1.9" ry="6.2" fill={FUR_SHADE} />
        <ellipse cx="-1.8" cy="-9.6" rx="0.9" ry="4.6" fill={PINK} />
      </Layer>
      <Layer rotate={6 - earBack * 0.9} origin={[0.6, -3.6]}>
        <ellipse cx="0.6" cy="-10" rx="1.9" ry="6.4" fill={FUR} />
        <ellipse cx="0.6" cy="-10" rx="0.9" ry="4.8" fill={PINK} />
      </Layer>
      <circle cx="0" cy="0" r="4.4" fill={FUR} />
      <circle cx="-0.6" cy="1.6" r="3" fill={FUR_SHADE} opacity="0.5" />
      {mood === 'bitter' && <circle cx="0" cy="0" r="4.4" fill="#9fd28a" opacity="0.38" />}
      <circle cx="1.1" cy="2" r="1" fill={PALETTE.cheek} opacity="0.75" />
      {/* 目 */}
      {mood === 'bitter' ? (
        <path d="M0.4 -2.4 L2.9 -0.9 L0.4 0.5" fill="none" stroke={PALETTE.eye} strokeWidth="0.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : mood === 'wide' ? (
        <>
          <circle cx="1.9" cy="-0.9" r="1.25" fill="#ffffff" stroke={PALETTE.eye} strokeWidth="0.3" />
          <circle cx="2.1" cy="-0.9" r="0.5" fill={PALETTE.eye} />
        </>
      ) : (
        <circle cx="1.9" cy="-0.9" r="0.8" fill={PALETTE.eye} />
      )}
      {/* はな と 口 */}
      <circle cx="4.3" cy="0.3" r="0.7" fill="#e58a95" />
      <ellipse cx="3.2" cy="2.4" rx="1" ry={mouthOpen * 0.55} fill={PALETTE.mouth} />
      {mood === 'bitter' && <path d="M2.7 3 q0.4 3.6 1.9 3.2 q0.7 -1.6 -0.1 -3.2 Z" fill={PINK} />}
    </>
  )
}

/** うさぎ ぜんしん。あしもと(x, y)が じく。みぎ むき */
function Rabbit({ t, state }: { readonly t: number; readonly state: RabbitState }) {
  const { x, y, up, airTilt } = state
  const mood = moodAt(t)
  const bitePhase = span(t, BITE_START, BITE_END)
  // かじる: あたまが 3回 まえへ つきでる
  const bite = t >= BITE_START && t < BITE_END ? Math.abs(Math.sin(bitePhase * Math.PI * 3)) : 0
  const chew = t >= BITE_START && t < SHOCK ? Math.abs(wave(t, 0.3)) : 0
  const droop = mood === 'bitter' ? span(t, BITTER, BITTER + 0.25, easeOut) : 0
  // にがくて あたまを ぶるぶる ふる
  const shake = mood === 'bitter' && t < BITTER + 1.3 ? wave(t, 0.22) * 14 * (1 - span(t, BITTER + 0.5, BITTER + 1.3)) : 0
  const lift = up + airTilt * 0.5
  const bodyTilt = -62 * lift
  const headTilt = 40 * lift + bite * 12 + shake
  return (
    <Layer x={x} y={y} scale={RABBIT_SCALE} origin={[0, 0]}>
      {/* 下の かげ */}
      <ellipse cx="0" cy="0.2" rx="8" ry="1.3" fill="#000000" opacity="0.12" />
      {/* しっぽ・うしろ足 は 体と いっしょに かたむく */}
      <Layer rotate={bodyTilt} origin={[-2, -4]}>
        <circle cx="-6.8" cy="-5.6" r="2.6" fill="#ffffff" />
        <ellipse cx="0" cy="-6" rx="7.4" ry="5.6" fill={FUR} />
        <ellipse cx="0.4" cy="-3.6" rx="6" ry="2.6" fill={FUR_SHADE} opacity="0.7" />
        {/* まえ足: 立つと 口の ちかくへ あがる */}
        <ellipse cx="7.6" cy={-2 - up * 2.4} rx="2.6" ry="1.3" fill={FUR_SHADE} transform={`rotate(${-30 * up} 7.6 ${-2 - up * 2.4})`} />
        <Layer x={8} y={-9.4} rotate={headTilt} origin={[0, 0]}>
          <RabbitHead mood={mood} chew={chew} droop={droop} />
        </Layer>
      </Layer>
      {/* うしろ足(地面に つく): 大きな 足 */}
      <ellipse cx="-1.4" cy="-1.1" rx="4.8" ry="1.6" fill={FUR_SHADE} />
      <ellipse cx="-0.4" cy="-0.5" rx="4" ry="0.9" fill={FUR} />
    </Layer>
  )
}

/** 草 ぜんたい と 岩。grow で はえる */
function Plant({ t }: SceneProps) {
  const rock = span(t, 0, 0.45, backOut)
  const stem = span(t, 0.2, 0.8, backOut)
  const leaves = span(t, 0.55, 1.05, backOut)
  const sprouts = span(t, 0.8, 1.3, backOut)
  const sway = wave(t, 3.2) * 0.8
  // 葉の さきが かじられて みじかくなる
  const eaten = span(t, BITE_START + 0.2, BITE_END, easeInOut) * 0.26
  const leafTip = 1 - eaten
  return (
    <>
      <ellipse cx="55" cy="97.5" rx={25 * rock} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scale={rock} origin={[55, 96]}>
        {/* 口の かたちの 岩 */}
        <path d="M34 75 Q34 70 39.5 69.6 L71.5 69 Q77.5 69 77.6 74 L75.4 91 Q75 96 69.6 96.2 L41 96.6 Q38 96.6 37.6 93 Z" fill={PALETTE.rock} />
        <path d="M37.8 91 Q38 95.8 41 96.2 L69.6 95.8 Q74 95.6 74.8 91 Z" fill={PALETTE.rockDark} />
        <path d="M38 74 Q38 72 41 71.8 L70 71.2" fill="none" stroke={PALETTE.rockLight} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="48" cy="84" r="1.4" fill={PALETTE.rockDark} opacity="0.6" />
        <circle cx="62" cy="80" r="1.1" fill={PALETTE.rockDark} opacity="0.6" />
      </Layer>
      <Layer scaleY={stem} scaleX={0.7 + 0.3 * stem} origin={[54, 70]}>
        <Bone char={CHAR} n={5} color={PALETTE.leafDark} width={3.6} />
      </Layer>
      <Layer scale={leaves} origin={[54, 54]} rotate={sway}>
        <Bone char={CHAR} n={4} color={PALETTE.leaf} width={4.4} to={leafTip} />
        <Bone char={CHAR} n={4} color={PALETTE.leafLight} width={1.4} to={leafTip} />
      </Layer>
      <Layer scale={sprouts} origin={[54, 38]} rotate={sway * 0.6}>
        <Bone char={CHAR} n={1} color={PALETTE.leaf} width={4.4} />
        <Bone char={CHAR} n={1} color={PALETTE.leafLight} width={1.4} />
        <Bone char={CHAR} n={2} color={PALETTE.leafDark} width={3} />
        <Bone char={CHAR} n={3} color={PALETTE.leafDark} width={3} />
        {/* わかめの つぼみ */}
        <circle cx="37" cy="14.6" r="3.2" fill={PALETTE.leafLight} />
        <circle cx="71.6" cy="13.2" r="3.2" fill={PALETTE.leafLight} />
      </Layer>
    </>
  )
}

/** かじった 葉の かけらが ひらひら おちる */
function Crumbs({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  return (
    <>
      {[0, 1, 2].map((i) => {
        const start = BITE_START + 0.25 + i * 0.4
        const p = span(t, start, start + 0.6)
        if (p <= 0 || p >= 1) return null
        return <ellipse key={i} cx={x - p * 4 + i * 1.2} cy={y + p * 14} rx="1.3" ry="0.7" fill={PALETTE.leaf} opacity={1 - p} transform={`rotate(${p * 160} ${x} ${y + p * 14})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const rabbit = rabbitAt(t)
  // 口の ちかく(あたまの 場所)の めやす。立ったときの あたま
  const mouthX = rabbit.x + 12
  const mouthY = rabbit.y - 25 * rabbit.up - 6
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Plant t={t} />
        <Rabbit t={t} state={rabbit} />
        <Dust x={rabbit.x} y={ROCK_TOP} p={span(t, TOP_START - 0.05, TOP_START + 0.4)} reach={5} />
        <Crumbs t={t} x={mouthX} y={mouthY} />
        <Notice x={mouthX - 4} y={mouthY - 10} r={5} show={during(t, SHOCK, SHOCK + 0.7, 0.1)} dir={1} />
        <Sweat t={t} x={mouthX - 12} y={mouthY - 10} show={during(t, BITTER + 0.2, INK - 0.1, 0.25)} dir={-1} />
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
    { at: 0, label: '岩の 上に 草が はえる', sound: 'pop' },
    { at: HOP_START, label: 'おなかを すかせた うさぎが はねてくる' },
    { at: JUMP_START, label: '岩の 上へ ぴょん', sound: 'pop' },
    { at: BITE_START, label: '草を ぱくり、もぐもぐ' },
    { at: SHOCK, label: 'うわっ、にがい!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '苦 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
