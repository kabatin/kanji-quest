/*
 * 央(おう): もんの わくの ちょうど まんなかに、人が りょうてを ひろげて 立つ。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)  … もんの ひだりの はしら
 *   2画目(コ)  … もんの うえの よこぎ と みぎの はしら(あわせて「冂」=わく)
 *   3画目(一)  … 子が りょうてを よこに ひろげた うで
 *   4・5画目   … その子の あたま から ひだり・みぎへ ふんばった あし(大の かたち)
 *   (うで・あし は「だいたい 同じ むき」。人の 体は ゆがめない)
 *
 * ながれ
 *   もんが 立ち、まんなかに 小さな 花が さく → 子が あるいてきて、「まんなか は どこ?」
 *   → ひだりに かたよって「?」 → みぎへ いきすぎて「?」
 *   → もどって 花の うえに 立つと「はっ」、まえを むいて りょうてを ひろげ、大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「央」が のこる
 */
import { backOut, during, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, LOOKS, mixLimb, Notice, Person, personRig, Question, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '央'

/** くぎり の時間(秒) */
const COME = 0.9
const LEFT_STOP = 2.4
const GO_RIGHT = 3.1
const RIGHT_STOP = 4.5
const GO_BACK = 5.1
const CENTER_STOP = 6.0
/** まんなかに 立って、まえを むき、りょうてを ひろげる */
const FACE = 6.2
const WIDE = 6.9
const INK = 7.9
const DONE = 11.3
const DURATION = 12

const GROUND = 96
/** もんの まんなか(はしら 2本の まんなか)。子の こし の x */
const CENTER_X = 54.5
const LEFT_X = 29
const RIGHT_X = 78
const HEIGHT = 82
/** 3画目の 手先(ひだり・みぎ) */
const HAND_LEFT: readonly [number, number] = [14.4, 62.9]
const HAND_RIGHT: readonly [number, number] = [95.6, 59.3]
/** 4・5画目の あし の ひらき(ま下 から 外へ の角度) */
const STRIDE = 30

const WOOD = '#b98558'
const WOOD_DARK = '#a2704a'

/** もん。1・2画目の ほね が 木の わく。はしら は おくの のはらに 立つ(下の 足は ほねの つづき) */
function Gate({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  return (
    <>
      <ellipse cx="30.8" cy="82.4" rx={5 * rise} ry="1.4" fill="#000000" opacity="0.12" />
      <ellipse cx="77.8" cy="82.4" rx={5 * rise} ry="1.4" fill="#000000" opacity="0.12" />
      <Layer scaleY={rise} origin={[54, 82]}>
        {/* はしらの 足もと(ほねの さきから のはらまで) */}
        <path d="M28.2 60 L33.4 60 L33.2 82 L28 82 Z" fill={WOOD_DARK} />
        <path d="M75 56 L80.2 56 L80.6 82 L75.4 82 Z" fill={WOOD_DARK} />
        {[1, 2].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={WOOD} width={5.6} />
        ))}
      </Layer>
    </>
  )
}

/** まんなかの しるし の 花。ここが「ちょうど まんなか」 */
function CenterFlower({ t }: SceneProps) {
  return <Flower x={CENTER_X} y={GROUND + 1.2} grow={span(t, 0.5, 1.2)} sway={wave(t, 2.4) * 4} size={0.9} />
}

/** 子の 場所・向き・かっこう。あるく ほうこうは 3回、さいごは まえむき */
function kidAt(t: number): Placement & { readonly face: Expression; readonly gaze: number } {
  const base = { build: 'child', height: HEIGHT } as const
  const first = walk(t, { ...base, from: -22, to: LEFT_X, start: COME, end: LEFT_STOP })
  const second = walk(t, { ...base, from: LEFT_X, to: RIGHT_X, start: GO_RIGHT, end: RIGHT_STOP })
  const third = walk(t, { ...base, from: RIGHT_X, to: CENTER_X, start: GO_BACK, end: CENTER_STOP })
  if (t < GO_RIGHT) return { ...first, y: GROUND, face: t < LEFT_STOP ? 'normal' : 'worried', gaze: 0 }
  if (t < GO_BACK) return { ...second, y: GROUND, face: t < RIGHT_STOP ? 'normal' : 'worried', gaze: 0 }
  if (t < FACE) return { ...third, y: GROUND, face: 'surprised', gaze: 0 }
  const wide = span(t, WIDE, WIDE + 0.7, backOut)
  const hang = { swing: 4, bend: 6 }
  const spread: PersonPose = {
    rightArm: mixLimb(hang, { to: HAND_LEFT }, wide),
    leftArm: mixLimb(hang, { to: HAND_RIGHT }, wide),
    rightLeg: { swing: STRIDE * wide, bend: 0 },
    leftLeg: { swing: STRIDE * wide, bend: 0 },
    head: 0,
  }
  const hop = Math.abs(wave(t - WIDE, 0.5)) * 2 * during(t, WIDE + 0.6, INK - 0.2, 0.15)
  return { x: CENTER_X, y: GROUND, build: 'child', height: HEIGHT, ...turnAround(t, FACE, 'left', 'front'), lift: hop, pose: spread, face: t < WIDE ? 'surprised' : 'joy', gaze: 0 }
}

/** 小鳥が 1わ、のどかに もんの うえを とおる(にぎやかし) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.0, 5.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 6) * 2.5} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Gate t={t} />
        <CenterFlower t={t} />
        <Songbird t={t} />
        <Person {...kid} look={LOOKS.boy} />
        <Question x={head[0] + 11} y={head[1] - 11} t={t} show={Math.max(during(t, LEFT_STOP + 0.1, GO_RIGHT, 0.15), during(t, RIGHT_STOP + 0.1, GO_BACK, 0.15))} />
        <Notice x={head[0] + 11} y={head[1] - 6} r={4} show={during(t, CENTER_STOP, FACE + 0.8, 0.15)} dir={1} />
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
    { at: 0, label: 'もんが 立って、まんなかに 花が さく', sound: 'pop' },
    { at: COME, label: '子が あるいてくる' },
    { at: LEFT_STOP, label: 'ひだりに かたよった…', sound: 'pop' },
    { at: GO_RIGHT, label: 'こんどは みぎに いきすぎた' },
    { at: GO_BACK, label: 'もどって 花の うえに' },
    { at: WIDE, label: 'ちょうど まんなか! りょうてを ひろげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '央 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
