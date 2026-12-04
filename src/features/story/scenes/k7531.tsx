/*
 * 由(ゆう): 田んぼの まんなかから、めが ぴょこんと 出た。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)  … 田んぼの 左の あぜ
 *   2画目(┐)  … 田んぼの おくの あぜ と 右の あぜ
 *   3画目(丨)  … 田んぼの まんなかから ぐんぐん のびた めの くき(てっぺんは くるんと まがる)
 *   4画目(一)  … 田んぼを 2つに わける まんなかの あぜ
 *   5画目(一)  … 田んぼの てまえの あぜ
 *
 * ながれ
 *   田んぼが できる → 子が たねを もって あるいてきて、まんなかへ ぽいっと なげる
 *   → なにも おきない。「ほんとに 出るかな?」と しんぱい。雨が ふって 田んぼに 水が しみる
 *   → 雨が やむと、たねから めが ぴょこんと 出て ぐんぐん のびる。子は びっくり、そして 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「由」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hills, LOOKS, Meadow, mixLimb, Notice, PALETTE, Person, personRig, Question, Rain, shade, Sweat, walk, type Expression } from '../sceneFigures'

const CHAR = '由'

/** くぎり の時間(秒) */
const PADDY = 0.9
const ARRIVE = 2.5
/** たねを なげる(ふりかぶり → はなす) */
const WIND = 2.8
const THROW = 3.1
const LAND = 3.8
/** 雨が ふる */
const RAIN_ON = 4.3
const RAIN_OFF = 6.1
/** めが 出る */
const SPROUT = 6.1
const GROWN = 7.3
const INK = 8.3
const DONE = 11.3
const DURATION = 12

const GROUND = 96
/** 子の こし の x(田んぼの 右の あぜの そと) */
const KID_X = 97
const KID_HEIGHT = 42
/** たねが おちる ところ(まんなかの くきの ねもと) */
const SEED_AT: readonly [number, number] = [54.4, 86]

const RIDGE = PALETTE.soil
const RIDGE_TOP = '#a9d27c'
const MUD = '#8a6a4a'
const STEM = PALETTE.leafDark

/** いねの なえを うえた ところ(まんなかの くきの 通り道は あけてある) */
const SEEDLINGS: readonly (readonly [number, number])[] = [
  [31, 60], [41, 59], [66, 58], [77, 57],
  [33, 82], [43, 81], [66, 80], [77, 79],
]

/** 田んぼ。あぜ(1・2・4・5画目)と、その なかの 水 */
function Paddy({ t, wet }: { readonly t: number; readonly wet: number }) {
  const rise = span(t, 0.1, PADDY, easeOut)
  if (rise <= 0) return null
  const water = wet
  return (
    <Layer opacity={rise} scaleY={0.8 + 0.2 * rise} origin={[54.5, 96]}>
      <ellipse cx="55" cy="95.5" rx="40" ry="3.2" fill="#000000" opacity="0.1" />
      {/* 田んぼの 水。はじめは どろ水(茶色)、雨が ふると 空の いろに すむ */}
      <path d="M23 47 L86 45 L83 90 L26 91 Z" fill={MUD} />
      <path d="M23 47 L86 45 L83 90 L26 91 Z" fill={PALETTE.paddyWater} opacity={water} />
      {/* 水面の きらり と、いねの なえ(まんなかの くきの そばは あける) */}
      <g stroke={PALETTE.waterLight} strokeWidth="0.9" strokeLinecap="round" opacity={0.35 + 0.4 * water}>
        <path d="M30 53 h6 M66 55 h7 M33 74 h6 M70 76 h6" />
      </g>
      {SEEDLINGS.map(([x, y]) => (
        <path key={`${x}:${y}`} d={`M${x} ${y} l-1.4 -3.2 M${x} ${y} l0 -3.8 M${x} ${y} l1.4 -3.2`} fill="none" stroke={PALETTE.leaf} strokeWidth="0.9" strokeLinecap="round" />
      ))}
      {/* あぜ: つちの うえに 草 */}
      {[1, 2, 4, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={RIDGE} width={6.2} />
      ))}
      {[1, 2, 4, 5].map((n) => (
        <Bone key={`l${n}`} char={CHAR} n={n} color={RIDGE_TOP} width={3.6} />
      ))}
      <Ripples t={t} />
    </Layer>
  )
}

/** たねが おちた ところに ひろがる 水の わ */
function Ripples({ t }: SceneProps) {
  const p = span(t, LAND, LAND + 1.1)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill="none" stroke={PALETTE.waterLight} strokeWidth="0.8" opacity={1 - p}>
      <ellipse cx={SEED_AT[0]} cy={SEED_AT[1] + 1} rx={2 + p * 9} ry={0.8 + p * 3} />
      <ellipse cx={SEED_AT[0]} cy={SEED_AT[1] + 1} rx={1 + p * 5} ry={0.4 + p * 1.6} />
    </g>
  )
}

/** めの 葉(ふたば)。ねもと が (0,0)。len は 長さ、angle は 画面の 角度 */
function Leaf({ x, y, angle, len, grow }: { readonly x: number; readonly y: number; readonly angle: number; readonly len: number; readonly grow: number }) {
  const g = Math.max(0, grow)
  if (g <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${g})`}>
      <path d={`M0 0 Q${len * 0.45} ${-len * 0.42} ${len} 0 Q${len * 0.45} ${len * 0.42} 0 0 Z`} fill={PALETTE.leaf} />
      <path d={`M0 0 Q${len * 0.5} ${len * 0.05} ${len * 0.92} 0 Q${len * 0.45} ${len * 0.42} 0 0 Z`} fill={PALETTE.leafDark} opacity="0.55" />
    </g>
  )
}

/** めの くき(3画目)。ねもと から 上へ ぐんぐん のびて、さいごに ふたばが ひらく */
function Sprout({ t }: SceneProps) {
  const up = span(t, SPROUT, GROWN, easeOut)
  if (up <= 0) return null
  const open = span(t, GROWN - 0.35, GROWN + 0.45, backOut)
  const sway = wave(t, 2.6) * 1.4 * span(t, GROWN, GROWN + 0.6)
  return (
    <Layer rotate={sway} origin={[54.4, 89]}>
      <Bone char={CHAR} n={3} color={STEM} width={4.2} from={1 - up} to={1} />
      <Bone char={CHAR} n={3} color={PALETTE.leaf} width={1.5} from={1 - up} to={1} opacity={0.7} />
      {/* ふたば: くきの てっぺんの すこし 下から 左右に ひらく */}
      <Leaf x={54.2} y={22} angle={-150} len={14} grow={open} />
      <Leaf x={54.4} y={25} angle={-28} len={15} grow={open} />
      {/* くきの ねもとに 小さな 葉 */}
      <Leaf x={54.4} y={80} angle={-155} len={7} grow={span(t, SPROUT + 0.5, SPROUT + 1.1, backOut)} />
      <Leaf x={54.4} y={80} angle={-25} len={7} grow={span(t, SPROUT + 0.5, SPROUT + 1.1, backOut)} />
    </Layer>
  )
}

/** 子の 手の 高さ・うでの かたち。たねを もつ → ふりかぶる → なげる → おろす */
function armAt(t: number) {
  const carry = { swing: 38, bend: 85 }
  const back = { swing: -40, bend: 55 }
  const out = { swing: 105, bend: 8 }
  const hang = { swing: 6, bend: 10 }
  if (t < WIND) return carry
  if (t < THROW) return mixLimb(carry, back, span(t, WIND, THROW, easeInOut))
  if (t < THROW + 0.3) return mixLimb(back, out, span(t, THROW, THROW + 0.3, easeOut))
  return mixLimb(out, hang, span(t, THROW + 0.5, THROW + 1.1, easeInOut))
}

function kidAt(t: number) {
  const w = walk(t, { from: 126, to: KID_X, start: 0.9, end: ARRIVE, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.36 })
  const surprise = span(t, SPROUT + 0.3, SPROUT + 0.55)
  const cheer = span(t, GROWN, GROWN + 0.5, easeOut)
  const looksUp = during(t, RAIN_ON, RAIN_OFF - 0.4, 0.4)
  const hop = Math.abs(wave(t - GROWN, 0.6)) * 3.2 * during(t, GROWN + 0.2, INK - 0.3, 0.15)
  const throwing = armAt(t)
  const moving = w.moving
  // よろこびの ばんざい(かたほうは くきを さす)
  const rightArm = t >= GROWN ? mixLimb(armAt(t), { swing: 125, bend: 6 + wave(t, 0.5) * 6 }, cheer) : moving ? (w.pose.rightArm ?? throwing) : throwing
  const leftArm = t >= SPROUT ? mixLimb({ swing: 6, bend: 10 }, { swing: 160, bend: 12 }, cheer) : (w.pose.leftArm ?? { swing: 6, bend: 10 })
  const head = -12 * looksUp + (t >= SPROUT ? -6 : 0) + (t >= LAND && t < RAIN_ON ? 5 : 0)
  const face: Expression = t < THROW ? 'normal' : t < RAIN_OFF ? (t < LAND + 0.4 ? 'smile' : 'worried') : t < SPROUT + 0.9 ? 'surprised' : 'joy'
  void surprise
  return {
    ...w,
    y: GROUND,
    lift: hop,
    face,
    pose: { ...(moving ? w.pose : {}), rightArm, leftArm, head, torso: t >= THROW && t < THROW + 0.3 ? 6 : 0 },
  } as const
}

/** たね。手に もっている → なげる → 田んぼに おちて 水に しずむ */
function Seed({ t, kid }: { readonly t: number; readonly kid: ReturnType<typeof kidAt> }) {
  if (t >= LAND + 0.3) return null
  const hold = personRig(kid).world.arms.right.end
  const flight = span(t, THROW + 0.15, LAND)
  const rel = flight <= 0 ? hold : [hold[0] + (SEED_AT[0] - hold[0]) * flight, hold[1] + (SEED_AT[1] - hold[1]) * flight - Math.sin(flight * Math.PI) * 26]
  const sink = span(t, LAND, LAND + 0.3)
  return <ellipse cx={rel[0]} cy={rel[1] + sink * 2} rx={1.5 * (1 - sink)} ry={1.1 * (1 - sink)} fill="#c9923e" stroke="#8a5f24" strokeWidth="0.4" transform={`rotate(${flight * 500} ${rel[0]} ${rel[1]})`} />
}

/** 雨雲。雨の あいだ だけ、田んぼの 上に 出る */
function RainCloud({ t }: SceneProps) {
  const show = during(t, RAIN_ON - 0.6, RAIN_OFF, 0.5)
  if (show <= 0) return null
  const drift = mix(t, RAIN_ON - 0.6, RAIN_OFF, -4, 4)
  return (
    <g opacity={show} transform={`translate(${54 + drift} 9)`}>
      <ellipse cx="-14" cy="3" rx="13" ry="6" fill="#8ea0b4" />
      <ellipse cx="14" cy="3" rx="14" ry="6.4" fill="#8ea0b4" />
      <ellipse cx="0" cy="-1" rx="17" ry="8.4" fill="#a3b3c5" />
      <ellipse cx="-3" cy="-3.6" rx="9" ry="3.8" fill="#b9c7d6" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const rain = during(t, RAIN_ON, RAIN_OFF, 0.5)
  const dark = during(t, RAIN_ON - 0.6, RAIN_OFF + 0.2, 0.6)
  const wet = span(t, RAIN_ON + 0.2, RAIN_OFF)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[13, 13]} overcast={dark} clouds={[[-4, 40, 0.9]]} />
        <Hills y={-4} color={shade(PALETTE.hill, 0.02)} />
        <Meadow tufts={[4, 100]} />
        <Paddy t={t} wet={wet} />
        <Sprout t={t} />
        <RainCloud t={t} />
        <Rain t={t} amount={rain} left={24} right={86} top={12} ground={72} />
        <Layer opacity={span(t, 0.8, 1.0)}>
          <Person {...kid} look={LOOKS.boy} />
          <Seed t={t} kid={kid} />
          <Sweat t={t} x={head[0] + 5} y={head[1] - 5} show={during(t, LAND + 0.6, RAIN_ON, 0.2)} dir={1} />
          <Question x={head[0] - 4} y={head[1] - 15} show={during(t, LAND + 0.5, RAIN_ON + 0.6, 0.25)} t={t} />
          <Notice x={head[0]} y={head[1]} r={5} show={during(t, SPROUT + 0.3, SPROUT + 1.1, 0.15)} dir={-1} />
        </Layer>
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
    { at: 0, label: '田んぼが できる', sound: 'pop' },
    { at: 1.2, label: '子が たねを もって あるいてくる' },
    { at: THROW, label: 'たねを まんなかへ ぽいっ', sound: 'pop' },
    { at: RAIN_ON, label: 'なにも 出ない…雨が ふってくる' },
    { at: SPROUT, label: '雨が やむと、めが ぴょこんと 出る', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '由 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
