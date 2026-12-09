/*
 * 存(そん・ある): かくれんぼ。めの かげから こどもが ひょっこり「ここに いるよ」。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … めの よこに のびた 大きな は(才の よこ)
 *   2画目(ノ)  … めの くき が ななめに のびた ところ(才の はらい)
 *   3画目(丨)  … めの ねもとの くき(才の たて)
 *   4画目      … 子どもの あたま(てっぺん から ほっぺ)
 *   5画目      … 子どもの どう と あし(まっすぐ たつ)
 *   6画目(一)  … 子どもが ひろげた りょうほうの うで(「ここだよ!」)
 *
 * ながれ
 *   めが のびる → 子どもが こっそり あるいてきて くさむらの うしろに しゃがむ
 *   → おにの 子が さがしに きて「どこかな?」 → おにが よそを むいた すきに ひょっこり たちあがる
 *   → おにが ふりむいて びっくり、子どもは りょうてを ひろげて「ここに いるよ」
 *   → ほね が ひかって、絵が うすくなり、字「存」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixPose, Notice, PALETTE, Person, posture, Question, Tuft, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '存'

/** くぎり の時間(秒) */
const HIDE_WALK = 0.5
const HIDE_STOP = 1.7
const SEEK_WALK = 2.0
const SEEK_STOP = 3.4
const SEEK_AWAY = 4.0
const POP = 4.5
const POP_DONE = 5.1
const SEEK_BACK = 5.2
const INK = 6.6
const DONE = 9.7
const DURATION = 10.6

const GROUND = 96
/** 子ども(こし)の x。どう と あし が 5画目に のる */
const KID_X = 66.5
const KID_HEIGHT = 48
/** おにの 立つ x と 背 */
const SEEKER_X = 99
const SEEKER_HEIGHT = 42
/** 6画目の りょうはし(ひろげた 手先) */
const HAND_R: readonly [number, number] = [46, 66]
const HAND_L: readonly [number, number] = [90, 65]

/** め(才の 3本): くき が のびて、は が ひらく */
function Sprout({ t }: SceneProps) {
  const stem = span(t, 0, 0.55, backOut)
  const stalk = span(t, 0.3, 0.8, backOut)
  const leaf = span(t, 0.5, 1.1, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <>
      <ellipse cx="33" cy="97.4" rx={11 * stem} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * stem} scaleY={stem} origin={[32.5, 96]}>
        <Bone char={CHAR} n={3} color={PALETTE.leafDark} width={5.4} />
      </Layer>
      <Layer scale={stalk} origin={[31.5, 57]} rotate={sway * 0.5}>
        <Bone char={CHAR} n={2} color={PALETTE.leaf} width={6} />
      </Layer>
      <Layer scale={leaf} origin={[50, 28]} rotate={sway}>
        <Bone char={CHAR} n={1} color={PALETTE.leaf} width={6.6} />
        {/* は の すじ(ひとだん だけ) */}
        <path d="M30 28.6 Q55 27.2 80 26.6" fill="none" stroke={PALETTE.leafDark} strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      </Layer>
    </>
  )
}

/** 子どもが かくれる くさむら(子どもの てまえに 描く) */
function Bush({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.8, backOut)
  const sway = wave(t, 2.6) * 0.8
  return (
    <Layer scale={grow} origin={[KID_X, GROUND]} rotate={sway}>
      <ellipse cx={KID_X} cy="97.4" rx="14" ry="2.4" fill="#000000" opacity="0.1" />
      <Tuft x={KID_X - 8} y={GROUND} size={3} color={PALETTE.leafDark} />
      <Tuft x={KID_X + 8} y={GROUND} size={3} color={PALETTE.leafDark} />
      <Tuft x={KID_X} y={GROUND + 0.6} size={3.6} />
      <Tuft x={KID_X - 4} y={GROUND + 1.2} size={2.8} color={PALETTE.leafLight} />
      <Tuft x={KID_X + 4} y={GROUND + 1.2} size={2.8} color={PALETTE.leafLight} />
    </Layer>
  )
}

/** 子ども の 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: 126, to: KID_X, start: HIDE_WALK, end: HIDE_STOP, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, HIDE_STOP, 'left', 'front')
  const crouch = posture('squat', 'front')
  const upRaise = span(t, POP, POP_DONE, backOut)
  const spread = span(t, SEEK_BACK, SEEK_BACK + 0.6, easeOut)
  // ひょっこり: まず しゃがんだ まま 顔だけ のぞき、おにが むこうを むいたら たちあがる
  const stand: PersonPose = { ...posture('stand', 'front'), rightArm: { to: HAND_R }, leftArm: { to: HAND_L } }
  const half: PersonPose = { ...posture('stand', 'front') }
  const pose = t < HIDE_STOP ? { ...walking.pose } : t < POP ? crouch : t < SEEK_BACK ? mixPose(crouch, half, Math.min(1, upRaise)) : mixPose(half, stand, spread)
  const face = t < HIDE_STOP ? 'normal' : t < POP ? 'smile' : t < SEEK_BACK ? 'surprised' : 'joy'
  const base = t < HIDE_STOP ? walking : { ...walking, ...turn }
  return { ...base, y: GROUND, pose, face } as const
}

/** おに の 場所と かっこう */
function seekerAt(t: number) {
  const walking = walk(t, { from: 128, to: SEEKER_X, start: SEEK_WALK, end: SEEK_STOP, build: 'child', height: SEEKER_HEIGHT, armSwing: 22 })
  const away = turnAround(t, SEEK_AWAY, 'left', 'right')
  const back = turnAround(t, SEEK_BACK, 'right', 'left')
  const turned = t < SEEK_BACK ? away : back
  // 手を かお の まえに あてて さがす(あたりを みまわす)
  const search = during(t, SEEK_STOP + 0.1, SEEK_BACK, 0.2)
  const pose: PersonPose = t < SEEK_STOP ? walking.pose : { ...walking.pose, head: wave(t, 1.2) * 6 * search, leftArm: { swing: 20, bend: 10 }, rightArm: { swing: 5, bend: 12 } }
  const face = t < SEEK_BACK ? 'normal' : 'surprised'
  return { ...walking, ...turned, y: GROUND, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const seeker = seekerAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Sprout t={t} />
        <Person {...seeker} look={LOOKS.girl} />
        <Question x={SEEKER_X - 6} y={GROUND - SEEKER_HEIGHT - 6} show={during(t, SEEK_STOP + 0.2, SEEK_AWAY, 0.25) + during(t, SEEK_AWAY + 0.3, SEEK_BACK - 0.1, 0.25)} t={t} />
        <Layer opacity={span(t, HIDE_WALK - 0.1, HIDE_WALK + 0.1)}>
          <Person {...kid} look={LOOKS.boy} gazeY={t > HIDE_STOP && t < POP ? -0.2 : 0} gaze={t > HIDE_STOP && t < POP ? (wave(t, 1.6) > 0 ? 0.8 : -0.8) : 0} />
        </Layer>
        <Bush t={t} />
        <Notice x={SEEKER_X - 8} y={GROUND - SEEKER_HEIGHT - 4} r={5} show={during(t, SEEK_BACK + 0.15, SEEK_BACK + 1.3, 0.15)} />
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
    { at: 0, label: 'めが のびる', sound: 'pop' },
    { at: HIDE_WALK, label: '子どもが こっそり くさむらに かくれる' },
    { at: SEEK_WALK, label: 'おにが さがしに くる' },
    { at: POP, label: 'ひょっこり たちあがる', sound: 'pop' },
    { at: SEEK_BACK, label: '「ここに いるよ!」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '存 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
