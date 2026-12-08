/*
 * 束(たば): おじいさんが 木の えだを あつめて、ひもで ぎゅっと しばって たばに する。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … たばの 上の ほうで よこに のびた、葉の ついた えだ
 *   2画目(丨)  … ひもの 左がわ(おじいさんが 手で おさえる ひもの はし)
 *   3画目(乛)  … ひもが うえを ぐるっと まわって 右へ おりる ところ
 *   4画目(一)  … ひもが したを まわって もどる ところ(これで きゅっと むすぶ)
 *   5画目(丨)  … たばの まん中の 太い えだ
 *   6・7画目   … たばの したで 左右に ひらいた えだの もと
 *
 * ながれ
 *   えだが 地面に ごろごろ あつまった山 → おじいさんが あるいてくる
 *   → 手で えだを かかえあげて 立てる → 手を はなすと ぐらぐら くずれて、こまった顔
 *   → ひもを かけて ぐるっと まわし、ぐっと しばる → しっかり まとまって 大よろこび
 *   → ほね が ひかり、絵が うすくなって 字「束」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, Sweat, walk, type LimbAngles } from '../sceneFigures'

const CHAR = '束'

/** くぎり の時間(秒) */
const ARRIVE_START = 0.3
const ARRIVE_END = 1.6
/** えだを かかえあげて 立てる */
const GATHER_START = 1.9
const GATHER_END = 3.1
/** 手を はなして、くずれる */
const LET_GO = 3.2
/** もういちど おさえて、ひもを かける */
const ROPE_START = 4.2
const ROPE_WRAP = 4.9
const ROPE_TIGHT = 5.8
/** しっかり まとまった。よろこぶ */
const GLAD = 6.1
const INK = 7.1
const DONE = 9.9
const DURATION = 10.6

const GROUND = 96
const ELDER_X = 13
const ELDER_HEIGHT = 54
/** たばの ねもと(ここを じくに ひらたく つぶれたり、立ったり する) */
const BUNDLE_FOOT: readonly [number, number] = [53.5, 98]

/** ひもの いろ(わら なわ) */
const ROPE = '#c98f3a'
const ROPE_DARK = '#a2702a'

const HANG: LimbAngles = { swing: 3, bend: 8 }
/** おじいさんが たばを おさえる ところ(2画目の ひもの そば) */
const HOLD_LOW: readonly [number, number] = [31, 74]
const HOLD_ROPE: readonly [number, number] = [31, 62]
const CHEER: LimbAngles = { swing: 135, bend: 12 }

/** ひもを かける とちゅうの 手の ばしょ(2画目を 上から 下へ なぞる) */
function ropeHand(t: number): readonly [number, number] {
  const p = span(t, ROPE_START + 0.25, ROPE_WRAP, easeInOut)
  return [27.3 + (32 - 27.3) * p, 41.6 + (63.7 - 41.6) * p]
}

/** えだの さきの 葉の かたまり */
function Leaves({ x, y, r }: { readonly x: number; readonly y: number; readonly r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={PALETTE.leafDark} />
      <circle cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.7} fill={PALETTE.leaf} />
      <circle cx={x + r * 0.3} cy={y - r * 0.45} r={r * 0.35} fill={PALETTE.leafLight} />
    </>
  )
}

/** たばに なる えだ たち。ほそい えだ を ふくらんだ かたちに ならべる */
const FILLERS = [
  'M47 97 Q38 62 33 36',
  'M60 97 Q66 62 76 38',
  'M50 97 Q45 64 45 31',
  'M57 97 Q62 62 63 29',
] as const

function Bundle() {
  return (
    <>
      {FILLERS.map((d) => (
        <path key={d} d={d} fill="none" stroke={PALETTE.barkDark} strokeWidth="2.6" strokeLinecap="round" />
      ))}
      <Leaves x={33} y={33} r={6} />
      <Leaves x={45} y={26} r={5.4} />
      <Leaves x={63} y={25} r={5.6} />
      <Leaves x={76} y={35} r={6} />
      {/* 太い えだ(6・7画目は したで ひらいた もと) */}
      {[6, 7].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={4.4} />
      ))}
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.8} />
      {/* 1画目: よこに のびた、葉つきの えだ */}
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={3.2} />
      <Leaves x={24.5} y={26} r={4.6} />
      <Leaves x={82} y={22} r={4.8} />
    </>
  )
}

/** ひも。2画目 → 3画目 → 4画目 の じゅんに かけていく */
function Rope({ t }: SceneProps) {
  const down = span(t, ROPE_START + 0.25, ROPE_WRAP, easeInOut)
  const around = span(t, ROPE_WRAP, ROPE_WRAP + 0.55, easeInOut)
  const under = span(t, ROPE_WRAP + 0.55, ROPE_TIGHT - 0.15, easeInOut)
  // ぎゅっと しめた しゅんかん、ひもが ちょっと 太くなる
  const pull = Math.sin(span(t, ROPE_TIGHT - 0.15, ROPE_TIGHT + 0.25) * Math.PI)
  const width = 3.4 + pull * 0.9
  if (down <= 0) return null
  return (
    <>
      {[2, 3, 4].map((n) => (
        <Bone key={`d${n}`} char={CHAR} n={n} color={ROPE_DARK} width={width + 1.2} from={0} to={n === 2 ? down : n === 3 ? around : under} />
      ))}
      {[2, 3, 4].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={ROPE} width={width} from={0} to={n === 2 ? down : n === 3 ? around : under} />
      ))}
    </>
  )
}

/** ぐらぐら するとき おちる 葉 / しばった とき ちる 葉 */
function DropLeaf({ t, from, x, y, drift }: { readonly t: number; readonly from: number; readonly x: number; readonly y: number; readonly drift: number }) {
  const p = span(t, from, from + 1.4)
  if (p <= 0 || p >= 1) return null
  const px = x + drift * p + Math.sin(p * 8) * 3.5
  const py = y + p * (95 - y)
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${px} ${py}) rotate(${Math.sin(p * 8) * 50 + 20})`} />
}

function Elder({ t }: SceneProps) {
  const w = walk(t, { from: -18, to: ELDER_X, start: ARRIVE_START, end: ARRIVE_END, build: 'elder', height: ELDER_HEIGHT, armSwing: 14 })
  const arrived = t >= ARRIVE_END
  // 手を そえる ばしょ。かかえあげる ときは ひくく、ひもを かける ときは 2画目の そば
  const rope = ropeHand(t)
  const holdK = span(t, GATHER_START - 0.1, GATHER_START + 0.4, easeOut) * (1 - span(t, LET_GO, LET_GO + 0.3)) + span(t, ROPE_START, ROPE_START + 0.3, easeOut) * (1 - span(t, GLAD - 0.1, GLAD + 0.3))
  const cheer = span(t, GLAD, GLAD + 0.5, easeOut) * (1 - span(t, INK - 0.3, INK))
  const nearTarget = t < LET_GO + 0.5 ? HOLD_ROPE : rope
  const near = mixLimb(mixLimb(HANG, { to: nearTarget }, holdK), CHEER, cheer)
  const far = mixLimb(mixLimb(HANG, { to: HOLD_LOW }, holdK), CHEER, cheer)
  const sagging = during(t, LET_GO, ROPE_START + 0.6, 0.2)
  const tying = during(t, ROPE_WRAP - 0.4, ROPE_TIGHT + 0.3, 0.15)
  const face = t < LET_GO ? 'normal' : t < ROPE_WRAP - 0.4 ? 'worried' : t < GLAD ? 'strain' : 'joy'
  // えだを かかえる とき すこし かがむ。ひもを ひく ときは うしろへ ふんばる
  const bend = span(t, GATHER_START - 0.2, GATHER_START + 0.5) * (1 - span(t, GATHER_END, GATHER_END + 0.4)) * 9
  const lean = -mix(t, ROPE_WRAP + 0.5, ROPE_TIGHT, 0, 5, easeOut) * (1 - span(t, ROPE_TIGHT + 0.1, ROPE_TIGHT + 0.5))
  const hop = Math.abs(wave(t - GLAD, 0.5)) * 1.8 * during(t, GLAD, INK - 0.4, 0.15)
  const pose = arrived ? { rightArm: far, leftArm: near, torso: bend, head: sagging > 0.2 ? 6 : 0 } : w.pose
  const [hx, hy] = [ELDER_X + 8, GROUND - ELDER_HEIGHT - 3]
  return (
    <>
      <Person {...w} y={GROUND} look={LOOKS.elder} face={face} lean={lean} lift={hop} pose={pose} />
      <Sweat t={t} x={hx + 2} y={hy} show={sagging} />
      <g opacity={tying}>
        {/* ぐっと ひく ときの ちからの すじ */}
        <path d="M22 51 l-3 -1 M22 55 l-3 0" stroke="#f0a43c" strokeWidth="0.9" strokeLinecap="round" />
      </g>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  // えだの やま → 立つ → ぐらぐら → ひもで まっすぐ
  const flat = 1 - span(t, GATHER_START, GATHER_END, backOut)
  const loose = span(t, LET_GO, LET_GO + 0.5) * (1 - span(t, ROPE_TIGHT - 0.2, ROPE_TIGHT + 0.2))
  const sway = wave(t, 0.55) * loose
  const scaleX = 1 + 0.24 * Math.max(0, flat) + 0.13 * loose
  const scaleY = Math.max(0.2, 1 - 0.55 * Math.max(0, flat) - 0.05 * loose)
  const pop = Math.sin(span(t, ROPE_TIGHT, ROPE_TIGHT + 0.4) * Math.PI) * 0.03
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scaleX={scaleX} scaleY={scaleY * (1 + pop)} rotate={sway * 5} origin={BUNDLE_FOOT}>
          <Bundle />
        </Layer>
        <Rope t={t} />
        <Elder t={t} />
        <DropLeaf t={t} from={LET_GO + 0.1} x={34} y={34} drift={-14} />
        <DropLeaf t={t} from={LET_GO + 0.5} x={76} y={36} drift={12} />
        <DropLeaf t={t} from={ROPE_TIGHT} x={63} y={26} drift={10} />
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
    { at: 0, label: '地面に えだが あつまっている', sound: 'pop' },
    { at: ARRIVE_START, label: 'おじいさんが あるいてくる' },
    { at: GATHER_START, label: 'えだを かかえあげて 立てる', sound: 'pop' },
    { at: LET_GO, label: '手を はなすと ぐらぐら…' },
    { at: ROPE_START, label: 'ひもを かけて ぐるっと まわす' },
    { at: ROPE_TIGHT, label: 'ぎゅっと しばって たばに なった', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '束 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
