/*
 * 放(はなす): ぼうを ふって、ひつじを のはらへ はなす。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(方) … 左がわ。のはらへ かけていく ひつじ たちが いる ところ(のはら)
 *   5画目         … 羊かいの 子の どう と あし(ななめに たつ すがた)
 *   6画目         … ふり おろした ぼう(ほぼ よこ)
 *   7・8画目      … ぼうを ふった あとの うで と、のびる ぼうの かげ
 *                    (どれも 「だいたい 同じ 場所・同じ 向き」で よい)
 *
 * ながれ
 *   のはらに ひつじが 2ひき、ぼんやり 草を たべている
 *   → 羊かいの 子が ぼうを もって あるいてくる。「いっておいで」と 思うが、ひつじは 気づかない(こまった顔)
 *   → ぼうを 高く あげて、ひゅっと ふる(ぼうの かぜの すじ)
 *   → ひつじが おどろいて 左を むき、のはらへ かけだす。子は にっこり
 *   → のはらに ついて 草を たべ、ハートが ふわり。子は 手を ふる
 *   → ほね が ひかって、絵が うすくなり、字「放」が のこる
 *
 * 人は Person(あるきは walk)。ひつじ は まだ 共通部品が ないので、この場面の 中で 小さな 関数に した。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flower, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '放'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.2
const ARRIVE_TO = 1.7
/** ぼうを あげる・ふる・ふりおわり */
const RAISE = 2.45
const SWING = 2.95
const SWUNG = 3.2
/** ひつじが かけだす・ついて 草を たべる */
const RUN_BIG = 3.3
const RUN_LAMB = 3.5
const ARRIVED = 5.5
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const SHEPHERD_X = 86
const SHEPHERD_HEIGHT = 44

/** ひつじ の 場所(はじめ と おわり) */
const BIG_FROM = 57
const BIG_TO = 31
const LAMB_FROM = 69
const LAMB_TO = 53

type Pt = readonly [number, number]

/* ───── 羊かい(子ども) ───── */

/** うで の かっこう: おろして 持つ → 高く あげる → ふり おろす → もどす。angle は ぼうの むき(0 = 右、90 = 下) */
function stickAt(t: number): { readonly arm: Limb; readonly angle: number } {
  const hold = { swing: 18, bend: 24 }
  const up = { swing: 150, bend: 30 }
  const fore = { swing: 80, bend: 12 }
  const raise = span(t, RAISE, SWING - 0.1, easeInOut)
  const swing = span(t, SWING - 0.1, SWUNG, easeOut)
  const relax = span(t, SWUNG + 0.9, SWUNG + 1.5, easeInOut)
  const lifted = mixLimb(hold, up, raise)
  const forward = mixLimb(lifted, fore, swing)
  const arm = mixLimb(forward, hold, relax)
  // ぼうの むき: ななめ下 → まっすぐ上(すこし うしろ) → まえへ ふりおろす(上 → 左 を とおる) → ななめ下
  const a1 = mix(t, RAISE, SWING - 0.1, 105, -100, easeInOut)
  const a2 = t < SWING - 0.1 ? a1 : mix(t, SWING - 0.1, SWUNG, -100, -188, easeOut)
  const a3 = t < SWUNG + 0.9 ? a2 : mix(t, SWUNG + 0.9, SWUNG + 1.5, -188, -255, easeInOut)
  return { arm, angle: a3 }
}

type Shepherd = {
  readonly props: PersonProps
  readonly face: 'worried' | 'surprised' | 'joy' | 'smile'
  readonly tip: Pt
}

function shepherdAt(t: number): Shepherd {
  const w = walk(t, { from: 128, to: SHEPHERD_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: SHEPHERD_HEIGHT, armSwing: 14 })
  const stick = stickAt(t)
  const cheer = span(t, ARRIVED - 0.4, ARRIVED, easeInOut)
  const lean = -4 * span(t, RAISE, SWING - 0.1, easeInOut) * (1 - span(t, SWING, SWUNG + 0.3)) + 3 * span(t, SWING, SWUNG, easeOut) * (1 - span(t, SWUNG + 0.3, SWUNG + 0.9))
  // 手を ふる: 見えない がわの うで(左うで)を 高く あげて ひらひら
  const waving = mixLimb(w.pose.leftArm ?? { swing: 0, bend: 0 }, { swing: 150 + wave(t, 0.5) * 14, bend: 22 }, cheer)
  const base: PersonProps = {
    ...w,
    y: GROUND,
    look: { ...LOOKS.boy, hat: 'straw' },
    lean,
    pose: { ...w.pose, rightArm: stick.arm, leftArm: waving },
  }
  const hand = personRig(base).world.arms.right.end
  const rad = (stick.angle * Math.PI) / 180
  const length = SHEPHERD_HEIGHT * 0.42
  const tip: Pt = [hand[0] + Math.cos(rad) * length * 0.88, hand[1] + Math.sin(rad) * length * 0.88]
  const face = t < RAISE ? 'worried' : t < SWUNG + 0.2 ? 'surprised' : t < ARRIVED ? 'joy' : 'smile'
  return {
    props: { ...base, face, tools: { right: { kind: 'stick', angle: stick.angle, length } } },
    face,
    tip,
  }
}

/** ぼうの さきが きった かぜ の すじ(すこし まえの さきの 場所 を つないで かく) */
function Whoosh({ t }: SceneProps) {
  const show = during(t, SWING - 0.05, SWUNG + 0.3, 0.1)
  if (show <= 0) return null
  const points = Array.from({ length: 7 }, (_, i) => shepherdAt(Math.max(SWING - 0.1, t - i * 0.03)).tip)
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ')
  return <path d={d} fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity={show * 0.85} />
}

/* ───── ひつじ ───── */

const WOOL = '#fbf7ee'
const WOOL_SHADE = '#e4dccb'
const SHEEP_SKIN = '#5b4a45'
const SHEEP_SKIN_FAR = '#4a3c38'
const SHEEP_LEG = '#4a3c38'

type SheepProps = {
  readonly x: number
  readonly y: number
  readonly size: number
  /** 1 = 左むき、-1 = 右むき(あいだ は ぺちゃんこ に なって ひっくりかえる) */
  readonly flip: number
  /** あしの うごき(すすんだ きょり) */
  readonly gait: number
  readonly moving: boolean
  /** 草を たべる(あたま を さげる)ふり */
  readonly graze: number
  readonly hop?: number
}

function Sheep({ x, y, size, flip, gait, moving, graze, hop = 0 }: SheepProps) {
  const swing = moving ? Math.sin(gait) * 30 : 0
  const bounce = moving ? Math.abs(Math.sin(gait)) * 1.1 : 0
  const lift = bounce + hop
  const headTilt = -graze * 38
  // あし: 手前(うしろ・まえ)と むこうがわ。ななめの あし が いっしょに うごく
  const legs: readonly (readonly [number, number, string])[] = [
    [-4.4, swing, SHEEP_LEG],
    [-2.4, -swing, SHEEP_LEG],
    [2.6, -swing, SHEEP_LEG],
    [4.6, swing, SHEEP_LEG],
  ]
  return (
    <Layer x={x} y={y} scaleX={flip * size} scaleY={size}>
      <ellipse cx="0" cy="0" rx="9" ry="1.6" fill="#000000" opacity="0.12" />
      <Layer y={-lift}>
        {/* むこうがわ の あし(2本)→ てまえ の あし(2本) → 体 の 羊毛 → あたま */}
        {legs.map(([lx, a, color], i) => (
          <Layer key={i} x={lx} y={-5.2} rotate={a} origin={[0, 0]}>
            <rect x="-0.8" y="0" width="1.6" height="5.4" rx="0.8" fill={i % 2 === 0 ? color : SHEEP_SKIN_FAR} />
          </Layer>
        ))}
        <circle cx="7.4" cy="-8.8" r="2.6" fill={WOOL_SHADE} />
        <ellipse cx="0" cy="-8.6" rx="7.8" ry="5.2" fill={WOOL} />
        <circle cx="-4.4" cy="-11.4" r="3.6" fill={WOOL} />
        <circle cx="0" cy="-12.6" r="3.9" fill={WOOL} />
        <circle cx="4.4" cy="-11.4" r="3.6" fill={WOOL} />
        <circle cx="5.6" cy="-6.6" r="3.2" fill={WOOL} />
        <circle cx="-4.6" cy="-6" r="3" fill={WOOL} />
        <path d="M-5 -5.2 Q0 -3.2 5.4 -4.8" fill="none" stroke={WOOL_SHADE} strokeWidth="1.1" strokeLinecap="round" />
        <Layer rotate={headTilt} origin={[-6, -9.6]}>
          {/* くび から あたま。みみ は 下むき に たれる */}
          <ellipse cx="-9.2" cy="-9.4" rx="3.5" ry="3" fill={SHEEP_SKIN} />
          <ellipse cx="-6.8" cy="-9.6" rx="2" ry="2.4" fill={SHEEP_SKIN} />
          <ellipse cx="-6.9" cy="-8.2" rx="2.2" ry="1" fill={SHEEP_SKIN_FAR} transform="rotate(25 -6.9 -8.2)" />
          <circle cx="-8" cy="-12.2" r="2.1" fill={WOOL} />
          <circle cx="-10" cy="-10.2" r="0.6" fill={PALETTE.eye} />
          <circle cx="-12.3" cy="-8.6" r="0.55" fill="#2b2b2b" />
        </Layer>
      </Layer>
    </Layer>
  )
}

/** ひつじ 1ぴき の ようす(場所・向き・あし)を 時間から きめる */
function sheepState(t: number, from: number, to: number, runFrom: number, extra: number): SheepProps {
  const turn = span(t, runFrom - 0.25, runFrom - 0.05)
  // はじめ は 羊かい(右)を 見ている。ぼうが ふられて 左を むく
  const flip = mix(t, runFrom - 0.25, runFrom - 0.05, -1, 1)
  const run = span(t, runFrom, ARRIVED + extra, easeInOut)
  const x = from + (to - from) * run
  const moving = run > 0 && run < 1
  const gait = (Math.abs(x - from) / 4.8) * Math.PI
  const eating = span(t, ARRIVED + extra, ARRIVED + extra + 0.35)
  // はじめ も 草を ちょっと たべる(ゆっくり あたまを さげて あげる)
  const idle = t < runFrom - 0.3 ? Math.max(0, wave(t + extra * 4, 2.6)) * 0.6 * span(t, 0.2, 0.6) : 0
  const graze = Math.max(idle, eating * (0.7 + 0.3 * Math.max(0, wave(t + extra * 5, 1.3))))
  // おどろいて ちょっと とびあがる
  const hop = Math.sin(Math.PI * span(t, runFrom - 0.25, runFrom + 0.05)) * 2.4
  return { x, y: 0, size: 1, flip: turn >= 1 ? 1 : flip, gait, moving, graze, hop }
}

/* ───── のはら の 花 ───── */
const FLOWERS: readonly (readonly [number, number, string, number])[] = [
  [12, 97.4, '#f7a8c4', 0.6],
  [30, 98, '#ffe066', 0.9],
  [46, 97.6, '#ffffff', 1.1],
  [18, 99, '#ffe066', 1.3],
  [40, 99, '#f7a8c4', 1.5],
]

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const shepherd = shepherdAt(t)
  const big = sheepState(t, BIG_FROM, BIG_TO, RUN_BIG, 0)
  const lamb = sheepState(t, LAMB_FROM, LAMB_TO, RUN_LAMB, 0.3)
  const head = personRig(shepherd.props).world.head
  const hearts = during(t, ARRIVED + 0.4, INK - 0.1, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {FLOWERS.map(([x, y, color, at]) => (
          <Flower key={`${x}-${y}`} x={x} y={y} color={color} grow={span(t, at - 0.5, at, backOut)} sway={wave(t, 2.8, x) * 0.5} />
        ))}
        <Sheep {...big} y={95} size={1.5} />
        <Sheep {...lamb} y={97} size={1.1} />
        <Person {...shepherd.props} />
        <Whoosh t={t} />
        <Sweat t={t} x={head[0] + 8} y={head[1] - 5} show={during(t, ARRIVE_TO, RAISE, 0.2)} dir={1} />
        <Hearts t={t} x={big.x} y={72} show={hearts} />
        <Hearts t={t} x={lamb.x} y={78} show={hearts} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'のはらに ひつじが 2ひき', sound: 'pop' },
    { at: ARRIVE_FROM, label: 'ぼうを もった 子が あるいてくる' },
    { at: RAISE, label: 'ぼうを 高く あげる', sound: 'pop' },
    { at: SWING, label: 'ひゅっと ふる!', sound: 'stroke' },
    { at: RUN_BIG, label: 'ひつじが のはらへ かけていく' },
    { at: ARRIVED, label: 'のはらに はなして あげた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '放 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
