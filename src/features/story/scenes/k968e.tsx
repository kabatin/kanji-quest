/*
 * 階(かい・きざはし): おかに 土の だんが ならぶ。かいだんを のぼる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(阝) … おか。土が だんだんに つみあがった おかの 左がわ(だんの かべ)
 *   4〜8画目(比) … ならんだ 土の だん(ならんで ふえていく かたち)
 *   9〜12画目(白) … いちばん上の だん(のぼりきった ところ)。てっぺんで 子どもが 立つ
 *   (字と ぴったり 重ならなくても、おか → ならぶ だん → 上、という 場所 の むき は そろえた)
 *
 * ながれ
 *   おかに 土の だんが 1だん ずつ ならぶ → 男の子が おかを 見上げて「たかいなあ」
 *   → とん、とん、と だんを のぼる(汗) → てっぺんに ついて、ばんざい(景色が ひろがる)
 *   → ほね が ひかって、絵が うすくなり、字「階」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk } from '../sceneFigures'

const CHAR = '階'

/** くぎり の時間(秒) */
const LOOK_UP = 1.7
const INK = 7.9
const DONE = 10.6
const DURATION = 11.3

const GROUND = 96
const HEIGHT = 44
/** 土の だん の高さ(1だん) */
const RISE = 14

/** 土の だん。x の はんい と 上面 の y */
const STEPS = [
  { from: 22, to: 44, top: GROUND - RISE },
  { from: 44, to: 64, top: GROUND - RISE * 2 },
  { from: 64, to: 112, top: GROUND - RISE * 3 },
] as const

/** 子どもが のぼる 4つの あるき(だんの へりを こえる ところ で 次の あるき に うつる)。ちゅうかん で 一息 */
const CLIMBS = [
  { from: 12, to: 34, start: 2.2, end: 3.3 },
  { from: 34, to: 54, start: 3.8, end: 4.7 },
  { from: 54, to: 74, start: 5.2, end: 6.1 },
  { from: 74, to: 94, start: 6.6, end: 7.3 },
] as const
const TOP_AT = CLIMBS[CLIMBS.length - 1].end

const SOIL = '#b98a5c'
const SOIL_DARK = '#9a6e45'

/** x に おうじた 足もと の 高さ。だんの へり の 手前 3 から 上り はじめる(なめらかに) */
function footY(x: number): number {
  const lift = STEPS.reduce((sum, step) => sum + RISE * span(x, step.from - 3, step.from + 1, easeInOut), 0)
  return GROUND - lift
}

/** 土の だん 1つ。下から ぽこっと もりあがる */
function EarthStep({ t, index }: { readonly t: number; readonly index: number }) {
  const step = STEPS[index]
  const grow = span(t, 0.15 + index * 0.4, 0.75 + index * 0.4, backOut)
  const width = step.to - step.from
  return (
    <Layer scaleY={Math.max(0, grow)} origin={[step.from + width / 2, GROUND + 1]}>
      <rect x={step.from} y={step.top} width={width} height={GROUND + 1 - step.top} rx="2" fill={SOIL} />
      {/* 土の つぶ(かげ) */}
      <rect x={step.from} y={step.top + 4} width={width} height="2" fill={SOIL_DARK} opacity="0.55" />
      <circle cx={step.from + width * 0.3} cy={step.top + 10} r="1.1" fill={SOIL_DARK} />
      <circle cx={step.from + width * 0.7} cy={step.top + 8} r="0.9" fill={SOIL_DARK} />
      {/* だん の 上の 草 */}
      <rect x={step.from} y={step.top - 1.4} width={width} height="3" rx="1.5" fill={PALETTE.leaf} />
    </Layer>
  )
}

/** 土の おか(だんの うしろに そびえる 大きな おか。だんは おかを きざんで つくった) */
function HillWall({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, easeOut)
  return (
    <Layer scaleY={grow} origin={[80, GROUND]}>
      <path d="M30 97 L30 70 Q38 36 70 30 Q104 26 112 34 L112 97 Z" fill={SOIL_DARK} opacity="0.55" />
      <path d="M44 62 q6 -14 20 -20" fill="none" stroke={PALETTE.leaf} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </Layer>
  )
}

/** のぼる あいだ の 子どもの ようす(場所・かっこう・顔) */
function kidAt(t: number) {
  const active = [...CLIMBS].reverse().find((c) => t >= c.start) ?? CLIMBS[0]
  const w = walk(t, { ...active, build: 'child', height: HEIGHT, armSwing: 14, step: HEIGHT * 0.3 })
  const y = footY(w.x)
  const top = span(t, TOP_AT, TOP_AT + 0.5, easeOut)
  // ばんざい: うでを 顔の まえ に かぶせず、斜め上へ ひらく
  const cheerLeft = { swing: 125, bend: 12 }
  const cheerRight = { swing: 140, bend: 8 }
  const pose = {
    ...w.pose,
    leftArm: mixLimb(w.pose.leftArm ?? { swing: 0, bend: 0 }, cheerLeft, top),
    rightArm: mixLimb(w.pose.rightArm ?? { swing: 0, bend: 0 }, cheerRight, top),
  }
  const climbing = t >= CLIMBS[0].start && t < TOP_AT
  const face = t < LOOK_UP + 0.9 ? 'worried' : t >= TOP_AT ? 'joy' : climbing ? 'strain' : 'smile'
  // ふみだす まえに てっぺんを 見上げる(目線は うえ)
  const gazeY = t < CLIMBS[0].start ? -1 : 0
  // てっぺんで ぴょん と はずむ
  const hop = Math.abs(Math.sin(span(t, TOP_AT + 0.2, TOP_AT + 1.0) * Math.PI * 2)) * 3 * (t >= TOP_AT + 0.2 ? 1 : 0)
  const jump = t >= TOP_AT + 0.2 && t < TOP_AT + 1.0 ? hop : 0
  return { ...w, y, pose, face, gazeY, lift: jump } as const
}

/** てっぺんで 見える とおくの 小鳥(ならんで とぶ) */
function Flock({ t }: SceneProps) {
  const p = span(t, TOP_AT - 0.3, INK + 0.3)
  if (p <= 0) return null
  return (
    <>
      <Bird x={70 - p * 40} y={24 + Math.sin(p * 5) * 2} t={t} flying size={0.9} />
      <Bird x={80 - p * 40} y={31 + Math.sin(p * 5 + 1) * 2} t={t} flying size={0.7} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <HillWall t={t} />
        {STEPS.map((_, i) => (
          <EarthStep key={i} t={t} index={i} />
        ))}
        <Layer opacity={span(t, 1.0, 1.4)}>
          <Person {...kid} look={LOOKS.boy} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, 3.0, 6.9, 0.3) * (wave(t, 2.2) > -0.3 ? 1 : 0.6)} />
        </Layer>
        <Flock t={t} />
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
    { at: 0, label: 'おかに 土の だんが ならぶ', sound: 'pop' },
    { at: LOOK_UP, label: '男の子が 見上げる' },
    { at: CLIMBS[0].start, label: 'とん、とん、と のぼる', sound: 'pop' },
    { at: TOP_AT, label: 'てっぺんに ついた!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '階 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
