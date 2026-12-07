/*
 * 不(ふ): 手の上の 小鳥が 空へ とんでいって、いつまでも おりて こない。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 空の たかい ところに ながく ひろがる 雲の おび(鳥は この上へ とんでいく)
 *   2画目(ノ)  … 小鳥が 子どもの 手から 雲の ほうへ のぼっていった ひこうの あと(点々)
 *   3画目(丨)  … 空へ のびる 大きな 木の みき
 *   4画目(丶)  … みきから 右へ たれた えだ
 *
 * ながれ
 *   木が そだち、雲が ひろがる → 子どもが 手の上の 小鳥を うれしそうに みる
 *   → 手を ひらいて 空へ のがす → 小鳥は 雲の上まで とんでいく
 *   → 空で なかまの 鳥に あって、2わで とおくへ きえる
 *   → 子どもは 見上げて まつけど、いつまでも おりて こない(「?」)
 *   → ほね が ひかって、絵が うすくなり、字「不」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sigh } from '../sceneFigures'

const CHAR = '不'

/** くぎり の時間(秒) */
const LOOK = 0.5
const RAISE = 1.9
const TAKE = 2.3
const ARRIVE = 4.1
const MEET = 5.1
const GONE = 6.5
const INK = 8.2
const DONE = 11
const DURATION = 11.6

const GROUND = 96
/** 子ども(こし)の x と せいたけ。小鳥を のせた 手が 見える ように 画面の 左がわ */
const KID_X = 14
const KID_HEIGHT = 44

/** 手の いち: はじめ(かた より 下)→ 空へ さし上げた とき */
const HAND_LOW: readonly [number, number] = [22, 71]
const HAND_UP: readonly [number, number] = [27, 59]
/** 小鳥が 手の上に 立つ ぶんの たかさ */
const PERCH = 3
/** ひこうの 道: 手の上 → 雲の ところ(2画目の むき)→ なかまと あう 空 */
const FLY_FROM: readonly [number, number] = [HAND_UP[0], HAND_UP[1] - PERCH]
const FLY_BEND: readonly [number, number] = [46, 50]
const FLY_TO: readonly [number, number] = [60, 25]
const MEET_AT: readonly [number, number] = [76, 12]

const FRIEND = '#6fb1e8'
const FRIEND_DARK = '#4a8cc4'

type Point = readonly [number, number]

/** 2次の ベジェ曲線 上の 点(p = 0〜1) */
function curve(p: number, a: Point, c: Point, b: Point): Point {
  const q = 1 - p
  return [q * q * a[0] + 2 * q * p * c[0] + p * p * b[0], q * q * a[1] + 2 * q * p * c[1] + p * p * b[1]]
}

function lerpPoint(p: number, a: Point, b: Point): Point {
  return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]
}

/** 手の いち。小鳥が 立っている 手を、とばす ときに すっと 上げる */
function handAt(t: number): Point {
  return lerpPoint(span(t, RAISE, TAKE, easeOut), HAND_LOW, HAND_UP)
}

/** 空の たかい ところに ながく のびる 雲の おび(1画目) */
function CloudBand({ t }: SceneProps) {
  const show = span(t, 0.1, 0.8, easeOut)
  if (show <= 0) return null
  const puff = [22, 35, 49, 63, 77, 90] as const
  return (
    <g opacity={show}>
      <g transform="translate(0 1.6)" opacity="0.8">
        <Bone char={CHAR} n={1} color="#cfe0f2" width={6} />
      </g>
      <Bone char={CHAR} n={1} color={PALETTE.cloud} width={5.4} />
      {puff.map((x, i) => (
        <g key={x} fill={PALETTE.cloud} stroke="#cfe0f2" strokeWidth="0.5">
          <ellipse cx={x} cy={22.4 - i * 0.55 + (i % 2) * 1.6} rx={7.2} ry={3.8} />
        </g>
      ))}
    </g>
  )
}

/** 空へ のびる 木(3・4画目)。上に 小さな しげみ、えだの 先にも しげみ */
function SkyTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.6, backOut)
  const bough = span(t, 0.35, 0.8, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <>
      <ellipse cx="54" cy="97.6" rx={14 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54, 96]}>
        <path d="M47 97 Q52 92 51.4 84 L56.6 84 Q56 92 61.5 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={5.6} />
        <path d="M52.6 56 q1.4 4 0 9 M55.4 70 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      {/* みき から 右へ のびて、たれる えだ */}
      <Layer scale={bough} origin={[54, 54]}>
        <path d="M54 58 Q62 47 72.5 49.1" fill="none" stroke={PALETTE.bark} strokeWidth="3.6" strokeLinecap="round" />
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.6} />
      </Layer>
      <Layer scale={leaves} origin={[54, 40]} rotate={sway * 0.6}>
        <circle cx="54" cy="35" r="8.2" fill={PALETTE.leafDark} />
        <circle cx="47.5" cy="40" r="5.6" fill={PALETTE.leafDark} />
        <circle cx="61" cy="40.5" r="5.4" fill={PALETTE.leafDark} />
        <circle cx="52.5" cy="33" r="5.6" fill={PALETTE.leaf} />
        <circle cx="58.5" cy="37.5" r="3.8" fill={PALETTE.leaf} />
        <circle cx="94.5" cy="68" r="5.6" fill={PALETTE.leafDark} />
        <circle cx="92.5" cy="65.5" r="3.8" fill={PALETTE.leaf} />
      </Layer>
    </>
  )
}

/** 小鳥が とんだ あとに のこる 点々(2画目の むき) */
function FlightDots({ t }: SceneProps) {
  const p = span(t, TAKE, ARRIVE, easeInOut)
  if (p <= 0) return null
  const dots = Array.from({ length: 9 }, (_, i) => (i + 1) / 10)
  const fade = 1 - span(t, GONE, GONE + 0.8)
  return (
    <g fill="#ffffff" opacity={0.85 * fade}>
      {dots.map((u) => {
        const [x, y] = curve(u, FLY_FROM, FLY_BEND, FLY_TO)
        return u < p - 0.04 ? <circle key={u} cx={x} cy={y} r={0.9 + u * 0.4} /> : null
      })}
    </g>
  )
}

/** 小鳥の いち・むき・大きさ */
function birdState(t: number): { readonly pos: Point; readonly tilt: number; readonly size: number; readonly flying: boolean } | null {
  if (t < TAKE) {
    // 手の上で ぴょんと はねる
    const hop = t > LOOK + 0.6 ? Math.max(0, Math.sin((t - LOOK) * 7)) * 1.4 * (1 - span(t, RAISE - 0.3, RAISE)) : 0
    const hand = handAt(t)
    return { pos: [hand[0], hand[1] - PERCH - hop], tilt: 0, size: 1.1, flying: false }
  }
  if (t < ARRIVE) {
    const p = span(t, TAKE, ARRIVE, easeInOut)
    return { pos: curve(p, FLY_FROM, FLY_BEND, FLY_TO), tilt: -34, size: 1.1, flying: true }
  }
  if (t < MEET) {
    const p = span(t, ARRIVE, MEET, easeOut)
    const [x, y] = lerpPoint(p, FLY_TO, MEET_AT)
    return { pos: [x, y - Math.sin(p * Math.PI) * 4], tilt: -12, size: 1.05, flying: true }
  }
  const p = span(t, MEET + 0.5, GONE, easeInOut)
  if (p >= 1) return null
  const [x, y] = lerpPoint(p, MEET_AT, [124, 1])
  return { pos: [x, y + wave(t, 0.9) * 0.8], tilt: -14, size: 1.05 - p * 0.35, flying: true }
}

/** 空で であう なかまの 鳥 */
function Friend({ t }: SceneProps) {
  const arrive = span(t, ARRIVE + 0.3, MEET, easeOut)
  if (arrive <= 0) return null
  const leave = span(t, MEET + 0.5, GONE, easeInOut)
  if (leave >= 1) return null
  const meetAt: Point = [MEET_AT[0] + 9, MEET_AT[1] + 0.5]
  const [x, y] =
    leave > 0 ? lerpPoint(leave, meetAt, [133, 0]) : lerpPoint(arrive, [122, 6], meetAt)
  const turned = t >= MEET + 0.3
  return (
    <Layer rotate={turned ? -14 : 10} origin={[x, y]}>
      <Bird x={x} y={y + wave(t, 0.9) * 0.6} t={t} flying facing={turned ? 'right' : 'left'} size={1.0 - leave * 0.3} color={FRIEND} dark={FRIEND_DARK} />
    </Layer>
  )
}

/** 小鳥の さえずり(はじめ、手の上で) */
function Chirp({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, LOOK + 0.6, RAISE - 0.1, 0.2)
  if (show <= 0) return null
  const nx = x + 5 + wave(t, 0.8) * 0.8
  const ny = y - 6 - ((t * 4) % 3)
  return (
    <g opacity={show} fill="#f07f9e">
      <path d={`M${nx} ${ny} v-4 l2.4 -0.7 v3.8`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
      <ellipse cx={nx - 0.8} cy={ny} rx="1" ry="0.75" />
      <ellipse cx={nx + 1.6} cy={ny - 0.7} rx="1" ry="0.75" />
    </g>
  )
}

/** 子ども。小鳥を 手に のせて うれしそう → 空へ とばして 見上げる → まって こまった かお */
function Kid({ t, hand }: { readonly t: number; readonly hand: Point }) {
  const face =
    t < RAISE ? 'smile' : t < MEET - 0.2 ? 'joy' : t < MEET + 0.9 ? 'surprised' : t < GONE ? 'normal' : t < GONE + 1.2 ? 'worried' : 'sad'
  // 手の 小鳥を 見る(うつむく)→ 空を 見上げる → ずっと 見上げて まつ
  const lookUp = span(t, RAISE, TAKE + 0.2, easeOut)
  const head = mix(t, LOOK, LOOK + 0.4, 0, 9, easeOut) * (1 - lookUp) - 12 * lookUp + span(t, GONE + 1.6, GONE + 2.2) * 8
  const rest = span(t, GONE - 0.5, GONE + 0.5, easeInOut)
  const armUp = { to: hand } as const
  const hang = { swing: 4, bend: 8 }
  const nearArm = mixLimb(armUp, hang, rest)
  const farArm = { swing: 8 + lookUp * 6, bend: 12 }
  return (
    <Person
      x={KID_X}
      y={GROUND}
      build="child"
      height={KID_HEIGHT}
      facing="right"
      look={LOOKS.boy}
      face={face}
      pose={{ leftArm: nearArm, rightArm: farArm, head, torso: -2 * lookUp }}
    />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const hand = handAt(t)
  const head = personRig({ x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'right' }).world.head
  const bird = birdState(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[8, 11]} clouds={[[100, 58, 0.75]]} />
        <CloudBand t={t} />
        <SkyTree t={t} />
        <Layer opacity={span(t, 0.2, 0.6)}>
          <Kid t={t} hand={hand} />
        </Layer>
        <FlightDots t={t} />
        {bird && (
          <Layer opacity={span(t, 0.2, 0.6)} rotate={bird.tilt} origin={bird.pos}>
            <Bird x={bird.pos[0]} y={bird.pos[1]} t={t} flying={bird.flying} facing="right" size={bird.size} />
          </Layer>
        )}
        <Friend t={t} />
        <Chirp t={t} x={hand[0]} y={hand[1]} />
        <Sigh x={head[0] + 9} y={head[1] + 6} dir={1} p={span(t, GONE + 0.2, GONE + 1.2, easeOut)} show={during(t, GONE + 0.2, GONE + 1.2, 0.2)} />
        <Question x={head[0] + 11} y={head[1] - 9} show={during(t, GONE + 0.9, INK + 0.1, 0.3)} t={t} />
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
    { at: 0, label: '木が そだち、空に 雲が ひろがる', sound: 'pop' },
    { at: LOOK, label: '子どもが 手の上の 小鳥を みる' },
    { at: TAKE, label: '手を あげて 小鳥を 空へ はなす', sound: 'pop' },
    { at: ARRIVE, label: '小鳥は 雲の ほうへ とんでいく' },
    { at: MEET, label: '空で なかまの 鳥に あって、とおくへ' },
    { at: GONE + 0.8, label: 'いつまでも おりて こない…?' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '不 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
