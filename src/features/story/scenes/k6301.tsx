/*
 * 持(もつ): こどもが 手で おもい にもつを ぎゅっと もつ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(扌) … 手。にもつを つかんで もちあげる 手と うで(だいたい 左がわ)
 *   4〜9画目(寺)    … ずっしり おもい にもつ(ふろしき づつみ)。むすびめ と ふくらみ が 右がわ
 *   (字と ぴったり は 重ならない。人と にもつ の 形 を まもる ことを えらんだ)
 *
 * ながれ
 *   ふろしき づつみ が 道に おいて ある → 男の子が あるいてくる
 *   → むすびめ を つかんで 引っぱる…でも おもくて あがらない(あせ・ぐっと 力)
 *   → もういっかい! ぎゅっと にぎって ぐいっと もちあげる → にっこり
 *   → ほね が ひかって、絵が うすくなり、字「持」が のこる
 *
 * 人は Person、あるきは walk。にもつ は この 場面の 中で 描いて、手の 先に つける。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, personRig, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '持'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.5
const REACH = 2.5
const GRAB = 3.0
/** ぐっと ひく(まだ あがらない) */
const TRY = 3.1
const REST = 4.2
const LIFT = 4.8
const UP = 5.5
const INK = 6.8
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 38
const KID_HEIGHT = 44
/** にもつ(むすびめ)の おいてある ばしょ。ふくらみ は むすびめ の 下 */
const KNOT: readonly [number, number] = [53, 83.5]
/** もちあげた とき の 手 */
const HAND_UP: readonly [number, number] = [49, 71]
/** にもつ の おおきさ */
const BAG_W = 18
const BAG_H = 12

const FUROSHIKI = '#3f8fc4'
const FUROSHIKI_DARK = '#2f6f9c'
const FUROSHIKI_DOT = '#ffffff'

/** ふろしき づつみ。むすびめ(x, y)から 下へ ふくらむ。angle は ぶらさがって ゆれる 角度 */
function Bundle({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <Layer x={x} y={y} rotate={angle} origin={[0, 0]}>
      {/* ふくらみ(下が 地面に つく) */}
      <path d={`M-2.2 0.5 Q${-BAG_W * 0.62} 2 ${-BAG_W / 2} ${BAG_H * 0.7} Q${-BAG_W * 0.42} ${BAG_H + 1.2} 0 ${BAG_H + 1.2} Q${BAG_W * 0.42} ${BAG_H + 1.2} ${BAG_W / 2} ${BAG_H * 0.7} Q${BAG_W * 0.62} 2 2.2 0.5 Z`} fill={FUROSHIKI} />
      <path d={`M${BAG_W * 0.12} 3 Q${BAG_W * 0.42} 5 ${BAG_W * 0.44} ${BAG_H * 0.72} Q${BAG_W * 0.3} ${BAG_H + 0.6} 0 ${BAG_H + 1.2} Q${BAG_W * 0.3} ${BAG_H * 0.8} ${BAG_W * 0.12} 3 Z`} fill={FUROSHIKI_DARK} opacity="0.55" />
      {/* もよう の 点 */}
      <circle cx={-4} cy={5.2} r="0.9" fill={FUROSHIKI_DOT} />
      <circle cx={-1} cy={8.4} r="0.9" fill={FUROSHIKI_DOT} />
      <circle cx={3.2} cy={6} r="0.9" fill={FUROSHIKI_DOT} />
      {/* むすびめ の 2つの みみ */}
      <path d="M0 1 Q-3 -4.6 -7.4 -4 Q-5.4 -0.8 0 1.4 Z" fill={FUROSHIKI} />
      <path d="M0 1 Q3 -4.6 7.4 -3 Q5.6 -0.4 0 1.4 Z" fill={FUROSHIKI_DARK} />
      <circle cx="0" cy="1" r="1.5" fill={FUROSHIKI} />
    </Layer>
  )
}

/** 男の子の ばしょ と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  // ぐっと ひいて 力が はいる ゆれ
  const tugging = during(t, TRY, REST, 0.15)
  const tug = tugging * Math.abs(wave(t, 0.5))
  const lifting = span(t, LIFT, UP, easeInOut)
  // てまえ の うで(右むき では 左)で むすびめ を つかむ
  const down: Limb = { to: [KNOT[0], KNOT[1] - 1 + tug * 0.8] }
  const up: Limb = { to: HAND_UP }
  const reachK = span(t, REACH, GRAB, easeOut)
  const free: Limb = { swing: 4, bend: 8 }
  const arm = lifting > 0 ? mixLimb(down, up, lifting) : mixLimb(free, down, reachK)
  // まえに かがんで ひく → せなか を おこして もちあげる
  const bend = mix(t, REACH, GRAB, 0, 38, easeOut) * (1 - span(t, LIFT, UP, easeInOut)) + (tug * 6) * (1 - lifting)
  const face = t < REACH ? 'normal' : t < LIFT ? (tugging > 0 || t < TRY ? 'strain' : 'worried') : t < UP - 0.25 ? 'strain' : 'joy'
  return {
    ...walking,
    y: GROUND,
    face,
    look: LOOKS.boy,
    pose: t < REACH ? walking.pose : { ...walking.pose, leftArm: arm, rightArm: { swing: -12, bend: 14 }, torso: bend, head: -bend * 0.5, leftLeg: { swing: 6, bend: 12 }, rightLeg: { swing: -8, bend: 8 } },
  }
}

/** にもつ の いち と ゆれ。手が つかむまで は おいた まま、あとは 手に ぶらさがる */
function bundleAt(t: number, hand: readonly [number, number]): { readonly x: number; readonly y: number; readonly angle: number } {
  const holding = t >= GRAB
  const tug = during(t, TRY, REST, 0.15) * Math.abs(wave(t, 0.5))
  const swing = span(t, UP, UP + 0.3) * wave(t - UP, 1.1) * (1 - span(t, UP + 0.3, INK)) * 5
  if (!holding) return { x: KNOT[0], y: KNOT[1], angle: 0 }
  return { x: hand[0], y: hand[1] + 0.5, angle: tug * 2 + swing }
}

/** にもつ が ぽん と 出る とき の 小さな ほこり(あまり めだたせない) */
function Puff({ t }: SceneProps) {
  const p = span(t, 0.2, 0.7, easeOut)
  if (p <= 0 || p >= 1) return null
  return <ellipse cx={KNOT[0]} cy={GROUND - 1} rx={4 + p * 8} ry={1 + p} fill="#ffffff" opacity={0.35 * (1 - p)} />
}

/** 小鳥: ふろしき の ちかくに とまっていて、男の子が くると とんでいく */
function Songbird({ t }: SceneProps) {
  const leave = span(t, WALK_TO - 0.4, WALK_TO + 0.7, easeInOut)
  if (leave >= 1) return null
  const x = 78 + leave * 48
  const y = 88 - leave * 40 - Math.sin(leave * Math.PI) * 4
  return <Bird x={x} y={y} t={t} flying={leave > 0} facing="right" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const bag = bundleAt(t, hand)
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // にもつ は ぽん と 出る
  const pop = span(t, 0.1, 0.5, backOut)
  const bagNode = (
    <Layer scale={Math.max(0, pop)} origin={[KNOT[0], GROUND]}>
      {/* にもつ の かげ。もちあげると ちいさく なる */}
      <ellipse cx={bag.x} cy={GROUND + 0.8} rx={BAG_W * 0.52 * (1 - span(t, LIFT, UP) * 0.3)} ry="1.6" fill="#000000" opacity="0.12" />
      <Bundle x={bag.x} y={bag.y} angle={bag.angle} />
    </Layer>
  )
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Puff t={t} />
        <Songbird t={t} />
        <Person {...kid} held={bagNode} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, TRY + 0.2, REST, 0.2)} />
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
    { at: 0, label: 'みちに おもい にもつ', sound: 'pop' },
    { at: WALK_FROM, label: '男の子が あるいてくる' },
    { at: GRAB, label: 'むすびめ を つかんで ぐっと ひく', sound: 'pop' },
    { at: LIFT, label: 'ぎゅっと にぎって、もちあげた!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '持 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
