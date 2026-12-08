/*
 * 埼(さい): かわの ほとりで、子が スコップで つちを つみあげて、つちの おかが ぐっと つきでる。
 *
 * ほね(画と絵の対応)
 *   土(1〜3画目) … 左の つちの おか。3画目(ノ)は おかの 左がわの なだらかな のぼりざか
 *                   (1・2画目の 点や 線は、絵には とくに 作らない。字は <Ink> が 書く)
 *   奇(4〜11画目) … 右がわ。子・スコップ・かわ が ならぶ ところ(字の 画は <Ink> が 書く)
 *
 * ながれ
 *   かわの ほとり。子が スコップを かついで あるいてきて、たいらな 岸を 見て「?」と かんがえる
 *   → つちを ほって、えいっ と なげる。1かい ごとに おかが 少しずつ もりあがる(あせ・つちけむり)
 *   → おかが ぐっと たかく つきでて、子は 大よろこび → ほね が ひかって、絵が うすくなり、字「埼」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, shade, Question, River, Sweat, Tool, walk, type PersonProps, type Point } from '../sceneFigures'

const CHAR = '埼'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const WALK_END = 2.0
/** 「?」と かんがえる */
const THINK = 2.0
/** ほりはじめる */
const DIG = 3.4
/** 1かい(ほる → すくう → なげる)の 長さ と 回数 */
const CYCLE = 0.95
const CYCLES = 4
const DIG_END = DIG + CYCLE * CYCLES
const INK = 8.2
const DONE = 11.0
const DURATION = 11.6

/** 草の 地面(めん) の はじまり。子の 足もと と おかの すそ */
const MEADOW = 82
const FEET = 87
const CHILD_X = 58
/** おかの すその y・まんなかの x・さいごの たかさ */
const MOUND_BASE = 88
const MOUND_X = 25
const MOUND_H = 31

/** おかの たかさ。なげた つちが おちる ごとに、ぽん と 1だん ふえる */
function moundHeight(t: number): number {
  let total = 0
  for (let k = 0; k < CYCLES; k += 1) {
    total += span(t, DIG + k * CYCLE + 0.74, DIG + k * CYCLE + 0.92, easeOut) * (MOUND_H / CYCLES)
  }
  return total
}

/** つちの おか。ひなた(左) と かげ(右) の 2いろ */
function Mound({ h, pop }: { readonly h: number; readonly pop: number }) {
  if (h <= 0.05) return null
  const top = MOUND_BASE - h
  const w = 12 + h * 0.3
  const l = MOUND_X - w
  const r = MOUND_X + w
  const body = `M${l} ${MOUND_BASE} C${l + w * 0.55} ${MOUND_BASE} ${MOUND_X - w * 0.38} ${top + 1} ${MOUND_X} ${top} C${MOUND_X + w * 0.4} ${top + 1} ${r - w * 0.55} ${MOUND_BASE} ${r} ${MOUND_BASE} Z`
  const lit = `M${l + 2} ${MOUND_BASE - 0.4} C${l + w * 0.6} ${MOUND_BASE - 1} ${MOUND_X - w * 0.4} ${top + 2.4} ${MOUND_X - 1} ${top + 1} C${MOUND_X - w * 0.5} ${top + h * 0.42} ${l + w * 0.5} ${MOUND_BASE - h * 0.25} ${l + 2} ${MOUND_BASE - 0.4} Z`
  return (
    <Layer scaleY={1 + pop * 0.05} origin={[MOUND_X, MOUND_BASE]}>
      <ellipse cx={MOUND_X + 2} cy={MOUND_BASE + 0.5} rx={w + 3} ry="2.2" fill="#000000" opacity="0.1" />
      <path d={body} fill={PALETTE.soil} />
      <path d={lit} fill={shade(PALETTE.soil, -0.18)} />
      <path d={`M${MOUND_X + 6} ${MOUND_BASE - h * 0.35} q2 -1.4 4 0 M${MOUND_X - 6} ${MOUND_BASE - h * 0.2} q2 -1.2 3.6 0`} fill="none" stroke={PALETTE.soilDark} strokeWidth="1" strokeLinecap="round" opacity="0.7" />
    </Layer>
  )
}

/** 1かいぶんの うごき(0〜1)の きほん の かたち。手 と スコップの さき */
type Shape = { readonly hand: Point; readonly tip: Point }

const READY: Shape = { hand: [48, 66], tip: [40, 56] }
const STAB: Shape = { hand: [49, 70], tip: [43, 88] }
const LOAD: Shape = { hand: [48, 66], tip: [40, 77] }
const TOSS: Shape = { hand: [45, 60], tip: [33, 57] }

function lerpShape(a: Shape, b: Shape, k: number): Shape {
  return {
    hand: [mix(k, 0, 1, a.hand[0], b.hand[0]), mix(k, 0, 1, a.hand[1], b.hand[1])],
    tip: [mix(k, 0, 1, a.tip[0], b.tip[0]), mix(k, 0, 1, a.tip[1], b.tip[1])],
  }
}

/** 1かい の 中で、いま どの かたちか(u は 0〜1) */
function shapeAt(u: number): Shape {
  if (u < 0.3) return lerpShape(READY, STAB, easeInOut(u / 0.3))
  if (u < 0.42) return STAB
  if (u < 0.62) return lerpShape(STAB, LOAD, easeInOut((u - 0.42) / 0.2))
  if (u < 0.74) return lerpShape(LOAD, TOSS, easeOut((u - 0.62) / 0.12))
  return lerpShape(TOSS, READY, easeInOut((u - 0.74) / 0.26))
}

/** 子の いま の 手・スコップ・かっこう */
function childAt(t: number): { readonly props: PersonProps; readonly shape: Shape; readonly carrying: boolean; readonly cheer: number } {
  const w = walk(t, { from: 124, to: CHILD_X, start: WALK_START, end: WALK_END, build: 'child', height: 44, armSwing: 14 })
  const carryArm = { swing: 20, bend: 26 }
  const carry = personRig({ ...w, y: FEET, pose: { ...w.pose, rightArm: carryArm } }).world.arms.right.end
  const hung: Shape = { hand: carry, tip: [carry[0] - 5, carry[1] + 13] }
  const digging = t >= DIG - 0.5
  const k = Math.min(Math.max((t - DIG) / CYCLE, 0), CYCLES)
  const cycle = Math.min(Math.floor(k), CYCLES - 1)
  const u = k >= CYCLES ? 1 : k - cycle
  const ready = t < DIG ? lerpShape(hung, READY, easeInOut(span(t, DIG - 0.5, DIG))) : shapeAt(u)
  const shape = digging ? ready : hung
  const cheer = span(t, DIG_END + 0.15, DIG_END + 0.7, easeOut)
  const lean = t >= DIG && t < DIG_END ? 5 + 5 * Math.sin(u * Math.PI * 2) : 0
  const handLeft: Point = [shape.hand[0] + (shape.tip[0] - shape.hand[0]) * 0.32, shape.hand[1] + (shape.tip[1] - shape.hand[1]) * 0.32]
  const tired = t > DIG + CYCLE * 2 && t < DIG_END
  const face = t < THINK ? 'normal' : t < DIG ? 'worried' : cheer > 0.2 ? 'joy' : tired ? 'strain' : 'smile'
  const walking = t < WALK_END
  const rightArm = walking ? carryArm : mixLimb({ to: shape.hand }, { swing: 142, bend: 0 }, cheer)
  const leftArm = walking ? w.pose.leftArm : mixLimb({ to: handLeft }, { swing: 150, bend: 0 }, cheer)
  const hop = cheer >= 1 ? Math.abs(wave(t - DIG_END, 0.55)) * 2.6 * during(t, DIG_END + 0.7, INK - 0.3, 0.2) : 0
  const props: PersonProps = {
    ...w,
    y: FEET,
    look: LOOKS.boy,
    face,
    gazeY: t < THINK ? 0 : t < DIG ? 0.4 : 0.7,
    lift: hop,
    pose: { ...w.pose, rightArm, leftArm, torso: lean * (1 - cheer), head: t < DIG ? 3 : 8 * (1 - cheer) },
  }
  return { props, shape, carrying: cheer < 1, cheer }
}

/** スコップ。さき(はば広の いた)は うごき の むき に そろえる。つちを のせる ときは 小もり */
function Shovel({ hand, tip, soil }: { readonly hand: Point; readonly tip: Point; readonly soil: number }) {
  const angle = (Math.atan2(tip[1] - hand[1], tip[0] - hand[0]) * 180) / Math.PI - 90
  return (
    <>
      <Tool kind="stick" end={hand} tip={tip} width={1.1} ink="#9a7452" />
      <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`}>
        <path d="M-2.3 -0.4 L2.3 -0.4 Q3 3.4 0 5 Q-3 3.4 -2.3 -0.4 Z" fill="#9aa5b1" />
        <path d="M-1.4 0.4 L-0.4 0.4 Q-0.8 2.8 -0.4 3.8 Q-1.5 2.6 -1.4 0.4 Z" fill="#cdd5dd" />
        {soil > 0 && <path d="M-2.1 -0.4 Q-1.8 -3 0 -3.2 Q1.8 -3 2.1 -0.4 Z" fill={PALETTE.soil} />}
      </g>
    </>
  )
}

/** なげた つち。スコップの さきから おかの てっぺんへ、ほうぶつせん を えがく */
function ThrownSoil({ t, h }: { readonly t: number; readonly h: number }) {
  return (
    <>
      {Array.from({ length: CYCLES }, (_, k) => {
        const start = DIG + k * CYCLE + 0.74
        const p = span(t, start, start + 0.18)
        if (p <= 0 || p >= 1) return null
        const x = mix(p, 0, 1, TOSS.tip[0], MOUND_X + 3)
        const y = mix(p, 0, 1, TOSS.tip[1], MOUND_BASE - h) - Math.sin(p * Math.PI) * 9
        return (
          <g key={k}>
            <circle cx={x} cy={y} r="2" fill={PALETTE.soil} />
            <circle cx={x + 2.6} cy={y + 1.2} r="1.1" fill={PALETTE.soilDark} />
            <circle cx={x - 2.2} cy={y + 1.6} r="0.9" fill={PALETTE.soil} />
          </g>
        )
      })}
    </>
  )
}

/** ほった あな(足もとの 前)。ほる ごとに 大きくなる */
function Hole({ t }: { readonly t: number }) {
  const grow = span(t, DIG + 0.3, DIG_END, easeOut)
  if (grow <= 0) return null
  return (
    <>
      <ellipse cx="44" cy="88.4" rx={1.5 + grow * 4.6} ry={0.6 + grow * 1.1} fill={PALETTE.soilDark} />
      <ellipse cx="44" cy="88" rx={1 + grow * 3.4} ry={0.4 + grow * 0.7} fill="#4a321f" />
    </>
  )
}

/** そらを 小鳥が よこぎる。しずかな ほとりに 少しだけ にぎやかさ を 足す */
function Songbird({ t }: SceneProps) {
  const p = span(t, 4.2, 9.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={126 - p * 150} y={22 + Math.sin(p * 6) * 3} t={t} flying facing="left" size={1} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const child = childAt(t)
  const h = moundHeight(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const head = personRig(child.props).world.head
  const soilOn = (() => {
    // スコップに つちが のっている あいだ
    const k = Math.min(Math.max((t - DIG) / CYCLE, 0), CYCLES)
    const u = k - Math.floor(Math.min(k, CYCLES - 1))
    return t >= DIG && t < DIG_END && u > 0.42 && u < 0.76 ? 1 : 0
  })()
  const landed = Array.from({ length: CYCLES }, (_, k) => span(t, DIG + k * CYCLE + 0.92, DIG + k * CYCLE + 1.4))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={MEADOW} tufts={[6, 72, 100]} />
        <River t={t} y={93} width={8} />
        <Hole t={t} />
        <Mound h={h} pop={Math.sin(Math.min(1, (h % (MOUND_H / CYCLES)) / (MOUND_H / CYCLES)) * Math.PI)} />
        <ThrownSoil t={t} h={h} />
        {landed.map((p, k) => (
          <Dust key={k} x={MOUND_X} y={MOUND_BASE - h + 1} p={p} reach={6} />
        ))}
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.2)}>
          <Person {...child.props} tools={undefined} />
          {child.carrying ? <Shovel hand={child.shape.hand} tip={child.shape.tip} soil={soilOn} /> : <Shovel hand={STAB.hand} tip={STAB.tip} soil={0} />}
          <Question x={head[0] + 6} y={head[1] - 9} show={during(t, THINK + 0.1, DIG - 0.1, 0.2)} t={t} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 2} show={during(t, DIG + CYCLE * 2, DIG_END, 0.2)} dir={1} />
        </Layer>
        <Songbird t={t} />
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
    { at: 0, label: 'かわの ほとり', sound: 'pop' },
    { at: WALK_START, label: 'スコップを かついだ 子が あるいてくる' },
    { at: THINK, label: 'たいらな 岸を 見て「?」', sound: 'pop' },
    { at: DIG, label: 'つちを ほって えいっ と なげる' },
    { at: DIG + CYCLE * 2, label: 'おかが もりあがる' },
    { at: DIG_END + 0.15, label: 'ぐっと つきでた つちの おか。大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '埼 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
