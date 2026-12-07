/*
 * 縄(なわ): 子が 3本の 細い 糸を ねじって、むすび目の ある じょうぶな 縄に する。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(糸)  … 左の かごに はいった 糸玉と、ほどけた 糸(「糸」の 意味の しるし。形は だいたい)
 *   7画目(丨)     … 木の はしら(はりの 上の ほう)
 *   8画目(一)     … はしらから よこに のびた はり
 *   9〜10画目      … 縄を たばねる むすび目 まわり(縄の よこ)
 *   11画目(丨)    … はしらの 下の ほう
 *   12〜14画目     … 縄を ひく 子の まわり(せの たかさ)
 *   15画目(亅)    … はり から ぶらさがる 長い 縄。下で 地面に まるく ふせて 先が 上を むく
 *
 * ながれ
 *   はしらと はりが たつ → はり から 3本の 細い 糸が たれる(よわそう)
 *   → 子が あるいてきて 「こんなに 細くて よわい…」と こまる(あせ)
 *   → 糸を 手で ひとつに あつめ、ぐるぐる ねじる(下から 上へ ねじれが のぼる)
 *   → 太い 縄に なり、ぎゅっと むすび目 → ぶらさがっても ちぎれない(大よろこび)
 *   → ほね が ひかって、絵が うすくなり、字「縄」が のこる
 */
import type { ReactElement } from 'react'
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Expression, type Limb } from '../sceneFigures'

const CHAR = '縄'

/** くぎり の時間(秒) */
const FRAME_END = 0.8
const STRANDS = 0.7
const WALK_START = 0.9
const WALK_END = 2.7
const GRAB = 2.7
/** ねじる(はじめ〜おわり) */
const TWIST_START = 3.0
const TWIST_END = 5.0
/** むすび目 を つくる */
const KNOT_AT = 5.5
/** ぶらさがる */
const TUG = 6.1
const INK = 7.3
const DONE = 11.0
const DURATION = 11.6

const GROUND = 96
/** 子の こし の x(はしら と 縄 の あいだ) */
const KID_X = 58
const KID_HEIGHT = 44
/** 縄を つるす かぎ(はり の 下) */
const HOOK: readonly [number, number] = [67, 19]
/** 縄を 手で にぎる ところ(u = 0〜1 の どこか) */
const HAND_U = 0.5
const HAND_POINT: readonly [number, number] = [67.8, 72]

/** 縄の 糸(3本) */
const STRAND_COLORS = ['#e0605a', '#f2c14e', '#f6ecd0'] as const
/** 縄の はじまり(かぎ)から まっすぐ 下へ のびる ぶぶん の おわり(u) */
const STRAIGHT_END = 0.6

const r2 = (n: number): number => Math.round(n * 100) / 100
const clamp01 = (n: number): number => Math.min(1, Math.max(0, n))

/** 縄の 通り道。かぎ から 下へ たれて、地面で まるく ふせる(15画目) */
function ropePoint(u: number): readonly [number, number] {
  if (u <= STRAIGHT_END) {
    const k = u / STRAIGHT_END
    return [HOOK[0] + 0.9 * k, HOOK[1] + 64 * k]
  }
  const k = (u - STRAIGHT_END) / (1 - STRAIGHT_END)
  const m = 1 - k
  const p0 = [67.9, 83]
  const p1 = [67.9, 96]
  const p2 = [98, 98]
  const p3 = [98, 86]
  return [
    m * m * m * p0[0] + 3 * m * m * k * p1[0] + 3 * m * k * k * p2[0] + k * k * k * p3[0],
    m * m * m * p0[1] + 3 * m * m * k * p1[1] + 3 * m * k * k * p2[1] + k * k * k * p3[1],
  ]
}

/** 通り道の 横むき(ながさ 1) */
function ropeNormal(u: number): readonly [number, number] {
  const a = ropePoint(Math.max(0, u - 0.004))
  const b = ropePoint(Math.min(1, u + 0.004))
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len = Math.hypot(dx, dy) || 1
  return [-dy / len, dx / len]
}

/** ねじれの 細かさ(u あたり の ラジアン)と ふくらみ */
const TWIST_K = 96
const TWIST_AMP = 1.5
const LOOSE_SPREAD = 6
const SEGMENTS = 64

/** ねじれが のぼった ところ(0 = ほどけた 糸、1 = ねじれた 縄)。手の ところから 上へ ひろがる */
function twistWeight(u: number, progress: number): number {
  if (u >= HAND_U) return 1
  const front = HAND_U * (1 - progress)
  return clamp01((u - front) / 0.04)
}

type StrandPoint = { readonly x: number; readonly y: number; readonly depth: number }

function strandPoint(i: number, u: number, t: number, progress: number, phase: number): StrandPoint {
  const [px, py] = ropePoint(u)
  const [nx, ny] = ropeNormal(u)
  const w = twistWeight(u, progress)
  const bulge = u < HAND_U ? Math.sin((Math.PI * u) / HAND_U) : 0
  const loose = (i - 1) * LOOSE_SPREAD * bulge + wave(t + i * 0.7, 2.4) * 1.1 * bulge
  const angle = TWIST_K * u + phase + (Math.PI * 2 * i) / 3
  const twisted = TWIST_AMP * Math.sin(angle)
  const off = loose * (1 - w) + twisted * w
  return { x: px + nx * off, y: py + ny * off, depth: Math.cos(angle) * w }
}

/** はり から たれる 糸 → ねじられて 縄 になる */
function Rope({ t }: SceneProps) {
  const reveal = span(t, STRANDS, STRANDS + 0.9, easeOut)
  if (reveal <= 0) return null
  const progress = span(t, TWIST_START, TWIST_END, easeInOut)
  const phase = (Math.min(Math.max(t, TWIST_START), TWIST_END) - TWIST_START) * 9
  const last = Math.floor(SEGMENTS * reveal)
  const lines: ReactElement[] = []
  for (let j = 0; j < last; j++) {
    const u0 = j / SEGMENTS
    const u1 = (j + 1) / SEGMENTS
    const w = twistWeight((u0 + u1) / 2, progress)
    const width = 1 + 1.5 * w
    const order = [0, 1, 2]
      .map((i) => ({ i, a: strandPoint(i, u0, t, progress, phase), b: strandPoint(i, u1, t, progress, phase) }))
      .sort((p, q) => p.a.depth + p.b.depth - (q.a.depth + q.b.depth))
    for (const s of order) {
      lines.push(<line key={`${j}-${s.i}`} x1={r2(s.a.x)} y1={r2(s.a.y)} x2={r2(s.b.x)} y2={r2(s.b.y)} stroke={STRAND_COLORS[s.i]} strokeWidth={r2(width)} strokeLinecap="round" />)
    }
  }
  return <g>{lines}</g>
}

/** 手で ぎゅっと むすんだ 縄の むすび目 */
function Knot({ t }: SceneProps) {
  const pop = Math.max(0, backOut(span(t, KNOT_AT - 0.3, KNOT_AT + 0.2)))
  if (pop <= 0) return null
  const [x, y] = ropePoint((0.6 * (69 - HOOK[1])) / 64)
  return (
    <Layer x={x} y={y} scale={pop} origin={[0, 0]}>
      <path d="M-1.4 3 Q-2.6 6.4 -1 8.2 M1.6 3 Q3 6 2.2 8.6" fill="none" stroke="#e0605a" strokeWidth="1.2" strokeLinecap="round" />
      <ellipse cx="0" cy="0" rx="4.2" ry="3.4" fill="#c28a4c" />
      <path d="M-3 -0.6 Q0 -2.8 3 -0.6 M-2.6 1.2 Q0 3 2.6 1.2" fill="none" stroke="#8f6032" strokeWidth="0.9" strokeLinecap="round" />
      <ellipse cx="-1.2" cy="-1.3" rx="1.4" ry="0.8" fill="#e6bd86" />
    </Layer>
  )
}

/** はしら と はり(7・8・11画目)。かぎ は 縄の てっぺん */
function Frame({ t }: SceneProps) {
  const post = span(t, 0, FRAME_END - 0.2, backOut)
  const beam = span(t, 0.25, FRAME_END, backOut)
  return (
    <>
      <ellipse cx="48.5" cy="97.4" rx={6 * post} ry="1.8" fill="#000000" opacity="0.1" />
      <Layer scaleY={post} origin={[48.5, GROUND]}>
        <rect x="46" y="13" width="5.4" height="84" rx="1.6" fill={PALETTE.bark} />
        <path d="M47.6 50 q0.8 4 0 9 M49.8 72 q-0.8 4 0 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" />
      </Layer>
      <Layer scaleX={beam} origin={[46, 16]}>
        <path d="M46 16.2 L89 15" fill="none" stroke={PALETTE.bark} strokeWidth="4.6" strokeLinecap="round" />
        <path d="M51 27 L59 17.6" fill="none" stroke={PALETTE.barkDark} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx={HOOK[0]} cy={HOOK[1] - 0.6} r="1.5" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.9" />
      </Layer>
    </>
  )
}

/** 左の かご: 糸玉(3色)と、ほどけた 糸(1〜6画目の あたり) */
function ThreadBasket({ t }: SceneProps) {
  const pop = Math.max(0, backOut(span(t, 0.3, 0.9)))
  const [red, yellow, cream] = STRAND_COLORS
  return (
    <Layer scale={pop} origin={[22, GROUND - 1]}>
      <Basket x={22} y={89} width={22} items={[red, yellow, cream]} handle={false} />
      <path d="M12 94.4 Q8 91 12.6 90 Q16 93.6 19 95 Q24.4 96.6 29 95.4" fill="none" stroke={red} strokeWidth="1" strokeLinecap="round" />
    </Layer>
  )
}

/** 子の うで: あるく → 糸を あつめて ねじる → むすぶ → ぶらさがる */
function kidArms(t: number, walkArm: Limb, side: 'near' | 'far'): Limb {
  const dy = side === 'near' ? 0.5 : -1.5
  const dx = side === 'near' ? -1.8 : 0.6
  const crank = during(t, TWIST_START, TWIST_END, 0.2)
  const ph = (t - TWIST_START) * 13 + (side === 'near' ? 0 : Math.PI)
  const hold: Limb = { to: [HAND_POINT[0] + dx + Math.cos(ph) * 1.1 * crank, HAND_POINT[1] + dy + Math.sin(ph) * 1.1 * crank] }
  const tie: Limb = { to: [66.6 + dx * 0.5 + wave(t, 0.3) * 0.6, 69.6 + dy * 0.6 + wave(t + 0.1, 0.25) * 0.6] }
  const hang: Limb = { to: [67.2 + dx * 0.5, 57 + dy * 2] }
  const a = mixLimb(walkArm as never, hold, span(t, GRAB - 0.1, GRAB + 0.4, easeInOut))
  const b = mixLimb(a, tie, span(t, TWIST_END, TWIST_END + 0.4, easeInOut))
  return mixLimb(b, hang, span(t, TUG - 0.1, TUG + 0.4, easeInOut))
}

function faceAt(t: number): Expression {
  if (t < TWIST_START) return 'worried'
  if (t < TWIST_END) return 'strain'
  if (t < TUG) return 'smile'
  return 'joy'
}

function kidPlacement(t: number) {
  const w = walk(t, { from: -10, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT })
  const walking = t < WALK_END
  const hop = Math.abs(wave(t - TUG, 0.5)) * 1.4 * during(t, TUG + 0.4, INK - 0.3, 0.15)
  const lift = span(t, TUG, TUG + 0.35, easeOut) * 3.4 + hop
  const rest: Limb = { swing: 3, bend: 8 }
  const nearArm = kidArms(t, walking ? (w.pose.leftArm ?? rest) : rest, 'near')
  const farArm = kidArms(t, walking ? (w.pose.rightArm ?? rest) : rest, 'far')
  return { ...w, y: GROUND, lift, pose: { ...w.pose, leftArm: nearArm, rightArm: farArm, head: 4 - span(t, TUG, TUG + 0.4) * 8 } }
}

/** はり に とまって、見まもる 小鳥 */
function Watcher({ t }: SceneProps) {
  const arrive = span(t, 4.1, 5.0, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={r2(122 - arrive * 33)} y={r2(arrive * 8.6 - Math.sin(arrive * Math.PI) * 9 + (landed ? -Math.abs(wave(t, 0.8)) * 0.6 : 0))} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidPlacement(t)
  const head = personRig({ ...kid, build: 'child', height: KID_HEIGHT }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Frame t={t} />
        <ThreadBasket t={t} />
        <Rope t={t} />
        <Knot t={t} />
        <Watcher t={t} />
        <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.girl} face={faceAt(t)} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, TWIST_START + 0.3, TWIST_END - 0.2, 0.3)} />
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
    { at: 0, label: 'はしら と はり が たつ', sound: 'pop' },
    { at: STRANDS, label: 'はり から 細い 糸が たれる' },
    { at: WALK_START + 0.6, label: '子が きて、細くて よわい糸に こまる' },
    { at: TWIST_START, label: '糸を ぐるぐる ねじる' },
    { at: KNOT_AT, label: 'ぎゅっと むすび目', sound: 'pop' },
    { at: TUG, label: 'ぶらさがっても ちぎれない' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '縄 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
