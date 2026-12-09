/*
 * 背(せ): ふたりが せなかを あわせて、せくらべ。からだの うしろがわ が「背」。
 *
 * ほね(画と絵の対応)
 *   北(1〜5画目) … せなかを むけあう ふたり(5画目の 右がわ の ひとの あたま の うえ あたり)
 *   月(6〜9画目) … ふたりの からだ(せなか が くっついた まんなか の ところ)
 *   (絵と 字は だいたい おなじ ばしょ・むき。字の画は <Ink> が ぜんぶ 書く)
 *
 * ながれ
 *   なかよしの ふたりが「どっちが せが たかい?」と はなれた ところに 立つ
 *   → あるいて まんなかへ くる → くるっと むきを かえて、せなかと せなかを ぴったり くっつける
 *   → せのびを して くらべる(おなじ くらい!) → にっこり わらう
 *   → ほね が ひかって、絵が うすくなり、字「背」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Person, Question, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '背'

/** くぎり の時間(秒) */
const WONDER = 0.8
const COME = 1.6
const TURN = 3.4
/** せのびを して くらべる */
const STRETCH = 4.4
const LAUGH = 5.7
const INK = 6.6
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const HEIGHT = 44
/** せなか が あたる まんなか。ふたりの こし の x */
const GIRL_X = 46.5
const BOY_X = 62

const GIRL_LOOK = { ...LOOKS.girl }
const BOY_LOOK = { ...LOOKS.boy }

/** ふたり の 場所と かっこう。さきに ついた ほうが わかるよう、おなじ 時間で ならんで くる */
function kidAt(t: number, side: 'girl' | 'boy') {
  const girl = side === 'girl'
  const target = girl ? GIRL_X : BOY_X
  const w = walk(t, { from: girl ? 12 : 98, to: target, start: COME, end: TURN, build: 'child', height: HEIGHT, step: HEIGHT * 0.3 })
  // あるきおわったら くるっと むきを かえて せなかを あわせる(女の子は 左むき、男の子は 右むき)
  const turn = girl ? turnAround(t, TURN, 'right', 'left') : turnAround(t, TURN, 'left', 'right')
  const stretch = span(t, STRETCH, STRETCH + 0.5, easeOut) * (1 - span(t, STRETCH + 0.9, STRETCH + 1.3))
  const laugh = span(t, LAUGH, LAUGH + 0.3)
  // せのび: かかとを あげて(lift)、あごを あげる。わらうとき は からだ が ゆれる
  const lift = stretch * 1.8 + Math.abs(wave(t - LAUGH, 0.5)) * 1.2 * laugh * during(t, LAUGH, INK, 0.2)
  const hang = { swing: 3, bend: 6 }
  const up = mixLimb(hang, { swing: 28, bend: 20 }, stretch)
  const base = t < TURN ? w.pose : { leftArm: up, rightArm: up, head: -8 * stretch, torso: 0 }
  const face: Expression = t < TURN ? (t < COME ? 'normal' : 'smile') : t < LAUGH ? 'smile' : 'joy'
  return { ...w, ...(t < TURN ? {} : turn), y: GROUND, lift, pose: base, face }
}

function Kids({ t }: SceneProps) {
  const girl = kidAt(t, 'girl')
  const boy = kidAt(t, 'boy')
  const enter = span(t, 0.2, 0.7, backOut)
  return (
    <Layer opacity={enter}>
      <Person {...girl} build="child" height={HEIGHT} look={GIRL_LOOK} />
      <Person {...boy} build="child" height={HEIGHT} look={BOY_LOOK} />
    </Layer>
  )
}

/** ひとやすみ の かざり: 小鳥が とんで、うえを とおる */
function Songbird({ t }: SceneProps) {
  const p = span(t, 0.4, 3.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 120} y={14 + Math.sin(p * 5) * 3} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const wondering = during(t, WONDER, COME + 0.6, 0.2)
  const hearts = during(t, LAUGH, INK + 0.2, 0.25)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Songbird t={t} />
        <Kids t={t} />
        <Question x={mix(t, COME, COME + 1.5, 14, 26)} y={46} show={wondering} t={t} />
        <Question x={mix(t, COME, COME + 1.5, 96, 84)} y={46} show={wondering} t={t} />
        <Hearts t={t} x={54} y={40} show={hearts} />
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
    { at: 0, label: 'ふたりが でてくる', sound: 'pop' },
    { at: WONDER, label: '「どっちが せが たかい?」' },
    { at: COME, label: 'まんなかへ あるいてくる' },
    { at: TURN, label: 'せなかと せなかを あわせる', sound: 'pop' },
    { at: STRETCH, label: 'せのびして くらべる' },
    { at: LAUGH, label: 'おなじ くらい! にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '背 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
