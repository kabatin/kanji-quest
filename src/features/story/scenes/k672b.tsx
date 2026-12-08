/*
 * 末(すえ): 小鳥が、木の てっぺんから えだの いちばん さきっぽ(すえ)へ いって、赤い しるし の リボン を むすぶ。
 *
 * ほね(画と絵の対応)
 *   1画目(一・長い) … 木の いちばん上の 長い えだ。小鳥が いちばん さきっぽ に リボン(しるし)を むすぶ
 *   2画目(一)      … その下の 短い えだ
 *   3画目(丨)      … 木の みき(てっぺん は 1画目より 上に のびる。小鳥 が さいしょ に とまる ところ)
 *   4・5画目        … 左右に たれた えだ
 *
 * ながれ
 *   木が そだつ → 小鳥が リボン を くわえて とんでくる → てっぺん に とまって「どこに しよう?」と きょろきょろ
 *   → えだを ぴょん ぴょん と 先へ すすむ → いちばん さきっぽ で リボン を むすぶ(しるし)
 *   → うれしくて はねる → ほね が ひかり、絵が うすくなって 字「末」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, PALETTE, Question } from '../sceneFigures'

const CHAR = '末'

/** くぎり の時間(秒) */
const FLY = 1.0
const PERCH = 2.2
const HOP = 3.2
const TIE = 4.5
const CHEER = 5.2
const INK = 6.1
const DONE = 8.7
const DURATION = 9.4

/** 3画目(みき)の てっぺん。小鳥 の はじめの とまり木 */
const TOP_X = 69
const TOP_Y = 21.1
/** 1画目の いちばん さきっぽ(リボン を むすぶ ところ) */
const TIP: readonly [number, number] = [91.5, 27.1]
/** 小鳥 が 立つ ときの x(さきっぽ の 少し てまえ) */
const END_X = 83
/** 小鳥の 大きさ(主役 なので 大きめ) */
const BIRD = 1.5

const RIBBON = '#e8505b'
const RIBBON_DARK = '#c23b46'

/** 1画目の えだ の まんなか の y(いちばん上の えだの 右がわ) */
function boughY(x: number): number {
  return 28.6 - (x - 60) * 0.05
}

/** えだ の 上に 立った 小鳥 の まんなか の y(えだの おもて から 足 まで) */
function perchY(x: number): number {
  return boughY(x) - 3.1 - 3.1 * BIRD + 0.3
}

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="55" cy="97.6" rx={20 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[55, 96]}>
        <path d="M47 98.5 Q53 92 52.2 84 L57.8 84 Q57 92 63 98.5 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={8} />
        <path d="M53.2 62 q1.4 5 0 11 M56.6 76 q-1.2 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[55, 40]}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={6.2} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={5.6} />
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={5.2} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={5.2} />
      </Layer>
      {/* えだの先の 小さな しげみ(いちばん上の えだの さきっぽ には つけない。しるし を つける ところ) */}
      <Layer scale={leaves} origin={[55, 40]} rotate={sway * 0.5}>
        {(
          [
            [18, 31.5, 4.6],
            [27, 52, 4.4],
            [82.5, 48, 4.6],
            [14, 89, 4.8],
            [92, 86, 4.8],
          ] as const
        ).map(([cx, cy, r]) => (
          <g key={`${cx}:${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill={PALETTE.leafDark} />
            <circle cx={cx - 0.9} cy={cy - 1.3} r={r * 0.72} fill={PALETTE.leaf} />
          </g>
        ))}
      </Layer>
    </>
  )
}

interface BirdState {
  readonly x: number
  readonly y: number
  readonly facing: 'left' | 'right'
  readonly flying: boolean
}

/** 小鳥の 場所。とんでくる → てっぺん → えだを ぴょんぴょん → さきっぽ → よろこんで はねる */
function birdAt(t: number): BirdState {
  if (t < PERCH) {
    // 右うえから、ゆるい 弧を えがいて てっぺんへ(ふわっと おりる)
    const p = span(t, FLY, PERCH, easeInOut)
    return { x: 116 + (TOP_X - 116) * p, y: 8 + (TOP_Y - 8) * p - Math.sin(p * Math.PI) * 10, facing: 'left', flying: p < 1 }
  }
  if (t < HOP) {
    // てっぺん で きょろきょろ(さいごに 右を むく)
    return { x: TOP_X, y: TOP_Y - Math.abs(wave(t, 0.5)) * 0.6, facing: t < PERCH + 0.6 ? 'left' : t < HOP - 0.5 ? 'right' : 'right', flying: false }
  }
  if (t < TIE) {
    // 3回 ぴょんぴょん。さいしょの 1回で えだへ おりる
    const p = span(t, HOP, TIE - 0.3)
    const x = TOP_X + (END_X - TOP_X) * easeInOut(p)
    const down = easeOut(span(p, 0, 0.34))
    const base = TOP_Y + (perchY(x) - TOP_Y) * down
    const hop = Math.abs(Math.sin(p * 3 * Math.PI)) * 4.2
    return { x, y: base - hop, facing: 'right', flying: hop > 0.8 }
  }
  if (t < CHEER) {
    // さきっぽ で リボン を むすぶ(くちばし で ちょん ちょん)
    return { x: END_X, y: perchY(END_X) + Math.max(0, wave(t, 0.34)) * 0.9, facing: 'right', flying: false }
  }
  // うれしくて ぴょん ぴょん はねる
  const jump = Math.abs(Math.sin(span(t, CHEER, INK + 0.4) * 3 * Math.PI))
  return { x: END_X, y: perchY(END_X) - jump * 5, facing: 'right', flying: jump > 0.25 }
}

/** くわえて いる リボン。くちばし から したへ たれて ゆれる */
function CarriedRibbon({ t, bird }: { readonly t: number; readonly bird: BirdState }) {
  if (t < FLY - 0.3 || t >= TIE) return null
  const dir = bird.facing === 'left' ? 1 : -1
  const bx = bird.x - dir * 6.6 * BIRD
  const by = bird.y - 1.7 * BIRD
  const swing = wave(t, 0.5) * 1.6 + (bird.flying ? dir * 2.4 : 0)
  return (
    <g fill="none" stroke={RIBBON} strokeWidth="1.5" strokeLinecap="round">
      <path d={`M${bx} ${by} q${swing} 3.6 ${swing * 0.4 + dir * 0.6} 9`} />
    </g>
  )
}

/** さきっぽ に むすんだ リボン(しるし)。長く たれて ゆれる */
function TiedRibbon({ t }: { readonly t: number }) {
  const grow = span(t, TIE - 0.1, TIE + 0.5, backOut)
  if (grow <= 0) return null
  const [x, y] = TIP
  const len = 19 * Math.max(0, grow)
  const sway = wave(t, 1.7) * 1.8
  return (
    <g>
      <path d={`M${x} ${y} q${sway} ${len * 0.4} ${-sway * 0.4 + 0.4} ${len * 0.62} t${sway * 0.7} ${len * 0.38}`} fill="none" stroke={RIBBON} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx={x} cy={y} r={1.9 * Math.min(1, grow)} fill={RIBBON_DARK} />
    </g>
  )
}

/** うれしい ときの おんぷ */
function Notes({ t }: { readonly t: number }) {
  const show = during(t, CHEER + 0.1, INK + 0.3, 0.2)
  if (show <= 0) return null
  const p = ((t - CHEER) * 1.1) % 1
  const nx = 78 - p * 8 + wave(t, 0.9) * 1.2
  const ny = 22 - p * 12
  return (
    <g opacity={show * Math.sin(p * Math.PI)} fill="#f07f9e">
      <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
      <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" />
      <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const bird = birdAt(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <TiedRibbon t={t} />
        <Layer opacity={span(t, FLY - 0.3, FLY - 0.1)}>
          <Bird x={bird.x} y={bird.y} t={t} flying={bird.flying} facing={bird.facing} size={BIRD} />
          <CarriedRibbon t={t} bird={bird} />
        </Layer>
        <Question x={TOP_X + 3} y={TOP_Y - 8} show={during(t, PERCH + 0.35, HOP - 0.1, 0.15)} t={t} size={1.3} />
        <Notes t={t} />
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
    { at: FLY, label: '小鳥が リボン を くわえて とんでくる' },
    { at: PERCH, label: 'てっぺん で「どこに しよう?」', sound: 'pop' },
    { at: HOP, label: 'えだを ぴょんぴょん 先へ すすむ' },
    { at: TIE, label: 'さきっぽ に しるし を むすぶ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '末 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
