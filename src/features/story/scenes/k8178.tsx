/*
 * 腸(ちょう): おにぎりを たべると、おなかの 中で ながい ちょうが くねくね はたらく。
 *
 * ほね(画と絵の対応)
 *   月(1〜4画目)  … 左がわの 子どもの からだ(月 = にくづき = からだ)。たてに ながい どう と あし、おなか
 *   昜(5〜13画目) … 右がわの「おなかの 中」の まど。ながい ちょうが うねって つづく
 *                    (字の 右がわ の おおきさ に まど を そろえた。ちょうの 形は 字と ぴったり でなくて よい)
 *
 * ながれ
 *   おなかを すかせた 子が あるいてきて、こちらを むく(まゆが ハの字)
 *   → おにぎりを もらって、ぱくっ ぱくっ と たべる(にっこり)
 *   → おなかが ぽっと ひらいて、中の ようすが 見える: ながい ちょうが のびて、くねくね うごき、たべものが おくられていく
 *   → 子は おなかを ぽんぽん して にっこり(元気が わく)
 *   → ほね が ひかって、絵が うすくなり、字「腸」が のこる
 *
 * 人は Person(あるきは walk、ふりむきは turnAround)。おにぎり・ちょう・おなかの まど は この場面で 描く。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Person, personRig, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '腸'

/** くぎり の時間(秒) */
const WALK_FROM = 0.3
const TURN = 1.6
const RICE_IN = 2.0
/** おにぎりを かじる ところ(口まで 上げた しゅんかん) */
const BITES = [2.7, 3.4, 4.1] as const
const WINDOW_OPEN = 4.5
const GROW_FROM = 4.9
const GROW_TO = 5.9
const INK = 7.4
const DONE = 10.9
const DURATION = 11.7

const GROUND = 96
const KID_X = 28
const KID_HEIGHT = 44
/** おなかの まんなか(まど は ここから ひらく) */
const BELLY: Pt = [KID_X, 73]

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった うでを とおり、あいだを なめらかに つなぐ */
function armAt(t: number, keys: readonly (readonly [number, Limb])[]): Limb {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return mixLimb(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** 立った 子ども の 関節の 場所(口・手の 高さ を きめる もと) */
const STAND: PersonProps = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'front', look: LOOKS.boy }
const STAND_RIG = personRig(STAND)
const HEAD = STAND_RIG.world.head
/** くち の 場所 と、おにぎり を もつ 手 の 場所(むね の まえ) */
const MOUTH: Pt = [HEAD[0] + 3, HEAD[1] + 4]
const CHEST_HAND: Pt = [KID_X + 7, 70]
const BELLY_HAND: Pt = [KID_X - 5, 74]
const REACH = 6
const HANG: Limb = { swing: 5, bend: 8 }

/** 食べた あとの おにぎり の 大きさ(かじるたびに 小さく) */
function riceSize(t: number): number {
  const made = span(t, RICE_IN, RICE_IN + 0.3, backOut)
  const bites = BITES.reduce((n, at) => n + span(t, at, at + 0.05), 0)
  return made * Math.max(0, 1 - bites * 0.36)
}

function kidAt(t: number) {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: TURN, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const chew = BITES.reduce((s, at) => s + Math.abs(Math.sin(span(t, at + 0.05, at + 0.6) * Math.PI * 2)) * during(t, at + 0.05, at + 0.6, 0.05), 0)
  // おにぎりを もつ 手(画面の 右 = 子の 左手): むね → 口 → むね → 口 → …
  const rice = armAt(t, [
    [RICE_IN - 0.3, HANG],
    [RICE_IN, { to: CHEST_HAND, depth: REACH }],
    [BITES[0] - 0.3, { to: CHEST_HAND, depth: REACH }],
    [BITES[0], { to: MOUTH, depth: REACH }],
    [BITES[0] + 0.25, { to: CHEST_HAND, depth: REACH }],
    [BITES[1] - 0.3, { to: CHEST_HAND, depth: REACH }],
    [BITES[1], { to: MOUTH, depth: REACH }],
    [BITES[1] + 0.25, { to: CHEST_HAND, depth: REACH }],
    [BITES[2] - 0.3, { to: CHEST_HAND, depth: REACH }],
    [BITES[2], { to: MOUTH, depth: REACH }],
    [BITES[2] + 0.3, HANG],
  ])
  // 右手(画面の 左)は ずっと おなかに あてる。おなか が ぽんぽん なる ときは はずむ
  const pat = span(t, WINDOW_OPEN + 1.2, DONE - 1.2) * Math.abs(wave(t, 0.8)) * 1.2
  const tummy: Limb = { to: [BELLY_HAND[0], BELLY_HAND[1] - pat], depth: REACH }
  const pose = t < TURN ? walking.pose : { rightArm: tummy, leftArm: rice, torso: 0, head: chew * 4 }
  const face = t < RICE_IN + 0.2 ? ('worried' as const) : t < WINDOW_OPEN ? ('smile' as const) : ('joy' as const)
  return { ...walking, ...(t < TURN ? {} : turn), y: GROUND, look: LOOKS.boy, face, pose }
}

/** おにぎり(しろい ごはんに のりの おび)。手の さきに もつ */
function RiceBall({ at, size }: { readonly at: Pt; readonly size: number }) {
  if (size <= 0.02) return null
  return (
    <Layer x={at[0]} y={at[1] - 3} scale={size * 1.25} origin={[0, 0]}>
      <path d="M0 -5.4 Q1.8 -5.4 4.4 -1 Q6 3.4 3.6 4 L-3.6 4 Q-6 3.4 -4.4 -1 Q-1.8 -5.4 0 -5.4 Z" fill="#fbfbf4" />
      <path d="M-3.6 4 Q-6 3.4 -4.4 -1 Q-2.6 -4.2 -0.6 -5.2 Q-2.6 0 -2 4 Z" fill="#e4e3d2" />
      <path d="M-2.4 1.2 L2.4 1.2 L2.9 4 L-2.9 4 Z" fill="#2f3b34" />
    </Layer>
  )
}

/* ───── おなかの 中(右の まど) ───── */

const WIN = { x: 50, y: 9, w: 52, h: 73 } as const
/** ちょう の 行(よこに すすむ 道) */
const ROWS = 6
const ROW_Y0 = 20
const ROW_GAP = 11
const ROW_X0 = 60
const ROW_X1 = 92
const TURN_R = ROW_GAP / 2

/** ちょう の 中心線の 点(ながい 道が ジグザグ に つづく) */
function gutPoints(): readonly Pt[] {
  const pts: Pt[] = []
  for (let k = 0; k < ROWS; k += 1) {
    const y = ROW_Y0 + k * ROW_GAP
    const dir = k % 2 === 0 ? 1 : -1
    const from = dir === 1 ? ROW_X0 : ROW_X1
    const to = dir === 1 ? ROW_X1 : ROW_X0
    for (let i = 0; i <= 12; i += 1) pts.push([lerp(from, to, i / 12), y])
    if (k < ROWS - 1) {
      for (let i = 1; i <= 8; i += 1) {
        const th = (i / 9) * Math.PI
        pts.push([to + dir * TURN_R * Math.sin(th), y + TURN_R - TURN_R * Math.cos(th)])
      }
    }
  }
  return pts
}
const GUT: readonly Pt[] = gutPoints()

/** ちょう の うねり(動くと 道が くねくね ゆれる)。はば も 波の ように ふくらむ */
function wriggle(t: number, i: number, amount: number): Pt {
  const [x, y] = GUT[i]
  return [x, y + Math.sin(i * 0.45 - t * 5.2) * 1.1 * amount]
}

function gutPath(t: number, count: number, amount: number): string {
  const n = Math.min(GUT.length, Math.max(2, Math.floor(count)))
  return Array.from({ length: n }, (_, i) => {
    const [x, y] = wriggle(t, i, amount)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }).join(' ')
}

/** おなかの 中の まど。ちょうが のびて、くねくね うごき、たべものが おくられる */
function Belly({ t }: SceneProps) {
  const open = span(t, WINDOW_OPEN, WINDOW_OPEN + 0.5, backOut)
  if (open <= 0) return null
  const grow = span(t, GROW_FROM, GROW_TO, easeInOut)
  const working = span(t, GROW_TO - 0.4, GROW_TO + 0.4)
  const shown = grow * GUT.length
  const path = gutPath(t, shown, working)
  const squeeze = 1 + wave(t, 0.6) * 0.1 * working
  // たべもの: 入口から 出口へ ながれる。すすむほど 小さく なる(こなされる)
  const bits = [0, 1, 2, 3, 4, 5].map((i) => {
    const p = ((t - GROW_TO) * 0.2 + i / 6) % 1
    return { p, i }
  })
  return (
    <>
      {/* おなかから まどへ ひろがる ひかり */}
      <Layer scale={open} origin={[BELLY[0], BELLY[1]]}>
        <path d={`M${BELLY[0] + 3} ${BELLY[1] - 2} L${WIN.x} ${WIN.y + 26} L${WIN.x} ${WIN.y + WIN.h - 4} L${BELLY[0] + 3} ${BELLY[1] + 3} Z`} fill="#f7c9bf" opacity="0.7" />
        <circle cx={BELLY[0]} cy={BELLY[1]} r="4.4" fill="#f7c9bf" opacity="0.8" />
      </Layer>
      <Layer scale={open} origin={[WIN.x, BELLY[1]]}>
        <rect x={WIN.x - 2} y={WIN.y - 2} width={WIN.w + 4} height={WIN.h + 4} rx="9" fill="#f0a9a0" />
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx="7.5" fill="#ffe9e3" />
        {/* ちょう: こい ふち → ピンク → ハイライト の じゅん */}
        {path && (
          <>
            <path d={path} fill="none" stroke="#d9707c" strokeWidth={6.6 * squeeze} strokeLinecap="round" strokeLinejoin="round" />
            <path d={path} fill="none" stroke="#f59aa4" strokeWidth={5 * squeeze} strokeLinecap="round" strokeLinejoin="round" />
            <path d={path} fill="none" stroke="#ffd0d4" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" transform="translate(0 -1.2)" />
          </>
        )}
        {working > 0 &&
          bits.map(({ p, i }) => {
            const idx = p * (GUT.length - 1)
            if (idx > shown - 1) return null
            const lo = Math.floor(idx)
            const [x0, y0] = wriggle(t, lo, working)
            const [x1, y1] = wriggle(t, Math.min(GUT.length - 1, lo + 1), working)
            const k = idx - lo
            return <circle key={i} cx={lerp(x0, x1, k)} cy={lerp(y0, y1, k)} r={Math.max(0.5, (2 - p * 1.2) * working)} fill="#f6d36a" />
          })}
      </Layer>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const happy = during(t, WINDOW_OPEN + 1.2, DONE - 0.8, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.2, WALK_FROM + 0.1)}>
          <Person {...kid} />
          <RiceBall at={hand} size={riceSize(t)} />
          <Hearts t={t} x={KID_X + 10} y={HEAD[1] - 7} show={happy} />
        </Layer>
        <Belly t={t} />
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
    { at: 0, label: 'おなかを すかせた 子が あるいてくる', sound: 'pop' },
    { at: RICE_IN, label: 'おにぎりを もらう', sound: 'pop' },
    { at: BITES[0], label: 'ぱくっ ぱくっ と たべる' },
    { at: WINDOW_OPEN, label: 'おなかの 中が 見える。ながい ちょうが のびる', sound: 'pop' },
    { at: GROW_TO, label: 'くねくね うごいて、たべものを おくる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '腸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
