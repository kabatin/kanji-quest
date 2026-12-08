/*
 * 例(たとえ・れい): ならんだ れつ から ひとり まえに でて、お手本を やって みせる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … お手本の 子が 高く あげた うで(のびる 向きが 同じ。「こう やるんだよ」)
 *   2画目(丨)   … お手本の 子の どう と あし(れつ の いちばん 左から、まえに でてきて 立つ)
 *   3〜8画目    … ならんだ 子どもたち の れつ(あたま・どう・あし が 右へ ならぶ)
 *                  画の 線 には ぴったり 重ならない。子どもを ゆがめない ことを だいいちに した
 *
 * ながれ
 *   子どもたちが 一れつに ならぶ → 「どう やるの?」と みんな こまり顔(「?」)
 *   → いちばん 左の 子が「はっ」と して、れつ から ひとり まえへ でてくる
 *   → みんなの 方を むいて、うでを 高く あげて お手本を やって みせる
 *   → みんなも まねして うでを あげ、にっこり → ほね が ひかって、絵が うすくなり、字「例」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, Question, walkDepth, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '例'

/** くぎり の時間(秒) */
const WONDER = 1.2
const NOTICE = 2.0
const STEP = 2.4
const STEP_END = 3.5
const SHOW = 3.7
const COPY = 5.0
const INK = 6.0
const DONE = 9.0
const DURATION = 9.8

/** れつ の 足もと(うしろ)と、お手本の 子が でてきた あとの 足もと(てまえ) */
const ROW_Y = 80
const FRONT_Y = 92
const ROW_HEIGHT = 38
const FRONT_HEIGHT = 46
/** お手本の 子の x。どう と あし が 2画目の 上に のる */
const LEAD_X = 24
/** れつ の 子たち(お手本の 子 より 右) */
const QUEUE_X: readonly number[] = [42, 58, 74, 90]
const QUEUE_LOOKS = [
  { ...LOOKS.girl, top: CLOTHES.red.top },
  LOOKS.boy,
  { ...LOOKS.girl, hairStyle: 'bob', top: '#5fb36a' },
  { ...LOOKS.boy, top: '#e0a63b' },
] as const

const HANG: Limb = { swing: 4, bend: 8 }
/** うで を 高く あげた かっこう(かた の 横 から 上へ。肩から 右うえ) */
const ARM_SWING = 145
const ARM_BEND = 8

/** 子の 頭の 上で ゆれる ようすを つける ための 小さな ゆれ */
const bob = (t: number, period: number, amount: number): number => wave(t, period) * amount

/** お手本の 子: れつ から 出てきて、みんなを むき、うでを あげる */
function leadAt(t: number): PersonProps {
  const w = walkDepth(t, { from: [LEAD_X, ROW_Y], to: [LEAD_X, FRONT_Y], start: STEP, end: STEP_END, height: ROW_HEIGHT, toHeight: FRONT_HEIGHT })
  // うで は、「はっ」と した あと 少し ずつ あがり、ゆれながら 高く とまる
  const raise = span(t, SHOW, SHOW + 0.5, easeInOut)
  const flap = SHOW + 0.5 <= t && t < COPY + 1 ? bob(t, 0.9, 5) : 0
  const up: Limb = { swing: ARM_SWING + flap, bend: ARM_BEND }
  const asking = t < NOTICE
  const face = t >= COPY + 0.2 ? 'joy' : t >= SHOW ? 'smile' : t >= NOTICE ? 'smile' : 'worried'
  return {
    ...w,
    look: { ...LOOKS.boy, top: '#4f8fe0' },
    face: asking ? 'worried' : face,
    gaze: t < NOTICE ? 0.6 : 0,
    pose: t < STEP ? { leftArm: HANG } : t < STEP_END ? { ...w.pose, leftArm: mixLimb(HANG, { swing: 20, bend: 20 }, 0.3) } : { leftArm: mixLimb(HANG, up, raise), rightArm: HANG, head: -3 * raise },
    lift: t >= SHOW + 0.5 && t < SHOW + 0.9 ? Math.sin(span(t, SHOW + 0.5, SHOW + 0.9) * Math.PI) * 2 : 0,
  }
}

/** れつ の 子: 立ったまま 首を かしげ、お手本を 見て まねする */
function kidAt(t: number, i: number): PersonProps {
  const x = QUEUE_X[i]
  const copyFrom = COPY + 0.2 * i
  const raise = span(t, copyFrom, copyFrom + 0.4, easeOut)
  const puzzled = t >= WONDER + 0.15 * i && t < SHOW
  const face = t >= copyFrom + 0.2 ? 'joy' : t >= SHOW ? 'surprised' : puzzled ? 'worried' : 'normal'
  return {
    x,
    y: ROW_Y,
    build: 'child',
    height: ROW_HEIGHT,
    facing: 'front',
    look: QUEUE_LOOKS[i],
    face,
    // お手本の 子(左)の ほうを 見る
    gaze: -0.6 * span(t, NOTICE - 0.3, NOTICE + 0.2),
    pose: { leftArm: mixLimb(HANG, { swing: ARM_SWING + bob(t, 0.9, 5), bend: ARM_BEND }, raise), head: puzzled ? 5 * wave(t, 1.6) : 0 },
  }
}

function Queue({ t }: SceneProps) {
  return (
    <>
      {QUEUE_X.map((x, i) => {
        const pop = span(t, 0.15 + 0.2 * i, 0.55 + 0.2 * i, easeOut)
        return (
          <Layer key={x} scale={0.8 + 0.2 * pop} opacity={Math.min(1, pop * 4)} origin={[x, ROW_Y]}>
            <ellipse cx={x} cy={ROW_Y + 0.6} rx="7" ry="1.5" fill="#000000" opacity="0.1" />
            <Person {...kidAt(t, i)} />
          </Layer>
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const lead = leadAt(t)
  const leadPop = span(t, 0.0, 0.4, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // 小鳥が 空を よこぎる
  const fly = span(t, 0.2, 3.0)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {fly > 0 && fly < 1 && <Bird x={118 - fly * 130} y={12 + Math.sin(fly * 6) * 2} t={t} flying facing="left" />}
        <Queue t={t} />
        {/* お手本の 子: 立っている あいだ ずっと れつ の いちばん 左。すすむと てまえ へ(いつも 子たち より 前に 描く) */}
        <Layer scale={0.8 + 0.2 * leadPop} opacity={Math.min(1, leadPop * 4)} origin={[LEAD_X, ROW_Y]}>
          <ellipse cx={LEAD_X} cy={lead.y + 0.6} rx={7 * ((lead.height ?? ROW_HEIGHT) / ROW_HEIGHT)} ry="1.5" fill="#000000" opacity="0.1" />
          <Person {...lead} />
        </Layer>
        {/* 「どう やるの?」 */}
        {QUEUE_X.slice(0, 3).map((x, i) => (
          <Question key={x} x={x + 7} y={ROW_Y - ROW_HEIGHT - 2} show={during(t, WONDER + 0.15 * i, NOTICE - 0.1, 0.2)} t={t + i} size={7} />
        ))}
        <Notice x={LEAD_X} y={ROW_Y - ROW_HEIGHT * 0.78} r={ROW_HEIGHT * 0.12} show={during(t, NOTICE, STEP + 0.3, 0.15)} dir={1} />
        <Hearts t={t} x={QUEUE_X[1]} y={ROW_Y - ROW_HEIGHT - 3} show={during(t, COPY + 0.6, INK, 0.2)} color={PALETTE.heart} />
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
    { at: 0, label: '子どもたちが 一れつに ならぶ', sound: 'pop' },
    { at: WONDER, label: '「どう やるの?」みんな こまり顔' },
    { at: STEP, label: 'ひとり れつ から まえへ でる', sound: 'pop' },
    { at: SHOW, label: 'うでを 高く あげて お手本を みせる' },
    { at: COPY, label: 'みんなも まねして にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '例 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
