/*
 * 尺(しゃく): しゃくとりむしが、ゆびで はかる ように 体を のばして ちぢめて すすむ。
 *
 * ほね(画と絵の対応)  ※ 分けない字。1つの絵として 重なればよい
 *   1・2画目(よこ)  … しゃくとりむしが 体を のばした ところ(上の よこ線 と その したの よこ線)
 *   3画目(ノ)       … 子どもの 体(あたまから しゃがんだ ひざへ)
 *   4画目(\)        … むしが おへそ の ほうへ すすむ みち(むしの 先と 葉っぱ)
 *   (ぴったり は 重ならない。だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   子どもが あるいてきて、草の 上の しゃくとりむしに 気づく → しゃがんで じっと 見る
 *   → むしは おいしそうな 葉っぱ めざして、のばして ちぢめて、ゆび 1本ぶん ずつ すすむ
 *   (子どもは ゆびで ながさを はかる) → 葉っぱに ついて むしゃむしゃ、子どもは 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「尺」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixPose, Notice, PALETTE, Person, personRig, posture, walk } from '../sceneFigures'

const CHAR = '尺'

/** くぎり の時間(秒) */
const ARRIVE_START = 0.4
const ARRIVE_END = 1.7
const CROUCH = 2.1
/** むしが すすみはじめる */
const INCH = 2.5
/** 1回の「のばして ちぢめる」の 長さ(秒) と 回数 */
const PERIOD = 1.1
const STEPS = 3
const REACHED = INCH + PERIOD * STEPS
const INK = 7.3
const DONE = 10.4
const DURATION = 11.3

const GROUND = 96
const CHILD_X = 27
const CHILD_HEIGHT = 44
/** むし:1回で すすむ きょり、体の 長さ、さいしょの おしり と あたま の x */
const STEP_LENGTH = 10
const BODY_LENGTH = 24
const TAIL_START = 44
const HEAD_START = 54
const LEAF_X = 91

const WORM_BODY = '#8ec63f'
const WORM_DARK = '#6aa22b'

/** しゃくとりむしの 場所: おしり と あたま の x。あたま を のばして → おしり を ひきよせる */
function wormAt(t: number): { readonly tail: number; readonly head: number } {
  const u = Math.min(Math.max((t - INCH) / PERIOD, 0), STEPS)
  const cycle = Math.min(Math.floor(u), STEPS - 1)
  const f = u - cycle
  const reach = span(f, 0, 0.5, easeInOut)
  const pull = span(f, 0.5, 1, easeInOut)
  return {
    head: HEAD_START + STEP_LENGTH * cycle + STEP_LENGTH * reach,
    tail: TAIL_START + STEP_LENGTH * cycle + STEP_LENGTH * pull,
  }
}

/** しゃくとりむし。おしり と あたま の 間が せまい ほど、せなかが たかく まるまる */
function Inchworm({ t, glad }: { readonly t: number; readonly glad: number }) {
  const { tail, head } = wormAt(t)
  const gap = head - tail
  // 体の 長さ は かわらない ので、はば が せまい ほど 山が たかく なる
  const hump = (0.9 * Math.sqrt(Math.max(0, BODY_LENGTH ** 2 - gap ** 2))) / 2
  const base = GROUND - 1.9
  const mid = (tail + head) / 2
  const chew = glad * Math.abs(wave(t, 0.35)) * 0.8
  const appear = span(t, 0.7, 1.2, easeOut)
  return (
    <Layer origin={[mid, GROUND]} scale={appear}>
      <ellipse cx={mid} cy={GROUND + 0.6} rx={gap / 2 + 4} ry="1.1" fill="#000000" opacity="0.12" />
      <path d={`M${tail} ${base} Q${mid} ${base - 2 * hump} ${head} ${base}`} fill="none" stroke={WORM_DARK} strokeWidth="4.8" strokeLinecap="round" />
      <path d={`M${tail} ${base - 0.5} Q${mid} ${base - 2 * hump - 0.5} ${head} ${base - 0.5}`} fill="none" stroke={WORM_BODY} strokeWidth="3.6" strokeLinecap="round" />
      {/* あたま: すすむ 向き(右)に */}
      <circle cx={head + 0.6} cy={base - 1.4 - chew} r="3.2" fill={WORM_BODY} />
      <circle cx={head + 1.6} cy={base - 2.1 - chew} r="0.55" fill={PALETTE.hair} />
      <path d={`M${head + 1.6} ${base - 3.4 - chew} q0.9 -1.5 2.2 -1.7`} fill="none" stroke={WORM_DARK} strokeWidth="0.5" strokeLinecap="round" />
      {glad > 0 && <path d={`M${head + 1.7} ${base - 0.7 - chew} q0.9 0.8 1.7 0`} fill="none" stroke={PALETTE.hair} strokeWidth="0.4" strokeLinecap="round" />}
    </Layer>
  )
}

/** むしの めざす 葉っぱ。むしゃむしゃ 食べられて すこし 小さく なる */
function Leaf({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, easeOut)
  const eaten = span(t, REACHED + 0.1, REACHED + 1.6)
  const sway = wave(t, 3) * 1.5
  return (
    <Layer origin={[LEAF_X, GROUND]} scale={grow} rotate={sway}>
      <path d={`M${LEAF_X} ${GROUND} q-0.4 -8 0.6 -13`} fill="none" stroke={PALETTE.leafDark} strokeWidth="1.2" strokeLinecap="round" />
      <path d={`M${LEAF_X + 0.6} ${GROUND - 13} q${9 - 3 * eaten} -1 ${12 - 4 * eaten} ${6 + 2 * eaten} q${-8 + 3 * eaten} 4 ${-12.6 + 4 * eaten} ${-6 - 2 * eaten} Z`} fill={PALETTE.leaf} />
      <path d={`M${LEAF_X + 0.6} ${GROUND - 13} q${5 - 2 * eaten} 1 ${9 - 3 * eaten} ${3 + eaten}`} fill="none" stroke={PALETTE.leafDark} strokeWidth="0.5" strokeLinecap="round" />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const { head } = wormAt(t)
  const reached = span(t, REACHED, REACHED + 0.3)
  // 子ども: あるいてきて → しゃがんで 見る → むしを ゆびで おいかける
  const w = walk(t, { from: -18, to: CHILD_X, start: ARRIVE_START, end: ARRIVE_END, build: 'child', height: CHILD_HEIGHT })
  const crouch = span(t, ARRIVE_END, CROUCH, easeInOut)
  const squat = posture('squat', 'right')
  const pointAt: readonly [number, number] = [Math.min(head - 3, CHILD_X + 19), GROUND - 7]
  const pose = { ...mixPose(w.pose, squat, crouch), ...(crouch >= 1 ? { rightArm: { to: pointAt } } : {}) }
  const face = t < ARRIVE_END ? 'normal' : reached > 0 ? 'joy' : 'smile'
  const rig = personRig({ ...w, y: GROUND, build: 'child', height: CHILD_HEIGHT, pose })
  const [hx, hy] = rig.world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Leaf t={t} />
        <Inchworm t={t} glad={reached} />
        <Person {...w} y={GROUND} build="child" height={CHILD_HEIGHT} look={LOOKS.girl} pose={pose} face={face} gazeY={crouch} />
        <Notice x={hx + 4} y={hy - 9} r={3} show={during(t, ARRIVE_END - 0.3, ARRIVE_END + 0.5, 0.15)} />
        <Hearts t={t} x={LEAF_X - 6} y={GROUND - 20} show={during(t, REACHED + 0.3, REACHED + 2, 0.3)} />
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
    { at: 0, label: '草の上の 葉っぱ', sound: 'pop' },
    { at: ARRIVE_START, label: '子どもが しゃくとりむしを みつける' },
    { at: INCH, label: '体を のばして、ちぢめて すすむ', sound: 'pop' },
    { at: REACHED, label: '葉っぱに ついた!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '尺 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
