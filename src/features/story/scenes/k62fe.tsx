/*
 * 拾(ひろう): 木から おちた どんぐりを、子が 手で ひろって かごに あつめる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(扌) … ひろう 子の 手と からだ(2画目 = 子の からだ、3画目 = ななめ上へ のばした うで)
 *   4・5画目(人) … 木の しげみ(やね のように ひろがる)
 *   6画目(一)   … しげみの 下の ふち(どんぐりが おちはじめる ところ)
 *   7〜9画目(口) … どんぐりを ためる かご
 *
 * ながれ
 *   木が そだつ → かぜで どんぐりが ぽとぽと おちて じめんに ちらばる
 *   → 子が あるいてきて「わあ!」とびっくり → しゃがんで 1つずつ ひろい、かごに ぽとん
 *   → さいごの 1つを ひろって、うれしくて たかく かかげる
 *   → ほね が ひかって、絵が うすくなり、字「拾」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Canopy, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, walk, type Expression } from '../sceneFigures'

const CHAR = '拾'

/** くぎり の時間(秒) */
const FALL = 1.1
const WALK = 1.9
const NOTICE = 3.3
/** 1つめを ひろいはじめる。1つに かかる 時間は PICK_STEP */
const PICK = 3.6
const PICK_STEP = 0.9
const INK = 7.2
const DONE = 10.1
const DURATION = 10.7

const GROUND = 95
/** 子が たつ ところ(こし の x)。からだ が 2画目の あたりに のる */
const KID_X = 30
const KID_HEIGHT = 44
/** かご(口の 7〜9画目)。うしろに おく */
const BASKET = { x: 64, y: 80, width: 30 }
/** かごの 口の うえ(ひろった どんぐりを ここで はなす) */
const ABOVE_BASKET: readonly [number, number] = [49, 66]
/** かかげた手の さき(3画目の おわりの あたり) */
const PROUD: readonly [number, number] = [43, 50]

/** どんぐり。はじめに おちる 場所(しげみの 下) と、おちた さき(じめん) */
const ACORNS = [
  { from: [47, 41], to: [41, 94.5], at: 0.0 },
  { from: [60, 44], to: [47, 95.5], at: 0.35 },
  { from: [76, 42], to: [53, 94.8], at: 0.7 },
  { from: [88, 40], to: [75, 95.2], at: 0.25 },
  { from: [53, 42], to: [86, 95.4], at: 0.55 },
  { from: [70, 43], to: [93, 94.6], at: 0.95 },
] as const

function Acorn({ x, y, rotate = 0, size = 1 }: { readonly x: number; readonly y: number; readonly rotate?: number; readonly size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`}>
      <ellipse cx="0" cy="0.6" rx="1.7" ry="2.2" fill="#a8693a" />
      <path d="M-2.1 -0.6 Q0 -3.6 2.1 -0.6 Z" fill="#6f4426" />
      <path d="M0 -3 v-1" stroke="#6f4426" strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

function Oak({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const leaves = span(t, 0.3, 1.0)
  const sway = wave(t, 3.4) * 1.3
  const shake = during(t, FALL - 0.1, FALL + 1.4, 0.2) * wave(t, 0.22) * 2.2
  return (
    <>
      <ellipse cx="94" cy={GROUND + 1.6} rx={14 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[94, GROUND]}>
        <path d={`M86 ${GROUND + 1} Q92 ${GROUND - 6} 91 ${GROUND - 14} L90.5 36 L97.5 36 L97 ${GROUND - 14} Q97 ${GROUND - 6} 102 ${GROUND + 1} Z`} fill={PALETTE.bark} />
        <path d={`M91.6 62 q1.4 5 0 11 M95.6 74 q-1.2 5 0.2 10`} fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
        <path d="M91 52 Q82 48 76 38" fill="none" stroke={PALETTE.bark} strokeWidth="3.4" strokeLinecap="round" />
      </Layer>
      <Canopy x={68} y={24} r={30} grow={leaves} sway={sway + shake} />
    </>
  )
}

/** おちる どんぐり。かぜで しげみが ゆれて、ぽとぽと おちて はねる */
function Falling({ t, i }: { readonly t: number; readonly i: number }) {
  const a = ACORNS[i]
  const start = FALL + a.at
  const p = span(t, start, start + 0.55)
  if (t < start - 0.25) return null
  // おちる まえは しげみの かげに ぶらさがって ゆれる
  if (p <= 0) return <Acorn x={a.from[0]} y={a.from[1] + Math.sin(t * 20) * 0.4} />
  const x = a.from[0] + (a.to[0] - a.from[0]) * p
  const drop = p * p
  const y = a.from[1] + (a.to[1] - a.from[1]) * drop
  // ちゃくち の あとで ちいさく はねる
  const bounce = span(t, start + 0.55, start + 0.85)
  const hop = Math.sin(bounce * Math.PI) * 2.4
  return <Acorn x={x} y={y - hop} rotate={p * 220} />
}

/** どんぐりの いち。ひろわれる 3つ(0〜2)は てに もたれ、かごに おちる */
function acornSpot(t: number, i: number, hand: readonly [number, number]): { readonly x: number; readonly y: number; readonly show: boolean } {
  const a = ACORNS[i]
  const start = PICK + i * PICK_STEP
  const grab = span(t, start + 0.4, start + 0.42)
  const [gx, gy] = a.to
  if (grab <= 0) return { x: gx, y: gy, show: true }
  if (i === 2) return { x: hand[0], y: hand[1] + 0.8, show: true }
  const drop = span(t, start + 0.8, start + 1.15)
  if (drop <= 0) return { x: hand[0], y: hand[1] + 0.8, show: true }
  const x = ABOVE_BASKET[0] + drop * 6
  const y = ABOVE_BASKET[1] + drop * drop * 12
  return { x, y, show: drop < 0.95 }
}

/** ぜんぶの 流れを つなぐ 子の うごき */
function kidState(t: number) {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK, end: NOTICE, build: 'child', height: KID_HEIGHT })
  // しゃがむ度合い: ひろう たびに さがって、もどる
  let squat = 0
  for (let i = 0; i < 3; i++) {
    const s = PICK + i * PICK_STEP
    const down = span(t, s - 0.2, s + 0.3, easeInOut) - span(t, s + 0.45, s + 0.85, easeInOut)
    squat = Math.max(squat, down)
  }
  // いま ひろっている どんぐり(0,1,2)
  const idx = Math.min(2, Math.max(0, Math.floor((t - (PICK - 0.2)) / PICK_STEP)))
  const a = ACORNS[idx]
  const start = PICK + idx * PICK_STEP
  const reachDown = span(t, start - 0.1, start + 0.35, easeOut)
  const carry = span(t, start + 0.4, start + 0.8, easeInOut)
  const toPoint = idx === 2 ? PROUD : ABOVE_BASKET
  const release = idx === 2 ? 0 : span(t, start + 0.85, start + 1.1)
  const hang = { swing: 5, bend: 10 }
  const grabbing = mixLimb(hang, { to: a.to }, reachDown)
  const lifted = mixLimb(grabbing, { to: toPoint }, carry)
  const arm = mixLimb(lifted, hang, release)
  const base = t < NOTICE ? walking.pose : posture('stand', 'right')
  const pose = { ...mixPose(base, posture('squat', 'right'), squat * 0.9), leftArm: t < PICK - 0.3 ? (t < NOTICE ? walking.pose.leftArm : hang) : arm }
  const face: Expression = t < WALK ? 'normal' : t < NOTICE ? 'normal' : t < PICK - 0.4 ? 'surprised' : t < PICK + 3 * PICK_STEP - 0.3 ? 'smile' : 'joy'
  return { ...walking, y: GROUND, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidState(t)
  const hand = personRig({ ...kid, build: 'child', height: KID_HEIGHT, facing: 'right' }).world.arms.left.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const basketPop = span(t, 0.9, 1.4, backOut)
  const head = personRig({ ...kid, build: 'child', height: KID_HEIGHT, facing: 'right' }).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[16, 12]} />
        <Oak t={t} />
        <Layer scale={Math.max(0, basketPop)} origin={[BASKET.x, BASKET.y + 10]}>
          <Basket {...BASKET} handle={false} />
        </Layer>
        {ACORNS.map((_, i) => {
          if (i >= 3) return <Falling key={i} t={t} i={i} />
          const pickStart = PICK + i * PICK_STEP
          if (t < pickStart + 0.3) return <Falling key={i} t={t} i={i} />
          const spot = acornSpot(t, i, hand)
          return spot.show ? <Acorn key={i} x={spot.x} y={spot.y} rotate={i * 40} /> : null
        })}
        <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.girl} />
        <Notice x={head[0] + 1} y={head[1] - 9} r={4} show={during(t, NOTICE, NOTICE + 0.6, 0.12)} />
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
    { at: FALL, label: 'どんぐりが ぽとぽと おちる' },
    { at: WALK, label: '子が あるいてくる' },
    { at: NOTICE, label: 'わあ! どんぐりが いっぱい', sound: 'pop' },
    { at: PICK, label: 'ひとつずつ ひろって、かごへ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '拾 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
