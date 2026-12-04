/*
 * 級(きゅう): いとやさんが、ばらばらの いと(まきいと)を、じょうぶな じゅんに ならべる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(糸) … 左の かべに かかった いとの たば(ひだりの たて ながい すじ)
 *   7・8・9画目(及) … いとやさんの からだ と、ならんだ まきいと の ならび
 *                      (だいたい 同じ 場所。字に 合わせて 人を ゆがめない)
 *
 * ながれ
 *   いとやの みせが できる(かべに いとの たば、カウンターに ばらばらの まきいと)
 *   → いとやさんが あるいてきて、カウンターの うしろに たつ
 *   → 「どれから ならべよう?」と こまる(ためいき・あせ・「?」)
 *   → 細い いとから 太い いとの じゅんに、まきいと を 3回 いれかえて ならべる
 *   → ぴったり ならんで 大よろこび(両手を あげる)
 *   → ほね が ひかって、絵が うすくなり、字「級」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。
 * まきいと・カウンター・かべの いとの たば は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Question, Room, Sigh, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '級'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.9
const TURN = 2.3
const WORRY_FROM = 2.5
const WORRY_TO = 3.4
const INK = 6.9
const DONE = 10.0
const DURATION = 10.8

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── ばしょ ───── */
const FLOOR = 96
const PERSON_X = 66
const PERSON_HEIGHT = 58
/** カウンターの 上の 面(まきいと は ここに おく) */
const COUNTER_TOP = 78
const COUNTER_LEFT = 26
const COUNTER_RIGHT = 104
/** まきいと の ならぶ 場所(左から) */
const SLOTS: readonly number[] = [38, 53, 68, 83]
/** まきいと を 見やすく 大きく する ばいりつ */
const SPOOL_SCALE = 1.25

/* ───── まきいと ───── */
/** 細い じゅん に 1〜4。いろは まきいと ごとに きまっている */
const THREAD_COLORS: Readonly<Record<number, { readonly body: string; readonly dark: string }>> = {
  1: { body: '#f08fb0', dark: '#c9628a' },
  2: { body: '#f5c442', dark: '#c99a1d' },
  3: { body: '#5aa6e8', dark: '#3a7bbd' },
  4: { body: '#4fb36a', dark: '#2f8a4a' },
}
/** はじめの ならび(左から)。ばらばら */
const START_ORDER: readonly number[] = [3, 1, 4, 2]
/** はじめの かたむき(ばらばらに ころがっている) */
const START_TILT: Readonly<Record<number, number>> = { 1: -16, 2: 12, 3: 9, 4: -11 }
/** 3回の いれかえ。lifted が もちあげられて、other の うえを こえる */
const SWAPS: readonly { readonly from: number; readonly to: number; readonly lifted: number; readonly other: number }[] = [
  { from: 3.5, to: 4.2, lifted: 3, other: 1 },
  { from: 4.45, to: 5.15, lifted: 3, other: 2 },
  { from: 5.4, to: 6.1, lifted: 4, other: 3 },
]
/** もちあげる 高さ */
const HOP = 18
const spoolHeight = (rank: number): number => (6 + rank * 1.6) * SPOOL_SCALE
const spoolWidth = (rank: number): number => 5.4 + rank * 0.9

interface SpoolState {
  readonly rank: number
  readonly x: number
  readonly lift: number
  readonly tilt: number
}

/** いれかえの とちゅう まで ふくめ、各 まきいと の 場所を もとめる */
function spoolsAt(t: number): { readonly spools: readonly SpoolState[]; readonly active: { readonly swap: number; readonly k: number; readonly liftedX: number; readonly liftedTop: number } | null } {
  const slot = new Map<number, number>(START_ORDER.map((rank, i) => [rank, i]))
  const pose = new Map<number, SpoolState>()
  let active: { readonly swap: number; readonly k: number; readonly liftedX: number; readonly liftedTop: number } | null = null
  SWAPS.forEach((s, i) => {
    const k = span(t, s.from, s.to, easeInOut)
    const a = slot.get(s.lifted) ?? 0
    const b = slot.get(s.other) ?? 0
    if (k >= 1) {
      slot.set(s.lifted, b)
      slot.set(s.other, a)
    } else if (k > 0) {
      const lift = Math.sin(k * Math.PI) * HOP
      const liftedX = lerp(SLOTS[a], SLOTS[b], k)
      pose.set(s.lifted, { rank: s.lifted, x: liftedX, lift, tilt: 0 })
      pose.set(s.other, { rank: s.other, x: lerp(SLOTS[b], SLOTS[a], k), lift: 0, tilt: 0 })
      active = { swap: i, k, liftedX, liftedTop: COUNTER_TOP - spoolHeight(s.lifted) - lift }
    }
  })
  // ならべおわる(さいごの いれかえ が すむ)と、かたむき が なおって まっすぐに なる
  const tidy = span(t, SWAPS[0].from - 0.4, SWAPS[0].from, easeOut)
  const spools = [1, 2, 3, 4].map((rank): SpoolState => {
    const moving = pose.get(rank)
    if (moving) return moving
    const s = slot.get(rank) ?? 0
    // はじめ ばらばら → いれかえの じゅんびで 少し そろう → ならんだら まっすぐ
    const placed = SWAPS.every((sw) => t >= sw.to)
    return { rank, x: SLOTS[s] + (placed ? 0 : (START_TILT[rank] ?? 0) * 0.05 * (1 - tidy)), lift: 0, tilt: (placed ? 0 : (START_TILT[rank] ?? 0)) * (1 - tidy * 0.7) }
  })
  return { spools, active }
}

/** まきいと 1つ。ふとい いとほど からだが 大きく、まいた すじ も ふとい */
function Spool({ x, rank, lift, tilt }: SpoolState) {
  const h = spoolHeight(rank) / SPOOL_SCALE
  const w = spoolWidth(rank)
  const c = THREAD_COLORS[rank]
  const flange = w + 3
  const stripes = [0.28, 0.5, 0.72]
  return (
    <g transform={`translate(${x.toFixed(2)} ${(COUNTER_TOP - lift).toFixed(2)}) rotate(${tilt.toFixed(1)}) scale(${SPOOL_SCALE})`}>
      <ellipse cx="0" cy="0.4" rx={flange / 2} ry="1" fill="#000000" opacity="0.1" />
      <rect x={-flange / 2} y={-1.5} width={flange} height="1.5" rx="0.6" fill="#d9c7a5" />
      <rect x={-w / 2} y={-h + 1.2} width={w} height={h - 2.4} fill={c.body} />
      {stripes.map((p) => (
        <path key={p} d={`M${-w / 2} ${-h + 1.2 + (h - 2.4) * p} H${w / 2}`} stroke={c.dark} strokeWidth={0.25 + rank * 0.18} />
      ))}
      <rect x={-flange / 2} y={-h} width={flange} height="1.5" rx="0.6" fill="#e6d6b6" />
      {/* とびだした いとの はし */}
      <path d={`M${w / 2} ${-h * 0.5} q2.2 1.2 2.6 3.4`} fill="none" stroke={c.body} strokeWidth={0.5 + rank * 0.15} strokeLinecap="round" />
    </g>
  )
}

/* ───── みせ ───── */

/** かべに かかった いとの たば(1〜6画目 の あたりに ながく たれる) */
function HangingSkeins({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.7, backOut)
  const sway = wave(t, 3.2) * 1.2
  const skeins = [
    { x: 14, len: 24, color: '#f08fb0' },
    { x: 24, len: 32, color: '#f5c442' },
    { x: 34, len: 28, color: '#5aa6e8' },
  ]
  return (
    <g>
      <rect x="9" y="17" width="31" height="2.2" rx="1" fill={PALETTE.furnitureDark} />
      {skeins.map((s, i) => (
        <Layer key={s.x} rotate={sway * (i % 2 === 0 ? 1 : -1)} origin={[s.x, 19]} scaleY={grow}>
          <ellipse cx={s.x} cy={19 + s.len / 2} rx="3.2" ry={s.len / 2} fill="none" stroke={s.color} strokeWidth="2.2" />
          <ellipse cx={s.x} cy={19 + s.len / 2} rx="1.6" ry={s.len / 2 - 1.5} fill="none" stroke={s.color} strokeWidth="0.8" opacity="0.7" />
          <rect x={s.x - 2.2} y={19 + s.len * 0.2} width="4.4" height="1.6" rx="0.6" fill="#ffffff" opacity="0.85" />
        </Layer>
      ))}
    </g>
  )
}

/** カウンター(いとやさん の まえ)。人の あとに 描いて、こしから 下を かくす */
function Counter({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.7, backOut)
  return (
    <Layer scaleY={grow} origin={[65, 100]}>
      <rect x={COUNTER_LEFT} y={COUNTER_TOP} width={COUNTER_RIGHT - COUNTER_LEFT} height={104 - COUNTER_TOP} fill={PALETTE.furniture} />
      <rect x={COUNTER_LEFT - 1} y={COUNTER_TOP - 1.2} width={COUNTER_RIGHT - COUNTER_LEFT + 2} height="2.4" rx="0.8" fill={PALETTE.furnitureLight} />
      <path d={`M${COUNTER_LEFT + 3} ${COUNTER_TOP + 6} H${COUNTER_RIGHT}`} stroke={PALETTE.furnitureDark} strokeWidth="0.4" opacity="0.5" />
    </Layer>
  )
}

/* ───── いとやさん ───── */

const IDLE: Limb = { swing: 6, bend: 10 }
/** よろこんで 両手を あげる */
const CHEER_ARM: Limb = { swing: 150, bend: 18 }

function shopkeeperAt(t: number, active: ReturnType<typeof spoolsAt>['active']): PersonProps {
  const walking = walk(t, { from: -16, to: PERSON_X, start: ARRIVE_FROM, end: TURN - 0.05, build: 'adult', height: PERSON_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'front')
  const asRight = (swap: number): boolean => swapMid(swap) < PERSON_X
  const working = SWAPS.some((s) => t >= s.from - 0.3 && t <= s.to + 0.25)
  let right: Limb = IDLE
  let left: Limb = IDLE
  SWAPS.forEach((s, i) => {
    const w = span(t, s.from - 0.3, s.from, easeOut) * (1 - span(t, s.to, s.to + 0.25, easeInOut))
    if (w <= 0) return
    const grab: Limb = active && active.swap === i ? { to: [active.liftedX, active.liftedTop - 1.2], depth: 7 } : { to: [swapStart(i), COUNTER_TOP - spoolHeight(s.lifted) - 1.2], depth: 7 }
    // 左右 の えらび(まんなか より 左なら 右手 = 画面の 左)
    if (asRight(i)) right = mixLimb(right, grab, w)
    else left = mixLimb(left, grab, w)
  })
  const cheer = span(t, 6.2, 6.7, easeInOut)
  right = mixLimb(right, CHEER_ARM, cheer)
  left = mixLimb(left, CHEER_ARM, cheer)
  const worried = t >= WORRY_FROM && t < SWAPS[0].from - 0.2
  const face = t < WORRY_FROM ? 'normal' : worried ? 'worried' : cheer > 0.1 ? 'joy' : t > SWAPS[2].to ? 'smile' : 'normal'
  const stand = posture('stand', 'front')
  return {
    ...walking,
    ...(t < TURN ? {} : turn),
    y: FLOOR,
    build: 'adult',
    height: PERSON_HEIGHT,
    look: { ...LOOKS.woman },
    face,
    gazeY: working ? 1 : 0,
    pose: t < TURN ? walking.pose : mixPose(stand, { rightArm: right, leftArm: left, head: worried ? 6 : 0, torso: working ? 2 : 0 }, 1),
    lift: Math.sin(span(t, 6.3, 6.9) * Math.PI) * 1.5,
  }
}

/** いれかえ i の まえの、まきいと の ならび(rank → 何ばんめ) */
function slotsBefore(i: number): ReadonlyMap<number, number> {
  return SWAPS.slice(0, i).reduce((pos, s) => new Map(pos).set(s.lifted, pos.get(s.other) ?? 0).set(s.other, pos.get(s.lifted) ?? 0), new Map<number, number>(START_ORDER.map((rank, idx) => [rank, idx])))
}
/** いれかえ i で、もちあげる まきいと の はじめの よこ いち */
const swapStart = (i: number): number => SLOTS[slotsBefore(i).get(SWAPS[i].lifted) ?? 0]
/** いれかえ i の まんなか の よこ いち(どちらの 手を つかうか きめる) */
const swapMid = (i: number): number => (swapStart(i) + SLOTS[slotsBefore(i).get(SWAPS[i].other) ?? 0]) / 2

/** まどべの 小鳥: とんできて、いれかえを のぞきこむ */
function WindowBird({ t }: SceneProps) {
  const arrive = span(t, 1.6, 2.4, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const hop = landed ? Math.max(0, wave(t, 1.3)) * 0.8 : 0
  const x = lerp(120, 87, arrive)
  const y = lerp(6, 34, arrive) - Math.sin(arrive * Math.PI) * 6 - hop
  return <Bird x={x} y={y} t={t} flying={!landed} facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const { spools, active } = spoolsAt(t)
  const person = shopkeeperAt(t, active)
  const head = personRig(person).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const pop = span(t, 0.35, 0.8, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={[74, 12, 26, 22]} />
        <HangingSkeins t={t} />
        <WindowBird t={t} />
        <Layer opacity={span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.1)}>
          <Person {...person} />
        </Layer>
        <Counter t={t} />
        <Layer scale={pop} origin={[60, COUNTER_TOP]}>
          {spools.map((s) => (
            <Spool key={s.rank} {...s} />
          ))}
        </Layer>
        <Sweat t={t} x={head[0] + 9} y={head[1] - 6} show={during(t, WORRY_FROM + 0.1, WORRY_TO, 0.2)} dir={1} />
        <Sigh x={head[0] + 5} y={head[1] + 5} p={span(t, WORRY_FROM + 0.3, WORRY_TO + 0.3, easeOut)} show={during(t, WORRY_FROM + 0.3, WORRY_TO + 0.3, 0.2)} dir={1} />
        <Question x={head[0] - 12} y={head[1] - 12} show={during(t, WORRY_FROM + 0.2, SWAPS[0].from, 0.2)} t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'いとやの みせが できる', sound: 'pop' },
    { at: ARRIVE_FROM, label: 'いとやさんが やってくる' },
    { at: WORRY_FROM, label: 'ばらばらの いとに こまる' },
    { at: SWAPS[0].from, label: '細い いとから 太い いとの じゅんに ならべる', sound: 'pop' },
    { at: 6.2, label: 'ぴったり ならんだ! 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '級 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
