/*
 * 昭(しょう): あさひが のぼって まちを あかるく てらし、子が 「おーい」と 友だちを よぶ。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日)  … 左の おおきな お日さま(のぼったばかりで まちを てらす)
 *   5・6画目(刀)  … (絵の 点は とくに 作らない。字は <Ink> が書く)
 *   7〜9画目(口)  … 子が 大きく あけた 口から でる こえ(よぶ「しょう」の おと)
 *     ※ 召 = よぶ。右がわの 子の あたり に 重なる
 *
 * ながれ
 *   まだ うすぐらい あさ → 子が ひとり、さむそうに ふるえる
 *   → お日さまが のぼり、まちが あかるくなって 子は びっくり → にっこり
 *   → 手を ふって 「おーい」と よぶ → 友だちが あるいてきて、いっしょに よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「昭」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, CLOTHES, Clouds, Hills, House, LOOKS, Meadow, mixLimb, Person, personRig, Sun, walk, type Expression } from '../sceneFigures'

const CHAR = '昭'

/** くぎり の時間(秒) */
const RISE_FROM = 1.0
const RISE_TO = 3.0
/** 「おーい」と よぶ */
const CALL = 3.6
/** 友だちが あるいてくる */
const COME = 3.9
const MEET = 5.7
const INK = 6.6
const DONE = 9.6
const DURATION = 10.2

const GROUND = 96
const SUN_X = 28.5
/** 日の 字の まんなか あたり(のぼりきった お日さま) */
const SUN_Y = 50
const SUN_R = 14
const KID_X = 72
const KID_HEIGHT = 44

/** うすぐらい あさの いろ。お日さまが のぼると きえる */
function DawnShade({ t }: SceneProps) {
  const dark = 1 - span(t, RISE_FROM + 0.3, RISE_TO + 0.2, easeInOut)
  if (dark <= 0) return null
  return <rect x="0" y="0" width="109" height="109" fill="#3b4a7a" opacity={0.38 * dark} />
}

/** あさの まちの いえ。ぽん ぽん と できて、あかりが きえる */
function Town({ t }: SceneProps) {
  const lamp = 1 - span(t, RISE_TO - 0.3, RISE_TO + 0.5)
  return (
    <>
      <House x={50} y={91.5} width={13} light={lamp} grow={span(t, 0.2, 0.7)} />
      <House x={101} y={92} width={12} wall="#fde7c8" roof="#5f8fd1" light={lamp} grow={span(t, 0.4, 0.9)} />
    </>
  )
}

/** 主役の 子。まえむき。さむくて ふるえる → おひさまで びっくり → よろこんで よぶ */
function Kid({ t }: SceneProps) {
  const pop = span(t, 0.3, 0.9, backOut)
  if (pop <= 0) return null
  const cold = t < RISE_TO
  const face: Expression = t < RISE_FROM + 0.8 ? 'worried' : t < CALL ? 'surprised' : 'joy'
  const shiver = cold ? wave(t, 0.14) * 0.35 : 0
  const call = span(t, CALL, CALL + 0.4, easeOut)
  const hop = Math.abs(wave(t - MEET, 0.55)) * 2.2 * during(t, MEET, INK - 0.2, 0.15)
  // 画面の 左の うで(この子の 右うで)で 友だちの ほうへ 手を ふる。右の うでは たらす
  const hang = { swing: 8, bend: -5 }
  const waving = { swing: 8 + 112 * call, bend: -4 + 14 * call + wave(t, 0.5) * 14 * call }
  const right = mixLimb(hang, waving, call)
  const gaze = t < RISE_FROM + 0.8 ? 0 : t < CALL ? -0.7 : -0.9
  return (
    <Layer scale={pop} origin={[KID_X, GROUND]}>
      <Person x={KID_X + shiver} y={GROUND} facing="front" build="child" height={KID_HEIGHT} look={LOOKS.girl} face={face} gaze={gaze} lift={hop} pose={{ rightArm: right, leftArm: hang, torso: cold ? wave(t, 0.14) * 1.5 : 0 }} />
    </Layer>
  )
}

/** 「おーい」の こえ。くちの ひだりへ ひろがる 3本の すじ */
function Voice({ t }: SceneProps) {
  const show = during(t, CALL + 0.1, MEET, 0.2)
  if (show <= 0) return null
  const head = personRig({ x: KID_X, y: GROUND, facing: 'front', build: 'child', height: KID_HEIGHT }).world.head
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.2" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (t - CALL + offset) % 1
        return <path key={offset} d={`M${head[0] - 7 - p * 8} ${head[1] + 1 - p * 1.4} Q${head[0] - 9 - p * 8} ${head[1] + 3.6} ${head[0] - 7 - p * 8} ${head[1] + 6.2 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** よばれて あるいてくる 友だち。ついたら にっこり 手を ふる */
function Friend({ t }: SceneProps) {
  if (t < COME) return null
  const step = walk(t, { from: -14, to: 48, start: COME, end: MEET, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.36 })
  const greet = span(t, MEET + 0.05, MEET + 0.4)
  const hello = mixLimb(step.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 105, bend: 10 + wave(t, 0.45) * 12 }, greet)
  const hop = Math.abs(wave(t - MEET - 0.3, 0.55)) * 2 * during(t, MEET + 0.3, INK - 0.2, 0.15)
  return <Person {...step} y={GROUND} lift={hop} look={{ ...LOOKS.boy, top: CLOTHES.yellow.top }} face={greet > 0 ? 'joy' : 'smile'} pose={{ ...step.pose, leftArm: hello }} />
}

/** おひさまが のぼった あと、小鳥が よこぎる */
function Songbird({ t }: SceneProps) {
  const p = span(t, RISE_TO, INK - 0.2)
  if (p <= 0) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 6) * 2.5} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const sunY = mix(t, RISE_FROM, RISE_TO, 92, SUN_Y, easeOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        {/* お日さま は おかの うしろから のぼる */}
        <Sun t={t} x={SUN_X} y={sunY} r={SUN_R} from={0} />
        <Hills />
        <Clouds t={t} at={[[66, 9, 0.8]]} speed={1} />
        <Meadow tufts={[6, 36, 62, 90]} />
        <Town t={t} />
        <DawnShade t={t} />
        <Songbird t={t} />
        <Friend t={t} />
        <Layer opacity={span(t, 0.3, 0.55)}>
          <Kid t={t} />
          <Voice t={t} />
        </Layer>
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
    { at: 0, label: 'うすぐらい あさ。子が ひとり', sound: 'pop' },
    { at: RISE_FROM, label: 'お日さまが のぼって まちを てらす' },
    { at: CALL, label: '「おーい」と 友だちを よぶ', sound: 'pop' },
    { at: MEET, label: '友だちが きて、いっしょに よろこぶ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '昭 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
