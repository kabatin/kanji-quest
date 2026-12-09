/*
 * 貴(とうとい): かごに いっぱいの 貝。むかしは 貝が おかね で、たからもの だった。
 *
 * ほね(画と絵の対応)
 *   1・2・3・4画目 … かごの 山もりに なった 貝の やま(ふくらんだ 上の かたち と、まんなかの たて線)
 *   5画目          … 貝を のせる ひろい おぼん(いた)
 *   6画目          … 台(たなの 左がわ の あし)
 *   7画目          … 台(たな)の わく
 *   8・9・10画目   … たなの 3だん(いた)
 *   11・12画目     … 台の ひろがった 2本の あし
 *
 * ながれ
 *   台と おぼんが できる → 女の子が 貝の かご を もって あるいてくる
 *   → 「いっぱい ひろったよ!」と、貝を ひとつずつ おぼんの 上に つみあげる
 *   → 山に なった 貝が きんいろに ひかる(むかしの おかね・たからもの)。女の子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「貴」が のこる
 *
 * 人は Person、あるきは walk、もちものは holdPose。貝 と たな は ここで 描く。
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, holdPose, LOOKS, mixLimb, PALETTE, Person, walk, type Limb } from '../sceneFigures'

const CHAR = '貴'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const ARRIVE = 2.3
/** 貝を ひとつずつ のせはじめる */
const TOSS_FROM = 2.7
/** 貝を のせる 間かく と、とんでいる 時間 */
const TOSS_GAP = 0.26
const FLIGHT = 0.5
const INK = 7.2
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const KID_X = 17
const KID_HEIGHT = 44
/** 貝を なげる 手の 高さ・場所(手先) */
const LAUNCH: readonly [number, number] = [27, 53]

const WOOD = PALETTE.bark
const WOOD_LIGHT = '#b98657'
const TRAY = '#c99766'

/** 貝の やま(おぼんの 上に つみあがる 場所。下の だん から じゅんに) */
const HEAP: readonly (readonly [number, number])[] = [
  [38, 38], [46, 38], [54, 38], [62, 38], [70, 38],
  [42, 31], [50, 31], [58, 31], [66, 31],
  [46, 24], [54, 24], [62, 24],
]
const SHELL_COLORS = ['#f6d7c3', '#f3b8b0', '#fbe6a8', '#d9c7f0']

/** 貝(ほたての ような おうぎがた)。r は 大きさ。ひだ の すじ を 1だん だけ */
function Shell({ x, y, r, rotate = 0, color, gold = 0 }: { readonly x: number; readonly y: number; readonly r: number; readonly rotate?: number; readonly color: string; readonly gold?: number }) {
  const fill = gold > 0.5 ? '#ffd24a' : color
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotate.toFixed(1)})`}>
      <path d={`M${-r} ${r * 0.1} Q${-r * 0.9} ${-r * 1.15} 0 ${-r * 1.1} Q${r * 0.9} ${-r * 1.15} ${r} ${r * 0.1} Q0 ${r * 0.45} ${-r} ${r * 0.1} Z`} fill={fill} />
      <path d={`M0 ${r * 0.2} V${-r * 1.0} M${-r * 0.5} ${r * 0.15} L${-r * 0.55} ${-r * 0.8} M${r * 0.5} ${r * 0.15} L${r * 0.55} ${-r * 0.8}`} stroke="#00000022" strokeWidth={r * 0.1} strokeLinecap="round" fill="none" />
      <rect x={-r * 0.28} y={r * 0.05} width={r * 0.56} height={r * 0.3} rx={r * 0.12} fill="#00000018" />
    </g>
  )
}

/** 台(たな)と おぼん。下から 台が のび、おぼんが ぽん と のる */
function Stand({ t }: SceneProps) {
  const post = span(t, 0, 0.6, backOut)
  const tray = span(t, 0.45, 1.0, backOut)
  return (
    <>
      <ellipse cx="55" cy="98" rx={28 * post} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={post} scaleX={0.7 + 0.3 * post} origin={[55, 97]}>
        <Bone char={CHAR} n={6} color={WOOD} width={3.2} />
        <Bone char={CHAR} n={7} color={WOOD} width={3.2} />
        <Bone char={CHAR} n={11} color={WOOD} width={3.4} />
        <Bone char={CHAR} n={12} color={WOOD} width={3.4} />
        {[8, 9, 10].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={WOOD_LIGHT} width={2.6} />
        ))}
      </Layer>
      {/* たなに ならべた 小さな 貝(たからものの 台) */}
      <Layer opacity={post}>
        {[0, 1, 2].map((row) =>
          [0, 1, 2].map((col) => (
            <Shell key={`${row}-${col}`} x={46 + col * 10} y={60.5 + row * 8.8} r={2.7} rotate={(col - 1) * 8} color={SHELL_COLORS[(row + col) % 4]} />
          )),
        )}
      </Layer>
      <Layer scale={tray} origin={[55, 43]}>
        <Bone char={CHAR} n={5} color={TRAY} width={4.2} />
        <rect x="19" y="40.4" width="72" height="3.4" rx="1.6" fill={TRAY} />
        <rect x="19" y="43" width="72" height="1.4" rx="0.7" fill="#a9784a" />
      </Layer>
    </>
  )
}

/** 貝が とんで、おぼんの 上に つみあがる。さいごに きんいろ に ひかる */
function ShellHeap({ t }: SceneProps) {
  const glow = span(t, TOSS_FROM + HEAP.length * TOSS_GAP + FLIGHT, TOSS_FROM + HEAP.length * TOSS_GAP + FLIGHT + 0.6)
  return (
    <>
      {HEAP.map(([hx, hy], i) => {
        const start = TOSS_FROM + i * TOSS_GAP
        const p = span(t, start, start + FLIGHT)
        if (p <= 0) return null
        const e = easeOut(p)
        const x = LAUNCH[0] + (hx - LAUNCH[0]) * p
        const y = LAUNCH[1] + (hy - LAUNCH[1]) * e - Math.sin(p * Math.PI) * 14
        const landed = p >= 1
        // つもる とき ぽよん と はずむ
        const pop = landed ? Math.max(0, 1 - span(t, start + FLIGHT, start + FLIGHT + 0.25)) * 0.8 : 0
        return <Shell key={i} x={x} y={y - pop} r={4.1} rotate={landed ? (i % 3 - 1) * 9 : p * 360} color={SHELL_COLORS[i % 4]} gold={glow > 0.3 && glow < 1 ? Math.sin(glow * 40 + i) : glow >= 1 ? 1 : 0} />
      })}
    </>
  )
}

/** 山の ひかり(むかしの おかね・たからもの) */
function Treasure({ t }: SceneProps) {
  const start = TOSS_FROM + HEAP.length * TOSS_GAP + FLIGHT
  const show = during(t, start, INK - 0.1, 0.4)
  if (show <= 0) return null
  const k = wave(t - start, 0.7)
  return (
    <g opacity={show * 0.9} fill="#fff3b0">
      <circle cx="54" cy="30" r={20 + k * 1.5} opacity="0.25" />
      {[[34, 18, 2.4], [74, 20, 2], [54, 8, 2.6], [82, 36, 1.8]].map(([sx, sy, s], i) => {
        const tw = Math.max(0, Math.sin((t * 4 + i * 1.7) % (Math.PI * 2)))
        return <path key={i} d={`M${sx} ${sy - s * 2 * tw} L${sx + s * 0.5} ${sy} L${sx} ${sy + s * 2 * tw} L${sx - s * 0.5} ${sy} Z`} />
      })}
    </g>
  )
}

function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -22, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const place = { ...w, y: GROUND }
  const hold = holdPose(place, 'chest', 12)
  const arrived = span(t, ARRIVE - 0.3, ARRIVE)
  // 貝を なげる うで: 1回ごとに かごから 手を あげて、おぼんへ
  const phase = Math.max(0, (t - TOSS_FROM) / TOSS_GAP)
  const tossing = t >= TOSS_FROM - 0.1 && phase < HEAP.length
  const cycle = phase % 1
  const k = tossing ? Math.sin(Math.min(1, cycle * 1.2) * Math.PI) : 0
  const low: Limb = { to: [hold.at[0] + 4, hold.at[1] + 1] }
  const up: Limb = { to: [LAUNCH[0] - 1, LAUNCH[1]] }
  const cheer = span(t, TOSS_FROM + HEAP.length * TOSS_GAP + FLIGHT, TOSS_FROM + HEAP.length * TOSS_GAP + FLIGHT + 0.4, easeOut)
  const jump = cheer > 0 ? Math.abs(wave(t, 0.5)) * 3 * (1 - span(t, INK - 0.8, INK - 0.1)) : 0
  const rightArm = t < ARRIVE ? w.pose.rightArm : cheer > 0 ? mixLimb(up, { swing: 130, bend: 10 }, cheer) : mixLimb(low, up, k)
  const leftArm = t < ARRIVE ? w.pose.leftArm : mixLimb(w.pose.leftArm ?? { swing: 0, bend: 0 }, hold.pose.leftArm ?? { swing: 0, bend: 0 }, arrived)
  const pose = t < ARRIVE ? { ...w.pose, ...hold.pose, rightArm: hold.pose.rightArm, leftArm: hold.pose.leftArm } : { ...hold.pose, leftArm: cheer > 0 ? mixLimb(leftArm ?? { swing: 0, bend: 0 }, { swing: 135, bend: 10 }, cheer) : leftArm, rightArm }
  const face = cheer > 0 ? 'joy' : 'smile'
  return (
    <>
      <Person {...place} pose={pose} lift={jump} face={face} look={LOOKS.girl} held={cheer > 0 ? <Basket x={31} y={92.5} width={12} /> : <Basket x={hold.at[0]} y={hold.at[1]} width={12} items={t < TOSS_FROM + HEAP.length * TOSS_GAP * 0.7 ? SHELL_COLORS : []} />} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stand t={t} />
        <ShellHeap t={t} />
        <Treasure t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Kid t={t} />
        </Layer>
        <Bird x={118 - mix(t, 3, 6, 0, 1) * 30} y={10} t={t} flying />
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
    { at: 0, label: 'おぼん と 台が できる', sound: 'pop' },
    { at: WALK_FROM, label: '貝の かごを もって あるいてくる' },
    { at: TOSS_FROM, label: '貝を ひとつずつ つみあげる', sound: 'pop' },
    { at: TOSS_FROM + HEAP.length * TOSS_GAP + FLIGHT, label: '貝の やまが きんいろに ひかる。たからもの!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '貴 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
