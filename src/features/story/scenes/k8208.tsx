/*
 * 興(きょう・おこる): みんなで せーので おみこしを もちあげる。わくわく。
 *
 * ほね(画と絵の対応)  ※ 舁(もちあげる)= 左の 手 と 右の 手 と した、同(おなじ)= まんなか
 *   1〜4画目   … 左の 子の りょうて(ぼうを にぎる 手)
 *   5〜10画目  … まんなかの おみこし(はこ・やね・まど)
 *   11〜13画目 … 右の 子の りょうて
 *   14画目(一) … おみこしを かつぐ 長い ぼう
 *   15・16画目 … 2人の 足もと(ふんばる 足)
 *
 * ながれ
 *   おみこしが 地面に おいて ある → 2人の 子が あるいてきて、見上げて「おおきい!」
 *   → しゃがんで ぼうを にぎり、「せーの」と 声を そろえる(ぐっと 力)
 *   → いっしょに 立ちあがって おみこしが ういた! → 2人とも 大よろこび(わくわく)
 *   → ほね が ひかって、絵が うすくなり、字「興」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, posture, Sweat, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '興'

/** くぎり の時間(秒) */
const ARRIVE = 2.5
const CROUCH = 3.0
const GRIP = 3.6
/** 「せーの」 */
const CALL = 4.0
const LIFT = 4.9
const LIFTED = 5.9
const INK = 7.9
const DONE = 10.9
const DURATION = 11.5

const GROUND = 96
const HEIGHT = 44
/** もちあげた とき の ぼうの 高さ(14画目) */
const POLE_Y = 68
/** おいて あるとき は ぼうが 地面の ちかく */
const DROP = 24
/** 子の こし の x(手が 1〜4画目と 11〜13画目に のる) */
const LEFT_X = 27
const RIGHT_X = 82
/** こし から ぼうを にぎる 手 までの よこの はば */
const HAND_GAP = 6

const WOOD = '#a8693a'
const WOOD_LIGHT = '#c98d57'
const WOOD_DARK = '#6b4a32'
const RED = '#d9473b'
const RED_LIGHT = '#ec6a5c'
const GOLD = '#f2c14e'
const GOLD_DARK = '#c9942c'

/** ぼうの 一部分。人の 手の まえ(held)にも、全体にも 同じ ものを 描く */
function PoleSeg({ x1, x2, y }: { readonly x1: number; readonly x2: number; readonly y: number }) {
  return (
    <>
      <rect x={x1} y={y - 2.4} width={x2 - x1} height="4.8" rx="2.4" fill={WOOD} />
      <rect x={x1 + 1.5} y={y - 1.7} width={x2 - x1 - 3} height="1.4" rx="0.7" fill={WOOD_LIGHT} />
    </>
  )
}

/** おみこし。ぼうの 上に のる。y は ぼうの 高さ。ゆれる ふさ は sway(-1〜1) */
function Mikoshi({ y, sway }: { readonly y: number; readonly sway: number }) {
  const top = y - POLE_Y
  return (
    <Layer y={top}>
      {/* だい */}
      <rect x="37" y="61" width="32" height="4.4" rx="1.4" fill={WOOD_DARK} />
      {/* はこ(5・6画目の わく) */}
      <rect x="41" y="31" width="24" height="31" rx="1.6" fill={RED} />
      <rect x="41" y="31" width="6" height="31" rx="1.6" fill={RED_LIGHT} />
      <rect x="40" y="32" width="26" height="2.6" rx="1" fill={GOLD} />
      <rect x="40" y="58" width="26" height="2.6" rx="1" fill={GOLD} />
      {/* とびら(7〜10画目 の あたり) */}
      <rect x="46" y="38" width="14" height="16" rx="1.6" fill={GOLD} />
      <path d="M53 38 V54 M46 46 H60" stroke={GOLD_DARK} strokeWidth="1" />
      <circle cx="53" cy="46" r="2.2" fill={RED} />
      {/* やね */}
      <path d="M53 15 Q47 23 32 30 Q30 32 34 32.4 L72 32.4 Q76 32 74 30 Q59 23 53 15 Z" fill={GOLD} />
      <path d="M34 32.4 L72 32.4 L72.6 30.6 L33.4 30.6 Z" fill={GOLD_DARK} />
      <line x1="53" y1="9.4" x2="53" y2="15.6" stroke={GOLD_DARK} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="53" cy="8.6" r="2.4" fill={GOLD} />
      {/* やね の すみ の ふさ */}
      {[35, 71].map((x) => (
        <g key={x} transform={`rotate(${sway * 14} ${x} 33)`}>
          <line x1={x} y1="33" x2={x} y2="38" stroke={GOLD_DARK} strokeWidth="0.8" />
          <circle cx={x} cy="39.4" r="1.7" fill={RED} />
        </g>
      ))}
    </Layer>
  )
}

type Side = 'left' | 'right'

/** 子の まえむきの かっこう。しゃがんで ぼうを にぎり、いっしょに 立つ */
function kidAt(t: number, side: Side, poleY: number, lift: number) {
  const left = side === 'left'
  const x = left ? LEFT_X : RIGHT_X
  const walking = walk(t, { from: left ? -22 : 131, to: x, start: 0.7, end: ARRIVE, build: 'child', height: HEIGHT })
  const arrived = t >= ARRIVE
  const turn = arrived ? turnAround(t, ARRIVE, left ? 'right' : 'left', 'front') : {}
  const squat = span(t, CROUCH, GRIP, easeInOut) * (1 - lift)
  const grip = span(t, GRIP - 0.2, GRIP + 0.3, easeOut)
  const base = mixPose(posture('stand', 'front'), posture('squat', 'front'), squat)
  // 手: ぼう の うえ(右手は 画面の 左がわ)
  const hang = { swing: 6, bend: 8 }
  const rightArm = mixLimb(hang, { to: [x - HAND_GAP, poleY] }, grip)
  const leftArm = mixLimb(hang, { to: [x + HAND_GAP, poleY] }, grip)
  // 「せーの」で そろって うなずく
  const nod = Math.max(0, Math.sin(span(t, CALL, CALL + 1.2) * Math.PI * 2)) * 10 * during(t, CALL, CALL + 1.2, 0.05)
  const pose = arrived ? { ...base, rightArm, leftArm, head: (base.head ?? 0) + nod } : walking.pose
  const face: Expression = t < ARRIVE + 0.2 ? 'normal' : t < GRIP ? 'surprised' : t < CALL + 0.6 ? 'smile' : t < LIFTED ? 'strain' : 'joy'
  const hop = Math.abs(wave(t - LIFTED, 0.6)) * 1.4 * span(t, LIFTED + 0.3, LIFTED + 0.6)
  return { ...walking, ...turn, y: GROUND, pose, face, x: arrived ? x : walking.x, lift: hop, gazeY: t < GRIP ? -0.8 : 0 }
}

function Kids({ t, poleY, lift }: SceneProps & { readonly poleY: number; readonly lift: number }) {
  const girl = kidAt(t, 'left', poleY, lift)
  const boy = kidAt(t, 'right', poleY, lift)
  return (
    <>
      <Person {...girl} look={LOOKS.girl} held={t >= GRIP - 0.2 ? <PoleSeg x1={LEFT_X - 14} x2={LEFT_X + 14} y={poleY} /> : undefined} />
      <Person {...boy} look={LOOKS.boy} held={t >= GRIP - 0.2 ? <PoleSeg x1={RIGHT_X - 14} x2={RIGHT_X + 14} y={poleY} /> : undefined} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const lift = span(t, LIFT, LIFTED, easeInOut)
  // もちあげた あと、ふわふわ 小さく ゆれる
  const bob = wave(t, 0.9) * 0.5 * span(t, LIFTED, LIFTED + 0.5)
  const poleY = POLE_Y + DROP * (1 - lift) + bob
  const pop = span(t, 0.15, 0.8, backOut)
  const sway = wave(t, 0.8) * span(t, LIFT, LIFT + 0.4)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const show = (from: number, to: number) => during(t, from, to, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scale={pop} origin={[53, 96]} opacity={span(t, 0.1, 0.3)}>
          <ellipse cx="53" cy="97.4" rx="24" ry="2.6" fill="#000000" opacity="0.1" />
          <Mikoshi y={poleY} sway={sway} />
          <PoleSeg x1={11} x2={98} y={poleY} />
        </Layer>
        <Kids t={t} poleY={poleY} lift={lift} />
        <Bird x={118 - span(t, 1.0, 3.2) * 100} y={14 + Math.sin(t * 2) * 1.2} t={t} flying facing="left" />
        {/* 見上げて「おおきい!」 */}
        <Notice x={LEFT_X} y={46} r={4} show={show(ARRIVE + 0.2, GRIP)} dir={-1} />
        <Notice x={RIGHT_X} y={46} r={4} show={show(ARRIVE + 0.2, GRIP)} dir={1} />
        {/* 「せーの」: あたまの上に 声の しるし、ぐっと 力 の あせ */}
        <Notice x={LEFT_X} y={60} r={3.6} show={show(CALL, CALL + 0.9)} dir={1} />
        <Notice x={RIGHT_X} y={60} r={3.6} show={show(CALL, CALL + 0.9)} dir={-1} />
        <Sweat t={t} x={LEFT_X - 8} y={64} show={show(CALL + 0.6, LIFTED)} />
        <Sweat t={t} x={RIGHT_X + 8} y={64} show={show(CALL + 0.6, LIFTED)} dir={1} />
        <Dust x={LEFT_X} y={GROUND} p={span(t, LIFT, LIFT + 0.7)} reach={10} />
        <Dust x={RIGHT_X} y={GROUND} p={span(t, LIFT, LIFT + 0.7)} reach={10} />
        <Hearts t={t} x={LEFT_X - 4} y={46} show={show(LIFTED + 0.2, INK)} />
        <Hearts t={t} x={RIGHT_X - 4} y={46} show={show(LIFTED + 0.2, INK)} color={PALETTE.heart} />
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
    { at: 0, label: 'おみこしが ある', sound: 'pop' },
    { at: 0.7, label: '2人の 子が あるいてくる' },
    { at: CROUCH, label: 'しゃがんで ぼうを にぎる' },
    { at: CALL, label: '「せーの」と 声を そろえる', sound: 'pop' },
    { at: LIFT, label: 'いっしょに もちあげる' },
    { at: LIFTED, label: 'うかんだ! わくわく', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '興 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
