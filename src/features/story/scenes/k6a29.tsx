/*
 * 権(けん): 木の上で 鳥たちが 選挙。みんなの 1ひょう が あつまって、リーダーが きまる。
 *
 * ほね(画と絵の対応)
 *   木(1〜4画目) … 左の 木。みき(2画目)・よこの えだ(1画目)・ななめの えだ(3・4画目)
 *   雚(5〜15画目) … 右の 大きな 木。 みき(9・12画目)・とまり木 の えだ(11・13・14・15画目)
 *                    うえの えだ(6・7画目)・ななめの えだ(5・8画目)・小さな 小えだ(10画目)
 *   主役の 青い小鳥 は 6画目の えだ に とまり、まわりの 鳥たちは 7・11・13・14・15画目 と 1画目 に とまる。
 *
 * ながれ
 *   木が そだつ → 青い小鳥が とんできて「だれが リーダー?」と こまる
 *   → 鳥たちが つぎつぎ とんできて、えだ に とまる
 *   → 1わずつ はねを あげて(= 手を あげて)、1まいの 葉(= 1ひょう)を 小鳥へ とどける
 *   → 葉が あつまるほど 小鳥は 大きく 見え、リーダーに えらばれて 大よろこび
 *   → ほね が ひかり、絵が うすくなって 字「権」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, Notice, PALETTE, Question, Sweat } from '../sceneFigures'

const CHAR = '権'

/** くぎり の時間(秒) */
const GROW = 1.0
/** 主役の 小鳥が とんでくる */
const HERO_FLY = 0.7
const HERO_LAND = 1.7
/** ほかの 鳥が とんでくる(1わ ごと に ずらす) */
const GUEST_FROM = 1.5
const GUEST_GAP = 0.15
const GUEST_FLY = 0.9
/** 投票 の はじまり と 1わ ごと の ずらし */
const VOTE_FROM = 3.5
const VOTE_GAP = 0.2
/** 葉(1ひょう)が 小鳥へ とどく まで */
const LEAF_FLY = 0.7
const WIN = 6.0
const INK = 7.6
const DONE = 10.5
const DURATION = 11.3

/** 主役が とまる 場所(6画目の えだ の 上) */
const HERO_SEAT = { x: 76, y: 16.3 } as const
/** 主役の 色(ほかの 鳥の オレンジ と ちがう 青) */
const HERO_COLOR = { color: '#5fa8e8', dark: '#3b7fc4' } as const

interface Voter {
  readonly x: number
  readonly y: number
  /** 小鳥 の ほう を むく */
  readonly facing: 'left' | 'right'
  readonly color: string
  readonly dark: string
}

/** 鳥たち の とまる 場所(えだ の 線の すぐ 上)。主役 から 見て 左 の 鳥 は 右むき、右 の 鳥 は 左むき */
const VOTERS: readonly Voter[] = [
  { x: 20, y: 31.6, facing: 'right', color: PALETTE.bird, dark: PALETTE.birdDark },
  { x: 92, y: 29.8, facing: 'left', color: '#ffd24a', dark: '#e8a23a' },
  { x: 52, y: 34.6, facing: 'right', color: '#f08fb0', dark: '#d9648c' },
  { x: 66, y: 48.6, facing: 'right', color: PALETTE.bird, dark: PALETTE.birdDark },
  { x: 89, y: 45.8, facing: 'left', color: '#ffd24a', dark: '#e8a23a' },
  { x: 90, y: 59.2, facing: 'left', color: '#f08fb0', dark: '#d9648c' },
  { x: 66, y: 73.8, facing: 'right', color: '#ffd24a', dark: '#e8a23a' },
  { x: 90, y: 71.6, facing: 'left', color: PALETTE.bird, dark: PALETTE.birdDark },
  { x: 66, y: 87.2, facing: 'right', color: '#f08fb0', dark: '#d9648c' },
  { x: 92, y: 85.8, facing: 'left', color: '#ffd24a', dark: '#e8a23a' },
]

const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/** とんできて とまる 鳥 の 場所。from から とまり木 へ、ふわっと 弧を えがく */
function flightAt(t: number, from: readonly [number, number], to: readonly [number, number], start: number, end: number) {
  const p = span(t, start, end, easeOut)
  return {
    x: lerp(from[0], to[0], p),
    y: lerp(from[1], to[1], p) - Math.sin(p * Math.PI) * 9,
    flying: p > 0 && p < 1,
    started: p > 0,
    // とんでいく むき(とまったら あいてを むく)
    heading: to[0] > from[0] ? ('right' as const) : ('left' as const),
  }
}

/** 1わ ごと の とんでくる はじまり。左右 から こうごに */
function guestStart(i: number): readonly [number, number] {
  return i % 2 === 0 ? [-10, 8 + (i % 5) * 6] : [120, 12 + (i % 4) * 7]
}

function guestTimes(i: number) {
  const start = GUEST_FROM + i * GUEST_GAP
  return { start, end: start + GUEST_FLY }
}

function voteTime(i: number) {
  return VOTE_FROM + i * VOTE_GAP
}

function Trees({ t }: SceneProps) {
  // みき が 下から のびて、えだ が ひろがり、さいごに 葉が しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.25, 0.8, backOut)
  const leaves = span(t, 0.5, GROW)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="28" cy="97.6" rx={14 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <ellipse cx="66" cy="98.6" rx={26 * trunk} ry="2.8" fill="#000000" opacity="0.1" />
      {/* しげみ(えだ の うしろ) */}
      <Canopy x={28} y={13} r={25} grow={leaves} sway={sway} />
      <Canopy x={72} y={7} r={30} grow={leaves} sway={sway} />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[28, 97]}>
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7.5} />
      </Layer>
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[66, 98]}>
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={6.5} />
        <Bone char={CHAR} n={12} color={PALETTE.bark} width={5.4} />
      </Layer>
      <Layer scale={boughs} origin={[28, 40]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 4.4 : 4.2} />
        ))}
      </Layer>
      <Layer scale={boughs} origin={[66, 50]}>
        {[5, 6, 7, 8, 10, 11, 13, 14, 15].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 7 || n === 8 ? 4.4 : 3.8} />
        ))}
      </Layer>
    </>
  )
}

/** 1ひょう の 葉。投票した 鳥 から 主役 へ、ふわっと とんでいく */
function VoteLeaf({ t, i, hero }: { readonly t: number; readonly i: number; readonly hero: { readonly x: number; readonly y: number } }) {
  const v = VOTERS[i]
  const start = voteTime(i) + 0.15
  const p = span(t, start, start + LEAF_FLY, easeInOut)
  if (p <= 0 || p >= 1) return null
  const x = lerp(v.x, hero.x, p)
  const y = lerp(v.y - 4, hero.y - 3, p) - Math.sin(p * Math.PI) * 8
  const spin = Math.sin(p * 9) * 40 + (v.facing === 'right' ? 25 : -25)
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${y}) rotate(${spin})`} />
}

function Voters({ t }: SceneProps) {
  return (
    <>
      {VOTERS.map((v, i) => {
        const { start, end } = guestTimes(i)
        const fl = flightAt(t, guestStart(i), [v.x, v.y], start, end)
        if (!fl.started) return null
        // 投票 の ときだけ はねを ぱたぱた(= 手を あげる)。とまって いる 間 は とじる
        const voting = t >= voteTime(i) && t < voteTime(i) + 0.45
        const hop = voting ? Math.abs(Math.sin(span(t, voteTime(i), voteTime(i) + 0.45) * Math.PI)) * 2.2 : 0
        const landed = !fl.flying
        return <Bird key={i} x={fl.x} y={fl.y - hop} t={t} flying={fl.flying || voting} facing={landed ? v.facing : fl.heading} color={v.color} dark={v.dark} />
      })}
    </>
  )
}

/** 主役の 青い小鳥。とんできて とまり、葉が あつまる ほど ふくらむ */
function heroAt(t: number) {
  const fl = flightAt(t, [124, 4], [HERO_SEAT.x, HERO_SEAT.y], HERO_FLY, HERO_LAND)
  const votes = VOTERS.reduce((sum, _v, i) => sum + span(t, voteTime(i) + 0.15 + LEAF_FLY - 0.15, voteTime(i) + 0.15 + LEAF_FLY + 0.15), 0)
  // えらばれた しゅんかん に ぽん と はずむ
  const pop = Math.sin(span(t, WIN, WIN + 0.5) * Math.PI) * 0.12
  const size = 1.15 + votes * 0.045 + pop
  // 足もと(えだ)を そろえる: 大きく なっても 足は えだ の 上
  const lift = (size - 1) * 3.1
  const winJump = Math.abs(Math.sin(span(t, WIN + 0.2, WIN + 1.4) * Math.PI * 2)) * 2.4
  return { ...fl, y: fl.y - (fl.flying ? 0 : lift + winJump), size, jumping: t >= WIN + 0.2 && t < WIN + 1.4 }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const hero = heroAt(t)
  const heroBird = hero.started ? (
    <Bird x={hero.x} y={hero.y} t={t} flying={hero.flying || hero.jumping} facing={hero.flying ? hero.heading : 'left'} size={hero.size} color={HERO_COLOR.color} dark={HERO_COLOR.dark} />
  ) : null
  // こまる(だれが リーダー?)→ えらばれて よろこぶ
  const worry = during(t, HERO_LAND + 0.2, VOTE_FROM + 0.5, 0.25)
  const cheer = during(t, WIN + 0.1, INK - 0.1, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const hx = hero.x
  const hy = hero.y
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Trees t={t} />
        <Voters t={t} />
        {VOTERS.map((_v, i) => (
          <VoteLeaf key={i} t={t} i={i} hero={{ x: hx, y: hy }} />
        ))}
        {heroBird}
        <Question x={hx + 8} y={hy - 7} show={worry} t={t} size={7} />
        <Sweat t={t} x={hx + 4} y={hy - 5} show={worry} dir={1} />
        <Notice x={hx} y={hy - 4} r={9 * hero.size} show={during(t, WIN, WIN + 0.5, 0.15)} />
        <Hearts t={t} x={hx - 3} y={hy + 3} show={cheer} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: HERO_FLY, label: '小鳥が とんできて「だれが リーダー?」' },
    { at: GUEST_FROM, label: '鳥たちが あつまる', sound: 'pop' },
    { at: VOTE_FROM, label: 'はねを あげて 1ひょう ずつ 葉を とどける' },
    { at: WIN, label: 'リーダーに えらばれた!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '権 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
