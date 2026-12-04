/*
 * 飲(のむ): さむい日、おなかを すかせた 子が、おわんの あついスープを ごくごく のむ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ・丶)   … おなべから たちのぼる ゆげ(左へ のぼる すじと、右へ ながれる すじ)
 *   3〜6画目            … おなべ と おわん(たべものの かたまり)
 *   7・8画目            … おなべを のせた つくえの あし
 *   9〜12画目(欠)       … 口を あけて スープを のむ 子ども(あたま・うで・どう・あし)
 *                          (字と ぴったり重ならなくても、だいたい 同じ場所・同じ むき)
 *
 * ながれ
 *   つくえ と あつあつの おなべ が できる
 *   → さむそうな 子が あるいてきて、ゆげ に ひかれて 立ちどまる(おなかが すいた)
 *   → つくえの おわんを 両手で もち、口を おおきく あけて ごくごく のむ(のどが うごく)
 *   → ぷはー。あたたまって にこにこ → ほね が ひかって、絵が うすくなり、字「飲」が のこる
 *
 * 人は Person。あるきは walk。おわんは held(てまえの 手 と むこうの 手の あいだ)に わたして、手で もたせる。
 * つくえは Desk。おなべ・おわん・ゆげ・のどの しるし は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Desk, Hearts, LOOKS, mixLimb, Person, personRig, Sigh, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '飲'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const ARRIVE = 2.5
/** ゆげ に きづいて、おわんへ 手を のばす */
const REACH = 3.1
const LIFT = 3.7
const LIFT_END = 4.6
/** かたむけて のむ */
const GULP_FROM = 4.7
const GULP_TO = 6.5
const LOWER = 6.6
const LOWER_END = 7.3
const INK = 7.8
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** 子ども(こし)の x と せ。高学年の 子 */
const KID_X = 61
const KID_HEIGHT = 51
/** つくえ。うえの 面 が y = 72 */
const DESK_X = 31
const DESK_WIDTH = 30
const DESK_TOP = 72
/** つくえの 上の おなべ の まんなか */
const POT_X = 28
/** おわんが つくえに のっている ところ(まんなか) */
const BOWL_ON_DESK: Pt = [46, 69.6]
/** おわんを むねの まえに もつ ところ */
const BOWL_CHEST: Pt = [51, 68]
/** のむ とき の かたむき(度)。むこうがわ(左)が 上がる */
const GULP_TILT = 28

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const rotate = (v: Pt, deg: number): Pt => {
  const r = (deg * Math.PI) / 180
  return [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)]
}

/** おわんの ふち(てまえ がわ)から まんなか まで の はば */
const BOWL_RIM = 4.5
const BOWL_RED = '#d9674b'
const BOWL_DARK = '#a8402e'
const SOUP = '#f2c15f'

/** きまった時間に きまった 値を 通り、あいだを なめらかに つなぐ */
function keyed(t: number, keys: readonly (readonly [number, number])[]): number {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return lerp(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── つくえ・おなべ・ゆげ ───── */

/** あつあつの おなべ。ふたが ことこと ゆれる */
function Pot({ t }: SceneProps) {
  const rattle = Math.max(0, wave(t, 0.5)) * 0.5
  return (
    <>
      <rect x={POT_X - 11.5} y={DESK_TOP - 18.5} width="3" height="3" rx="1.4" fill="#5d5d66" />
      <rect x={POT_X + 8.5} y={DESK_TOP - 18.5} width="3" height="3" rx="1.4" fill="#5d5d66" />
      <path d={`M${POT_X - 10} ${DESK_TOP - 21} Q${POT_X - 11} ${DESK_TOP} ${POT_X - 8} ${DESK_TOP} H${POT_X + 8} Q${POT_X + 11} ${DESK_TOP} ${POT_X + 10} ${DESK_TOP - 21} Z`} fill="#8d8d99" />
      <path d={`M${POT_X - 10} ${DESK_TOP - 21} Q${POT_X - 10.4} ${DESK_TOP - 12} ${POT_X - 9.4} ${DESK_TOP - 4} H${POT_X - 6} Q${POT_X - 7} ${DESK_TOP - 12} ${POT_X - 6.4} ${DESK_TOP - 21} Z`} fill="#a9a9b6" />
      <g transform={`translate(0 ${-rattle})`}>
        <path d={`M${POT_X - 11.5} ${DESK_TOP - 21} Q${POT_X} ${DESK_TOP - 31} ${POT_X + 11.5} ${DESK_TOP - 21} Z`} fill="#6e6e7a" />
        <circle cx={POT_X} cy={DESK_TOP - 27.6} r="1.7" fill="#4c4c55" />
      </g>
    </>
  )
}

/** なべの ふたの すきまから、ゆげ が のぼる(1画目は 左へ のぼる すじ、2画目は 右へ ながれる すじ) */
function Steam({ t, show }: { readonly t: number; readonly show: number }) {
  if (show <= 0) return null
  const wisp = (key: string, x0: number, y0: number, dx: number, dy: number, phase: number) => {
    const p = (((t * 0.45 + phase) % 1) + 1) % 1
    const sway = Math.sin(p * 7 + phase * 5) * 1.6
    const k = easeOut(p)
    const x = x0 + dx * k + sway
    const y = y0 + dy * k
    return <path key={key} d={`M${x0} ${y0} Q${x0 + sway * 1.5 + dx * 0.2} ${(y0 + y) / 2} ${x} ${y}`} fill="none" stroke="#ffffff" strokeWidth={2.2 - p * 1.1} strokeLinecap="round" opacity={show * Math.sin(p * Math.PI) * 0.85} />
  }
  const top = DESK_TOP - 29
  return (
    <>
      {wisp('a', POT_X - 1, top, -12, -20, 0)}
      {wisp('b', POT_X - 1, top, -8, -26, 0.5)}
      {wisp('c', POT_X + 1, top - 2, 14, -13, 0.25)}
      {wisp('d', POT_X + 1, top - 2, 10, -18, 0.75)}
    </>
  )
}

/** おわん の ゆげ(のむ まえ だけ) */
function BowlSteam({ t, at, show }: { readonly t: number; readonly at: Pt; readonly show: number }) {
  if (show <= 0) return null
  return (
    <>
      {[0, 0.5].map((phase, i) => {
        const p = (((t * 0.8 + phase) % 1) + 1) % 1
        const x = at[0] - 1.5 + i * 3 + Math.sin(p * 6 + i) * 1
        return <path key={phase} d={`M${x} ${at[1] - 2} q-1.4 -2 0 -4 q1.4 -2 0 -4`} fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity={show * Math.sin(p * Math.PI) * 0.9} transform={`translate(0 ${-p * 3})`} />
      })}
    </>
  )
}

/** おわん(まんなかが 原点)。level は スープの のこり(1 = いっぱい、0 = からっぽ)。かたむくと 水面が よこに ずれて 見える */
function Bowl({ c, tilt, level }: { readonly c: Pt; readonly tilt: number; readonly level: number }) {
  const flat = 1 - Math.min(1, Math.abs(tilt) / 40)
  return (
    <g transform={`translate(${c[0].toFixed(2)} ${c[1].toFixed(2)}) rotate(${tilt.toFixed(2)}) scale(1.05)`}>
      <path d="M-4.6 -1 H4.6 Q4.4 4.2 0 4.8 Q-4.4 4.2 -4.6 -1 Z" fill={BOWL_RED} />
      <rect x="-2.2" y="4.2" width="4.4" height="1.2" rx="0.5" fill={BOWL_DARK} />
      <ellipse cx="0" cy="-1" rx="4.6" ry="1.2" fill={BOWL_DARK} />
      {level > 0.02 && <ellipse cx={(1 - flat) * 1.2} cy="-0.9" rx={4.1 * (0.5 + 0.5 * level)} ry={1 * flat * level + 0.1} fill={SOUP} />}
    </g>
  )
}

/* ───── 子ども ───── */

type Kid = {
  readonly props: PersonProps
  /** おわんの まんなか・かたむき・のこり・でているか */
  readonly bowl: { readonly c: Pt; readonly tilt: number; readonly level: number; readonly steam: number }
  readonly head: Pt
  readonly headR: number
  readonly drinking: number
}

function kidAt(t: number): Kid {
  const walking = walk(t, { from: KID_X + 70, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'teen', height: KID_HEIGHT, armSwing: 12 })
  const arrived = t >= ARRIVE
  const drinking = span(t, LIFT_END, GULP_FROM) * (1 - span(t, GULP_TO, LOWER))
  // のむ あいだ、あたまを 見上げて、ごくっ ごくっ と のどが うごく
  const gulp = wave(t, 0.62) * drinking
  const lowering = span(t, LOWER, LOWER_END, easeInOut)
  const lifting = span(t, LIFT, LIFT_END, easeInOut)
  const torso = keyed(t, [[ARRIVE, 3], [REACH, 4], [LIFT, 5], [GULP_FROM, -3], [GULP_TO, -3], [LOWER_END, 0]]) + wave(t, 0.13) * 1.2 * during(t, ARRIVE, REACH, 0.15)
  const headAngle = keyed(t, [[ARRIVE, 8], [REACH, 3], [LIFT, 9], [LIFT_END, 4], [GULP_FROM, -16], [GULP_TO, -16], [LOWER_END, 2]]) + gulp * 2.6
  const base: PersonProps = {
    ...walking,
    y: GROUND,
    look: LOOKS.student,
    pose: arrived ? { torso, head: headAngle } : { ...walking.pose, torso: 5, head: 8 },
  }
  const rig = personRig(base)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // くちびる の ところ(左を むいた 顔の まえ)
  const mouth: Pt = [head[0] - headR * 0.95, head[1] + headR * 0.4]
  // おわん の まんなか: つくえ → くちもと → むねの まえ
  const tilt = GULP_TILT * easeInOut(span(t, LIFT_END, GULP_FROM)) * (1 - lowering) + wave(t, 0.62) * 2.5 * drinking
  const rimToCenter = rotate([BOWL_RIM, -1], tilt)
  const mouthCenter: Pt = [mouth[0] - rimToCenter[0], mouth[1] - rimToCenter[1]]
  const center = lerpPt(lerpPt(BOWL_ON_DESK, mouthCenter, lifting), BOWL_CHEST, lowering)
  const reach = span(t, REACH, LIFT - 0.1, easeInOut)
  const holding = arrived && t >= REACH
  const nearHand: Pt = [center[0] + rotate([-0.8, 2.6], tilt)[0], center[1] + rotate([-0.8, 2.6], tilt)[1]]
  const farHand: Pt = [center[0] + rotate([2.2, 2.6], tilt)[0], center[1] + rotate([2.2, 2.6], tilt)[1]]
  // さむくて うでを だき かかえる → おわんへ 手を のばす(みぎ手 = てまえ、ひだり手 = むこう)
  const cold: Limb = { swing: 24, bend: 78 }
  const hang: Limb = { swing: 3, bend: 8 }
  const hug = mixLimb(hang, cold, span(t, ARRIVE, ARRIVE + 0.3))
  const toBowl = (hand: Pt): Limb => mixLimb(hug, { to: hand }, reach)
  const level = 1 - easeInOut(span(t, GULP_FROM + 0.1, GULP_TO))
  const face = t >= LOWER ? 'joy' : drinking > 0.3 ? 'joy' : t >= REACH ? 'smile' : t >= ARRIVE + 0.2 && t < REACH ? 'normal' : 'sad'
  const props: PersonProps = {
    ...base,
    face: t >= REACH - 0.25 && t < REACH + 0.3 ? 'surprised' : face,
    // おわん を もって いない あいだは 前を 見る。のぞく とき は 下
    gazeY: t >= REACH && t < LIFT_END ? 0.8 : 0,
    pose: arrived ? { ...base.pose, rightArm: holding ? toBowl(nearHand) : hug, leftArm: holding ? toBowl(farHand) : hug } : base.pose,
  }
  return { props, bowl: { c: center, tilt, level, steam: span(t, 0.9, 1.2) * (1 - span(t, GULP_FROM - 0.3, GULP_FROM + 0.3)) }, head, headR, drinking }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const deskPop = span(t, 0, 0.5, backOut)
  const potPop = span(t, 0.3, 0.75, backOut)
  const bowlPop = span(t, 0.6, 0.9, backOut)
  // 子が あたたまると、空も 少し あかるく
  const overcast = 0.6 * (1 - span(t, REACH, GULP_TO))
  const [hx, hy] = kid.head
  const gulpMark = kid.drinking * Math.max(0, Math.sin((t / 0.62) * Math.PI * 2))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const showBowl = bowlPop > 0
  const bowl = <Layer scale={bowlPop} origin={kid.bowl.c}>{showBowl && <Bowl c={kid.bowl.c} tilt={kid.bowl.tilt} level={kid.bowl.level} />}</Layer>
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={overcast} />
        <Layer scale={deskPop} origin={[DESK_X, GROUND]}>
          <Desk x={DESK_X} y={GROUND} width={DESK_WIDTH} height={GROUND - DESK_TOP} />
        </Layer>
        <Layer scale={potPop} origin={[POT_X, DESK_TOP]}>
          <Pot t={t} />
        </Layer>
        <Steam t={t} show={span(t, 0.9, 1.4)} />
        <BowlSteam t={t} at={BOWL_ON_DESK} show={kid.bowl.steam * (1 - span(t, LIFT, LIFT_END))} />
        <Person {...kid.props} held={bowl} />
        {/* ごくっ ごくっ: のどが うごく しるし */}
        {gulpMark > 0.02 && (
          <g opacity={gulpMark} fill="none" stroke="#e0925f" strokeWidth="0.9" strokeLinecap="round">
            <path d={`M${hx + 1.2} ${hy + kid.headR * 1.5} q2.4 2 0 4.4`} />
            <path d={`M${hx + 4.4} ${hy + kid.headR * 1.4} q2.8 2.6 0 5.4`} />
          </g>
        )}
        <Sigh x={hx - kid.headR * 1.2} y={hy + kid.headR * 0.5} p={span(t, ARRIVE - 0.4, ARRIVE + 0.5, easeOut)} show={during(t, ARRIVE - 0.4, ARRIVE + 0.5, 0.2)} />
        <Sigh x={hx - kid.headR * 1.2} y={hy + kid.headR * 0.5} p={span(t, LOWER + 0.5, LOWER_END + 0.6, easeOut)} show={during(t, LOWER + 0.5, LOWER_END + 0.6, 0.2)} />
        <Hearts t={t} x={hx + 6} y={hy - kid.headR - 2} show={during(t, LOWER_END, INK - 0.1, 0.2)} />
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
    { at: 0, label: 'つくえ と あつあつの おなべ', sound: 'pop' },
    { at: WALK_FROM, label: 'さむそうな 子が あるいてくる' },
    { at: REACH, label: 'ゆげ に きづいて、おわんを もつ', sound: 'pop' },
    { at: GULP_FROM, label: '口を あけて ごくごく のむ' },
    { at: LOWER, label: 'ぷはー。あたたまった' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '飲 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
