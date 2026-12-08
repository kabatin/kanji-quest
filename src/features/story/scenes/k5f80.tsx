/*
 * 往(ゆく): 王様が 道を ゆき、あかりの ところまで 行って、また かえる。(往復の「おう」)
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ ノ)  … 小山を くだる ジグザグの 道(上の だん と 下の だん)
 *   3画目(丨)        … 道の いちばん下。かえってきた 王様の からだ が ここに たつ
 *   4画目(丶)        … ろうそくの ほのお
 *   5画目(一)        … ろうそくだての いちばん上の 皿(ろうそくを のせる ところ)
 *   6画目(丨)        … ろうそくだての はしら
 *   7画目(一)        … はしらの うでぎ(まんなかの よこぼう)
 *   8画目(一)        … ろうそくだての 台
 *
 * ながれ
 *   ゆうぐれ。小山の 道を、王様が こころぼそそうに くだって くる
 *   → ろうそくの あかりに きづいて、とことこ ちかづく → 手を かざして ほっと する
 *   → 「さあ かえろう」と むきを かえ、もとの 道へ ひきかえす
 *   → ほね が ひかって、絵が うすくなり、字「往」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flame, LOOKS, CLOTHES, mixLimb, PALETTE, Person, Sigh, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '往'

/** くぎり の時間(秒) */
const GO_START = 1.0
const ARRIVE = 3.4
/** 手を かざして あたたまる */
const WARM = 3.6
const WARM_END = 4.9
const TURN = 5.0
const BACK_START = 5.4
const BACK_END = 7.0
const INK = 7.4
const DONE = 10.2
const DURATION = 10.8

const GROUND = 96
const KING_HEIGHT = 56
/** ろうそくの まえで とまる x */
const STOP_X = 45
/** かえってきて たつ x(3画目の 道の うえ) */
const HOME_X = 26
/** 手を かざす 先(ろうそくの ほのおの したあたり) */
const WARM_GOAL: readonly [number, number] = [58, 53]

const BRASS = '#c99a3c'
const BRASS_DARK = '#9b7428'
const WAX = '#fdf3dc'
const STONE = '#b9b3a8'
const ROAD_EDGE = '#a98a5e'

/** 王様の かんむり(あたまの まんなか が 0,0、半径 1) */
const CROWN = (
  <g>
    <path d="M-0.58 -0.82 L-0.66 -1.42 L-0.3 -1.14 L0 -1.55 L0.3 -1.14 L0.66 -1.42 L0.58 -0.82 Z" fill="#f2c33b" stroke="#c99a1e" strokeWidth="0.06" strokeLinejoin="round" />
    <circle cx="0" cy="-1.0" r="0.1" fill="#e0504a" />
  </g>
)

/** 小山と、くだる 道(1〜3画目) */
function Hill({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, easeOut)
  return (
    <Layer opacity={grow}>
      <path d="M-2 98 L-2 8 Q22 4 38 12 Q45 40 47 98 Z" fill="#7fc98f" />
      <path d="M-2 98 L-2 52 Q30 56 44 98 Z" fill="#6bb87e" opacity="0.55" />
      {[1, 2, 3].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={ROAD_EDGE} width={n === 3 ? 7.4 : 6.6} />
      ))}
      {[1, 2, 3].map((n) => (
        <Bone key={`in${n}`} char={CHAR} n={n} color={PALETTE.path} width={n === 3 ? 5.6 : 4.8} />
      ))}
    </Layer>
  )
}

/** ろうそくだて。はしらと うで と 台 が 5〜8画目 */
function Stand({ t }: SceneProps) {
  const rise = span(t, 0.2, 0.9, backOut)
  const lit = span(t, 0.9, 1.4, backOut)
  return (
    <>
      <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[65.5, 97]}>
        {/* 石の だんだん(8画目が その ふち)。王様は その てまえを あるく */}
        <path d="M37 88 L98 87 L98 97.5 L37 97.5 Z" fill={STONE} />
        <Bone char={CHAR} n={8} color="#d4cfc4" width={3.2} />
        <path d="M45 91.5 h8 M70 93 h9" stroke="#9b958a" strokeWidth="0.8" strokeLinecap="round" />
        <Bone char={CHAR} n={6} color={BRASS} width={3.6} />
        <Bone char={CHAR} n={7} color={BRASS} width={2.6} />
        <Bone char={CHAR} n={5} color={BRASS_DARK} width={3} />
        {/* ろうそく */}
        <rect x="61" y="26" width="5.6" height="9.6" rx="1" fill={WAX} />
        <path d="M61 26 h5.6 v2 h-5.6 Z" fill="#ffffff" opacity="0.7" />
        <path d="M63.8 26 v-1.6" stroke="#5a3b2a" strokeWidth="0.5" strokeLinecap="round" />
      </Layer>
      <Flame t={t} x={63.8} y={25.4} size={0.62 * lit} />
    </>
  )
}

/** 王様の 場所と かっこう。くだる → とまる → てを かざす → むきを かえる → もどる */
function kingAt(t: number): Placement & { readonly face: 'worried' | 'surprised' | 'joy' | 'smile' } {
  const go = walk(t, { from: -14, to: STOP_X, start: GO_START, end: ARRIVE, build: 'adult', height: KING_HEIGHT, armSwing: 14 })
  const back = walk(t, { from: STOP_X, to: HOME_X, start: BACK_START, end: BACK_END, build: 'adult', height: KING_HEIGHT, armSwing: 16 })
  const turn = turnAround(t, TURN, 'right', 'left')
  const walking = t < TURN ? go : back
  // てを かざす: ほのおへ のばして、あたたまったら おろす
  const reach = span(t, WARM, WARM + 0.5, easeInOut) * (1 - span(t, WARM_END - 0.4, WARM_END, easeInOut))
  const hang = { swing: 3, bend: 8 }
  const warm: PersonPose = { rightArm: mixLimb(hang, { to: WARM_GOAL }, reach), leftArm: mixLimb(hang, { to: [WARM_GOAL[0] - 2, WARM_GOAL[1] + 5] }, reach) }
  const idle = t >= ARRIVE && t < BACK_START
  const looking = t >= ARRIVE && t < TURN ? { head: -8 * reach } : {}
  const pose: PersonPose = idle ? { ...warm, ...looking } : { ...walking.pose, ...(t < GO_START ? {} : { torso: t < ARRIVE ? 5 : 0 }) }
  const face = t < GO_START + 1.2 ? 'worried' : t < ARRIVE ? 'surprised' : t < WARM_END ? 'joy' : 'smile'
  return { ...walking, ...(t >= TURN && t < TURN + 0.3 ? turn : {}), y: GROUND, pose, face }
}

/** 王様の あたまの 上の「ほっ」(あたたまって あんしん) */
function Relief({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const p = span(t, WARM + 0.7, WARM_END, easeOut)
  return <Sigh x={x} y={y} p={p} show={during(t, WARM + 0.7, WARM_END, 0.2)} dir={-1} />
}

/** 空を とぶ 小鳥(ゆうぐれ、ねぐらへ かえる) */
function HomeBird({ t }: SceneProps) {
  const p = span(t, 0.6, 4.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 6) * 2} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const king = kingAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const dusk = mix(t, 0.4, 2.8, 0.1, 1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={dusk} sun={[96, 66]} clouds={[[70, 30, 0.8]]} />
        <Hill t={t} />
        <Stand t={t} />
        <HomeBird t={t} />
        <Layer opacity={span(t, GO_START - 0.5, GO_START - 0.2)}>
          <Person {...king} look={{ ...LOOKS.man, top: CLOTHES.red.top }} headwear={CROWN} />
          <Relief t={t} x={king.x + 9} y={GROUND - KING_HEIGHT + 6} />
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
    { at: 0, label: 'ゆうぐれの 小山と ろうそく', sound: 'pop' },
    { at: GO_START, label: '王様が 道を くだって いく' },
    { at: ARRIVE, label: 'あかりの ところに ついた', sound: 'pop' },
    { at: WARM, label: '手を かざして ほっと する' },
    { at: BACK_START, label: 'また もとの 道へ かえる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '往 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
