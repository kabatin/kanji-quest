/*
 * 落(おちる): 秋風で 木の葉が ひらひら おちる。子どもの あたまに ひらり、かごに おさまる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 木の よこに のびた 大きな えだ(葉っぱが しげる えだ。艹 の よこ棒)
 *   2・3画目     … えだから たれた 2本の 小えだ(艹 の たて)
 *   4・5画目     … 子の うしろで 風に ふかれて とぶ 葉(水の しずく の ように ならぶ)
 *   6画目(ノ)   … 子の からだ(あたま から あし へ むかう ななめ)
 *   7〜9画目     … 風に のって おちてくる 葉の とおり道
 *   10〜12画目   … 葉が おさまる かご(口)
 *   ※ 絵は 字と だいたい 同じ場所・同じ むき。ぴったり では ない。
 *
 * ながれ
 *   秋の木が そだつ → 子どもが あるいてきて、木の下に とまる
 *   → ひゅう と 風。葉が ひらひら おちる → 子の あたまに 1まい ひらり、「えっ?」
 *   → 葉を つまんで にっこり → かごへ ぽとん。ほかの葉も かごに おちる
 *   → ほね が ひかって、絵が うすくなり、字「落」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, LOOKS, mixLimb, PALETTE, Person, personRig, shade, walk, Wind, type Expression, type Placement } from '../sceneFigures'

const CHAR = '落'

/** くぎり の時間(秒) */
const WALK_START = 0.8
const WALK_END = 2.3
/** 風が ふく */
const WIND = 2.4
/** 葉が あたまに のる */
const LAND = 4.0
/** 葉を つまむ */
const GRAB = 4.7
/** 葉を かごへ のばす → はなす */
const OFFER = 5.4
const DROP = 5.9
const INK = 6.9
const DONE = 10.0
const DURATION = 10.7

const GROUND = 96
/** 子の たちば */
const KID_X = 36
const KID_HEIGHT = 44
/** かご(口)。中心 と はば */
const BASKET_X = 62
const BASKET_Y = 88
const BASKET_W = 24
/** かごの ふち の 高さ(葉は ここへ おちる) */
const BASKET_RIM = 81

/** 秋の 葉の いろ */
const AUTUMN = ['#e8892f', '#d9532f', '#f0b43c'] as const
const TRUNK_X = 101

/** 木。みき が みぎはしに のびて、えだ が ひだりへ ひろがる。葉は 秋の色 */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const bough = span(t, 0.3, 0.9, backOut)
  const leaves = span(t, 0.6, 1.2, backOut)
  // 風の ときだけ えだ が ゆれる
  const gust = during(t, WIND, WIND + 4, 0.5)
  const sway = wave(t, 0.9) * 1.6 * gust + wave(t, 3.4) * 0.6
  return (
    <>
      <ellipse cx={TRUNK_X} cy="97.6" rx={11 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[TRUNK_X, 96]}>
        <path d={`M${TRUNK_X - 8} 97 Q${TRUNK_X - 3} 91 ${TRUNK_X - 3.6} 84 L${TRUNK_X + 3.6} 84 Q${TRUNK_X + 3} 91 ${TRUNK_X + 8} 97 Z`} fill={PALETTE.bark} />
        <path d={`M${TRUNK_X} 96 L${TRUNK_X} 20`} stroke={PALETTE.bark} strokeWidth="8" strokeLinecap="round" />
        <path d={`M${TRUNK_X - 1.4} 50 q1.4 5 0 11 M${TRUNK_X + 1.6} 68 q-1.4 5 0.2 10`} fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scaleX={bough} scaleY={bough} origin={[TRUNK_X, 24]} rotate={sway * 0.3}>
        {/* 1画目の えだ。みきまで つなぐ */}
        <path d={`M90 22.8 L${TRUNK_X} 24.5`} stroke={PALETTE.bark} strokeWidth="5.4" strokeLinecap="round" />
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={5.4} />
        {[2, 3].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={3.2} />
        ))}
      </Layer>
      {/* 秋の 葉の しげみ。えだに そって */}
      <Layer scale={leaves} origin={[60, 24]} rotate={sway}>
        {[
          [20, 21, 6.5, 0],
          [34, 15, 6, 1],
          [48, 20, 7, 2],
          [60, 17, 7, 0],
          [71, 10.5, 6, 1],
          [78, 18.5, 7, 2],
          [90, 17, 6.5, 0],
          [37, 33, 4.2, 2],
          [66, 33, 4.2, 1],
        ].map(([cx, cy, r, c]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill={shade(AUTUMN[c], 0.14)} />
            <circle cx={cx - r * 0.2} cy={cy - r * 0.25} r={r * 0.7} fill={AUTUMN[c]} />
          </g>
        ))}
      </Layer>
    </>
  )
}

/** ひらひら おちる 葉っぱ 1まい。から ある 1点 まで、ゆれながら */
function LeafShape({ x, y, angle, size = 1, color }: { readonly x: number; readonly y: number; readonly angle: number; readonly size?: number; readonly color: string }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)}) scale(${size})`}>
      <path d="M0 -3.6 Q3 0 0 3.6 Q-3 0 0 -3.6 Z" fill={color} stroke={shade(color, 0.25)} strokeWidth="0.5" />
      <path d="M0 -3 L0 3.4" stroke={shade(color, 0.25)} strokeWidth="0.4" strokeLinecap="round" />
    </g>
  )
}

/** おちてくる 葉の 位置。ゆれの はば は つくほど 小さく なる */
function flutter(t: number, start: number, dur: number, from: readonly [number, number], to: readonly [number, number], sway: number) {
  const p = span(t, start, start + dur)
  const amp = sway * (1 - p) * Math.min(1, p * 4)
  return {
    p,
    x: from[0] + (to[0] - from[0]) * easeInOut(p) + Math.sin(p * 11) * amp,
    y: from[1] + (to[1] - from[1]) * (p * 0.7 + p * p * 0.3),
    angle: Math.sin(p * 11 + 1) * 55 * (1 - p * 0.6) + 20,
  }
}

/** ほかの 葉。かごへ おちる もの と、地面へ おちる もの。風で ひだり へ ながれる */
const OTHER_LEAVES = [
  { start: 2.7, dur: 1.9, from: [74, 24], to: [58, 80], color: 0, sway: 5 },
  { start: 3.3, dur: 2.0, from: [48, 24], to: [18, 95.5], color: 1, sway: 6 },
  { start: 3.7, dur: 1.9, from: [86, 24], to: [70, 80.5], color: 2, sway: 5 },
  { start: 4.6, dur: 2.0, from: [64, 22], to: [87, 95], color: 0, sway: 5 },
  { start: 5.2, dur: 1.9, from: [34, 22], to: [8, 94.5], color: 2, sway: 5 },
  { start: 6.0, dur: 1.8, from: [58, 24], to: [64, 80], color: 1, sway: 4 },
] as const

function OtherLeaves({ t }: SceneProps) {
  return (
    <>
      {OTHER_LEAVES.map((leaf) => {
        if (t < leaf.start) return null
        const f = flutter(t, leaf.start, leaf.dur, leaf.from, leaf.to, leaf.sway)
        return <LeafShape key={leaf.start} x={f.x} y={f.y} angle={f.p >= 1 ? 80 : f.angle} size={0.9} color={AUTUMN[leaf.color]} />
      })}
    </>
  )
}

/** 子どもの からだ(場所・あるき・ポーズ)。うで は 頭の 葉 → かごへ */
function kidPlace(t: number): Placement & { readonly face: Expression; readonly gazeY: number } {
  const w = walk(t, { from: -16, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 16 })
  const walking = t < WALK_END
  const look = during(t, WIND + 0.3, LAND + 0.1, 0.2)
  const face: Expression = t < WIND + 0.3 ? 'normal' : t < LAND ? 'normal' : t < GRAB ? 'surprised' : t < DROP ? 'smile' : 'joy'
  return { ...w, y: GROUND, pose: walking ? w.pose : { head: -9 * look + (t >= GRAB ? 3 : 0), torso: t >= OFFER ? 4 : 0 }, face, gazeY: -look }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const base = kidPlace(t)
  const baseRig = personRig(base)
  const [hx, hy] = baseRig.world.head
  const headTop: readonly [number, number] = [hx, hy - baseRig.body.headR * baseRig.scale * 0.95]
  const basketIn: readonly [number, number] = [BASKET_X, BASKET_RIM - 1]

  // うで(この子の 左うで が てまえ): たらす → あたまの 葉へ → かごの ほうへ さし出す
  const hang = { swing: 3, bend: 8 }
  const toHead = span(t, LAND + 0.3, GRAB, easeInOut)
  const toBasket = span(t, GRAB + 0.3, OFFER, easeInOut)
  const holdPoint: readonly [number, number] = [headTop[0] + 2, headTop[1] + 1]
  const offerPoint: readonly [number, number] = [KID_X + 15, BASKET_RIM + 4]
  const reachTarget: readonly [number, number] = [mix(toBasket, 0, 1, holdPoint[0], offerPoint[0]), mix(toBasket, 0, 1, holdPoint[1], offerPoint[1])]
  const arm = t < LAND + 0.3 ? (t < WALK_END ? undefined : hang) : mixLimb(hang, { to: reachTarget }, toHead)
  const person = arm ? { ...base, pose: { ...base.pose, leftArm: arm } } : base
  const rig = personRig(person)
  const hand = rig.world.arms.left.end

  // 主役の 葉: おちる → あたまに のる → 手に もつ → かごへ
  const fall = flutter(t, WIND + 0.3, LAND - WIND - 0.3, [58, 24], headTop, 7)
  const dropP = span(t, DROP, DROP + 0.55, easeIn)
  let leafX = fall.x
  let leafY = fall.y
  let leafAngle = fall.angle
  if (t >= LAND) {
    leafX = headTop[0]
    leafY = headTop[1]
    leafAngle = 70
  }
  if (t >= GRAB + 0.1) {
    leafX = hand[0]
    leafY = hand[1]
    leafAngle = 30
  }
  if (t >= DROP) {
    leafX = hand[0] + (basketIn[0] - hand[0]) * easeOut(dropP)
    leafY = hand[1] + (basketIn[1] - hand[1]) * dropP
    leafAngle = 30 + dropP * 50
  }
  const catching = t >= GRAB + 0.1 && t < DROP
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const gust = during(t, WIND, WIND + 3.4, 0.4)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[9, 7]} />
        <Tree t={t} />
        <Wind t={t} x={100} y={32} show={gust * 0.8} dir={-1} reach={60} />
        <Layer opacity={span(t, BASKET_START, BASKET_START + 0.3)}>
          <Basket x={BASKET_X} y={BASKET_Y} width={BASKET_W} />
        </Layer>
        <Person {...person} look={LOOKS.girl} />
        <OtherLeaves t={t} />
        {t >= WIND + 0.3 && <LeafShape x={leafX} y={leafY} angle={leafAngle} size={catching ? 1.1 : 1.2} color={AUTUMN[0]} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** かごが あらわれる 時間 */
const BASKET_START = 0.9

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '秋の木が そだつ', sound: 'pop' },
    { at: WALK_START, label: '子どもが あるいてくる' },
    { at: WIND, label: '秋風 ひゅう。葉っぱが ひらひら おちる', sound: 'pop' },
    { at: LAND, label: 'あたまに 1まい ひらり' },
    { at: DROP, label: 'かごへ ぽとん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '落 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
