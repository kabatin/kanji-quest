/*
 * 植(うえる): 子どもが、きの なえを まっすぐ 立てて、つちを かぶせて うえる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … なえの よこに のびた 小さな えだ
 *   2画目(丨)  … なえの みき(まっすぐ 立てると この線に のる)
 *   3・4画目   … なえの 左右に のびた えだ
 *   5〜12画目  … 「直」の ぶぶん。子どもが からだ を おこして なえを じっと 見る 場所
 *                (子どもの からだ・目・しゃがんだ 足もとの つち が だいたい この あたり)
 *
 * ながれ
 *   なえが 土から ぴょこんと 出る(でも かぜで 左へ かたむいて いる)
 *   → 子どもが こまった かお で あるいてくる → りょうてで みきを つかんで ぐーっと ひっぱり おこす
 *   → まっすぐ に なった! 見あげて にっこり → ねもとに かがんで つちを かぶせ、ぽんぽん と ならす
 *   → 立ちあがって 大よろこび → ほね が ひかり、絵が うすくなって 字「植」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, LOOKS, mixLimb, PALETTE, Person, Sweat, walk, type Expression } from '../sceneFigures'

const CHAR = '植'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.7
/** みきを つかんで ひっぱる */
const GRAB = 2.8
const PULL = 3.1
const STRAIGHT = 4.4
/** かがんで つちを かぶせる */
const BEND = 5.0
const PAT_END = 6.4
const INK = 7.3
const DONE = 10.7
const DURATION = 11.3

const GROUND = 96
/** なえの ねもと(2画目の した の はし) */
const BASE: readonly [number, number] = [30.6, 92]
/** 子どもの こし の x(ねもと の みぎ がわ) */
const KID_X = 45
const KID_HEIGHT = 44
/** かぜで かたむいた はじめの 角度(ひだり がわ へ) */
const LEAN = -8
/** みき を つかむ たかさ(ねもと から) */
const GRIP = 25
/** つち を かぶせる 手の 場所 */
const SOIL_HAND: readonly [number, number] = [34.5, 90]

const SOIL = '#8a5d3b'
const SOIL_DARK = '#6e4a2e'

/** なえ の かたむき(度)。ひっぱられて おこり、さいごに ふるっと ゆれて とまる */
function leanAt(t: number): number {
  const pulled = span(t, PULL, STRAIGHT, easeInOut)
  const settle = wave(t - STRAIGHT, 0.45) * 2.2 * during(t, STRAIGHT, STRAIGHT + 0.7, 0.05)
  return LEAN * (1 - pulled) + settle
}

/** なえ の みき の とちゅう の 点(かたむき a の とき ねもと から d の たかさ) */
function trunkPoint(a: number, d: number, side = 0): readonly [number, number] {
  const rad = (a * Math.PI) / 180
  return [BASE[0] + d * Math.sin(rad) + side * Math.cos(rad), BASE[1] - d * Math.cos(rad) + side * Math.sin(rad)]
}

/** なえ。みき(2画目)・えだ(1・3・4画目)・葉。かたむく じく は ねもと */
function Sapling({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const leaves = span(t, 0.5, 1.1)
  const a = leanAt(t)
  const sway = wave(t, 3.2) * 1.4
  return (
    <Layer rotate={a} origin={BASE}>
      <Layer scaleY={Math.max(0, grow)} scaleX={0.7 + 0.3 * Math.min(1, grow)} origin={BASE}>
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.6} />
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={2.4} />
        ))}
      </Layer>
      {/* 葉 は えだの 先 と みきの てっぺん。えだ の 先 が 少し 重くて、かたむくと しなって 見える */}
      <Canopy x={29} y={17} r={16} grow={leaves} sway={sway} />
      <Canopy x={42.5} y={33.5} r={8.5} grow={leaves} sway={sway} />
      <Canopy x={13} y={69} r={8.5} grow={leaves} sway={sway} />
      <Canopy x={41} y={52.5} r={7} grow={leaves} sway={sway} />
    </Layer>
  )
}

/** ねもと の つち。はじめ は あな、かぶせると もりあがる */
function Soil({ t }: SceneProps) {
  const heap = span(t, BEND + 0.2, PAT_END - 0.3, easeOut)
  // ぽんぽん と ならして 少し へこむ
  const pat = 1 - 0.1 * Math.abs(wave(t, 0.5)) * during(t, BEND + 1.1, PAT_END, 0.1)
  return (
    <>
      <ellipse cx={BASE[0]} cy={GROUND + 1.2} rx="9" ry="2.3" fill={SOIL_DARK} />
      <Layer scaleY={heap * pat} scaleX={0.55 + 0.45 * heap} origin={[BASE[0], GROUND + 2]}>
        <path d="M14.5 98.5 Q20 89.5 30.6 89 Q41.5 89.5 46.5 98.5 Z" fill={SOIL} />
        <path d="M20 96.5 Q25 91.5 31 91.5 Q27 93 24 97 Z" fill={SOIL_DARK} opacity="0.5" />
        <circle cx="38" cy="94.5" r="1" fill={SOIL_DARK} />
        <circle cx="25.5" cy="95" r="0.8" fill={SOIL_DARK} />
      </Layer>
    </>
  )
}

/** てから こぼれる つち。ねもと へ ぱらぱら おちる */
function Clods({ t }: SceneProps) {
  const show = during(t, BEND + 0.15, PAT_END - 0.5, 0.1)
  if (show <= 0) return null
  return (
    <g fill={SOIL} opacity={show}>
      {[0, 0.17, 0.34].map((offset, i) => {
        const p = ((t - BEND + offset) % 0.5) / 0.5
        return <circle key={offset} cx={37 - p * 3 + i * 1.2} cy={80 + p * 12} r={0.9 + (i % 2) * 0.4} />
      })}
    </g>
  )
}

/** 子どもの かお。こまる → ふんばる → にっこり → 大よろこび */
function faceAt(t: number): Expression {
  if (t < GRAB) return 'worried'
  if (t < STRAIGHT) return 'strain'
  if (t < BEND) return 'smile'
  if (t < PAT_END) return 'smile'
  return 'joy'
}

/** 主役の 子ども。ひだりむき。あるいてきて、つかんで、ひっぱって、かがんで、よろこぶ */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: 125, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const hang = { swing: 3, bend: 8 }
  const grabK = span(t, GRAB, GRAB + 0.3, easeOut)
  const bendK = span(t, BEND - 0.1, BEND + 0.4, easeInOut)
  const rise = span(t, PAT_END - 0.1, PAT_END + 0.4, easeInOut)
  const a = leanAt(t)
  // 手 は みき に ついて うごく(かたむき が なおる と 手 も 上がる)
  const near = trunkPoint(a, GRIP, 2.2)
  const far = trunkPoint(a, GRIP - 3, 2.2)
  const pat = Math.abs(wave(t, 0.5)) * 1.6 * during(t, BEND + 0.9, PAT_END, 0.1)
  const soilNear: readonly [number, number] = [SOIL_HAND[0], SOIL_HAND[1] - pat]
  const soilFar: readonly [number, number] = [SOIL_HAND[0] - 3.5, SOIL_HAND[1] + 0.5 - pat * 0.6]
  const armOf = (grip: readonly [number, number], soil: readonly [number, number]) =>
    mixLimb(mixLimb(mixLimb(hang, { to: [grip[0], grip[1]] }, grabK), { to: [soil[0], soil[1]] }, bendK), hang, rise)
  const walking = t < ARRIVE
  const pull = during(t, PULL, STRAIGHT, 0.2)
  // ひっぱる とき は うしろ へ のけぞり、かがむ とき は まえ へ
  const torso = -10 * pull + 20 * bendK * (1 - rise)
  const looking = during(t, STRAIGHT + 0.1, BEND, 0.15)
  const down = bendK * (1 - rise)
  const hop = Math.abs(wave(t - PAT_END, 0.5)) * 2.2 * during(t, PAT_END + 0.4, INK - 0.2, 0.1)
  const pose = walking
    ? { ...w.pose, torso: 5, head: 8 }
    : { leftArm: armOf(far, soilFar), rightArm: armOf(near, soilNear), torso: torso + (grabK < 1 ? 0 : 0), head: -12 * looking + 8 * down }
  return (
    <>
      <Person {...w} y={GROUND} look={LOOKS.boy} face={faceAt(t)} gazeY={-looking + down} lift={hop} pose={pose} />
      <Sweat t={t} x={KID_X + 1} y={GROUND - KID_HEIGHT + 3} show={during(t, WALK + 0.3, ARRIVE, 0.2) + during(t, PULL, STRAIGHT - 0.1, 0.15)} />
    </>
  )
}

/** かぜ で ひらひら とぶ 葉 (はじめ の こまった ようす を 出す) */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 1.2, ARRIVE + 0.8)
  if (p <= 0 || p >= 1) return null
  const x = 74 - p * 26 + Math.sin(p * 9) * 5
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${30 + p * 64}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

/** 小鳥 が とおくを とんで、なえが 立った あと、うれしそうに 見ていく */
function Songbird({ t }: SceneProps) {
  const p = span(t, STRAIGHT, INK + 0.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={12 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const glad = during(t, PAT_END + 0.2, INK, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Songbird t={t} />
        <Soil t={t} />
        <Sapling t={t} />
        <Clods t={t} />
        <FallingLeaf t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Kid t={t} />
          <Hearts t={t} x={KID_X - 4} y={GROUND - KID_HEIGHT - 4} show={glad * mix(t, PAT_END, PAT_END + 0.3, 0, 1)} />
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
    { at: 0, label: 'なえが 土から ぴょこんと 出る', sound: 'pop' },
    { at: WALK, label: 'こまった 子どもが あるいてくる' },
    { at: GRAB, label: 'みきを つかんで、ぐーっと ひっぱり おこす', sound: 'pop' },
    { at: STRAIGHT, label: 'まっすぐ 立った!' },
    { at: BEND, label: 'ねもとに 土を かぶせて、ぽんぽん と ならす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '植 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
