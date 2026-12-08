/*
 * 径(けい・みち): まるい ひろばの まんなかを、まっすぐ あるく 子。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(彳)  … ひろばの ひだりがわ、子が まっすぐ すすむ「みち」(だいたい 同じ むき)
 *   4・5画目(又)  … 友だちが 手を ふって よぶ うで(右がわ)
 *   6〜8画目(土)  … 8画目は 子が あるく まっすぐな 線(ひろばの ちょっけい)、
 *                    7画目は その まんなか(ひろばの 中心)に 立つ しるし の ぼう
 *   (絵の線と字の画は ぴったり 重ならなくてよい。ながれの けっか として、だいたい おなじ むきに そろう)
 *
 * ながれ
 *   まるい ひろばの まえで、子が「ぐるっと まわるの かな?」と こまる
 *   → ひろばの むこうで 友だちが「おーい」と 手を ふる → 子は はっ と して、
 *   まんなかを まっすぐ あるく(足あとが 1本の線に ならぶ)
 *   → あっと いう間に ついて、二人で にっこり → ほね が ひかって、絵が うすくなり、字「径」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, Footprint, LOOKS, mixLimb, Notice, Person, Question, walk, walkPrints, type Expression, type WalkPlan } from '../sceneFigures'

const CHAR = '径'

/** くぎり の時間(秒) */
const FRIEND = 1.0
/** 友だちが 手を ふりはじめる */
const CALL = 2.3
/** 子が はっ と する */
const NOTICE = 3.0
const GO = 3.5
const ARRIVE = 6.1
const INK = 7.3
const DONE = 10.2
const DURATION = 10.8

const GROUND = 95
/** ひろば(まるい 石だたみ)。まんなかの x */
const PLAZA_X = 62
const PLAZA_RX = 37
const PLAZA_RY = 6
const START_X = 14
const END_X = 80
const FRIEND_X = 100
const HEIGHT = 44

const PLAN: WalkPlan = { from: START_X, to: END_X, start: GO, end: ARRIVE, build: 'child', height: HEIGHT }
const PRINTS = walkPrints(PLAN)

/** まるい ひろば。下から ひろがって 出てくる。まんなかに 小さな しるし の ぼう */
function Plaza({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const g = Math.max(0, grow)
  return (
    <Layer scaleX={g} scaleY={g} origin={[PLAZA_X, GROUND]}>
      <ellipse cx={PLAZA_X} cy={GROUND + 1} rx={PLAZA_RX + 2} ry={PLAZA_RY + 1.6} fill="#000000" opacity="0.1" />
      <ellipse cx={PLAZA_X} cy={GROUND} rx={PLAZA_RX} ry={PLAZA_RY} fill="#e3d2ae" />
      <ellipse cx={PLAZA_X} cy={GROUND} rx={PLAZA_RX - 4} ry={PLAZA_RY - 1.6} fill="#efe0be" />
      {/* ふちの 石 */}
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2
        return <ellipse key={i} cx={PLAZA_X + Math.cos(a) * (PLAZA_RX - 1.4)} cy={GROUND + Math.sin(a) * (PLAZA_RY - 0.5)} rx="2" ry="0.9" fill="#c9b48a" />
      })}
    </Layer>
  )
}

/** ひろばの まんなかの しるし。白い ぼうに 赤い 玉(7画目の あたり) */
function CenterPost({ t }: SceneProps) {
  const rise = Math.max(0, backOut(span(t, 0.5, 1.0)))
  return (
    <Layer scaleY={rise} origin={[PLAZA_X, GROUND]}>
      <rect x={PLAZA_X - 0.8} y={GROUND - 10} width="1.6" height="10" rx="0.8" fill="#ffffff" />
      <circle cx={PLAZA_X} cy={GROUND - 10.4} r="1.7" fill="#e5534b" />
    </Layer>
  )
}

/** 友だち。ひろばの むこうがわ(右)で、手を ふって よぶ。子が ついたら いっしょに よろこぶ */
function Friend({ t }: SceneProps) {
  const pop = span(t, FRIEND - 0.4, FRIEND + 0.3, easeOut)
  if (pop <= 0) return null
  const calling = during(t, CALL, ARRIVE - 0.4, 0.25)
  const raise = span(t, CALL, CALL + 0.4, easeOut) * (1 - span(t, ARRIVE - 0.4, ARRIVE + 0.1))
  const waving = { swing: 135 + wave(t, 0.5) * 10, bend: 14 + wave(t, 0.5) * 16 }
  const rest = { swing: 4, bend: 8 }
  const hop = Math.abs(wave(t - ARRIVE, 0.55)) * 2.4 * during(t, ARRIVE, INK - 0.3, 0.15)
  const face: Expression = t < ARRIVE ? 'smile' : 'joy'
  return (
    <Layer opacity={Math.min(1, pop * 1.5)}>
      <Person x={FRIEND_X} y={GROUND} facing="left" build="child" height={HEIGHT} look={LOOKS.girl} face={face} lift={hop} pose={{ leftArm: mixLimb(rest, waving, raise), rightArm: rest }} />
      {/* 「おーい」の こえ */}
      <g opacity={calling} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
        {[0, 0.33, 0.66].map((offset) => {
          const p = (t - CALL + offset) % 1
          return <path key={offset} d={`M${FRIEND_X - 9 - p * 7} 46 Q${FRIEND_X - 11 - p * 7} 49 ${FRIEND_X - 9 - p * 7} 52`} opacity={1 - p} />
        })}
      </g>
    </Layer>
  )
}

/** 主役の 子。まえで こまって、友だちに 気づき、まっすぐ あるいて、よろこぶ */
function Kid({ t }: SceneProps) {
  const w = walk(t, PLAN)
  const face: Expression = t < NOTICE ? 'worried' : t < GO ? 'surprised' : t < ARRIVE ? 'smile' : 'joy'
  // こまって いる あいだ は、ひろばを 見て 首を かしげる
  const wonder = during(t, 0.9, NOTICE, 0.3)
  const hop = Math.abs(wave(t - ARRIVE, 0.55)) * 2.4 * during(t, ARRIVE, INK - 0.3, 0.15)
  const pose = t < GO ? { head: wonder * (4 + wave(t, 1.4) * 5), torso: -wonder * 2 } : t < ARRIVE ? w.pose : { rightArm: mixLimb({ swing: 4, bend: 8 }, { swing: 115, bend: 30 + wave(t, 0.5) * 14 }, span(t, ARRIVE + 0.1, ARRIVE + 0.4)), head: 0 }
  return <Person {...w} y={GROUND} face={face} look={LOOKS.boy} lift={hop} pose={pose} />
}

/** ひろばの よこを とぶ 小鳥(にぎやかし) */
function Flyer({ t }: SceneProps) {
  const p = span(t, 0.8, 5.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 120} y={20 - Math.sin(p * Math.PI) * 6} t={t} flying size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const headY = GROUND - HEIGHT
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={8} y={97} grow={span(t, 0.4, 1)} />
        <Flower x={106} y={98} color="#f4a3c4" grow={span(t, 0.5, 1.1)} />
        <Plaza t={t} />
        <CenterPost t={t} />
        {PRINTS.map((p) => (
          <Footprint key={p.at} x={p.x} y={GROUND} facing={p.facing} size={4.6} grow={span(t, p.at, p.at + 0.25)} />
        ))}
        <Flyer t={t} />
        <Friend t={t} />
        <Kid t={t} />
        <Question x={START_X + 6} y={headY - 10} show={during(t, 1.1, NOTICE - 0.1, 0.25)} t={t} size={8} />
        <Notice x={START_X + 3} y={headY - 2} r={7} show={during(t, NOTICE, GO + 0.2, 0.1)} dir={1} />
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
    { at: 0, label: 'まるい ひろばが できる', sound: 'pop' },
    { at: 1.1, label: '子は「どう いこう?」と こまる' },
    { at: CALL, label: 'むこうで 友だちが「おーい」', sound: 'pop' },
    { at: GO, label: 'まんなかを まっすぐ あるく' },
    { at: ARRIVE, label: 'ついて、二人で にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '径 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
