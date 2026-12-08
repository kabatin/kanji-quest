/*
 * 孝(こう): こどもが、おじいちゃんを 下から ささえて、いっしょに あるく。
 *
 * ほね(画と絵の対応)
 *   1・2・3・4画目(耂) … おじいちゃん(おとしより)。あたま から どう の あたり(だいたい)
 *   5・6・7画目(子)   … おじいちゃんを 下から ささえる こども
 *   (字と ぴったり は 重ならない。人の 形を ゆがめない ほうを えらんだ)
 *
 * ながれ
 *   つかれた おじいちゃんが ふうふう あるいてきて、立ちどまり よろよろ する
 *   → むこうから 来た こどもが 気づいて かけよる(「はっ」)
 *   → おじいちゃんの うでを 下から そっと ささえる → おじいちゃんは ほっと にっこり
 *   → ふたりで ならんで ゆっくり あるく(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「孝」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。
 * こどもの 手は、おじいちゃんの うでの 下(personRig で 場所を もらう)へ とどかせる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Sigh, Sweat, Tree, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '孝'

/** くぎり の時間(秒) */
const ELDER_WALK_FROM = 0.5
const ELDER_STOP = 3.3
const KID_FROM = 2.0
const KID_ARRIVE = 3.9
const KID_TURN = 4.0
const SUPPORT = 4.3
const TOGETHER = 5.4
const TOGETHER_END = 7.2
const INK = 7.6
const DONE = 10.9
const DURATION = 11.8

const ELDER_GROUND = 95
const KID_GROUND = 98
const ELDER_HEIGHT = 54
const KID_HEIGHT = 44
/** おじいちゃんが とまる x、いっしょに あるいた あとの x */
const ELDER_STOP_X = 34
const ELDER_END_X = 52
/** こどもは おじいちゃんの すこし まえ(右) に ならぶ */
const KID_GAP = 15

const HANG: Limb = { swing: 4, bend: 8 }
/** おじいちゃんが 手を かして もらう うで(ひじを まげて まえへ) */
const ELDER_SUPPORTED: Limb = { swing: 16, bend: 62 }

/** おじいちゃん。ふうふう あるき、立ちどまって よろよろ、ささえて もらって ほっと */
function elderAt(t: number): PersonProps {
  const first = walk(t, { from: -16, to: ELDER_STOP_X, start: ELDER_WALK_FROM, end: ELDER_STOP, build: 'elder', height: ELDER_HEIGHT, armSwing: 8 })
  const second = walk(t, { from: ELDER_STOP_X, to: ELDER_END_X, start: TOGETHER, end: TOGETHER_END, build: 'elder', height: ELDER_HEIGHT, armSwing: 8 })
  const w = t >= TOGETHER ? second : first
  // 立ちどまると よろよろ(ささえられると おさまる)
  const wobble = wave(t, 1.1) * 4 * during(t, ELDER_STOP, SUPPORT + 0.5, 0.2)
  const k = span(t, SUPPORT + 0.2, SUPPORT + 0.8, easeInOut)
  const walkLeft = w.pose.leftArm ?? HANG
  const rested = t >= ELDER_STOP && t < SUPPORT ? { swing: -6, bend: 20 } : walkLeft
  const leftArm = mixLimb(rested, ELDER_SUPPORTED, k)
  const face = t >= TOGETHER ? 'joy' : t >= SUPPORT + 0.5 ? 'smile' : 'worried'
  return {
    ...w,
    y: ELDER_GROUND,
    look: LOOKS.elder,
    lean: wobble,
    face,
    pose: { ...w.pose, leftArm },
  }
}

/** こども。むこうから あるいてきて、ふりむき、おじいちゃんの うでを 下から ささえる */
function kidAt(t: number, support: readonly [number, number]): PersonProps {
  const first = walk(t, { from: 126, to: ELDER_STOP_X + KID_GAP, start: KID_FROM, end: KID_ARRIVE, build: 'child', height: KID_HEIGHT, step: 14 })
  const second = walk(t, { from: ELDER_STOP_X + KID_GAP, to: ELDER_END_X + KID_GAP, start: TOGETHER, end: TOGETHER_END, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const w = t >= TOGETHER ? second : first
  const turn = turnAround(t, KID_TURN, 'left', 'right')
  const k = span(t, SUPPORT, SUPPORT + 0.55, easeInOut)
  const reach: Limb = { to: support }
  const leftArm = t < SUPPORT ? (w.pose.leftArm ?? HANG) : mixLimb(w.pose.leftArm ?? HANG, reach, k)
  const face = t >= TOGETHER ? 'joy' : t >= SUPPORT + 0.5 ? 'smile' : t >= 2.7 ? 'worried' : 'normal'
  return {
    ...w,
    ...(t >= KID_TURN ? turn : {}),
    y: KID_GROUND,
    look: LOOKS.boy,
    face,
    pose: { ...w.pose, leftArm },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const elder = elderAt(t)
  const elderRig = personRig(elder).world.arms.left
  // うでの 下(ひじ と 手 の あいだ の 少し 下)
  const support: readonly [number, number] = [(elderRig.mid[0] + elderRig.end[0]) / 2, (elderRig.mid[1] + elderRig.end[1]) / 2 + 3]
  const kid = kidAt(t, support)
  const elderHead = personRig(elder).world.head
  const kidHead = personRig(kid).world.head
  const grow = span(t, 0, 0.6, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree x={100} y={92} height={44} grow={grow} sway={wave(t, 3.2) * 1.2} />
        <Layer opacity={span(t, ELDER_WALK_FROM - 0.2, ELDER_WALK_FROM + 0.1)}>
          <Person {...elder} />
        </Layer>
        <Person {...kid} opacity={span(t, KID_FROM - 0.1, KID_FROM + 0.1)} />
        <Sweat t={t} x={elderHead[0] - 7} y={elderHead[1] - 4} show={during(t, ELDER_STOP - 0.5, SUPPORT + 0.3, 0.2)} />
        <Sigh x={elderHead[0] - 5} y={elderHead[1] + 5} p={span(t, ELDER_STOP + 0.2, ELDER_STOP + 1, easeOut)} show={during(t, ELDER_STOP + 0.2, ELDER_STOP + 1, 0.2)} />
        <Notice x={kidHead[0] - 2} y={kidHead[1] - 9} r={3} show={during(t, 2.5, 3.2, 0.1)} />
        <Hearts t={t} x={(elderHead[0] + kidHead[0]) / 2} y={Math.min(elderHead[1], kidHead[1]) - 8} show={during(t, TOGETHER + 0.4, INK, 0.3)} />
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
    { at: 0, label: 'みちが ある', sound: 'pop' },
    { at: ELDER_WALK_FROM, label: 'つかれた おじいちゃんが あるいてくる' },
    { at: 2.7, label: 'こどもが 気づく', sound: 'pop' },
    { at: ELDER_STOP, label: '立ちどまって よろよろ する' },
    { at: SUPPORT, label: 'こどもが 下から そっと ささえる' },
    { at: TOGETHER, label: 'ふたりで いっしょに あるく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '孝 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
