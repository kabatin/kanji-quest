/*
 * 導(みちびく): まいごの 子の 手を ひいて、おうちまでの 道を あんない する。
 *
 * ほね(画と絵の対応)
 *   道(みち) = 1〜12画目 … 子が かえる おうちの まわり と、おうちへ つづく 道
 *     1・2画目(ハ) … おうちの けむり(えんとつ)
 *     3〜9画目     … おうちの やね・まど(おうちの かたち)
 *     10〜12画目   … おうちへ つづく 道(12画目 の 長い 線 が 道)
 *   寸(て) = 13・14・15画目 … 手を つなぐ ところ
 *     13画目 … おとなの うで と 子の うで(よこに つながる)
 *     14画目 … 子の からだ(下へ)
 *     15画目 … おとなの 足もと の ちかく
 *   (まいごの 絵 が 字に ぴったり 重なる ことは ない。だいたい 同じ 場所 の 物 として 見せる)
 *
 * ながれ
 *   むこうに おうちが 見える → 女の子が ひとり しゃがんで 泣いている(「?」)
 *   → おとなの 人が あるいてきて、「はっ」と 気づく
 *   → 手を さしのべる と、子は おどろいて 顔を あげ、その 手を にぎって 立つ
 *   → 手を つないだ まま、おうちへ つづく 道を ならんで あるく(子の 顔が にっこり に かわる)
 *   → ほね が ひかって、絵が うすくなり、字「導」が のこる
 *
 * 人は Person。あるきは walk、しゃがむ・立つ は posture、ふりむきは turnAround。
 * 手を つなぐ ところは 2人の 手先 を 同じ 点 に して、うで の 長さ は かえない。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, House, LOOKS, mixLimb, mixPose, Notice, Path, Person, personRig, posture, Question, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '導'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const NOTICE = 2.8
/** 手を さしのべて、子が 立ち、手を にぎる */
const REACH = 3.1
const GRASP = 3.9
const TURN = 4.0
const WALK = 4.3
const WALK_END = 6.5
const INK = 6.9
const DONE = 9.9
const DURATION = 10.8

const GROUND = 96
const CHILD_HEIGHT = 44
const ADULT_HEIGHT = 58
/** 子が しゃがんで いる x と、おとなが 立ち止まる x */
const CHILD_X = 64
const ADULT_STOP_X = 40
/** あるいて いく あいだに すすむ きょり */
const GO = 16
/** てを つなぐ 高さ(地面 から) */
const HAND_Y = 73
const KID_LOOK = LOOKS.girl

type Pt = readonly [number, number]

/** おうちと、そこへ つづく 道 */
function Home({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  const smoke = ((t * 0.5) % 1)
  return (
    <>
      <Path near={[66, 108, 18]} far={[95, 82, 4]} bend={0.05} />
      <House x={96} y={80} width={17} grow={grow} light={span(t, 2, 4)} />
      <g opacity={grow > 0.9 ? 0.55 * Math.sin(smoke * Math.PI) : 0}>
        <circle cx={100 + smoke * 3} cy={62 - smoke * 8} r={1.6 + smoke * 1.6} fill="#ffffff" />
      </g>
    </>
  )
}

/** 子 の なみだ。目から ほほへ ぽろぽろ おちる */
function Tears({ t, head }: { readonly t: number; readonly head: Pt }) {
  const show = during(t, 0.6, REACH + 0.2, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#7cc4f2">
      {[0, 0.5].map((phase, i) => {
        const p = ((t * 1.4 + phase) % 1)
        return <ellipse key={phase} cx={head[0] - 2.6 + i * 5.2} cy={head[1] + 1 + p * 7} rx="0.8" ry="1.1" opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)

  // ───── おとな: あるいてきて 止まり、手を つないで また あるく
  const arrive = walk(t, { from: -22, to: ADULT_STOP_X, start: ARRIVE, end: NOTICE, build: 'adult', height: ADULT_HEIGHT })
  const leave = walk(t, { from: ADULT_STOP_X, to: ADULT_STOP_X + GO, start: WALK, end: WALK_END, build: 'adult', height: ADULT_HEIGHT, armSwing: 8 })
  const adultWalk = t < GRASP ? arrive : leave

  // ───── 子: しゃがんで 泣く → 立つ → あるく
  const childWalk = walk(t, { from: CHILD_X, to: CHILD_X + GO, start: WALK, end: WALK_END, build: 'child', height: CHILD_HEIGHT, armSwing: 8 })
  const turn = t < TURN ? turnAround(t, 2.5, 'front', 'left') : turnAround(t, TURN, 'left', 'right')
  const childX = t < WALK ? CHILD_X : childWalk.x
  const adultX = adultWalk.x

  // 手を つなぐ 点(2人の あいだ)。あるくと 少し ゆれる
  const holdK = span(t, REACH, GRASP, easeInOut)
  const bob = t > WALK && t < WALK_END ? Math.abs(wave(t, 0.62)) * 1.1 : 0
  const hold: Pt = [(adultX + childX) / 2 + 1, HAND_Y - bob]

  const standK = span(t, REACH + 0.1, GRASP, easeInOut)
  const crouch = mixPose(posture('squat', turn.facing), posture('stand', turn.facing), standK)
  const childBase: PersonProps = { x: childX, y: GROUND, build: 'child', height: CHILD_HEIGHT, facing: turn.facing, squash: turn.squash, pose: t < WALK ? crouch : childWalk.pose }
  const childHead = personRig(childBase).world.head
  // 泣く あいだは 手で 目を こする
  const rub: Limb = { to: [childHead[0] - 1, childHead[1] + 2 + wave(t, 0.5) * 0.8] }
  const childRight: Limb = mixLimb(t < WALK ? mixLimb(rub, { to: hold }, 0) : { to: hold }, { to: hold }, holdK)
  const childFace = t < REACH ? 'cry' : t < GRASP ? 'surprised' : t < WALK + 0.6 ? 'smile' : 'joy'
  const childPose = t < REACH ? { ...childBase.pose, rightArm: rub } : { ...childBase.pose, rightArm: childRight }

  const adultLeft: Limb = mixLimb(adultWalk.pose.leftArm ?? { swing: 4, bend: 8 }, { to: hold }, holdK)
  const adultPose = { ...adultWalk.pose, leftArm: adultLeft, head: t > NOTICE && t < GRASP ? 6 : 0 }
  const adultFace = t < NOTICE ? 'normal' : t < WALK ? 'worried' : 'smile'
  const adultHead = personRig({ x: adultX, y: GROUND, build: 'adult', height: ADULT_HEIGHT, facing: 'right' }).world.head

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Home t={t} />
        <Bird x={20 + wave(t, 5) * 3} y={22 + wave(t, 3.1) * 2} t={t} flying />
        <Person
          x={adultX}
          y={GROUND}
          build="adult"
          height={ADULT_HEIGHT}
          facing="right"
          look={LOOKS.man}
          face={adultFace}
          pose={adultPose}
        />
        <Person {...childBase} look={KID_LOOK} face={childFace} pose={childPose} />
        <Tears t={t} head={childHead} />
        <Question x={childHead[0] + 5} y={childHead[1] - 9} show={during(t, 0.5, 2.6, 0.25)} t={t} />
        <Notice x={adultHead[0] + 7} y={adultHead[1] - 6} r={4} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
        <Hearts t={t} x={childX + 2} y={childHead[1] - 8} show={during(t, WALK + 0.5, WALK_END, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おうちが 見える。まいごの 子が 泣いている', sound: 'pop' },
    { at: NOTICE, label: 'おとなの 人が 気づく', sound: 'pop' },
    { at: REACH, label: '手を さしのべて、子が 手を にぎる' },
    { at: WALK, label: '手を ひいて、おうちへの 道を あんない' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '導 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
