/*
 * 片(かた): まるたを おので たてに わって、右がわの かたほう が のこる。
 *
 * ほね(画と絵の対応)  ※ 分けない字なので、ぜんぶ ひとつの絵として 見る
 *   1画目(ノ)  … 左へ ながれる 線。わられて ころがった 左がわの かたほう と、おのを ふる 人の あたり
 *   2画目(丨)  … まるた の てっぺん(わりめ の はじまり)
 *   3画目(一)  … まるた の 上の ほう の よこ
 *   4画目(乙)  … のこった 右がわの かたほう(右の へり が たての 線)
 *
 * ながれ
 *   まるたが たっている → おじさんが おのを かついで あるいてくる(おおきくて こまり顔)
 *   → おのを ふりあげ、ぐっと 力を 入れて ふりおろす → まるたに 割れめ → ぱかっ と ふたつに
 *   → 左の かたほうは ごろんと たおれ、右の かたほうが のこる → にっこり
 *   → ほね が ひかって、絵が うすくなり、字「片」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, walk, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '片'

/** くぎり の時間(秒) */
const WALK_START = 0.6
const WALK_END = 1.9
const RAISE = 2.0
const HOLD = 2.8
const SWING = 3.0
const HIT = 3.2
const OPEN = 3.4
const FALL = 3.7
const LANDED = 4.5
const INK = 6.0
const DONE = 8.8
const DURATION = 9.6

const GROUND = 98
/** まるた は すこし おく(人の うしろ)に ある。ころがった かたほう が 人の うしろに おさまる */
const LOG_BASE = 91
const LOG_TOP = 50
const LOG_LEFT = 54
const LOG_MID = 63
const LOG_RIGHT = 72
const STAND_X = 28

/** おの の 長さ(にぎる ところ から 先まで) */
const HANDLE = 22

const WOOD_LIGHT = '#ecd0a0'
const STEEL = '#aab4bd'
const STEEL_DARK = '#7d8791'

type Point = readonly [number, number]

/** まるた の かたほう。left は 左がわ、right は 右がわ */
function LogHalf({ side, cut }: { readonly side: 'left' | 'right'; readonly cut: number }) {
  const left = side === 'left'
  const x0 = left ? LOG_LEFT : LOG_MID
  const x1 = left ? LOG_MID : LOG_RIGHT
  const outer = left ? LOG_LEFT : LOG_RIGHT
  const r = 2
  const body = left
    ? `M${x0} ${LOG_TOP} L${x0} ${LOG_BASE - r} Q${x0} ${LOG_BASE} ${x0 + r} ${LOG_BASE} L${x1} ${LOG_BASE} L${x1} ${LOG_TOP} Z`
    : `M${x0} ${LOG_TOP} L${x0} ${LOG_BASE} L${x1 - r} ${LOG_BASE} Q${x1} ${LOG_BASE} ${x1} ${LOG_BASE - r} L${x1} ${LOG_TOP} Z`
  const cap = left
    ? `M${LOG_MID} ${LOG_TOP - 2.4} A9 2.4 0 0 0 ${LOG_LEFT} ${LOG_TOP} A9 2.4 0 0 0 ${LOG_MID} ${LOG_TOP + 2.4} Z`
    : `M${LOG_MID} ${LOG_TOP - 2.4} A9 2.4 0 0 1 ${LOG_RIGHT} ${LOG_TOP} A9 2.4 0 0 1 ${LOG_MID} ${LOG_TOP + 2.4} Z`
  const sign = left ? 1 : -1
  return (
    <>
      <path d={body} fill={PALETTE.bark} />
      {/* かわ の すじ */}
      <path d={`M${outer + sign * 2.4} ${LOG_TOP + 8} v14 M${outer + sign * 5} ${LOG_TOP + 20} v16 M${outer + sign * 3.4} ${LOG_BASE - 12} v8`} fill="none" stroke={PALETTE.barkDark} strokeWidth="1" strokeLinecap="round" />
      {/* わった あとの はだ(わりめ の めん) */}
      <rect x={left ? LOG_MID - 2.2 : LOG_MID} y={LOG_TOP} width="2.2" height={LOG_BASE - LOG_TOP} fill={WOOD_LIGHT} opacity={cut} />
      <path d={cap} fill={WOOD_LIGHT} />
      <path d={`M${LOG_MID + sign * -3.2} ${LOG_TOP} a2.4 0.9 0 0 1 ${sign * -2.4} 0`} fill="none" stroke="#c9a46f" strokeWidth="0.5" />
    </>
  )
}

/** まるた ぜんたい。ひび → ぱかっ と わかれる → 左が たおれる */
function Logs({ t }: SceneProps) {
  const open = span(t, HIT, OPEN, easeOut)
  const fall = span(t, OPEN + 0.1, FALL + 0.7, easeIn)
  // たおれた あと、ぽん と すこし はずむ
  const bounce = Math.sin(span(t, LANDED - 0.5, LANDED + 0.2) * Math.PI) * 4
  const angle = -90 * fall + bounce
  const shake = t > HIT && t < OPEN + 0.5 ? wave(t, 0.09) * 0.4 * (1 - span(t, HIT, OPEN + 0.5)) : 0
  const crack = span(t, HIT, HIT + 0.15)
  return (
    <>
      <ellipse cx={LOG_MID} cy={LOG_BASE + 0.8} rx="12" ry="2.2" fill="#000000" opacity="0.12" />
      {/* 左の かたほう: 足もとの かど を じく に たおれる */}
      <Layer rotate={angle} origin={[LOG_LEFT, LOG_BASE]} x={-open * 0.8 + shake}>
        <LogHalf side="left" cut={open} />
      </Layer>
      <Layer x={open * 0.9 - shake}>
        <LogHalf side="right" cut={open} />
      </Layer>
      {/* おのが あたった ところの ひび */}
      <path d={`M${LOG_MID} ${LOG_TOP - 1} L${LOG_MID} ${LOG_TOP - 1 + (LOG_BASE - LOG_TOP) * crack * (1 - open)}`} stroke={PALETTE.barkDark} strokeWidth="0.8" opacity={1 - open} />
    </>
  )
}

/** わった とき に はねる 木くず */
function Chips({ t }: SceneProps) {
  const p = span(t, HIT, HIT + 0.8)
  if (p <= 0 || p >= 1) return null
  const chips = [
    { vx: -22, vy: -26 },
    { vx: -10, vy: -34 },
    { vx: 6, vy: -32 },
    { vx: 20, vy: -22 },
    { vx: 28, vy: -10 },
  ]
  return (
    <g opacity={1 - p * p}>
      {chips.map((c, i) => (
        <rect key={i} x={-1.2} y={-0.6} width="2.4" height="1.2" rx="0.4" fill={WOOD_LIGHT} transform={`translate(${LOG_MID + c.vx * p} ${LOG_TOP - 2 + c.vy * p + 60 * p * p}) rotate(${i * 50 + p * 360})`} />
      ))}
    </g>
  )
}

/** おの。にぎる ところ を 原点 に、右むき を 0 度 として 描く(角度は 画面で 時計まわり) */
function Axe({ at, angle, grip }: { readonly at: Point; readonly angle: number; readonly grip: number }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle})`} opacity={grip}>
      <line x1={-5} y1={0} x2={HANDLE} y2={0} stroke={PALETTE.bark} strokeWidth="1.9" strokeLinecap="round" />
      {/* おの の は(先に むかって ひろがる) */}
      <path d={`M${HANDLE - 4} -1.2 L${HANDLE + 1} -1.2 L${HANDLE + 2.6} -5 Q${HANDLE + 4} 0 ${HANDLE + 2.6} 5 L${HANDLE + 1} 1.2 L${HANDLE - 4} 1.2 Z`} fill={STEEL} stroke={STEEL_DARK} strokeWidth="0.4" strokeLinejoin="round" />
    </g>
  )
}

const REST_ARM = { swing: 4, bend: 8 }
/** かついで あるく ときの おの の むき(ほぼ 上) */
const CARRY_ANGLE = 292

/** おじさん の うごき。おの を もつ 手 の 場所 と おの の むき を きめる */
function lumberjack(t: number) {
  const w = walk(t, { from: STAND_X - 46, to: STAND_X, start: WALK_START, end: WALK_END, build: 'adult', armSwing: 16 })
  const raise = span(t, RAISE, HOLD, easeInOut)
  const swing = span(t, SWING, HIT, easeIn)
  const recover = span(t, LANDED - 0.6, LANDED + 0.6, easeInOut)
  // ふりあげた 手 と、ふりおろして まるた に あてた 手、おろした 手
  const up: Point = [37, 40]
  const down: Point = [46, 57]
  const low: Point = [41, 70]
  const lerp = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  const hand = t < SWING ? up : t < LANDED - 0.6 ? lerp(up, down, swing) : lerp(down, low, recover)
  const angle = t < RAISE ? CARRY_ANGLE : t < SWING ? CARRY_ANGLE + (215 - CARRY_ANGLE) * raise : t < LANDED - 0.6 ? 215 + 130 * swing : 345 - (345 - CARRY_ANGLE) * recover
  const rad = (angle * Math.PI) / 180
  // 左手 は にぎりの すこし 先(おの の は の ほう)
  const front: Point = [hand[0] + 4 * Math.cos(rad), hand[1] + 4 * Math.sin(rad)]
  const grab = (target: Point, from: Limb) => (t < RAISE ? from : t < HOLD ? mixLimb(from, { to: target }, raise) : { to: target })
  const rightArm = t < WALK_END ? w.pose.rightArm : grab(hand, REST_ARM)
  const leftArm = t < WALK_END ? w.pose.leftArm : grab(front, REST_ARM)
  const face = t < RAISE ? 'worried' : t < HIT ? 'strain' : t < FALL + 0.4 ? 'surprised' : t < LANDED + 0.4 ? 'normal' : 'joy'
  const hop = Math.sin(span(t, LANDED + 0.5, LANDED + 1.1) * Math.PI) * 3
  const pose: PersonPose = t < WALK_END ? { ...w.pose, torso: 4, head: 4 } : { rightArm, leftArm, torso: t >= SWING && t < HIT + 0.3 ? 10 : 0 }
  return { w, pose, face, hop, angle } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const man = lumberjack(t)
  const props = { ...man.w, y: GROUND, build: 'adult' as const, look: LOOKS.man, face: man.face, pose: man.pose, lift: man.hop } as const
  const rig = personRig(props)
  // おの は、人の 手(右手 の さき)に つく
  const grip = rig.world.arms.right.end as Point
  const log = span(t, 0, 0.5, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scale={0.7 + 0.3 * log} origin={[LOG_MID, LOG_BASE]} opacity={Math.min(1, log * 2)}>
          <Logs t={t} />
        </Layer>
        <Chips t={t} />
        <Dust x={LOG_LEFT - 20} y={LOG_BASE + 1} p={span(t, FALL + 0.6, LANDED + 0.4)} reach={10} />
        <Person {...props} />
        <Axe at={grip} angle={man.angle} grip={span(t, WALK_START - 0.1, WALK_START + 0.1)} />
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
    { at: 0, label: 'まるたが たっている', sound: 'pop' },
    { at: WALK_START, label: 'おじさんが おのを かついで くる' },
    { at: RAISE, label: 'おのを ふりあげる' },
    { at: HIT, label: 'ぱかっ と たてに わる', sound: 'pop' },
    { at: FALL, label: '左の かたほうが たおれ、右の かたほうが のこる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '片 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
