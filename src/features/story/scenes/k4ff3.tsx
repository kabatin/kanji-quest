/*
 * 俳(はい): まくが ひらいて、ぶたいの 人が おどけて みせる(はいゆう)。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … あたまの はねた かみ から、かた を通って、「じゃーん」と ななめ下へ ひろげた うで
 *                   (おどけの さいごの ポーズで、うで が この線に 重なる)
 *   2画目(丨)   … はいゆう の どう と あし
 *   3画目(ノ)   … 左がわの まくの ふち(ひらいて、すそ が ななめに よせられる)
 *   4・5・6画目 … 左の まくの 金の おび
 *   7画目(丨)   … 右がわの まくの ふち(ひらいて、まっすぐ たれる)
 *   8・9・10画目 … 右の まくの 金の おび
 *
 * ながれ
 *   ぶたいが できる(まくは しまっている)
 *   → まくが 左右に ひらくと、中に はいゆうが どきどき しながら 立っている
 *   → 1ぽ まえへ 出て、おきゃくさんに むかって 左へ あるき、くるっと ふりむく
 *   → ぴょんぴょん はねて おどけると、おきゃくさんが ハートで よろこぶ
 *   → さいごに「じゃーん」と うでを ひろげる → ほね が ひかって、絵が うすくなり、字「俳」が のこる
 *
 * 人は Person。まえへ 出るのは walkDepth、よこへ あるくのは walk、ふりむきは turnAround。
 * まくが しまっている あいだ、はいゆうは まくの すきま(あいた はば)の中 だけ 見える(clipPath)。
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Person, personRig, Sweat, turnAround, walk, walkDepth, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '俳'

/** くぎり の時間(秒) */
const OPEN_FROM = 1.0
const OPEN_TO = 2.5
/** まえへ 1ぽ 出る */
const STEP_FROM = 3.2
const STEP_TO = 4.0
/** 左へ あるく */
const WALK_FROM = 4.3
const WALK_TO = 5.5
/** ふりむく・おどける */
const TURN_BACK = 5.6
const DANCE_FROM = 6.0
const DANCE_TO = 7.8
/** 「じゃーん」と うでを ひろげる */
const POSE_TO = 8.2
const INK = 8.4
const DONE = 11.3
const DURATION = 12

const GROUND = 96
const ADULT = 58
/** はいゆう が 立つ x(2画目 の 上)と、ぶたいの まんなか */
const STAGE_X = 25.3
const MID_X = 64.5
/** 1画目 の 書きおわり(うで の 先) */
const HAND_GOAL: readonly [number, number] = [11.3, 59]

/* ───── ぶたい ───── */
const STAGE_LEFT = 35
const STAGE_RIGHT = 103
const CURTAIN_TOP = 15
const FLOOR_TOP = 86
/** 3画目 の 通り道(y, x): ひらいた ときの 左の まくの ふち */
const EDGE_LEFT: readonly (readonly [number, number])[] = [
  [17.4, 53.9],
  [28.9, 55.2],
  [40.7, 55.2],
  [52.6, 55.2],
  [64.4, 54.7],
  [76.2, 53.2],
  [87.1, 48.9],
  [96.7, 42],
]
/** 7画目: 右の まくの ふち */
const EDGE_RIGHT_X = 73.6
const RIGHT_BOTTOM = 98.3

const CURTAIN = '#d9485a'
const CURTAIN_DARK = '#b53347'
const GOLD = '#f2c14e'
const STAGE_WALL = '#4a3a63'
const STAGE_FLOOR = '#b57d52'
const STAGE_FLOOR_DARK = '#966340'
const FRAME = '#7d5435'
/** 衣装 の 色(きいろい 服 に むらさきの ズボン) */
const COSTUME = { ...LOOKS.man, top: '#ffd24a', bottom: '#8a6cc7' } as const

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** まく が どれだけ ひらいたか(0 = しまっている、1 = ひらききった) */
const opening = (t: number): number => span(t, OPEN_FROM, OPEN_TO, easeInOut)

/** ぶたい の うしろ(かべ・ゆか)。まくより うしろ */
function StageBack({ t }: SceneProps) {
  const rise = span(t, 0, 0.6, easeOut)
  return (
    <Layer opacity={rise} origin={[69, 97]} scaleY={0.8 + 0.2 * rise}>
      <rect x={STAGE_LEFT} y={CURTAIN_TOP} width={STAGE_RIGHT - STAGE_LEFT} height={FLOOR_TOP - CURTAIN_TOP + 2} fill={STAGE_WALL} />
      {/* かべの うえに ほんのり あかり */}
      <ellipse cx={MID_X} cy="48" rx="13" ry="30" fill="#6a5590" opacity="0.55" />
      <rect x={STAGE_LEFT} y={FLOOR_TOP} width={STAGE_RIGHT - STAGE_LEFT} height={99 - FLOOR_TOP} fill={STAGE_FLOOR} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={STAGE_LEFT} y={FLOOR_TOP + 3.6 + i * 3.8} width={STAGE_RIGHT - STAGE_LEFT} height="0.7" fill={STAGE_FLOOR_DARK} />
      ))}
    </Layer>
  )
}

/** 左の まく。ひらくと ふちが 3画目 の線に なり、すそが 左へ よせられる */
function LeftCurtain({ o }: { readonly o: number }) {
  const edge = EDGE_LEFT.map(([y, x]) => `L${lerp(MID_X, x, o).toFixed(2)} ${y}`).join(' ')
  const path = `M${STAGE_LEFT} ${CURTAIN_TOP} L${lerp(MID_X, 53.9, o).toFixed(2)} ${CURTAIN_TOP} ${edge} L${STAGE_LEFT} 96.7 Z`
  // 金の おび(4・5・6画目)は、まくと いっしょに ちぢむ
  const squeeze = (lerp(MID_X, 55, o) - STAGE_LEFT) / (55 - STAGE_LEFT)
  return (
    <>
      <path d={path} fill={CURTAIN} />
      <Layer scaleX={squeeze} origin={[STAGE_LEFT, 56]}>
        {/* たての ひだ */}
        {[41, 46, 51].map((x) => (
          <path key={x} d={`M${x} 18 L${x - 0.6} 94`} stroke={CURTAIN_DARK} strokeWidth="1.1" opacity="0.55" strokeLinecap="round" />
        ))}
        {[4, 5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={GOLD} width={3.4} />
        ))}
      </Layer>
      <Bone char={CHAR} n={3} color={CURTAIN_DARK} width={2.6} from={0} to={o} opacity={o} />
    </>
  )
}

/** 右の まく。ふち は 7画目 の まっすぐな 線 */
function RightCurtain({ o }: { readonly o: number }) {
  const x0 = lerp(MID_X, EDGE_RIGHT_X, o)
  const squeeze = (STAGE_RIGHT - x0) / (STAGE_RIGHT - EDGE_RIGHT_X)
  return (
    <>
      <path d={`M${x0.toFixed(2)} ${CURTAIN_TOP} L${STAGE_RIGHT} ${CURTAIN_TOP} L${STAGE_RIGHT} ${RIGHT_BOTTOM} L${x0.toFixed(2)} ${RIGHT_BOTTOM} Z`} fill={CURTAIN} />
      <Layer scaleX={squeeze} origin={[STAGE_RIGHT, 56]}>
        {[80, 86, 92, 98].map((x) => (
          <path key={x} d={`M${x} 18 L${x} 96`} stroke={CURTAIN_DARK} strokeWidth="1.1" opacity="0.55" strokeLinecap="round" />
        ))}
        {[8, 9, 10].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={GOLD} width={3.4} />
        ))}
      </Layer>
      <Bone char={CHAR} n={7} color={CURTAIN_DARK} width={2.6} from={0} to={o} opacity={o} />
    </>
  )
}

/** ぶたいの わく: はしら 2本 と、上の かざり(ひらひら した ふち) */
function Frame() {
  const scallops = Array.from({ length: 10 }, (_, i) => STAGE_LEFT + 3.4 + i * 6.2)
  return (
    <>
      <rect x={STAGE_LEFT - 3} y="8" width="3" height={92 - 8} rx="1" fill={FRAME} />
      <rect x={STAGE_RIGHT} y="8" width="3" height={92 - 8} rx="1" fill={FRAME} />
      <rect x={STAGE_LEFT - 3} y="8" width={STAGE_RIGHT - STAGE_LEFT + 6} height="7" rx="1.5" fill={CURTAIN_DARK} />
      {scallops.map((x) => (
        <circle key={x} cx={x} cy="15" r="3.4" fill={CURTAIN_DARK} />
      ))}
      <rect x={STAGE_LEFT - 3} y="10.6" width={STAGE_RIGHT - STAGE_LEFT + 6} height="1.2" fill={GOLD} />
    </>
  )
}

/** はいゆう の 場所と かっこう */
function actorAt(t: number): Placement & { readonly face: 'worried' | 'surprised' | 'smile' | 'joy' | 'normal'; readonly lift: number; readonly hairSway: number } {
  const out = walkDepth(t, { from: [MID_X, 90], to: [MID_X, GROUND], start: STEP_FROM, end: STEP_TO, height: 50, toHeight: ADULT, build: 'adult' })
  const toLeft = walk(t, { from: MID_X, to: STAGE_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: ADULT, armSwing: 20 })
  const faceLeft = turnAround(t, STEP_TO + 0.05, 'front', 'left')
  const faceFront = turnAround(t, TURN_BACK, 'left', 'front')

  const stand: PersonPose = {}
  if (t < WALK_FROM) {
    // どきどき: まくが あいて 目を まるくし、まわりを みて、ぐっと 1ぽ ふみだす
    const nervous = t < STEP_FROM ? { torso: -wave(t, 1.1) * 2, head: -wave(t, 1.9) * 6 } : {}
    const turning = t >= STEP_TO + 0.05 ? faceLeft : {}
    return { ...out, ...turning, pose: { ...out.pose, ...nervous }, face: t < OPEN_TO + 0.5 ? 'surprised' : t < STEP_FROM ? 'worried' : 'smile', lift: 0, hairSway: 0 }
  }
  if (t < TURN_BACK) return { ...toLeft, y: GROUND, ...faceLeft, face: 'smile', lift: 0, hairSway: 0 }

  // おどける: ぴょんぴょん はねて、うでを ふりまわす。さいごに「じゃーん」
  const dance = span(t, DANCE_FROM, DANCE_TO)
  const phase = (t - DANCE_FROM) / 0.55
  const hop = t >= DANCE_FROM && t < DANCE_TO ? Math.abs(Math.sin(phase * Math.PI)) : 0
  const swing = wave(t - DANCE_FROM, 0.55)
  const settle = span(t, DANCE_TO, POSE_TO, easeInOut)
  const active = dance > 0 && dance < 1 ? 1 : 0
  const flailLeft = { swing: 95 + swing * 45, bend: 25 }
  const flailRight = { swing: 95 - swing * 45, bend: 25 }
  const tadaLeft = { swing: 128, bend: 12 }
  const tadaRight = { to: HAND_GOAL }
  const flail: PersonPose = {
    leftArm: flailLeft,
    rightArm: flailRight,
    torso: swing * 5 * active,
    head: -swing * 9 * active,
    leftLeg: { swing: hop > 0.1 ? 8 : 0, bend: hop > 0.1 ? 35 : 0 },
    rightLeg: { swing: hop > 0.1 ? 8 : 0, bend: hop > 0.1 ? 35 : 0 },
  }
  const reached = t >= DANCE_FROM ? flail : stand
  const pose: PersonPose = t < DANCE_FROM
    ? stand
    : {
        ...reached,
        rightArm: mixLimb(flailRight, tadaRight, settle),
        leftArm: mixLimb(flailLeft, tadaLeft, settle),
        head: mix(t, DANCE_TO, POSE_TO, flail.head ?? 0, -4, easeInOut),
        torso: mix(t, DANCE_TO, POSE_TO, flail.torso ?? 0, 0, easeInOut),
      }
  return {
    x: STAGE_X,
    y: GROUND,
    build: 'adult',
    height: ADULT,
    ...faceFront,
    pose,
    face: t < DANCE_FROM ? 'smile' : 'joy',
    lift: hop * 5 * (1 - settle),
    hairSway: swing * 12 * active,
  }
}

/** おきゃくさんの ハート と、ぶたいの うえを とぶ 小鳥 */
function Cheer({ t }: SceneProps) {
  const fly = span(t, 0.2, 3.4)
  return (
    <>
      <Hearts t={t} x={20} y={46} show={during(t, DANCE_FROM + 0.1, DONE - 1.4, 0.4)} />
      <Hearts t={t + 0.5} x={36} y={30} show={during(t, DANCE_FROM + 0.5, DONE - 1.4, 0.4)} color="#ff7fa6" />
      {fly > 0 && fly < 1 && <Bird x={116 - fly * 130} y={6 + Math.sin(fly * 7) * 2} t={t} flying facing="left" size={0.8} />}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const o = opening(t)
  const actor = actorAt(t)
  const head = personRig({ ...actor, facing: actor.facing }).world.head
  // まくの すきま(あいた はば)の外は、まく が かくす。まえへ 出たら 全体を 見せる
  const clipped = t < STEP_FROM
  const gapLeft = lerp(MID_X, 55.2, o)
  const gapRight = lerp(MID_X, EDGE_RIGHT_X, o)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <StageBack t={t} />
        <clipPath id="k4ff3-gap">
          <rect x={gapLeft} y="0" width={Math.max(0.01, gapRight - gapLeft)} height="109" />
        </clipPath>
        <Layer opacity={span(t, 0.1, 0.6)} scaleY={1}>
          <LeftCurtain o={o} />
          <RightCurtain o={o} />
          <Frame />
        </Layer>
        <g clipPath={clipped ? 'url(#k4ff3-gap)' : undefined}>
          <Layer opacity={span(t, OPEN_FROM + 0.05, OPEN_FROM + 0.15)}>
            <Person {...actor} look={COSTUME} />
          </Layer>
        </g>
        <Sweat t={t} x={head[0] + 9} y={head[1] - 5} show={during(t, OPEN_TO, STEP_FROM, 0.2)} />
        <Cheer t={t} />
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
    { at: 0, label: 'ぶたいが できる', sound: 'pop' },
    { at: OPEN_FROM, label: 'まくが 左右に ひらく' },
    { at: STEP_FROM, label: '人が でて くる', sound: 'pop' },
    { at: DANCE_FROM, label: 'おどけて みせる' },
    { at: DANCE_TO, label: 'じゃーん!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '俳 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
