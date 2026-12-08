/*
 * 阜(おか): つちを つみあげて、高い おか(つち山)を つくる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … おかの てっぺんに 生えた 小さな 若木(めばえ)
 *   2画目(丨)  … おかの 左の ふち
 *   3画目(コ)  … おかの てっぺんと 右の ふち
 *   4・5・6画目 … つちを かさねた ところの 3本の しま(だんだん つもった あと)
 *   7画目(一)  … おかの 下の どて(つち の だい。くさの はえた へり)
 *   8画目(丨)  … どてに 立てた 高さを はかる ぼう
 *
 * ながれ
 *   ひらたい ところに ちいさな つちの やま → 子が スコップを もって やってくる(こまった顔)
 *   → つちを ほって、えいっと 3回 なげあげる。そのたびに おかが 高くなる(あせ、ぐっと 力)
 *   → さいごの 1回で おかが 子の 背より ずっと 高く なる。てっぺんに めばえ → びっくり → 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「阜」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Dust, Hearts, Hills, LOOKS, mixLimb, PALETTE, Person, personRig, Sun, Sweat, Tool, walk, type Expression, type Point } from '../sceneFigures'

const CHAR = '阜'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const WALK_END = 1.7
/** スコップを つかんで ひきぬく */
const GRAB = 1.9
/** 3回の なげあげ の はじまり と 1回の ながさ */
const TOSS_AT = [2.6, 4.1, 5.6] as const
const TOSS_LEN = 1.5
/** なげた つち が おかに とどく ときこく(=はじまり + これ) */
const LAND = 1.55
/** スコップを つちに さして、手を はなす */
const PLANT = 7.2
const SPROUT = 7.4
const CHEER = 8.0
const INK = 8.6
const DONE = 11.3
const DURATION = 12

/** どて の 上(子 の 足もと)。7画目の すぐ 下 */
const TOP = 73
/** おかの 底 の 高さ(おか は ここから たつ) */
const FOOT = 72
/** 子の こし の x */
const KID_X = 17
const KID_HEIGHT = 44
/** なげあげた つち の おちる はば(おかの 左はし) */
const LAND_X = [40, 41, 43] as const
/** おかの 高さ(0〜1)。スコップで とどける ごとに あがる */
const LEVELS = [0.2, 0.5, 0.76, 1] as const
/** 下の ほうの 高さ(おか の てっぺん の y = FOOT - 53 * 高さ) */
const MOUND_RISE = 53

/** どて の 上で スコップ が 立っている ところ(先) */
const PLANTED: readonly [number, number] = [23, 66.5]

type ShovelKey = { readonly u: number; readonly tip: Point; readonly angle: number }
/** なげあげ 1回 の スコップ。angle は 先 から 手の ほう への むき(画面の 角度。0 = 右、90 = 下) */
const TOSS_KEYS: readonly ShovelKey[] = [
  { u: 0, tip: [27, 60], angle: 245 },
  { u: 0.4, tip: [26, 67.6], angle: 247 },
  { u: 0.55, tip: [26.5, 67.6], angle: 247 },
  { u: 0.95, tip: [29, 55], angle: 150 },
  { u: 1.15, tip: [33, 42], angle: 125 },
  { u: 1.5, tip: [27, 60], angle: 245 },
]
const SHOVEL_LEN = 19
const BLADE = 6

type Shovel = { readonly tip: Point; readonly angle: number; readonly loaded: boolean }

function lerpKey(a: ShovelKey, b: ShovelKey, k: number): { readonly tip: Point; readonly angle: number } {
  const e = easeInOut(k)
  return { tip: [a.tip[0] + (b.tip[0] - a.tip[0]) * e, a.tip[1] + (b.tip[1] - a.tip[1]) * e], angle: a.angle + (b.angle - a.angle) * e }
}

/** いま の スコップ。うえつけ → ひきぬく → 3回 なげる → また うえつける */
function shovelAt(t: number): Shovel {
  const planted = { tip: PLANTED, angle: 270 }
  const ready = TOSS_KEYS[0]
  if (t < TOSS_AT[0] - 0.5) return { ...planted, loaded: false }
  if (t < TOSS_AT[0]) return { ...lerpKey({ u: 0, ...planted }, ready, (t - (TOSS_AT[0] - 0.5)) / 0.5), loaded: false }
  const last = TOSS_AT[2] + TOSS_LEN
  if (t >= last) return { ...lerpKey(ready, { u: 0, ...planted }, span(t, last, PLANT)), loaded: false }
  const index = t < TOSS_AT[1] ? 0 : t < TOSS_AT[2] ? 1 : 2
  const u = t - TOSS_AT[index]
  const at = TOSS_KEYS.findIndex((key, i) => i < TOSS_KEYS.length - 1 && u >= key.u && u < TOSS_KEYS[i + 1].u)
  const a = TOSS_KEYS[at]
  const b = TOSS_KEYS[at + 1]
  return { ...lerpKey(a, b, (u - a.u) / (b.u - a.u)), loaded: u >= 0.5 && u < 1.15 }
}

function dirOf(angle: number): Point {
  const r = (angle * Math.PI) / 180
  return [Math.cos(r), Math.sin(r)]
}

/** おか の 高さ(0〜1)。つちが とどく と すこし ずつ あがる */
function moundLevel(t: number): number {
  const levels: readonly number[] = LEVELS
  return levels.reduce((level, value, i) => (i === 0 ? value : mix(t, TOSS_AT[i - 1] + LAND, TOSS_AT[i - 1] + LAND + 0.55, level, value, easeOut)), levels[0])
}

function Mound({ t }: SceneProps) {
  const h = moundLevel(t)
  const sprout = span(t, SPROUT - 0.2, SPROUT + 0.8, backOut)
  const sway = wave(t, 2.4) * 2
  return (
    <>
      <Layer scaleX={0.6 + 0.4 * h} scaleY={h} origin={[55, FOOT]}>
        <path d="M25 72 C28 58 31 40 32.4 23 Q32.8 19.6 37 19.4 L72 18.6 Q78 18.4 78.4 24 C79 40 81 58 86 72 Z" fill={PALETTE.soil} />
        <path d="M70 18.8 L72 18.6 Q78 18.4 78.4 24 C79 40 81 58 86 72 L66 72 C70 56 72 36 70 18.8 Z" fill={PALETTE.soilDark} opacity="0.28" />
        {/* つちを かさねた あと の しま */}
        {[4, 5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.soilDark} width={1.7} />
        ))}
      </Layer>
      {/* てっぺんの めばえ。1画目 と 同じ すじ(下 が ねもと) */}
      <Layer scale={sprout} origin={[47.9, 20.8]} rotate={sway}>
        <Bone char={CHAR} n={1} color={PALETTE.leafDark} width={2} />
        <ellipse cx="56.6" cy="9.6" rx="3.4" ry="1.9" fill={PALETTE.leaf} transform="rotate(-25 56.6 9.6)" />
        <ellipse cx="52" cy="12" rx="3" ry="1.7" fill={PALETTE.leafLight} transform="rotate(20 52 12)" />
      </Layer>
    </>
  )
}

/** どて(7画目 が ふち)。くさの へり と、つちの かべ */
function Bank() {
  return (
    <>
      <rect x="-2" y="70" width="113" height="42" fill={PALETTE.soil} />
      <rect x="-2" y="82" width="113" height="30" fill={PALETTE.soilDark} opacity="0.22" />
      <Bone char={CHAR} n={7} color={PALETTE.leaf} width={4.6} />
      <rect x="-2" y="70" width="113" height="2.2" fill={PALETTE.leaf} opacity="0.9" />
      <path d="M4 79 q2 -1.5 4 0 M30 88 q2 -1.5 4 0 M84 84 q2 -1.5 4 0 M100 94 q2 -1.5 4 0 M12 96 q2 -1.5 4 0" fill="none" stroke={PALETTE.soilDark} strokeWidth="1" strokeLinecap="round" />
    </>
  )
}

/** 高さを はかる ぼう(8画目)。目もり つき */
function MeasurePole() {
  return (
    <>
      <Bone char={CHAR} n={8} color={PALETTE.bark} width={4.4} />
      <path d="M50.4 66 h3 M50.4 76 h3 M50.4 86 h3 M50.4 96 h3" stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" />
    </>
  )
}

/** スコップ(さき の 小さな は と えは。えは 手 の ほう へ) */
function Blade({ shovel }: { readonly shovel: Shovel }) {
  const rotate = shovel.angle + 180
  return (
    <g transform={`translate(${shovel.tip[0]} ${shovel.tip[1]}) rotate(${rotate})`}>
      <path d={`M0 -1.1 L${BLADE * 0.35} -2.6 Q${BLADE} -2.8 ${BLADE} 0 Q${BLADE} 2.8 ${BLADE * 0.35} 2.6 L0 1.1 Z`} fill="#b8c0c8" />
      <path d={`M${BLADE * 0.4} -1 Q${BLADE * 0.8} -1.4 ${BLADE * 0.9} 0`} fill="none" stroke="#e6ecf0" strokeWidth="0.6" strokeLinecap="round" />
      {shovel.loaded && <ellipse cx={BLADE * 0.5} cy={-1.8} rx={BLADE * 0.5} ry="1.7" fill={PALETTE.soil} />}
    </g>
  )
}

/** なげた つち。スコップ から おかの てっぺんへ ほうりなげ、5つぶ ずつ ずらして とぶ */
function Clods({ t }: SceneProps) {
  return (
    <>
      {TOSS_AT.flatMap((start, i) => {
        const release = start + 1.15
        const land = start + LAND
        if (t < release || t > land + 0.5) return null
        const before = LEVELS[i]
        const topY = FOOT - MOUND_RISE * before
        return [0, 1, 2, 3, 4].map((n) => {
          const p = span(t, release + n * 0.025, land - 0.12 + n * 0.025, easeOut)
          if (p <= 0 || p >= 1) return null
          const x0 = 36.4
          const y0 = 37.1
          const x1 = LAND_X[i] + (n - 2) * 1.8
          const y1 = topY + 1 - (n % 2) * 1.2
          const x = x0 + (x1 - x0) * p
          const y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 7
          return <circle key={`${i}:${n}`} cx={x} cy={y} r={1.1 + (n % 3) * 0.35} fill={n % 2 ? PALETTE.soil : PALETTE.soilDark} />
        })
      })}
      {TOSS_AT.map((start, i) => {
        const topY = FOOT - MOUND_RISE * LEVELS[i]
        return <Dust key={start} x={LAND_X[i]} y={topY + 1.5} p={span(t, start + LAND, start + LAND + 0.55)} reach={5} />
      })}
    </>
  )
}

function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT })
  const shovel = shovelAt(t)
  const toHand = dirOf(shovel.angle)
  const grip = (d: number): Point => [shovel.tip[0] + toHand[0] * d, shovel.tip[1] + toHand[1] * d]
  const right = grip(SHOVEL_LEN * 0.88)
  const left = grip(9)
  const holding = t >= GRAB && t < PLANT + 0.5
  const grab = span(t, WALK_END + 0.05, GRAB + 0.15, easeInOut)
  const release = span(t, PLANT + 0.2, PLANT + 0.7, easeInOut)
  const idle = { swing: 3, bend: 8 }
  // うで: あるく → スコップを つかむ → もつ → はなして ばんざい
  const hold = { right: mixLimb(w.pose.rightArm ?? idle, { to: right }, grab), left: mixLimb(w.pose.leftArm ?? idle, { to: left }, grab) }
  const cheer = { right: mixLimb({ to: right }, { swing: 118, bend: 10 }, release), left: mixLimb({ to: left }, { swing: 118, bend: 10 }, release) }
  const arms = release > 0 ? cheer : hold
  const digging = t >= TOSS_AT[0] && t < TOSS_AT[2] + TOSS_LEN
  const dip = digging ? Math.max(0, Math.sin((((t - TOSS_AT[0]) % TOSS_LEN) / TOSS_LEN) * Math.PI)) * 8 : 0
  const face: Expression = t < TOSS_AT[0] ? 'worried' : t < PLANT ? 'strain' : t < CHEER ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - CHEER, 0.55)) * 2.6 * during(t, CHEER, INK + 0.2, 0.15)
  const person = { ...w, y: TOP, look: LOOKS.boy, face, lift: hop, pose: { ...w.pose, rightArm: arms.right, leftArm: arms.left, torso: dip } }
  const head = personRig({ ...person, build: 'child' }).world.head
  const tool = holding && release <= 0
  return (
    <>
      {/* スコップ: 子の まえ に ある とき は はじめから 立てて おく(手 が とどく まで) */}
      {!tool && release <= 0 && <Blade shovel={shovel} />}
      {!tool && release <= 0 && <Tool kind="stick" end={[shovel.tip[0] + toHand[0] * SHOVEL_LEN, shovel.tip[1] + toHand[1] * SHOVEL_LEN]} tip={shovel.tip} />}
      {release > 0 && <PlantedShovel />}
      <Person {...person} tools={tool ? { right: { kind: 'stick', tip: shovel.tip, length: SHOVEL_LEN } } : undefined} />
      {tool && <Blade shovel={shovel} />}
      <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, TOSS_AT[0] + 0.6, PLANT, 0.3)} />
      <Hearts t={t} x={head[0] + 6} y={head[1] - 8} show={during(t, CHEER + 0.3, INK, 0.3)} />
    </>
  )
}

/** うえつけた スコップ(はなした あと) */
function PlantedShovel() {
  const shovel: Shovel = { tip: PLANTED, angle: 270, loaded: false }
  return (
    <>
      <Blade shovel={shovel} />
      <Tool kind="stick" end={[PLANTED[0], PLANTED[1] - SHOVEL_LEN]} tip={PLANTED} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flight = span(t, 2.5, 6.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={98} y={12} r={5.4} />
        <Hills />
        <Clouds t={t} at={[[80, 6, 0.7]]} speed={1} />
        <Bank />
        <Mound t={t} />
        <MeasurePole />
        <Clods t={t} />
        <Kid t={t} />
        {flight > 0 && flight < 1 && <Bird x={116 - flight * 130} y={9 + Math.sin(flight * 7) * 1.4} t={t} flying facing="left" size={0.9} />}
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
    { at: 0, label: 'ひらたい ところに ちいさな つちの やま', sound: 'pop' },
    { at: WALK_START, label: '子が スコップを もって やってくる' },
    { at: TOSS_AT[0], label: 'つちを ほって、えいっと なげあげる', sound: 'pop' },
    { at: TOSS_AT[1], label: 'つちが かさなって、おかが 高くなる' },
    { at: SPROUT, label: 'てっぺんに めばえ。大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '阜 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
