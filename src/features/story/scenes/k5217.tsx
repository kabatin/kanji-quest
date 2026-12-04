/*
 * 列(れつ): コックさんが ほねつきの お肉を 切りわけて、ずらりと ならべる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(歹) … ほねつきの 大きな お肉(ほね が 横に とおっている。左がわ の 大きな かたまり)
 *   5画目(丨)    … 切りわけられて ならんだ お肉と、コックさんが たかく かかげる ほうちょう の あたり
 *   6画目(刂)    … コックさんの ほうちょう(右がわ の 長い たて線)
 *   (字の 刂 = かたな。ほうちょう は 手 から まっすぐ たてに もつ)
 *
 * ながれ
 *   台所の カウンターに 大きな ほねつきの お肉が おかれる
 *   → コックさんが ほうちょう を もって あるいてくる → お肉の 大きさに びっくり、ちょっと こまる
 *   → えいっ、えいっ、えいっ と 3回 切る。切った お肉は ぽん と はねて、すこし ずつ ならぶ
 *   → ずらりと ならんだ お肉を 見て 大よろこび。ほうちょう を たかく かかげる
 *   → ほね が ひかって、絵が うすくなり、字「列」が のこる
 *
 * コックさんは 正面むき の Person(カウンターの むこうがわ で、足 は カウンターで かくれる)。
 * ほうちょう は 手の 場所(personRig)から 場面で 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Person, personRig, Room, Sweat, turnAround, walk, CLOTHES, type Limb, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '列'

/** くぎり の時間(秒) */
const MEAT_IN = 0.1
const WALK_FROM = 0.9
const TURN = 2.4
const WORRY = 2.9
/** 3回 切る(ほうちょう が いちばん下 に とどく しゅんかん) */
const CUTS: readonly number[] = [4.0, 4.9, 5.8]
const CHEER = 6.5
const INK = 7.3
const DONE = 10.2
const DURATION = 11

const FLOOR = 96
const COOK_X = 90
const COOK_HEIGHT = 66
const COUNTER_TOP = 73
/** お肉の かたまり(左はし・右はし・上・ほね の たかさ) */
const MEAT_LEFT = 12
const MEAT_RIGHT = 68
const MEAT_TOP = 54
const BONE_Y = 64
/** 切りわけた 1まいの あつさ(はば) */
const SLICE_W = 8
/** できた お肉が ならぶ ときの ずれ(切った じゅん)。ずらり と すきま を あけて ならぶ */
const SLICE_SHIFT: readonly number[] = [14, 11, 8]

/** ほうちょう の 長さ(手 から 先 まで)と、手の 高さ */
const KNIFE_BLADE = 17
const HAND_UP_Y = 36
const HAND_CUT_Y = 52

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** n番目 の 切りめ の x(お肉の 右から 切りとる) */
const cutLine = (n: number): number => MEAT_RIGHT - SLICE_W * (n + 1)
/** t までに 切った 回数 */
const cutsDone = (t: number): number => CUTS.filter((c) => t >= c).length

/** 手の 場所: ぶらさげている → 切るたび に たかく あげて ぐっと おろす */
function knifeHand(t: number): Pt {
  const rest: Pt = [COOK_X - 10, 58]
  const ready: Pt = [cutLine(0), HAND_UP_Y]
  let hand: Pt = lerpPt(rest, ready, span(t, WORRY + 0.3, CUTS[0] - 0.55, easeInOut))
  for (let i = 0; i < CUTS.length; i += 1) {
    const down: Pt = [cutLine(i), HAND_CUT_Y]
    const next: Pt = i + 1 < CUTS.length ? [cutLine(i + 1), HAND_UP_Y] : [COOK_X - 12, 40]
    if (t >= CUTS[i] - 0.55) {
      const drop = span(t, CUTS[i] - 0.2, CUTS[i], easeOut)
      const back = span(t, CUTS[i] + 0.1, i + 1 < CUTS.length ? CUTS[i + 1] - 0.55 : CHEER + 0.5, easeInOut)
      hand = t < CUTS[i] + 0.1 ? lerpPt([cutLine(i), HAND_UP_Y], down, drop) : lerpPt(down, next, back)
    }
  }
  return hand
}

/** たかく かかげる(さいご): 手が あがり、ほうちょう が 上むき に なる */
const raise = (t: number): number => span(t, CHEER, CHEER + 0.6, backOut)

function cookAt(t: number): Placement & { readonly face: 'smile' | 'surprised' | 'worried' | 'strain' | 'joy' } {
  const walking = walk(t, { from: COOK_X + 55, to: COOK_X, start: WALK_FROM, end: TURN - 0.05, build: 'adult', height: COOK_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const hand = knifeHand(t)
  const high = raise(t)
  const hold: Limb = { to: [lerp(hand[0], COOK_X - 13, high), lerp(hand[1], 38, high)], depth: 6 }
  const hang: Limb = { swing: 6, bend: 8 }
  // ひだりうで(画面の 右)は、切る間 カウンターに そえて、よろこぶ ときは ばんざい
  const leftHand: Limb = mixLimb({ to: [COOK_X + 13, 72], depth: 4 }, { to: [COOK_X + 14, 40], depth: 4 }, high)
  const pose: PersonPose = { rightArm: mixLimb(hang, hold, span(t, TURN + 0.3, WORRY + 0.3)), leftArm: mixLimb(hang, leftHand, span(t, TURN + 0.3, WORRY + 0.3)), torso: 0, head: 0 }
  const face = t < TURN ? 'smile' : t < WORRY ? 'surprised' : t < CUTS[0] - 0.7 ? 'worried' : t < CHEER ? 'strain' : 'joy'
  const base = { ...walking, ...(t < TURN ? { pose: walking.pose } : { ...turn, pose }), y: FLOOR }
  return { ...base, face }
}

/** コックの ぼうし(あたま の まんなか が 0,0、半径 1) */
const CHEF_HAT = (
  <g fill="#ffffff">
    <rect x="-0.86" y="-1.22" width="1.72" height="0.62" rx="0.12" fill="#f1efe9" />
    <circle cx="-0.52" cy="-1.5" r="0.52" />
    <circle cx="0" cy="-1.82" r="0.62" />
    <circle cx="0.52" cy="-1.5" r="0.52" />
  </g>
)

/** 台所: カウンター(上の 面 と 正面) */
function Counter({ opacity }: { readonly opacity: number }) {
  return (
    <g opacity={opacity}>
      <rect x="-2" y={COUNTER_TOP + 3} width="113" height={FLOOR + 6 - COUNTER_TOP - 3} fill="#c58b57" />
      <rect x="-2" y={COUNTER_TOP + 3} width="113" height="2" fill="#a9703f" />
      <path d={`M-2 ${COUNTER_TOP + 12} H111 M-2 ${COUNTER_TOP + 20} H111`} stroke="#b57b49" strokeWidth="0.8" fill="none" />
      <rect x="-2" y={COUNTER_TOP} width="113" height="3.2" rx="1" fill="#ecd3a6" />
      <rect x="-2" y={COUNTER_TOP + 2.4} width="113" height="0.8" fill="#d6b883" />
    </g>
  )
}

const BONE = { fill: '#fffdf4', stroke: '#d9c7a0', strokeWidth: 0.6 }

/** ほねつきの お肉(かたまり)。ほね は 左へ とびだして、ふしぶし が まるい */
function MeatBlock({ right }: { readonly right: number }) {
  const w = right - MEAT_LEFT
  return (
    <>
      <rect x="4" y={BONE_Y - 2} width={right - 4} height="4" rx="2" {...BONE} />
      <circle cx="4.2" cy={BONE_Y - 2.6} r="3" {...BONE} />
      <circle cx="4.2" cy={BONE_Y + 2.6} r="3" {...BONE} />
      <path d={`M${MEAT_LEFT} ${COUNTER_TOP + 0.5} V${MEAT_TOP + 8} Q${MEAT_LEFT} ${MEAT_TOP} ${MEAT_LEFT + 8} ${MEAT_TOP} H${MEAT_LEFT + w - 3} Q${right} ${MEAT_TOP} ${right} ${MEAT_TOP + 5} V${COUNTER_TOP + 0.5} Z`} fill="#e0605a" />
      <path d={`M${MEAT_LEFT + 2} ${MEAT_TOP + 8} Q${MEAT_LEFT + 2} ${MEAT_TOP + 2.4} ${MEAT_LEFT + 9} ${MEAT_TOP + 2.4} H${right - 3} Q${right - 1} ${MEAT_TOP + 2.4} ${right - 1} ${MEAT_TOP + 5} V${MEAT_TOP + 6} H${MEAT_LEFT + 2} Z`} fill="#f6c9c0" />
      <path d={`M${MEAT_LEFT + 2} ${COUNTER_TOP + 0.5} V${COUNTER_TOP - 5} H${right - 1} V${COUNTER_TOP + 0.5} Z`} fill="#c4443f" />
      <rect x={MEAT_LEFT + 2} y={BONE_Y - 1.6} width={Math.max(0, w - 3)} height="3.2" rx="1.6" {...BONE} />
    </>
  )
}

/** 切りわけた 1まい(まるい ほね の 切り口 つき) */
function Slice({ left, tilt }: { readonly left: number; readonly tilt: number }) {
  const cx = left + SLICE_W / 2
  const top = MEAT_TOP + 3
  return (
    <Layer rotate={tilt} origin={[cx, COUNTER_TOP]}>
      <rect x={left} y={top} width={SLICE_W} height={COUNTER_TOP + 0.5 - top} rx="3" fill="#f6c9c0" />
      <rect x={left + 1} y={top + 1} width={SLICE_W - 2} height={COUNTER_TOP - top - 1} rx="2.2" fill="#e0605a" />
      <circle cx={cx} cy={BONE_Y} r="1.9" fill="#fffdf4" stroke="#d9c7a0" strokeWidth="0.6" />
    </Layer>
  )
}

/** カウンターの 上の お肉 ぜんぶ(かたまり と 切りわけた お肉) */
function Meat({ t }: SceneProps) {
  const pop = span(t, MEAT_IN, MEAT_IN + 0.7, backOut)
  const right = MEAT_RIGHT - SLICE_W * cutsDone(t)
  return (
    <Layer scaleY={Math.max(0, pop)} scaleX={0.7 + 0.3 * Math.min(1, pop)} origin={[40, COUNTER_TOP]}>
      <MeatBlock right={right} />
      {CUTS.map((cut, i) => {
        if (t < cut) return null
        const left = cutLine(i) + 0 + SLICE_SHIFT[i] * span(t, cut + 0.05, cut + 0.5, easeOut)
        // 切られて ぽん と たおれかけ、すぐ もどる
        const tilt = Math.sin(span(t, cut + 0.02, cut + 0.5) * Math.PI) * -9
        return <Slice key={cut} left={left} tilt={tilt} />
      })}
    </Layer>
  )
}

/** ほうちょう: 手の まえ から たてに のびる。手 の しるしの 上に かさねる */
function Knife({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)})`}>
      <rect x="-5.2" y="-1.4" width="7.2" height="2.8" rx="1.2" fill="#8c5b3c" />
      <path d={`M1.2 -1.9 H${KNIFE_BLADE - 1} Q${KNIFE_BLADE + 1.2} -1.4 ${KNIFE_BLADE + 0.4} 1.2 Q${KNIFE_BLADE - 0.4} 2.2 ${KNIFE_BLADE - 2} 2.2 H1.2 Z`} fill="#dfe6ec" />
      <path d={`M1.2 0.4 H${KNIFE_BLADE - 1} L${KNIFE_BLADE - 2} 2.2 H1.2 Z`} fill="#b9c4cf" />
      <rect x="0.6" y="-2" width="1.2" height="4.4" rx="0.4" fill="#8a96a3" />
    </g>
  )
}

/** 切った しゅんかん の ざくっ という きらめき */
function Chop({ t }: SceneProps) {
  const show = CUTS.reduce((m, c) => Math.max(m, during(t, c - 0.03, c + 0.3, 0.08)), 0)
  if (show <= 0) return null
  const at = CUTS.filter((c) => t >= c - 0.03).length
  const x = cutLine(Math.max(0, at - 1)) + 1
  return (
    <g opacity={show} stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round">
      <path d={`M${x - 6} ${COUNTER_TOP - 5} l-3 -3 M${x + 6} ${COUNTER_TOP - 6} l3 -3 M${x} ${COUNTER_TOP - 12} v-4`} fill="none" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const cook = cookAt(t)
  const rig = personRig(cook)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  // ほうちょう は 手から ま下へ。かかげる ときは 上向き に まわる
  const angle = mix(t, CHEER, CHEER + 0.6, 90, 270, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const knifeOut = t >= WALK_FROM - 0.2
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={90} window={[8, 12, 30, 24]} />
        <Layer opacity={span(t, WALK_FROM - 0.3, WALK_FROM)}>
          <Person {...cook} look={{ ...LOOKS.boy, hairStyle: 'short', top: CLOTHES.white.top, bottom: '#3b4a73' }} headwear={CHEF_HAT} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 4} show={during(t, WORRY, WORRY + 0.9, 0.2)} dir={1} />
          <Hearts t={t} x={head[0] - 10} y={head[1] - 4} show={during(t, CHEER + 0.2, INK + 0.4, 0.3)} />
        </Layer>
        <Counter opacity={span(t, 0, 0.4)} />
        <Meat t={t} />
        {knifeOut && (
          <Layer opacity={span(t, WALK_FROM - 0.2, WALK_FROM + 0.1)}>
            <Knife x={hand[0]} y={hand[1]} angle={angle} />
          </Layer>
        )}
        <Chop t={t} />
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
    { at: 0, label: 'ほねつきの お肉が おかれる', sound: 'pop' },
    { at: WALK_FROM, label: 'コックさんが ほうちょう を もって くる' },
    { at: WORRY, label: '大きな お肉に びっくり' },
    { at: CUTS[0], label: 'えいっ と 切る', sound: 'pop' },
    { at: CUTS[2], label: '3回 切って ずらりと ならぶ', sound: 'pop' },
    { at: CHEER, label: 'できた! と ほうちょう を かかげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '列 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
