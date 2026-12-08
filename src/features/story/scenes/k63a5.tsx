/*
 * 接(せつ): おにごっこ。おにの 子が、立っている 女の子に 手を のばして タッチ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … おにの 子の まえに のばした うで(かた の たかさ)
 *   2画目(亅)    … おにの 子の からだ(あたま から あし まで)
 *   3画目(ノ)    … おにの 子の もうひとつの うで(後ろで ふって はしる)
 *   4〜8画目(立) … 女の子の あたまの うえの 空(女の子の 上の 空。絵の 点は とくに 作らず、字は <Ink> が書く)
 *   9〜11画目(女) … 女の子の からだと うで(タッチ された ところ)
 *   ※ 絵は 人の かたちを 守る ことを 先に した。画と だいたい 同じ 場所・向き
 *
 * ながれ
 *   おにごっこの はら → 女の子が 立って まっている
 *   → おにの 子が はしってくる → 手を のばして「タッチ!」
 *   → 女の子は びっくり → つかまって わらいだす
 *   → ほね が ひかって、絵が うすくなり、字「接」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Hearts, LOOKS, mixLimb, Notice, Person, run, Tree, type Expression } from '../sceneFigures'

const CHAR = '接'

/** くぎり の時間(秒) */
const RUN_START = 1.0
const RUN_END = 2.9
/** 手を のばす */
const REACH = 2.9
const TOUCH = 3.5
const LAUGH = 4.7
const INK = 5.7
const DONE = 8.6
const DURATION = 9.6

const GROUND = 96
/** おにの 子の こし の x。からだ が 2画目に のる */
const BOY_X = 36
/** 女の子の こし の x。まっている 立ちすがた */
const GIRL_X = 62
/** タッチ される かた の あたり */
const TOUCH_POINT: readonly [number, number] = [56, 67]

/** おにごっこの はら。ふちに 木が 1本 そだつ */
function Field({ t }: SceneProps) {
  return (
    <>
      <Backdrop t={t} />
      <Tree x={100} y={GROUND} height={46} grow={span(t, 0, 0.9, backOut)} sway={wave(t, 3.4) * 1.2} />
    </>
  )
}

/** おにの 子。はしって きて、手を のばして タッチ */
function Oni({ t }: SceneProps) {
  const r = run(t, { from: -22, to: BOY_X, start: RUN_START, end: RUN_END, build: 'child', height: 44 })
  const reach = span(t, REACH, TOUCH, easeOut)
  const back = span(t, TOUCH + 0.8, LAUGH, easeInOut)
  const arm = mixLimb(mixLimb(r.pose.leftArm ?? { swing: 4, bend: 8 }, { to: TOUCH_POINT }, reach), { swing: 8, bend: 10 }, back)
  const face: Expression = t < RUN_END ? 'strain' : t < TOUCH ? 'smile' : 'joy'
  const lean = mix(t, REACH, TOUCH, 0, 8, easeOut) * (1 - back)
  return <Person {...r} y={GROUND} face={face} lean={lean} look={{ ...LOOKS.boy, top: CLOTHES.red.top }} pose={{ ...r.pose, leftArm: arm }} />
}

/** 女の子。立って まっている → びっくり → わらう */
function Girl({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.9, backOut)
  if (pop <= 0) return null
  const face: Expression = t < TOUCH ? 'normal' : t < LAUGH ? 'surprised' : 'joy'
  const jump = Math.abs(wave(t - LAUGH, 0.5)) * 2.2 * during(t, LAUGH, LAUGH + 1.6, 0.15)
  // タッチ された しゅんかん、ちょっと のけぞる
  const flinch = Math.sin(span(t, TOUCH, TOUCH + 0.5) * Math.PI) * -6
  return (
    <Layer scale={pop} origin={[GIRL_X, GROUND]}>
      <Person x={GIRL_X} y={GROUND} facing="left" build="child" height={44} look={{ ...LOOKS.girl, top: CLOTHES.yellow.top }} face={face} lift={jump} lean={flinch} pose={{ rightArm: { swing: 6, bend: 8 }, leftArm: { swing: 6, bend: 8 } }} />
    </Layer>
  )
}

/** タッチ の「はっ」と、わらいの ハート */
function Reactions({ t }: SceneProps) {
  return (
    <>
      <Notice x={GIRL_X + 2} y={GROUND - 56} r={4} show={during(t, TOUCH, LAUGH, 0.15)} dir={1} />
      <Hearts t={t} x={GIRL_X} y={GROUND - 54} show={during(t, LAUGH + 0.2, INK - 0.2, 0.3)} />
    </>
  )
}

/** おにごっこを 見ている 小鳥が 木に とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 0.8, 1.8, easeOut)
  if (arrive <= 0) return null
  return <Bird x={118 - arrive * 20} y={10 + arrive * 28 - Math.sin(arrive * Math.PI) * 8} t={t} flying={arrive < 1} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Field t={t} />
        <Songbird t={t} />
        <Girl t={t} />
        <Oni t={t} />
        <Reactions t={t} />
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
    { at: 0, label: 'おにごっこの はら', sound: 'pop' },
    { at: RUN_START, label: 'おにの 子が はしってくる' },
    { at: REACH, label: '手を のばして', sound: 'pop' },
    { at: TOUCH, label: 'タッチ!', sound: 'pop' },
    { at: LAUGH, label: 'つかまって わらいだす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '接 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
