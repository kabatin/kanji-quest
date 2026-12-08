/*
 * 灰(はい): たき火が もえつきて、のこった 灰を 手で すくう。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … がけ の 上に つきでた 岩の ひさし(ひさし の したの 線)
 *   2画目(ノ)    … その ひさし を ささえる、左の 岩の かべ
 *   3・4画目     … たき火から とびちる 火の粉
 *   5・6画目     … たき火の まき(×に くんだ まき が 灰に なる)
 *   (「火」の ぶぶん = 3〜6画目、「厂(がけ)」= 1・2画目。絵の 場所は だいたい で よい)
 *
 * ながれ
 *   夜、がけの 下。子どもが あるいてきて、たき火に あたる(にこにこ)
 *   → 火が だんだん よわく なって、きえる(こまった かお)。けむり が ほそく のぼる
 *   → のこった まき は 白い 灰。おそる おそる 手を のばして、さわる(ひんやり。はっ)
 *   → 灰を そっと すくって、手の ひらに のせる(白い 灰が さらさら おちる)
 *   → ほね が ひかって、絵が うすくなり、字「灰」が のこる
 *
 * 人は Person。あるきは walk、しゃがむのは posture('squat')。灰の 山・けむり・岩の ひさし は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Campfire, LOOKS, mixPose, PALETTE, Person, personRig, posture, Sigh, turnAround, walk, type Placement, type PersonPose } from '../sceneFigures'

const CHAR = '灰'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.5
const ARRIVE_TO = 1.6
const SQUAT = 2.0
/** 火が よわく なりはじめる → きえる */
const FADE_FROM = 3.4
const OUT = 4.6
/** 手を のばして さわる → すくう → もちあげる */
const REACH_FROM = 5.0
const TOUCH = 5.5
const LIFT_FROM = 5.9
const LIFT_TO = 6.5
const INK = 7.1
const DONE = 9.9
const DURATION = 10.6

const GROUND = 96
const KID_HEIGHT = 44
/** 子どもの こし の x(しゃがんだ ところ) */
const KID_X = 42
/** たき火 と 灰の山 の 場所 */
const FIRE_X = 62
const FIRE_Y = 93
const FIRE_SIZE = 1.3
const ASH_TOP: readonly [number, number] = [FIRE_X, FIRE_Y - 3]

const ASH = '#d9d9de'
const ASH_SHADE = '#b6b6bf'
const CHAR_BLACK = '#3a3a40'

/** がけ(厂): 上に つきでた 岩の ひさし と、左の かべ。ひさし の したが 1画目、かべ の 右が 2画目 */
function Cliff({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, easeOut)
  return (
    <Layer opacity={rise} y={(1 - rise) * -6}>
      <path d="M-2 -2 H88 Q96 -2 96 10 Q96 20 88 22 C70 23 44 26 28 29 C29 48 29 70 15 90 L8 99 L-2 99 Z" fill={PALETTE.rockDark} />
      {/* ひさし の うえ の 日の あたる 面 */}
      <path d="M-2 -2 H88 Q96 -2 96 8 Q80 4 50 5 Q20 6 -2 12 Z" fill={PALETTE.rock} />
      {/* ひさし の したの かげ */}
      <path d="M28 29 C44 26 70 23 88 22 Q80 30 60 31 C46 32 36 33 29 36 Z" fill="#000000" opacity="0.16" />
      <path d="M-2 40 Q10 46 8 70 Q6 85 -2 90 Z" fill={PALETTE.rock} opacity="0.7" />
    </Layer>
  )
}

/** 灰の 山(まき の あと)。火が きえる ころ から つもる。すくうと 少し へる */
function AshPile({ t }: SceneProps) {
  const grow = span(t, FADE_FROM + 0.4, OUT + 0.4, easeOut)
  if (grow <= 0) return null
  const dent = span(t, TOUCH, LIFT_FROM + 0.3) * 0.25
  const h = grow * (1 - dent)
  return (
    <g>
      <ellipse cx={FIRE_X} cy={FIRE_Y - 1.2} rx={10.5 * FIRE_SIZE * grow} ry={2.4 * FIRE_SIZE * grow} fill={ASH_SHADE} />
      <path d={`M${FIRE_X - 11 * grow} ${FIRE_Y - 1.4} Q${FIRE_X - 4} ${FIRE_Y - 1.4 - 7 * h} ${FIRE_X + 0.5} ${FIRE_Y - 1.6 - 7.4 * h} Q${FIRE_X + 5} ${FIRE_Y - 1.4 - 6 * h} ${FIRE_X + 11 * grow} ${FIRE_Y - 1.4} Z`} fill={ASH} />
      {/* のこった まき の かけら(くろい すみ) */}
      <g fill={CHAR_BLACK} opacity={grow}>
        <ellipse cx={FIRE_X - 6.5} cy={FIRE_Y - 2.4} rx="3" ry="1.1" transform={`rotate(-12 ${FIRE_X - 6.5} ${FIRE_Y - 2.4})`} />
        <ellipse cx={FIRE_X + 7} cy={FIRE_Y - 2.2} rx="2.6" ry="1" transform={`rotate(14 ${FIRE_X + 7} ${FIRE_Y - 2.2})`} />
      </g>
    </g>
  )
}

/** きえた 火から のぼる ほそい けむり */
function Smoke({ t }: SceneProps) {
  const show = during(t, FADE_FROM + 0.6, REACH_FROM + 0.8, 0.5)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.75} fill="#e8e8ee">
      {[0, 0.4, 0.8].map((offset, i) => {
        const p = (((t * 0.45 + offset) % 1) + 1) % 1
        return <circle key={offset} cx={FIRE_X - 2 + Math.sin(p * 6 + i) * 2.4 + p * 3} cy={FIRE_Y - 8 - p * 24} r={1.4 + p * 2.8} opacity={Math.sin(p * Math.PI) * 0.8} />
      })}
    </g>
  )
}

/** こどもの 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'smile' | 'worried' | 'sad' | 'surprised' | 'normal' } {
  const walking = walk(t, { from: -12, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  const crouch = span(t, SQUAT - 0.4, SQUAT + 0.3, easeInOut)
  const warm = span(t, SQUAT + 0.2, SQUAT + 0.6)
  // 火に 手を かざす(よわく なると 手は おちる)
  const holdUp = warm * (1 - span(t, FADE_FROM + 0.4, OUT, easeInOut))
  const base = mixPose(posture('stand', 'right'), posture('squat', 'right'), crouch)
  const warming: PersonPose = { ...base, leftArm: { to: [FIRE_X - 6, FIRE_Y - 10] }, rightArm: { to: [FIRE_X - 6, FIRE_Y - 11] } }
  const droopy: PersonPose = { ...base, leftArm: { swing: 20, bend: 60 }, rightArm: { swing: 14, bend: 64 }, head: 16 }
  // ひだりて(てまえ)で 灰を さわって すくう
  const reach = span(t, REACH_FROM, TOUCH, easeInOut)
  const lift = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const touchPt: readonly [number, number] = [ASH_TOP[0] - 3, ASH_TOP[1] - 4]
  const liftPt: readonly [number, number] = [FIRE_X - 3, FIRE_Y - 10]
  const down = { to: touchPt }
  const up = { to: liftPt }
  const scoop = mixLimbSafe(mixLimbSafe(droopy.leftArm, down, reach), up, lift)
  const phase1 = mixPose(droopy, warming, holdUp)
  const pose: PersonPose = t < REACH_FROM ? { ...phase1 } : { ...phase1, leftArm: scoop, head: 14 - lift * 8 }
  const face = t < FADE_FROM ? 'smile' : t < OUT + 0.4 ? 'worried' : t < REACH_FROM ? 'sad' : t < TOUCH + 0.5 ? 'surprised' : t < LIFT_FROM ? 'normal' : 'smile'
  return { ...walking, ...(t < ARRIVE_TO ? {} : turnAround(t, 99, 'right', 'right')), y: GROUND, pose: t < ARRIVE_TO ? walking.pose : pose, face }
}

type LimbLike = NonNullable<PersonPose['leftArm']>
function mixLimbSafe(a: LimbLike | undefined, b: LimbLike, k: number): LimbLike {
  return k <= 0 && a ? a : k >= 1 ? b : { mix: [a ?? { swing: 0, bend: 0 }, b], k }
}

/** 手の ひらの 灰(もちあげた とき)と、さらさら おちる 灰 */
function HandfulAsh({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const lift = span(t, LIFT_FROM, LIFT_TO)
  const hold = during(t, LIFT_FROM - 0.05, DONE + 1, 0.15)
  if (hold <= 0 || lift <= 0) return null
  const fall = span(t, LIFT_TO, LIFT_TO + 0.6)
  return (
    <g opacity={hold}>
      <ellipse cx={hand[0]} cy={hand[1] - 0.6} rx="3.6" ry="1.6" fill={ASH} />
      <ellipse cx={hand[0] + 0.4} cy={hand[1] - 1.8} rx="2.4" ry="1.2" fill={ASH_SHADE} />
      {fall > 0 && [0, 1, 2, 3].map((i) => {
        const p = (((t * 1.3 + i * 0.27) % 1) + 1) % 1
        return <circle key={i} cx={hand[0] + (i - 1.5) * 1.1 + Math.sin(p * 5 + i) * 0.8} cy={hand[1] + p * 12} r="0.7" fill={ASH} opacity={(1 - p) * fall} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const lit = 1 - span(t, FADE_FROM, OUT, easeInOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} sun={null} clouds={[]} moon={[100, 40]} />
        <Cliff t={t} />
        <Campfire t={t} x={FIRE_X} y={FIRE_Y} size={FIRE_SIZE} lit={span(t, 0.2, 0.7) * lit} />
        <AshPile t={t} />
        <Smoke t={t} />
        <Layer opacity={span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.15)}>
          <Person {...kid} look={LOOKS.girl} />
          <Sigh dir={1} x={head[0] + 6} y={head[1] + 4} p={span(t, OUT, OUT + 0.8, easeOut)} show={during(t, OUT, OUT + 0.8, 0.2)} />
          <HandfulAsh t={t} hand={hand} />
        </Layer>
        {/* さわった しゅんかん の「はっ」 */}
        <Layer opacity={during(t, TOUCH, TOUCH + 0.5, 0.1)} scale={0.6 + 0.4 * backOut(span(t, TOUCH, TOUCH + 0.2))} origin={[head[0] + 6, head[1] - 8]}>
          <g stroke="#f2a33a" strokeWidth="1.2" strokeLinecap="round">
            <path d={`M${head[0] + 6} ${head[1] - 9} v-4 M${head[0] + 10} ${head[1] - 7.5} l2.4 -2.4 M${head[0] + 2} ${head[1] - 7.5} l-2.4 -2.4`} />
          </g>
        </Layer>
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
    { at: 0, label: '夜の がけの 下に、たき火', sound: 'pop' },
    { at: ARRIVE_FROM, label: '子どもが あるいてきて、たき火に あたる' },
    { at: FADE_FROM, label: '火が よわく なって、きえる' },
    { at: REACH_FROM, label: 'のこった 灰に そっと さわる', sound: 'pop' },
    { at: LIFT_FROM, label: '灰を 手で すくう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '灰 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
