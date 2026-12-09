/*
 * 暮(くれる): のはらの むこうへ お日さまが しずんで、日が くれる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … (草むらの 草。絵では のはらの 草が ゆれる)
 *   5〜7画目   … 空の お日さま(まるい 日)
 *   8画目(一)  … のはらの むこうの ちへいせん
 *   9・10画目  … (絵では とくに 作らない。字は <Ink> が書く)
 *   11〜14画目 … 子の からだ の あたり(日の 四角の 場所)
 *
 * ながれ
 *   ひるま、子が のはらを はしって あそぶ → 空が だんだん ゆうやけに なり、お日さまが しずんでいく
 *   → 子は 足を とめて、さびしそうに ながめる → 小鳥が いえに かえっていく
 *   → 子は 手を ふって「また あした」→ 空が くれて、ほね が ひかり、絵が うすくなって 字「暮」が のこる
 */
import { easeInOut, easeOut, during, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, run, Sigh, Tuft, type Expression } from '../sceneFigures'

const CHAR = '暮'

/** くぎり の時間(秒) */
const PLAY = 0.4
const STOP = 2.6
/** かなしく なって、ためいき */
const SAD = 3.4
/** 手を ふる */
const WAVE = 5.6
const INK = 7.2
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
/** 子の 足もと(右のほう。お日さまを ながめる) */
const KID_X = 80

/** お日さまの 場所。ゆっくり しずんで、ちへいせんの すこし 上まで */
function sunAt(t: number): readonly [number, number] {
  return [mix(t, 0.5, WAVE + 0.8, 84, 54, easeInOut), mix(t, 0.5, WAVE + 0.8, 12, 68, easeInOut)]
}

/** ゆうやけ。ひるま → ゆうがた */
function timeAt(t: number): number {
  return mix(t, 1.2, WAVE + 0.6, 0, 1.15, easeInOut)
}

/** 前の ほうで ゆれる 草 */
function FrontGrass({ t }: SceneProps) {
  return (
    <>
      {[4, 20, 36, 60, 96].map((x, i) => (
        <Layer key={x} rotate={wave(t + i * 0.4, 2.6) * 4} origin={[x + 2, 98]}>
          <Tuft x={x} y={98.5} size={1.15} />
        </Layer>
      ))}
    </>
  )
}

/** 小鳥が いえに かえっていく(左へ とぶ) */
function HomeBirds({ t }: SceneProps) {
  const p = span(t, SAD + 0.4, WAVE + 1.4)
  if (p <= 0 || p >= 1) return null
  return (
    <>
      {[0, 1].map((i) => (
        <Bird key={i} x={112 - p * 140 - i * 9} y={26 + i * 5 - Math.sin(p * 3) * 3} t={t + i * 0.1} flying size={0.8} />
      ))}
    </>
  )
}

/** 主役の 子。はしる → とまって ながめる(かなしい)→ 手を ふる(にっこり) */
function Kid({ t }: SceneProps) {
  const r = run(t, { from: 118, to: KID_X, start: PLAY, end: STOP, build: 'child', height: 44 })
  const waving = span(t, WAVE, WAVE + 0.5, easeOut)
  const face: Expression = t < STOP ? 'joy' : t < WAVE ? 'sad' : 'smile'
  const sad = t >= STOP && t < WAVE
  // てまえの 手(この子が 左むき なので 右手)を あげて、ひじから ぶんぶん ふる
  const hand = mixLimb({ swing: 6, bend: 8 }, { swing: 118, bend: 20 + wave(t, 0.5) * 22 }, waving)
  const pose = t < STOP ? r.pose : { ...r.pose, rightArm: hand, leftArm: { swing: 4, bend: 8 }, head: sad ? 8 : -4 }
  return <Person {...r} y={GROUND} look={LOOKS.girl} face={face} gazeY={sad ? -0.3 : 0} pose={pose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sad = during(t, SAD, WAVE, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={sunAt(t)} time={timeAt(t)} moon={null} clouds={[[10, 30, 0.8], [96, 40, 0.7]]} tufts={[8, 30, 62]} />
        <Kid t={t} />
        <Sigh x={KID_X + 7} y={GROUND - 40} dir={1} p={span(t, SAD, SAD + 0.9, easeOut)} show={sad} />
        <HomeBirds t={t} />
        <FrontGrass t={t} />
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
    { at: 0, label: 'ひるま、子が のはらを はしる', sound: 'pop' },
    { at: 1.2, label: '空が ゆうやけに なる' },
    { at: STOP, label: 'お日さまが しずんでいく', sound: 'pop' },
    { at: SAD, label: '子は さびしそうに ながめる' },
    { at: WAVE, label: '手を ふって「また あした」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '暮 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
