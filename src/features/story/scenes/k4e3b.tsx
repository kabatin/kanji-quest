/*
 * 主(ぬし): よるの へや。台の 上で もえる ろうそくの 火を、いえの ぬし が かぜから まもる。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … ろうそくの 火(ほのお)。てっぺんで じっと もえる
 *   2画目(一)  … 台の いちばん上の いた(ろうそくを のせる ところ)
 *   3画目(丨)  … 台の 中を とおる 太い はしら(まんなかの 柱)
 *   4画目(一)  … 台の まんなかの いた
 *   5画目(一)  … 台の いちばん下の いた(ゆかに おく ところ)
 *   部位: 王 = 台(2〜5画目)、丶 = 火(1画目)。台の 上の 火 を まもる のが 「ぬし」。
 *
 * ながれ
 *   よるの へやに 台が たち、ろうそくに 火が ともる
 *   → すきま かぜ が ふいて、火が ゆれて きえそうに なる
 *   → いえの ぬし(おとな)が あわてて あるいてきて、手で かぜを よけて 火を まもる
 *   → 火が また まっすぐに のびて、ぬし は ほっと にっこり。「じっと もえる」
 *   → ほね が ひかって、絵が うすくなり、字「主」が のこる
 *
 * 人は Person(あるきは walk)。台・ろうそく・かぜよけの 手 まわり は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flame, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Room, walk, type Limb } from '../sceneFigures'

const CHAR = '主'

/** くぎり の時間(秒) */
const LIGHT = 0.9
const GUST = 1.4
const WALK_FROM = 1.5
const ARRIVE = 3.0
const SHIELD = 3.7
const CALM = 4.5
const INK = 5.9
const DONE = 9.0
const DURATION = 9.8

/** 人(こし)の x と ゆか。台より てまえ に 立つ */
const STAND_X = 76
const GROUND = 99
const HEIGHT = 66
/** ろうそく の 火の ねもと(1画目の 下はし の ほう) */
const FLAME_AT: readonly [number, number] = [54, 26]
/** 手を かざす 場所(火の よこ) */
const HAND_GOAL: readonly [number, number] = [62, 29]

/** 3まいの いた(はじめ x,y・おわり x,y・あつさ)。2・4・5画目 の すぐ 上 */
const PLANKS: readonly (readonly [number, number, number, number, number])[] = [
  [25.5, 38.6, 80.5, 35.8, 4.2],
  [28, 64, 79, 61.4, 3.6],
  [16, 92, 92.5, 89.4, 4],
]

const WAX = '#fff1d6'
const WAX_SHADE = '#f0d9ae'
const BOARD_SHADE = '#a5764b'

/** すきま かぜ の つよさ(0〜1)。てが かぜを さえぎると なくなる */
function gustAt(t: number): number {
  return during(t, GUST, SHIELD + 0.25, 0.35)
}

/** 台(2〜5画目) と ろうそく */
function Stand({ t }: SceneProps) {
  const post = span(t, 0.1, 0.55, backOut)
  const boards = span(t, 0.3, 0.8, backOut)
  const candle = span(t, 0.55, 0.95, backOut)
  return (
    <>
      <ellipse cx="54" cy="94" rx={36 * post} ry="2.4" fill="#000000" opacity="0.22" />
      {/* はしら と いた は まっすぐな 木の ぼう。字の 画の 線に そって おく */}
      <Layer scaleY={post} origin={[54, 92]}>
        <path d="M53.6 39 L54.4 89" stroke={PALETTE.bark} strokeWidth="4.4" strokeLinecap="round" />
        <path d="M55.7 40 L56.4 89" stroke={BOARD_SHADE} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      </Layer>
      <Layer scaleX={boards} origin={[54, 60]} opacity={boards}>
        {PLANKS.map(([x1, y1, x2, y2, w]) => (
          <g key={y1} strokeLinecap="round">
            <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={PALETTE.bark} strokeWidth={w} />
            <path d={`M${x1 + 1} ${y1 + w * 0.3} L${x2 - 1} ${y2 + w * 0.3}`} stroke={BOARD_SHADE} strokeWidth={w * 0.3} opacity="0.8" />
          </g>
        ))}
      </Layer>
      {/* ろうそく: いたの 上に のる */}
      <Layer scaleY={candle} origin={[54, 36]}>
        <rect x="50.8" y="26.6" width="6.4" height="9.8" rx="1.2" fill={WAX} />
        <rect x="54.6" y="26.6" width="2.6" height="9.8" rx="1.2" fill={WAX_SHADE} />
        <path d="M51.2 27.6 q0.2 3 1.4 3 q0.9 0 0.9 -3" fill={WAX_SHADE} />
        <rect x="53.6" y="24.6" width="0.9" height="2.4" rx="0.4" fill="#4a3a30" />
      </Layer>
    </>
  )
}

/** ほのお。かぜで なびいて ちいさく なり、まもられると また のびる */
function Fire({ t }: SceneProps) {
  const lit = span(t, LIGHT, LIGHT + 0.45, backOut)
  if (lit <= 0) return null
  const gust = gustAt(t)
  const jitter = wave(t, 0.26) * 7 * gust
  const bend = -(gust * 34) + jitter
  // まもられて おちつくと、ほんの すこし おおきく なって じっと もえる
  const calm = span(t, SHIELD, CALM, easeOut)
  const size = Math.max(0.2, (0.95 - gust * 0.5 + calm * 0.12) * Math.min(1, lit))
  return (
    <Layer rotate={bend} origin={[FLAME_AT[0], FLAME_AT[1]]}>
      <Flame t={t} x={FLAME_AT[0]} y={FLAME_AT[1]} size={size} />
    </Layer>
  )
}

/** へやの あかり: 火が つよい ほど あたり が あかるい */
function Glow({ t }: SceneProps) {
  const gust = gustAt(t)
  const lit = span(t, LIGHT, LIGHT + 0.6)
  const r = (24 + span(t, SHIELD, CALM) * 4 - gust * 10) * lit
  if (r <= 0) return null
  return <circle cx={FLAME_AT[0]} cy={FLAME_AT[1] - 4} r={Math.max(0, r)} fill="#ffe08a" opacity={0.2} />
}

/** ぬし の 場所と かっこう */
function ownerAt(t: number) {
  const w = walk(t, { from: 128, to: STAND_X, start: WALK_FROM, end: ARRIVE, build: 'adult', height: HEIGHT, step: HEIGHT * 0.38, armSwing: 28 })
  const reach = span(t, ARRIVE, SHIELD, easeInOut)
  const hang: Limb = { swing: 4, bend: 8 }
  const armNow: Limb = reach > 0 ? mixLimb(hang, { to: HAND_GOAL }, reach) : (w.pose.rightArm ?? hang)
  const worry = t < ARRIVE + 0.2
  const relief = span(t, CALM - 0.3, CALM + 0.2)
  const pose = { ...w.pose, ...(reach > 0 ? { rightArm: armNow, leftArm: hang } : {}), torso: 4 + reach * 8 - relief * 5, head: -2 - reach * 4 }
  return { ...w, y: GROUND, pose, look: LOOKS.man, face: (worry ? 'worried' : relief > 0.5 ? 'smile' : 'strain') as 'worried' | 'smile' | 'strain' }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const owner = ownerAt(t)
  const head = personRig(owner).world.head
  const gust = gustAt(t)
  // 火が ゆれた しゅんかん に ぬし が はっと する
  const seeing = during(t, WALK_FROM + 0.7, WALK_FROM + 1.4, 0.15)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} time={2} />
        <Stand t={t} />
        <Glow t={t} />
        <Fire t={t} />
        {/* すきま かぜ: 右から ふいて、手に さえぎられる */}
        <Wind gust={gust} t={t} />
        <Person {...owner} />
        <Notice x={head[0] - 2} y={head[1] - 6} r={4} show={seeing} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** かぜの すじ。ぬしの てまえ(右)から 火へ。手が とどく と とどかなくなる */
function Wind({ t, gust }: { readonly t: number; readonly gust: number }) {
  if (gust <= 0) return null
  // 手が かざされる ほど、かぜは 手の ところ で とまる
  const reach = mix(t, ARRIVE, SHIELD, 52, 4)
  return (
    <g opacity={gust}>
      {[0, 0.36, 0.7].map((offset, i) => {
        const p = (((t * 0.9 + offset) % 1) + 1) % 1
        const sx = 112 - p * reach
        const sy = 14 + i * 5
        return <path key={offset} d={`M${sx.toFixed(1)} ${sy} h-9 q-3 0 -3 -2.4 q0 -1.8 1.8 -1.8`} fill="none" stroke="#b8cde0" strokeWidth="1.1" strokeLinecap="round" opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'よるの へやに 台が たつ', sound: 'pop' },
    { at: LIGHT, label: 'ろうそくに 火が ともる' },
    { at: GUST, label: 'かぜで 火が ゆれる' },
    { at: ARRIVE, label: 'ぬしが 手で 火を まもる', sound: 'pop' },
    { at: CALM, label: '火が じっと もえる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '主 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
