/*
 * 仁(じん): おもい にもつを もてない ともだちを、そばの 人が たすけて、ふたりで はこぶ。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … たすける人の かた から うしろへ たれる うで(かみの はね から 背中がわ へ ながれる線)
 *   2画目(丨)  … たすける人の どう と あし(亻 の 「ひと」)
 *   3画目(一)  … 上の たな の いた(はこび 先)
 *   4画目(一)  … ふたりが もちあげた はこ の 底(「二人」で はこぶ)
 *
 * ながれ
 *   くらの へや。ともだちが おもい はこ を もちあげようと するが、あがらない(あせ・ためいき)
 *   → そばを あるいてきた 人が 気づいて(はっ)、かけよる
 *   → 反対がわ を いっしょに もつと、はこ が ふわっと もちあがる(ともだち も にっこり)
 *   → ふたりで にっこり。ほね が ひかって、絵が うすくなり、字「仁」が のこる
 *
 * 人は Person。あるきは walk、はしりは run。はこ は ここで 描く(左右の 高さ が ちがう はこ)。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Room, run, shade, Sigh, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '仁'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.4
const NOTICE = 2.4
const RUN_FROM = 2.9
const RUN_TO = 3.7
/** うでを はこ へ のばし、いっしょに もちあげる */
const GRIP = 3.7
const LIFT_FROM = 4.1
const LIFT_TO = 5.1
const INK = 6.5
const DONE = 9.3
const DURATION = 10

const FLOOR = 96
const HELPER_X = 25.5
const HELPER_HEIGHT = 51
const FRIEND_X = 94
const FRIEND_HEIGHT = 44

/** はこ の 左はし・右はし・たて の 大きさ */
const BOX_L = 38
const BOX_R = 86
const BOX_H = 20
/** もちあがった とき の 高さ(底が y = 77 の 線 に くる) */
const LIFTED = 19

const BOX_COLOR = '#d9a76a'
const BOX_BAND = '#f2dcae'

type Pt = readonly [number, number]

/** ともだち ひとりで もちあげようとして、あがらず おろす 2回 の 高さ(右はし) */
function struggleLift(t: number): number {
  const first = 7 * span(t, 0.7, 1.3, easeOut) - 7 * span(t, 1.5, 2.0, easeInOut)
  const second = 5 * span(t, 2.2, 2.7, easeOut) - 5 * span(t, 2.8, 3.3, easeInOut)
  return first + second
}

/** ふたりで もちあげた 高さ(0〜1) */
const teamLift = (t: number): number => span(t, LIFT_FROM, LIFT_TO, easeInOut)

/** はこ の 左はし・右はし が 床から うく 高さ */
function boxLift(t: number): { readonly left: number; readonly right: number } {
  const team = LIFTED * teamLift(t)
  return { left: team, right: struggleLift(t) + team }
}

function Box({ t }: SceneProps) {
  const { left, right } = boxLift(t)
  const bl: Pt = [BOX_L, FLOOR - left]
  const br: Pt = [BOX_R, FLOOR - right]
  const tl: Pt = [BOX_L, FLOOR - BOX_H - left]
  const tr: Pt = [BOX_R, FLOOR - BOX_H - right]
  const lerp = (a: Pt, b: Pt, k: number): string => `${(a[0] + (b[0] - a[0]) * k).toFixed(2)} ${(a[1] + (b[1] - a[1]) * k).toFixed(2)}`
  const at = (k: number, v: number): string => {
    const bottom: Pt = [BOX_L + (BOX_R - BOX_L) * k, bl[1] + (br[1] - bl[1]) * k]
    const top: Pt = [BOX_L + (BOX_R - BOX_L) * k, tl[1] + (tr[1] - tl[1]) * k]
    return `${bottom[0].toFixed(2)} ${(bottom[1] + (top[1] - bottom[1]) * v).toFixed(2)}`
  }
  const shadowSize = 1 - Math.min(1, (left + right) / 60)
  return (
    <>
      <ellipse cx={(BOX_L + BOX_R) / 2} cy="97.4" rx={26 * (0.55 + 0.45 * shadowSize)} ry="2.4" fill="#000000" opacity={0.1 * (0.5 + shadowSize)} />
      <path d={`M${bl[0]} ${bl[1]} L${br[0]} ${br[1]} L${tr[0]} ${tr[1]} L${tl[0]} ${tl[1]} Z`} fill={BOX_COLOR} />
      {/* ふた の ふち と、はこ の おび */}
      <path d={`M${lerp(tl, tr, 0)} L${lerp(tl, tr, 1)} L${at(1, 0.78)} L${at(0, 0.78)} Z`} fill={shade(BOX_COLOR, 0.14)} />
      <path d={`M${at(0.5, 0)} L${at(0.6, 0)} L${at(0.6, 1)} L${at(0.5, 1)} Z`} fill={BOX_BAND} />
      {/* りょうはし の てがかり(あな) */}
      {[0.1, 0.9].map((k) => (
        <path key={k} d={`M${at(k - 0.045, 0.38)} L${at(k + 0.045, 0.38)} L${at(k + 0.045, 0.6)} L${at(k - 0.045, 0.6)} Z`} fill={shade(BOX_COLOR, 0.42)} />
      ))}
    </>
  )
}

/** 上の たな: いた(3画目)と、それを ささえる かなもの。うえに びん を おく */
function Shelf() {
  return (
    <>
      <path d="M56 37 v7 l-6 -7 Z M82 37 v7 l-6 -7 Z" fill={PALETTE.barkDark} />
      <rect x="48" y="33.6" width="40.5" height="3.6" rx="1" fill={PALETTE.bark} />
      <rect x="48" y="33.6" width="40.5" height="1.2" rx="0.6" fill={shade(PALETTE.bark, -0.18)} />
      <rect x="53" y="27" width="6" height="6.6" rx="1.6" fill="#9ec9e8" />
      <rect x="54.4" y="25.2" width="3.2" height="2" rx="0.6" fill="#8c5b3c" />
      <rect x="65" y="28.6" width="8" height="5" rx="1.2" fill="#e8b0a0" />
      <rect x="78" y="26.8" width="5.6" height="6.8" rx="1.6" fill="#b5d99c" />
    </>
  )
}

/** はこ の 左はし に とどく 手の 場所(はこ の てがかり) */
function handleSpot(t: number, side: 'left' | 'right'): Pt {
  const { left, right } = boxLift(t)
  return side === 'left' ? [BOX_L + 0.5, FLOOR - BOX_H * 0.5 - left] : [BOX_R - 0.5, FLOOR - BOX_H * 0.5 - right]
}

/** あるいてきて、気づいて、かけよる人 */
function helperAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'worried' | 'strain' | 'smile' | 'joy'; readonly lift: number } {
  const walking = walk(t, { from: -20, to: 8, start: WALK_FROM, end: WALK_TO, build: 'teen', height: HELPER_HEIGHT })
  const running = run(t, { from: 8, to: HELPER_X, start: RUN_FROM, end: RUN_TO, build: 'teen', height: HELPER_HEIGHT })
  const move = t < RUN_FROM ? { ...walking, lift: 0 } : running
  const grip = span(t, GRIP, GRIP + 0.35, easeInOut)
  const team = teamLift(t)
  const hang = { swing: 4, bend: 8 }
  const goal = handleSpot(t, 'left')
  const base: PersonPose = move.pose
  const pose: PersonPose = {
    ...base,
    leftArm: grip > 0 ? mixLimb(base.leftArm ?? hang, { to: goal }, grip) : base.leftArm,
    rightArm: grip > 0 ? mixLimb(base.rightArm ?? hang, { to: [goal[0] + 1.2, goal[1] - 1.5] }, grip) : base.rightArm,
    // ひざ を まげて こしを おとし、もちあげる とき ぐっと 立つ
    torso: grip > 0 ? 10 * (1 - team) : base.torso,
  }
  const face = t < NOTICE ? 'normal' : t < RUN_FROM ? 'surprised' : t < LIFT_TO - 0.3 ? 'strain' : t < LIFT_TO + 0.5 ? 'smile' : 'joy'
  return { ...move, y: FLOOR, pose, face }
}

/** ともだち: ひだり むきで はこ の 右はし を もつ */
function friendAt(t: number): Placement & { readonly face: 'strain' | 'sad' | 'worried' | 'joy' | 'smile' } {
  const grip = span(t, 0.3, 0.7, easeInOut)
  const goal = handleSpot(t, 'right')
  const hang = { swing: 4, bend: 8 }
  const team = teamLift(t)
  const effort = Math.min(1, struggleLift(t) / 5)
  const pose: PersonPose = {
    rightArm: mixLimb(hang, { to: goal }, grip),
    leftArm: mixLimb(hang, { to: [goal[0] + 1.2, goal[1] - 1.4] }, grip),
    torso: 14 * (1 - team) * grip + effort * 4,
    head: 4 * (1 - team),
  }
  const face = t < 1.0 ? 'worried' : t < 2.1 ? 'strain' : t < 3.4 ? 'sad' : t < LIFT_FROM ? 'worried' : t < LIFT_TO + 0.4 ? 'smile' : 'joy'
  return { x: FRIEND_X, y: FLOOR, facing: 'left', build: 'child', height: FRIEND_HEIGHT, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const helper = helperAt(t)
  const friend = friendAt(t)
  const helperHead = personRig(helper).world.head
  const friendHead = personRig(friend).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // もちあがった しゅんかん、足もと に ほこり の かわり に 小さな はずみ
  const hop = Math.sin(span(t, LIFT_TO - 0.1, LIFT_TO + 0.3) * Math.PI) * 0.8
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={88} window={null} />
        <Shelf />
        <Layer y={-hop * 0.4}>
          <Box t={t} />
        </Layer>
        <Person {...helper} look={LOOKS.student} />
        <Person {...friend} look={LOOKS.girl} />
        <Sweat t={t} x={friendHead[0] + 6} y={friendHead[1] - 6} show={during(t, 1.0, 3.4, 0.25)} dir={1} />
        <Sigh x={friendHead[0] + 4} y={friendHead[1] + 5} p={span(t, 3.0, 3.8, easeOut)} show={during(t, 3.0, 3.8, 0.2)} dir={1} />
        <Notice x={helperHead[0]} y={helperHead[1] - 4} r={4} show={during(t, NOTICE, RUN_FROM + 0.1, 0.12)} dir={1} />
        <Hearts t={t} x={(helperHead[0] + friendHead[0]) / 2} y={Math.min(helperHead[1], friendHead[1]) - 10 + wave(t, 1.2) * 0.6} show={during(t, LIFT_TO + 0.2, INK + 0.4, 0.3)} />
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
    { at: 0, label: 'ともだちが おもい はこ を もちあげようと する', sound: 'pop' },
    { at: NOTICE, label: 'そばの 人が 気づく', sound: 'pop' },
    { at: RUN_FROM, label: 'かけよって、はこ の はんたいがわ を もつ' },
    { at: LIFT_FROM, label: 'ふたりで もちあげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '仁 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
