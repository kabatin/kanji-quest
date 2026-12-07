/*
 * 民(みん): 町の人たちが みんなで あつまって、おまつりの じゅんび。
 *
 * ほね(画と絵の対応)
 *   1画目(つ)  … 2本の はしら の あいだに わたした、いちばん上の よこぼう(幕を かける ぼう)
 *   2画目(一)  … 幕の いちばん下の ふち
 *   3画目(亅)  … 左の はしら(ま下に のびた 太い ぼう)
 *   4画目(一)  … ちょうちんを つるす ひも
 *   5画目(ノ乀)… 幕を ぴんと はる ための 長い ロープ(さいごは ぐいっと くいに とめる)
 *
 * ながれ
 *   はしらが たつ → 子が 幕を まいた ものを かついで きて、あげようと するけど おもくて あがらない
 *   → 「おーい」と よぶ → 町の人が 1人ずつ あつまる(おとなの 2人は 幕の りょうはし を もつ)
 *   → みんなで 「せーの」と 幕を もちあげる → ロープを はり、ちょうちんが ともる
 *   → 子は 大よろこび → ほね が ひかって、絵が うすくなり、字「民」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, House, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, turnAround, walk, type Build, type Expression, type Look } from '../sceneFigures'

const CHAR = '民'

/** くぎり の時間(秒) */
const KID_WALK = 0.7
const TRY = 1.9
const CALL = 3.1
const COME = 3.4
const HOIST = 5.0
const LAMPS = 6.4
const INK = 7.7
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
/** 子の 場所 */
const KID_X = 49
/** 子は いちばん てまえ(主役が かくれない ように) */
const KID_Y = 99
/** 右の はしら(左の はしら は 3画目) */
const RIGHT_POLE_X = 101
/** 幕の ようす(字の 1・2画目 の あたり) */
const BANNER_LEFT = 24
const BANNER_RIGHT = 76
const BANNER_TOP = 17
const BANNER_HEIGHT = 17

const BARK = PALETTE.bark
const CLOTH = '#e2574c'
const CLOTH_DARK = '#c2433a'
const ROPE = '#d9b36c'

/** 幕の はこ。まいた ぼうぐ → ひろがって → もちあがる */
function bannerBox(t: number) {
  const unfurl = span(t, HOIST - 0.1, HOIST + 0.45, easeOut)
  const rise = span(t, HOIST + 0.2, HOIST + 1.7, easeInOut)
  const height = mix(unfurl, 0, 1, 6, BANNER_HEIGHT)
  const top = mix(rise, 0, 1, GROUND - 6, BANNER_TOP)
  const width = mix(unfurl, 0, 1, 12, BANNER_RIGHT - BANNER_LEFT)
  const cx = (BANNER_LEFT + BANNER_RIGHT) / 2
  return { top, height, bottom: top + height, left: cx - width / 2, right: cx + width / 2, unfurl, rise }
}

function Poles({ t }: SceneProps) {
  const grow = span(t, 0.05, 0.85, backOut)
  const bar = span(t, 0.5, 1.0, easeOut)
  return (
    <>
      <ellipse cx="24" cy="97.4" rx={6 * grow} ry="1.8" fill="#000000" opacity="0.1" />
      <ellipse cx={RIGHT_POLE_X} cy="97.4" rx={6 * grow} ry="1.8" fill="#000000" opacity="0.1" />
      {/* 3画目: まっすぐ な はしら(字の はらい は <Ink> が書く) */}
      <Layer scaleY={Math.min(1, grow)} origin={[24, GROUND]}>
        <path d="M24 15 L24 94" stroke={BARK} strokeWidth="4.6" strokeLinecap="round" fill="none" />
      </Layer>
      <Layer scaleY={Math.min(1, grow)} origin={[RIGHT_POLE_X, GROUND]}>
        <path d={`M${RIGHT_POLE_X} 15 L${RIGHT_POLE_X} 94`} stroke={BARK} strokeWidth="4.6" strokeLinecap="round" fill="none" />
      </Layer>
      {/* 幕を かける よこぼう(1画目) */}
      {bar > 0 && <path d={`M21 17 L${24 + (RIGHT_POLE_X - 24) * bar} ${17 - 1.6 * bar}`} stroke={PALETTE.barkDark} strokeWidth="2.6" strokeLinecap="round" fill="none" />}
    </>
  )
}

/** のぼる 幕。赤地に 白い すじ。もちあがる とき、ふちが ゆれる */
function Banner({ t }: SceneProps) {
  const b = bannerBox(t)
  if (t < 0.6) return null
  const sway = wave(t, 1.4) * 0.6 * b.rise
  const w = b.right - b.left
  const rolled = b.unfurl < 0.3
  return (
    <g>
      <rect x={b.left} y={b.top} width={w} height={b.height} rx={rolled ? 2.4 : 1} fill={CLOTH} />
      {!rolled &&
        [0.18, 0.5, 0.82].map((k) => (
          <rect key={k} x={b.left + w * k - 1.6} y={b.top + 1.2} width={3.2} height={Math.max(0, b.height - 2.4)} fill="#fff6e6" opacity={b.unfurl} />
        ))}
      {/* したの ふち: すこし ゆれる(2画目) */}
      <path d={`M${b.left} ${b.bottom - 1} Q${(b.left + b.right) / 2} ${b.bottom - 1 + sway * 2} ${b.right} ${b.bottom - 1}`} stroke={CLOTH_DARK} strokeWidth="1.6" fill="none" />
    </g>
  )
}

/** ちょうちんの ひも(4画目)と ちょうちん */
function Lanterns({ t }: SceneProps) {
  const cord = span(t, LAMPS - 0.3, LAMPS + 0.2, easeOut)
  if (cord <= 0) return null
  const y1 = 56.2
  const y2 = 47.8
  const at = (x: number) => y1 + ((x - 24) / (RIGHT_POLE_X - 24)) * (y2 - y1)
  const lamps = [41, 58, 79]
  return (
    <g>
      <path d={`M24 ${y1} L${24 + (RIGHT_POLE_X - 24) * cord} ${y1 + (y2 - y1) * cord}`} stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" fill="none" />
      {lamps.map((x, i) => {
        const pop = span(t, LAMPS + 0.2 + i * 0.22, LAMPS + 0.6 + i * 0.22, backOut)
        if (pop <= 0) return null
        const y = at(x) + 5
        const swing = wave(t - i * 0.3, 1.6) * 3 * pop
        return (
          <Layer key={x} scale={pop} origin={[x, at(x)]} rotate={swing}>
            <path d={`M${x} ${at(x)} L${x} ${y - 3.6}`} stroke={PALETTE.barkDark} strokeWidth="0.7" />
            <circle cx={x} cy={y} r="7" fill="#ffd24a" opacity={0.28 + 0.06 * wave(t, 0.9 + i * 0.1)} />
            <ellipse cx={x} cy={y} rx="4" ry="4.6" fill="#f0524a" />
            <ellipse cx={x - 1.3} cy={y - 1.2} rx="1.1" ry="1.7" fill="#ff9c8a" />
            <rect x={x - 2} y={y - 5.3} width="4" height="1.5" rx="0.6" fill={PALETTE.barkDark} />
            <rect x={x - 2} y={y + 3.9} width="4" height="1.5" rx="0.6" fill={PALETTE.barkDark} />
          </Layer>
        )
      })}
    </g>
  )
}

/** 幕を ぴんと はる ロープ(5画目)。さいごの くい まで */
function GuyRope({ t }: SceneProps) {
  const pull = span(t, HOIST + 1.5, HOIST + 2.1, easeOut)
  if (pull <= 0) return null
  return (
    <>
      <Bone char={CHAR} n={5} color={ROPE} width={1.5} to={pull} />
      <Layer scale={pull} origin={[94, 90]}>
        <path d="M92.6 85.4 L95.4 85.6 L95 91.6 L93 91.6 Z" fill={BARK} />
      </Layer>
    </>
  )
}

/** 子(主役)。まいた 幕を もちあげようと するが あがらず、よぶ。みんなが 来て 大よろこび */
function Kid({ t }: SceneProps) {
  const walking = walk(t, { from: -16, to: KID_X, start: KID_WALK, end: TRY, build: 'child', height: 44 })
  const turn = turnAround(t, TRY, 'right', 'front')
  const arrived = t >= TRY
  const strain = span(t, TRY + 0.15, TRY + 0.55, easeOut) * (1 - span(t, CALL - 0.45, CALL - 0.2))
  const call = span(t, CALL, CALL + 0.3, easeOut)
  const cheer = span(t, HOIST + 1.7, HOIST + 2.1, easeOut)
  const hop = Math.abs(wave(t - HOIST - 1.7, 0.55)) * 2.6 * during(t, HOIST + 1.7, DONE - 0.3, 0.15)
  // 画面の 左の うで = この子の 右うで
  const lift = (x: number) => ({ to: [x, KID_Y - 4] as const })
  const hang = { swing: 6, bend: 8 }
  const wavy = { swing: 150 + wave(t, 0.5) * 8, bend: 14 + wave(t, 0.5) * 14 }
  const right = mixLimb(mixLimb(mixLimb(hang, lift(44), strain), { swing: 150, bend: 14 }, call), wavy, cheer)
  const left = mixLimb(mixLimb(mixLimb(hang, lift(55), strain), { swing: 12, bend: 14 }, call), wavy, cheer)
  const face: Expression = !arrived ? 'sad' : t < CALL - 0.45 ? 'strain' : t < COME + 0.9 ? 'sad' : t < HOIST + 1.7 ? 'surprised' : 'joy'
  const pose = arrived ? { rightArm: right, leftArm: left, torso: strain * 8 - call * 3, head: strain * 5 } : { ...walking.pose, head: 4 }
  return <Person {...walking} {...(arrived ? turn : {})} y={KID_Y} lift={hop} look={LOOKS.girl} face={face} gaze={arrived && t > COME ? 0.8 : 0} pose={pose} />
}

/** 「おーい」の こえ。子の くちの よこから ひろがる すじ */
function Voice({ t }: SceneProps) {
  const show = during(t, CALL + 0.1, COME + 1.0, 0.2)
  if (show <= 0) return null
  const head = personRig({ x: KID_X, y: KID_Y, build: 'child', height: 44, facing: 'front' }).world.head
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (t - CALL + offset) % 1
        return <path key={offset} d={`M${head[0] + 8 + p * 7} ${head[1] - 3 - p * 2} Q${head[0] + 10 + p * 7} ${head[1] - 0.5} ${head[0] + 8 + p * 7} ${head[1] + 2 + p * 2}`} opacity={1 - p} />
      })}
    </g>
  )
}

type Villager = {
  readonly key: string
  readonly build: Build
  readonly height: number
  readonly look: Look
  readonly from: number
  readonly to: number
  readonly start: number
  readonly end: number
  /** 幕を もつ ときの 手の x(画面の 左の 手、右の 手)。もたない人は なし */
  readonly grip?: readonly [number, number]
  readonly depth: number
}

const WOMAN_X = 68
const VILLAGERS: readonly Villager[] = [
  { key: 'elder', build: 'elder', height: 54, look: LOOKS.elder, from: 124, to: 90, start: COME - 0.1, end: COME + 1.4, depth: 96.5 },
  { key: 'woman', build: 'adult', height: 56, look: LOOKS.woman, from: -16, to: WOMAN_X, start: COME, end: COME + 1.55, grip: [58, 72], depth: 97 },
  { key: 'man', build: 'adult', height: 58, look: LOOKS.man, from: -16, to: 32, start: COME + 0.35, end: COME + 1.5, grip: [26, 40], depth: 97 },
]

function Townsfolk({ t }: SceneProps) {
  const b = bannerBox(t)
  return (
    <>
      {VILLAGERS.map((v) => {
        if (t < v.start) return null
        const w = walk(t, { from: v.from, to: v.to, start: v.start, end: v.end, build: v.build, height: v.height, step: v.height * 0.4 })
        const arrived = t >= v.end
        const turn = turnAround(t, v.end, v.from < v.to ? 'right' : 'left', 'front')
        const hail = span(t, v.end + 0.05, v.end + 0.35)
        // 幕を もつ: 手が 幕の したの ふち に ついて あがる。あがりきったら 手を ふって よろこぶ
        const grip = v.grip === undefined ? 0 : span(t, v.end + 0.2, v.end + 0.6) * (1 - span(t, HOIST + 1.75, HOIST + 2.1))
        const cheer = span(t, HOIST + 1.75, HOIST + 2.2)
        const wavy = { swing: 150 + wave(t + v.to, 0.5) * 8, bend: 14 + wave(t + v.to, 0.5) * 14 }
        const idle = { swing: 6, bend: 8 }
        const hello = v.grip === undefined ? mixLimb(idle, { swing: 150, bend: 20 + wave(t, 0.45) * 14 }, hail * (1 - cheer)) : idle
        const g = v.grip ?? [0, 0]
        const right = mixLimb(mixLimb(idle, { to: [g[0], b.bottom + 1.5] }, grip), wavy, cheer * (v.grip === undefined ? 0 : 1))
        const left = mixLimb(mixLimb(v.grip === undefined ? hello : idle, { to: [g[1], b.bottom + 1.5] }, grip), wavy, cheer)
        const pose = arrived ? { rightArm: right, leftArm: left, torso: grip * -2 } : w.pose
        const face: Expression = arrived ? (t < HOIST ? 'smile' : t < HOIST + 1.75 ? 'strain' : 'joy') : 'normal'
        return <Person key={v.key} {...w} {...(arrived ? turn : {})} y={v.depth} look={v.look} face={face} pose={pose} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const kidHead = personRig({ x: KID_X, y: KID_Y, build: 'child', height: 44, facing: 'front' }).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <House x={10} y={93} width={11} grow={span(t, 0.1, 0.7, backOut)} />
        <Poles t={t} />
        <Banner t={t} />
        <Lanterns t={t} />
        <GuyRope t={t} />
        <Sweat t={t} x={kidHead[0] - 8} y={kidHead[1] - 4} show={during(t, TRY + 0.3, CALL - 0.4, 0.2)} />
        <Voice t={t} />
        <Townsfolk t={t} />
        <Kid t={t} />
        <Hearts t={t} x={kidHead[0] + 7} y={kidHead[1] - 7} show={during(t, HOIST + 2.2, DONE - 0.4, 0.2)} />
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
    { at: 0, label: 'おまつりの はしらが たつ', sound: 'pop' },
    { at: KID_WALK, label: '子が 幕を かついで くる' },
    { at: TRY, label: 'もちあげたいけど おもくて あがらない' },
    { at: CALL, label: '「おーい」と よぶ', sound: 'pop' },
    { at: COME, label: '町の人が あつまってくる' },
    { at: HOIST, label: 'みんなで 幕を もちあげる', sound: 'pop' },
    { at: LAMPS, label: 'ちょうちんが ともる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '民 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
