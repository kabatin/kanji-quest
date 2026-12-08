/*
 * 最(もっとも): おひさまの下で むしとり。いちばん 大きな かぶとむしを 取る。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日)  … 空に かがやく おひさま(日 の わく)
 *   5画目(一)     … 木の よこに のびた 長い えだ(いちばん 大きな かぶとむしが とまる)
 *   6画目(丨)     … 木の みき
 *   7・8画目      … みきから 出た 小さな えだ
 *   9画目         … (絵の 点は とくに 作らない)
 *   10画目(丨)    … むしとりの 子の からだ(あたま から あし まで)
 *   11・12画目    … (絵の 点は とくに 作らない。のはら の 岩 と 花)
 *   (5〜12画目 が「取」。子が えだの かぶとむしを 手で 取る)
 *
 * ながれ
 *   木が そだち、おひさまが かがやく → 子が あつい中を あるいてくる
 *   → 小さな むしを 見たあと、えだの 大きな かぶとむしに「はっ」と 気づく
 *   → とどかなくて 2かい ジャンプ → 3かい目に ぐっと とんで つかまえる
 *   → 大きな かぶとむしを たかく かかげて 大よろこび → ほね が ひかって、絵が うすくなり、字「最」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flower, Hearts, mixLimb, Notice, PALETTE, Person, personRig, Rock, Sun, Sweat, turnAround, walk, LOOKS, type Expression, type Placement } from '../sceneFigures'

const CHAR = '最'

/** くぎり の時間(秒) */
const WALK = 0.9
const TURN = 2.4
/** 小さな むしを 見る → 大きな むしに 気づく */
const NOTICE = 3.0
const JUMP1 = 3.5
const JUMP2 = 4.4
const JUMP3 = 5.3
/** 3かい目の ジャンプの てっぺんで つかまえる */
const GRAB = 5.75
const LAND = 6.1
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
/** 子(こし)の x。からだ が 10画目に のる */
const KID_X = 45.8
const KID_HEIGHT = 44
/** 大きな かぶとむしが とまる 場所(えだの 上) */
const BUG_AT: readonly [number, number] = [58, 44.6]
/** 手を のばす 先(かぶとむしの からだ の まんなか) */
const REACH_TO: readonly [number, number] = [58, 41]
/** つかまえた あとの かかげた 手 */
const HOLD_TO: readonly [number, number] = [57, 50]

const BEETLE = '#4a3426'
const BEETLE_SHINE = '#6f4b37'
const BEETLE_DARK = '#34231a'

/** 木。みき(6画目)・長い えだ(5画目)・小さな えだ(7・8画目) */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="28" cy="97.4" rx={14 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[27, 96]}>
        <path d="M20 97.5 Q25 92 23.4 84 L30.8 84 Q29.6 92 35 97.5 Z" fill={PALETTE.bark} />
        <path d="M22.9 47 H31.5 V86 H22.9 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={8.6} />
        <path d="M25.4 62 q1.4 5 0 10 M29 76 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[27, 47]}>
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={5.4} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={3.2} />
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={3.2} />
      </Layer>
      {/* えだの 上の 小さな 葉の かたまり(おひさまの 日 の わくに かからない 高さ) */}
      <Layer scale={leaves} origin={[27, 47]} rotate={sway * 0.5}>
        <circle cx="17.5" cy="43.4" r="4.2" fill={PALETTE.leafDark} />
        <circle cx="19.4" cy="41.6" r="3" fill={PALETTE.leaf} />
        <circle cx="84" cy="44" r="4.6" fill={PALETTE.leafDark} />
        <circle cx="82.4" cy="42" r="3.2" fill={PALETTE.leaf} />
        <circle cx="46.6" cy="44.4" r="3" fill={PALETTE.leafDark} />
        <circle cx="46" cy="42.8" r="2.1" fill={PALETTE.leaf} />
        <circle cx="45.4" cy="59" r="0" fill={PALETTE.leaf} />
        <circle cx="46" cy="70" r="0" fill={PALETTE.leaf} />
      </Layer>
    </>
  )
}

/** かぶとむし(よこむき。みぎむき で 描く)。size 1 で 本体 10 ほど。(0,0) が あしの うら */
function Beetle({ t, x, y, size, rot = 0, flip = false, crawl = 0 }: { readonly t: number; readonly x: number; readonly y: number; readonly size: number; readonly rot?: number; readonly flip?: boolean; readonly crawl?: number }) {
  const legs = [-2.6, 0, 2.6]
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -size : size} ${size})`}>
      {/* あし: 3本。うごいている ときは ちょこちょこ */}
      {legs.map((lx, i) => (
        <path key={lx} d={`M${lx} -2 l${(wave(t, 0.4, i * 1.7) * 1.6 * crawl).toFixed(2)} 2`} fill="none" stroke={BEETLE_DARK} strokeWidth="0.9" strokeLinecap="round" />
      ))}
      <ellipse cx="0" cy="-4.4" rx="5.4" ry="3.4" fill={BEETLE} />
      <path d="M-4.6 -5.2 Q0 -8.2 4.2 -5.4 Q0 -6.4 -4.6 -5.2 Z" fill={BEETLE_SHINE} />
      <circle cx="5.4" cy="-4.4" r="2.1" fill={BEETLE_DARK} />
      <circle cx="6.2" cy="-5" r="0.5" fill="#ffffff" />
      {/* つの(かぶとむしの しるし): あたまから まえへ、先は 2つに わかれる */}
      <path d="M6 -6.2 Q9.4 -8.6 8.4 -11.4 M8.6 -9.6 q1.6 -0.4 2.2 0.6" fill="none" stroke={BEETLE_DARK} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/** ジャンプ 1かい。from〜to の間に ふわっと とぶ(高さ h) */
function hopAt(t: number, from: number, to: number, h: number): number {
  return Math.sin(span(t, from, to) * Math.PI) * h
}

/** 子の 場所と かっこう。あるく → ふりむく → 見る → とぶ → つかまえる */
function kidAt(t: number): Placement & { readonly face: Expression; readonly gaze: number; readonly gazeY: number } {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK, end: TURN, build: 'child', height: KID_HEIGHT, armSwing: 18 })
  if (t < TURN) {
    return { ...walking, y: GROUND, pose: { ...walking.pose, torso: 4, head: 6 }, face: 'worried', gaze: 0, gazeY: 0 }
  }
  const turn = turnAround(t, TURN, 'right', 'front')
  const lift = hopAt(t, JUMP1, JUMP1 + 0.55, 3) + hopAt(t, JUMP2, JUMP2 + 0.55, 3.6) + hopAt(t, JUMP3, LAND, 7.4)
  const hang = { swing: 6, bend: 8 }
  // 手を のばして、とどかないまま 2かい、3かい目で とどく。つかまえたら かかげる
  const reach = span(t, NOTICE + 0.2, NOTICE + 0.6, easeOut)
  const carry = span(t, GRAB + 0.1, LAND + 0.5, easeInOut)
  const rightArm = mixLimb(hang, { swing: 28, bend: 10 }, span(t, JUMP3 - 0.2, GRAB, easeOut) * (1 - carry) + carry * 0.4)
  const leftArm = mixLimb(mixLimb(hang, { to: REACH_TO }, reach), { to: HOLD_TO }, carry)
  const looking = t < NOTICE
  const face: Expression = t < NOTICE - 0.6 ? 'normal' : t < JUMP1 - 0.2 ? 'surprised' : t < GRAB ? 'strain' : t < LAND ? 'surprised' : 'joy'
  // 目線: 小さな むし(左)→ 大きな むし(右上)→ つかまえたら 手の ほう
  const gaze = looking ? -0.8 : 0.9 - span(t, GRAB, LAND) * 0.9
  const gazeY = looking ? 0.4 : -1 + span(t, LAND, LAND + 0.4) * 0.5
  return { ...walking, ...turn, x: KID_X, y: GROUND, lift, pose: { rightArm, leftArm, head: t < NOTICE ? 0 : -3 }, face, gaze, gazeY }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const props = { ...kid, build: 'child' as const, height: KID_HEIGHT, look: LOOKS.boy }
  const rig = personRig(props)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const caught = t >= GRAB
  // つかまえた あと、かぶとむしは 手に つかまれる(手の まんなかに からだ)
  const bugX = caught ? hand[0] : BUG_AT[0]
  const bugY = caught ? hand[1] + 3.4 : BUG_AT[1]
  const bugRot = caught ? -14 + wave(t, 0.5) * 8 : wave(t, 1.3) * 3
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // おひさま: ゆっくり ひかりが ゆれる
  const sunPop = span(t, 0.1, 0.8, backOut)
  const sunGlow = 1 + wave(t, 2.4) * 0.03
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[[-4, 56, 0.9], [96, 60, 0.8]]} tufts={[4, 62, 80, 100]} />
        {/* おひさま(1〜4画目 の 日): 空の まんなかで かがやく */}
        <Layer scale={Math.max(0.01, sunPop) * sunGlow} origin={[54.5, 24.5]}>
          <Sun t={t} x={54.5} y={24.5} r={10.5} />
        </Layer>
        <Tree t={t} />
        {/* のはら の 岩 と 花(11・12画目 の あたり。目立たせ すぎない) */}
        <Rock x={86} y={95.5} size={7} />
        <Flower x={72} y={96} grow={span(t, 0.5, 1)} sway={wave(t, 2.4)} />
        {/* 木に いる 小さな かぶとむし 2ひき(大きいのと くらべる) */}
        <Layer opacity={span(t, 0.7, 1.0)}>
          <Beetle t={t} x={36} y={44.6} size={0.5} crawl={1} rot={wave(t, 1.9) * 2} />
          <Beetle t={t} x={31.2} y={72} size={0.5} rot={-90} crawl={1} />
        </Layer>
        <Layer opacity={span(t, 0.7, 1.0)}>
          <Beetle t={t} x={bugX} y={bugY} size={0.88} rot={bugRot} crawl={caught ? 1 : 0} />
        </Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...props} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, WALK + 0.2, NOTICE - 0.3, 0.2)} />
          <Notice x={head[0] + 2} y={head[1] - 2} r={6} show={during(t, NOTICE + 0.05, NOTICE + 0.65, 0.12)} dir={1} />
          <Hearts t={t} x={head[0] - 9} y={head[1] - 5} show={during(t, LAND + 0.3, INK - 0.1, 0.3)} />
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
    { at: 0, label: '木が そだち、おひさまが かがやく', sound: 'pop' },
    { at: WALK, label: '子が あつい中を あるいてくる' },
    { at: NOTICE, label: 'えだの 大きな かぶとむしに 気づく', sound: 'pop' },
    { at: JUMP1, label: 'ジャンプ!でも とどかない' },
    { at: JUMP3, label: '3かい目、ぐっと とんで つかまえる', sound: 'pop' },
    { at: LAND, label: 'いちばん 大きいのを 取った!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '最 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
