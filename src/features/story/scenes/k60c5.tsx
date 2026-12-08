/*
 * 情(なさけ・こころ): けんかした ともだちと なかなおり。こころが あおぞらみたいに すっきり。
 *
 * ほね(画と絵の対応)
 *   1・2画目(りっしんべん の 2つの てん) … 左の 子の むねの あたり(こころ)。なかなおりの ハート が うかぶ ところ
 *   3画目(丨)     … 左の 子の からだ(あたま から あし まで)
 *   4〜7画目(青の 上) … はれた 空と、のびた 手(よこの 線)
 *   8〜11画目(青の 下) … 右の 子の からだ と、にぎった 手
 *   (だいたい 同じ 場所・同じ 向き。字と ぴったり は 重ならない)
 *
 * ながれ
 *   くもり空の 下で、女の子と 男の子が けんか。ぷいっと うしろを むく
 *   → 男の子が さびしく なって ためいき → ふりかえって、女の子へ あるいていく
 *   → 「ごめんね」と おじぎ → 女の子が ふりむいて、にっこり → あくしゅ
 *   → くもりが はれて 青空、ハートが うかぶ → ほね が ひかって、絵が うすくなり、字「情」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Sigh, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '情'

/** くぎり の時間(秒) */
const SAD = 2.1
const TURN_B = 2.7
const WALK_B = 3.0
const ARRIVE = 4.6
const BOW = 4.7
const RISE = 5.5
const TURN_A = 5.6
const SHAKE = 6.2
const CLEAR = 6.0
const INK = 7.6
const DONE = 10.9
const DURATION = 11.5

const GROUND = 96
const HEIGHT = 44
/** 女の子(左)の こし の x。からだ が 3画目の あたりに のる */
const A_X = 27
/** 男の子が ついて とまる x */
const B_STOP = 56
/** あくしゅの 手の 場所。ふたりの まんなか、むねの たかさ */
const HAND: readonly [number, number] = [41.5, 74]

const HANG: PersonPose = { rightArm: { swing: 6, bend: 30 }, leftArm: { swing: 6, bend: 30 }, head: -3 }

/** あくしゅ: ひじを まげた うで が まんなか へ のびる */
function reachHand(t: number, hang: PersonPose['rightArm']) {
  const k = span(t, SHAKE, SHAKE + 0.5, easeInOut)
  const shake = wave(t - SHAKE, 0.45) * 1.3 * span(t, SHAKE + 0.5, SHAKE + 0.7)
  return mixLimb(hang ?? { swing: 6, bend: 30 }, { to: [HAND[0], HAND[1] + shake] }, k)
}

/** 女の子(主役の ともだち): ぷいっと そっぽ → ふりむいて にっこり */
function girlAt(t: number): Placement & { readonly face: Expression } {
  const turn = t >= TURN_A ? turnAround(t, TURN_A, 'left', 'right') : { facing: 'left' as const }
  const face: Expression = t < TURN_A ? 'angry' : t < SHAKE ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - 7.0, 0.5)) * 1.8 * during(t, 6.9, 7.5, 0.1)
  const pose: PersonPose = { ...HANG, head: t < TURN_A ? -3 : 0, rightArm: HANG.rightArm, leftArm: reachHand(t, HANG.leftArm) }
  return { x: A_X, y: GROUND, build: 'child', height: HEIGHT, lift: hop, pose, ...turn, face }
}

/** 男の子(主役): けんか → さびしい → あやまりに いく → ほっとして よろこぶ */
function boyAt(t: number): Placement & { readonly face: Expression } {
  const walking = walk(t, { from: 92, to: B_STOP, start: WALK_B, end: ARRIVE, build: 'child', height: HEIGHT, step: HEIGHT * 0.38, armSwing: 14 })
  const turn = t >= TURN_B ? turnAround(t, TURN_B, 'right', 'left') : { facing: 'right' as const }
  const bow = span(t, BOW, BOW + 0.5, easeInOut) - span(t, RISE, RISE + 0.4, easeInOut)
  const walked = t >= WALK_B && t < ARRIVE
  const sulk = t < SAD ? 0 : mix(t, SAD, SAD + 0.4, 0, 1, easeOut)
  const face: Expression = t < SAD ? 'angry' : t < WALK_B ? 'sad' : t < RISE ? 'worried' : t < SHAKE ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - 7.0, 0.5)) * 1.8 * during(t, 6.9, 7.5, 0.1)
  const idle: PersonPose = { ...HANG, torso: bow * 18 + sulk * 4, head: -3 + sulk * 8 + bow * 6, rightArm: reachHand(t, HANG.rightArm), leftArm: HANG.leftArm }
  return { ...walking, ...(t < TURN_B ? {} : turn), y: GROUND, lift: hop, pose: walked ? { ...walking.pose, head: 6 } : idle, face }
}

/** 女の子と 男の子の あいだ に うかぶ ハートの 場所 */
const HEART_AT: readonly [number, number] = [42, 48]

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const girl = girlAt(t)
  const boy = boyAt(t)
  const girlHead = personRig(girl).world.head
  const boyHead = personRig(boy).world.head
  // 空: くもり → はれる
  const clear = span(t, CLEAR, CLEAR + 1.2, easeInOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const pop = Math.max(0, backOut(span(t, 0, 0.5)))
  const flyP = span(t, 6.6, 8.6)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={1 - clear} />
        <Layer opacity={Math.min(1, pop)}>
          <Person {...girl} look={LOOKS.girl} />
          <Person {...boy} look={LOOKS.boy} />
        </Layer>
        {/* けんか中: ふたりの あたまの うえの「ぷんぷん」 */}
        <Notice x={girlHead[0] + 5} y={girlHead[1] - 9} r={3.2} show={during(t, 0.5, SAD + 0.2, 0.2)} dir={1} />
        <Notice x={boyHead[0] - 5} y={boyHead[1] - 9} r={3.2} show={during(t, 0.5, SAD, 0.2)} dir={-1} />
        {/* さびしくなって ためいき */}
        <Sigh x={boyHead[0] + 4} y={boyHead[1] + 5} p={span(t, SAD + 0.1, WALK_B + 0.3, easeOut)} show={during(t, SAD + 0.1, WALK_B + 0.3, 0.2)} dir={1} />
        {/* なかなおり の ハート(こころ) */}
        <Hearts t={t} x={HEART_AT[0]} y={HEART_AT[1]} show={during(t, SHAKE + 0.2, INK + 0.2, 0.3)} />
        {flyP > 0 && flyP < 1 && <Bird x={112 - flyP * 130} y={20 + Math.sin(flyP * 5) * 4} t={t} flying />}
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
    { at: 0, label: 'くもり空。ふたりが けんか', sound: 'pop' },
    { at: SAD, label: '男の子は さびしく なる' },
    { at: WALK_B, label: 'あやまりに あるいていく' },
    { at: BOW, label: '「ごめんね」', sound: 'pop' },
    { at: TURN_A, label: '女の子が ふりむいて にっこり' },
    { at: SHAKE, label: 'あくしゅ。空が はれる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '情 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
