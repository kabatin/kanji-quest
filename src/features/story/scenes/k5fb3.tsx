/*
 * 徳(とく): まっすぐな 心で、こまった人を たすける。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(彳) … ひだりの「みち」。たすけに きた おとなが たつ みち(3画目 は おとなの からだの たて)
 *   4〜11画目    … まっすぐ 見て 気づく めと、たすけようと 手を さしのべる ところ(上の ほう)
 *   12〜14画目(心) … したの まるい ところ。おとなの むねに ともった「まごころ」と、
 *                  ふたりの あいだに ふわっと うかぶ ハート
 *   (絵の 点や 線を 字に ぴったり 合わせる ことは しない。おなじ あたりに 来れば よい)
 *
 * ながれ
 *   みちを 子が あるいてくる → 石に つまずいて ころぶ。いたくて ないてしまう
 *   → ひだりから おとなが あるいてくる。ないている 子に 気づいて「はっ」
 *   → むねに まごころが ともり、すぐ そばに ひざを ついて 手を さしだす
 *   → 子が その手を にぎって たちあがる。ふたりとも えがお、ハートが うかぶ
 *   → ほね が ひかって、絵が うすくなり、字「徳」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Hearts, HANG_ARM, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Rock, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '徳'

/** くぎり の時間(秒) */
/** 子が つまずいて ころぶ */
const FALL = 1.9
/** おとな が 子に 気づく */
const NOTICE = 2.3
/** おとな が あるきおわって ひざを つく */
const KNEEL = 3.3
/** 手を さしだす・にぎる */
const REACH = 3.9
const GRIP = 4.5
/** ふたり で たちあがる */
const RISE = 4.7
const INK = 6.9
const DONE = 9.6
const DURATION = 10.2

const GROUND = 96
/** 子の こし の x(ころんだ あと)と、おとな の こし の x */
const KID_X = 72
const HELPER_X = 44
/** ふたり の 手が あう ところ(すわっている とき・たったとき) */
const HAND_LOW: readonly [number, number] = [60, 83]
const HAND_UP: readonly [number, number] = [58, 71]

const KID_LOOK = { ...LOOKS.boy, top: '#f2a65a' }
const HELPER_LOOK = { ...LOOKS.man }

type Placed = Placement & { readonly face: Expression }

/** 主役の ひと: みちを あるいてきて、ころんだ 子に 気づき、ひざを ついて 手を さしだす */
function helperAt(t: number): Placed {
  const w = walk(t, { from: -16, to: HELPER_X, start: 0.3, end: KNEEL, build: 'adult', height: 58, armSwing: 20, step: 17 })
  const kneel = span(t, KNEEL, KNEEL + 0.45, easeInOut)
  const stand = span(t, RISE, RISE + 0.8, easeInOut)
  // ひざ を ついた かっこう から、ひきあげて まっすぐ 立つ
  const down = mixPose(posture('stand', 'right'), posture('kneel', 'right'), kneel * (1 - stand))
  const base = t < KNEEL ? w.pose : down
  // 手を さしだす。ひきあげる とき は 手を つないだ まま 高く
  const reach = span(t, REACH, REACH + 0.5, easeOut)
  const target = mixLimb({ to: HAND_LOW }, { to: HAND_UP }, stand)
  const leftArm = mixLimb(base.leftArm ?? HANG_ARM, target, reach)
  const face: Expression = t < NOTICE ? 'normal' : t < KNEEL + 0.3 ? 'surprised' : t < GRIP ? 'worried' : 'smile'
  return { ...w, y: GROUND, pose: { ...base, leftArm, head: t > NOTICE && t < RISE ? 8 : 0 }, face }
}

/** ころんで ないて いる 子: 手を にぎられて たちあがる(ずっと ひだりむき) */
function kidAt(t: number): Placed {
  const w = walk(t, { from: 118, to: 82, start: 0.3, end: FALL, build: 'child', height: 44 })
  const fall = span(t, FALL, FALL + 0.4, easeOut)
  const rise = span(t, RISE, RISE + 0.9, easeInOut)
  const sit = posture('sitFloor', 'left')
  const base = t < FALL ? w.pose : t < RISE ? mixPose(w.pose, sit, fall) : mixPose(sit, {}, rise)
  // つまずいて まえへ のめる → すわりこむ
  const tumble = Math.sin(span(t, FALL - 0.15, FALL + 0.4) * Math.PI) * 24
  const reach = span(t, REACH + 0.1, GRIP, easeOut)
  const target = mixLimb({ to: HAND_LOW }, { to: HAND_UP }, rise)
  const rightArm = mixLimb(base.rightArm ?? HANG_ARM, target, reach)
  const x = w.x + (KID_X - w.x) * fall
  const face: Expression = t < FALL ? 'smile' : t < FALL + 0.6 ? 'surprised' : t < GRIP ? 'cry' : t < RISE + 0.7 ? 'normal' : 'joy'
  return { ...w, x, y: GROUND, lean: tumble, pose: { ...base, rightArm }, face }
}

/** ころんだ 子を つまずかせる 石 */
function Stone({ t }: SceneProps) {
  return <Rock x={86} y={97} size={4.6} grow={span(t, 0, 0.4, backOut)} />
}

/** むねに ともる「まごころ」(心の しるし)。気づいた ところから ぽっと ひかる */
function HeartMark({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const on = span(t, NOTICE + 0.3, NOTICE + 0.9, backOut)
  if (on <= 0) return null
  const beat = 1 + wave(t, 0.9) * 0.08
  const s = Math.max(0, on) * beat
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r="5.2" fill={PALETTE.heart} opacity={0.22 + 0.1 * wave(t, 0.9)} />
      <path d="M0 3.2 C-5.6 -0.8 -3.2 -5.2 0 -2.4 C3.2 -5.2 5.6 -0.8 0 3.2 Z" fill={PALETTE.heart} />
    </g>
  )
}

/** ないている 子の ぽろぽろ なみだ(ころんで から 手を にぎる まで) */
function Tears({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, FALL + 0.5, GRIP, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#8ecbf5">
      {[0, 0.5].map((offset) => {
        const p = (((t + offset) % 1) + 1) % 1
        return <ellipse key={offset} cx={x - 1.5 - p * 1.5} cy={y + p * 7} rx="0.9" ry="1.3" opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const helper = helperAt(t)
  const kid = kidAt(t)
  const helperRig = personRig(helper)
  const kidRig = personRig(kid)
  const hh = helperRig.world.head
  const kh = kidRig.world.head
  // 手が あう あたり に ハート(にぎった あと)
  const join = mix(t, GRIP, RISE + 0.9, HAND_LOW[1], HAND_UP[1], easeInOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stone t={t} />
        <Person {...helper} look={HELPER_LOOK} />
        <HeartMark t={t} x={hh[0] + 3.2} y={hh[1] + 14} />
        <Notice x={hh[0] + 4} y={hh[1] - 8} r={7} show={during(t, NOTICE, NOTICE + 0.8, 0.15)} dir={1} />
        <Person {...kid} look={KID_LOOK} />
        <Tears t={t} x={kh[0] - 3} y={kh[1] + 1} />
        <Dust x={KID_X + 8} y={GROUND} p={span(t, FALL, FALL + 0.7)} />
        <Hearts t={t} x={58} y={join - 8} show={during(t, GRIP + 0.1, INK + 0.2, 0.3)} />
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
    { at: 0, label: 'みちを 子が あるいてくる', sound: 'pop' },
    { at: FALL, label: '石に つまずいて ころぶ。いたくて なく', sound: 'pop' },
    { at: NOTICE, label: 'おとな が 気づく。むねに まごころ' },
    { at: REACH, label: 'ひざを ついて 手を さしだす' },
    { at: RISE, label: '手を にぎって たちあがる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '徳 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
