/*
 * 義(ぎ): まいごの 子ひつじを、女の子が まもって おうちへ つれて かえる。
 *
 * ほね(画と絵の対応)
 *   1・2画目     … 子ひつじの あたまの 左右に のびた つの(外がわ が 上、あたま がわ が 下)
 *   3〜6画目     … 子ひつじの ふわふわの 毛(あたま・むね・おなか の だんだん)
 *   7〜13画目    … 子ひつじを 高く だっこして まもる 女の子(わたし)
 *                  (どう と あし、ひろげた うで、せ中 の かたち)
 *   ※ 子ひつじ を 女の子の 頭の 上に のせるので、羊が 上・我が 下 の 字の すがた に だいたい 重なる
 *
 * ながれ
 *   夕ぐれ ちかい のはら。まいごの 子ひつじが ひとりで しょんぼり (おうちの あかりは まだ ない)
 *   → 女の子が さがして はしってくる。見つけて「はっ」
 *   → 子ひつじも 気づいて よろこんで かけよる。女の子は ひざを ついて あたまを なでる(ハート)
 *   → 立って、子ひつじを 高く だきあげ、おうちの ほうを むく。おうちの まどに あかり が つく
 *   → ほね が ひかって、絵が うすくなり、字「義」が のこる
 *
 * 人は Person。あるきは walk、ひざまずく・立つ は posture、だきあげ は holdPose('overhead')。
 * 子ひつじ は 動物の 部品が まだ ないので、この 場面の 中で 小さな 関数に して 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, holdPose, House, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '義'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const NOTICE = 2.0
const ARRIVE = 2.9
/** 子ひつじ が よろこんで かけよる */
const HOP_FROM = 2.7
const HOP_TO = 3.3
/** ひざを ついて なでる */
const KNEEL = 3.3
const PAT_TO = 4.5
/** 立って だきあげる */
const LIFT = 4.5
const LIFT_END = 5.3
const LIGHT_ON = 5.4
const INK = 6.1
const DONE = 9.5
const DURATION = 10.2

const GROUND = 96
const CHILD_X = 52
const CHILD_HEIGHT = 44
/** 子ひつじ の 大きさ と、いるところ */
const LAMB_SCALE = 1.1
const LAMB_START_X = 79
const LAMB_MEET_X = 76
const WOOL = '#fffaf0'
const WOOL_SHADE = '#ece3d3'
const SKIN_DARK = '#5a4638'
const HORN = '#e2c98c'

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const STAND = posture('stand', 'right')
const KNEEL_POSE = posture('kneel', 'right')
const RESTING: Limb = { swing: 3, bend: 8 }

/** だきあげた ときの 手の 位置(あたまの 上)。子ひつじ の 体の はば に 合わせる */
const HOLD = holdPose({ x: CHILD_X, y: GROUND, build: 'child', height: CHILD_HEIGHT, facing: 'right', pose: STAND }, 'overhead', 26)

/** 子ひつじ。足もと(y)が 地面。左むき が もとの かたち で、flip で 右むき。tuck は だっこ されて 足を まるめる */
function Lamb({ x, y, mood, tuck = 0, headDown = 0, hop = 0 }: { readonly x: number; readonly y: number; readonly mood: 'sad' | 'normal' | 'happy'; readonly tuck?: number; readonly headDown?: number; readonly hop?: number }) {
  const leg = 5.5 - 4.5 * tuck
  const cy = -(leg + 7.5)
  const hx = -12.5
  const hy = cy - 3 + headDown
  const mouth = mood === 'sad' ? `M${hx - 2.6} ${hy + 3.6} q1.4 -1.2 2.8 0` : `M${hx - 2.6} ${hy + 2.6} q1.4 1.5 2.8 0`
  return (
    <g transform={`translate(${x} ${y - hop}) scale(${LAMB_SCALE})`}>
      <ellipse cx="0" cy={hop + 0.4} rx="13" ry="1.8" fill="#000000" opacity={0.1 * (1 - tuck)} />
      {/* むこうがわ の 足 → 毛 → てまえ の 足 */}
      {[-6, 7].map((lx) => (
        <rect key={`far${lx}`} x={lx - 1.2} y={cy + 5} width="2.4" height={leg + 2.5} rx="1.1" fill={SKIN_DARK} opacity="0.8" />
      ))}
      <ellipse cx="0" cy={cy} rx="12" ry="7.5" fill={WOOL} />
      <circle cx="-7" cy={cy - 5} r="4.8" fill={WOOL} />
      <circle cx="1" cy={cy - 6.4} r="5.6" fill={WOOL} />
      <circle cx="8" cy={cy - 4.6} r="4.6" fill={WOOL} />
      <circle cx="12" cy={cy - 0.5} r="3.4" fill={WOOL} />
      <ellipse cx="0" cy={cy + 4.3} rx="10.5" ry="3" fill={WOOL_SHADE} />
      {[-4, 9].map((lx) => (
        <rect key={`near${lx}`} x={lx - 1.2} y={cy + 5} width="2.4" height={leg + 2.5} rx="1.1" fill={SKIN_DARK} />
      ))}
      {/* つの(1・2画目の もと)と 耳 */}
      <path d={`M${hx + 1.8} ${hy - 3.6} q-1.2 -4.8 -5.4 -4.6 q2.2 1.2 1.8 3.2`} fill="none" stroke={HORN} strokeWidth="1.7" strokeLinecap="round" />
      <path d={`M${hx + 3.4} ${hy - 3.2} q3.2 -4.2 7.2 -3 q-3 0.8 -3.8 3.4`} fill="none" stroke={HORN} strokeWidth="1.7" strokeLinecap="round" />
      <ellipse cx={hx + 4.6} cy={hy + 0.6} rx="3.2" ry="1.6" fill={SKIN_DARK} transform={`rotate(${mood === 'sad' ? 40 : 18} ${hx + 4.6} ${hy + 0.6})`} />
      <ellipse cx={hx} cy={hy} rx="4.6" ry="4.9" fill={SKIN_DARK} />
      <circle cx={hx + 0.4} cy={hy - 4.4} r="2.8" fill={WOOL} />
      <circle cx={hx - 1.8} cy={hy - 0.6} r={mood === 'sad' ? 0.8 : 1.1} fill="#ffffff" />
      <circle cx={hx - 2.8} cy={hy + 1.4} r="0.9" fill="#f4a7a7" opacity="0.8" />
      <path d={mouth} fill="none" stroke="#ffffff" strokeWidth="0.6" strokeLinecap="round" />
    </g>
  )
}

/** いまの 子ひつじ の 足もと と かっこう */
function lambAt(t: number) {
  const wander = span(t, 0, 1.6) * wave(t, 2.4) // しょんぼり うろうろ
  const meet = span(t, HOP_FROM, HOP_TO, easeInOut)
  const lift = span(t, LIFT, LIFT_END, easeInOut)
  const groundX = lerp(LAMB_START_X, LAMB_MEET_X, meet) + wander * 1.2
  const hop = t >= HOP_FROM && t < HOP_TO ? Math.abs(Math.sin(span(t, HOP_FROM, HOP_TO) * Math.PI * 2)) * 2.5 : 0
  // だっこ: 体の まんなか が 手の すぐ 上 にくる(足を まるめるので その ぶん さがる)
  const heldFeet = HOLD.at[1] + (1 + 7.5) * LAMB_SCALE
  const x = lerp(groundX, HOLD.at[0], lift)
  const y = lerp(GROUND, heldFeet, lift)
  const mood = t < ARRIVE - 0.4 ? 'sad' : t < KNEEL ? 'normal' : 'happy'
  return { x, y, tuck: lift, mood: mood as 'sad' | 'normal' | 'happy', headDown: t < NOTICE ? 2.6 : 0, hop }
}

/** 女の子 の 場所 と かっこう。はしってくる → ひざを ついて なでる → 立って だきあげる */
function childAt(t: number): PersonProps {
  const walking = walk(t, { from: -22, to: CHILD_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: CHILD_HEIGHT, step: CHILD_HEIGHT * 0.4, armSwing: 40 })
  const lamb = lambAt(t)
  const down = span(t, KNEEL, KNEEL + 0.35, easeInOut) * (1 - span(t, LIFT, LIFT + 0.35, easeInOut))
  const base = mixPose(STAND, KNEEL_POSE, down)
  const lift = span(t, LIFT + 0.1, LIFT_END, easeInOut)
  // なでる: 手を 子ひつじの あたまの 上へ。ぽんぽん と 2ど
  const headX = lamb.x - 12.5 * LAMB_SCALE
  const headY = lamb.y - (5.5 + 7.5 + 3) * LAMB_SCALE
  const pat = Math.sin(span(t, KNEEL + 0.4, PAT_TO) * Math.PI * 4) * 1.2
  const reach: Limb = { to: [headX - 1, headY - 3.2 + pat] }
  const nearArm = mixLimb(mixLimb(RESTING, reach, span(t, KNEEL + 0.1, KNEEL + 0.45, easeOut)), HOLD.pose.leftArm ?? RESTING, lift)
  const farArm = mixLimb(RESTING, HOLD.pose.rightArm ?? RESTING, lift)
  const settled = t >= ARRIVE
  const face = t < NOTICE ? 'worried' : t < ARRIVE - 0.3 ? 'surprised' : t < KNEEL + 0.4 ? 'smile' : 'joy'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gaze: 0,
    gazeY: t >= KNEEL + 0.3 && t < LIFT ? 1 : 0,
    pose: settled ? { ...base, leftArm: nearArm, rightArm: farArm, torso: down * 14, head: down * 6 - lift * 14 } : { ...walking.pose, head: t < NOTICE ? 0 : 3 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const child = childAt(t)
  const lamb = lambAt(t)
  const rig = personRig(child)
  const head = rig.world.head
  const houseLight = span(t, LIGHT_ON, LIGHT_ON + 0.4)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const birdP = span(t, 0.6, 3.6)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0, LIGHT_ON, 0, 1)} />
        <House x={102} y={92} width={15} grow={span(t, 0, 0.5, backOut)} light={houseLight} />
        {birdP > 0 && birdP < 1 && <Bird x={-6 + birdP * 120} y={14 + Math.sin(birdP * 6) * 3} t={t} flying facing="right" size={0.8} />}
        <Person {...child} held={<Lamb x={lamb.x} y={lamb.y} mood={lamb.mood} tuck={lamb.tuck} headDown={lamb.headDown} hop={lamb.hop} />} />
        <Question x={lamb.x - 14} y={lamb.y - 30} show={during(t, 0.3, NOTICE + 0.3, 0.3)} t={t} size={7} />
        <Notice x={head[0] + 6} y={head[1] - 6} r={9} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
        <Hearts t={t} x={head[0] + 8} y={head[1] - 12} show={during(t, KNEEL + 0.4, LIFT_END + 0.6, 0.25)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'まいごの 子ひつじが ひとりで しょんぼり', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が さがして はしってくる' },
    { at: NOTICE, label: '見つけた!', sound: 'pop' },
    { at: KNEEL, label: 'ひざを ついて あたまを なでる' },
    { at: LIFT, label: '高く だきあげて、おうちへ つれて かえる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '義 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
