/*
 * 務(つとめ): そうじ 当番。ほうきを もって、力 いっぱい はく。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)
 *   1・2画目   … 当番ふだ の てっぺん に むすんだ 赤い リボン(当番の しるし)
 *   3画目      … 当番ふだ の 上の よこぼう
 *   4画目      … 当番ふだ を ささえる はしら(下の はね は 足もと)
 *   5画目      … 当番ふだ の うしろの あし(ななめ)
 *   6〜9画目   … まどから さしこむ 日の ひかり(まど の 上の ふち は 7画目)
 *   10画目     … ほうきを にぎる 子どもの うで と こし
 *   11画目     … ほうきの え(はく とき ななめ に たおす)
 *
 * ながれ
 *   きょうしつ が できる → ほうきを もった 子が、ゆかの ごみ を 見て ため息 → 当番ふだ の ほうき の 絵に
 *   「はっ」と 気づく → 歯を くいしばって、ぐっ ぐっ と ごみ を はきよせる(ほこりが たつ)
 *   → ゆかが ぴかぴかに なって にっこり → ほね が ひかって、絵が うすくなり、字「務」が のこる
 *
 * 人は Person(あるきは walk)。ほうきは held で わたして、むこうの 手 と てまえの 手 の あいだ に 描く。
 * ほうき・ごみ・当番ふだ は 1回きり の 物 なので ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Dust, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Room, Sigh, Sweat, Tool, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '務'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.5
const SIGH = 2.7
const NOTICE = 3.5
/** ほうきを かまえる → はきはじめる */
const READY = 4.0
const SWEEP_FROM = 4.5
const SWEEP_TO = 7.2
const INK = 7.9
const DONE = 10.9
const DURATION = 11.7

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const xy = (p: Pt): string => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`

function keyed(t: number, keys: readonly (readonly [number, number])[]): number {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t1, b] = keys[i]
    if (t <= t1) {
      const [t0, a] = keys[i - 1]
      return lerp(a, b, span(t, t0, t1, easeInOut))
    }
  }
  return keys[keys.length - 1][1]
}

const BASE_FLOOR = 80
const GROUND = 96
const KID_X = 74
const KID_HEIGHT = 44
/** ほうきの 先が ゆかに ふれる y */
const FLOOR_TIP = 97.5
const BROOM_LENGTH = 49

/* ───── ほうきの うごき ───── */

/** はく あいだ の ほうきの 先(x)。うしろへ ひいて → 前へ おす を 3回、だんだん 左へ すすむ。さいごは 11画目の 先 */
const SWEEP_KEYS: readonly (readonly [number, number])[] = [
  [0, 62], [0.17, 52], [0.34, 58], [0.5, 48], [0.67, 54], [0.85, 44], [1, 44],
]
const sweepProgress = (t: number): number => span(t, SWEEP_FROM, SWEEP_TO)
const tipX = (t: number): number => keyed(sweepProgress(t), SWEEP_KEYS)
/** いままで に ほうきの 先が とどいた いちばん 左(ごみ は ここ より 左へ おしやられる) */
function reachedX(t: number): number {
  let m = 99
  for (let s = SWEEP_FROM; s <= t; s += 0.04) m = Math.min(m, tipX(s))
  return Math.min(m, tipX(t))
}

/** 手に もつ ほうきの 先と、上の手 の 場所。もちはこびの あいだ と はく あいだ を まぜる */
function broomAt(t: number): { readonly tip: Pt; readonly high: Pt; readonly low: Pt; readonly top: Pt; readonly lag: number } {
  const work = span(t, READY, READY + 0.5, easeInOut)
  const carryTip: Pt = [KID_X - 8, 94]
  const carryHigh: Pt = [KID_X - 5, 70]
  const x = t < SWEEP_FROM ? lerp(carryTip[0], 62, work) : tipX(t)
  const tip = lerpPt(carryTip, [x, FLOOR_TIP], t < SWEEP_FROM ? work : 1)
  const high = lerpPt(carryHigh, [KID_X - 8, 67], work)
  const dx = high[0] - tip[0]
  const dy = high[1] - tip[1]
  const d = Math.hypot(dx, dy)
  const u: Pt = [dx / d, dy / d]
  const low: Pt = [tip[0] + u[0] * d * 0.68, tip[1] + u[1] * d * 0.68]
  const top: Pt = [tip[0] + u[0] * BROOM_LENGTH, tip[1] + u[1] * BROOM_LENGTH]
  // おすとき は 毛先が うしろ(右)へ しなる
  const v = tipX(t + 0.03) - tipX(t - 0.03)
  const lag = t >= SWEEP_FROM && t < SWEEP_TO ? Math.max(-2.6, Math.min(2.6, -v * 0.45)) : 0
  return { tip, high, low, top, lag }
}

const STRAW = '#dcae55'
const STRAW_DARK = '#b98a35'

/** ほうき: え と、はきぐち(毛先 が ゆかに ふれる) */
function Broom({ tip, top, lag }: { readonly tip: Pt; readonly top: Pt; readonly lag: number }) {
  const dx = top[0] - tip[0]
  const dy = top[1] - tip[1]
  const d = Math.hypot(dx, dy)
  const u: Pt = [dx / d, dy / d]
  const n: Pt = [-u[1], u[0]]
  const joint: Pt = [tip[0] + u[0] * 9, tip[1] + u[1] * 9]
  const foot: Pt = [tip[0] + lag, tip[1]]
  const corner = (k: number): Pt => [foot[0] + n[0] * k, foot[1] + n[1] * k]
  const neck = (k: number): Pt => [joint[0] + n[0] * k, joint[1] + n[1] * k]
  return (
    <g data-part="broom">
      <Tool kind="stick" end={top} tip={joint} width={1.7} />
      <path d={`M${xy(neck(-1.5))} L${xy(corner(-4.4))} Q${xy([foot[0] - u[0] * 0.8, foot[1] - u[1] * 0.8])} ${xy(corner(4.4))} L${xy(neck(1.5))} Z`} fill={STRAW} />
      <path d={`M${xy(neck(-0.5))} L${xy(corner(-1.4))} M${xy(neck(0.6))} L${xy(corner(1.6))} M${xy(neck(1.2))} L${xy(corner(3.2))}`} fill="none" stroke={STRAW_DARK} strokeWidth="0.5" strokeLinecap="round" />
      <path d={`M${xy(neck(-2))} L${xy(neck(2))}`} stroke="#c0503f" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  )
}

/* ───── 子ども ───── */

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 128, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const b = broomAt(t)
  const sweeping = t >= READY && t < SWEEP_TO + 0.2
  const push = t >= SWEEP_FROM && t < SWEEP_TO ? clamp01(-(tipX(t + 0.03) - tipX(t - 0.03)) / 0.5) : 0
  // ほうきを にぎる てまえ(右)の 手。もうひとつ(左)の 手 は うえの 手
  const carry = 1 - span(t, READY, READY + 0.4)
  const walkingPose = t < WALK_TO ? walking.pose : {}
  const right: Limb = { to: b.low }
  const left: Limb = t < READY ? mixLimb(walking.pose.leftArm ?? { swing: 4, bend: 8 }, { to: b.high }, 1 - carry) : { to: b.high }
  const face = t >= SWEEP_TO + 0.3 ? 'joy' : t >= SWEEP_TO - 0.2 ? 'smile' : t >= READY ? 'strain' : t >= NOTICE ? 'surprised' : t >= WALK_FROM ? 'sad' : 'normal'
  return {
    ...walking,
    x: walking.x,
    y: GROUND,
    look: LOOKS.girl,
    face,
    // ごみ(左)を 見る → 当番ふだ を 見上げる → ゆか を 見ながら はく
    gazeY: t < NOTICE ? 0.6 : t < READY ? -0.5 : 0.8,
    pose: { ...walkingPose, rightArm: right, leftArm: left, torso: sweeping ? 8 + push * 4 : t < SWEEP_FROM ? 3 : 0, head: sweeping ? 6 : 0 },
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + (sweeping ? push * 5 : 0),
    held: walking.x < 122 ? <Broom tip={b.tip} top={b.top} lag={b.lag} /> : undefined,
  }
}

const clamp01 = (n: number): number => Math.max(0, Math.min(1, n))

/* ───── 当番ふだ(1〜5画目) ───── */

function DutyBoard({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.75, backOut)
  return (
    <Layer scale={pop} origin={[27, 89]}>
      {/* うしろの あし(5画目)→ はしら(4画目)→ ふだ → 上の よこぼう(3画目) */}
      <Bone char={CHAR} n={5} color="#8c5b3c" width={2.6} />
      <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.2} />
      <rect x="11" y="43" width="33" height="22" rx="1.6" fill="#f7efd6" stroke="#a5764b" strokeWidth="1" />
      {/* ふだ の 絵: ほうき */}
      <path d="M36 47.4 L24.6 60" fill="none" stroke="#8c5b3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M24.8 56.4 L19.4 60.6 Q19 63.4 22 63 L27.4 60.4 Z" fill={STRAW} />
      <Bone char={CHAR} n={3} color="#a5764b" width={2.6} />
      <Bone char={CHAR} n={1} color="#e5463b" width={1.8} />
      <Bone char={CHAR} n={2} color="#e5463b" width={1.6} />
    </Layer>
  )
}

/* ───── ごみ・ほこり ───── */

type Scrap = { readonly x: number; readonly y: number; readonly kind: 'paper' | 'leaf' | 'dust'; readonly gap: number; readonly turn: number }
const SCRAPS: readonly Scrap[] = [
  { x: 56, y: 98.4, kind: 'paper', gap: 1.5, turn: 20 },
  { x: 52, y: 100.8, kind: 'leaf', gap: 2.4, turn: -30 },
  { x: 49.5, y: 97.8, kind: 'dust', gap: 3.2, turn: 0 },
  { x: 55, y: 102.4, kind: 'dust', gap: 4, turn: 0 },
  { x: 47.5, y: 100, kind: 'paper', gap: 2.8, turn: -15 },
  { x: 57.5, y: 100.2, kind: 'leaf', gap: 3.6, turn: 40 },
  { x: 53.5, y: 98.2, kind: 'paper', gap: 4.6, turn: 55 },
]

function ScrapDot({ s, x }: { readonly s: Scrap; readonly x: number }) {
  const spot = `translate(${x.toFixed(2)} ${s.y}) rotate(${s.turn})`
  if (s.kind === 'paper') return <rect x="-1.5" y="-1" width="3" height="2" rx="0.3" fill="#ffffff" stroke="#c9ccd4" strokeWidth="0.4" transform={spot} />
  if (s.kind === 'leaf') return <path d="M-1.8 0 Q0 -1.9 1.8 0 Q0 1.6 -1.8 0 Z" fill="#d89a3c" transform={spot} />
  return <ellipse cx="0" cy="0" rx="1.7" ry="1" fill="#b9ad9d" transform={spot} />
}

function Litter({ t }: SceneProps) {
  const reached = reachedX(t)
  const mound = span(reached, 58, 44, easeOut)
  const pop = span(t, 0.6, 1.1, backOut)
  return (
    <Layer opacity={span(t, 0.6, 0.9)} scale={pop} origin={[52, 99]}>
      {SCRAPS.map((s) => (
        <ScrapDot key={`${s.x}-${s.y}`} s={s} x={Math.min(s.x, reached - s.gap)} />
      ))}
      <ellipse cx="41" cy="99.6" rx={6.5 * mound} ry={2.8 * mound} fill="#b9ad9d" />
      <ellipse cx="40.4" cy="98.8" rx={4 * mound} ry={1.8 * mound} fill="#cfc5b6" />
    </Layer>
  )
}

/** はいた ところ が ぴかぴか(おわりの きらり) */
function Twinkle({ t }: SceneProps) {
  const spots: readonly (readonly [number, number, number])[] = [[56, 99, 0], [66, 101.5, 0.25], [50, 103, 0.5]]
  return (
    <>
      {spots.map(([x, y, delay]) => {
        const k = during(t, SWEEP_TO + 0.1 + delay, SWEEP_TO + 1.0 + delay, 0.25)
        if (k <= 0) return null
        const r = 2.6 * k
        return <path key={x} d={`M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`} fill="#fff7c2" stroke="#f2c94c" strokeWidth="0.4" />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const sweepingNow = t >= SWEEP_FROM && t < SWEEP_TO
  const b = broomAt(t)
  const pushing = sweepingNow && tipX(t + 0.03) < tipX(t - 0.03)
  // 3回の おし の たびに、ほこりが ふわっと たつ
  const puffP = pushing ? (t * 2.2) % 1 : 0
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={span(t, 0, 0.5)}>
          <Room floor={BASE_FLOOR} />
        </Layer>
        <DutyBoard t={t} />
        <Litter t={t} />
        <Person {...kid} />
        <Dust x={b.tip[0]} y={b.tip[1] - 0.5} p={puffP} reach={7} />
        <Sigh x={head[0] - 4} y={head[1] + 3} p={span(t, SIGH, SIGH + 0.7, easeOut)} show={during(t, SIGH, SIGH + 0.8, 0.2)} />
        <Notice x={head[0]} y={head[1]} r={5.2} show={during(t, NOTICE, NOTICE + 0.5, 0.1)} dir={-1} />
        <Sweat t={t} x={head[0] + 4} y={head[1] - 6} show={during(t, SWEEP_FROM + 0.5, SWEEP_TO, 0.3)} dir={1} />
        <Twinkle t={t} />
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
    { at: 0, label: 'きょうしつ が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'ほうきを もった 子が やってくる' },
    { at: SIGH, label: 'ゆかの ごみ を 見て ふう' },
    { at: NOTICE, label: '当番ふだ を 見て「はっ」', sound: 'pop' },
    { at: SWEEP_FROM, label: '力 いっぱい はきよせる' },
    { at: SWEEP_TO, label: 'ぴかぴかに なって にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '務 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
