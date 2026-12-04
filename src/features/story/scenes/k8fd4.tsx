/*
 * 返(かえす): かりた 本を もって あるいていた 子が、友だちの 声で きがついて、きた みちを もどって 本を かえす。
 *
 * ほね(画と絵の対応)
 *   5・6画目(⻌ の 左) … 友だち(左はしに 立つ 人。あたまの かみ と、からだ)
 *   7画目(⻌ の 道)   … きた みち(ぜんぶ の 足もとを とおる 長い 道)
 *   1・2画目(厂)      … 子どもの あたま の 上から からだ へ(もどってきた 子)
 *   3・4画目(ノ と ㇏) … かえす 本 を さし出す うで と、まえへ すすむ あし
 *   (字の 線と 絵は だいたい 同じ 場所・同じ むき。絵の 正しさ を 先に まもる)
 *
 * ながれ
 *   友だち から かりた 本を 手に、子どもは うれしそうに 家へ あるいていく
 *   → うしろで 友だちが「おーい」と 手を ふる → 子どもは はっと きがつき、本を かえす ことを おもいだす
 *   → くるっと むきを かえて、きた みちを いそいで もどる
 *   → 本を りょう手で さし出す。友だちが うけとって 大よろこび(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「返」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、本を もつ・さし出す は holdPose。
 * 本 と 家の まど は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, holdPose, House, LOOKS, mixLimb, Notice, Person, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '返'

/** くぎり の時間(秒) */
const GO_FROM = 0.9
const GO_TO = 2.7
/** 友だちが 手を ふる あいだ */
const CALL_FROM = 1.7
const CALL_TO = 3.5
const NOTICE = 2.75
const TURN = 3.1
const BACK_FROM = 3.5
const BACK_TO = 5.5
/** 本を さし出して、友だちが うけとる */
const OFFER = 5.3
const HAND_FROM = 5.8
const HAND_TO = 6.3
const JOY = 6.3
const INK = 7.4
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const CHILD_HEIGHT = 40
const FRIEND_X = 19
const FRIEND_HEIGHT = 52
/** 子どもが 本を かえしに もどって とまる x */
const STOP_X = 42
const FAR_X = 74

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 本(よこ から 見た 形)。at が まんなか */
function Book({ at }: { readonly at: Pt }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <rect x="-3.8" y="-2.8" width="7.6" height="5.6" rx="0.9" fill="#d9534f" />
      <rect x="-3.3" y="-2.3" width="6.4" height="1.5" rx="0.5" fill="#f7efe0" />
      <rect x="-3.8" y="-2.8" width="1.3" height="5.6" rx="0.6" fill="#b53f3b" />
    </g>
  )
}

/** みち: 足もとを よこに とおる 土の みち。かたほうの はし に ふちの 草 */
function Road() {
  return (
    <>
      <path d="M-2 90 Q30 87.5 60 89.5 T112 88.5 V101 H-2 Z" fill="#e6c9a0" />
      <path d="M-2 90 Q30 87.5 60 89.5 T112 88.5 V90.8 Q60 92 30 90 T-2 92 Z" fill="#cfae80" opacity="0.7" />
      <path d="M8 98 h6 M40 99 h7 M72 98.5 h6" stroke="#cfae80" strokeWidth="1" strokeLinecap="round" />
    </>
  )
}

/** 子どもの 場所と かっこう */
function childAt(t: number) {
  const go = walk(t, { from: STOP_X - 6, to: FAR_X, start: GO_FROM, end: GO_TO, build: 'child', height: CHILD_HEIGHT, armSwing: 14 })
  const back = walk(t, { from: FAR_X, to: STOP_X, start: BACK_FROM, end: BACK_TO, build: 'child', height: CHILD_HEIGHT, step: CHILD_HEIGHT * 0.42, armSwing: 10 })
  const turn = turnAround(t, TURN, 'right', 'left')
  const walking = t < TURN ? go : { ...back, ...turn }
  const placed = { ...walking, y: GROUND }
  const carry = holdPose(placed, 'chest', 7)
  const offerPlace = { ...placed, pose: { ...placed.pose, leftArm: undefined, rightArm: undefined } }
  const offer = holdPose(offerPlace, 'offer', 8)
  const k = span(t, OFFER, OFFER + 0.4, easeInOut)
  // あるく あいだは 胸の まえで 本を もち、ついたら りょう手で さし出す
  const at = lerpPt(carry.at, offer.at, k)
  const pose = {
    ...walking.pose,
    leftArm: mixLimb(carry.pose.leftArm as Limb, offer.pose.leftArm as Limb, k),
    rightArm: mixLimb(carry.pose.rightArm as Limb, offer.pose.rightArm as Limb, k),
    head: t > NOTICE && t < TURN ? -4 : 0,
  }
  const face = t >= JOY ? 'joy' : t >= NOTICE && t < TURN + 0.3 ? 'surprised' : t >= BACK_FROM ? 'worried' : 'smile'
  const faceNow = t >= OFFER ? 'smile' : face
  const person: PersonProps = { ...placed, look: LOOKS.girl, face: t >= JOY ? 'joy' : faceNow, pose, hairSway: wave(t, 0.4) * 6 }
  return { person, at, offer }
}

/** 友だちの 場所と かっこう */
function friendAt(t: number, bookAt: Pt) {
  const base = { x: FRIEND_X, y: GROUND, build: 'teen', height: FRIEND_HEIGHT, facing: 'right' } as const
  const chest = holdPose({ ...base, pose: {} }, 'chest', 7)
  const hang: Limb = { swing: 3, bend: 8 }
  const hello: Limb = { swing: 115, bend: 45 + wave(t, 0.5) * 14 }
  const wave1 = mixLimb(mixLimb(hang, hello, span(t, CALL_FROM, CALL_FROM + 0.3, easeOut)), hang, span(t, CALL_TO - 0.3, CALL_TO, easeInOut))
  // 本が とどくところで りょう手を のばし、とったら むねの まえで だく
  const reach = span(t, OFFER - 0.1, HAND_FROM, easeInOut)
  const reachLimb: Limb = { to: [bookAt[0] - 3.2, bookAt[1] + 1] }
  const reachLimb2: Limb = { to: [bookAt[0] - 3.2, bookAt[1] - 1] }
  const take = span(t, HAND_TO, HAND_TO + 0.35, easeInOut)
  const near = mixLimb(mixLimb(wave1, reachLimb, reach), chest.pose.leftArm as Limb, take)
  const far = mixLimb(mixLimb(hang, reachLimb2, reach), chest.pose.rightArm as Limb, take)
  const person: PersonProps = {
    ...base,
    look: LOOKS.student,
    face: t >= JOY ? 'joy' : 'smile',
    gaze: 0,
    pose: { leftArm: near, rightArm: far, torso: t >= JOY ? -2 : 0, head: t >= CALL_FROM && t < CALL_TO ? -4 : 0 },
  }
  return { person, chestAt: chest.at }
}

/** 空を とぶ 小鳥 */
function Songbird({ t }: SceneProps) {
  const p = span(t, 0.6, 3.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const child = childAt(t)
  // 友だちの 手が 本に とどく ばしょ は、さし出された 本
  const transit = span(t, HAND_FROM, HAND_TO, easeInOut)
  const friend = friendAt(t, child.at)
  const bookAt = lerpPt(child.at, friend.chestAt, transit)
  const bookHeldByFriend = t >= HAND_TO
  const bookHeldByChild = t < HAND_FROM
  const book = <Book at={bookHeldByFriend ? friend.chestAt : bookAt} />
  const pop = span(t, 0.2, 0.7, backOut)
  const childHead = child.person.y - CHILD_HEIGHT - 2
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Road />
        <Layer scale={span(t, 0.1, 0.6, backOut)} origin={[92, 90]}>
          <House x={92} y={90} width={24} light={t > 1 ? 1 : 0} />
        </Layer>
        <Songbird t={t} />
        <Layer scale={pop} origin={[FRIEND_X, GROUND]}>
          <Person {...friend.person} held={bookHeldByFriend ? book : undefined} />
        </Layer>
        <Person {...child.person} held={bookHeldByChild ? book : undefined} />
        {!bookHeldByChild && !bookHeldByFriend && book}
        <Notice x={(child.person.x as number) + 4} y={childHead} r={4} show={during(t, NOTICE, TURN + 0.3, 0.15)} />
        <Hearts t={t} x={FRIEND_X + 6} y={GROUND - FRIEND_HEIGHT - 4} show={during(t, JOY, INK - 0.1, 0.3)} />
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
    { at: 0, label: '友だちが 本を かしてくれる', sound: 'pop' },
    { at: GO_FROM, label: 'かりた 本を もって、うれしそうに あるく' },
    { at: NOTICE, label: 'うしろから 声。はっ! かえす ことを おもいだす', sound: 'pop' },
    { at: BACK_FROM, label: 'きた みちを いそいで もどる' },
    { at: OFFER, label: '本を さし出して かえす' },
    { at: JOY, label: '友だちは 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '返 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
