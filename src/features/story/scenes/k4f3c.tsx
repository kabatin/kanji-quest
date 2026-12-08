/*
 * 似(にる): ふたごが ならぶと、かおも せも そっくり。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … 左がわの 子(ひとりめ)。1画目は あたま から かた へ、2画目は どう と あし
 *   3〜7画目(以) … 右がわに ならぶ もうひとりの 子(ふたごの かたわれ)
 *                   せの たかさ・立ちかた が そっくり なので、ふたりで ひとつの 字に なる
 *
 * ながれ
 *   ひとりぼっちの 子が ふしぎそうに まわりを 見る(?)
 *   → 右から、そっくりな 子が あるいてくる → おたがい「えっ!」と びっくり
 *   → 正面を 向いて ならぶ。せも かおも おなじ → 手を つないで にっこり、ぴょんと はねる
 *   → ほね が ひかって、絵が うすくなり、字「似」が のこる
 */
import { backOut, during, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, Hearts, LOOKS, mixLimb, Notice, Person, Question, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '似'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 3.1
const TURN = 3.7
const HOLD = 4.4
const INK = 6.4
const DONE = 9.3
const DURATION = 10

const GROUND = 96
const HEIGHT = 48
/** ひとりめ(2画目の 上)・ふたりめ の こし の x */
const LEFT_X = 26.5
const RIGHT_X = 58
/** 手を つなぐ 場所(ふたりの まんなか、こし の たかさ) */
const JOIN: readonly [number, number] = [(LEFT_X + RIGHT_X) / 2, 77]

/** ふたごなので 見た目は ぜんぶ おなじ */
const TWIN = LOOKS.girl

const hang: PersonPose = { leftArm: { swing: 6, bend: 6 }, rightArm: { swing: 6, bend: 6 } }

/** はねる(ふたり いっしょ)。手を つないだ まま、ぴょんぴょん */
function hop(t: number): number {
  const p = span(t, HOLD + 0.9, INK - 0.3)
  return p <= 0 || p >= 1 ? 0 : Math.abs(Math.sin(p * Math.PI * 2)) * 4
}

function firstTwin(t: number) {
  const lift = hop(t)
  const joined = span(t, HOLD, HOLD + 0.6)
  const look = wave(t, 2.4)
  const lonely = t < ARRIVE - 0.4
  const pose: PersonPose = {
    ...hang,
    // 手を つなぐのは 正面を 向いてから。さいしょは ひとりで たたずむ
    leftArm: mixLimb(hang.leftArm ?? { swing: 6, bend: 6 }, { to: [JOIN[0], JOIN[1] - lift] }, joined),
    head: t < TURN ? (lonely ? look * 7 : -4) : 0,
  }
  const face = t < WALK + 0.3 ? 'normal' : lonely ? 'worried' : t < TURN ? 'surprised' : 'smile'
  return { x: LEFT_X, y: GROUND, build: 'child', height: HEIGHT, look: TWIN, ...turnAround(t, TURN, 'right', 'front'), lift, pose, face } as const
}

function secondTwin(t: number) {
  const lift = hop(t)
  const walking = walk(t, { from: 118, to: RIGHT_X, start: WALK, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 20 })
  const joined = span(t, HOLD, HOLD + 0.6)
  const pose: PersonPose =
    t < ARRIVE
      ? walking.pose
      : { ...hang, rightArm: mixLimb(hang.rightArm ?? { swing: 6, bend: 6 }, { to: [JOIN[0], JOIN[1] - lift] }, joined), head: t < TURN ? -4 : 0 }
  const face = t < ARRIVE - 0.3 ? 'smile' : t < TURN ? 'surprised' : 'smile'
  return { ...walking, y: GROUND, look: TWIN, ...(t < TURN ? {} : turnAround(t, TURN, 'left', 'front')), lift, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const a = firstTwin(t)
  const b = secondTwin(t)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={80} y={97} grow={span(t, 0.1, 0.7, backOut)} sway={wave(t, 3) * 4} />
        <Flower x={10} y={98} color="#f4a6c0" grow={span(t, 0.2, 0.8, backOut)} sway={wave(t, 3.4) * 4} />
        <Person {...a} />
        <Person {...b} />
        {/* ひとりの とき は「だれか いないかな?」 */}
        <Question x={LEFT_X + 7} y={GROUND - HEIGHT - 4} show={during(t, 0.5, ARRIVE - 0.5, 0.3)} t={t} />
        {/* ふたりが 気づく しゅんかん */}
        <Notice x={LEFT_X + 7} y={GROUND - HEIGHT - 3} r={3} show={during(t, ARRIVE, TURN, 0.1)} dir={1} />
        <Notice x={RIGHT_X - 7} y={GROUND - HEIGHT - 3} r={3} show={during(t, ARRIVE, TURN, 0.1)} dir={-1} />
        <Hearts t={t} x={JOIN[0]} y={GROUND - HEIGHT - 8} show={during(t, HOLD + 0.4, INK - 0.1, 0.3)} />
        <Bird x={94 - mix(t, 4.5, INK, 0, 40)} y={14 + wave(t, 1.3) * 2} t={t} flying facing="left" />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ひとりで きょろきょろ', sound: 'pop' },
    { at: WALK, label: '右から、そっくりな 子が あるいてくる' },
    { at: ARRIVE, label: 'おたがい「えっ!」', sound: 'pop' },
    { at: TURN, label: 'ならぶと かおも せも そっくり' },
    { at: HOLD, label: '手を つないで にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '似 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
