/*
 * 並(ならぶ): ひとりでは もちあげられない ぼうを、ともだちと ならんで 立って もちあげる。
 *
 * ほね(画と絵の対応)
 *   1・2画目  … ぼうに むすんだ 2本の リボンが 風に ふかれて 上へ なびく
 *   3画目(一) … 2人が 頭の 上へ もちあげた 1本の ぼう
 *   4・5画目  … ならんで 立つ 2人の どう と あし(まんなかの たて線)
 *   6・7画目  … 2人の 外がわの 足の ふんばり(外へ ひらく 線)
 *   8画目(一) … 2人が 立っている 地面
 *
 * ながれ
 *   女の子が 長い ぼうの 左はしを もつが、おもくて 右はしは きりかぶに のったまま。さみしそう
 *   → 男の子が あるいてきて、正面を むき、ぼうの 右がわを もつ
 *   → 「せーの!」で 2人 ならんで 頭の 上へ もちあげる。リボンが ひらひら なびく
 *   → ほね が ひかって、絵が うすくなり、字「並」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。手は { to } で ぼうの 上の 点へ。
 * ぼうは 人の うしろに 描く(手が ぼうを にぎって 見える)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '並'

/** くぎり の時間(秒) */
const ARRIVE = 1.1
const TURN = 3.0
const GRAB = 3.4
const LIFT_FROM = 4.2
const LIFT_TO = 5.2
const INK = 6.2
const DONE = 9.2
const DURATION = 10

const GROUND = 90
const HEIGHT = 44
/** 2人の こし の x(4・5画目の たて線の 上) */
const GIRL_X = 44.5
const BOY_X = 63
/** ぼうの はしと、手を かける x */
const POLE_L = 24
const POLE_R = 84
const GIRL_HANDS: readonly [number, number] = [38, 50]
const BOY_HANDS: readonly [number, number] = [58, 70]
/** もちあげる まえ の 左はし・右はし の 高さ(右は きりかぶ の 上) と、あげた あと の 高さ(3画目) */
const POLE_Y_LEFT = 64
const POLE_Y_RIGHT = 72
const POLE_Y_UP = 39
/** リボンを むすぶ x */
const RIBBON_XS: readonly [number, number] = [45, 58]

const POLE_COLOR = '#b98a5c'
const POLE_DARK = '#9a6e45'

const HANG: Limb = { swing: 3, bend: 8 }

/** もちあげの すすみ(0 → 1) */
const liftOf = (t: number): number => span(t, LIFT_FROM, LIFT_TO, easeInOut)

/** ぼうの 高さ(左はし・右はし) */
function poleEnds(t: number): readonly [number, number] {
  const k = liftOf(t)
  return [mix(k, 0, 1, POLE_Y_LEFT, POLE_Y_UP), mix(k, 0, 1, POLE_Y_RIGHT, POLE_Y_UP)]
}

/** ぼうの 上の x での 高さ */
function poleY(t: number, x: number): number {
  const [l, r] = poleEnds(t)
  return l + ((r - l) * (x - POLE_L)) / (POLE_R - POLE_L)
}

/** 手は ぼうの 上に のる(ぼうの 上がわ より ほんの 少し 下) */
const gripAt = (t: number, x: number): Limb => ({ to: [x, poleY(t, x) + 0.4] })

function Stump() {
  return (
    <>
      <ellipse cx="80" cy="90.6" rx="9" ry="2" fill="#000000" opacity="0.1" />
      <path d="M73.4 90 Q74 82 74 75 L86 75 Q86 82 86.8 90 Z" fill={PALETTE.bark} />
      <ellipse cx="80" cy="75" rx="6.2" ry="1.7" fill="#d9b48a" />
      <ellipse cx="80" cy="75" rx="3.4" ry="0.9" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.4" />
    </>
  )
}

function Pole({ t }: SceneProps) {
  const [l, r] = poleEnds(t)
  return (
    <>
      <line x1={POLE_L} y1={l} x2={POLE_R} y2={r} stroke={POLE_DARK} strokeWidth="3" strokeLinecap="round" />
      <line x1={POLE_L + 0.5} y1={l - 0.5} x2={POLE_R - 0.5} y2={r - 0.5} stroke={POLE_COLOR} strokeWidth="1.8" strokeLinecap="round" />
    </>
  )
}

/** 2本の リボン。ぼうが 上がると ひらひら なびく(1・2画目の 向き) */
function Ribbons({ t }: SceneProps) {
  const show = span(t, LIFT_TO - 0.4, LIFT_TO + 0.2, backOut)
  if (show <= 0) return null
  const flutter = wave(t, 0.9)
  const s = Math.max(0, show)
  const pole = poleY(t, RIBBON_XS[0])
  const tie = (x: number, dx: number, dy: number, color: string, phase: number) => {
    const y = poleY(t, x)
    const ex = x + dx * s
    const ey = y + dy * s
    const sway = wave(t + phase, 0.8) * 2 + flutter * 0.4
    return (
      <path
        d={`M${x} ${y} Q${x + dx * 0.2 + sway} ${y + dy * 0.6} ${ex + sway * 0.5} ${ey}`}
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    )
  }
  return (
    <g opacity={Math.min(1, show)} data-pole={pole}>
      {tie(RIBBON_XS[0], -10, -18, '#e5594f', 0)}
      {tie(RIBBON_XS[1], 11, -22, '#4f9be0', 0.3)}
      <circle cx={RIBBON_XS[0]} cy={poleY(t, RIBBON_XS[0])} r="1.3" fill="#e5594f" />
      <circle cx={RIBBON_XS[1]} cy={poleY(t, RIBBON_XS[1])} r="1.3" fill="#4f9be0" />
    </g>
  )
}

function girlAt(t: number): PersonProps {
  const grabbed = span(t, 0.5, 1.0)
  const [a, b] = GIRL_HANDS
  // はじめは ぼうを もって こまっている。ともだちが 来ると うれしくなる
  const hands = {
    rightArm: mixLimb(HANG, gripAt(t, a), grabbed),
    leftArm: mixLimb(HANG, gripAt(t, b), grabbed),
  }
  const lifting = during(t, LIFT_FROM - 0.1, LIFT_TO + 0.2, 0.1) > 0
  const face = t < TURN + 0.2 ? 'worried' : lifting ? 'strain' : t < LIFT_FROM - 0.1 ? 'smile' : 'joy'
  const gaze = t < LIFT_FROM ? 1 : 0
  return {
    x: GIRL_X,
    y: GROUND,
    build: 'child',
    height: HEIGHT,
    facing: 'front',
    look: LOOKS.girl,
    face,
    gaze,
    pose: { ...hands, torso: t < TURN ? 4 : 0 },
  }
}

function boyAt(t: number): PersonProps {
  const walking = walk(t, { from: BOY_X + 70, to: BOY_X, start: ARRIVE, end: TURN, build: 'child', height: HEIGHT, step: 14 })
  if (t < TURN) return { ...walking, y: GROUND, look: LOOKS.boy, face: 'normal' }
  const turn = turnAround(t, TURN, 'left', 'front')
  const grab = span(t, GRAB, GRAB + 0.5, easeOut)
  const [a, b] = BOY_HANDS
  const lifting = t >= LIFT_FROM - 0.1 && t < LIFT_TO + 0.2
  return {
    ...walking,
    ...turn,
    y: GROUND,
    look: LOOKS.boy,
    face: lifting ? 'strain' : t >= LIFT_TO + 0.2 ? 'joy' : 'smile',
    gaze: t < LIFT_FROM ? -1 : 0,
    pose: t < TURN + 0.3 ? { torso: 0 } : { rightArm: mixLimb(HANG, gripAt(t, a), grab), leftArm: mixLimb(HANG, gripAt(t, b), grab) },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const girl = girlAt(t)
  const boy = boyAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const bird = span(t, LIFT_TO, LIFT_TO + 0.9, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0.1, 0.5)}>
          <Stump />
          <Pole t={t} />
          <Person {...girl} />
          <Person {...boy} />
          <Ribbons t={t} />
          <Sweat t={t} x={GIRL_X - 7} y={GROUND - 42} show={during(t, 0.7, ARRIVE + 1.2, 0.2)} />
        </Layer>
        {bird > 0 && <Bird x={118 - bird * 30} y={14 + bird * 12 - Math.sin(bird * Math.PI) * 6} t={t} flying={bird < 1} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '女の子が おもい ぼうを もつ', sound: 'pop' },
    { at: ARRIVE, label: '男の子が あるいてくる' },
    { at: GRAB, label: '2人で ぼうを もつ', sound: 'pop' },
    { at: LIFT_FROM, label: 'せーの! ならんで もちあげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '並 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
