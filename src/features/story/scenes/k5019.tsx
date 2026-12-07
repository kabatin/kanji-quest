/*
 * 候(てんこう・こう): 人が 空を 見上げて、はれるのを じっと まつ。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … 見上げる人の あたまの 上から のびる かみ(さいごに うで が この むきを さす)
 *   2画目(丨)   … 人の どう と あし
 *   3画目(丨)   … 人の よこの 木の くい(まつ ばしょ の しるし)
 *   4・5画目    … 空に かかった 雨雲(5画目 は 雲の ながい そこ、4画目 は もりあがった 雲)
 *   6画目       … (絵の 点は とくに 作らない。字の 画は <Ink> が書く)
 *   7・8画目    … 山に かかった きり の 帯(うえ と なか)
 *   9・10画目   … 山の ひだり と みぎ の 山はだ
 *
 * ながれ
 *   雨雲が 空を おおい、雨が ふってくる → 人が 雨の なか あるいてきて、くい の よこで 立ちどまる
 *   → 空を 見上げて「はれないかな」と こまった顔(あせ・ためいき)
 *   → じっと まつ うちに 雨が よわまり、雲が 風に ながされる
 *   → 山の きり が はれて 日が さし、人は 手を あげて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「候」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Cloud, mixLimb, PALETTE, Person, personRig, Rain, Sigh, Sun, Sweat, walk, Mountain } from '../sceneFigures'

const CHAR = '候'

/** くぎり の時間(秒) */
const ARRIVE = 0.4
const STOP = 1.5
/** 雨が よわまる・雲が ながれる */
const CLEARING = 4.6
/** 日が さして よろこぶ */
const SUNNY = 5.9
const INK = 7.2
const DONE = 10.3
const DURATION = 11

const GROUND = 96
/** 人(こし)の x。どう と あし が 2画目に のる */
const STAND_X = 23.8
/** 山(9・10画目の 山はだ に そろえる) */
const PEAK = { top: [68.9, 51] as const, foot: 96, half: 26, straight: 0.7 }
/** よろこんで あげる 手の 先(1画目の おわり の むき) */
const HAND_GOAL: readonly [number, number] = [11, 56]

/** 空に かかる 雨雲。4・5画目の あたりに ひろがり、風で みぎへ ながれて きえる */
function Storm({ t }: SceneProps) {
  const grow = span(t, 0, 0.9, easeOut)
  const drift = span(t, CLEARING, SUNNY + 1.2, easeInOut)
  const fade = 1 - span(t, CLEARING + 0.6, SUNNY + 1.2)
  if (grow <= 0 || fade <= 0) return null
  const sway = wave(t, 3) * 0.8
  return (
    <Layer x={drift * 50 + sway} opacity={fade * grow}>
      <Cloud x={62} y={27} size={3.2} color={PALETTE.cloudGray} opacity={1} />
      <Cloud x={84} y={29.5} size={2.6} color={PALETTE.cloudGray} opacity={1} />
      <Cloud x={47} y={29} size={2.2} color="#8794ab" opacity={1} />
      <Cloud x={72} y={21} size={2.1} color="#8794ab" opacity={1} />
    </Layer>
  )
}

/** 山に かかった きり の 帯。7画目(山の 上)と 8画目(山の なか) */
function Mist({ t }: SceneProps) {
  const come = span(t, 0.2, 1.1, easeOut)
  const lift = span(t, SUNNY - 0.6, SUNNY + 1.2, easeInOut)
  const show = come * (1 - lift)
  if (show <= 0) return null
  return (
    <g fill="#ffffff" opacity={show * 0.85}>
      <ellipse cx={72} cy={46.6 - lift * 6} rx={15} ry={2.6} />
      <ellipse cx={69.5} cy={64.4 - lift * 6} rx={25} ry={2.6} />
    </g>
  )
}

/** 3画目: 地面に 立てた 木の くい(上に 小さな ふだ) */
function Post({ t }: SceneProps) {
  const p = span(t, 0, 0.6, backOut)
  return (
    <Layer scaleY={p} origin={[37.3, GROUND]}>
      <ellipse cx="37.3" cy="97.4" rx="5" ry="1.6" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.6} />
      <rect x="33.6" y="31" width="7.4" height="5.4" rx="1.4" fill={PALETTE.barkDark} />
    </Layer>
  )
}

/** 主役。雨の中を あるいてきて、くい の よこで 空を 見上げ、はれて よろこぶ */
function Waiter({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: STAND_X, start: ARRIVE, end: STOP, build: 'adult', height: 58, armSwing: 14 })
  const walking = t < STOP
  const look = span(t, STOP, STOP + 0.5, easeInOut)
  // 雨のあいだ: 手を ひたいに かざして 空を 見る → はれたら 手を ななめ上へ のばして よろこぶ
  const cheer = span(t, SUNNY, SUNNY + 0.7, easeOut)
  const settle = span(t, SUNNY + 1.2, INK - 0.1, easeInOut)
  const shade = mixLimb({ swing: 4, bend: 8 }, { to: [STAND_X + 7, 44] }, look * (1 - cheer))
  const rightArm = mixLimb(shade, { to: HAND_GOAL }, cheer * (0.6 + 0.4 * settle))
  const leftArm = mixLimb({ swing: 3, bend: 8 }, { swing: 38, bend: 18 }, cheer)
  const pose = walking ? { ...w.pose, torso: 4 } : { rightArm, leftArm, head: -24 * look * (1 - cheer * 0.6), torso: -3 * look }
  const face = walking ? 'worried' : t < CLEARING ? 'worried' : t < SUNNY ? 'normal' : 'joy'
  const person = { ...w, y: GROUND, pose, face } as const
  const head = personRig({ ...person }).world.head
  return (
    <>
      <Person {...person} facing="right" />
      <Sweat t={t} x={head[0] - 9} y={head[1] - 5} show={during(t, STOP + 0.5, CLEARING, 0.2)} />
      <Sigh x={head[0] - 7} y={head[1] + 5} p={span(t, STOP + 1.2, STOP + 2.2, easeOut)} show={during(t, STOP + 1.2, STOP + 2.2, 0.2)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  // くもり → はれ(背景の くもりぐあい)
  const overcast = span(t, 0, 0.9) * (1 - span(t, CLEARING + 0.4, SUNNY + 1))
  const rain = span(t, 0.4, 1) * (1 - span(t, CLEARING - 0.4, CLEARING + 1.2))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={overcast} sun={null} />
        <Mountain shape={PEAK} rise={span(t, 0, 0.8, backOut)} />
        <Mist t={t} />
        <Sun t={t} x={88} y={17} r={5.4} from={SUNNY - 0.2} />
        <Storm t={t} />
        <Post t={t} />
        <Waiter t={t} />
        <Rain t={t} amount={rain} ground={97.5} top={26} left={4} right={105} />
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
    { at: 0, label: '雨雲が 空を おおう', sound: 'pop' },
    { at: ARRIVE, label: '人が 雨の なか あるいてくる' },
    { at: STOP + 0.5, label: '空を 見上げて はれるのを まつ' },
    { at: CLEARING, label: '雨が やんで 雲が ながれる', sound: 'pop' },
    { at: SUNNY, label: '日が さして にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '候 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
