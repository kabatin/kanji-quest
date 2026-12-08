/*
 * 比(くらべる): かべの まえに ふたりが ならんで、せいくらべ。
 *
 * ほね(画と絵の対応)
 *   左の 子(ちいさい子)… 1・2画目 の 形。2画目(丨)が 子の からだ、1画目(一)が あたまの よこ の 高さ の しるし
 *   右の 子(せの たかい子)… 3・4画目 の 形。4画目(丨)が 子の からだ
 *   (字の 画に ぴったり 重なる ことより、人の 大きさ と ならび方 を 正しく 描くことを えらぶ。だいたい 同じ 場所)
 *
 * ながれ
 *   かべ が あらわれる → 左から 女の子、右から 男の子 が あるいてきて、かべの まえに ならぶ
 *   →「どっちが たかい?」と ならんで 見くらべる → 女の子が つまさだちで のびる(ぐっ)
 *   → すとんと もどって しょんぼり、かべに 高さの しるし → 「まだ のびるもん」と にっこり
 *   → ほね が ひかって、絵が うすくなり、字「比」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Notice, Person, personRig, Question, Room, Sigh, Sweat, turnAround, walk, type Expression, type LimbAngles, type PersonPose } from '../sceneFigures'

const CHAR = '比'

/** くぎり の時間(秒) */
const WALK_GIRL = 0.7
const WALK_BOY = 0.9
const TURN = 2.5
/** ならんで 見くらべる */
const COMPARE = 3.0
/** 女の子が つまさだち */
const STRETCH = 4.0
const DROP = 5.3
/** かべに しるし が つく */
const MARK = 5.6
const SMILE = 6.4
const INK = 7.2
const DONE = 10.3
const DURATION = 11

const GROUND = 94
const GIRL_X = 27
const BOY_X = 62
/** 背の高さ(女の子は 小さめ、男の子は 少し 高い) */
const GIRL_H = 44
const BOY_H = 50
/** つまさだち で のびる 高さ(男の子と ほぼ 同じに なる) */
const TIPTOE = 6

/** 手を そっと たらした うで(正面) */
const HANG: LimbAngles = { swing: 6, bend: 6 }

type Kid = {
  readonly from: number
  readonly start: number
  readonly to: number
  readonly end: number
  readonly side: 'right' | 'left'
  readonly height: number
}

/** あるいて きて、かべの まえで 正面を むく ところ まで の 人の 場所 と かっこう */
function arrive(t: number, kid: Kid) {
  const w = walk(t, { from: kid.from, to: kid.to, start: kid.start, end: kid.end, build: 'child', height: kid.height })
  const turn = turnAround(t, TURN, kid.side, 'front')
  const stopped = t >= TURN + 0.15
  return { ...w, ...turn, y: GROUND, pose: stopped ? ({ leftArm: HANG, rightArm: HANG } satisfies PersonPose) : w.pose }
}

function Girl({ t }: SceneProps) {
  if (t < WALK_GIRL - 0.1) return null
  const base = arrive(t, { from: -16, start: WALK_GIRL, to: GIRL_X, end: 2.2, side: 'right', height: GIRL_H })
  const up = span(t, STRETCH, STRETCH + 0.5, easeOut) * (1 - span(t, DROP, DROP + 0.25, easeInOut))
  const face: Expression = t < COMPARE ? 'normal' : t < STRETCH ? 'worried' : t < DROP ? 'strain' : t < SMILE ? 'sad' : 'joy'
  // ぐっと のばす とき は りょうてを ぎゅっと こぶし に して した へ
  const arm = mixLimb(HANG, { swing: 14, bend: 4 }, up)
  const look = t < COMPARE || t >= SMILE ? 0.2 : 1
  return <Person {...base} x={base.x} look={LOOKS.girl} face={face} gaze={look} gazeY={t >= DROP && t < SMILE ? 1 : 0} lift={up * TIPTOE} pose={t >= TURN + 0.15 ? { leftArm: arm, rightArm: arm, head: t >= DROP && t < SMILE ? 8 : 0 } : base.pose} />
}

function Boy({ t }: SceneProps) {
  if (t < WALK_BOY - 0.1) return null
  const base = arrive(t, { from: 125, start: WALK_BOY, to: BOY_X, end: 2.4, side: 'left', height: BOY_H })
  const face: Expression = t < COMPARE ? 'normal' : t < STRETCH ? 'normal' : t < DROP ? 'surprised' : 'smile'
  // 男の子は まっすぐ たって、女の子 を ちらっと 見る
  const gaze = t < COMPARE ? 0 : t < SMILE ? -1 : -0.3
  return <Person {...base} look={LOOKS.boy} face={face} gaze={gaze} pose={t >= TURN + 0.15 ? { leftArm: HANG, rightArm: HANG } : base.pose} />
}

/** かべの 高さ の しるし(えんぴつ の よこせん)。ふたりの あたまの てっぺん の 高さ */
function HeightMarks({ t }: SceneProps) {
  const girl = span(t, MARK, MARK + 0.4, easeOut)
  const boy = span(t, MARK + 0.25, MARK + 0.65, easeOut)
  const pencil = '#6b5a4a'
  const line = (y: number, x0: number, x1: number, p: number) => (
    <path d={`M${x0} ${y} H${x0 + (x1 - x0) * p}`} stroke={pencil} strokeWidth="1.1" strokeLinecap="round" />
  )
  // いくつか ふるい しるし(ふたりの せいくらべ は はじめてじゃない)
  return (
    <g opacity={span(t, 0.15, 0.6)}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M99 ${GROUND - 14 - i * 9} h5`} stroke={pencil} strokeWidth="0.7" opacity="0.4" strokeLinecap="round" />
      ))}
      {girl > 0 && line(GROUND - GIRL_H, 4, 14, girl)}
      {boy > 0 && line(GROUND - BOY_H, 92, 102, boy)}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const girlRig = personRig({ x: GIRL_X, y: GROUND, facing: 'front', build: 'child', height: GIRL_H, lift: 0 })
  const boyRig = personRig({ x: BOY_X, y: GROUND, facing: 'front', build: 'child', height: BOY_H })
  const girlHead = girlRig.world.head
  const boyHead = boyRig.world.head
  const room = span(t, 0, 0.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={room}>
          <Room floor={GROUND} window={null} />
        </Layer>
        <HeightMarks t={t} />
        <Girl t={t} />
        <Boy t={t} />
        <Question x={(GIRL_X + BOY_X) / 2} y={GROUND - BOY_H - 12} show={during(t, COMPARE, STRETCH, 0.25)} t={t} size={8} />
        <Sweat t={t} x={girlHead[0] - 8} y={girlHead[1] - 8 - TIPTOE} show={during(t, STRETCH + 0.3, DROP, 0.2)} />
        <Notice x={boyHead[0]} y={boyHead[1]} r={girlRig.body.headR * girlRig.scale} show={during(t, STRETCH + 0.2, STRETCH + 0.9, 0.15)} dir={1} />
        <Sigh x={girlHead[0] + 7} y={girlHead[1] + 4} p={span(t, DROP + 0.1, MARK + 0.5, easeOut)} show={during(t, DROP + 0.1, MARK + 0.5, 0.2)} dir={1} />
        <Hearts t={t} x={(GIRL_X + BOY_X) / 2} y={GROUND - BOY_H - 10} show={during(t, SMILE + 0.2, INK + 0.4, 0.25)} />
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
    { at: 0, label: 'かべが あらわれる', sound: 'pop' },
    { at: WALK_GIRL, label: 'ふたりが あるいてきて、ならぶ' },
    { at: COMPARE, label: 'どっちが たかい?', sound: 'pop' },
    { at: STRETCH, label: '女の子が つまさだちで のびる' },
    { at: DROP, label: 'すとんと もどる。かべに しるし' },
    { at: SMILE, label: '「まだ のびるもん」と にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '比 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
