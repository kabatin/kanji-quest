/*
 * 集(あつまる): ひとりぼっちの 小鳥が 木で よぶと、なかまの 鳥が つぎつぎ とんで 来て、木に あつまる。
 *
 * ほね(画と絵の対応)
 *   1〜8画目(隹 = とり) … 木に とまった 鳥たちが いる ところ(木の 上の ほう)
 *   9画目(一)  … 木の よこに のびた 大きな えだ(鳥が ならんで とまる)
 *   10画目(丨) … 木の みき
 *   11・12画目 … 左右に たれた えだ
 *   (字の 画に あわせて 鳥や えだ を ゆがめず、鳥は 小鳥の かたち のまま 木の 上に あつまる)
 *
 * ながれ
 *   木が そだつ → 小鳥が 1わ とんで来て えだに とまる → だれも いなくて さみしい
 *   → 「ちゅん ちゅん」と よぶ → 1わ・また 1わ と なかまが とんで来る
 *   → 木が 鳥で いっぱいに なって、みんなで うれしそうに うたう
 *   → ほね が ひかって、絵が うすくなり、字「集」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, Notice, PALETTE, Sigh } from '../sceneFigures'

const CHAR = '集'

/** くぎり の時間(秒) */
const LONELY = 1.4
const CALL = 1.9
const GATHERED = 5.0
const INK = 7.2
const DONE = 10.2
const DURATION = 11

/** 鳥の 大きさ(部品の 小鳥は 横はば 8ほど。木に くらべて 見える大きさ に) */
const BIRD_SIZE = 1.5

type Point = readonly [number, number]

interface Visitor {
  /** とんで くる はじまり の 場所(わく の 外) */
  readonly from: Point
  /** とまる 場所(体の まんなか) */
  readonly to: Point
  readonly start: number
  readonly end: number
  readonly size: number
  /** とまった あと 見る むき */
  readonly face: 'left' | 'right'
}

/** えだ の 上に とまる ばしょ。左うえ・右うえの えだ(下の LIMBS)と 大きな よこえだ の 上 */
const VISITORS: readonly Visitor[] = [
  // いちばん さいしょに 来る 主役の 小鳥(右の えだの 先)
  { from: [122, 14], to: [84, 60.2], start: 0.55, end: 1.3, size: 1.7, face: 'left' },
  { from: [-12, 26], to: [26, 64], start: 2.0, end: 2.8, size: BIRD_SIZE, face: 'right' },
  { from: [122, 44], to: [66, 61], start: 2.5, end: 3.3, size: BIRD_SIZE, face: 'left' },
  { from: [-12, 8], to: [42, 42.2], start: 2.95, end: 3.75, size: BIRD_SIZE, face: 'right' },
  { from: [122, 10], to: [66, 41.3], start: 3.3, end: 4.05, size: BIRD_SIZE, face: 'left' },
  { from: [-12, 40], to: [44, 62.7], start: 3.6, end: 4.35, size: BIRD_SIZE, face: 'right' },
  { from: [122, 24], to: [80, 32], start: 3.9, end: 4.65, size: BIRD_SIZE, face: 'left' },
  { from: [-12, 18], to: [29, 34], start: 4.15, end: 4.9, size: BIRD_SIZE, face: 'right' },
]
const MAIN = VISITORS[0]

/** 木の 上の ほうの えだ(みき の てっぺん から 左うえ・右うえ へ)。鳥が とまる */
const LIMBS = [
  'M54.5 60 Q40 55 27 40',
  'M54.5 57 Q68 52 83 36',
]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="54.5" cy="97.6" rx={20 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54.5, 98]}>
        <path d="M45 99 Q51 93 50.4 85 L58.6 85 Q58 93 64 99 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={10} color={PALETTE.bark} width={8.6} />
        <path d="M52.2 64 q1.4 5 0 10 M56.6 78 q-1.3 5 0.2 9" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[54.5, 62]}>
        {[9, 11, 12].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 9 ? 5.6 : 5} />
        ))}
      </Layer>
      <Canopy x={54.5} y={18} r={34} grow={span(t, 0.45, 1)} sway={sway} />
      {/* 葉の 上に 出ている えだ(鳥が とまる) */}
      <Layer scale={boughs} origin={[54.5, 58]}>
        {LIMBS.map((d) => (
          <path key={d} d={d} fill="none" stroke={PALETTE.bark} strokeWidth="3.4" strokeLinecap="round" />
        ))}
      </Layer>
    </>
  )
}

/** 鳥が とんでくる 道すじ。まだ 来ていなければ null */
function visitorAt(t: number, v: Visitor, index: number) {
  if (t < v.start) return null
  const p = span(t, v.start, v.end, easeOut)
  const flying = p < 1
  const dive = Math.sin(p * Math.PI) * -3
  const x = mix(t, v.start, v.end, v.from[0], v.to[0], easeOut)
  const y = mix(t, v.start, v.end, v.from[1], v.to[1], easeInOut) + (flying ? dive : 0)
  const heading: 'left' | 'right' = v.to[0] < v.from[0] ? 'left' : 'right'
  // とまった しゅんかん の ぴょん(はねを たたむ)と、みんなで うたう ときの ゆれ
  const landed = Math.sin(span(t, v.end, v.end + 0.3) * Math.PI) * -1.2
  const sing = t > GATHERED ? Math.max(0, wave(t, 0.5, index * 0.17)) * -0.9 * span(t, GATHERED, GATHERED + 0.4) : 0
  return { x, y: y + (flying ? 0 : landed + sing), flying, facing: flying ? heading : v.face }
}

/** 「ちゅん」と よぶ 音(音符)。くちばしの まえ から ふわっと のぼる */
function Chirp({ t, x, y, show, dir = -1, seed = 0 }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number; readonly dir?: number; readonly seed?: number }) {
  if (show <= 0) return null
  const p = (((t * 1.2 + seed) % 1) + 1) % 1
  const nx = x + dir * (4 + p * 6)
  const ny = y - 3 - p * 7
  return (
    <g opacity={show * Math.sin(p * Math.PI)} fill="#f07f9e">
      <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke="#f07f9e" strokeWidth="0.8" strokeLinecap="round" />
      <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" />
      <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" />
    </g>
  )
}

function Flock({ t }: SceneProps) {
  const main = visitorAt(t, MAIN, 0)
  const mainX = main ? main.x : MAIN.to[0]
  const mainY = main ? main.y : MAIN.to[1]
  // 主役の 気もち: さみしい → よぶ → おどろく(1わ目が 来た) → うれしい
  const lonely = during(t, LONELY, CALL + 0.3, 0.25)
  const calling = during(t, CALL, 2.8, 0.2)
  const surprised = during(t, 2.55, 3.15, 0.1)
  const happy = during(t, GATHERED, INK + 0.2, 0.3)
  return (
    <>
      {VISITORS.map((v, i) => {
        const b = visitorAt(t, v, i)
        if (!b) return null
        return <Bird key={v.to.join(',')} x={b.x} y={b.y} t={t} flying={b.flying} facing={b.facing} size={v.size} />
      })}
      {main && !main.flying && (
        <>
          <Sigh x={mainX + 3} y={mainY - 8} p={span(t, LONELY, CALL, easeOut)} show={lonely} dir={1} />
          <Chirp t={t} x={mainX - 7} y={mainY} show={calling} />
          <Notice x={mainX} y={mainY - 2} r={9} show={surprised} dir={-1} />
          <Hearts t={t} x={mainX - 2} y={mainY - 11} show={happy} />
        </>
      )}
      {/* あつまった あと、みんなで ちゅんちゅん */}
      {VISITORS.slice(1).map((v, i) => {
        const b = visitorAt(t, v, i + 1)
        if (!b || b.flying) return null
        return <Chirp key={v.to.join(',')} t={t} x={b.x + (v.face === 'left' ? -3 : 3)} y={b.y} dir={v.face === 'left' ? -1 : 1} seed={i * 0.31} show={during(t, GATHERED + 0.1 + i * 0.12, INK + 0.1, 0.3) * 0.9} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Flock t={t} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: 0.55, label: '小鳥が 1わ とんで来て、えだに とまる' },
    { at: LONELY, label: 'だれも いなくて さみしい' },
    { at: CALL, label: '「ちゅん ちゅん」と よぶ', sound: 'pop' },
    { at: 2.8, label: 'なかまの 鳥が つぎつぎ とんで 来る', sound: 'pop' },
    { at: GATHERED, label: '木に みんな あつまって うれしい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '集 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
