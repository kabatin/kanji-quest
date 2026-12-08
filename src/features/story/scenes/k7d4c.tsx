/*
 * 経(たていと): はたおりき に たて糸を ぴんと はって、よこ糸を とおして 布を おる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(糸)   … はたおりき に ぴんと はった たて糸(左の はしら の きわ と、左がわ の 糸)
 *   4画目           … 左の はしら の きわ を まっすぐ おちる たて糸
 *   9画目(一)      … とちゅう の よこ糸(2だんめ)
 *   10画目(丨)     … まんなか の たて糸
 *   11画目(一)     … いちばん下 の よこ糸(1だんめ)
 *   7・8画目        … 布 の 上の ほう、ななめに ひろがる 糸の ながれ
 *
 * ながれ
 *   はたおりき が できる(たて糸 は まだ たるんで いる)
 *   → 女の子が やってきて、たるんだ 糸に こまる
 *   → しゃがんで 下の ぼう を ぐっと ひく と、たて糸 が ぴん と はる
 *   → ひとを よこ糸の おさ(ひ)に のせて、右へ すべらせる。3だん おると 布に なる
 *   → 女の子は 大よろこび。ほね が ひかって、絵が うすくなり、字「経」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Question, Room, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '経'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.3
const PULL_FROM = 2.7
const TAUT = 3.0
const TAUT_DONE = 3.6
const ROW_START = 3.9
const ROW_STEP = 1.0
const INK = 7.6
const DONE = 10.7
const DURATION = 11.6
/** 3回 とおす */
const ROWS = 3

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった 値を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── はたおりき ───── */
const POST_L = 27
const POST_R = 90
const TOP = 28
const GROUND = 96.5
/** 下の ぼう の たかさ: たるんで いる とき → ぴんと はった とき */
const BEAM_SLACK = 84
const BEAM_TAUT = 94
/** たて糸 の x(10画目の 線は 67) */
const WARP_X = [35, 43, 51, 59, 67, 75, 83] as const
/** よこ糸 の たかさ(下から 1だんめ・2だんめ・3だんめ。11画目・9画目 の あたり) */
const ROW_Y = [88, 80, 72] as const
const WARP_COLOR = '#7aa7e0'
const WARP_DARK = '#5b86c4'
const WEFT_COLOR = '#f08fa8'
const WOOD = '#c8924f'

const rowStart = (r: number): number => ROW_START + r * ROW_STEP
/** しゃがむ ふかさ(下の よこ糸 ほど ふかく しゃがむ) */
const SQUAT_KEYS: readonly (readonly [number, number])[] = [
  [WALK_TO, 0], [PULL_FROM + 0.1, 1], [TAUT_DONE + 0.1, 1], [rowStart(0), 0.8], [rowStart(1) - 0.1, 0.8], [rowStart(1), 0.45], [rowStart(2) - 0.1, 0.45], [rowStart(2), 0.1], [rowStart(2) + 0.8, 0.1], [rowStart(2) + 1.0, 0],
]

const beamY = (t: number): number => lerp(BEAM_SLACK, BEAM_TAUT, span(t, TAUT, TAUT_DONE, easeOut))

function Loom({ t }: SceneProps) {
  const posts = span(t, 0, 0.55, backOut)
  const topBeam = span(t, 0.3, 0.8, backOut)
  const taut = span(t, TAUT, TAUT_DONE, easeOut)
  const by = beamY(t)
  const slack = (1 - taut) * span(t, 0.7, 1.1)
  return (
    <>
      <ellipse cx="58" cy="97.8" rx={38 * posts} ry="2.4" fill="#000000" opacity="0.1" />
      {/* はしら */}
      <Layer scaleY={posts} origin={[58, GROUND]}>
        <rect x={POST_L - 1.8} y={TOP - 2} width="3.6" height={GROUND - TOP + 2} rx="1" fill={PALETTE.bark} />
        <rect x={POST_R - 1.8} y={TOP - 2} width="3.6" height={GROUND - TOP + 2} rx="1" fill={PALETTE.bark} />
        <rect x={POST_L - 1.8} y={TOP - 2} width="1.2" height={GROUND - TOP + 2} rx="0.6" fill={WOOD} opacity="0.7" />
        <rect x={POST_R - 1.8} y={TOP - 2} width="1.2" height={GROUND - TOP + 2} rx="0.6" fill={WOOD} opacity="0.7" />
      </Layer>
      {/* 上の ぼう */}
      <Layer y={mix(t, 0.3, 0.8, -14, 0, backOut)} opacity={span(t, 0.3, 0.5)}>
        <rect x={POST_L - 5} y={TOP - 1.6} width={POST_R - POST_L + 10} height="3.6" rx="1.4" fill={PALETTE.barkDark} />
        <rect x={POST_L - 5} y={TOP - 1.6} width={POST_R - POST_L + 10} height="1.2" rx="0.6" fill={WOOD} opacity="0.8" />
      </Layer>
      {/* たて糸(下の ぼう が さがる と ぴんと はる。それまでは たるんで ゆれる) */}
      <g opacity={topBeam} fill="none" strokeLinecap="round">
        {WARP_X.map((x, i) => {
          const sag = slack * ((i % 2 === 0 ? 1 : -1) * 4.4 + wave(t, 1.7, i * 0.8) * 1.6)
          return <path key={x} d={`M${x} ${TOP + 1} Q${x + sag * 1.7} ${(TOP + by) / 2} ${x} ${by}`} stroke={WARP_COLOR} strokeWidth="1.5" />
        })}
      </g>
      {/* 下の ぼう(両はしに にぎり) */}
      <g opacity={topBeam}>
        <rect x={POST_L - 6} y={by - 1.8} width={POST_R - POST_L + 12} height="3.6" rx="1.4" fill={PALETTE.barkDark} />
        <rect x={POST_L - 6} y={by - 1.8} width={POST_R - POST_L + 12} height="1.2" rx="0.6" fill={WOOD} opacity="0.8" />
        <circle cx={POST_L - 6.2} cy={by} r="2.4" fill={WOOD} />
      </g>
    </>
  )
}

/** よこ糸 の 1だん。ひ(しゃく)が とおった ところ まで ひかれる。たて糸の 上・下 を こうごに くぐる */
function WeftRow({ r, reach }: { readonly r: number; readonly reach: number }) {
  if (reach <= 0) return null
  const y = ROW_Y[r]
  const x1 = lerp(POST_L + 1, POST_R - 1, reach)
  return (
    <>
      <rect x={POST_L + 1} y={y - 2.4} width={Math.max(0, x1 - POST_L - 1)} height="4.8" rx="1.6" fill={WEFT_COLOR} />
      <rect x={POST_L + 1} y={y - 2.4} width={Math.max(0, x1 - POST_L - 1)} height="1.4" rx="0.7" fill="#ffffff" opacity="0.28" />
      {WARP_X.map((x, i) => (x < x1 && (i + r) % 2 === 0 ? <rect key={x} x={x - 0.8} y={y - 2.8} width="1.6" height="5.6" rx="0.8" fill={WARP_DARK} /> : null))}
    </>
  )
}

/** ひ(よこ糸を まいた ふね型の どうぐ) */
function Shuttle({ x, y, opacity }: { readonly x: number; readonly y: number; readonly opacity: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d="M-4.2 0 Q-2 -2.2 0 -2.2 Q2 -2.2 4.2 0 Q2 2.2 0 2.2 Q-2 2.2 -4.2 0 Z" fill={WOOD} />
      <path d="M-2 -0.8 H2 M-2 0.8 H2" stroke={WEFT_COLOR} strokeWidth="0.8" strokeLinecap="round" />
    </g>
  )
}

/* ───── 女の子 ───── */
const GIRL_X = 15
const GIRL_HEIGHT = 44
/** 下の ぼう を にぎる とき の 手(ぼう の 左の にぎり) */
const gripAt = (by: number): Pt => [POST_L - 6.2, by]
/** ひ を もつ 手 の ばしょ(左の はしら の すぐ そば) */
const holdAt = (r: number): Pt => [POST_L - 2.2, ROW_Y[r] - 0.4]

const HANG: Limb = { swing: 4, bend: 10 }
const WORRY_ARM: Limb = { swing: 14, bend: 70 }
/** 大よろこび で ばんざい */
const CHEER_ARM: Limb = { swing: 125, bend: 10 }

function girlAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: GIRL_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: GIRL_HEIGHT })
  const squat = keyed(t, SQUAT_KEYS, lerp)
  const base = mixPose(posture('stand', 'right'), posture('squat', 'right'), squat)
  const by = beamY(t)
  const grip = (): Limb => ({ to: gripAt(by) })
  // てまえの うで(左): 糸を ひく → ひを もつ・とおす を 3回
  const keys: (readonly [number, Limb])[] = [
    [WALK_TO, WORRY_ARM],
    [PULL_FROM, grip()],
    [TAUT, grip()],
    [TAUT_DONE, grip()],
    [TAUT_DONE + 0.2, HANG],
  ]
  for (let r = 0; r < ROWS; r += 1) {
    const s = rowStart(r)
    const hold = holdAt(r)
    keys.push([s, { to: hold }], [s + 0.3, { to: hold }], [s + 0.5, { to: [hold[0] + 5, hold[1] - 0.5] }], [s + 0.8, HANG])
  }
  const cheer = span(t, rowStart(ROWS - 1) + 1.0, rowStart(ROWS - 1) + 1.3, easeOut)
  const hands = keyed<Limb>(t, keys, mixLimb)
  const jump = Math.sin(span(t, rowStart(ROWS - 1) + 1.0, rowStart(ROWS - 1) + 1.6) * Math.PI) * 3
  const pulling = t >= PULL_FROM && t < TAUT_DONE
  const face = t >= rowStart(ROWS - 1) + 1.0 ? 'joy' : pulling ? 'strain' : t >= TAUT_DONE ? 'smile' : 'worried'
  const toward = (a: Limb, up: Limb): Limb => mixLimb(a, up, cheer)
  const farArm: Limb = pulling ? grip() : t < WALK_TO ? (walking.pose.rightArm ?? HANG) : HANG
  return {
    ...walking,
    y: GROUND - 0.5,
    look: LOOKS.girl,
    face,
    lift: jump,
    gazeY: t >= PULL_FROM && t < ROW_START ? 0.4 : 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + Math.sin(cheer * Math.PI) * wave(t, 0.36) * 10,
    lean: pulling ? -4 : 0,
    pose: t < WALK_TO ? walking.pose : { ...base, leftArm: toward(hands, CHEER_ARM), rightArm: toward(farArm, CHEER_ARM) },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const girl = girlAt(t)
  const rig = personRig(girl)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const taut = span(t, TAUT_DONE - 0.1, TAUT_DONE + 0.05)
  const ping = during(t, TAUT_DONE - 0.05, TAUT_DONE + 0.5, 0.15)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const rows = Array.from({ length: ROWS }, (_, r) => {
    const s = rowStart(r)
    const flight = span(t, s + 0.3, s + 0.95, easeInOut)
    return { r, flight, s }
  })
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={84} window={null} />
        <Loom t={t} />
        {rows.map(({ r, flight }) => <WeftRow key={r} r={r} reach={flight} />)}
        {/* ぴん と はった しゅんかん の しるし */}
        <g opacity={ping * taut} stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round">
          {[WARP_X[0], WARP_X[3], WARP_X[6]].map((x) => <path key={x} d={`M${x - 3} 42 L${x - 5.4} 40 M${x + 3} 42 L${x + 5.4} 40 M${x - 3} 58 L${x - 5.4} 60 M${x + 3} 58 L${x + 5.4} 60`} />)}
        </g>
        <Person {...girl} />
        <Question x={head[0] + 5} y={head[1] - 8} show={during(t, 1.3, WALK_TO + 0.3, 0.2)} t={t} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 3} show={during(t, WALK_TO - 0.4, PULL_FROM + 0.6, 0.2)} />
        {rows.map(({ r, flight, s }) => {
          const held = t >= s - 0.05 && flight <= 0
          const pos: Pt = held ? [hand[0] + 1.5, hand[1]] : [lerp(POST_L - 1, POST_R - 1, flight), ROW_Y[r]]
          const fadeIn = span(t, s - 0.05, s + 0.1)
          const fadeOut = 1 - span(t, s + 0.95, s + 1.2)
          return <Shuttle key={r} x={pos[0]} y={pos[1]} opacity={Math.min(fadeIn, fadeOut)} />
        })}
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
    { at: 0, label: 'はたおりき が できる', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が きて、たるんだ 糸に こまる' },
    { at: PULL_FROM, label: '下の ぼう を ぐっと ひく', sound: 'pop' },
    { at: TAUT_DONE, label: 'たて糸が ぴん と はる', sound: 'pop' },
    { at: ROW_START, label: 'よこ糸を とおして 布を おる' },
    { at: rowStart(ROWS - 1) + 1.0, label: 'できた! 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '経 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
