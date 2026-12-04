/*
 * 投(なげる): 男の子が、てに もった ぼうを、えいっと とおくの はた まで なげる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … なげおわった ままの うで(かた の たかさ で まえへ のびる)
 *   2画目(亅)    … 男の子の どう と あし(たてに すっくと 立つ)
 *   3画目(はね)  … 男の子の あしもと から のびる ふんばった あし の かげ(すこし ななめ)
 *   4〜7画目     … 手を はなれて とんでいく ぼう の ゆくえ(殳 = ぼう)
 *                    ※ 字の 右がわ は、ぼう が とんで いった ほう の はば
 *
 * ながれ
 *   はれた はらっぱ。とおくに はた が 立つ
 *   → 男の子が ぼう を もって あるいてくる → はた を 見て「とどくかな」と ふあん
 *   → うで を うしろへ ひいて、ぐっと 力を ためる(うしろへ のけぞる)
 *   → えいっ! と うで を ふって ぼう を なげる → ぼう が おおきく とんで、はた の そばに ささる
 *   → 男の子は 大よろこび。 うでを のばした まま の かたち から、ほね が ひかって 字「投」になる
 *
 * 人は Person。あるきは walk。ぼうは てに もつ あいだ は tools、手を はなれたら ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '投'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.9
const ARRIVE_TO = 2.3
/** はた を 見て ふあんに なる */
const LOOK = 2.4
/** うで を うしろへ ひく(ためる) */
const WINDUP = 3.1
const WINDUP_FULL = 4.0
/** うで を ふる → ぼう が 手を はなれる */
const RELEASE = 4.3
/** ぼう が ささる */
const LAND = 5.7
const INK = 6.8
const DONE = 10.2
const DURATION = 11

const GROUND = 93
/** 男の子(こし)の x と 背の高さ。どう と あし が 2画目に のる */
const KID_X = 31
const KID_HEIGHT = 74

/** ぼう の 長さ */
const STICK_LEN = 22
const STICK_COLOR = PALETTE.bark
const STICK_DARK = PALETTE.barkDark

/** はた の ばしょ(むこう の はし) */
const FLAG_X = 92
const FLAG_TOP = 62

type Pt = readonly [number, number]

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T, ((p: number) => number)?])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b, ease] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, ease ?? easeInOut))
  }
  return keys[keys.length - 1][1]
}

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const rad = (deg: number): number => (deg * Math.PI) / 180

/* ───── 男の子 ───── */

/** うで(ぼう を もつ 左手 = てまえ の うで) */
const HOLD: Limb = { swing: 18, bend: 40 }
const AIM: Limb = { swing: 30, bend: 70 }
const BACK: Limb = { swing: -78, bend: 14 }
/** なげおわり: かた の たかさ で まえへ のびる(手先が 1画目の 線に のる) */
const FOLLOW: Limb = { swing: 90, bend: 3 }

const leftArmAt = (t: number): Limb =>
  keyed<Limb>(
    t,
    [
      [LOOK, HOLD],
      [LOOK + 0.4, AIM],
      [WINDUP, AIM],
      [WINDUP_FULL, BACK],
      [RELEASE, FOLLOW, easeOut],
    ],
    mixLimb,
  )

/** ぼう を もつ 手に たいして の ぼう の かくど(0 = 右、-90 = 上) */
const stickAngleAt = (t: number): number =>
  keyed<number>(
    t,
    [
      [LOOK, -80],
      [WINDUP, -75],
      [WINDUP_FULL, -105],
      [RELEASE, -38, easeOut],
    ],
    lerp,
  )

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X - 46, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const arrived = t >= ARRIVE_TO
  const worry = t >= LOOK && t < WINDUP
  const strain = t >= WINDUP && t < LAND - 0.5
  // ふみこみ: ためる ときは あし を ひらき、なげる とき ぐっと まえへ ふみこむ
  const stride = mix(t, WINDUP_FULL, RELEASE, 0, 1, easeOut)
  const jump = Math.sin(span(t, LAND, LAND + 0.5) * Math.PI)
  // うしろへ のけぞって ため、なげる とき まえへ ぐっと かたむく
  const torso = keyed<number>(t, [[WINDUP, 0], [WINDUP_FULL, -14], [RELEASE, 12, easeOut], [RELEASE + 0.5, 4]], lerp)
  const head = keyed<number>(t, [[LOOK, 2], [WINDUP_FULL, -6], [RELEASE, 4]], lerp)
  const pose: PersonProps['pose'] = arrived
    ? {
        leftArm: leftArmAt(t),
        rightArm: keyed<Limb>(t, [[WINDUP, { swing: 8, bend: 10 }], [WINDUP_FULL, { swing: 70, bend: 6 }], [RELEASE, { swing: -25, bend: 25 }, easeOut]], mixLimb),
        leftLeg: { swing: 26 * stride, bend: 6 * stride },
        rightLeg: { swing: -12 * stride, bend: 0 },
        torso,
        head,
      }
    : { ...walking.pose, leftArm: HOLD, torso: 3, head: 3 }
  const holding = t < RELEASE
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face: t >= LAND ? 'joy' : strain ? 'strain' : worry ? 'worried' : 'smile',
    lift: jump * 3,
    lean: 0,
    pose,
    tools: holding ? { left: { kind: 'stick', angle: stickAngleAt(arrived ? t : 0), length: STICK_LEN } } : undefined,
  }
}

/* ───── ぼう と はた ───── */

/** ぼう が とぶ 道すじ(ちゅうしん の ところ)。手を はなれて、たかく のぼり、はた の そばへ おちる */
function stickFlight(from: Pt): { readonly start: Pt; readonly ctrl: Pt; readonly end: Pt } {
  const start: Pt = [from[0] + Math.cos(rad(-38)) * (STICK_LEN / 2), from[1] + Math.sin(rad(-38)) * (STICK_LEN / 2)]
  return { start, ctrl: [78, -14], end: [FLAG_X - 12, 82] }
}

function bezier(a: Pt, c: Pt, b: Pt, k: number): Pt {
  const u = 1 - k
  return [u * u * a[0] + 2 * u * k * c[0] + k * k * b[0], u * u * a[1] + 2 * u * k * c[1] + k * k * b[1]]
}

function bezierAngle(a: Pt, c: Pt, b: Pt, k: number): number {
  const dx = 2 * (1 - k) * (c[0] - a[0]) + 2 * k * (b[0] - c[0])
  const dy = 2 * (1 - k) * (c[1] - a[1]) + 2 * k * (b[1] - c[1])
  return (Math.atan2(dy, dx) * 180) / Math.PI
}

/** ぼう 1本。(cx, cy) が まんなか、angle は 先 の むき(0 = 右、90 = 下) */
function StickShape({ cx, cy, angle }: { readonly cx: number; readonly cy: number; readonly angle: number }) {
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${angle})`}>
      <line x1={-STICK_LEN / 2} y1="0" x2={STICK_LEN / 2} y2="0" stroke={STICK_COLOR} strokeWidth="2.6" strokeLinecap="round" />
      <line x1={-STICK_LEN / 2 + 1} y1="0.7" x2={STICK_LEN / 2 - 1} y2="0.7" stroke={STICK_DARK} strokeWidth="0.7" strokeLinecap="round" opacity="0.6" />
    </g>
  )
}

/** 手を はなれた ぼう: とんで、はた の そばの 地面に ささる */
function FlyingStick({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  if (t < RELEASE) return null
  const { start, ctrl, end } = stickFlight(hand)
  const p = span(t, RELEASE, LAND)
  const [x, y] = bezier(start, ctrl, end, p)
  const spin = bezierAngle(start, ctrl, end, p)
  const landed = p >= 1
  // ささった あと、ぷるぷると ゆれて とまる
  const wobble = landed ? Math.sin((t - LAND) * 26) * 5 * Math.max(0, 1 - (t - LAND) * 2.2) : 0
  return <StickShape cx={x} cy={y} angle={spin + wobble} />
}

/** なげた しゅんかん の 風きり線(手の まえに 3本) */
function Swish({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  const show = during(t, RELEASE - 0.12, RELEASE + 0.3, 0.1)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#ffffff" strokeWidth="1" strokeLinecap="round" fill="none">
      {[-7, 0, 7].map((dy) => (
        <path key={dy} d={`M${hand[0] - 14} ${hand[1] + dy + 6} q8 ${dy * 0.5} 14 ${dy * 0.3}`} />
      ))}
    </g>
  )
}

/** とおくの はた。さいごに ぼうが ささる ばしょ の めじるし */
function Flag({ t }: SceneProps) {
  const pop = span(t, 0.3, 0.8, backOut)
  const flutter = wave(t, 0.9) * 1.6
  return (
    <Layer scale={pop} origin={[FLAG_X, GROUND]}>
      <ellipse cx={FLAG_X} cy={GROUND + 1.2} rx="4.4" ry="1.3" fill="#000000" opacity="0.1" />
      <rect x={FLAG_X - 0.8} y={FLAG_TOP} width="1.6" height={GROUND - FLAG_TOP} rx="0.8" fill="#8c5b3c" />
      <path d={`M${FLAG_X + 0.8} ${FLAG_TOP + 0.6} Q${FLAG_X + 6} ${FLAG_TOP + 1.4 + flutter} ${FLAG_X + 11} ${FLAG_TOP + 3.4 + flutter} Q${FLAG_X + 6} ${FLAG_TOP + 6.6} ${FLAG_X + 0.8} ${FLAG_TOP + 8} Z`} fill="#e5463b" />
      <circle cx={FLAG_X} cy={FLAG_TOP - 0.6} r="1.5" fill="#ffd24a" />
    </Layer>
  )
}

/** はた の 目じるし の ほし(男の子が 見た あと、ぴかっと ひかる) */
function FlagGlint({ t }: SceneProps) {
  const show = during(t, LOOK, WINDUP, 0.2)
  if (show <= 0) return null
  const r = 2.4 + wave(t, 0.5) * 0.5
  return (
    <g opacity={show} transform={`translate(${FLAG_X + 6} ${FLAG_TOP - 8})`} fill="#ffe27a">
      <path d={`M0 ${-r * 1.8} L${r * 0.5} ${-r * 0.5} L${r * 1.8} 0 L${r * 0.5} ${r * 0.5} L0 ${r * 1.8} L${-r * 0.5} ${r * 0.5} L${-r * 1.8} 0 L${-r * 0.5} ${-r * 0.5} Z`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  // ぼうを もつ 手の ばしょ(はなれる しゅんかん の 手 を ぼうの はじまり に する)
  const releaseHand = personRig(kidAt(RELEASE)).world.arms.left.end
  const landing = stickFlight(releaseHand).end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 14]} clouds={[[20, 18, 0.8], [66, 10, 0.6]]} />
        <Flag t={t} />
        <FlagGlint t={t} />
        <Bird x={mix(t, 0, DURATION, 118, -10)} y={6 + Math.sin(t * 1.4) * 1.5} t={t} flying />
        <Layer opacity={span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.15)}>
          <Person {...kid} />
        </Layer>
        <Question x={head[0] + 7} y={head[1] - 11} show={during(t, LOOK + 0.1, WINDUP, 0.2)} t={t} />
        <Swish t={t} hand={releaseHand} />
        <FlyingStick t={t} hand={releaseHand} />
        <Dust x={landing[0] + 3} y={GROUND - 2} p={span(t, LAND, LAND + 0.6)} />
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
    { at: 0, label: 'はらっぱに はた が 立つ', sound: 'pop' },
    { at: ARRIVE_FROM, label: '男の子が ぼうを もって やってくる' },
    { at: LOOK, label: 'とおくの はた を 見て「とどくかな」' },
    { at: WINDUP, label: 'うで を うしろへ ひいて、力を ためる' },
    { at: RELEASE, label: 'えいっ! ぼうを なげる', sound: 'pop' },
    { at: LAND, label: 'はた の そばに ささる! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '投 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
