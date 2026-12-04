/*
 * 題(だい): 子どもが 作文の あたま(いちばん 上)に、おはなしの なまえ(題)を かく。
 *
 * ほね(画と絵の対応)
 *   是(だい)1〜9画目   … 左がわ。日 と 足 の かたち。(絵では 左はんぶんに 子どもの あたま・どう・つくえの 左が かさなる)
 *   頁(あたま)10〜18画目 … 右がわ。作文の 紙の あたま(いちばん 上)に 題を かく ところ
 *   字の 左右の 場所は、絵の 子ども(左)と 紙(右)の 位置に だいたい 合わせた
 *
 * ながれ
 *   へや と つくえ と 作文の 紙が できる(紙の いちばん 上は ぽっかり あいている)
 *   → 子どもが あるいてきて いすに すわる
 *   → 「なまえが ない…?」と こまる(はてな、あせ)
 *   → 「はっ」と ひらめく
 *   → えんぴつで 紙の あたまに 題を かく → にっこり、大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「題」が のこる
 *
 * 人は Person(あるき walk、すわり posture('sitChair')、いす Chair、つくえ Desk)。
 * 紙と 題の かきあと は、この場面 だけの 物なので ここで 描く。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Chair, Desk, deskHeight, Hearts, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Question, Room, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '題'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const SIT = 2.0
const WORRY = 2.5
const IDEA = 4.0
const WRITE_FROM = 4.5
const WRITE_TO = 6.2
const INK = 6.9
const DONE = 10.5
const DURATION = 11.3

const FLOOR = 96
const KID_X = 40
const KID_HEIGHT = 44
const DESK_X = 65
const DESK_WIDTH = 40
/** つくえ の 上の 面 が 見える ふかさ(おく の へり まで) */
const DESK_DEPTH = 12
const DESK_H = deskHeight('child', KID_HEIGHT)
/** つくえ の 手前の へり の 高さ(y) */
const SURFACE = FLOOR - DESK_H

/** 作文の 紙(上の 面 の 上。おく の へり が あたま) */
const PAPER_FAR = SURFACE - DESK_DEPTH + 0.9
const PAPER_NEAR = SURFACE - 1.1
const PAPER_FAR_X: readonly [number, number] = [51.6, 80.4]
const PAPER_NEAR_X: readonly [number, number] = [49.6, 83.4]
/** 題を かく 線(紙の あたま)。左から 右へ */
const TITLE_Y = PAPER_FAR + 3.4
const TITLE_X: readonly [number, number] = [55, 74]
/** 手 は えんぴつの 先の 少し 上 */
const HAND_ABOVE_TIP: readonly [number, number] = [-1.4, -4.2]

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** 題の かきあと: 左から q(0〜1) まで、ちいさく うねる ふでの あと */
function titlePoint(q: number): Pt {
  const x = lerp(TITLE_X[0], TITLE_X[1], q)
  return [x, TITLE_Y + Math.sin(q * 46) * 0.95]
}

function titlePath(q: number): string {
  if (q <= 0) return ''
  const n = Math.max(2, Math.ceil(70 * q))
  return Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = titlePoint((q * i) / n)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }).join(' ')
}

/** 作文の 紙。本文の 行は もう 書いてある。あたまは あいている */
function Paper({ t }: SceneProps) {
  const written = titlePath(span(t, WRITE_FROM, WRITE_TO, easeInOut))
  const rows = [PAPER_NEAR - 1.5, PAPER_NEAR - 3.3, PAPER_NEAR - 5.1]
  const widthAt = (y: number): readonly [number, number] => {
    const k = (y - PAPER_FAR) / (PAPER_NEAR - PAPER_FAR)
    return [lerp(PAPER_FAR_X[0], PAPER_NEAR_X[0], k) + 1.6, lerp(PAPER_FAR_X[1], PAPER_NEAR_X[1], k) - 1.6]
  }
  return (
    <g>
      <path d={`M${PAPER_FAR_X[0]} ${PAPER_FAR} H${PAPER_FAR_X[1]} L${PAPER_NEAR_X[1]} ${PAPER_NEAR} H${PAPER_NEAR_X[0]} Z`} fill="#fffdf4" stroke="#d9d2bd" strokeWidth="0.4" />
      {/* あたまの あいた ところ(題を かく ばしょ)に、うすい しるし */}
      <path d={`M${TITLE_X[0] - 1} ${TITLE_Y + 2} H${TITLE_X[1] + 1}`} stroke="#d9d2bd" strokeWidth="0.5" strokeDasharray="1.2 1" />
      {rows.map((y) => {
        const [a, b] = widthAt(y)
        return <path key={y} d={`M${a.toFixed(2)} ${y} H${b.toFixed(2)}`} stroke="#b9b3a3" strokeWidth="0.6" strokeLinecap="round" />
      })}
      {written && <path d={written} fill="none" stroke="#2f2a26" strokeWidth="0.85" strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  )
}

/** 子どもの 場所と かっこう。あるいてきて、いすに すわり、こまって、ひらめいて、題を かく */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: ARRIVE, end: SIT - 0.05, build: 'child', height: KID_HEIGHT })
  const sit = mixPose(posture('stand', 'right'), posture('sitChair', 'right'), span(t, SIT - 0.05, SIT + 0.3, easeInOut))
  const base: PersonProps = { x: KID_X, y: FLOOR, facing: 'right', build: 'child', height: KID_HEIGHT, look: LOOKS.boy, pose: posture('sitChair', 'right') }
  const head = personRig(base).world.head
  // 手は あごへ(こまって かんがえる) → 紙へ(えんぴつを もつ)
  const chin: Limb = { to: [head[0] + 3, head[1] + 4.5] }
  const tip = titlePoint(span(t, WRITE_FROM, WRITE_TO, easeInOut))
  const writing: Limb = { to: [tip[0] + HAND_ABOVE_TIP[0], tip[1] + HAND_ABOVE_TIP[1]] }
  const lap = sit.leftArm ?? { swing: 20, bend: 40 }
  const toChin = span(t, WORRY, WORRY + 0.4, easeInOut) * (1 - span(t, IDEA, IDEA + 0.3))
  const toPaper = span(t, IDEA + 0.2, WRITE_FROM, easeInOut)
  const arm = toPaper > 0 ? mixLimb(chin, writing, toPaper) : mixLimb(lap, chin, toChin)
  const writingNow = t >= WRITE_FROM - 0.2 && t < WRITE_TO + 0.2
  const face = t >= WRITE_TO ? 'joy' : t >= WRITE_FROM ? 'smile' : t >= IDEA ? 'surprised' : t >= WORRY ? 'worried' : 'normal'
  const lean = mix(t, WRITE_FROM - 0.4, WRITE_FROM, 0, 14) * (1 - span(t, WRITE_TO + 0.2, WRITE_TO + 0.6))
  const headTilt = writingNow ? 10 : t >= WORRY && t < IDEA ? -6 + wave(t, 1.6) * 2 : 0
  return {
    ...(t < SIT ? walking : base),
    y: FLOOR,
    look: LOOKS.boy,
    face,
    gazeY: writingNow ? 1 : 0.4 * during(t, WORRY - 0.2, IDEA, 0.3),
    pose: t < SIT ? walking.pose : { ...sit, leftArm: arm, torso: lean, head: headTilt },
  }
}

/** 窓の そとを 小鳥が とんでいく(にぎやかし) */
function Sparrow({ t }: SceneProps) {
  const p = span(t, 5.0, 7.2)
  if (p <= 0 || p >= 1) return null
  return <Layer x={0} y={0}><g transform={`translate(${112 - p * 60} ${12 + Math.sin(p * 6) * 2})`}><ellipse cx="0" cy="0" rx="2.2" ry="1.5" fill="#a8743f" /><path d={`M0 0 q-2 ${-2.6 - wave(t, 0.25) * 1.6} -4 0`} fill="none" stroke="#7d5230" strokeWidth="0.8" strokeLinecap="round" /><circle cx="-2" cy="-0.6" r="1" fill="#a8743f" /></g></Layer>
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const holdPencil = t >= IDEA + 0.15 && t < WRITE_TO + 0.5
  const tip = titlePoint(span(t, WRITE_FROM, WRITE_TO, easeInOut))
  const pencilTip: Pt = holdPencil ? [tip[0], tip[1]] : [0, 0]
  const sitting = t >= SIT - 0.05
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const pop = span(t, 0.1, 0.7, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={74} window={[64, 14, 30, 24]} />
        <Sparrow t={t} />
        <Layer scale={pop} origin={[DESK_X, FLOOR]}>
          <Desk x={DESK_X} y={FLOOR} width={DESK_WIDTH} height={DESK_H} top={DESK_DEPTH} />
          <Paper t={t} />
        </Layer>
        {sitting && <Chair {...kid} />}
        <Person {...kid} opacity={span(t, ARRIVE - 0.05, ARRIVE + 0.1)} tools={holdPencil ? { left: { kind: 'pencil', tip: pencilTip } } : undefined} />
        <Question x={head[0] + 7} y={head[1] - 11} show={during(t, WORRY + 0.2, IDEA, 0.25)} t={t} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, WORRY + 0.3, IDEA, 0.2)} />
        <Notice x={head[0] + 1} y={head[1] - 12} r={4} show={during(t, IDEA, IDEA + 0.6, 0.15)} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - 8} show={during(t, WRITE_TO + 0.1, INK, 0.2)} />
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
    { at: 0, label: 'へや と つくえ と 作文の 紙', sound: 'pop' },
    { at: ARRIVE, label: '子どもが あるいてきて すわる' },
    { at: WORRY, label: '紙の あたまが あいている…?', sound: 'pop' },
    { at: IDEA, label: 'はっ! おはなしの なまえを つけよう' },
    { at: WRITE_FROM, label: '紙の あたまに 題を かく', sound: 'stroke' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '題 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
