/*
 * 豊(ゆたか): あきの おまつり。足の ついた 大きな おさらに、子が くだものを つぎつぎ のせて やまもりに する。
 *
 * ほね(画と絵の対応)
 *   曲(1〜6画目) … おさらの 上に つみあがった くだもの の やま(絵の ほね は とくに 作らない。字の画は <Ink> が書く)
 *   7画目(一)    … おさら の ふち(いちばん 上の 横長い 板)
 *   8〜10画目    … おさら の 台(つつ の かたち)
 *   11・12画目   … 台の 足(ハの字に ひらく)
 *   13画目(一)   … 足を のせた 地面の 板
 *
 * ながれ
 *   足つきの おさらが ぽん と 立つ → 子が かごを 見つけて かけてくる
 *   → かごから くだものを とり、おさらの うえへ ぽーん ぽーん と なげあげる(だんだん やまに なる)
 *   → かごは からっぽ、おさらは やまもり。子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「豊」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Clouds, mixLimb, PALETTE, Person, personRig, shade, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '豊'

/** くぎり の時間(秒) */
const RUN_START = 0.7
const RUN_END = 2.0
/** 1つめを なげあげる 時刻 と、なげる ごとの あいだ */
const FIRST = 2.5
const GAP = 0.34
const FLIGHT = 0.55
const INK = 8.0
const DONE = 11.0
const DURATION = 12

const GROUND = 96
const CHILD_X = 11
const CHILD_H = 44
const BASKET_X = 22
const BASKET_W = 12
/** かごの まんなか の y(地面 に おく: 高さ の 半分 だけ 上) */
const BASKET_Y = GROUND - (BASKET_W * 0.62) / 2

/** なげあげる とき の 手の 高さ と、かご の 中へ のばす 手先 */
const HAND_UP: readonly [number, number] = [29, 41]
const HAND_BASKET: readonly [number, number] = [BASKET_X - 1, 87]

/** くだもの の やま の ならび。したの だん から、ひだり から じゅんに のる */
const FRUIT_R = 5.6
const SLOTS: readonly (readonly [number, number])[] = [
  [31, 48.4], [43, 48.4], [55, 48.4], [67, 48.4], [79, 48.4],
  [37, 37.6], [49, 37.6], [61, 37.6], [73, 37.6],
  [43, 26.8], [55, 26.8], [67, 26.8],
  [49, 16], [61, 16],
]
const FRUIT_COLORS = ['#e5484d', '#f59e3f', '#8e5bc4', '#b6d94c'] as const
const fruitColor = (i: number) => FRUIT_COLORS[i % FRUIT_COLORS.length]
const releaseAt = (i: number) => FIRST + i * GAP
const LAST = releaseAt(SLOTS.length - 1)
/** やま が できて、よろこぶ */
const CHEER = LAST + FLIGHT

/** 足つきの おさら。下から ぽん と 立つ */
function Stand({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  return (
    <>
      <ellipse cx="54" cy="98" rx={44 * rise} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} scaleX={0.8 + 0.2 * rise} origin={[54, 96.5]}>
        {/* 台の つつ(8〜10画目の ふち が これを かこむ) */}
        <path d="M33 65 H73 L72.5 80.5 H33.5 Z" fill="#d9ab74" />
        <Bone char={CHAR} n={8} color="#8c5b3c" width={2.4} />
        <Bone char={CHAR} n={9} color="#8c5b3c" width={2.4} />
        <Bone char={CHAR} n={10} color="#8c5b3c" width={2.4} />
        <Bone char={CHAR} n={11} color={PALETTE.bark} width={4.6} />
        <Bone char={CHAR} n={12} color={PALETTE.bark} width={4.6} />
        <Bone char={CHAR} n={13} color={PALETTE.barkDark} width={3.2} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={4.6} />
        {/* おさら の ふち の ひかり */}
        <path d="M21 53.6 Q54 52.4 88 53.4" fill="none" stroke="#f2cf9c" strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
      </Layer>
    </>
  )
}

/** くだもの 1こ。ヘタ と ひかり つき(x, y は まんなか) */
function Fruit({ x, y, r, color }: { readonly x: number; readonly y: number; readonly r: number; readonly color: string }) {
  if (r <= 0) return null
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} />
      <path d={`M${x - r * 0.75} ${y + r * 0.35} Q${x} ${y + r * 1.15} ${x + r * 0.75} ${y + r * 0.35} Q${x} ${y + r * 0.8} ${x - r * 0.75} ${y + r * 0.35} Z`} fill={shade(color, 0.22)} />
      <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#ffffff" opacity="0.5" />
      <path d={`M${x} ${y - r * 0.9} q${r * 0.1} ${-r * 0.35} ${r * 0.3} ${-r * 0.5}`} fill="none" stroke={PALETTE.barkDark} strokeWidth={r * 0.14} strokeLinecap="round" />
    </g>
  )
}

/** 子の うで の 動き(つかむ → なげあげる を くりかえす)。0〜1 の どこ か を わたす */
function childAt(t: number): PersonProps {
  const run = walk(t, { from: -18, to: CHILD_X, start: RUN_START, end: RUN_END, build: 'child', height: CHILD_H, step: CHILD_H * 0.42 })
  const hang = { swing: 4, bend: 8 }
  const cycleStart = FIRST - GAP
  const toss = t >= cycleStart && t <= LAST
  const ph = toss ? ((t - cycleStart) / GAP) % 1 : 0
  const grab = { to: HAND_BASKET } as const
  const up = { to: HAND_UP } as const
  const handsDown = mixLimb(hang, up, span(t, cycleStart - 0.45, cycleStart, easeInOut))
  let arm = handsDown
  if (toss) arm = ph < 0.5 ? mixLimb(up, grab, easeInOut(ph / 0.5)) : mixLimb(grab, up, easeInOut((ph - 0.5) / 0.5))
  else if (t > LAST) arm = mixLimb(up, { swing: 160, bend: 12 }, span(t, LAST, LAST + 0.5, easeOut))
  // かごへ のばす とき だけ、からだを まえに かがめる
  const bow = toss ? 30 * Math.sin(ph * Math.PI) : 0
  const cheer = during(t, CHEER, INK - 0.3, 0.2)
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 3 * cheer
  const face = t < RUN_END ? 'normal' : t > LAST ? 'joy' : 'smile'
  // よろこぶ とき は 正面を むいて、りょうてを ひろげて ばんざい(よこむき だと うでが 顔に かさなる)
  const banzai = span(t, LAST, LAST + 0.5, easeOut)
  const cheering = t > LAST + 0.3
  const wide = mixLimb(hang, { swing: 150, bend: 12 }, banzai)
  const facing = cheering ? turnAround(t, LAST + 0.3, 'right', 'front') : {}
  const pose = cheering ? { ...run.pose, leftArm: wide, rightArm: wide, torso: 0, head: 0 } : { ...run.pose, leftArm: arm, torso: bow, head: toss ? 4 : 0 }
  return { ...run, ...facing, y: GROUND, face, lift: hop, pose }
}

/** 手の 中 と 空中 と おさらの 上 の くだもの すべて */
function Fruits({ t }: SceneProps) {
  return (
    <>
      {SLOTS.map(([sx, sy], i) => {
        const rel = releaseAt(i)
        const grabbed = rel - GAP * 0.5
        if (t < grabbed) return null
        const color = fruitColor(i)
        if (t < rel) {
          // かごから とって 手に もって いる
          const hand = personRig(childAt(t)).world.arms.left.end
          return <Fruit key={i} x={hand[0] + 1.2} y={hand[1] - 0.8} r={3.2 * span(t, grabbed, grabbed + 0.1)} color={color} />
        }
        const from = personRig(childAt(rel)).world.arms.left.end
        const p = span(t, rel, rel + FLIGHT)
        const arc = Math.max(0, Math.min(from[1], sy) - 14)
        // 手から まっすぐ すすみ ながら、山なりに たかく あがって おちる
        const x = from[0] + (sx - from[0]) * easeInOut(p)
        const y = from[1] + (sy - from[1]) * p * p - Math.sin(p * Math.PI) * (from[1] - arc) * 0.5
        const r = mix(t, rel, rel + FLIGHT, 3.2, FRUIT_R)
        return <Fruit key={i} x={p >= 1 ? sx : x} y={p >= 1 ? sy : y} r={p >= 1 ? FRUIT_R : r} color={color} />
      })}
    </>
  )
}

/** かご。くだものを とるたび に へる(のこり 5こ まで ふち から のぞく) */
function FruitBasket({ t }: SceneProps) {
  const taken = SLOTS.filter((_, i) => t >= releaseAt(i) - GAP * 0.5).length
  const left = Math.max(0, Math.min(5, SLOTS.length - taken))
  const items = Array.from({ length: left }, (_, i) => fruitColor(SLOTS.length - left + i))
  return <Basket x={BASKET_X} y={BASKET_Y} width={BASKET_W} items={items} />
}

/** あきの 葉が 2まい、ひらひら おちる */
function Leaves({ t }: SceneProps) {
  return (
    <>
      {[
        { x0: 96, from: 1.2, color: '#e8743c' },
        { x0: 8, from: 5.2, color: '#f0b43c' },
      ].map(({ x0, from, color }) => {
        const p = span(t, from, from + 4.2)
        if (p <= 0 || p >= 1) return null
        return <path key={x0} d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={color} transform={`translate(${x0 + Math.sin(p * 8) * 4} ${6 + p * 80}) rotate(${Math.sin(p * 8) * 50 + 20})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const child = childAt(t)
  const head = personRig(child).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Clouds t={t} at={[[18, 8, 0.7]]} speed={1} />
        <Stand t={t} />
        <FruitBasket t={t} />
        <Fruits t={t} />
        <Layer opacity={span(t, RUN_START - 0.1, RUN_START + 0.1)}>
          <Person {...child} />
        </Layer>
        <Leaves t={t} />
        {/* よろこびの 「わーい」の ほし */}
        <g opacity={during(t, CHEER + 0.1, INK - 0.3, 0.2)} fill="#ffd24a">
          {[-1, 1].map((d) => (
            <circle key={d} cx={head[0] + d * 7 + wave(t, 0.4) * d} cy={head[1] - 8 - Math.abs(wave(t, 0.5)) * 2} r="1.1" />
          ))}
        </g>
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
    { at: 0, label: '足つきの おさらが 立つ', sound: 'pop' },
    { at: RUN_START, label: '子が かごを 見つけて かけてくる' },
    { at: FIRST, label: 'くだものを なげあげて、やまに する', sound: 'pop' },
    { at: CHEER, label: 'やまもり! 子は 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '豊 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
