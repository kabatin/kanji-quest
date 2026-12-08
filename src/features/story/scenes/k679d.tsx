/*
 * 枝(えだ): 大きな 木から えだが わかれて のびる。つかれた 小鳥が とまって ひとやすみ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)   … 木の みき から 左右に のびる 大きな えだ(左がわ は みき の まえまで、右がわ は つづく 5画目へ)
 *   2画目(丨)   … 木の みき
 *   3画目(ノ)   … みき から 左下へ たれる えだ
 *   4画目(丶)   … みき から 右下へ わかれる えだ(つづく 8画目 の はじまり)
 *   5画目(一)   … 右へ のびた 長い えだ。小鳥が とまる ところ
 *   6画目(丨)   … 長い えだ から 上と 下へ わかれた 細い 小えだ
 *   7画目(又)   … 右下の えだ から わかれて、ふくらんで たれる 小えだ(葉つき)
 *   8画目(乀)   … 右下へ たれて のびる えだ
 *   (部位: 木 = 1〜4画目 / 支 = 5〜8画目。「えだ が 分かれて のびる」が 支)
 *
 * ながれ
 *   木が そだち、えだ が つぎつぎ 分かれて のびる
 *   → ひとりぼっちの 小鳥が あせを かきながら とんでくる。休める 所を さがして きょろきょろ
 *   → 右へ のびた 長い えだに 気づいて(はっ)、ちょこんと とまる → うれしくて ちゅんちゅん
 *   → ほね が ひかって、絵が うすくなり、字「枝」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Notice, PALETTE, Sweat } from '../sceneFigures'

const CHAR = '枝'

/** くぎり の時間(秒) */
const TRUNK_END = 1.1
/** 小鳥が とんでくる・とまる */
const BIRD_IN = 3.3
const SEARCH = 4.5
const TURN = 4.8
const LAND = 5.7
const INK = 7.5
const DONE = 10.7
const DURATION = 11.5

/** 1画目 の みき を よこぎる ところ(線の 長さ の わりあい) */
const TRUNK_CROSS = 0.65
/** 小鳥 の 大きさ と、とまる 場所(5画目 の えだ の 上) */
const BIRD_SIZE = 1.3
const PERCH: readonly [number, number] = [80, 25.4]
/** うろうろ する 場所(木の てっぺんの よこ) */
const SEARCH_AT: readonly [number, number] = [57, 8]

/** えだ の 先の 小さな 葉 */
function Leaves({ x, y, grow, size = 1 }: { readonly x: number; readonly y: number; readonly grow: number; readonly size?: number }) {
  const s = Math.max(0, backOut(grow))
  if (s <= 0) return null
  return (
    <Layer scale={s * size} origin={[x, y]}>
      <circle cx={x} cy={y} r="4.2" fill={PALETTE.leafDark} />
      <circle cx={x - 1.2} cy={y - 1.4} r="2.8" fill={PALETTE.leaf} />
      <circle cx={x + 2.4} cy={y - 2.2} r="1.5" fill={PALETTE.leafLight} />
    </Layer>
  )
}

/** みき から えだ が 分かれて のびる。画の線 そのまま が えだ になる */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, TRUNK_END, easeOut)
  const sway = wave(t, 3.6) * 0.8
  // 左の えだ(1画目の 左半分): みき から 左へ
  const left = span(t, 1.2, 2.0, easeOut)
  const hang = span(t, 1.4, 2.2, easeOut)
  // 右の 長い えだ: 1画目の 右半分 → 5画目
  const rightA = span(t, 2.0, 2.4, easeOut)
  const rightB = span(t, 2.4, 3.1, easeOut)
  // 右下へ たれる えだ: 4画目 → 8画目
  const downA = span(t, 2.7, 3.2, easeOut)
  const downB = span(t, 3.2, 4.0, easeOut)
  // 小えだ: 6画目(えだ から 上と 下へ)・7画目
  const twig6 = span(t, 3.6, 4.2, easeOut)
  const twig7 = span(t, 3.9, 4.7, easeOut)
  const bark = PALETTE.bark
  return (
    <>
      <ellipse cx="33" cy="97.4" rx={17 * trunk} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} origin={[33, 96]}>
        <path d="M24 97.5 Q31 92 30.2 84 L36.2 84 Q35.6 92 43 97.5 Z" fill={bark} />
      </Layer>
      <Bone char={CHAR} n={2} color={bark} width={7} to={trunk} />
      <path d="M31.4 54 q1.3 4 0 9 M34.4 70 q-1 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" opacity={trunk} />

      {/* 左の えだ・左下へ たれる えだ */}
      <Bone char={CHAR} n={1} color={bark} width={5.2} from={TRUNK_CROSS * (1 - left)} to={TRUNK_CROSS} />
      <Bone char={CHAR} n={3} color={bark} width={5} to={hang} />
      {/* 右へ のびる 長い えだ(ここに 小鳥が とまる) */}
      <Bone char={CHAR} n={1} color={bark} width={5.2} from={TRUNK_CROSS} to={TRUNK_CROSS + (1 - TRUNK_CROSS) * rightA} />
      {rightB > 0 && <path d="M43.8 36.8 Q47.5 36.5 50.4 34.3" fill="none" stroke={bark} strokeWidth="5.2" strokeLinecap="round" />}
      <Bone char={CHAR} n={5} color={bark} width={5} to={rightB} />
      {/* 右下へ わかれる えだ */}
      <Bone char={CHAR} n={4} color={bark} width={4.6} to={downA} />
      {downB > 0 && <path d="M45 59.7 Q50 60.4 55.1 62.4" fill="none" stroke={bark} strokeWidth="4.6" strokeLinecap="round" />}
      <Bone char={CHAR} n={8} color={bark} width={4.6} to={downB} />
      {/* 小えだ: 6画目は 長い えだ の まんなか から 上と 下へ */}
      <Bone char={CHAR} n={6} color={PALETTE.barkDark} width={2.8} from={0.51 * (1 - twig6)} to={0.51 + 0.49 * twig6} />
      {/* 7画目: 右下の えだ から わかれる ほそい 小えだ */}
      {twig7 > 0 && <path d="M52 61.5 Q53 57 55 54" fill="none" stroke={PALETTE.barkDark} strokeWidth="2.8" strokeLinecap="round" />}
      <Bone char={CHAR} n={7} color={PALETTE.barkDark} width={2.8} to={twig7} />

      {/* 葉 */}
      <Canopy x={33} y={14} r={18} grow={span(t, 0.9, 1.7)} sway={sway} />
      <Leaves x={13} y={40} grow={span(t, 1.9, 2.5)} />
      <Leaves x={14.5} y={72.5} grow={span(t, 2.1, 2.7)} />
      <Leaves x={94} y={91} grow={span(t, 3.9, 4.5)} />
      <Leaves x={69.5} y={13} grow={span(t, 4.1, 4.7)} size={0.8} />
      <Leaves x={82} y={55.5} grow={span(t, 4.5, 5.1)} size={0.8} />
    </>
  )
}

/** 小鳥の 場所。とんで くる → きょろきょろ → 長い えだへ */
function birdAt(t: number) {
  const bob = Math.sin(t * 9) * 0.8
  if (t < SEARCH) {
    // 右の そとから、ふらふらと
    const p = span(t, BIRD_IN, SEARCH, easeInOut)
    return { x: mix(t, BIRD_IN, SEARCH, 118, SEARCH_AT[0], easeInOut), y: mix(t, BIRD_IN, SEARCH, 8, SEARCH_AT[1], easeInOut) + bob * (0.4 + p), flying: true, facing: 'left' as const }
  }
  if (t < TURN + 0.1) return { x: SEARCH_AT[0] + wave(t, 0.8) * 1.5, y: SEARCH_AT[1] + bob, flying: true, facing: (t < TURN ? 'left' : 'right') as 'left' | 'right' }
  if (t < LAND) {
    const p = span(t, TURN + 0.1, LAND, easeOut)
    return { x: mix(t, TURN + 0.1, LAND, SEARCH_AT[0], PERCH[0], easeOut), y: mix(t, TURN + 0.1, LAND, SEARCH_AT[1], PERCH[1], easeOut) - Math.sin(p * Math.PI) * 9, flying: true, facing: 'right' as const }
  }
  // とまって ぴょこん と はずむ。そのあと ときどき ふる
  const hop = Math.sin(span(t, LAND, LAND + 0.3) * Math.PI) * 1.4
  return { x: PERCH[0], y: PERCH[1] - hop + Math.abs(wave(t, 0.9)) * 0.4 * (t > 6.4 ? 1 : 0), flying: false, facing: 'right' as const }
}

/** とまったあと、うれしくて うたう おんぷ */
function Notes({ t }: SceneProps) {
  const show = during(t, LAND + 0.35, INK - 0.1, 0.25)
  if (show <= 0) return null
  const nx = 88 + wave(t, 1.2) * 1
  const ny = 21 - ((t * 5) % 6)
  return (
    <g opacity={show} fill="#f07f9e">
      <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
      <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" />
      <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" />
    </g>
  )
}

/** 木の 葉が 1まい ひらひら おちる */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 5.8, INK - 0.1)
  if (p <= 0) return null
  const x = 22 - p * 8 + Math.sin(p * 9) * 5
  return <path d="M0 -3.2 Q2.8 0 0 3.2 Q-2.8 0 0 -3.2 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${26 + p * 68}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bird = birdAt(t)
  const headX = bird.x + (bird.facing === 'left' ? -3 : 3) * BIRD_SIZE
  const headY = bird.y - 2.3 * BIRD_SIZE
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <FallingLeaf t={t} />
        {t >= BIRD_IN && <Bird x={bird.x} y={bird.y} t={t} flying={bird.flying} facing={bird.facing} size={BIRD_SIZE} />}
        <Sweat t={t} x={bird.x + 5} y={bird.y - 5} show={during(t, BIRD_IN + 0.5, SEARCH + 0.1, 0.25)} dir={1} />
        <Notice x={headX} y={headY} r={3.4} show={during(t, TURN - 0.15, TURN + 0.5, 0.12)} dir={1} />
        <Notes t={t} />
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
    { at: 1.3, label: 'えだ が つぎつぎ 分かれて のびる' },
    { at: BIRD_IN, label: 'つかれた 小鳥が とんでくる' },
    { at: TURN, label: '長い えだに 気づく', sound: 'pop' },
    { at: LAND, label: 'えだに ちょこん と とまる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '枝 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
