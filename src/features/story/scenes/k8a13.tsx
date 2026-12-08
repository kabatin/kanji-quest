/*
 * 訓(くん): 川を 見て、せんせいが「かわ」と よみかた を おしえる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目 … せんせい の 口から ひろがる ことば の ひびき(言 の 上の よこ線)
 *   5・6・7画目 … 口(ことば が でてくる ところ)
 *   8・9・10画目(川) … 川の ながれ 3本(上から 下へ ながれる 水の すじ)
 *
 * ながれ
 *   川の ある のはらが できる → せんせい と 子どもが あるいてくる
 *   → 子どもは 川を 見て「これ なに?」と 首を かしげる
 *   → せんせいが 川を ゆびさして「かわ」と いう → 子どもも まねして「かわ!」と 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「訓」が のこる
 *
 * 人は Person、あるきは walk。「かわ」の こえ は 口から ひろがる ふしぎな 弧(ひびき)で 見せる。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Question, walk, type PersonProps } from '../sceneFigures'

const CHAR = '訓'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const ARRIVE = 2.3
const ASK = 2.5
const TEACH = 3.5
const REPLY = 5.0
const JOY = 5.8
const INK = 6.7
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const TEACHER_X = 35
const KID_X = 14
const TEACHER_HEIGHT = 58
const KID_HEIGHT = 44
/** 川の 水の はば(左の きし と 右の きし) */
const WATER_L = 47.5
const WATER_R = 99
const WATER_TOP = 13
/** せんせい が ゆびさす 水の 上 */
const POINT_AT: readonly [number, number] = [64, 52]
const SOUND = '#f2a93b'

/** 川: 上から 下へ ながれる。まん中の すじ 3本 が 8・9・10画目 */
function River({ t }: SceneProps) {
  const grow = span(t, 0, 0.9, easeOut)
  const shimmer = 0.55 + wave(t, 1.3) * 0.15
  return (
    <Layer scaleY={grow} origin={[73, WATER_TOP]}>
      <path d={`M${WATER_L - 3} ${WATER_TOP} Q73 ${WATER_TOP - 5} ${WATER_R + 3} ${WATER_TOP} V112 H${WATER_L - 3} Z`} fill={PALETTE.grass} />
      <path d={`M${WATER_L} ${WATER_TOP + 1} Q73 ${WATER_TOP - 3} ${WATER_R} ${WATER_TOP + 1} V112 H${WATER_L} Z`} fill={PALETTE.water} />
      <path d={`M${WATER_L} 62 H${WATER_R} V112 H${WATER_L} Z`} fill={PALETTE.waterDark} opacity="0.25" />
      {[8, 9, 10].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.waterLight} width={2.6} opacity={shimmer} />
      ))}
    </Layer>
  )
}

/** 川に ういた 葉っぱが 上から 下へ ながれていく(ながれが 見える) */
function FloatingLeaf({ t }: SceneProps) {
  const p = span(t, 1.0, 6.2)
  if (p <= 0 || p >= 1) return null
  const x = 64 + Math.sin(p * 9) * 2.2
  const y = 20 + p * 76
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${y}) rotate(${Math.sin(p * 9) * 25 + 20})`} />
}

/** 口から ひろがる 「こえ」の 弧。向きは 右 */
function Voice({ x, y, t, from, to, size }: { readonly x: number; readonly y: number; readonly t: number; readonly from: number; readonly to: number; readonly size: number }) {
  const show = during(t, from, to, 0.15)
  if (show <= 0) return null
  return (
    <g fill="none" stroke={SOUND} strokeWidth="1.1" strokeLinecap="round" opacity={show}>
      {[0, 0.33, 0.66].map((offset) => {
        const p = (((t - from) * 1.5 + offset) % 1 + 1) % 1
        const r = (3 + p * 9) * size
        const a = 0.6
        return <path key={offset} opacity={Math.sin(p * Math.PI)} d={`M${x + Math.cos(-a) * r} ${y + Math.sin(-a) * r} A${r} ${r} 0 0 1 ${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`} />
      })}
    </g>
  )
}

/** せんせい の 場所と かっこう */
function teacherAt(t: number): PersonProps {
  const walking = walk(t, { from: -6, to: TEACHER_X, start: WALK_FROM, end: ARRIVE, build: 'adult', height: TEACHER_HEIGHT })
  const point = span(t, TEACH - 0.4, TEACH, easeInOut) * (1 - span(t, REPLY + 0.6, REPLY + 1.0, easeInOut))
  const arm = mixLimb({ swing: 3, bend: 8 }, { to: POINT_AT }, point)
  const talking = t >= TEACH && t < TEACH + 1.3
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.woman,
    face: talking ? 'joy' : t >= REPLY ? 'smile' : 'normal',
    pose: { ...walking.pose, leftArm: t < ARRIVE ? walking.pose.leftArm : arm, torso: point * 4, head: -point * 3 },
  }
}

/** 子ども の 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -30, to: KID_X, start: WALK_FROM + 0.1, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const tilt = during(t, ASK, TEACH + 0.1, 0.25)
  const jump = span(t, JOY, JOY + 0.6)
  const speaking = t >= REPLY && t < REPLY + 1.0
  const face = t >= JOY ? 'joy' : t >= TEACH + 1.3 && !speaking ? 'smile' : speaking ? 'surprised' : t >= TEACH ? 'surprised' : t >= ASK ? 'worried' : 'normal'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lift: Math.sin(jump * Math.PI) * 3,
    pose: { ...walking.pose, torso: tilt * 5, head: tilt * 8 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const teacher = teacherAt(t)
  const kid = kidAt(t)
  const tHead = personRig(teacher).world.head
  const kHead = personRig(kid).world.head
  const tMouth: readonly [number, number] = [tHead[0] + 5.4, tHead[1] + 1.8]
  const kMouth: readonly [number, number] = [kHead[0] + 4.4, kHead[1] + 1.6]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // 子どもの うれしい しゅんかん だけ ハート
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[14, 12]} clouds={[[30, 12, 0.7]]} tufts={[4, 30]} />
        <River t={t} />
        <FloatingLeaf t={t} />
        <Bird x={118 - span(t, 0.8, 4.6) * 130} y={9 + Math.sin(t * 2) * 1.5} t={t} flying />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...teacher} />
          <Person {...kid} />
        </Layer>
        <Question x={kHead[0] + 2} y={kHead[1] - 10} show={during(t, ASK, TEACH, 0.2)} t={t} />
        <Voice x={tMouth[0]} y={tMouth[1]} t={t} from={TEACH} to={TEACH + 1.3} size={1} />
        <Voice x={kMouth[0]} y={kMouth[1]} t={t} from={REPLY} to={REPLY + 1.0} size={0.8} />
        <Hearts t={t} x={kHead[0]} y={kHead[1] - 8} show={during(t, JOY, INK - 0.1, 0.2)} />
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
    { at: 0, label: '川の ある のはらが できる', sound: 'pop' },
    { at: WALK_FROM, label: 'せんせい と 子どもが あるいてくる' },
    { at: ASK, label: '子どもは 川を 見て「なに?」', sound: 'pop' },
    { at: TEACH, label: 'せんせいが 川を ゆびさして「かわ」と いう' },
    { at: REPLY, label: '子どもも「かわ!」と まねして 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '訓 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
