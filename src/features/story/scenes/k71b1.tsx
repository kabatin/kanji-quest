/*
 * 熱(あつい): 土の かまどの なかで、おいもが 火で やけて あつあつ ほかほか。
 *
 * ほね(画と絵の対応)
 *   1〜11画目 … 土を もりあげた かまど(おいもを うめた 土の やま)
 *   12〜15画目(灬)… かまどの 下で もえる 4つの ほのお
 *   (子は かまどの てまえで おいもを うめて、ほかほかを まつ 主役)
 *
 * ながれ
 *   かまどが でき、下で 火が もえる → おなかを すかせた子が おいもを もって あるいてくる
 *   → 土の あなに おいもを いれて、土で ふたを する → 火が あつい! 子は あせを かいて まつ
 *   → ふたを とると ほかほかの やきいも、子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「熱」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flame, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Rock, Sweat, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '熱'

/** くぎり の時間(秒) */
const FIRE = 0.7
const WALK = 1.3
const ARRIVE = 3.0
/** 手を のばして、あなに おいもを いれる */
const REACH = 3.2
const PUT = 3.9
/** 土で ふたを する */
const COVER = 4.4
/** 火が あつい!(あせ・ゆげ) */
const HEAT = 5.0
/** ふたを とって、やきいも が 出てくる */
const OPEN = 6.5
const INK = 7.9
const DONE = 10.9
const DURATION = 11.7

const GROUND = 96
/** 子の こし の x。かまどの まえ、ほのお と ほのお の あいだ */
const KID_X = 28
const KID_HEIGHT = 44
/** 土の かまど の あな(おいもを いれる ところ) */
const HOLE: readonly [number, number] = [44, 59]
/** 4つの ほのお(灬の 4つの 点 の 下) */
const FLAMES = [15.5, 42.5, 66, 89] as const
const FLAME_BASE = 97.5

const RAW = '#a86a96'
const BAKED = '#f2b445'
const BAKED_DARK = '#d98d2b'

/** 土の かまど と、下の ひ の すきま */
function Oven({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const heat = span(t, HEAT - 0.3, HEAT + 1.2) * (1 - span(t, OPEN + 0.5, OPEN + 1.5) * 0.4)
  const lid = lidSize(t)
  return (
    <>
      {/* ひの すきま の おく の かべ */}
      <Layer scaleY={rise} origin={[54, 97]}>
        <rect x="6" y="79" width="98" height="19" rx="2" fill={PALETTE.soilDark} />
        <rect x="9" y="80" width="92" height="17" rx="2" fill="#4a3427" />
      </Layer>
      <ellipse cx="54" cy="98.4" rx={52 * rise} ry="2.6" fill="#000000" opacity="0.1" />
      {/* つちの やま */}
      <Layer scale={rise} origin={[54, 80]}>
        <path d="M5 82 C3 50 22 26 54 24 C86 26 105 50 103 82 Z" fill={PALETTE.soil} />
        <path d="M5 82 C4 62 10 46 21 36 C14 50 13 66 14 82 Z" fill={PALETTE.soilDark} opacity="0.35" />
        <path d="M28 33 C38 26 50 24 62 25 C52 28 40 31 32 38 Z" fill="#c4915f" />
        <g fill={PALETTE.soilDark} opacity="0.55">
          <circle cx="68" cy="50" r="1.4" />
          <circle cx="85" cy="40" r="1.1" />
          <circle cx="76" cy="70" r="1.5" />
          <circle cx="25" cy="64" r="1.2" />
          <circle cx="58" cy="38" r="1.1" />
        </g>
        {/* ひで あつくなった 土の いろ */}
        <path d="M5 82 C3 50 22 26 54 24 C86 26 105 50 103 82 Z" fill="url(#k71b1-heat)" opacity={heat} />
        {/* おいもを いれる あな */}
        <ellipse cx={HOLE[0]} cy={HOLE[1]} rx="6.6" ry="5.6" fill={PALETTE.soilDark} />
        <ellipse cx={HOLE[0]} cy={HOLE[1] + 1.4} rx="5.4" ry="4" fill="#4a3427" />
      </Layer>
      <defs>
        <linearGradient id="k71b1-heat" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff8a3d" stopOpacity="0.85" />
          <stop offset="0.7" stopColor="#ff8a3d" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* 土の ふた(あなの 上) */}
      {lid > 0 && (
        <g transform={`translate(${HOLE[0]} ${HOLE[1] - lidLift(t)}) rotate(${lidLift(t) * 3}) scale(${lid})`}>
          <ellipse cx="0" cy="0" rx="7.4" ry="6.2" fill={PALETTE.soil} />
          <ellipse cx="-1" cy="-1.4" rx="5" ry="3.4" fill="#c4915f" />
          <circle cx="3" cy="2" r="1" fill={PALETTE.soilDark} opacity="0.6" />
        </g>
      )}
    </>
  )
}

/** ふた の おおきさ。COVER で かぶさり、OPEN で はずれる */
function lidSize(t: number): number {
  const on = span(t, COVER, COVER + 0.5, backOut)
  const off = span(t, OPEN + 0.35, OPEN + 0.9)
  return Math.max(0, on) * (1 - off)
}

/** ふた が はずれる とき、上へ とびあがる */
function lidLift(t: number): number {
  return easeOut(span(t, OPEN, OPEN + 0.5)) * 8
}

/** 土の 下の ほのお。だんだん つよく もえる */
function Fires({ t }: SceneProps) {
  return (
    <>
      {FLAMES.map((x, i) => {
        const lit = span(t, FIRE + i * 0.12, FIRE + 0.6 + i * 0.12, backOut)
        const power = 1 + span(t, HEAT - 0.4, HEAT + 0.8) * 0.2
        return <Flame key={x} t={t + i * 0.13} x={x} y={FLAME_BASE} size={Math.max(0, lit) * power} />
      })}
      {[28, 54, 78].map((x, i) => (
        <Rock key={x} x={x} y={98.2} size={3.2 + (i % 2) * 0.6} grow={span(t, FIRE - 0.2, FIRE + 0.4)} />
      ))}
    </>
  )
}

/** あつい ゆげ。かまど の 上から ゆらゆら のぼる */
function Steam({ t }: SceneProps) {
  const show = span(t, HEAT, HEAT + 0.8) * (0.6 + 0.4 * span(t, OPEN, OPEN + 0.6))
  if (show <= 0) return null
  return (
    <g fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity={show * 0.85}>
      {[44, 58, 72, 86].map((x, i) => {
        const p = (((t * 0.55 + i * 0.27) % 1) + 1) % 1
        const y = 26 - p * 14 + (i % 2) * 4
        const sway = Math.sin(p * 6 + i) * 2.2
        return <path key={x} d={`M${x + sway} ${y} q-2.6 -3 0 -6 q2.6 -3 0 -6`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

type KidState = Placement & { readonly face: Expression; readonly pose: PersonPose }

/** 子の 場所・かっこう・顔 */
function kidAt(t: number): KidState {
  const walking = walk(t, { from: KID_X - 46, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  // 右むき の てまえの うで は 左うで。おいもを むねの まえで もつ
  const carry = { swing: 38, bend: 88 }
  const reach = easeInOut(span(t, REACH, PUT)) * (1 - easeInOut(span(t, PUT + 0.2, COVER)))
  const handToHole = mixLimb(carry, { to: [HOLE[0] - 1, HOLE[1] + 1.5] }, reach)
  const afterPut = t >= PUT
  const hopJoy = Math.abs(wave(t - OPEN - 0.9, 0.5)) * 2.2 * during(t, OPEN + 0.9, INK - 0.3, 0.15)
  const cheer = span(t, OPEN + 0.5, OPEN + 1.0, backOut)
  const base = t < ARRIVE ? walking.pose : {}
  const face: Expression = t < REACH ? 'worried' : t < COVER + 0.6 ? 'normal' : t < OPEN ? 'strain' : t < OPEN + 0.5 ? 'surprised' : 'joy'
  const leftArm = afterPut && t >= COVER ? { swing: 12, bend: 10 } : handToHole
  const rightArm = cheer > 0 ? { swing: 110 * Math.min(1, cheer), bend: 20 } : base.rightArm
  const torso = t >= REACH && t < PUT ? 6 : 0
  const pose: PersonPose = { ...base, leftArm, rightArm, torso, head: t >= COVER && t < OPEN ? -6 : 0 }
  return { ...walking, y: GROUND, lift: hopJoy, face, pose }
}

/** おいも。手に もつ → あなに いれる → ふたを とると やけている */
function Potato({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const inHole = t >= PUT
  const baked = span(t, OPEN - 0.4, OPEN + 0.2)
  const open = span(t, OPEN + 0.35, OPEN + 0.9)
  const [cx, cy] = inHole ? [HOLE[0], HOLE[1] + 1] : hand
  if (inHole && lidSize(t) > 0.01) return null
  const pop = 1
  const rise = inHole ? easeOut(open) * 2.5 : 0
  const body = baked > 0.5 ? BAKED : RAW
  const dark = baked > 0.5 ? BAKED_DARK : '#80487a'
  return (
    <g transform={`translate(${cx} ${cy - rise}) rotate(-18) scale(${pop})`}>
      <ellipse cx="0" cy="0" rx="4.8" ry="3.1" fill={body} />
      <path d="M-4.2 0.6 Q0 3.6 4.2 0.6 Q0 3.1 -4.2 0.6 Z" fill={dark} />
      <ellipse cx="-1.4" cy="-1.2" rx="1.8" ry="0.8" fill="#ffffff" opacity="0.35" />
      {baked > 0.5 && <path d="M-1.5 -2.6 L1.5 -2.6 M-0.8 -1.6 L1 -1.6" stroke="#fff3b0" strokeWidth="0.7" strokeLinecap="round" />}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const showKid = span(t, WALK - 0.1, WALK + 0.15)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Oven t={t} />
        <Fires t={t} />
        <Steam t={t} />
        <Layer opacity={showKid}>
          <Person {...kid} look={LOOKS.girl} />
          {t < PUT + 0.05 && <Potato t={t} hand={hand} />}
          <Sweat t={t} x={head[0] - 4} y={head[1] - 6} show={during(t, HEAT + 0.2, OPEN, 0.3)} />
          <Hearts t={t} x={head[0] + 8} y={head[1] - 10} show={during(t, OPEN + 0.8, INK - 0.1, 0.25)} />
        </Layer>
        {t >= PUT + 0.05 && <Potato t={t} hand={hand} />}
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
    { at: 0, label: '土の かまどが できて、下で 火が もえる', sound: 'pop' },
    { at: WALK, label: 'おなかを すかせた子が おいもを もってくる' },
    { at: PUT, label: '土の あなに おいもを いれる', sound: 'pop' },
    { at: HEAT, label: '火で あつあつ! ゆげが のぼる' },
    { at: OPEN, label: 'ふたを とると、ほかほかの やきいも', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '熱 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
