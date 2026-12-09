/*
 * 署(しょ): 町を あみの 目の ように 3つに わけて、みんなで まもる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(罒)  … やくしょ の やねの 上の 大きな 町の 地図。わく と、町を 3つに わける 2本の しきり
 *   6画目(一)     … 地図を ささえる 横木
 *   7画目(丨)     … 地図の 柱
 *   8画目(一)     … やくしょ の ひさし(やね)
 *   9画目(ノ)     … やね の かたむき
 *   10〜13画目(日) … やくしょ の とびら と その まわり
 *   (まもる 人は 3人。左・まん中・右 の 町を それぞれ うけもつ)
 *
 * ながれ
 *   やくしょ が たつ → 町長さんが 「町が 広すぎて まもれない」と こまる
 *   → 地図に しきり が 入って 3つの 町に わかれる → 町長さんが ひらめく
 *   → 2人の 仲間が かけつける → 3人 それぞれ 自分の 町の ほうを むいて けいれい
 *   → 3つの 町が じゅんに ぱっと ひかる → ほね が ひかって、絵が うすくなり、字「署」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, ByDepth, CLOTHES, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sweat, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '署'

/** くぎり の時間(秒) */
const COME = 0.9
const STOP = 2.0
/** 地図に しきり が 入る */
const DIVIDE = 2.3
/** ひらめく */
const IDEA = 3.5
/** 仲間が かけつける */
const HELP = 3.9
const ARRIVE = 5.2
/** けいれい の じゅん ばん(町長さん → まん中 → 右) */
const SALUTE = [5.7, 6.3, 6.9] as const
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
/** 3人 の 立つ 場所(こし の x)。左・まん中・右 の 町に 1人ずつ */
const SPOTS = [22, 56, 94] as const
/** 町の 色(左・まん中・右) */
const TOWN_COLORS = ['#f2a7a0', '#8fcdf2', '#a8dc9a'] as const
/** 地図の わく */
const BOARD = { left: 23, top: 11, right: 83.5, bottom: 30 }
/** しきり の x(3・4画目) */
const DIVIDERS = [44, 62] as const

/** やくしょ。やね の ひさし(8画目)・とびら(日) を 字に あわせる */
function Office({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  return (
    <Layer scaleY={rise} scaleX={0.85 + 0.15 * rise} origin={[54, 98]} opacity={Math.min(1, rise * 2)}>
      <ellipse cx="54" cy="98" rx="46" ry="2.6" fill="#000000" opacity="0.1" />
      {/* かべ */}
      <rect x="21" y="58" width="68" height="40" rx="1.5" fill="#f3e4c4" />
      <rect x="21" y="58" width="68" height="3" fill="#d9c59b" />
      {/* とびら(日): わく と 2まい の いた */}
      <rect x="40.2" y="69.5" width="34" height="28.5" rx="2" fill="#a86f48" />
      <rect x="42.4" y="72" width="29.6" height="11" rx="1" fill="#f6d27a" />
      <rect x="42.4" y="85.6" width="29.6" height="11" rx="1" fill="#c88a5b" />
      <circle cx="69.6" cy="84.6" r="1.1" fill="#ffe9a8" />
      {/* やね */}
      <path d="M13 58.5 L24 47 L86 47 L97 58.5 Z" fill="#c4553f" />
      <path d="M13 58.5 L97 58.5 L96 56 L14 56 Z" fill="#a8412e" />
      <path d="M24 47 L86 47 L90 51 L20 51 Z" fill="#d96c52" />
    </Layer>
  )
}

/** 地図の 3つの 町。ひかる(pulse)と 白く ぱっと なる */
function Town({ i, t, grow, pulse }: { readonly i: number; readonly t: number; readonly grow: number; readonly pulse: number }) {
  const edges = [BOARD.left, DIVIDERS[0], DIVIDERS[1], BOARD.right]
  const x0 = edges[i]
  const x1 = edges[i + 1]
  const w = x1 - x0
  const cx = x0 + w / 2
  const sway = wave(t, 2.4, i) * 0.4
  return (
    <g>
      <rect x={x0} y={BOARD.top} width={w} height={BOARD.bottom - BOARD.top} fill={TOWN_COLORS[i]} opacity={0.25 + 0.75 * grow} />
      {/* 町の しるし: 小さな いえ 2けん */}
      <g opacity={grow}>
        <path d={`M${cx - 6.6} 24 l3.6 -3.8 l3.6 3.8 Z`} fill="#c4553f" transform={`translate(0 ${sway})`} />
        <rect x={cx - 6} y="24" width="6" height="3.6" fill="#fff6e0" />
        <path d={`M${cx + 1} 21 l3 -3.2 l3 3.2 Z`} fill="#8a5a8c" />
        <rect x={cx + 1.5} y="21" width="5" height="3" fill="#fff6e0" />
      </g>
      <rect x={x0} y={BOARD.top} width={w} height={BOARD.bottom - BOARD.top} fill="#ffffff" opacity={pulse * 0.7} />
    </g>
  )
}

/** 町の 地図(やねの 上の 大きな 看板)。ささえる 柱 と 横木 も ここに 含む */
function MapBoard({ t }: SceneProps) {
  const post = span(t, 0.3, 0.9, backOut)
  const board = span(t, 0.6, 1.2, backOut)
  const divide = span(t, DIVIDE, DIVIDE + 0.8, easeInOut)
  const color = span(t, DIVIDE + 0.6, DIVIDE + 1.2)
  const pulses = SALUTE.map((s) => Math.sin(span(t, s, s + 0.6) * Math.PI))
  // 地図の 3つの 町 は 左 → まん中 → 右。けいれい する 人 と おなじ じゅん に ひかる
  const order = [pulses[0], pulses[1], pulses[2]]
  return (
    <>
      <Layer scaleY={post} origin={[52, 48]}>
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={3.6} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={3} />
      </Layer>
      <Layer scale={board} origin={[53, 30]}>
        <rect x={BOARD.left - 2} y={BOARD.top - 2} width={BOARD.right - BOARD.left + 4} height={BOARD.bottom - BOARD.top + 4} rx="2.4" fill={PALETTE.bark} />
        <rect x={BOARD.left} y={BOARD.top} width={BOARD.right - BOARD.left} height={BOARD.bottom - BOARD.top} fill="#f6ecd2" />
        {/* しきり が 入る まえ は 1つの 大きな 町 */}
        {[0, 1, 2].map((i) => (
          <Town key={i} i={i} t={t} grow={color} pulse={order[i]} />
        ))}
        {/* しきり(あみ の 目): うえ から したへ のびる */}
        {DIVIDERS.map((x) => (
          <rect key={x} x={x - 1} y={BOARD.top} width="2" height={(BOARD.bottom - BOARD.top) * divide} fill={PALETTE.bark} />
        ))}
        {/* 町の 道(しきり が 入る まえ) */}
        <path d="M26 20 q10 -4 20 0 t20 0 t16 -1" fill="none" stroke="#c9b48a" strokeWidth="1.6" strokeLinecap="round" opacity={1 - divide} />
      </Layer>
    </>
  )
}

interface Guard {
  readonly place: Placement
  readonly face: Expression
  /** 画面で 見える あたま の まんなか と 半径 */
  readonly saluteTo: readonly [number, number]
}

/** 3人 に ついて、そのときの 場所・かっこう を 返す */
function guardAt(t: number, index: 0 | 1 | 2): Guard {
  const leader = index === 0
  const build = leader ? 'adult' : 'teen'
  const height = leader ? 58 : 51
  const spot = SPOTS[index]
  const salute = SALUTE[index]
  const fromRight = index === 2
  const start = leader ? COME : fromRight ? HELP + 0.2 : HELP
  const end = leader ? STOP : ARRIVE - (fromRight ? 0.5 : 0)
  const walking = walk(t, { from: fromRight ? 128 : -16, to: spot, start, end, build, height, armSwing: leader ? 16 : 30, step: height * 0.36 })
  const done = t >= end + 0.1
  const turn = turnAround(t, end + 0.1, fromRight ? 'left' : 'right', 'front')
  const base = { ...walking, ...(done ? turn : {}), y: leader ? GROUND : index === 1 ? GROUND + 2.4 : GROUND }
  const stand: PersonPose = { torso: 0, head: 0 }
  const rigPlace = { ...base, build, height, pose: stand } as Placement
  const rig = personRig({ ...rigPlace, facing: 'front' })
  const head = rig.world.head
  const r = rig.body.headR * rig.scale
  // けいれい: 画面 の 左 の うで(人の 右うで)の 手 を ひたい へ
  const saluteTo: readonly [number, number] = [head[0] - r * 0.95, head[1] - r * 0.55]
  const up = span(t, salute, salute + 0.35, easeOut) * (1 - span(t, salute + 0.85, salute + 1.15))
  const hang = { swing: 4, bend: 8 }
  // 町長さんは はじめ、こまって 手を あたまへ(ためいき)。ひらめいた あと、地図を さす
  let pose: PersonPose
  if (!done) {
    pose = { ...walking.pose, torso: leader ? 5 : 0, head: leader ? 8 : 0 }
  } else if (leader) {
    const worry = 1 - span(t, IDEA, IDEA + 0.3)
    const pointUp = span(t, IDEA, IDEA + 0.35, easeOut) * (1 - span(t, HELP + 0.9, HELP + 1.3))
    const goal: readonly [number, number] = [BOARD.left + 6, BOARD.bottom - 3]
    const pointing = mixLimb(hang, { to: goal }, pointUp)
    const right = up > 0 ? mixLimb(pointing, { to: saluteTo }, up) : pointing
    pose = { rightArm: right, leftArm: { swing: 4 + 6 * worry, bend: 8 }, head: -4 * (1 - worry) - 6 * worry + 4, torso: 0 }
  } else {
    pose = { rightArm: mixLimb(hang, { to: saluteTo }, up), leftArm: hang, head: 0, torso: 0 }
  }
  const asked = t >= SALUTE[index] && t < SALUTE[index] + 1.2
  const face: Expression = leader ? (t < DIVIDE ? 'worried' : t < IDEA ? 'worried' : t < SALUTE[0] ? 'surprised' : 'smile') : t < ARRIVE ? 'normal' : asked ? 'joy' : t < salute ? 'normal' : 'smile'
  return { place: { ...base, pose } as Placement, face, saluteTo }
}

/** 3人 の 見た目 */
const LOOKS_OF = [
  { ...LOOKS.man, top: CLOTHES.blue.top },
  { ...LOOKS.studentGirl },
  { ...LOOKS.student },
] as const

function Guards({ t }: SceneProps) {
  const items = ([0, 1, 2] as const).map((i) => {
    const g = guardAt(t, i)
    const started = t >= (i === 0 ? COME : HELP) - 0.05
    return { i, g, started }
  })
  return (
    <ByDepth
      items={items
        .filter((it) => it.started)
        .map((it) => ({
          key: String(it.i),
          z: it.g.place.y ?? GROUND,
          node: <Person {...it.g.place} build={it.i === 0 ? 'adult' : 'teen'} height={it.i === 0 ? 58 : 51} look={LOOKS_OF[it.i]} face={it.g.face} />,
        }))}
    />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const leader = guardAt(t, 0)
  const head = personRig({ ...leader.place, build: 'adult', height: 58, facing: leader.place.facing ?? 'front' }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sweat = during(t, COME + 0.3, STOP + 0.4, 0.2)
  const notice = during(t, IDEA, IDEA + 0.7, 0.15)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 12]} />
        <Office t={t} />
        <MapBoard t={t} />
        <Guards t={t} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={sweat} />
        <Notice x={head[0] + 8} y={head[1] - 6} r={4} show={notice} />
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
    { at: 0, label: 'やくしょ が たつ', sound: 'pop' },
    { at: COME, label: '町長さんが こまって やってくる' },
    { at: DIVIDE, label: '地図に しきり が 入って 3つの 町に わかれる', sound: 'pop' },
    { at: IDEA, label: 'そうだ! みんなで わけて まもろう' },
    { at: HELP, label: '仲間が かけつける' },
    { at: SALUTE[0], label: '3人 それぞれ 自分の 町を まもる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '署 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
