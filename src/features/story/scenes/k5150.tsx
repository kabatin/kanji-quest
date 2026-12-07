/*
 * 児(じ): あたまの おおきな ちいさな 子が、よちよち あるく。
 *
 * ほね(画と絵の対応)
 *   1〜5画目 … 子どもの おおきな あたま(1・2画目が 左右の ふち、3画目が まわり、4・5画目が 中の しるし)
 *   6・7画目 … 子どもの 2ほんの あし(よちよち ひらいた かっこう)
 *   (あたま が 大きい のが 字の 目じるし。子は 3頭身 の 幼児 で 描く)
 *
 * ながれ
 *   はなが さく のはら → 幼児が よちよち あるいてくる
 *   → ちょうちょ を みつけて「はっ」→ 手を のばして よちよち おいかける
 *   → ちょうちょ は 花に とまる → 子は 大よろこび で ぴょん
 *   → ほね が ひかり、絵が うすくなって 字「児」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, LOOKS, mixLimb, Notice, Person, Tuft, turnAround, walk } from '../sceneFigures'

const CHAR = '児'

/** くぎり の時間(秒) */
const ENTER_FROM = 0.7
const ENTER_TO = 2.9
const SEE = 3.1
const CHASE_FROM = 3.7
const CHASE_TO = 5.3
const LAND = 5.0
const CHEER = 5.6
const INK = 7.0
const DONE = 10.2
const DURATION = 11

const GROUND = 96
/** 幼児 の 背(体格 toddler の ふつう より 少し 高く) */
const KID_HEIGHT = 38
const STOP_X = 38
const CATCH_X = 60
/** 花 の ばしょ と、とまった ちょうちょ の 高さ */
const FLOWER_X = 74
const FLOWER_TOP = 84.4
const PERCH_Y = FLOWER_TOP - 2.2

const FLOWER_COLOR = '#f07f9e'

/** 幼児 の あるきと ポーズ(つかまえよう と して、うで を まえ へ のばす) */
function kidAt(t: number) {
  const first = walk(t, { from: -14, to: STOP_X, start: ENTER_FROM, end: ENTER_TO, build: 'toddler', height: KID_HEIGHT, armSwing: 26 })
  const second = walk(t, { from: STOP_X, to: CATCH_X, start: CHASE_FROM, end: CHASE_TO, build: 'toddler', height: KID_HEIGHT, armSwing: 8, step: KID_HEIGHT * 0.26 })
  const chasing = t >= ENTER_TO
  const base = chasing ? second : first
  // おいかける あいだ は ひだり の うで を ちょうちょ の ほうへ のばす
  const reach = span(t, SEE + 0.1, CHASE_FROM + 0.2, easeInOut)
  const arm = mixLimb({ swing: 10, bend: 10 }, { to: [CATCH_X + 14, 70] }, reach)
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  const raised = mixLimb({ swing: 20, bend: 10 }, { swing: 150, bend: 12 }, cheer)
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 5 * during(t, CHEER + 0.1, INK - 0.3, 0.2)
  const pose = t < SEE ? base.pose : cheer > 0 ? { ...base.pose, leftArm: raised, rightArm: raised } : { ...base.pose, leftArm: arm }
  const face = t < SEE ? 'normal' : t < CHASE_FROM ? 'surprised' : t < CHEER ? 'smile' : 'joy'
  // よろこぶ ときは 見る人の ほうへ むいて、りょううで を ひろげる
  const turn = t >= CHEER - 0.1 ? turnAround(t, CHEER - 0.1, 'right', 'front') : {}
  return { ...base, ...turn, y: GROUND, pose, lift: hop, face } as const
}

/** ちょうちょ: ふわふわ とんで、花に とまる */
function Flutter({ t }: SceneProps) {
  const show = span(t, ENTER_FROM + 0.4, ENTER_FROM + 0.9)
  if (show <= 0) return null
  const landP = span(t, LAND - 0.7, LAND, easeInOut)
  const wx = 84 + Math.sin(t * 1.9) * 7
  const wy = 62 + Math.sin(t * 2.7) * 4
  const x = mix(landP, 0, 1, wx, FLOWER_X)
  const y = mix(landP, 0, 1, wy, PERCH_Y)
  return <Butterfly x={x} y={y} t={t} perched={t >= LAND} size={0.9 * show} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {[12, 24, 88, 100].map((x, i) => (
          <Flower key={x} x={x} y={GROUND + 1} color={i % 2 ? '#ffd24a' : '#f7b6c8'} grow={span(t, 0.1 + i * 0.12, 0.6 + i * 0.12)} sway={wave(t + i, 3) * 3} size={0.9} />
        ))}
        <Flower x={FLOWER_X} y={GROUND + 1} color={FLOWER_COLOR} grow={span(t, 0.1, 0.7)} sway={0} />
        <Tuft x={50} y={GROUND + 2} />
        <Person {...kid} look={LOOKS.baby} />
        <Notice x={CATCH_X - 22 + 0} y={GROUND - 36} r={4.2} show={during(t, SEE, SEE + 0.7, 0.15)} dir={-1} />
        <Flutter t={t} />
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
    { at: 0, label: 'はなが さく のはら', sound: 'pop' },
    { at: ENTER_FROM, label: '幼児が よちよち あるいてくる' },
    { at: SEE, label: 'ちょうちょ を みつけた', sound: 'pop' },
    { at: CHASE_FROM, label: 'よちよち おいかける' },
    { at: CHEER, label: 'とまった! 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '児 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
