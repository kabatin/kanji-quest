/*
 * 談(だん): よるの たきびを かこんで、みんなで ゆっくり おはなし。
 *
 * ほね(画と絵の対応)
 *   1画目      … 女の子の ことば(ふわっと のぼる 小さな ふきだし)
 *   2・3・4画目 … 女の子の あたまの 上に ならんで のぼる ことばの ふきだし(言 の よこ線)
 *   5・6・7画目 … 女の子の かお(口)。おはなしを している 口
 *   8・12画目  … たきびの 火の粉(小さな ほのお の さき)
 *   9・13画目  … 右がわの ほのお の ひだり むきの さき
 *   10・14画目 … ほのお の ひだりの ながれ(上の ほのお と 下の ほのお)
 *   11・15画目 … ほのお の 右の ながれ
 *
 * ながれ
 *   よるに なる。さむい。女の子 と 男の子 が たきびへ あるいてきて、すわる(ふたりとも ぶるぶる)
 *   → 火に あたって ほっと する → 女の子が おはなしを はじめる(ことばが のぼる)
 *   → 男の子が びっくり → わらいだして、ふたりで 大わらい
 *   → ほね が ひかって、絵が うすくなり、字「談」が のこる
 *
 * 人は Person。あるきは walk、すわりは posture('sitFloor')。たきび は Campfire と おおきな ほのお。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Campfire, Flame, LOOKS, mixPose, PALETTE, Person, posture, walk, type PersonProps } from '../sceneFigures'

const CHAR = '談'

/** くぎり の時間(秒) */
const ARRIVE = 0.5
const SIT = 2.3
const WARM = 3.0
const TALK = 3.8
const LAUGH = 5.6
const INK = 6.6
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_HEIGHT = 44
/** 女の子(はなす 子)の こし の x。あたまが 5〜7画目(口)の あたりに くる */
const GIRL_X = 26
const BOY_X = 94
const FIRE_X = 62
const FIRE_Y = 94

const SIT_RIGHT = posture('sitFloor', 'right')
const SIT_LEFT = posture('sitFloor', 'left')

const BUBBLE = '#ffffff'
const BUBBLE_EDGE = '#9fb4d9'
const FIRE_LIGHT = '#ffb347'

/** 女の子: 左から あるいてきて すわる。さむい → ほっと → おはなし */
function girlAt(t: number): PersonProps {
  const walking = walk(t, { from: GIRL_X - 52, to: GIRL_X, start: ARRIVE, end: SIT, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const sit = span(t, SIT, SIT + 0.5, easeInOut)
  const cold = t < WARM
  const shiver = cold ? wave(t, 0.16) * 1.4 : 0
  const talking = t >= TALK && t < LAUGH + 1.2
  const mouth = talking && wave(t, 0.5) > -0.2
  // おはなし する とき、手を ふって、ほんの 少し ゆれる
  const gesture = talking ? Math.max(0, wave(t, 0.9)) : 0
  const base = mixPose(walking.pose, SIT_RIGHT, sit)
  const warmArm = { swing: 62, bend: 30 }
  const warm = span(t, SIT + 0.3, WARM, easeOut)
  const arm = { swing: 40 + (warmArm.swing - 40) * warm + gesture * 24, bend: 30 + (warmArm.bend - 30) * warm }
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face: t < ARRIVE + 0.1 ? 'worried' : cold ? 'worried' : mouth ? 'joy' : 'smile',
    gaze: 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 1.5),
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.1),
    pose: t < SIT ? walking.pose : { ...base, leftArm: arm, rightArm: { swing: arm.swing - 6, bend: arm.bend + 6 }, torso: (base.torso ?? 0) + shiver + gesture * 2, head: (base.head ?? 0) - gesture * 3 },
  }
}

/** 男の子: 右から あるいてきて すわる。女の子の おはなしを きいて びっくり → 大わらい */
function boyAt(t: number): PersonProps {
  const walking = walk(t, { from: BOY_X + 40, to: BOY_X, start: ARRIVE + 0.3, end: SIT + 0.1, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const sit = span(t, SIT + 0.1, SIT + 0.6, easeInOut)
  const cold = t < WARM
  const shiver = cold ? wave(t, 0.16) * 1.4 : 0
  const base = mixPose(walking.pose, SIT_LEFT, sit)
  const warm = span(t, SIT + 0.4, WARM + 0.2, easeOut)
  const laugh = t >= LAUGH ? Math.abs(wave(t, 0.4)) : 0
  const arm = { swing: 40 + 22 * warm + laugh * 30, bend: 30 }
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face: cold ? 'worried' : t < TALK + 0.5 ? 'smile' : t < LAUGH ? 'surprised' : 'joy',
    // はなして いる 女の子(画面の 左)を 見る
    gaze: 0,
    gazeY: 0,
    opacity: span(t, ARRIVE + 0.25, ARRIVE + 0.4),
    pose: t < SIT + 0.1 ? walking.pose : { ...base, leftArm: arm, rightArm: { swing: arm.swing - 6, bend: arm.bend + 4 }, torso: (base.torso ?? 0) + shiver + laugh * 5, head: (base.head ?? 0) - laugh * 4 },
  }
}

/** よるの たきび。火は ぐんぐん 大きく なり、上の ほのお と 下の ほのお が かさなる(炎) */
function Bonfire({ t }: SceneProps) {
  const lit = span(t, 0.2, 1.8, easeOut)
  const warm = span(t, SIT, WARM, easeOut)
  const breathe = 1 + wave(t, 0.5) * 0.03
  return (
    <>
      {/* じめん を 照らす あかり */}
      <ellipse cx={FIRE_X} cy={FIRE_Y + 3} rx={30 * lit} ry={4.5 * lit} fill={FIRE_LIGHT} opacity={0.3 + warm * 0.1} />
      {/* 大きな ほのお(おく): 下の ほのお と、その 上の ほのお */}
      <Flame t={t + 0.3} x={FIRE_X - 4} y={FIRE_Y - 5} size={2.9 * lit * breathe} glow={false} />
      <Flame t={t} x={FIRE_X + 6} y={FIRE_Y - 4} size={3.3 * lit * breathe} glow={false} />
      <Flame t={t + 0.6} x={FIRE_X + 2} y={FIRE_Y - 26} size={1.6 * lit * breathe} glow={false} />
      <Campfire t={t} x={FIRE_X} y={FIRE_Y} size={1.3} lit={lit} />
    </>
  )
}

/** 火の粉: ゆっくり のぼって きえる(火が 大きい ほど たくさん) */
function Embers({ t }: SceneProps) {
  const show = span(t, 1.2, 2.2)
  if (show <= 0) return null
  return (
    <>
      {[0, 0.2, 0.45, 0.7, 0.9].map((offset, i) => {
        const p = (((t * 0.35 + offset) % 1) + 1) % 1
        const x = FIRE_X + (i - 2) * 6 + Math.sin(p * 6 + i * 2) * 3
        const y = FIRE_Y - 24 - p * 44
        return <circle key={offset} cx={x} cy={y} r={0.7 + (i % 2) * 0.3} fill={PALETTE.ember} opacity={Math.sin(p * Math.PI) * show * 0.9} />
      })}
    </>
  )
}

/** ことばの ふきだし: 女の子の あたまの 上に ひとつずつ ふわっと のぼる(1〜4画目の 場所) */
function Words({ t }: SceneProps) {
  return (
    <>
      {[1, 2, 3, 4].map((n, i) => {
        const at = TALK + 0.1 + i * 0.4
        const grow = span(t, at, at + 0.35, backOut)
        const fade = 1 - span(t, INK - 0.1, INK + 0.3)
        if (grow <= 0) return null
        const p = Math.max(0, Math.min(1, grow))
        return (
          <g key={n} opacity={fade}>
            <Bone char={CHAR} n={n} color={BUBBLE_EDGE} width={n === 1 ? 4.4 : 5.4} from={0} to={p} />
            <Bone char={CHAR} n={n} color={BUBBLE} width={n === 1 ? 3 : 4} from={0} to={p} />
          </g>
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const girl = girlAt(t)
  const boy = boyAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.04
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0, 2.2, 1, 2)} moon={[96, 18]} moonPhase="crescent" clouds={[]} />
        <Bonfire t={t} />
        <Embers t={t} />
        <Person {...girl} />
        <Person {...boy} />
        <Words t={t} />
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
    { at: 0, label: 'よるに なって、たきびが もえる', sound: 'pop' },
    { at: ARRIVE, label: 'さむい ふたりが たきびへ あるいてくる' },
    { at: SIT, label: 'すわって 火に あたる', sound: 'pop' },
    { at: TALK, label: '女の子が おはなしを はじめる' },
    { at: LAUGH, label: 'ふたりで 大わらい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '談 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
