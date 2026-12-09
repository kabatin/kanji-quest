/*
 * 党(とう): おなじ かんがえの なかまが、たてものに あつまる。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)    … たてものの やねの まんなかに たつ、赤い 旗(はた)の ぼう
 *   2・3画目     … ぼうの 左右に ななめに たつ、ほかの 旗の ぼう(3本で 目じるし)
 *   4画目(丿)    … やねを ささえる 左の はしら
 *   5画目(一)    … たてものの やね(ひさし)
 *   6〜8画目     … たてものの 入り口(口の かたち)。8画目は 入り口の 下の しきい
 *   9・10画目    … 入り口から 前へ のびる 2本の 道(みんなが あるいてくる 道)
 *
 * ながれ
 *   たてものが たって、赤い 旗が あがる → ひとりの 子が あるいてきて、旗の 色が 自分と おなじと 気づく
 *   → 「おーい」と よぶ → おなじ 赤い 服の なかまが 左右から あつまってくる
 *   → 入り口が ひらいて、みんなで ばんざい → ほね が ひかって、絵が うすくなり、字「党」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, Hearts, LOOKS, mixLimb, Notice, Person, personRig, turnAround, walk, type Expression, type LimbAngles, type Look } from '../sceneFigures'

const CHAR = '党'

/** くぎり の時間(秒) */
const FLAGS = 0.9
const GIRL = 1.3
const ARRIVE = 3.0
const NOTICE = 3.3
const CALL = 4.3
const COME = 4.5
const OPEN = 6.6
const INK = 8.0
const DONE = 11.2
const DURATION = 12

const GROUND = 96
/** なかまの 服の 赤(旗と おなじ 色。「おなじ かんがえ」の しるし) */
const TEAM = CLOTHES.red.top
const FLAG_RED = '#e8534a'
const FLAG_RED_DARK = '#c23f38'

/** たてもの。やね は 5画目、入り口 は 6〜8画目、はしら は 4画目 */
const ROOF = { left: 17, right: 93, top: 33.5, bottom: 43 } as const
const WALL = { left: 22, right: 87, bottom: 66 } as const
const DOOR = { left: 37, right: 70, top: 47, floor: 62 } as const

function Building({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const lit = span(t, OPEN, OPEN + 0.6)
  // 入り口の とびら は 左右に ひらく
  const leaf = 1 - span(t, OPEN, OPEN + 0.7, easeInOut)
  const doorW = DOOR.right - DOOR.left
  return (
    <>
      <ellipse cx="54.5" cy="67" rx={36 * rise} ry="2.4" fill="#000000" opacity="0.12" />
      <Layer scaleY={rise} origin={[54.5, WALL.bottom]}>
        {/* かべ と 土だい */}
        <rect x={WALL.left} y={ROOF.bottom - 1} width={WALL.right - WALL.left} height={WALL.bottom - ROOF.bottom + 1} fill="#f6e4c3" />
        <rect x={WALL.left} y="62" width={WALL.right - WALL.left} height={WALL.bottom - 62} fill="#c9b79a" />
        {/* 左の はしら(4画目) */}
        <Bone char={CHAR} n={4} color="#b98a5e" width={3.4} />
        {/* 入り口(6〜8画目) の おく: あかり が つくと あたたかい 色 */}
        <rect x={DOOR.left} y={DOOR.top} width={doorW} height={DOOR.floor - DOOR.top} fill="#6b5446" />
        <rect x={DOOR.left} y={DOOR.top} width={doorW} height={DOOR.floor - DOOR.top} fill="#ffd98a" opacity={lit} />
        {/* とびら(左右) */}
        <rect x={DOOR.left} y={DOOR.top} width={(doorW / 2) * leaf} height={DOOR.floor - DOOR.top} fill="#a8703f" />
        <rect x={DOOR.right - (doorW / 2) * leaf} y={DOOR.top} width={(doorW / 2) * leaf} height={DOOR.floor - DOOR.top} fill="#a8703f" />
        {/* しきい(8画目) */}
        <rect x={DOOR.left - 1.5} y={DOOR.floor} width={doorW + 3} height="3" rx="1" fill="#e9dcc2" />
        {/* やね(5画目) */}
        <rect x={ROOF.left} y={ROOF.top} width={ROOF.right - ROOF.left} height={ROOF.bottom - ROOF.top} rx="2.4" fill="#c2574b" />
        <rect x={ROOF.left} y={ROOF.bottom - 2.6} width={ROOF.right - ROOF.left} height="2.6" rx="1.2" fill="#9f4339" />
      </Layer>
    </>
  )
}

/** 旗の ぼう(1〜3画目)と 旗。ぼうが たって、旗が ひらひら ひろがる */
const POLES = [
  { n: 1, tip: [52.5, 13.4], base: [54, 34.1], dir: 1 },
  { n: 2, tip: [29, 19.7], base: [38.3, 31], dir: -1 },
  { n: 3, tip: [77, 16.3], base: [68.8, 32], dir: 1 },
] as const

function Flags({ t }: SceneProps) {
  const up = span(t, FLAGS - 0.4, FLAGS + 0.4, backOut)
  const unfurl = span(t, FLAGS + 0.1, FLAGS + 0.7, easeOut)
  if (up <= 0) return null
  return (
    <Layer scale={up} origin={[54.5, ROOF.top]}>
      {POLES.map((p, i) => {
        const [x, y] = p.tip
        const flap = wave(t + i * 0.3, 0.9) * 1.1
        const len = 9.5 * unfurl * p.dir
        return (
          <g key={p.n}>
            <Bone char={CHAR} n={p.n} color="#8a7260" width={1.5} />
            <rect x={p.base[0] - 2.2} y={p.base[1] - 0.6} width="4.4" height={ROOF.top + 2 - p.base[1]} rx="1" fill="#8a7260" />
            <path d={`M${x} ${y} Q${x + len * 0.5} ${y - 1.2 + flap} ${x + len} ${y + 1.2 + flap} Q${x + len * 0.5} ${y + 3.4 + flap} ${x} ${y + 5.4} Z`} fill={FLAG_RED} />
            <path d={`M${x} ${y + 3.6} Q${x + len * 0.5} ${y + 3.2 + flap} ${x + len * 0.92} ${y + 1.8 + flap} Q${x + len * 0.5} ${y + 3.8 + flap} ${x} ${y + 5.4} Z`} fill={FLAG_RED_DARK} />
            <circle cx={x} cy={y} r="1.1" fill="#ffd24a" />
          </g>
        )
      })}
    </Layer>
  )
}

/** 入り口から 前へ のびる 2本の 道(9・10画目)。つちの 道 */
function Roads({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.9)
  return (
    <Layer opacity={grow}>
      {[9, 10].map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#e2c895" width={5.4} />
      ))}
    </Layer>
  )
}

type Mate = {
  /** あるきだす 時刻 と ついた 時刻 */
  readonly start: number
  readonly end: number
  readonly from: number
  readonly to: number
  readonly height: number
  readonly build: 'child' | 'teen' | 'adult'
  readonly look: Look
}

function Mate1({ t, mate }: { readonly t: number; readonly mate: Mate }) {
  if (t < mate.start) return null
  const w = walk(t, { from: mate.from, to: mate.to, start: mate.start, end: mate.end, build: mate.build, height: mate.height, step: mate.height * 0.4 })
  const arrived = t >= mate.end
  const turn = arrived ? turnAround(t, mate.end, w.facing, 'front') : {}
  // ついて ばんざい(入り口が ひらく ころ)
  const cheer = span(t, OPEN + 0.2, OPEN + 0.6, easeOut)
  const bob = Math.abs(wave(t - OPEN, 0.55)) * 1.8 * cheer
  const arm: LimbAngles = { swing: 148 + wave(t, 0.5) * 6, bend: 12 }
  const front = arrived && t >= mate.end + 0.3
  const pose = front ? { leftArm: mixLimb({ swing: 6, bend: 8 }, arm, cheer), rightArm: mixLimb({ swing: 6, bend: 8 }, arm, cheer) } : w.pose
  return <Person {...w} {...turn} y={GROUND} lift={bob} look={mate.look} face={arrived ? 'joy' : 'smile'} pose={pose} />
}

/** 主役の 子 */
function Girl({ t }: SceneProps) {
  if (t < GIRL) return null
  const w = walk(t, { from: -12, to: 12, start: GIRL, end: ARRIVE, build: 'child', height: 44, step: 15 })
  const arrived = t >= ARRIVE
  const turn = arrived ? turnAround(t, ARRIVE, 'right', 'front') : {}
  const front = t >= ARRIVE + 0.3
  const face: Expression = t < NOTICE ? 'sad' : t < NOTICE + 0.7 ? 'surprised' : t < OPEN ? 'smile' : 'joy'
  const callP = span(t, CALL - 0.2, CALL + 0.25, easeOut)
  const cheer = span(t, OPEN + 0.2, OPEN + 0.6, easeOut)
  const hand = { swing: 6, bend: 8 }
  // 「おーい」: 右手(画面の 左)を ふる。ばんざいで りょうてを あげる
  const calling: LimbAngles = { swing: 140 * callP + 6 * (1 - callP), bend: 10 + wave(t, 0.5) * 16 * callP * (1 - cheer) }
  const banzai: LimbAngles = { swing: 150 + wave(t, 0.5) * 6, bend: 12 }
  const rightArm = mixLimb(calling, banzai, cheer)
  const leftArm = mixLimb(hand, banzai, cheer)
    const hop = Math.abs(wave(t - OPEN, 0.55)) * 2.2 * cheer
  const pose = front ? { rightArm, leftArm, head: t < NOTICE ? 4 : 0 } : w.pose
  const placed = { ...w, ...turn, y: GROUND, lift: hop, look: LOOKS_GIRL, face, pose }
  const head = personRig({ ...placed, facing: front ? 'front' : placed.facing }).world.head
  return (
    <>
      <Person {...placed} gazeY={t < NOTICE ? 0 : -1} gaze={t < NOTICE ? 0 : 0.2} />
      <Notice x={head[0]} y={head[1]} r={5} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
      <Hearts t={t} x={head[0] + 7} y={head[1] - 5} show={during(t, OPEN + 0.4, DONE - 1, 0.3)} />
    </>
  )
}

const LOOKS_GIRL = { ...LOOKS.girl, top: TEAM }

/** 「おーい」の こえ。右手の ほうへ ひろがる すじ */
function Voice({ t }: SceneProps) {
  const show = during(t, CALL, COME + 0.8, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.2" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (t - CALL + offset) % 1
        return <path key={offset} d={`M${24 + p * 7} ${44 - p * 1.4} Q${26 + p * 7} 46.6 ${24 + p * 7} ${49.2 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** なかま。いちばん とおくまで 行く人から じゅんに(おいこさない ように) */
const MATES: readonly Mate[] = [
  { start: COME - 0.2, end: COME + 1.5, from: 122, to: 94, height: 50, build: 'teen', look: { ...LOOKS.studentGirl, top: TEAM } },
  { start: COME + 0.3, end: COME + 1.8, from: -14, to: 28, height: 44, build: 'child', look: { ...LOOKS.boy, top: TEAM } },
  { start: COME + 0.5, end: COME + 2.0, from: 122, to: 80, height: 54, build: 'adult', look: { ...LOOKS.woman, top: TEAM } },
]

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Roads t={t} />
        <Building t={t} />
        <Flags t={t} />
        <Girl t={t} />
        <Voice t={t} />
        {MATES.map((m) => (
          <Mate1 key={m.to} t={t} mate={m} />
        ))}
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
    { at: 0, label: 'たてものが たち、旗が あがる', sound: 'pop' },
    { at: GIRL, label: 'ひとりの 子が あるいてくる' },
    { at: NOTICE, label: '旗が 自分の 服と おなじ 赤と 気づく', sound: 'pop' },
    { at: CALL, label: '「おーい」と なかまを よぶ' },
    { at: COME, label: 'おなじ 赤い 服の なかまが あつまる' },
    { at: OPEN, label: '入り口が ひらいて、みんなで ばんざい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '党 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
