/*
 * 材(ざい): 山の木を きって、家を つくる ざいもくに する。
 *
 * ほね(画と絵の対応)
 *   木(き)
 *     1画目(一)  … 木の よこに のびた えだ
 *     2画目(丨)  … 木の みき
 *     3・4画目   … 左右に たれた えだ
 *   才(さい)  … 木を きりだして できた「ざいもく」(家の はしら・はり・すじかい)
 *     5画目(一)  … 家の はり(よこに わたす ざいもく)
 *     6画目(亅)  … 家の はしら(たてに たてる ざいもく)
 *     7画目(ノ)  … はしらと はりを ささえる すじかい
 *
 * ながれ
 *   木が そだつ → きこりが やってきて、「家を たてたいな」と 思いうかべる
 *   → おのを ふりあげて、丸太を えいっ えいっ と 切る(木くずが とぶ)
 *   → 丸太が ふたつに われて、大よろこび
 *   → ざいもく の はしら・はり・すじかい が くまれて 家の ほね に なる
 *   → ほね が ひかって、絵が うすくなり、字「材」が のこる
 */
import type { ReactElement } from 'react'
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, House, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '材'

/** くぎり の時間(秒) */
const WALK = 0.8
const ARRIVE = 2.4
/** 「家を たてたいな」の ふきだし */
const THINK_END = 3.0
/** おのを ふる はじまり。1回 ごとの ながさ */
const CHOP = 3.0
const CYCLE = 0.7
const CHOPS = 3
/** 丸太が われる */
const SPLIT = CHOP + (CHOPS - 1) * CYCLE + 0.4
const CHEER = SPLIT + 0.7
const BUILD = 5.9
const INK = 7.7
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** きこりの こし の x(おのを ふる ところ) */
const MAN_X = 90
const MAN_HEIGHT = 58
/** 丸太 と だい(丸太は よこに ねている。x は 左はし〜右はし、y は 上〜下) */
const LOG = { left: 56, right: 86, top: 60, bottom: 69 }
const CUT_X = 72
const STAND_LEFT = 62
const STAND_RIGHT = 82

/** ざいもく の 色 */
const TIMBER = '#e6b97c'
const TIMBER_DARK = '#c98f55'
const AXE_STEEL = '#aab4bd'

type Pt = readonly [number, number]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="36" cy="97.6" rx={16 * Math.min(1, trunk)} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[36, 96]}>
        <path d="M28.5 97 Q34 92 33 84 L38.6 84 Q38 92 43.5 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7} />
        <path d="M34.4 56 q1.2 4 0 9 M37 72 q-1 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[35, 34]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 4.6 : 4.2} />
        ))}
      </Layer>
      <Canopy x={31} y={14} r={20} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** 丸太を のせる だい(A の形の あし が 2つ) */
function Trestle({ x }: { readonly x: number }) {
  return (
    <path
      d={`M${x - 5} ${GROUND} L${x - 1.2} ${LOG.bottom} M${x + 5} ${GROUND} L${x + 1.2} ${LOG.bottom}`}
      fill="none"
      stroke={TIMBER_DARK}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  )
}

/** 丸太の 1本ぶん(左はし〜右はし)。右はし の 切り口に 年輪 */
function LogPiece({ left, right, ring }: { readonly left: number; readonly right: number; readonly ring: boolean }) {
  const mid = (LOG.top + LOG.bottom) / 2
  const half = (LOG.bottom - LOG.top) / 2
  return (
    <>
      <rect x={left} y={LOG.top} width={right - left} height={LOG.bottom - LOG.top} rx="2.2" fill={PALETTE.bark} />
      <path d={`M${left + 2} ${LOG.top + 2} H${right - 2}`} stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
      {ring && (
        <>
          <ellipse cx={right} cy={mid} rx="2.4" ry={half} fill="#efcf9b" />
          <ellipse cx={right} cy={mid} rx="1.1" ry={half * 0.5} fill="none" stroke={TIMBER_DARK} strokeWidth="0.5" />
        </>
      )}
    </>
  )
}

/** おのを ふる 時刻 ごとの 「ふりあげ の 度合い」(1 = ふりあげた、0 = うちおろした) と 当たった回数 */
function swingAt(t: number): { readonly raised: number; readonly hits: number } {
  if (t < CHOP) return { raised: 0, hits: 0 }
  const local = (t - CHOP) / CYCLE
  const index = Math.min(CHOPS - 1, Math.floor(local))
  const f = Math.min(1, local - index)
  const done = local >= CHOPS ? 1 : 0
  // 0〜0.45 で ふりあげ、0.45〜0.55 で うちおろす、あとは とまる
  const raised = f < 0.45 ? easeInOut(f / 0.45) : f < 0.55 ? 1 - easeIn((f - 0.45) / 0.1) : 0
  const hits = Math.min(CHOPS, index + (f >= 0.55 ? 1 : 0)) + (done && index >= CHOPS - 1 ? 0 : 0)
  return { raised: done ? 0 : raised, hits }
}

/** おのを 当てる 回数ごとの きりこみ の ふかさ(0〜1) */
function notchDepth(t: number): number {
  let depth = 0
  for (let i = 0; i < CHOPS; i += 1) {
    depth += span(t, CHOP + i * CYCLE + 0.385, CHOP + i * CYCLE + 0.5) / CHOPS
  }
  return depth
}

/** 手(おのを にぎる ところ)と、おのの 先 */
function axeGrip(t: number): { readonly hand: Pt; readonly aim: number; readonly other: Pt } {
  const { raised } = swingAt(t)
  const strike: Pt = [78, 55]
  const up: Pt = [97, 33]
  const cheer: Pt = [86, 30]
  const lift = span(t, CHEER, CHEER + 0.8, easeOut)
  const base: Pt = [mix(raised, 0, 1, strike[0], up[0]), mix(raised, 0, 1, strike[1], up[1])]
  const hand: Pt = [mix(lift, 0, 1, base[0], cheer[0]), mix(lift, 0, 1, base[1], cheer[1])]
  // おのの むき: うちおろす とき は 左下、ふりあげた とき は 右上、よろこぶ とき は 上
  const aim = mix(raised, 0, 1, 2.1, -0.9)
  const dir = mix(lift, 0, 1, aim, -1.57)
  const tip: Pt = [hand[0] + Math.cos(dir) * 12, hand[1] + Math.sin(dir) * 12]
  // もう 一方の手は、えの 手前に そえる
  const other: Pt = [hand[0] + (tip[0] - hand[0]) * 0.28, hand[1] + (tip[1] - hand[1]) * 0.28]
  return { hand, aim: dir, other }
}

/** おのの 刃(えの 先に つける) */
function AxeHead({ at, from }: { readonly at: Pt; readonly from: Pt }) {
  const angle = (Math.atan2(at[1] - from[1], at[0] - from[0]) * 180) / Math.PI
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle})`}>
      <path d="M-1.6 -1.3 L1.4 -1.3 Q4.6 -3.6 4.6 0 Q4.6 3.6 1.4 1.3 L-1.6 1.3 Z" fill={AXE_STEEL} />
      <path d="M2.2 -1.6 Q4 -2 4 0" fill="none" stroke="#e8eef2" strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** うちおろした しゅんかん に とぶ 木くず */
function Chips({ t }: SceneProps) {
  const items: ReactElement[] = []
  for (let i = 0; i < CHOPS; i += 1) {
    const p = span(t, CHOP + i * CYCLE + 0.385, CHOP + i * CYCLE + 0.95)
    if (p <= 0 || p >= 1) continue
    for (let k = 0; k < 3; k += 1) {
      const vx = [-9, 5, 11][k]
      const vy = [-13, -17, -11][k]
      const x = CUT_X + vx * p
      const y = LOG.top - 1 + vy * p + 22 * p * p
      items.push(<rect key={`${i}${k}`} x={x - 0.9} y={y - 0.5} width="1.8" height="1" rx="0.3" fill="#efcf9b" opacity={1 - p * 0.6} transform={`rotate(${p * 200 * (k + 1)} ${x} ${y})`} />)
    }
  }
  return <>{items}</>
}

/** 丸太: きりこみが ふかく なり、さいごに ふたつに われる */
function Log({ t }: SceneProps) {
  const depth = notchDepth(t)
  const split = span(t, SPLIT, SPLIT + 0.5, easeOut)
  const fade = 1 - span(t, BUILD, BUILD + 0.5)
  const gap = split * 3.2
  const tilt = split * 5
  return (
    <>
      <g opacity={fade * span(t, 0.6, 1.1)}>
        <Trestle x={STAND_LEFT} />
        <Trestle x={STAND_RIGHT} />
        <Layer x={-gap} rotate={-tilt} origin={[LOG.left + 4, LOG.bottom]}>
          <LogPiece left={LOG.left} right={CUT_X} ring={false} />
        </Layer>
        <Layer x={gap} rotate={tilt} origin={[LOG.right - 4, LOG.bottom]}>
          <LogPiece left={CUT_X} right={LOG.right} ring />
        </Layer>
        {/* きりこみ(V の形) */}
        {split < 1 && depth > 0 && <path d={`M${CUT_X - 3.2 * depth} ${LOG.top - 0.2} L${CUT_X} ${LOG.top + 5.6 * depth} L${CUT_X + 3.2 * depth} ${LOG.top - 0.2} Z`} fill="#efcf9b" />}
      </g>
    </>
  )
}

/** ざいもく で くんだ 家の ほね(5=はり、6=はしら、7=すじかい) */
function Frame({ t }: SceneProps) {
  const post = Math.max(0, span(t, BUILD, BUILD + 0.8, backOut))
  const beam = span(t, BUILD + 0.5, BUILD + 1.2, easeOut)
  const brace = span(t, BUILD + 1.0, BUILD + 1.6, easeOut)
  return (
    <>
      <Layer scaleY={post} origin={[79, 93]}>
        <Bone char={CHAR} n={6} color={TIMBER} width={5.4} />
        <Bone char={CHAR} n={6} color={TIMBER_DARK} width={1.2} opacity={0.55} />
      </Layer>
      <Bone char={CHAR} n={5} color={TIMBER} width={5} to={beam} />
      <Bone char={CHAR} n={7} color={TIMBER} width={4.6} to={brace} />
    </>
  )
}

/** きこり の かっこう(あるく → ながめる → おのを ふる → よろこぶ) */
function Woodcutter({ t }: SceneProps) {
  const walking = walk(t, { from: 128, to: MAN_X, start: WALK, end: ARRIVE, build: 'adult', height: MAN_HEIGHT, armSwing: 20 })
  const grip = axeGrip(t)
  const { raised } = swingAt(t)
  const chopping = t >= ARRIVE
  const cheering = span(t, CHEER, CHEER + 0.8, easeOut)
  const lean = chopping ? (1 - raised) * 12 * (1 - cheering) - raised * 4 : 0
  const gripPose: PersonPose = {
    rightArm: { to: grip.hand },
    leftArm: mixLimb({ swing: 4, bend: 8 }, { to: grip.other }, span(t, ARRIVE + 0.2, ARRIVE + 0.6)),
    torso: lean,
    head: chopping ? lean * 0.3 : 0,
  }
  const pose: PersonPose = t < ARRIVE ? { ...walking.pose, rightArm: mixLimb(walking.pose.rightArm ?? { swing: 0, bend: 0 }, { to: grip.hand }, 0), torso: 2 } : gripPose
  const face = t < THINK_END ? 'normal' : t < SPLIT + 0.1 ? 'strain' : 'joy'
  const props = { ...walking, y: GROUND, look: { ...LOOKS.man, top: '#3f7cb8' }, face, pose } as const
  // おのの 先 は、ほんとうの 手の 場所(うでの とどく ところ)から きめる
  const hand = personRig(props).world.arms.right.end
  const aim = chopping ? grip.aim : 1.9
  const length = chopping ? 12 : 10
  const tip: Pt = [hand[0] + Math.cos(aim) * length, hand[1] + Math.sin(aim) * length]
  const shown = t >= WALK - 0.2
  return (
    <>
      <Person {...props} tools={shown ? { right: { kind: 'stick', tip } } : undefined} />
      {shown && <AxeHead at={tip} from={hand} />}
    </>
  )
}

/** 「家を たてたいな」の ふきだし(おもい うかべる) */
function Thought({ t }: SceneProps) {
  const show = during(t, ARRIVE - 0.1, THINK_END, 0.25)
  if (show <= 0) return null
  const pop = Math.max(0, backOut(span(t, ARRIVE - 0.1, ARRIVE + 0.35)))
  return (
    <g opacity={show}>
      <circle cx="98" cy="30" r="1.3" fill="#ffffff" />
      <circle cx="95.5" cy="25" r="2" fill="#ffffff" />
      <Layer scale={pop} origin={[86, 14]}>
        <ellipse cx="86" cy="13" rx="15" ry="10" fill="#ffffff" />
        <House x={86} y={19} width={13} />
      </Layer>
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const hit = swingAt(t).hits
  // うちおろす たび に ちょっと ゆれる
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Log t={t} />
        <Frame t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Woodcutter t={t} />
          <Sweat t={t} x={MAN_X - 8} y={GROUND - MAN_HEIGHT - 3} show={during(t, CHOP + 0.8, SPLIT, 0.2) * (hit >= 1 ? 1 : 0)} />
        </Layer>
        <Thought t={t} />
        <Chips t={t} />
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
    { at: 0, label: '山の 木が そだつ', sound: 'pop' },
    { at: WALK, label: 'きこりが やってくる' },
    { at: ARRIVE, label: '「家を たてたいな」' },
    { at: CHOP, label: 'おので 丸太を きる', sound: 'pop' },
    { at: SPLIT, label: '丸太が ふたつに われる', sound: 'pop' },
    { at: BUILD, label: 'ざいもくで 家の ほねを くむ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '材 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
