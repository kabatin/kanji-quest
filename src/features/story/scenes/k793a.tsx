/*
 * 示(しめす): えきで まいごに なった子に、あんない の ふだが 立って 出口を しめす。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … ふだ の いちばん上の 小さな いた(出口 の しるし)
 *   2画目(一)  … ふだ の 大きな いた(やじるし が かいて ある)
 *   3画目(亅)  … ふだ を ささえる まんなかの はしら
 *   4・5画目   … いた の りょうはし から ななめに おりる あし(たおれない ための ささえ)
 *
 * ながれ
 *   えきで 子が ひとり、きょろきょろ しながら あるいてくる → 「?」 どっち…? と こまる
 *   → 駅いんさん が あるいてきて、あんない の ふだ を 立てる(つちけむり)
 *   → 子が はっと きづいて、やじるし を 見て にっこり。ぴょんと はねる
 *   → ほね が ひかって、絵が うすくなり、字「示」が のこる
 */
import { backOut, during, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Dust, LOOKS, mixLimb, Notice, Person, Question, Room, Sweat, walk } from '../sceneFigures'

const CHAR = '示'

/** くぎり の時間(秒) */
const KID_WALK = 0.3
const KID_STOP = 2.4
const STAFF_WALK = 1.6
const STAFF_STOP = 3.3
/** ふだ が 立つ */
const RAISE = 3.5
const RAISED = 4.3
/** 子が きづく */
const NOTICE = 4.8
const INK = 7.2
const DONE = 10.4
const DURATION = 11

/** 足もと(てまえ の ゆか)。ふだ の 足は これより おく に ある */
const KID_FEET = 98
const STAFF_FEET = 92
const KID_X = 22
const STAFF_X = 71
/** ふだ の ねもと(はしら の した)。ここから 立ち上がる */
const SIGN_BASE: readonly [number, number] = [55.5, 90]

const BOARD = '#3d7fd6'
const BOARD_SMALL = '#3fae6a'
const LEG = '#8a93a0'
const POST = '#a3acb8'
const ARROW = '#ffffff'
const ARROW_LIT = '#ffe066'
const STAFF_LOOK = { ...LOOKS.man, top: '#3d5f9e' }
const HANG = { swing: 3, bend: 8 }

/** 出口 の とびら(右の かべ)。やじるし は ここを さす */
function ExitDoor({ lit }: { readonly lit: number }) {
  return (
    <g>
      <rect x="99" y="50" width="12" height="34" rx="1.5" fill="#d9e6f2" />
      <rect x="100.6" y="51.6" width="12" height="32.4" rx="1" fill={lit > 0 ? '#9fe0b0' : '#bcd0e2'} />
      <rect x="98" y="45" width="14" height="3.4" rx="1.2" fill={BOARD_SMALL} opacity={0.55 + 0.45 * lit} />
    </g>
  )
}

/** ふだ(あんない ばん)。grow 0→1 で ゆかから 立ち上がる */
function Sign({ t, grow, lit }: { readonly t: number; readonly grow: number; readonly lit: number }) {
  const g = Math.max(0, grow)
  const pulse = lit * (0.5 + 0.5 * wave(t, 0.8))
  const arrow = lit > 0 ? ARROW_LIT : ARROW
  return (
    <>
      <ellipse cx={SIGN_BASE[0]} cy={SIGN_BASE[1] + 1} rx={34 * Math.min(1, g)} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={g} scaleX={0.85 + 0.15 * Math.min(1, g)} origin={SIGN_BASE}>
        <Bone char={CHAR} n={4} color={LEG} width={3.4} />
        <Bone char={CHAR} n={5} color={LEG} width={3.4} />
        <Bone char={CHAR} n={3} color={POST} width={4.6} />
        <Bone char={CHAR} n={1} color={BOARD_SMALL} width={10} />
        <Bone char={CHAR} n={2} color={BOARD} width={13} />
        {/* 小さな いた: 走る 出口 の しるし を 点と ぼう で */}
        <circle cx="47" cy="17.6" r="2" fill={ARROW} />
        <path d="M49 21.4 L54 16.4 M54 16.4 L60 19.6 M54 16.4 L52.4 22.4" fill="none" stroke={ARROW} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* 大きな いた の やじるし(右へ)。きづかれると ひかる */}
        <circle cx="76" cy="42.4" r={6 + 5 * pulse} fill={ARROW_LIT} opacity={0.3 * pulse} />
        <path d="M27 42.6 H70" stroke={arrow} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M68 36.6 L80 42.4 L68 48.2 Z" fill={arrow} stroke={arrow} strokeWidth="1.4" strokeLinejoin="round" />
      </Layer>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const grow = span(t, RAISE, RAISED, backOut)
  const lit = span(t, NOTICE + 0.3, NOTICE + 0.8)

  // 駅いんさん: みぎから あるいてきて、ふだ の よこで 立てる
  const staffWalk = walk(t, { from: STAFF_X + 55, to: STAFF_X, start: STAFF_WALK, end: STAFF_STOP, build: 'adult', height: 58 })
  const staffUp = span(t, STAFF_STOP, RAISE + 0.2)
  const staffDone = span(t, RAISED, RAISED + 0.5)
  // ふだ を おさえる(はしら の 高さ)→ できたら うでを おろす
  const staffArm = mixLimb(mixLimb(HANG, { to: [59, 66] }, staffUp), HANG, staffDone)
  const staff = {
    ...staffWalk,
    y: STAFF_FEET,
    pose: t < STAFF_STOP ? staffWalk.pose : { ...staffWalk.pose, rightArm: staffArm, torso: 6 * staffUp * (1 - staffDone) },
  }

  // 子: ひだりから あるいてきて とまる。きづくと ふだ を ゆびさして はねる
  const kidWalk = walk(t, { from: -16, to: KID_X, start: KID_WALK, end: KID_STOP, build: 'child', height: 44, armSwing: 14 })
  const noticed = span(t, NOTICE, NOTICE + 0.5)
  const hopP = span(t, NOTICE + 0.9, NOTICE + 1.7)
  const hop = Math.sin(hopP * Math.PI) * 3
  // こまって あたまを きょろきょろ
  const around = t >= KID_STOP && t < NOTICE ? wave(t - KID_STOP, 1.6) * 7 : 0
  const kidPose =
    t < KID_STOP
      ? { ...kidWalk.pose, head: 6, torso: 4 }
      : { ...kidWalk.pose, leftArm: mixLimb(HANG, { to: [46, 46] }, noticed), head: t >= NOTICE ? mix(t, NOTICE, NOTICE + 0.5, 0, -8) : around, torso: 0 }
  const kid = { ...kidWalk, y: KID_FEET, pose: kidPose, lift: hop }

  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={84} window={null} wall="#e9edf2" floorColor="#c9ced6" />
        <ExitDoor lit={lit} />
        {/* 駅いんさん は ふだ の うしろ から 手を そえる */}
        <Layer opacity={span(t, STAFF_WALK - 0.1, STAFF_WALK + 0.2)}>
          <Person {...staff} look={STAFF_LOOK} face={t < RAISE ? 'normal' : 'smile'} />
        </Layer>
        <Sign t={t} grow={grow} lit={lit} />
        <Dust x={30} y={90.5} p={span(t, RAISE + 0.5, RAISED + 0.7)} reach={13} />
        <Dust x={80} y={90.5} p={span(t, RAISE + 0.5, RAISED + 0.7)} reach={13} />
        <Person {...kid} look={LOOKS.girl} face={t < NOTICE ? 'worried' : 'joy'} />
        <Sweat t={t} x={KID_X + 6} y={KID_FEET - 40} show={during(t, KID_WALK + 0.8, KID_STOP + 0.4, 0.2)} dir={-1} />
        <Question x={KID_X + 4} y={KID_FEET - 54} show={during(t, KID_STOP + 0.1, RAISE + 0.3, 0.25)} t={t} size={9} />
        <Notice x={KID_X} y={KID_FEET - 42} r={5} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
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
    { at: 0, label: 'えきで 子が きょろきょろ', sound: 'pop' },
    { at: KID_STOP, label: 'どっちへ いけば いいの…?' },
    { at: RAISE, label: 'あんない の ふだ が 立つ', sound: 'pop' },
    { at: NOTICE, label: 'やじるし を 見て にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '示 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
