/*
 * 皮(かわ): おなかが すいた 女の子が、バナナの 皮を 手で ぺろんと むく。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … 女の子の せなか がわ(左) と、たれさがる 皮
 *   2画目(フ)   … 皮を つまんで ひく うで(上の よこ線)
 *   3画目(丨)   … バナナの へた と 実(まんなか の たて線)
 *   4画目       … バナナの 実 から ななめ下へ たれる 皮
 *   5画目       … 手で ひきおろした 長い 皮(右下へ のびる)
 *   (ぴったり では なく、だいたい 同じ 場所・向き)
 *
 * ながれ
 *   女の子が かごの バナナを 見つけて あるいてくる(おなかが ぐう)
 *   → バナナを とって、手に もつ
 *   → もう 一方の 手で 皮を つまみ、ぺろんと ひきおろす
 *   → 中から 白い 実が 出て 大よろこび(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「皮」が のこる
 *
 * 人は Person、あるきは walk。バナナ・皮は この場面で 描く(1回きりの 物)。
 * バナナは Person の held に わたして、てまえの 手 と むこうの 手 の あいだ に 描く。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Flower, Hearts, LOOKS, mixLimb, Person, personRig, Notice, Sigh, walk, type Limb } from '../sceneFigures'

const CHAR = '皮'

/** くぎり の時間(秒) */
const WALK_FROM = 0.3
const WALK_TO = 1.6
const NOTICE = 1.7
const PICK = 2.2
const LIFT = 2.8
const GRAB = 3.4
const PULL_FROM = 3.9
const PULL_TO = 5.1
const JOY = 5.2
const INK = 6.3
const DONE = 9.3
const DURATION = 10

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

const GROUND = 96
const KID_X = 38
const KID_HEIGHT = 56

/** バナナを 入れた かご */
const BASKET_AT: Pt = [64, 93]
/** かご の中の バナナ の 根もと(おしり)と かたむき */
const REST_BASE: Pt = [64, 89]
const REST_TILT = 24
/** 手に もったときの バナナ の 根もと */
const HELD_BASE: Pt = [58, 78]
/** バナナ の 長さ(根もと → へた) */
const BANANA_LEN = 28
const BANANA_BULGE = 5
const BANANA_W = 8.4
/** 皮を むき おわった ときの 手の いち(右下へ ひきおろす) */
const PULL_END: Pt = [71, 77]
/** 皮を むきはじめる ところ(へた の すぐ下)と、むき おわる ところ */
const PEEL_START_Y = HELD_BASE[1] - BANANA_LEN + 4
const PEEL_END_Y = HELD_BASE[1] - 15

const PEEL = '#f3cf45'
const PEEL_DARK = '#d4a62a'
const STEM = '#7d6a2e'
const FLESH = '#fff3c4'

const pullP = (t: number): number => span(t, PULL_FROM, PULL_TO, easeInOut)
const liftP = (t: number): number => span(t, PICK + 0.2, LIFT + 0.4, easeInOut)

/** バナナの 根もと と かたむき(かご → 手) */
function bananaPose(t: number): { readonly base: Pt; readonly tilt: number } {
  const k = liftP(t)
  return { base: lerpPt(REST_BASE, HELD_BASE, k), tilt: lerp(REST_TILT, 0, k) }
}

/** むいている 場所(皮が ここまで むけた)。まだ むいて いなければ へた の下 */
const peelY = (t: number): number => lerp(PEEL_START_Y, PEEL_END_Y, pullP(t))

/** 皮を つまんだ 手の いち。むき はじめ は へた のそば、むくと 右下へ */
function pullHand(t: number): Pt {
  const start: Pt = [HELD_BASE[0] + 1.5, PEEL_START_Y - 1]
  return lerpPt(start, PULL_END, pullP(t))
}

/** バナナの 中心線(根もと s=0 → へた s=1)。左へ ふくらむ ゆるい 三日月 */
function bananaPoint(bx: number, by: number, s: number): Pt {
  const top = by - BANANA_LEN
  const x = (1 - s) * (1 - s) * bx + 2 * (1 - s) * s * (bx - BANANA_BULGE) + s * s * (bx + 0.8)
  const y = (1 - s) * (1 - s) * by + 2 * (1 - s) * s * ((by + top) / 2) + s * s * (top + 1.5)
  return [x, y]
}

/** 中心線の s0〜s1 を 折れ線の 道すじ に する */
function bananaStroke(bx: number, by: number, s0: number, s1: number): string {
  return Array.from({ length: 9 }, (_, i) => {
    const [x, y] = bananaPoint(bx, by, lerp(s0, s1, i / 8))
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }).join(' ')
}

/** バナナ。むけた 上の ほう は 白い 実、むいた 皮は 2まい たれる */
function Banana({ t }: SceneProps) {
  const { base, tilt } = bananaPose(t)
  const [bx, by] = base
  const p = pullP(t)
  const peeled = p > 0
  const cutS = (by - peelY(t)) / BANANA_LEN
  const [cx, cy] = bananaPoint(bx, by, cutS)
  const hand = pullHand(t)
  // 皮の 1まいめ: 手に つままれて 右へ。2まいめ: おもさで 左へ たれる
  const strip1 = `M${cx.toFixed(2)} ${cy.toFixed(2)} Q${lerp(cx + 3, hand[0] - 4, p).toFixed(2)} ${lerp(cy, cy + 1, p).toFixed(2)} ${hand[0].toFixed(2)} ${hand[1].toFixed(2)}`
  const droop = span(p, 0.08, 0.5, easeOut)
  const strip2 = `M${cx.toFixed(2)} ${cy.toFixed(2)} Q${(cx - 5 * droop).toFixed(2)} ${(cy + 2 * droop).toFixed(2)} ${(cx - 7 * droop).toFixed(2)} ${(cy + 10 * droop).toFixed(2)}`
  const [tx, ty] = bananaPoint(bx, by, 1)
  const [rx, ry] = bananaPoint(bx, by, 0)
  return (
    <>
      <Layer rotate={tilt} origin={[bx, by]}>
        {peeled && <path d={bananaStroke(bx, by, cutS, 0.97)} fill="none" stroke={FLESH} strokeWidth={BANANA_W - 2.4} strokeLinecap="round" strokeLinejoin="round" />}
        <path d={bananaStroke(bx, by, 0, peeled ? cutS : 0.97)} fill="none" stroke={PEEL} strokeWidth={BANANA_W} strokeLinecap="round" strokeLinejoin="round" />
        <path d={bananaStroke(bx + 2.2, by - 0.5, 0.04, peeled ? cutS : 0.9)} fill="none" stroke={PEEL_DARK} strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
        <path d={`M${tx.toFixed(2)} ${(ty + 1).toFixed(2)} L${(tx + 0.6).toFixed(2)} ${(ty - 3).toFixed(2)}`} stroke={STEM} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx={rx} cy={ry + 0.4} r="1.6" fill={STEM} />
      </Layer>
      {peeled && (
        <>
          <path d={strip2} fill="none" stroke={PEEL_DARK} strokeWidth="4.2" strokeLinecap="round" />
          <path d={strip2} fill="none" stroke={PEEL} strokeWidth="3.2" strokeLinecap="round" />
          <path d={strip1} fill="none" stroke={PEEL_DARK} strokeWidth="4.6" strokeLinecap="round" />
          <path d={strip1} fill="none" stroke={PEEL} strokeWidth="3.6" strokeLinecap="round" />
        </>
      )}
    </>
  )
}

/** 女の子。あるいてきて、バナナを とり、皮を むく */
function kidAt(t: number) {
  const w = walk(t, { from: -12, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const { base, tilt } = bananaPose(t)
  // 手は バナナの 根もとの すこし上 を にぎる
  const grip: Pt = [base[0] - Math.sin((tilt * Math.PI) / 180) * 5, base[1] - Math.cos((tilt * Math.PI) / 180) * 5]
  const hang: Limb = { swing: 4, bend: 12 }
  const reachBasket = span(t, PICK, PICK + 0.4, easeInOut)
  const grab = span(t, GRAB, GRAB + 0.45, easeInOut)
  const nearArm: Limb = mixLimb(hang, { to: grip }, reachBasket)
  const farArm: Limb = mixLimb(hang, { to: pullHand(t) }, grab)
  const walking = t < WALK_TO
  const pose = walking ? w.pose : { leftArm: nearArm, rightArm: farArm, torso: lerp(0, 6, reachBasket * (1 - liftP(t))) , head: t < NOTICE ? 6 : 0 }
  const face = t < PICK ? (t < NOTICE ? 'worried' : 'sad') : t < PULL_FROM ? 'normal' : t < JOY ? 'strain' : 'joy'
  return { ...w, y: GROUND, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidAt(t)
  const head = personRig({ ...kid, build: 'child', height: KID_HEIGHT, facing: 'right' }).world.head
  const bounce = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const joy = span(t, JOY, JOY + 0.3)
  const flutter = span(t, 0.2, 3.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={14} y={97} grow={span(t, 0.2, 0.7)} sway={wave(t, 2.6) * 3} />
        <Flower x={96} y={98} color="#f7b6c8" grow={span(t, 0.4, 0.9)} sway={wave(t, 2.9) * 3} />
        <Bird x={104 - flutter * 90} y={14 + Math.sin(flutter * 6) * 3} t={t} flying={flutter < 1} size={0.9} />
        <Basket x={BASKET_AT[0]} y={BASKET_AT[1]} width={16} items={[PEEL, PEEL]} handle={false} />
        <Person
          {...kid}
          build="child"
          height={KID_HEIGHT}
          look={LOOKS.girl}
          held={<Banana t={t} />}
        />
        <Notice x={head[0] + 4} y={head[1] - 8} r={3} show={during(t, NOTICE, PICK + 0.1, 0.15)} dir={1} />
        <Sigh x={head[0] + 4} y={head[1] + 4} p={span(t, WALK_TO, PICK, easeOut)} show={during(t, WALK_TO, PICK, 0.2)} dir={1} />
        <Hearts t={t} x={head[0] + 6} y={head[1] - 8} show={joy * during(t, JOY, INK + 0.1, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bounce} origin={[54.5, 54.5]}>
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
    { at: 0, label: 'おなかが すいた 女の子', sound: 'pop' },
    { at: NOTICE, label: 'かごの バナナに きづく', sound: 'pop' },
    { at: LIFT, label: 'バナナを 手に もつ' },
    { at: PULL_FROM, label: '皮を つまんで ぺろんと むく', sound: 'pop' },
    { at: JOY, label: '白い 実が 出て 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '皮 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
