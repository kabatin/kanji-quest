/*
 * 盛(もる): おなかの すいた 子が、おさらに ごはんを 山もりに もる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … ごはんの 山の ひだりの すそ
 *   4画目(ノ)  … ごはんの 山の みぎの なだらかな すそ(てっぺん から ひだり下)
 *   2画目(一)  … 山の 上の ほうの ごはんの 段(つぶの ならび)
 *   3・5・6画目 … 山の 中の ごはんの かたまり・つぶ(たかく もった しるし)
 *   7〜10画目  … おさらの ふち・わく と、中の 仕切り(皿の 形)
 *   11画目(一) … おさらの したの 台(ござ)
 *
 * ながれ
 *   おなかが ぺこぺこの 子が あるいてきて、ごはんの おひつを みつける
 *   → しゃもじで すくっては、おさらへ ぽん ぽん ぽん と もる(山が だんだん たかく なる)
 *   → てっぺんまで もれて 大よろこび → ほね が ひかって、絵が うすくなり、字「盛」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, Person, Sigh, walk, type PersonPose } from '../sceneFigures'

const CHAR = '盛'

/** くぎり の時間(秒) */
const WALK = 0.5
const FOUND = 2.0
/** さいしょの 1杯 を すくいはじめる */
const SCOOP = 2.7
/** 1杯 ごとの 長さ */
const SCOOP_LEN = 0.95
const SCOOPS = 4
const CHEER = SCOOP + SCOOP_LEN * SCOOPS + 0.1
const INK = 7.6
const DONE = 10.6
const DURATION = 11.4

/** 子 の 足もと と 立つ x */
const KID_Y = 104
const KID_X = 10
const KID_H = 44
/** おひつ の 場所(足もと の y は 子 と おなじ ぐらい) */
const POT_X = 23
const POT_TOP = 92
/** おさら の まんなか の x と、ごはんの 山の すそ の y */
const DISH_X = 54
const PILE_BASE = 78
/** しゃもじ を さげる ところ と、ふりあげて ごはんを とばす ところ */
const DIP_HAND: readonly [number, number] = [17, 90]
const DIP_TIP: readonly [number, number] = [24, 91]
const THROW_HAND: readonly [number, number] = [19, 72]
const THROW_TIP: readonly [number, number] = [33, 64]

const RICE = '#fffdf4'
const RICE_SHADE = '#ebe6d2'
const DISH = '#7cc4f2'
const DISH_DARK = '#4f9fd8'
const MAT = '#d9a35c'

/** 1杯 ごとの 山の たかさ(0〜1)と、ごはんが おちる 場所 */
const LANDINGS: readonly (readonly [number, number])[] = [
  [38, 66],
  [68, 62],
  [46, 44],
  [54, 22],
]

function scoopStart(i: number): number {
  return SCOOP + SCOOP_LEN * i
}

/** 山の たかさ: 1杯 ごとに ぽん と ふえる */
function pileLevel(t: number): number {
  const base = 0.06 * span(t, 0.5, 1.2)
  const steps = LANDINGS.reduce((sum, _, i) => sum + span(t, scoopStart(i) + 0.78, scoopStart(i) + 0.95, easeOut), 0)
  return Math.min(1, base + (steps / SCOOPS) * 0.94)
}

function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k
}

/** おさら: 皿の 形(わく と 仕切り と 台) */
function Dish({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  return (
    <Layer scale={grow} origin={[DISH_X, 96]}>
      <ellipse cx="54" cy="98" rx="46" ry="3" fill="#000000" opacity="0.1" />
      {/* ござ(11画目): おさらの したの 台 */}
      <rect x="12" y="95.5" width="82" height="4" rx="2" fill={MAT} />
      {/* おさらの うしろの ふち */}
      <ellipse cx="54" cy="77" rx="35" ry="3.4" fill={DISH_DARK} />
    </Layer>
  )
}

/** おさらの まえがわ(ごはんの 山の てまえ に かさなる) */
function DishFront({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  return (
    <Layer scale={grow} origin={[DISH_X, 96]}>
      <path d="M18.5 77.5 Q20 96 54 96 Q88 96 89.5 77.5 Q54 82.5 18.5 77.5 Z" fill={DISH} />
      <path d="M26 83 Q54 88 82 83" fill="none" stroke="#a9dcf7" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="40" y="94" width="28" height="3.4" rx="1.7" fill={DISH_DARK} />
    </Layer>
  )
}

/** ごはんの 山。すくって もるたびに たかく なる */
function RicePile({ t }: SceneProps) {
  const level = pileLevel(t)
  if (level <= 0) return null
  const wobble = Math.sin(span(t, CHEER - 0.4, CHEER) * Math.PI) * 0.01
  return (
    <Layer scaleX={0.55 + 0.45 * level} scaleY={level + wobble} origin={[DISH_X, PILE_BASE]}>
      <path d="M19 78 C23 62 26 44 31 30 C37 16 46 8 52 8 C60 14 68 30 76 50 C82 62 88 70 91 78 Z" fill={RICE} />
      <path d="M55 14 C62 22 69 36 76 52 C81 63 85 70 88 77" fill="none" stroke={RICE_SHADE} strokeWidth="3" strokeLinecap="round" />
      {[
        [30, 60], [40, 52], [48, 66], [36, 40], [56, 46], [62, 62], [50, 28], [44, 18], [70, 52], [26, 48], [58, 68], [66, 40],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2.2" ry="1.2" fill={RICE_SHADE} transform={`rotate(-25 ${x} ${y})`} />
      ))}
    </Layer>
  )
}

/** おひつ(ごはんの 入った 木の おけ)。ゆげ が のぼる */
function Pot({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.7, backOut)
  const steam = (i: number) => {
    const p = ((t * 0.7 + i * 0.37) % 1)
    return <path key={i} d={`M${POT_X - 4 + i * 4} ${POT_TOP - 1 - p * 6} q1.2 -1.6 0 -3 q-1.2 -1.6 0 -3`} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity={Math.sin(p * Math.PI) * 0.7 * grow} />
  }
  return (
    <>
      <Layer scale={grow} origin={[POT_X, 106]}>
        <ellipse cx={POT_X} cy="106.4" rx="10" ry="2" fill="#000000" opacity="0.1" />
        <path d={`M${POT_X - 8.5} ${POT_TOP} L${POT_X - 7.5} 105 Q${POT_X} 107 ${POT_X + 7.5} 105 L${POT_X + 8.5} ${POT_TOP} Z`} fill="#b9794a" />
        <rect x={POT_X - 8} y={POT_TOP + 4} width="16" height="1.2" fill="#8c5b3c" />
        <rect x={POT_X - 8} y={POT_TOP + 9} width="16" height="1.2" fill="#8c5b3c" />
        <ellipse cx={POT_X} cy={POT_TOP} rx="8.5" ry="2.2" fill={RICE} />
        <ellipse cx={POT_X} cy={POT_TOP - 0.5} rx="6" ry="1.4" fill={RICE_SHADE} />
      </Layer>
      {[0, 1, 2].map(steam)}
    </>
  )
}

/** しゃもじ の 動き。0 = おひつ に さす、1 = ふりあげて ごはんを とばす */
function scoopPhase(t: number): { readonly k: number; readonly loaded: number; readonly flight: number; readonly i: number } {
  for (let i = SCOOPS - 1; i >= 0; i -= 1) {
    const s = scoopStart(i)
    if (t >= s) {
      const u = t - s
      // 0〜0.3 さす → 0.3〜0.55 ふりあげる → 0.55〜0.95 とんで おちる → もどる
      const k = u < 0.3 ? 0 : u < 0.55 ? easeInOut((u - 0.3) / 0.25) : 1 - easeInOut(span(u, 0.62, 0.95))
      const loaded = u < 0.12 ? 0 : u < 0.58 ? 1 : 0
      const flight = span(u, 0.55, 0.9)
      return { k, loaded, flight, i }
    }
  }
  return { k: 0, loaded: 0, flight: 0, i: -1 }
}

function Kid({ t }: SceneProps) {
  const walking = walk(t, { from: -16, to: KID_X, start: WALK, end: FOUND, build: 'child', height: KID_H, armSwing: 14 })
  const sc = scoopPhase(t)
  const scooping = t >= SCOOP && t < CHEER
  const cheer = span(t, CHEER, CHEER + 0.5, backOut)
  const hand = [lerp(DIP_HAND[0], THROW_HAND[0], sc.k), lerp(DIP_HAND[1], THROW_HAND[1], sc.k)] as const
  const tip = [lerp(DIP_TIP[0], THROW_TIP[0], sc.k), lerp(DIP_TIP[1], THROW_TIP[1], sc.k)] as const

  const stand: PersonPose = { leftArm: { swing: 6, bend: 10 }, rightArm: { swing: 4, bend: 10 }, torso: 3 }
  const tired: PersonPose = { ...stand, torso: 10, head: 6 }
  const scoopPose: PersonPose = { leftArm: { to: hand }, rightArm: { swing: 20, bend: 40 }, torso: 4 + (1 - sc.k) * 16, head: -4 }
  const upArm = { swing: 125, bend: 6 }
  const idle = t < FOUND ? { ...walking.pose, torso: 8, head: 8 } : tired
  let pose: PersonPose = idle
  if (scooping) pose = scoopPose
  else if (t >= CHEER) pose = { leftArm: mixLimb({ to: hand }, upArm, cheer), rightArm: mixLimb({ swing: 20, bend: 40 }, upArm, cheer), torso: lerp(4, -4, cheer), head: lerp(-4, -10, cheer) }

  const face = t < SCOOP ? 'sad' : scooping ? (sc.i >= 2 ? 'smile' : 'surprised') : 'joy'
  const hop = t >= CHEER ? Math.abs(Math.sin((t - CHEER) * 7)) * 3 * (1 - span(t, CHEER + 1.4, CHEER + 1.8)) : 0
  return (
    <Person
      {...walking}
      y={KID_Y}
      pose={pose}
      face={face}
      lift={hop}
      look={LOOKS.boy}
      tools={scooping ? { left: { kind: 'stick', tip } } : undefined}
    />
  )
}

/** しゃもじ の はば広の さき(ごはんが のっている とき は 白い かたまり) */
function Paddle({ t }: SceneProps) {
  const sc = scoopPhase(t)
  if (t < SCOOP || t >= CHEER) return null
  const tip = [lerp(DIP_TIP[0], THROW_TIP[0], sc.k), lerp(DIP_TIP[1], THROW_TIP[1], sc.k)] as const
  const angle = Math.atan2(tip[1] - lerp(DIP_HAND[1], THROW_HAND[1], sc.k), tip[0] - lerp(DIP_HAND[0], THROW_HAND[0], sc.k)) * (180 / Math.PI)
  const flying = sc.flight > 0 && sc.flight < 1
  return (
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`}>
      <ellipse cx="0" cy="0" rx="3.2" ry="2" fill="#e8c08a" />
      {sc.loaded > 0 && !flying ? <ellipse cx="0" cy="-1.6" rx="3" ry="2.2" fill={RICE} /> : null}
    </g>
  )
}

/** とんでいく ごはん の かたまり */
function Lump({ t }: SceneProps) {
  const sc = scoopPhase(t)
  if (sc.i < 0 || t >= CHEER + 0.2) return null
  const p = sc.flight
  if (p <= 0 || p >= 1) return null
  const [lx, ly] = LANDINGS[sc.i]
  const x = lerp(THROW_TIP[0], lx, p)
  const y = lerp(THROW_TIP[1], ly, p) - Math.sin(p * Math.PI) * 16
  return (
    <>
      <ellipse cx={x} cy={y} rx="3.2" ry="2.4" fill={RICE} />
      <ellipse cx={x + 1} cy={y + 0.8} rx="1.6" ry="1" fill={RICE_SHADE} />
    </>
  )
}

/** おなかの「ぐう」: おなかの まえ から ふるえる 線 */
function Rumble({ t }: SceneProps) {
  const show = during(t, FOUND - 0.1, SCOOP, 0.2)
  if (show <= 0) return null
  const sway = wave(t, 0.3) * 0.8
  return (
    <g opacity={show} fill="none" stroke="#c98a3c" strokeWidth="0.9" strokeLinecap="round">
      <path d={`M${KID_X + 5} ${KID_Y - 17} q${2 + sway} -1.4 4 0`} />
      <path d={`M${KID_X + 6} ${KID_Y - 13.5} q${2 - sway} -1.4 4.5 0`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const headX = KID_X + 1
  const headY = KID_Y - KID_H - 3
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Pot t={t} />
        <Dish t={t} />
        <RicePile t={t} />
        <DishFront t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Kid t={t} />
          <Paddle t={t} />
          <Sigh x={headX + 6} y={headY + 6} p={span(t, WALK + 0.4, FOUND, easeOut)} show={during(t, WALK + 0.4, FOUND, 0.2)} />
          <Rumble t={t} />
          <Notice x={headX + 7} y={headY - 2} r={4} show={during(t, FOUND - 0.15, FOUND + 0.55, 0.12)} />
          <Hearts t={t} x={headX + 6} y={headY - 4} show={during(t, CHEER + 0.2, INK - 0.1, 0.3)} />
        </Layer>
        <Lump t={t} />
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
    { at: 0, label: 'おさらと おひつ', sound: 'pop' },
    { at: WALK, label: 'おなかが ぺこぺこの 子が あるいてくる' },
    { at: FOUND, label: 'ごはんを みつけた', sound: 'pop' },
    { at: SCOOP, label: 'すくって、おさらへ ぽん ぽん ぽん' },
    { at: CHEER, label: '山もりに なって 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '盛 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
