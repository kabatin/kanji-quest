/*
 * 漁(りょう): 海で りょうしさんが あみを なげて、魚を いっぱい とる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵)  … りょうしさんの よこに うちよせる 海の みず(なみ)
 *   4・5画目      … (魚の あたま・かた)絵の 点は とくに 作らない。字の 画は <Ink> が書く
 *   6〜10画目(田)  … 海に なげた あみ(まわりの わく と、まんなかの たて・よこの あみ め)
 *   11〜14画目(灬) … すなはまに ならんだ 4ひきの 魚
 *
 * ながれ
 *   海が ひろがる → りょうしさんが あるいてくる → 魚が とれず、こまった かお
 *   → うでを ふって、あみを ぽーんと なげる → あみが 海に ひろがる
 *   → ぐいっと ひきが くる(「はっ」)→ 力いっぱい ひきあげる、あみの中で 魚が はねる
 *   → 魚が すなはまに ぴょんぴょん とびだして 4ひき ならぶ → 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「漁」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Seashore, Sigh, Sun, walk, type LimbAngles, type LimbMix, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '漁'

/** くぎり の時間(秒) */
const WALK = 0.7
const ARRIVE = 2.0
/** うでを うしろへ ひく → なげる */
const WIND = 2.6
const THROW = 3.0
const LAND = 3.9
/** ぐいっと ひきが くる */
const TUG = 4.7
const HAUL_DONE = 5.7
/** 魚が とびだす(1ぴきずつ ずらす) */
const LEAP = 5.7
const LEAP_LEN = 0.75
const INK = 7.5
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
const HORIZON = 26
const SHORE = 76
const HEIGHT = 56
/** りょうしさん(こし)の x。すこし ひだり */
const FISHER_X = 21
/** あみ の 水の上 の 場所(田の 形の あたり) */
const NET_X = 66
const NET_Y = 56
const NET_W = 38
const NET_H = 28
/** すなはまに ならぶ 魚の x と y(灬の 4つの 画の あたり) */
const FISH_X: readonly number[] = [38, 57, 76, 95]
const FISH_Y = 86

const CARRY: LimbAngles = { swing: 25, bend: 55 }
const WINDUP: LimbAngles = { swing: -55, bend: 35 }
const FLING: LimbAngles = { swing: 115, bend: 10 }
const HOLD: LimbAngles = { swing: 70, bend: 30 }
const HAUL: LimbAngles = { swing: 28, bend: 85 }
const CHEER: LimbAngles = { swing: 150, bend: 20 }

/** りょうしさん の 手前の うで(右むき の ときは 左うで)。もつ → なげる → ロープを ひく → ばんざい */
function nearArm(t: number): LimbMix {
  let arm: LimbMix = mixLimb(CARRY, WINDUP, span(t, WIND, THROW, easeInOut))
  arm = mixLimb(arm, FLING, span(t, THROW, THROW + 0.25, easeOut))
  arm = mixLimb(arm, HOLD, span(t, THROW + 0.4, LAND, easeInOut))
  const pull = mixLimb(HOLD, HAUL, 0.5 + 0.5 * wave(t - TUG, 0.7))
  arm = mixLimb(arm, pull, span(t, TUG, TUG + 0.2))
  return mixLimb(arm, CHEER, span(t, HAUL_DONE + 0.3, HAUL_DONE + 0.8, easeOut))
}

/** りょうしさん の 場所と かっこう */
function fisherAt(t: number): Placement & { readonly face: 'normal' | 'worried' | 'surprised' | 'strain' | 'joy' } {
  const walking = walk(t, { from: -16, to: FISHER_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 16 })
  const hand = t < ARRIVE ? walking.pose.leftArm : nearArm(t)
  const far = mixLimb({ swing: 8, bend: 10 }, { swing: 40, bend: 55 }, span(t, TUG, TUG + 0.3))
  const cheerFar = mixLimb(far, CHEER, span(t, HAUL_DONE + 0.3, HAUL_DONE + 0.8, easeOut))
  const torso = t < ARRIVE ? 4 : mix(t, WIND, THROW, 0, -10, easeInOut) + span(t, THROW, THROW + 0.25) * 22 - span(t, THROW + 0.4, LAND) * 12 - span(t, TUG, TUG + 0.3) * 6 + span(t, HAUL_DONE, HAUL_DONE + 0.4) * 6
  const pose: PersonPose = t < ARRIVE ? { ...walking.pose, torso } : { leftArm: hand, rightArm: cheerFar, torso, head: 0 }
  const face = t < ARRIVE ? 'normal' : t < THROW + 0.2 ? 'worried' : t < TUG ? 'normal' : t < TUG + 0.4 ? 'surprised' : t < HAUL_DONE ? 'strain' : 'joy'
  return { ...walking, y: GROUND, pose, face }
}

/** とれずに こまっている ときの ためいき と、ひきが きた ときの「はっ」、とれたときの ハート */
function fisherSigns(t: number, head: readonly [number, number]) {
  return (
    <>
      <Sigh x={head[0] + 17} y={head[1] + 6} p={span(t, ARRIVE + 0.1, ARRIVE + 0.7, easeOut)} show={during(t, ARRIVE + 0.1, ARRIVE + 0.8, 0.2)} />
      <Notice x={head[0] + 1} y={head[1] - 11} r={3} show={during(t, TUG, TUG + 0.6, 0.15)} />
      <Hearts t={t} x={head[0] + 2} y={head[1] - 10} show={during(t, LEAP + 1.2, INK - 0.1, 0.3)} />
    </>
  )
}

/** あみ。わく・うき・あみ め(田の ような 形)。ひろがる とき は 小さく たたまれている */
function Net({ cx, cy, scale, rotate, wet }: { readonly cx: number; readonly cy: number; readonly scale: number; readonly rotate: number; readonly wet: number }) {
  const w = NET_W / 2
  const h = NET_H / 2
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotate}) scale(${Math.max(0.01, scale)})`}>
      <rect x={-w} y={-h} width={NET_W} height={NET_H} rx="3.4" fill="#ffffff" opacity={0.2 + wet * 0.1} />
      <g stroke="#f6ecd0" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.95">
        <rect x={-w} y={-h} width={NET_W} height={NET_H} rx="3.4" strokeWidth="1.6" />
        <path d={`M0 ${-h} V${h} M${-w} ${-h / 3} H${w} M${-w} ${h / 3} H${w}`} />
      </g>
      {/* うき(上の へり) */}
      {[-w + 4, -w / 2, 0, w / 2, w - 4].map((x) => (
        <circle key={x} cx={x} cy={-h} r="1.5" fill="#ef5b4f" />
      ))}
    </g>
  )
}

/** 魚。右むき(あたま が 右)。rot は 度。pack: 魚の いろ */
function Fish({ x, y, rot, size = 1, flop = 0 }: { readonly x: number; readonly y: number; readonly rot: number; readonly size?: number; readonly flop?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + flop}) scale(${size})`}>
      <path d="M-4 0 L-8.4 -3.2 Q-7 0 -8.4 3.2 Z" fill="#e0703a" />
      <ellipse cx="0" cy="0" rx="5" ry="2.7" fill="#f2894a" />
      <path d="M-3 0.9 Q0 2.5 3.6 0.9 Q0 2.9 -3 0.9 Z" fill="#fbd9b2" />
      <path d="M-1 -2.5 Q0.4 -4.1 2 -2.4 Z" fill="#e0703a" />
      <circle cx="2.8" cy="-0.6" r="0.6" fill="#3b2a22" />
    </g>
  )
}

/** あみの 場所と かっこう。もつ → とぶ → 水に ひろがる → ひきあげ */
function netAt(t: number, hand: readonly [number, number]) {
  const fly = span(t, THROW + 0.05, LAND, easeOut)
  const x = hand[0] + (NET_X - hand[0]) * fly
  const arc = Math.sin(fly * Math.PI) * 22
  const haul = span(t, TUG + 0.2, HAUL_DONE, easeOut)
  const shake = t > TUG ? wave(t, 0.22) * 0.9 * during(t, TUG, HAUL_DONE + 0.2, 0.1) : 0
  const bob = wave(t, 1.7) * 0.5 * span(t, LAND, LAND + 0.4)
  const y = hand[1] + (NET_Y - hand[1]) * fly - arc - haul * 5 + bob
  return { x: fly < 1 ? x : NET_X + shake, y, scale: 0.28 + 0.72 * fly, rotate: (1 - fly) * -50, fly }
}

/** ロープ。手 から あみ の ひだりの へり まで。ゆるんで いる ときは たるみ、ひく ときは ぴんと はる */
function Rope({ t, hand, net }: { readonly t: number; readonly hand: readonly [number, number]; readonly net: { readonly x: number; readonly y: number; readonly scale: number } }) {
  const show = span(t, THROW + 0.05, THROW + 0.2) * (1 - span(t, HAUL_DONE + 0.9, HAUL_DONE + 1.3))
  if (show <= 0) return null
  const ex = net.x - (NET_W / 2) * net.scale
  const taut = span(t, TUG, TUG + 0.3)
  const sag = (1 - taut) * 4 + 0.4
  const mx = (hand[0] + ex) / 2
  const my = (hand[1] + net.y) / 2 + sag
  return <path d={`M${hand[0]} ${hand[1]} Q${mx} ${my} ${ex} ${net.y}`} fill="none" stroke="#a97d4a" strokeWidth="0.9" strokeLinecap="round" opacity={show} />
}

/** 手に もっている まるめた あみ(なげる まで) */
function Bundle({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  if (t >= THROW + 0.05) return null
  return (
    <g transform={`translate(${hand[0]} ${hand[1] + 1.6})`}>
      <ellipse cx="0" cy="0" rx="4.2" ry="3.2" fill="#e9dcb4" />
      <path d="M-3 -1 Q0 1.6 3 -1 M-2.6 1.2 Q0 3 2.6 1.2" fill="none" stroke="#bda978" strokeWidth="0.7" strokeLinecap="round" />
      <circle cx="-1.2" cy="-2.6" r="1.2" fill="#ef5b4f" />
    </g>
  )
}

/** あみが 水に おちた しゅんかん の わ(なみ の 輪) */
function Splash({ t }: { readonly t: number }) {
  const p = span(t, LAND, LAND + 0.9, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill="none" stroke="#ffffff" strokeWidth="1" opacity={1 - p}>
      <ellipse cx={NET_X} cy={NET_Y + 2} rx={NET_W / 2 + 2 + p * 9} ry={NET_H / 2 + p * 4} />
      <ellipse cx={NET_X} cy={NET_Y + 2} rx={NET_W / 2 - 3 + p * 5} ry={NET_H / 2 - 3 + p * 2.5} opacity="0.6" />
    </g>
  )
}

/** あみの 中の 魚(ひきが きてから はねる)と、とびだす 魚、すなはまの 魚 */
function Catch({ t, netY }: { readonly t: number; readonly netY: number }) {
  const inside: readonly (readonly [number, number])[] = [
    [-9, -5],
    [8, -6],
    [-8, 5],
    [9, 5],
  ]
  return (
    <>
      {FISH_X.map((tx, i) => {
        const start = LEAP + i * 0.22
        const p = span(t, start, start + LEAP_LEN)
        const [ix, iy] = inside[i]
        const appear = span(t, TUG - 0.1, TUG + 0.3)
        if (p <= 0) {
          if (appear <= 0) return null
          const jump = Math.abs(wave(t + i * 0.4, 0.35)) * 2.2 * appear
          return <Fish key={i} x={NET_X + ix} y={netY + iy - jump} rot={-20 + i * 12} size={0.9 * appear} flop={wave(t + i, 0.3) * 18} />
        }
        const x0 = NET_X + ix
        const y0 = netY + iy
        const x = x0 + (tx - x0) * p
        const lift = 16 + i * 2
        const y = y0 + (FISH_Y - y0) * p - Math.sin(p * Math.PI) * lift
        const slope = FISH_Y - y0 - lift * Math.PI * Math.cos(p * Math.PI)
        const air = (Math.atan2(slope, tx - x0) * 180) / Math.PI
        const land = span(t, start + LEAP_LEN - 0.12, start + LEAP_LEN)
        const flop = p >= 1 ? wave(t + i, 0.5) * 7 * during(t, start + LEAP_LEN, INK - 0.3, 0.2) : 0
        return <Fish key={i} x={x} y={y} rot={air * (1 - land)} flop={flop} />
      })}
    </>
  )
}

/** うみ の うえ を とぶ かもめ(にぎやかし) */
function Gull({ t }: SceneProps) {
  const p = span(t, 0.4, 7)
  const x = 112 - p * 130
  return <Bird x={x} y={12 + Math.sin(p * 9) * 2.5} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const sea = span(t, 0, 0.7, easeOut)
  const person = fisherAt(t)
  const rig = personRig(person)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const net = netAt(t, hand)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={sea}>
          <rect x="-2" y="-2" width="113" height={HORIZON + 3} fill="#cfeefc" />
          <Sun t={t} x={96} y={11} r={5.2} />
          <Clouds t={t} at={[[40, 9, 0.8]]} speed={1} />
          <Seashore t={t} horizon={HORIZON} shore={SHORE} />
        </Layer>
        <Gull t={t} />
        <Splash t={t} />
        {t >= THROW + 0.05 && (
          <>
            <Catch t={t} netY={net.y} />
            <Net cx={net.x} cy={net.y} scale={net.scale} rotate={net.rotate} wet={span(t, LAND, LAND + 0.5)} />
          </>
        )}
        <Rope t={t} hand={hand} net={net} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={LOOKS.man} build="adult" height={HEIGHT} />
          <Bundle t={t} hand={hand} />
          {fisherSigns(t, head)}
        </Layer>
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
    { at: 0, label: '海が ひろがる', sound: 'pop' },
    { at: WALK, label: 'りょうしさんが あるいてくる' },
    { at: THROW, label: 'あみを ぽーんと なげる', sound: 'pop' },
    { at: TUG, label: 'ぐいっと ひきが くる!' },
    { at: LEAP, label: '魚が いっぱい とびだす', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '漁 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
