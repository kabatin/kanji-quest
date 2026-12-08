/*
 * 均(きん・ならす): トンボで うんどうじょうの つちを ならして、どこも たいらに なる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(土) … うんどうじょうの つち。でこぼこの じめんが、トンボの とおった ところから たいらに なる
 *   4画目(ノ)    … トンボの え(もつ ところ から、じめんの 板 へ むかって ななめに おりる ぼう)
 *   5〜7画目(匀) … トンボを おす 子の 体 と、ならされて そろった つち
 *                   (字と ぴったり は 重ならない。だいたい 同じ むき)
 *
 * ながれ
 *   子が トンボを ひいて やってくる → でこぼこの うんどうじょうを 見て こまる
 *   → 「よいしょ」と トンボを おして すすむ(とおった あとは たいらに なる)
 *   → ぜんぶ たいらに なって、子は ほっと にっこり。小鳥が おりてきて ぴょんぴょん あるく
 *   → ほね が ひかって、絵が うすくなり、字「均」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, PALETTE, Person, Sigh, Sweat, walk, type Expression } from '../sceneFigures'

const CHAR = '均'

/** くぎり の時間(秒) */
const ARRIVE = 0.5
const STOP = 2.1
/** トンボを おしはじめる */
const PUSH = 3.2
/** おしおわり(ぜんぶ たいら) */
const LEVELED = 7.2
const INK = 8.3
const DONE = 11.0
const DURATION = 11.6

/** たいらな じめんの 高さ(y) と、子の 足もと */
const FLAT = 94.8
const FEET = 96.2
/** 子の 足もと の x。画面の 右そとから きて、左へ おしていく(左むき) */
const START_X = 128
const WAIT_X = 82
const END_X = 30
const HEIGHT = 44
/** トンボの 板 は 子の 足もと より これだけ 左 に ある */
const BOARD_GAP = 23

/** でこぼこ の 山(x, 高さ, はば)。マイナスの 高さ は くぼみ */
const BUMPS: readonly (readonly [number, number, number])[] = [
  [8, 3.6, 4],
  [17, -1.8, 2.6],
  [25, 4.4, 4.6],
  [35, 3, 3.4],
  [43, -1.6, 2.6],
  [50, 4.8, 4.2],
  [59, 2.4, 3],
]

const smooth = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/** トンボの 板の x(子の こし の x から きまる) */
const boardAt = (personX: number) => personX - BOARD_GAP

/** じめんの 高さ(y)。でこぼこ は、トンボの 左 だけ のこる。おす ときは 板の まえ に つちが たまる */
function groundY(x: number, board: number, pushing: number, grow: number) {
  const bumpy = BUMPS.reduce((sum, [bx, h, w]) => sum + h * 1.7 * Math.exp(-(((x - bx) / (w * 1.4)) ** 2)), 0)
  const untouched = 1 - smooth(board - 3, board + 1, x)
  const heap = 2.4 * pushing * Math.exp(-(((x - (board - 3.4)) / 2.6) ** 2))
  return FLAT - (bumpy * untouched + heap) * grow
}

/** うんどうじょう の つち。でこぼこ は はじめに むくっと 出る */
function Yard({ t, board, pushing }: { readonly t: number; readonly board: number; readonly pushing: number }) {
  const grow = span(t, 0.1, 0.8, backOut)
  const points: string[] = []
  for (let x = -2; x <= 111; x += 1) points.push(`${x} ${groundY(x, board, pushing, grow).toFixed(2)}`)
  const edge = `M${points.join(' L')}`
  return (
    <>
      <path d={`${edge} L111 110 L-2 110 Z`} fill={PALETTE.soil} />
      <path d={edge} fill="none" stroke="#cfa273" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* つちの つぶ。でこぼこの うえ にも 小石 */}
      {[6, 21, 33, 47, 63, 78, 95].map((x, i) => (
        <ellipse key={x} cx={x} cy={groundY(x, board, pushing, grow) + 3.4 + (i % 3) * 2.6} rx="1.5" ry="0.9" fill={PALETTE.soilDark} opacity="0.7" />
      ))}
    </>
  )
}

/** トンボ。え の 先は 子の 手、はんたいの 先は 地面に つく 板 */
function rakePole(hip: number, board: number) {
  const top = { x: hip - 3.5, y: 70 }
  const foot = { x: board + 0.4, y: 90.2 }
  const at = (s: number): readonly [number, number] => [top.x + (foot.x - top.x) * s, top.y + (foot.y - top.y) * s]
  return { top, foot, at }
}

function RakeBoard({ board }: { readonly board: number }) {
  return (
    <g>
      <rect x={board - 1.5} y={FLAT - 6.8} width="3" height="7.4" rx="1" fill={PALETTE.bark} />
      <rect x={board - 2.4} y={FLAT - 1.4} width="4.8" height="2" rx="1" fill={PALETTE.barkDark} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const w = walk(t, { from: START_X, to: WAIT_X, start: ARRIVE, end: STOP, build: 'child', height: HEIGHT, armSwing: 10 })
  const push = walk(t, { from: WAIT_X, to: END_X, start: PUSH, end: LEVELED, build: 'child', height: HEIGHT, step: 8.5, armSwing: 6 })
  const gait = t >= PUSH ? push : w
  const hip = gait.x
  const pushing = t >= PUSH && t < LEVELED ? 1 : 0
  const board = boardAt(hip)
  const pole = rakePole(hip, board)
  const happy = span(t, LEVELED, LEVELED + 0.5, easeOut)

  const face: Expression = t < STOP ? 'normal' : t < PUSH ? 'worried' : t < LEVELED ? 'strain' : 'joy'
  // おすとき は 上体を まえ(左)へ かたむけ、ちからを こめる
  const lean = mix(t, PUSH - 0.2, PUSH + 0.4, 0, 7, easeInOut) * (1 - happy)
  const hop = Math.abs(wave(t - LEVELED, 0.6)) * 1.4 * during(t, LEVELED + 0.2, INK - 0.3, 0.2)
  // 手: 2つの 手 を え の うえ の 2か所 に かける
  const rightHand = pole.at(0.42)
  const leftHand = pole.at(0.2)
  const rightArm = mixLimb(gait.pose.rightArm ?? { swing: 4, bend: 8 }, { to: rightHand }, 1)
  const leftArm = mixLimb(gait.pose.leftArm ?? { swing: 4, bend: 8 }, { to: leftHand }, 1)
  const pose = { ...gait.pose, rightArm, leftArm, torso: lean, head: t < STOP ? 0 : t < PUSH ? 6 : 2 }

  const dustP = pushing ? ((t - PUSH) % 0.7) / 0.7 : 0
  const sweatShow = during(t, PUSH + 1.2, LEVELED - 0.4, 0.3)
  const poleLine = (
    <line x1={pole.top.x} y1={pole.top.y} x2={pole.foot.x} y2={pole.foot.y} stroke={PALETTE.bark} strokeWidth="1.7" strokeLinecap="round" />
  )

  // 小鳥: たいらに なった つちに おりてきて、ぴょんぴょん あるく
  const land = span(t, LEVELED + 0.4, LEVELED + 1.3, easeOut)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={100} tufts={[]} />
        <Yard t={t} board={board} pushing={pushing} />
        <Layer opacity={span(t, ARRIVE - 0.2, ARRIVE)}>
          <RakeBoard board={board} />
          <Dust x={board} y={FLAT + 0.6} p={dustP} reach={4} />
          <Person x={hip} y={FEET} facing="left" build="child" height={HEIGHT} look={LOOKS.boy} face={face} lift={hop} pose={pose} held={poleLine} />
          <Sweat t={t} x={hip - 8} y={FEET - HEIGHT - 3} show={sweatShow} dir={1} />
          <Sigh x={hip - 6} y={FEET - HEIGHT * 0.78} p={span(t, STOP + 0.1, PUSH - 0.1, easeOut)} show={during(t, STOP + 0.1, PUSH - 0.1, 0.2)} />
        </Layer>
        {land > 0 && <Bird x={64 + (1 - land) * 30 - span(t, LEVELED + 1.4, INK, easeInOut) * 10} y={FLAT - 2.8 - Math.sin(land * Math.PI) * 14} t={t} flying={land < 1} facing="right" />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'でこぼこの うんどうじょう', sound: 'pop' },
    { at: ARRIVE, label: '子が トンボを ひいて やってくる' },
    { at: STOP, label: 'でこぼこで こまった', sound: 'pop' },
    { at: PUSH, label: 'トンボで つちを ならしていく' },
    { at: LEVELED, label: 'どこも たいらに なった', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '均 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
