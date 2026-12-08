/*
 * 断(たつ): おじいさんが おので、糸の たばを すぱっと たちきる。
 *
 * ほね(画と絵の対応)  左 = 糸の たば(㡭)、右 = おの(斤)
 *   1〜3画目   … たばの うえの ほつれた 糸と、たばを しばる ひも
 *   4画目(丨)  … おのが おりる 「きりめ」(たばを まっぷたつに する 線)
 *   5・6画目   … たちきられて ひらく 糸の はし
 *   7画目      … きりかぶ の うえに ねかせた 糸の たば(したの よこ線 が たば)
 *   8〜11画目  … おの と おじいさん(え・は・からだ は「だいたい おなじ 場所・むき」)
 *
 * ながれ
 *   おじいさんが おのを もって あるいてくる → 糸の たばが 大きすぎて こまる(「?」)
 *   → 「よし」と おのを ふりあげる(ぐっと 力を 入れる)
 *   → ふりおろす → すぱっ と 糸が 2つに たちきれて、とびわかれる → にっこり
 *   → ほね が ひかって、絵が うすくなり、字「断」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sweat, walk, type Expression, type Limb, type Placement } from '../sceneFigures'

const CHAR = '断'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const ARRIVE = 2.0
/** 「よし」と ふりあげはじめる */
const RAISE = 3.3
const HOLD = 4.3
/** ふりおろす → あたる */
const STRIKE = 4.6
const IMPACT = 4.9
/** おのを もとの もちかたに もどす */
const RELAX = 6.0
const INK = 7.0
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const ELDER_X = 68
const ELDER_HEIGHT = 54
/** たばの うえの きりめ(4画目の x)と、たばの たかさ */
const CUT_X = 38
const BUNDLE_BOTTOM = 85
const BUNDLE_TOP = 77
const STUMP_LEFT = 12
const STUMP_RIGHT = 58
/** おのの え の ながさ(にぎる ところ から は の ねもと まで) */
const HANDLE = 22
/** うで の 手先: ふりあげた とき と、ふりおろした とき(は が きりめ に とどく) */
const RAISED_HAND: readonly [number, number] = [61, 42]
const HIT_HAND: readonly [number, number] = [56, 66]
/** おのの え の むき(画面の 角度。0 = 右、90 = 下)。もちあるき・ふりあげ・ふりおろし */
const ANGLE_CARRY = -104
const ANGLE_RAISED = -52
const ANGLE_HIT = -216

type ElderState = Placement & { readonly face: Expression; readonly axeAngle: number }

/** おじいさん の 場所・かっこう・おのの むき を まとめて 返す */
function elderAt(t: number): ElderState {
  const w = walk(t, { from: 128, to: ELDER_X, start: WALK_START, end: ARRIVE, build: 'elder', height: ELDER_HEIGHT, armSwing: 14 })
  const raise = span(t, RAISE, HOLD, easeInOut)
  const strike = span(t, STRIKE, IMPACT, easeIn)
  const relax = span(t, RELAX, RELAX + 0.9, easeInOut)
  // てまえの うで(おじいさんの 右うで)は え の 下を にぎる。むこうの うでは すこし うえ を そえる
  const carryArm: Limb = t < ARRIVE ? (w.pose.rightArm ?? { swing: 8, bend: 25 }) : { swing: 38, bend: 22 }
  const up = mixLimb(carryArm, { to: RAISED_HAND }, raise)
  const down = mixLimb(up, { to: HIT_HAND }, strike)
  const rightArm = down
  const farUp = mixLimb(w.pose.leftArm ?? { swing: -8, bend: 20 }, { to: [RAISED_HAND[0] - 3, RAISED_HAND[1] + 3] }, raise)
  const farDown = mixLimb(farUp, { to: [HIT_HAND[0] + 3, HIT_HAND[1] - 3] }, strike)
  const leftArm = farDown
  const swing = (-12 * raise + 36 * strike) * (1 - relax * 0.6)
  const think = during(t, ARRIVE + 0.1, RAISE - 0.2, 0.3)
  const pose = { ...w.pose, rightArm, leftArm, torso: swing, head: 6 * think + wave(t, 0.9) * 4 * think - 8 * raise * (1 - strike) }
  const face: Expression = t < ARRIVE ? 'normal' : t < RAISE - 0.2 ? 'worried' : t < IMPACT + 0.1 ? 'strain' : 'joy'
  // おの: もちあるき → ふりあげ(うしろへ かたむく)→ ふりおろし(あたまの うえ を とおる) → もどす
  const base = ANGLE_CARRY + (ANGLE_RAISED - ANGLE_CARRY) * raise
  const hit = base + (ANGLE_HIT - base) * strike
  const axeAngle = hit
  return { ...w, y: GROUND, pose, face, axeAngle }
}

/** おの。x, y は にぎる ところ。angle の むき に え が のび、は(刃)は まわる むき の がわ に つく */
function Axe({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x="-4" y="-0.95" width={HANDLE + 4} height="1.9" rx="0.9" fill={PALETTE.bark} />
      <rect x="-4" y="-0.95" width={HANDLE + 4} height="0.7" rx="0.35" fill="#b07a52" />
      {/* は(鉄の かたまり と、ひらいた 刃) */}
      <path d={`M${HANDLE - 5} 2.2 L${HANDLE - 1} 2.2 L${HANDLE - 0.5} -2 L${HANDLE + 3.2} -8 Q${HANDLE - 2} -9.4 ${HANDLE - 8} -8 L${HANDLE - 4.6} -2 Z`} fill="#9aa5b1" />
      <path d={`M${HANDLE - 8} -8 Q${HANDLE - 2} -9.4 ${HANDLE + 3.2} -8`} fill="none" stroke="#e8eef3" strokeWidth="0.9" strokeLinecap="round" />
      <path d={`M${HANDLE - 4.6} -1.8 L${HANDLE - 0.6} -1.8 L${HANDLE - 1} 2.2 L${HANDLE - 4.6} 2.2 Z`} fill="#6c7783" />
    </g>
  )
}

/** きりかぶ。たばを のせる だい */
function Stump() {
  const left = STUMP_LEFT
  const right = STUMP_RIGHT
  return (
    <>
      <ellipse cx={(left + right) / 2} cy="97.6" rx={(right - left) / 2 + 3} ry="2.6" fill="#000000" opacity="0.1" />
      <path d={`M${left + 1} ${BUNDLE_BOTTOM} L${right - 1} ${BUNDLE_BOTTOM} L${right + 2} 97 L${left - 2} 97 Z`} fill={PALETTE.bark} />
      <path d={`M${left + 8} ${BUNDLE_BOTTOM + 3} q1 4 0 9 M${right - 10} ${BUNDLE_BOTTOM + 3} q-1 4 0 8`} fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      <ellipse cx={(left + right) / 2} cy={BUNDLE_BOTTOM} rx={(right - left) / 2} ry="2.4" fill="#d9a56e" />
      <ellipse cx={(left + right) / 2} cy={BUNDLE_BOTTOM} rx={(right - left) / 2 - 5} ry="1.3" fill="none" stroke="#b9854f" strokeWidth="0.6" />
    </>
  )
}

const THREAD = '#e8647a'
const THREAD_LIGHT = '#f6a3b3'
const THREAD_CUT = '#ffe2e8'
const ROPE = '#6b5a4a'

/** 糸の たば の はんぶん。left = true なら ひだり がわ(きりめ が みぎ はし) */
function Half({ left, cut, t }: { readonly left: boolean; readonly cut: number; readonly t: number }) {
  const x0 = left ? 14 : CUT_X
  const x1 = left ? CUT_X : 54
  const dir = left ? -1 : 1
  const top = BUNDLE_TOP
  const bottom = BUNDLE_BOTTOM
  // たちきれた あと、きりめ を じく に とびわかれ、ちょっと はずんで ひらく
  const fly = easeOut(cut)
  const hop = Math.sin(cut * Math.PI) * 3
  const edge = left ? x1 : x0
  const open = dir * fly * 6
  const tilt = dir * fly * 9
  const cutSide = left ? x1 : x0
  return (
    <Layer x={open} y={-hop} rotate={tilt} origin={[cutSide, bottom]}>
      <path d={`M${x0 + (left ? 2 : 0)} ${bottom} Q${x0 - (left ? 1 : 0)} ${top + 4} ${x0 + (left ? 3 : 0)} ${top} L${x1 - (left ? 0 : 3)} ${top} Q${x1 + (left ? 0 : 1)} ${top + 4} ${x1 - (left ? 0 : 2)} ${bottom} Z`} fill={THREAD} />
      <path d={`M${x0 + 3} ${top + 2.4} H${x1 - 2} M${x0 + 2} ${top + 5} H${x1 - 3}`} fill="none" stroke={THREAD_LIGHT} strokeWidth="1" strokeLinecap="round" />
      {/* しばった ひも */}
      <rect x={left ? 24 : 46} y={top - 0.8} width="2.6" height={bottom - top + 1.6} rx="0.8" fill={ROPE} />
      {/* きりくち: 糸の 中が 見える */}
      <rect x={edge - (left ? 1.4 : 0)} y={top + 0.4} width="1.4" height={bottom - top - 0.4} fill={THREAD_CUT} opacity={cut > 0 ? 1 : 0} />
      {/* はしの ほつれた 糸 */}
      <path
        d={left ? `M14 ${top + 3} q-3 -1 -4 1 M14 ${bottom - 2} q-3 0 -4 1.6` : `M54 ${top + 2} q3 -1 4.6 1 M54 ${bottom - 3} q3 0 4.4 1.6`}
        fill="none"
        stroke={THREAD}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      {/* たばの うえから はみだした ほつれ(ゆらゆら) */}
      <path d={left ? `M20 ${top} q-1 -4 ${1 + wave(t, 1.6) * 0.8} -5 M30 ${top} q2 -3 0.4 -6` : `M44 ${top} q-1 -3 1 -6 M50 ${top} q2 -2 1.4 -5`} fill="none" stroke={THREAD} strokeWidth="1.1" strokeLinecap="round" />
    </Layer>
  )
}

/** 糸の たば。きるまえ は ひとつ、きれると 2つに ひらく */
function Bundle({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.6, backOut)
  const cut = span(t, IMPACT, IMPACT + 0.7)
  return (
    <Layer scale={pop} origin={[34, BUNDLE_BOTTOM]}>
      <Half left t={t} cut={cut} />
      <Half left={false} t={t} cut={cut} />
    </Layer>
  )
}

/** たちきった しゅんかん の 光の すじ(きりめ から よこへ) */
function Slash({ t }: SceneProps) {
  const p = span(t, IMPACT, IMPACT + 0.35, easeOut)
  if (p <= 0 || p >= 1) return null
  const r = 4 + p * 13
  return (
    <g opacity={1 - p} stroke="#fff6c8" strokeWidth="1.3" strokeLinecap="round" fill="none">
      <path d={`M${CUT_X} ${BUNDLE_TOP - 2} v${-r * 0.6}`} />
      <path d={`M${CUT_X - 3} ${BUNDLE_TOP - 2} l${-r * 0.55} ${-r * 0.45}`} />
      <path d={`M${CUT_X + 3} ${BUNDLE_TOP - 2} l${r * 0.55} ${-r * 0.45}`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const elder = elderAt(t)
  const rig = personRig(elder)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stump />
        <Bundle t={t} />
        <Person {...elder} look={LOOKS.elder} />
        {hand[0] < 112 && <Axe x={hand[0]} y={hand[1]} angle={elder.axeAngle} />}
        <Question x={head[0] - 6} y={head[1] - 13} show={during(t, ARRIVE + 0.2, RAISE - 0.3, 0.25)} t={t} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, RAISE + 0.3, IMPACT + 0.2, 0.2)} />
        <Slash t={t} />
        <Dust x={CUT_X} y={BUNDLE_BOTTOM + 1.5} p={span(t, IMPACT, IMPACT + 0.8)} reach={11} />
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
    { at: 0, label: '糸の たばが おかれる', sound: 'pop' },
    { at: WALK_START, label: 'おじいさんが おのを もって あるいてくる' },
    { at: ARRIVE + 0.1, label: '糸の たばが 大きくて こまった' },
    { at: RAISE, label: '「よし」と おのを ふりあげる', sound: 'pop' },
    { at: STRIKE, label: 'ふりおろす' },
    { at: IMPACT, label: 'すぱっと 糸が たちきれる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '断 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
