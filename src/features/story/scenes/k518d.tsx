/*
 * 再(ふたたび): くずれた つみきを、もう いちど つみなおす。
 *
 * ほね(画と絵の対応)  ※「分けない字」。絵ぜんたいが ひとつの「つみなおした とう」
 *   1画目(一)  … つみきの とうの てっぺん(いちばん 上の ブロックの 上の へり)
 *   2画目(丨)  … 左がわの かべ(ブロックの たて の ならび)
 *   3画目(冂)  … かさねた ブロックの わく(上・右・下)
 *   4・5・6画目 … とうの まん中の すじ・ブロックの つなぎ目・いちばん下の 土台
 *   (かたちは だいたい。絵は 人と 物の 正しい かたちを 先に まもる)
 *
 * ながれ
 *   へやに つみきが ならぶ → 女の子が あるいてきて、ひざを ついて つみはじめる
 *   → 3つめを いそいで ななめに のせて ぐらぐら → がらがら くずれる(はっ!)
 *   → しょんぼり なく → ぐっと 気を とりなおして、もう いちど ていねいに つみなおす
 *   → できた! 両手を あげて よろこぶ → ほね が ひかって、絵が うすくなり、字「再」が のこる
 *
 * 人は Person。あるきは walk、ひざつきは posture('kneel')。
 * つみき・おもちゃばこ は この 場面だけの 物なので、ここで 描く。
 * ブロックを もつ ときは、ちかい がわの 手(左手)に Person の held で わたす(手が ブロックの 前に 出る)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Dust, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Room, Sigh, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '再'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

/** きまった時間に きまった 値を 通り、あいだを なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── 時間(秒) ───── */
const WALK_FROM = 0.7
const WALK_TO = 1.7
const KNEELED = 2.1
/** 3つめを のせおわる(ななめ) */
const WOBBLE = 4.45
/** てっぺん から じゅんに くずれはじめる */
const FALL = 5.15
const FALL_STEP = 0.1
const FALL_DUR = 0.55
const CRY = 5.85
const SAD = 6.25
const AGAIN = 6.65
const INK = 8.7
const DONE = 11.0
const DURATION = 11.8
/** ブロックを つかんだ まま 少し とどまる */
const HOLD = 0.12

/* ───── ばしょ ───── */
const GROUND = 96
const HEIGHT = 44
const CHILD_X = 31
const CUBE = 7
const HALF = CUBE / 2
const FLOOR_Y = GROUND - HALF
const TOWER_X = 58
const STOCK_X = 47
const COLORS = ['#e8604c', '#f2b93b', '#4f9be0', '#55b86e'] as const

type Spot = { readonly x: number; readonly y: number; readonly rot: number }
type Pick = { readonly id: number; readonly at: number; readonly dur: number; readonly from: Spot; readonly slot: Spot }

const tierY = (tier: number): number => FLOOR_Y - CUBE * tier
const BASE: Spot = { x: TOWER_X, y: FLOOR_Y, rot: 0 }

/** はじめの ならべかた(おもちゃばこ から だした 山): 上から 順に とる */
const STOCK: Readonly<Record<number, Spot>> = {
  1: { x: STOCK_X, y: FLOOR_Y - CUBE * 2, rot: 0 },
  2: { x: STOCK_X, y: FLOOR_Y - CUBE, rot: 0 },
  3: { x: STOCK_X, y: FLOOR_Y, rot: 0 },
}
/** 1かいめ: 3つめ(id 3)は いそいで ななめに のせる → ぐらぐら の もと */
const FIRST_SLOT: Readonly<Record<number, Spot>> = {
  1: { x: TOWER_X + 0.3, y: tierY(1), rot: 0 },
  2: { x: TOWER_X - 0.3, y: tierY(2), rot: 0 },
  3: { x: TOWER_X - 2.6, y: tierY(3), rot: -9 },
}
/** くずれた あと(ひざの ほうへ ころがる): 上に あった ほど とおく */
const HEAP: Readonly<Record<number, Spot>> = {
  1: { x: 51, y: FLOOR_Y, rot: 90 },
  2: { x: 44.3, y: FLOOR_Y, rot: 0 },
  3: { x: 47.7, y: FLOOR_Y - CUBE, rot: 12 },
}
/** 2かいめ: ぜんぶ まっすぐ ていねいに */
const SECOND_SLOT: Readonly<Record<number, Spot>> = {
  3: { x: TOWER_X, y: tierY(1), rot: 0 },
  1: { x: TOWER_X, y: tierY(2), rot: 0 },
  2: { x: TOWER_X, y: tierY(3), rot: 0 },
}
/** つみあげる ばんごう(上の ブロック から) */
const FIRST_ORDER = [1, 2, 3] as const
const SECOND_ORDER = [3, 1, 2] as const

const makePicks = (order: readonly number[], first: number, period: number, dur: number, from: Readonly<Record<number, Spot>>, slot: Readonly<Record<number, Spot>>): readonly Pick[] =>
  order.map((id, i) => ({ id, at: first + period * i, dur, from: from[id], slot: slot[id] }))

const FIRST_PICKS = makePicks(FIRST_ORDER, KNEELED, 0.8, 0.45, STOCK, FIRST_SLOT)
const SECOND_PICKS = makePicks(SECOND_ORDER, AGAIN, 0.6, 0.35, HEAP, SECOND_SLOT)
const ALL_PICKS = [...FIRST_PICKS, ...SECOND_PICKS]
const releaseAt = (p: Pick): number => p.at + p.dur + HOLD
/** 2かいめを つみおえる */
const REBUILT = releaseAt(SECOND_PICKS[SECOND_PICKS.length - 1])

/** 手が ブロックの ちかい がわ(左の かお) を つかむ ときの ずれ */
const GRIP: Pt = [-3.4, 1.2]
const handFor = (s: Spot): Pt => [s.x + GRIP[0], s.y + GRIP[1]]
const blockFor = (h: Pt): Pt => [h[0] - GRIP[0], h[1] - GRIP[1]]

/* ───── つみき ───── */

type BlockState = Spot & { readonly scale: number; readonly carried: boolean }

/** とうの ぐらぐら(角度)。3つめを のせた あと だんだん おおきく、さいごは 左(こどもの ほう)へ かたむく */
function swayDeg(t: number): number {
  const grow = span(t, WOBBLE, FALL + 0.1)
  return Math.sin((t - WOBBLE) * 15) * 4.5 * grow - span(t, FALL - 0.2, FALL + 0.1) * 7
}

/** かさねた ブロック(tier 1〜3)の ぐらぐら。土台を じくに 上ほど おおきく ずれる */
function swayed(slot: Spot, tier: number, t: number): Spot {
  const a = swayDeg(t)
  const shift = Math.tan((a * Math.PI) / 180) * CUBE * tier
  return { x: slot.x + shift, y: slot.y, rot: slot.rot + a }
}

function fallStart(tier: number): number {
  return FALL + FALL_STEP * (3 - tier)
}

const TIER_OF: Readonly<Record<number, number>> = { 1: 1, 2: 2, 3: 3 }
/** おちる とき の くるくる(度) */
const SPIN: Readonly<Record<number, number>> = { 1: 25, 2: -50, 3: 70 }

function blockAt(id: number, t: number, hand: Pt): BlockState {
  const pop = Math.max(0, span(t, 0.3 + id * 0.12, 0.7 + id * 0.12, backOut))
  if (id === 0) return { ...BASE, scale: pop, carried: false }
  const first = FIRST_PICKS.find((p) => p.id === id)
  const again = SECOND_PICKS.find((p) => p.id === id)
  if (!first || !again) return { ...BASE, scale: 0, carried: false }
  const carry = (p: Pick): BlockState => {
    const grab = blockFor(hand)
    const k = span(t, p.at, p.at + 0.12)
    return { x: lerp(p.from.x, grab[0], k), y: lerp(p.from.y, grab[1], k), rot: lerp(p.from.rot, p.slot.rot, span(t, p.at, p.at + p.dur)), scale: 1, carried: true }
  }
  if (t < first.at) return { ...first.from, scale: pop, carried: false }
  if (t < releaseAt(first)) return carry(first)
  const tier = TIER_OF[id]
  const start = fallStart(tier)
  if (t < start) return { ...swayed(first.slot, tier, t), scale: 1, carried: false }
  if (t < start + FALL_DUR) {
    const p = span(t, start, start + FALL_DUR)
    const s0 = swayed(first.slot, tier, start)
    return {
      x: lerp(s0.x, HEAP[id].x, easeOut(p)),
      y: lerp(s0.y, HEAP[id].y, p * p),
      rot: lerp(s0.rot, HEAP[id].rot, p) + Math.sin(p * Math.PI) * SPIN[id],
      scale: 1,
      carried: false,
    }
  }
  if (t < again.at) return { ...HEAP[id], scale: 1, carried: false }
  if (t < releaseAt(again)) return carry(again)
  return { ...again.slot, scale: 1, carried: false }
}

/** ブロック1こ(7 x 7)。かどは まるく、上に ひかり、まんなかに まるい かざり */
function Cube({ color, x, y, rot, scale }: { readonly color: string; readonly x: number; readonly y: number; readonly rot: number; readonly scale: number }) {
  if (scale <= 0) return null
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <rect x={-HALF} y={-HALF} width={CUBE} height={CUBE} rx="1.2" fill={color} />
      <rect x={-HALF} y={HALF - 1.6} width={CUBE} height="1.6" rx="0.8" fill="#000000" opacity="0.14" />
      <rect x={-HALF + 0.6} y={-HALF + 0.6} width={CUBE - 1.2} height="1.6" rx="0.8" fill="#ffffff" opacity="0.32" />
      <circle cx="0" cy="0.4" r="1.5" fill="#ffffff" opacity="0.38" />
    </g>
  )
}

/* ───── 女の子 ───── */

const KNEEL = posture('kneel', 'right')
const STAND = posture('stand', 'right')
const REST: Limb = KNEEL.leftArm ?? { swing: 8, bend: 25 }
const HANG: Limb = { swing: 4, bend: 10 }
/** びっくりして 手が 上がる */
const STARTLE: Limb = { swing: 80, bend: 40 }
/** できた! の ばんざい */
const CHEER_ARM: Limb = { swing: 125, bend: 8 }

/** ブロックを とる・のせる とき の 上体の おじぎ(ひくい ところほど ふかく) */
const bowFor = (s: Spot): number => clamp((s.y - 66) * 0.9, 6, 30)

function leftArmKeys(): readonly (readonly [number, Limb])[] {
  const keys: (readonly [number, Limb])[] = [[0, REST]]
  ALL_PICKS.forEach((p, i) => {
    if (i === FIRST_PICKS.length) keys.push([FALL + 0.2, STARTLE], [FALL + 0.8, STARTLE], [SAD, HANG], [AGAIN - 0.3, REST])
    keys.push([p.at, { to: handFor(p.from) }], [p.at + p.dur, { to: handFor(p.slot) }], [releaseAt(p), { to: handFor(p.slot) }])
  })
  keys.push([REBUILT + 0.2, CHEER_ARM])
  return keys
}

function rightArmKeys(): readonly (readonly [number, Limb])[] {
  return [[0, REST], [WOBBLE, REST], [FALL + 0.2, STARTLE], [FALL + 0.8, STARTLE], [SAD, HANG], [AGAIN - 0.3, REST], [REBUILT + 0.2, REST], [REBUILT + 0.4, CHEER_ARM]]
}

function torsoKeys(): readonly (readonly [number, number])[] {
  const keys: (readonly [number, number])[] = [[0, 0]]
  ALL_PICKS.forEach((p, i) => {
    if (i === FIRST_PICKS.length) keys.push([FALL + 0.2, -10], [CRY, 10], [SAD, 16], [AGAIN - 0.3, 8])
    keys.push([p.at, bowFor(p.from)], [p.at + p.dur, bowFor(p.slot)], [releaseAt(p), bowFor(p.slot)])
  })
  keys.push([REBUILT + 0.25, -4])
  return keys
}

const LEFT_ARM_KEYS = leftArmKeys()
const RIGHT_ARM_KEYS = rightArmKeys()
const TORSO_KEYS = torsoKeys()

function faceAt(t: number): PersonProps['face'] {
  if (t < WALK_TO) return 'smile'
  if (t < FIRST_PICKS[2].at) return 'normal'
  if (t < FALL) return 'worried'
  if (t < CRY) return 'surprised'
  if (t < SAD) return 'cry'
  if (t < AGAIN) return 'sad'
  if (t < REBUILT) return 'strain'
  return 'joy'
}

function childAt(t: number): PersonProps {
  const walking = walk(t, { from: -16, to: CHILD_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: HEIGHT })
  const kneel = span(t, WALK_TO, KNEELED, easeInOut)
  const base = mixPose(STAND, KNEEL, kneel)
  const settled = t >= WALK_TO
  const head = keyed(t, [[0, 3], [FALL, 6], [CRY, 14], [SAD, 18], [AGAIN, 6], [REBUILT + 0.2, -6]], lerp)
  const pose = settled
    ? { ...base, leftArm: keyed<Limb>(t, LEFT_ARM_KEYS, mixLimb), rightArm: keyed<Limb>(t, RIGHT_ARM_KEYS, mixLimb), torso: keyed(t, TORSO_KEYS, lerp), head }
    : walking.pose
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face: faceAt(t),
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 1.5),
    opacity: span(t, WALK_FROM - 0.05, WALK_FROM + 0.1),
    pose,
  }
}

/* ───── まわり ───── */

/** おもちゃばこ(ふた が あいた はこ)。とうの 左がわの ゆかに おく。ブロックは はこから だした あと */
function ToyBox({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.5, backOut)
  return (
    <Layer scale={grow} origin={[10, GROUND]}>
      <rect x="3" y="87.5" width="14" height="8.5" rx="1.2" fill="#c98f52" />
      <rect x="3" y="87.5" width="14" height="2" rx="1" fill="#e0b078" />
      <path d="M4.5 93 H15.5" stroke="#a5764b" strokeWidth="0.7" />
      <circle cx="10" cy="91.2" r="1.1" fill="#f2dcae" />
    </Layer>
  )
}

/** 字の ほか の おまけ: 窓の ひかり が ゆかに おちる(できた とき に つよく) */
function Glint({ t }: SceneProps) {
  const show = span(t, REBUILT, REBUILT + 0.3) * during(t, REBUILT, INK + 0.5, 0.2)
  if (show <= 0) return null
  const lines: readonly (readonly [number, number, number, number])[] = [
    [TOWER_X - 7, tierY(3) - 6, TOWER_X - 10, tierY(3) - 9],
    [TOWER_X, tierY(3) - 7, TOWER_X, tierY(3) - 11],
    [TOWER_X + 7, tierY(3) - 6, TOWER_X + 10, tierY(3) - 9],
  ]
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="1" strokeLinecap="round">
      {lines.map(([x0, y0, x1, y1]) => (
        <path key={`${x0}-${y0}`} d={`M${x0} ${y0} L${x1} ${y1}`} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const child = childAt(t)
  const rig = personRig(child)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const blocks = [0, 1, 2, 3].map((id) => ({ id, ...blockAt(id, t, hand) }))
  const carried = blocks.find((b) => b.carried)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const landed = (id: number): number => span(t, fallStart(TIER_OF[id]) + FALL_DUR - 0.02, fallStart(TIER_OF[id]) + FALL_DUR + 0.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} />
        <ToyBox t={t} />
        <ellipse cx={TOWER_X} cy={GROUND + 0.6} rx={CUBE * 0.9 * span(t, 0.3, 0.7)} ry="1.6" fill="#000000" opacity="0.12" />
        {blocks.filter((b) => !b.carried).map((b) => (
          <Cube key={b.id} color={COLORS[b.id]} x={b.x} y={b.y} rot={b.rot} scale={b.scale} />
        ))}
        {[1, 2, 3].map((id) => (
          <Dust key={id} x={HEAP[id].x} y={GROUND} p={landed(id)} reach={7} />
        ))}
        <Person
          {...child}
          held={carried ? <Cube color={COLORS[carried.id]} x={carried.x} y={carried.y} rot={carried.rot} scale={1} /> : undefined}
        />
        <Sweat t={t} x={head[0] - headR * 0.9} y={head[1] - headR * 0.4} show={during(t, FIRST_PICKS[2].at + 0.1, FALL, 0.2)} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, FALL + 0.05, FALL + 0.7, 0.15)} dir={1} />
        <Sigh x={head[0] + headR * 0.9} y={head[1] + headR * 0.6} p={span(t, SAD, AGAIN, easeOut)} show={during(t, SAD, AGAIN, 0.15)} dir={1} />
        <Glint t={t} />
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
    { at: 0, label: 'へやに つみきが ならぶ', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が あるいてくる' },
    { at: KNEELED, label: 'ひざを ついて、つみきを つむ', sound: 'pop' },
    { at: FALL, label: 'ぐらぐら…がらがら くずれた!', sound: 'pop' },
    { at: CRY, label: 'しょんぼり' },
    { at: AGAIN, label: 'もう いちど、ていねいに つみなおす' },
    { at: REBUILT, label: 'できた! ばんざい', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '再 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
