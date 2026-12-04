/*
 * 品(しな): お店の たなに 箱が 3つ。いろいろな しなもの。
 *
 * ほね(画と絵の対応)
 *   1〜3画目  … たなの 上に おいた 箱(ひとつ目の 口)。いちばん さいしょに おく
 *   4〜6画目  … 下の ひだりの 箱(ふたつ目の 口)
 *   7〜9画目  … 下の みぎの 箱(みっつ目の 口)
 *   (どの 口も「ひだりの たて → 上と みぎの かど → 下」の じゅんに 書く。箱の ふち が そのまま 画になる)
 *
 * ながれ
 *   がらんと した お店。店のひとが 「しなもの を ならべなきゃ」と、あせって 箱を かかえて かけこんでくる(こまった顔)
 *   → ひとつ目の 箱を たなに のせる → いそいで とりに もどって ふたつ目 → ゆかに おく
 *   → また もどって みっつ目 → のせて ようやく おしまい。てを あげて 大よろこび
 *   → 3つの 箱が ほね として ひかり、絵が うすくなって 字「品」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { CLOTHES, Dust, Hearts, LOOKS, mixLimb, HANG_ARM, PALETTE, Person, personRig, posture, run, shade, Sweat, turnAround, type Expression, type Facing, type LimbAngles, type Limb } from '../sceneFigures'

const CHAR = '品'

/** 店の ひと の 体(おとな の 背 58 から かえない) */
const HEIGHT = 58
const GROUND = 96
/** 箱を もつ とき、箱の ひだりの ふち は こし より これだけ まえ */
const LEAD = 9
/** 店の ゆか の 高さ(箱の 下が ここに のる) */
const FLOOR = 92

/** 字になる 時間 */
const INK = 8.4
const DONE = 11.2
const DURATION = 11.9
/** 3つ目を おいて、てを あげて よろこぶ */
const CHEER = 7.7

type BoxKind = 'apple' | 'orange' | 'bread'

type BoxSpec = {
  readonly kind: BoxKind
  /** 箱の まんなか(おわった とき) と 大きさ。字の 口の 画に そろえる */
  readonly cx: number
  readonly cy: number
  readonly w: number
  readonly h: number
  /** 店の ひとが ひろい はじめる(まだ 画面の 外) / 持ち上げ・おろし はじめ / 底が つく / 手を はなす */
  readonly carry: number
  readonly place: number
  readonly touch: number
  readonly release: number
  /** はこんでいる とき の 箱の まんなかの 高さ */
  readonly carryY: number
  /** 手を かける 高さ(箱の 高さ に たいする わりあい。+ が 下) */
  readonly grip: number
}

/** 書き順 どおりに 上の 箱 → ひだり下 → みぎ下 */
const BOXES: readonly BoxSpec[] = [
  { kind: 'apple', cx: 53, cy: 31.2, w: 42, h: 28.6, carry: 0, place: 1.2, touch: 1.85, release: 2.0, carryY: 56, grip: 0.3 },
  { kind: 'orange', cx: 30, cy: 76.5, w: 30, h: 27, carry: 2.95, place: 4.05, touch: 4.55, release: 4.7, carryY: 58, grip: 0.0 },
  { kind: 'bread', cx: 76, cy: 74.5, w: 34, h: 27, carry: 5.8, place: 6.85, touch: 7.35, release: 7.5, carryY: 58, grip: 0.0 },
]

/** 人の こし の x が この ときに、箱の ひだりの ふち が 箱の ほんらいの ひだりの ふちに なる */
const placeX = (b: BoxSpec): number => b.cx - b.w / 2 - LEAD

/** かけあし: 外に 出る・もどる。from → to。画面の 外(箱ごと 見えない)まで 走る */
const OUT = -44
const RUNS = [
  { from: -52, to: placeX(BOXES[0]), start: 0.0, end: 1.2 },
  { from: placeX(BOXES[0]), to: OUT, start: 2.3, end: 2.95 },
  { from: OUT, to: placeX(BOXES[1]), start: 3.15, end: 4.05 },
  { from: placeX(BOXES[1]), to: OUT, start: 4.95, end: 5.6 },
  { from: OUT, to: placeX(BOXES[2]), start: 5.8, end: 6.85 },
] as const

/** 向きを かえる(外の ほう に 走る まえ と、中に もどる まえ) */
const TURNS = [
  { at: 2.1, from: 'right', to: 'left' },
  { at: 2.95, from: 'left', to: 'right' },
  { at: 4.75, from: 'right', to: 'left' },
  { at: 5.6, from: 'left', to: 'right' },
] as const satisfies readonly { readonly at: number; readonly from: Facing; readonly to: Facing }[]

const TURN_TIME = 0.2

function facingAt(t: number): { readonly facing: Facing; readonly squash: number } {
  let current: { readonly facing: Facing; readonly squash: number } = { facing: 'right', squash: 1 }
  for (const turn of TURNS) {
    if (t >= turn.at + TURN_TIME) current = { facing: turn.to, squash: 1 }
    else if (t >= turn.at) return turnAround(t, turn.at, turn.from, turn.to, TURN_TIME)
  }
  return current
}

/** いま 持っている 箱の ばんごう(なければ -1) */
function heldIndex(t: number): number {
  return BOXES.findIndex((b) => t >= b.carry && t < b.release)
}

/** 箱の まんなか(はこぶ とちゅう は 人に ついて、おろす ときは 目的の ばしょ へ) */
function boxCenter(b: BoxSpec, t: number, personX: number): readonly [number, number] {
  const x = t < b.place ? personX + LEAD + b.w / 2 : b.cx
  const y = b.carryY + (b.cy - b.carryY) * span(t, b.place, b.touch, b === BOXES[0] ? easeOut : easeInOut)
  return [x, y]
}

/** 箱を かかえる 手。ひだりの ふち の すぐ ひだり へ、てまえの 手 と むこうの 手 */
function gripArms(b: BoxSpec, center: readonly [number, number]): { readonly leftArm: Limb; readonly rightArm: Limb } {
  const edge = center[0] - b.w / 2
  const y = center[1] + b.h * b.grip
  return { leftArm: { to: [edge + 2.5, y] }, rightArm: { to: [edge + 4, y - 1.5] } }
}

type Keeper = {
  readonly x: number
  readonly y: number
  readonly facing: Facing
  readonly squash: number
  readonly build: 'adult'
  readonly height: number
  readonly lift: number
  readonly pose: { readonly leftArm?: Limb; readonly rightArm?: Limb; readonly leftLeg?: Limb; readonly rightLeg?: Limb; readonly torso?: number; readonly head?: number }
  readonly face: Expression
  readonly holding: number
}

/** 店の ひと の ばしょ・かっこう。1人 を 1か所 で 描く ので、ここで ぜんぶ きめる */
function keeperAt(t: number): Keeper {
  const plan = [...RUNS].reverse().find((r) => t >= r.start) ?? RUNS[0]
  const r = run(t, { ...plan, build: 'adult', height: HEIGHT })
  const holding = heldIndex(t)
  const turn = facingAt(t)
  const cheer = span(t, CHEER, CHEER + 0.4, easeInOut)
  const banzai = posture('banzai', 'right')

  let pose: Keeper['pose'] = r.pose
  let torso = r.pose.torso ?? 0
  let face: Expression = 'normal'

  if (holding >= 0) {
    const b = BOXES[holding]
    const arms = gripArms(b, boxCenter(b, t, r.x))
    // 低い ところに おろす とき は、こしから 上体を まえへ たおす
    const bend = holding === 0 ? 0 : 28 * span(t, b.place, b.touch, easeInOut)
    pose = { ...r.pose, ...arms }
    torso += bend
    face = t >= b.place ? 'strain' : holding === 0 ? 'worried' : 'strain'
  } else {
    // 手を はなした あと: もっていた 箱の ほうから ゆっくり うでを おろす
    const last = BOXES.filter((b) => t >= b.release).pop()
    if (last) {
      const k = span(t, last.release, last.release + 0.35)
      const arms = gripArms(last, [last.cx, last.cy])
      pose = { ...r.pose, leftArm: mixLimb(arms.leftArm, HANG_ARM, k), rightArm: mixLimb(arms.rightArm, HANG_ARM, k) }
      const bend = last === BOXES[0] ? 0 : 28 * (1 - k)
      torso += bend
    }
    face = t >= BOXES[2].release ? 'joy' : t >= BOXES[0].release ? 'smile' : 'normal'
  }

  if (cheer > 0) {
    const down: LimbAngles = HANG_ARM
    pose = { ...pose, leftArm: mixLimb(down, banzai.leftArm ?? down, cheer), rightArm: mixLimb(down, banzai.rightArm ?? down, cheer) }
    torso = 0
  }
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 2.6 * during(t, CHEER + 0.2, DONE - 1.5, 0.2)
  return { x: r.x, y: GROUND, facing: turn.facing, squash: turn.squash, build: 'adult', height: HEIGHT, lift: r.lift + hop, pose: { ...pose, torso }, face, holding }
}

/** 木の はこ。ふちに もりあがる しなもの。x, y は まんなか */
function WoodBox({ b, cx, cy }: { readonly b: BoxSpec; readonly cx: number; readonly cy: number }) {
  const left = cx - b.w / 2
  const top = cy - b.h / 2
  const wood = '#d9a76a'
  const count = Math.floor(b.w / 8)
  const gap = (b.w - 9) / (count - 1)
  const goods = Array.from({ length: count }, (_, i) => ({ x: left + 4.5 + i * gap, i }))
  return (
    <g data-part="shop-box">
      {goods.map((g) => (
        <Goods key={g.i} kind={b.kind} x={g.x} y={top + 0.4 - (g.i % 2) * 1.2} />
      ))}
      <rect x={left} y={top} width={b.w} height={b.h} rx="1.6" fill={shade(wood, 0.12)} />
      <rect x={left} y={top} width={b.w} height="3.2" rx="1.4" fill={shade(wood, -0.1)} />
      <path d={`M${left + 1} ${top + b.h * 0.55} H${left + b.w - 1}`} stroke={shade(wood, 0.28)} strokeWidth="0.8" />
      <rect x={cx - 4} y={top + 6} width="8" height="3" rx="1.5" fill={shade(wood, 0.4)} />
    </g>
  )
}

/** しなもの 1つ(りんご・みかん・パン) */
function Goods({ kind, x, y }: { readonly kind: BoxKind; readonly x: number; readonly y: number }) {
  if (kind === 'apple') {
    return (
      <g>
        <circle cx={x} cy={y} r="4.4" fill={PALETTE.fruit} />
        <circle cx={x - 1.4} cy={y - 1.5} r="1.1" fill="#ffffff" opacity="0.55" />
        <path d={`M${x} ${y - 4.1} q0.6 -2 1.6 -2.6`} fill="none" stroke="#70452b" strokeWidth="0.8" strokeLinecap="round" />
        <ellipse cx={x + 2.2} cy={y - 5.4} rx="1.9" ry="1" fill={PALETTE.leaf} transform={`rotate(-20 ${x + 2.2} ${y - 5.4})`} />
      </g>
    )
  }
  if (kind === 'orange') {
    return (
      <g>
        <circle cx={x} cy={y} r="4.2" fill="#ffa63c" />
        <circle cx={x - 1.3} cy={y - 1.4} r="1" fill="#ffffff" opacity="0.5" />
        <circle cx={x} cy={y - 3.7} r="0.7" fill={PALETTE.leafDark} />
      </g>
    )
  }
  return (
    <g>
      <ellipse cx={x} cy={y - 0.8} rx="4.4" ry="3.8" fill="#e8b36a" />
      <path d={`M${x - 2.4} ${y - 2.6} l1.8 2.6 M${x + 0.2} ${y - 3.4} l1.8 2.6`} fill="none" stroke="#c98a45" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  )
}

/** お店: かべ・ゆか・ひさし・たな(まんなかの 台に いたを のせた 形) */
function Shop({ t }: SceneProps) {
  const awning = span(t, 0, 0.45, backOut)
  const stand = span(t, 0.15, 0.6, easeOut)
  const stripes = Array.from({ length: 14 }, (_, i) => i)
  return (
    <>
      <rect x="-2" y="-2" width="113" height={FLOOR + 2} fill={PALETTE.wall} />
      <rect x="-2" y={FLOOR - 9} width="113" height="9" fill={shade(PALETTE.wall, 0.05)} />
      <rect x="-2" y={FLOOR} width="113" height={111 - FLOOR} fill="#e9c99b" />
      <path d={`M-2 ${FLOOR + 5} H111 M-2 ${FLOOR + 11} H111`} stroke={shade('#e9c99b', 0.1)} strokeWidth="0.5" />
      <rect x="-2" y={FLOOR - 1.6} width="113" height="1.6" fill={shade(PALETTE.wood, 0.1)} />
      <Layer scaleY={awning} origin={[54.5, 0]}>
        {stripes.map((i) => (
          <path key={i} d={`M${i * 8 - 2} -2 H${i * 8 + 6} V8 q-4 4 -8 0 Z`} fill={i % 2 === 0 ? '#e8534a' : '#fff7e8'} />
        ))}
      </Layer>
      <Layer scaleY={stand} origin={[54.5, FLOOR + 3]}>
        {/* たな の 台: 中ほどの はしら と、いた */}
        <rect x="47" y="49" width="10" height={FLOOR - 49 + 2} rx="1.2" fill={PALETTE.wood} />
        <rect x="43" y={FLOOR} width="18" height="3" rx="1.4" fill={shade(PALETTE.wood, 0.15)} />
        <rect x="26" y="45.4" width="56" height="5" rx="1.6" fill={PALETTE.wood} />
        <rect x="26" y="45.4" width="56" height="1.6" rx="0.8" fill={shade(PALETTE.wood, -0.15)} />
      </Layer>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const keeper = keeperAt(t)
  const rig = personRig({ ...keeper })
  const head = rig.world.head
  const held = keeper.holding >= 0 ? BOXES[keeper.holding] : undefined
  const heldCenter = held ? boxCenter(held, t, keeper.x) : undefined
  const carrying = heldCenter && held ? <WoodBox b={held} cx={heldCenter[0]} cy={heldCenter[1]} /> : undefined
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sweat = during(t, 0.6, BOXES[0].release, 0.2) + during(t, BOXES[1].carry + 0.4, BOXES[1].release, 0.2) + during(t, BOXES[2].carry + 0.4, BOXES[2].release, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Shop t={t} />
        {BOXES.map((b) =>
          t >= b.release ? (
            <g key={b.kind}>
              <WoodBox b={b} cx={b.cx} cy={b.cy} />
              <Dust x={b.cx} y={b.cy + b.h / 2} p={span(t, b.touch, b.touch + 0.55)} reach={b.w * 0.45} />
            </g>
          ) : null,
        )}
        {/* 底が つく しゅんかん の つちけむり(手を はなす まえ から) */}
        {BOXES.map((b) => (t >= b.touch && t < b.release ? <Dust key={`d${b.kind}`} x={b.cx} y={b.cy + b.h / 2} p={span(t, b.touch, b.touch + 0.55)} reach={b.w * 0.45} /> : null))}
        <Person {...keeper} look={{ ...LOOKS.man, top: CLOTHES.green.top }} held={carrying} />
        <Sweat t={t} x={head[0] - 4} y={head[1] - 7} show={Math.min(1, sweat)} dir={-1} />
        <Hearts t={t} x={head[0] - 10} y={head[1] - 6} show={during(t, CHEER + 0.3, DONE - 1.6, 0.25)} />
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
    { at: 0, label: 'がらんと した お店。店の ひとが 箱を かかえて かけこむ', sound: 'pop' },
    { at: BOXES[0].place, label: 'ひとつ目の 箱を たなに のせる', sound: 'pop' },
    { at: BOXES[1].place, label: 'ふたつ目の 箱を ゆかに おく', sound: 'pop' },
    { at: BOXES[2].place, label: 'みっつ目の 箱を おく' },
    { at: CHEER, label: '3つ ならんだ。てを あげて 大よろこび' },
    { at: INK, label: '箱が ほね に なって ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '品 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
