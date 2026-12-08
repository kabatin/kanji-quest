/*
 * 余(あまる): おばあちゃんと ほった おいもを、やねの ある こやに しまう。はいりきらずに あまる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ・丶) … こやの やね(まんなかの てっぺんから、左右へ さがる)
 *   3画目(一)        … 上の たな(おいもを のせる いた)
 *   4画目(一)        … 下の たな
 *   5画目(亅)        … やねを ささえる まんなかの はしら
 *   6・7画目         … おいもの やま の 左右の ななめ。やま から こぼれて ころがりおちる ところ
 *
 * ながれ
 *   こやが たつ → おばあちゃんと 子が、おいもを かごに入れて あるいてくる
 *   → 「ぽい ぽい」と たな、ゆか と しまっていく(子は にこにこ)
 *   → おいもの やまが こやの いっぱいに なって、さいごの おいもが やまから ころがり おちる
 *   → 子が「あれ?」とびっくり → 2人で わらう(あまった!)
 *   → ほね が ひかって、絵が うすくなり、字「余」が のこる
 */
import { clamp01, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Hearts, holdPose, LOOKS, Notice, PALETTE, Person, personRig, walk, type Expression } from '../sceneFigures'

const CHAR = '余'

/** くぎり の時間(秒) */
const GRANDMA_WALK = 0.5
const CHILD_WALK = 0.9
/** 「ぽい ぽい」と しまいはじめる */
const THROW0 = 2.65
/** 1こ ずつ なげる あいだ */
const THROW_GAP = 0.06
/** あふれた おいもが ころがりはじめる(1こめ・2こめ の なげはじめ) */
const ROLL1 = 5.45
const ROLL2 = 5.9
/** 子が びっくり する・わらう */
const SURPRISE = 6.2
const LAUGH = 7.4
const INK = 8.0
const DONE = 10.7
const DURATION = 11.5

const GROUND = 97
/** おばあちゃん・子 が たつ ところ(こやの 右。おいもの やま の 右のすそ より そと) */
const GRANDMA_X = 82
const CHILD_X = 97

// ---- おいも ----
const POTATO = { rx: 4.1, ry: 3.1 }
const POTATO_COLORS = ['#a5476f', '#b5557f', '#9a3f66'] as const
const POTATO_LIGHT = '#d98aab'
const FLOOR_Y = 93.2

interface Throw {
  /** おちる ところ(おいもの まんなか) */
  readonly dest: readonly [number, number]
  readonly color: string
  /** かたむき(度) */
  readonly tilt: number
  readonly launch: number
  /** 0 = おばあちゃん、1 = 子 */
  readonly by: 0 | 1
  /** やま の 上から ころがりおちる おいも か */
  readonly roll: 0 | 1 | 2
}

/** かんたんな ならびの ゆらぎ(同じ i なら いつも同じ) */
const jitter = (i: number, k: number) => Math.sin(i * 12.9898 + k * 78.233)

/** たなに のる おいも。上の たな(3画目)・下の たな(4画目) の線の すぐ上 */
function shelfSpots(): readonly (readonly [number, number])[] {
  const lower = [31, 40, 48, 60, 69, 78].map((x): [number, number] => [x, 63.4 - 0.062 * (x - 25.6) - 4.5])
  const upper = [43, 51, 59, 67].map((x): [number, number] => [x, 44.7 - 0.0725 * (x - 37.5) - 4.5])
  return [...lower, ...upper]
}

/** ゆか の おいもの やま。左右の すそ が 6・7画目 の ななめ に そう */
function moundSpots(): readonly (readonly [number, number])[] {
  const left = (y: number) => 36.2 - (y - 74.8) * 1.109
  const right = (y: number) => 69.7 + (y - 73.3) * 1.03
  const rows: readonly (readonly [number, number, number])[] = [
    [92, left(92), right(92)],
    [86.4, left(86.4), right(86.4)],
    [80.8, left(80.8), right(80.8)],
    [75.2, left(75.2), right(75.2)],
    [70, 42, 66],
  ]
  const spots: [number, number][] = []
  rows.forEach(([y, l, r], row) => {
    const from = l + POTATO.rx
    const to = r - POTATO.rx
    const n = Math.floor((to - from) / 7) + 1
    for (let i = 0; i < n; i++) {
      const x = n === 1 ? (from + to) / 2 : from + ((to - from) * i) / (n - 1)
      spots.push([x + jitter(row * 20 + i, 1) * 0.7, y + jitter(row * 20 + i, 2) * 0.5])
    }
  })
  return spots
}

/** ぜんぶの なげる おいも。たな → ゆか の じゅん。さいごの 2こ は やま から こぼれる */
const THROWS: readonly Throw[] = (() => {
  const stay = [...shelfSpots(), ...moundSpots()]
  const common = (i: number) => ({ color: POTATO_COLORS[i % 3], tilt: jitter(i, 3) * 40 })
  const kept: Throw[] = stay.map((dest, i) => ({ dest, ...common(i), launch: THROW0 + i * THROW_GAP, by: (i % 2) as 0 | 1, roll: 0 }))
  const rolling: Throw[] = [
    { dest: [46, 63.6], ...common(101), launch: ROLL1, by: 1, roll: 1 },
    { dest: [47, 63.6], ...common(102), launch: ROLL2, by: 0, roll: 2 },
  ]
  return [...kept, ...rolling]
})()

/** とんでいる 時間(とおい ほど ながい) */
function flightTime(from: readonly [number, number], to: readonly [number, number]): number {
  return 0.38 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.0065
}

// ---- ころがる みち(左がわ の すそ へ) ----
/** やま の 上 → ひだりの すそ(6画目の ななめの すぐ そと)→ 地面。1こめ は 遠くまで、2こめ は すそ で とまる */
const ROLL_PATHS: Readonly<Record<1 | 2, readonly (readonly [number, number])[]>> = {
  1: [[46, 63.6], [41, 66.2], [36.5, 70], [33.9, 72.3], [12.5, 91.6], [10.8, FLOOR_Y], [4.5, FLOOR_Y]],
  2: [[47, 63.6], [41.5, 66.2], [37, 70], [33.9, 72.3], [12.5, 91.6], [10.8, FLOOR_Y]],
}

/** みち の 上を、きょり u(0〜1)だけ すすんだ 場所 と、すすんだ きょり */
function alongPath(points: readonly (readonly [number, number])[], u: number): { readonly x: number; readonly y: number; readonly dist: number } {
  const lens = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]))
  const total = lens.reduce((a, b) => a + b, 0)
  let left = clamp01(u) * total
  for (let i = 0; i < lens.length; i++) {
    if (left <= lens[i] || i === lens.length - 1) {
      const k = lens[i] === 0 ? 0 : Math.min(1, left / lens[i])
      const [a, b] = [points[i], points[i + 1]]
      return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dist: clamp01(u) * total }
    }
    left -= lens[i]
  }
  return { x: points[0][0], y: points[0][1], dist: 0 }
}

function Potato({ x, y, tilt, color, scale = 1 }: { readonly x: number; readonly y: number; readonly tilt: number; readonly color: string; readonly scale?: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(1)}) scale(${scale})`}>
      <ellipse rx={POTATO.rx} ry={POTATO.ry} fill={color} />
      <ellipse cx="-1.3" cy="-1" rx="1.5" ry="0.8" fill={POTATO_LIGHT} opacity="0.65" />
    </g>
  )
}

// ---- こや ----
/** こやが 下から たつ(すべての 部分が おなじ 動き) */
function shedGrow(t: number): number {
  return span(t, 0, 0.8, easeOut)
}

/** こやの うしろ: おく の かべ・ゆか・はしら・たな。やね の したに かくれる */
function ShedInside({ t }: SceneProps) {
  const g = shedGrow(t)
  return (
    <Layer scaleX={0.75 + 0.25 * g} scaleY={g} origin={[54, 96]}>
      <ellipse cx="54" cy="98" rx="42" ry="2.6" fill="#000000" opacity="0.1" />
      {/* おく の かべ(あかりの 少ない ちゃいろ。おいもが よく 見える) */}
      <path d="M13 52 L52.5 11 L94.5 47 L88 47 L88 96 L21 96 L21 52 Z" fill="#72513c" />
      <path d="M21 96 H88 V94 H21 Z" fill="#5d4130" />
      {/* 左右の はしら */}
      <rect x="19.6" y="50" width="2.8" height="46" rx="1" fill={PALETTE.barkDark} />
      <rect x="86.6" y="46" width="2.8" height="50" rx="1" fill={PALETTE.barkDark} />
      {/* まんなかの はしら(5画目)と たな(3・4画目) */}
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.4} />
      <Bone char={CHAR} n={3} color="#d3a672" width={3.4} />
      <Bone char={CHAR} n={4} color="#d3a672" width={3.4} />
    </Layer>
  )
}

/** こやの やね(1・2画目) */
function ShedRoof({ t }: SceneProps) {
  const g = shedGrow(t)
  return (
    <Layer scaleX={0.75 + 0.25 * g} scaleY={g} origin={[54, 96]}>
      <Bone char={CHAR} n={1} color={PALETTE.roof} width={7.4} />
      <Bone char={CHAR} n={2} color={PALETTE.roof} width={7.4} />
      <circle cx="52.8" cy="12.4" r="3.9" fill={PALETTE.roof} />
    </Layer>
  )
}

// ---- 人 ----
interface Folk {
  readonly place: ReturnType<typeof walk> & { readonly y: number }
  readonly hold: ReturnType<typeof holdPose>
  readonly width: number
}

function folk(t: number, plan: Parameters<typeof walk>[1], width: number): Folk {
  const w = walk(t, plan)
  const place = { ...w, y: GROUND }
  return { place, hold: holdPose(place, 'chest', width), width }
}

function Pair({ t, grandma, child }: SceneProps & { readonly grandma: Folk; readonly child: Folk }) {
  const surprised = t >= SURPRISE && t < LAUGH
  const laughing = t >= LAUGH
  const gFace: Expression = laughing ? 'joy' : surprised ? 'surprised' : 'smile'
  const cFace: Expression = laughing ? 'joy' : surprised ? 'surprised' : t >= THROW0 - 0.2 ? 'joy' : 'smile'
  const hop = Math.abs(wave(t - LAUGH, 0.5)) * 2.6 * during(t, LAUGH, INK + 0.6, 0.12)
  const gHold = grandma.hold
  const cHold = child.hold
  const cHead = personRig({ ...child.place, pose: { ...child.place.pose, ...cHold.pose }, lift: hop }).world.head
  const cRig = personRig(child.place)
  const headR = cRig.body.headR * cRig.scale
  return (
    <>
      <Person {...grandma.place} pose={{ ...grandma.place.pose, ...gHold.pose }} look={LOOKS.grandma} face={gFace} held={<Basket x={gHold.at[0]} y={gHold.at[1]} width={grandma.width} items={[POTATO_COLORS[0], POTATO_COLORS[1], POTATO_COLORS[2]]} />} />
      <Person {...child.place} pose={{ ...child.place.pose, ...cHold.pose }} look={{ ...LOOKS.boy, hat: 'straw' }} face={cFace} lift={hop} held={<Basket x={cHold.at[0]} y={cHold.at[1] - hop} width={child.width} items={[POTATO_COLORS[1], POTATO_COLORS[0]]} />} />
      <Notice x={cHead[0]} y={cHead[1]} r={headR + 1.6} show={during(t, SURPRISE - 0.05, SURPRISE + 0.7, 0.12)} />
      <Hearts t={t} x={grandma.place.x - 3} y={grandma.place.y - grandma.place.height - 3} show={during(t, LAUGH + 0.2, INK + 0.3, 0.2)} />
    </>
  )
}

// ---- おいもの うごき ----
/** とんでいる おいも(かごから こやへ) */
function Flying({ t, from }: { readonly t: number; readonly from: readonly [readonly [number, number], readonly [number, number]] }) {
  return (
    <>
      {THROWS.map((th, i) => {
        if (t < th.launch) return null
        const start = from[th.by]
        const dur = flightTime(start, th.dest)
        const p = (t - th.launch) / dur
        if (p >= 1) return null
        const peak = 8 + Math.hypot(th.dest[0] - start[0], th.dest[1] - start[1]) * 0.18
        const x = start[0] + (th.dest[0] - start[0]) * p
        const y = start[1] + (th.dest[1] - start[1]) * p - 4 * peak * p * (1 - p)
        return <Potato key={i} x={x} y={y} tilt={th.tilt + p * 420} color={th.color} />
      })}
    </>
  )
}

/** おちついた おいも(たな・ゆか) と、あふれて ころがる おいも */
function Settled({ t, from }: { readonly t: number; readonly from: readonly [readonly [number, number], readonly [number, number]] }) {
  const landed = THROWS.map((th) => ({ th, land: th.launch + flightTime(from[th.by], th.dest) }))
  const count = landed.filter(({ th, land }) => th.roll === 0 && t >= land).length
  return (
    <>
      {/* ゆか の おいもの やま の したじき(すきま から うしろが 見えない ように) */}
      <path d="M14.8 94.1 L36.2 74.8 Q53 68.6 69.7 73.3 L86.8 89.9 L88 95 L14 95 Z" fill="#7d3d5c" opacity={clamp01((count - 14) / 12)} />
      {landed.map(({ th, land }, i) => {
        if (t < land) return null
        if (th.roll === 0) {
          const pop = 1 + 0.18 * Math.sin(clamp01((t - land) / 0.15) * Math.PI)
          return <Potato key={i} x={th.dest[0]} y={th.dest[1]} tilt={th.tilt} color={th.color} scale={pop} />
        }
        const path = ROLL_PATHS[th.roll]
        const u = span(t, land + 0.12, land + 1.15, easeInOut)
        const at = alongPath(path, u)
        return <Potato key={i} x={at.x} y={at.y} tilt={th.tilt - (at.dist / POTATO.ry) * 57.3} color={th.color} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const grandma = folk(t, { from: 134, to: GRANDMA_X, start: GRANDMA_WALK, end: 2.2, build: 'elder', height: 54, armSwing: 8 }, 11)
  const child = folk(t, { from: 140, to: CHILD_X, start: CHILD_WALK, end: 2.5, build: 'child', height: 44, armSwing: 8 }, 9)
  const from: readonly [readonly [number, number], readonly [number, number]] = [
    [grandma.hold.at[0], grandma.hold.at[1] - 2],
    [child.hold.at[0], child.hold.at[1] - 2],
  ]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <ShedInside t={t} />
        <Settled t={t} from={from} />
        <ShedRoof t={t} />
        <Pair t={t} grandma={grandma} child={child} />
        <Flying t={t} from={from} />
        {/* にぎやかし: 空を とおる 小鳥 */}
        <Bird x={118 - span(t, 0.8, 4.2) * 150} y={14 + Math.sin(t * 1.3) * 2.4} t={t} flying facing="left" size={0.9} />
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
    { at: 0, label: 'おいもを しまう こやが たつ', sound: 'pop' },
    { at: GRANDMA_WALK, label: 'おばあちゃんと 子が、おいもを もって くる' },
    { at: THROW0, label: 'ぽい ぽい と こやに しまう', sound: 'pop' },
    { at: ROLL1, label: 'いっぱいに なって、おいもが ころがりおちる' },
    { at: SURPRISE, label: '「あれ?」 おいもが あまった', sound: 'pop' },
    { at: LAUGH, label: 'ふたりで わらう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '余 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
