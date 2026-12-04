/*
 * 油(あぶら): お母さんが フライパンに 油を とろり。
 *
 * ほね(画と絵の対応)
 *   1・2画目(氵の 点)… あつい フライパンから ぴちぴち はねる 油の つぶ(字では ひだりうえ)
 *   3画目(氵の はね)… はねて とんだ 油の すじ(絵では とくに 作らない。字の 画は <Ink> が書く)
 *   4〜8画目(由)     … 油が たまった フライパンと、そこへ おちる 油の すじ(6画目の たて線)
 *                       (字の わく と 絵の 台どころ は だいたい 同じ あたり)
 *
 * ながれ
 *   からっぽの フライパンが あつく なっている → お母さんが 油の びんを もって あるいてくる
 *   → びんを かたむけて 油を とろり → 油が たまって 「じゅわっ」と おとが する(おどろく)
 *   → ぴちぴち はねて けむりが たつ → お母さん にっこり、びんを おこす
 *   → ほね が ひかって、絵が うすくなり、字「油」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flame, LOOKS, Notice, PALETTE, Person, personRig, Room, walk, type Expression } from '../sceneFigures'

const CHAR = '油'

/** くぎり の時間(秒) */
const COME = 0.9
const ARRIVE = 2.6
const TILT = 2.7
const POUR = 3.4
const SIZZLE = 4.9
const RAISE = 5.6
const INK = 6.7
const DONE = 9.6
const DURATION = 10.4

const FLOOR = 96
/** お母さんの こし の x(だいどころの 右がわ) */
const MOM_X = 90
const MOM_HEIGHT = 58
/** ひだり がわ の 台の 上 */
const COUNTER_LEFT = 26
const COUNTER_RIGHT = 84
const COUNTER_TOP = 66
/** フライパン(まんなか の x、ふち の y、そこ の y) */
const PAN_X = 56
const PAN_RIM = 55
const PAN_BASE = 62
const PAN_RX = 15

const OIL = '#f2b632'
const OIL_LIGHT = '#ffe08a'
const PAN_DARK = '#4d535c'
const PAN_INSIDE = '#2f343b'
const WOOD = '#c9945e'
const WOOD_DARK = '#a9764a'

type Point = readonly [number, number]

/** 台と、その 上の フライパン と ひ */
function Kitchen({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.7, backOut)
  const oil = span(t, POUR + 0.3, SIZZLE, easeOut)
  const flameSize = span(t, 0.3, 0.8)
  return (
    <>
      {/* 台: ひきだし つき */}
      <rect x={COUNTER_LEFT} y={COUNTER_TOP} width={COUNTER_RIGHT - COUNTER_LEFT} height={FLOOR + 1 - COUNTER_TOP} rx="1.2" fill={WOOD} />
      <rect x={COUNTER_LEFT - 1.5} y={COUNTER_TOP - 2.2} width={COUNTER_RIGHT - COUNTER_LEFT + 3} height="3" rx="1.2" fill={WOOD_DARK} />
      <rect x={COUNTER_LEFT + 4} y="72" width={COUNTER_RIGHT - COUNTER_LEFT - 8} height="9" rx="1.5" fill={WOOD_DARK} opacity="0.55" />
      <rect x={COUNTER_LEFT + 4} y="84" width={COUNTER_RIGHT - COUNTER_LEFT - 8} height="9" rx="1.5" fill={WOOD_DARK} opacity="0.55" />
      <circle cx={PAN_X} cy="76.5" r="1.2" fill={PALETTE.furnitureDark} />
      <circle cx={PAN_X} cy="88.5" r="1.2" fill={PALETTE.furnitureDark} />
      {/* こんろ の ひ(フライパンの したで ゆれる) */}
      <Flame t={t} x={PAN_X - 7} y={COUNTER_TOP - 2.2} size={0.55 * flameSize} glow={false} />
      <Flame t={t + 0.17} x={PAN_X + 7} y={COUNTER_TOP - 2.2} size={0.55 * flameSize} glow={false} />
      {/* フライパン: とって は ひだりへ */}
      <Layer scale={pop} origin={[PAN_X, PAN_BASE]}>
        <path d={`M${PAN_X - PAN_RX - 1} ${PAN_RIM - 0.5} L${PAN_X - PAN_RX - 15} ${PAN_RIM + 1.2} L${PAN_X - PAN_RX - 15} ${PAN_RIM + 4.2} L${PAN_X - PAN_RX + 1} ${PAN_RIM + 3.4} Z`} fill={PALETTE.furnitureDark} />
        <path d={`M${PAN_X - PAN_RX} ${PAN_RIM} L${PAN_X + PAN_RX} ${PAN_RIM} Q${PAN_X + PAN_RX - 1} ${PAN_BASE} ${PAN_X + PAN_RX - 5} ${PAN_BASE} L${PAN_X - PAN_RX + 5} ${PAN_BASE} Q${PAN_X - PAN_RX + 1} ${PAN_BASE} ${PAN_X - PAN_RX} ${PAN_RIM} Z`} fill={PAN_DARK} />
        <ellipse cx={PAN_X} cy={PAN_RIM} rx={PAN_RX} ry="3.4" fill="#6a717b" />
        <ellipse cx={PAN_X} cy={PAN_RIM + 0.4} rx={PAN_RX - 1.6} ry="2.6" fill={PAN_INSIDE} />
        {/* たまった 油: ふちへ むかって ひろがる */}
        <ellipse cx={PAN_X} cy={PAN_RIM + 0.7} rx={(PAN_RX - 2.2) * oil} ry={2 * oil} fill={OIL} />
        <ellipse cx={PAN_X - 3} cy={PAN_RIM + 0.2} rx={4 * oil} ry={0.7 * oil} fill={OIL_LIGHT} opacity="0.8" />
      </Layer>
    </>
  )
}

/** 油の びん。さかさ に ならない よう、くち(0,0)から ぬけたほうへ びんの そこ。angle は 度(90 = くち が 上、-35 = くち が ひくい) */
function Bottle({ mouth, angle, level }: { readonly mouth: Point; readonly angle: number; readonly level: number }) {
  return (
    <Layer x={mouth[0]} y={mouth[1]} rotate={angle}>
      <rect x="-1" y="-1.8" width="2.4" height="3.6" rx="0.6" fill="#e8e8e8" />
      <path d="M1 -1.5 L5.5 -1.5 Q7.5 -1.5 8 -4 L21 -4 Q23.5 -4 23.5 -1.6 L23.5 1.6 Q23.5 4 21 4 L8 4 Q7.5 1.5 5.5 1.5 L1 1.5 Z" fill="#b9dca6" />
      <path d={`M${23.5 - 15.5 * level} -3.1 L21 -3.1 Q22.6 -3.1 22.6 -1.6 L22.6 1.6 Q22.6 3.1 21 3.1 L${23.5 - 15.5 * level} 3.1 Z`} fill={OIL} />
      <rect x="12" y="-3.2" width="5" height="6.4" rx="1" fill="#ffffff" opacity="0.85" />
      <circle cx="14.5" cy="0" r="1.4" fill={OIL} />
    </Layer>
  )
}

/** びんの かたむき(度)。もつ とき は くち が 上、そそぐ とき は くち が ひくい */
function bottleAngle(t: number): number {
  const tilt = mix(t, TILT, TILT + 0.7, 90, -38, easeInOut)
  const back = mix(t, RAISE, RAISE + 0.8, 0, 128, easeInOut)
  return tilt + back + (t >= TILT && t < RAISE ? wave(t, 0.7) * 1.2 : 0)
}

function momAt(t: number) {
  const walking = walk(t, { from: MOM_X + 44, to: MOM_X, start: COME, end: ARRIVE, build: 'adult', height: MOM_HEIGHT, armSwing: 14 })
  const reach = span(t, TILT - 0.2, TILT + 0.7, easeInOut)
  const lower = span(t, RAISE, RAISE + 0.8, easeInOut)
  // 右手: もつ とき は むねの まえ、そそぐ とき は フライパンの うえ
  const carry: Point = [MOM_X - 9, 63]
  const pour: Point = [PAN_X + 14, 46]
  const aim = (k: number): Point => [carry[0] + (pour[0] - carry[0]) * k, carry[1] + (pour[1] - carry[1]) * k]
  const hand = aim(reach * (1 - lower))
  const face: Expression = t < TILT ? (t < COME + 1.0 ? 'normal' : 'smile') : t < SIZZLE ? 'smile' : t < RAISE ? 'surprised' : 'joy'
  const pose = {
    ...(t < ARRIVE ? walking.pose : {}),
    rightArm: t < COME ? { swing: 0, bend: 0 } : { to: hand },
    head: mix(t, TILT, POUR, 0, 8) - span(t, SIZZLE, SIZZLE + 0.3) * 16 + span(t, RAISE, RAISE + 0.5) * 8,
    torso: reach * 4 * (1 - lower) - span(t, SIZZLE, SIZZLE + 0.3) * 4,
  }
  return { ...walking, y: FLOOR, face, pose }
}

/** おちてくる 油の すじ。くち から フライパンの 油まで */
function Stream({ t, mouth }: { readonly t: number; readonly mouth: Point }) {
  const on = span(t, POUR - 0.1, POUR + 0.25) * (1 - span(t, SIZZLE - 0.1, SIZZLE + 0.2))
  if (on <= 0) return null
  const fall = span(t, POUR - 0.1, POUR + 0.3, easeOut)
  const bottom = PAN_RIM + 0.5
  const endY = mouth[1] + (bottom - mouth[1]) * fall
  const w = 2.2 * Math.max(0, on) * (1 - 0.15 * wave(t, 0.4))
  return (
    <g>
      <path d={`M${mouth[0]} ${mouth[1]} Q${mouth[0] - 0.8} ${(mouth[1] + endY) / 2} ${mouth[0]} ${endY}`} fill="none" stroke={OIL} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${mouth[0] - 0.4} ${mouth[1] + 1} V${endY - 1}`} fill="none" stroke={OIL_LIGHT} strokeWidth={w * 0.3} strokeLinecap="round" />
      {fall >= 1 && <ellipse cx={mouth[0]} cy={bottom} rx={3.2 + wave(t, 0.5) * 0.6} ry="0.9" fill={OIL_LIGHT} opacity="0.7" />}
    </g>
  )
}

/** あつい あぶら が ぴちぴち はねる つぶ(字の 氵 の ある ほうへ) */
function Spatter({ t }: SceneProps) {
  const drops = [
    { vx: -17, vy: 30, at: 0 },
    { vx: -10, vy: 36, at: 0.15 },
    { vx: -23, vy: 26, at: 0.3 },
    { vx: -6, vy: 28, at: 0.5 },
  ]
  return (
    <>
      {drops.map((d, i) => {
        const p = (t - SIZZLE - d.at) / 1.0
        if (p <= 0 || p >= 1) return null
        const x = PAN_X - 8 + d.vx * p
        const y = PAN_RIM - 1 - d.vy * p + 36 * p * p
        const r = 1.5 - 0.3 * (i % 2)
        return (
          <g key={i} opacity={1 - span(p, 0.7, 1)}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 1.25} fill={OIL} />
            <circle cx={x - 0.4} cy={y - 0.5} r={r * 0.35} fill={OIL_LIGHT} />
          </g>
        )
      })}
      {/* じゅわっ の おと の すじ */}
      <g opacity={during(t, SIZZLE - 0.05, SIZZLE + 0.9, 0.25)} stroke="#ffd24a" strokeWidth="0.9" strokeLinecap="round" fill="none">
        <path d={`M${PAN_X - 20} ${PAN_RIM - 6} l-3 -2.5 M${PAN_X - 17} ${PAN_RIM - 10} l-1.4 -3.6 M${PAN_X + 20} ${PAN_RIM - 6} l3 -2.5 M${PAN_X + 17} ${PAN_RIM - 10} l1.4 -3.6`} />
      </g>
    </>
  )
}

/** けむり(ゆげ)。からっぽの ときは すこし、油が はねたら もくもく */
function Steam({ t }: SceneProps) {
  const strong = span(t, SIZZLE, SIZZLE + 0.6)
  const base = 0.25 * span(t, 0.8, 1.3)
  return (
    <>
      {[-7, 0, 7].map((dx, i) => {
        const p = ((t * 0.5 + i * 0.33) % 1 + 1) % 1
        const amount = Math.max(base * 0.3, strong)
        return <circle key={dx} cx={PAN_X + dx + Math.sin(p * 6 + i) * 1.6} cy={PAN_RIM - 5 - p * 14} r={1.6 + p * 2.6} fill="#ffffff" opacity={Math.sin(p * Math.PI) * 0.75 * amount} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const mom = momAt(t)
  const rig = personRig({ ...mom, build: 'adult', height: MOM_HEIGHT })
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const angle = bottleAngle(t)
  const rad = (angle * Math.PI) / 180
  // 手が にぎる ところ(くち から 9 の ところ)が 手に くるように おく
  const mouth: Point = [hand[0] - 9 * Math.cos(rad), hand[1] - 9 * Math.sin(rad)]
  const level = 1 - 0.55 * span(t, POUR, SIZZLE - 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={null} />
        <Kitchen t={t} />
        <Steam t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.15)}>
          <Person {...mom} look={LOOKS.woman} />
          <Bottle mouth={mouth} angle={angle} level={level} />
          <Notice x={head[0] - 8} y={head[1] - 7} r={3.5} show={during(t, SIZZLE, SIZZLE + 0.6, 0.15)} />
        </Layer>
        <Stream t={t} mouth={mouth} />
        <Spatter t={t} />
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
    { at: 0, label: 'からっぽの フライパン', sound: 'pop' },
    { at: COME, label: 'お母さんが 油の びんを もってくる' },
    { at: TILT, label: 'びんを かたむけて、とろり', sound: 'pop' },
    { at: SIZZLE, label: 'じゅわっ! 油が はねる', sound: 'pop' },
    { at: RAISE, label: 'お母さん にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '油 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
