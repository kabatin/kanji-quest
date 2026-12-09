/*
 * 蒸(むす): おばあちゃんが、はっぱを しいた せいろに おまんじゅう。したから ゆげが もくもく。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(艹)   … へやに かけた ひもに さがる はっぱ(はっぱ は せいろにも しく)
 *   4〜8画目        … せいろの ふたの うえに たちのぼる ゆげ と ふくらんだ おまんじゅう
 *   9画目(一)       … せいろ と かまどの うえの いた(せいろの そこ)
 *   10〜13画目(灬)  … かまどで もえる 4つの ほのお
 *
 * ながれ
 *   かまどに 火が ついている → おばあちゃんが おまんじゅうを のせた おさらを もって くる
 *   → せいろの ふたを あけ、はっぱを しいた 中へ おまんじゅうを いれて ふたを しめる
 *   → したから ゆげが もくもく。ふたが かたかた ゆれる、おばあちゃん まちどおしい
 *   → ふたを あけると ゆげが ぶわっ。おまんじゅうが ふくらんで 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「蒸」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flame, Hearts, holdPose, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Room, shade, walk, type Placement } from '../sceneFigures'

const CHAR = '蒸'

/** くぎり の時間(秒) */
const ARRIVE = 1.6
/** ふたを あけて、おまんじゅうを いれる */
const OPEN1 = 1.8
const TOSS = 2.5
const CLOSE = 3.4
/** ゆげ が もくもく */
const STEAM = 3.8
/** もういちど ふたを あける */
const OPEN2 = 5.5
const INK = 6.7
const DONE = 9.7
const DURATION = 10.4

const GROUND = 96
/** おばあちゃんの こし の x と 背の高さ(おとな と 子ども の あいだ) */
const GRAN_X = 98
const GRAN_HEIGHT = 52

/** せいろ: よこはば と のぞき口 */
const POT_L = 30
const POT_R = 86
const POT_MID = (POT_L + POT_R) / 2
const RIM_Y = 60
const POT_BOTTOM = 78
/** ふた の ちょうつがい の かわり に なる 左はし(ここを じくに ななめに あく) */
const LID_HINGE: readonly [number, number] = [POT_L - 2, RIM_Y]
const LID_WIDTH = POT_R + 2 - LID_HINGE[0]
const LID_OPEN_DEG = 16

/** おまんじゅう が すわる 3つの 場所 */
const SEATS: readonly (readonly [number, number])[] = [
  [44, 58],
  [58, 58],
  [72, 58],
]
const DOUGH = '#f3e3c2'
const STEAMED = '#fffdf6'

const lidAngle = (open: number) => (-LID_OPEN_DEG * Math.PI * open) / 180
/** ふた の 右はし(おばあちゃん が つかむ ところ) */
function lidEdge(open: number): readonly [number, number] {
  const a = lidAngle(open)
  return [LID_HINGE[0] + LID_WIDTH * Math.cos(a), LID_HINGE[1] + LID_WIDTH * Math.sin(a)]
}

/** ふた が どれだけ あいているか(0 = しまっている、1 = あいている) */
function lidOpen(t: number): number {
  return span(t, OPEN1, OPEN1 + 0.5, easeInOut) - span(t, CLOSE, CLOSE + 0.5, easeInOut) + span(t, OPEN2, OPEN2 + 0.5, easeInOut)
}

/** おばあちゃん の 右手 が ふた を つかんでいる どうか */
function gripWeight(t: number): number {
  const first = span(t, OPEN1 - 0.3, OPEN1, easeOut) * (1 - span(t, CLOSE + 0.5, CLOSE + 0.8, easeInOut))
  return Math.max(first, span(t, OPEN2 - 0.3, OPEN2, easeOut))
}

/** おばあちゃん の 場所・かっこう(あるく → おさらを もって たつ → ふたを あける) */
function grandmaAt(t: number) {
  const w = walk(t, { from: 128, to: GRAN_X, start: 0.5, end: ARRIVE, build: 'elder', height: GRAN_HEIGHT, armSwing: 8 })
  const base: Placement = { ...w, y: GROUND }
  const hold = holdPose(base, 'chest', 12)
  const toss = during(t, TOSS - 0.2, TOSS + 0.9, 0.25)
  const grip = gripWeight(t)
  const rightHold = hold.pose.rightArm ?? { swing: 10, bend: 10 }
  const right = grip > 0 ? mixLimb(rightHold, { to: lidEdge(lidOpen(t)) }, grip) : rightHold
  const pose = { ...w.pose, ...hold.pose, rightArm: right, torso: toss * 7 + grip * 3, head: 4 + toss * 6 }
  const face = t < OPEN1 + 1.2 ? 'smile' : t < OPEN2 ? 'normal' : 'joy'
  return { base, hold, pose, face } as const
}

/** はっぱ を かけた ひも(1〜3画目)。ひも が 1画目、さがる はっぱ が 2・3画目 */
function Garland({ t }: SceneProps) {
  const sway = wave(t, 3.1) * 1.4
  const leaf = (x: number, y: number, tilt: number, key: string) => (
    <g key={key} transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path d="M0 0 Q4.6 5 0 11 Q-4.6 5 0 0 Z" fill={PALETTE.leaf} />
      <path d="M0 1 V10" stroke={PALETTE.leafDark} strokeWidth="0.6" strokeLinecap="round" />
    </g>
  )
  return (
    <g>
      <path d="M8 15 Q55 29 102 15" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="8" cy="15" r="1.6" fill={PALETTE.barkDark} />
      <circle cx="102" cy="15" r="1.6" fill={PALETTE.barkDark} />
      <Layer rotate={sway} origin={[41.5, 21.5]}>
        {leaf(41.5, 21.5, 0, 'a')}
        {leaf(39, 21.8, 18, 'b')}
      </Layer>
      <Layer rotate={-sway} origin={[69.5, 21.5]}>
        {leaf(69.5, 21.5, 0, 'c')}
        {leaf(72, 21.8, -18, 'd')}
      </Layer>
    </g>
  )
}

/** かまど: いしの だい。口の なかで 4つの ほのお が もえる(10〜13画目) */
function Stove({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const boost = 1 + 0.18 * span(t, CLOSE, STEAM + 0.5) * (1 - span(t, OPEN2, OPEN2 + 0.4))
  const stone = '#a3a4ae'
  return (
    <g>
      <ellipse cx="49" cy="97.6" rx="46" ry="2.6" fill="#000000" opacity="0.1" />
      <rect x="6" y="78" width="86" height="19" rx="2.5" fill={stone} />
      <rect x="6" y="78" width="86" height="4" rx="2" fill={shade(stone, -0.12)} />
      {/* かまどの 口(なかは くらい) */}
      <rect x="11" y="85" width="76" height="12" rx="2" fill="#40302b" />
      {[19, 42, 63, 86].map((x, i) => (
        <Flame key={x} t={t + i * 0.13} x={x - (x > 80 ? 4 : 0)} y={96.5} size={0.66 * grow * boost} glow={false} />
      ))}
    </g>
  )
}

/** おまんじゅう1こ。c は 0 = 生地、1 = ふかした ふっくら */
function Manju({ x, y, steamed, scale }: { readonly x: number; readonly y: number; readonly steamed: number; readonly scale: number }) {
  return (
    <Layer x={x} y={y + 5} scale={scale} origin={[0, 0]}>
      <ellipse cx="0" cy="-4.4" rx="5" ry="4.8" fill={mixColor(DOUGH, STEAMED, steamed)} />
      <path d="M-3 -6.6 Q-1.6 -8.6 0.8 -8.4" fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.9" />
      <circle cx="0" cy="-3.2" r="0.9" fill="#e8706a" opacity={0.35 + 0.65 * steamed} />
    </Layer>
  )
}

/** せいろ(うしろの ふち・はっぱ・おまんじゅう・まえの かべ) */
function Steamer({ t }: SceneProps) {
  const grow = span(t, 0.3, 0.9, backOut)
  const bamboo = '#e0b269'
  const band = '#b98339'
  const steamed = span(t, STEAM, OPEN2 + 0.5)
  const plump = 0.72 + 0.4 * steamed
  const open = lidOpen(t)
  return (
    <Layer scale={grow} origin={[POT_MID, POT_BOTTOM]}>
      <ellipse cx={POT_MID} cy={RIM_Y} rx={(POT_R - POT_L) / 2} ry="3.6" fill="#8a6236" />
      {/* はっぱを しいた 中 */}
      <ellipse cx={POT_MID} cy={RIM_Y + 0.4} rx={(POT_R - POT_L) / 2 - 3} ry="2.7" fill={PALETTE.leaf} />
      {SEATS.map(([x, y], i) => {
        const landed = span(t, TOSS + 0.18 * i + 0.5, TOSS + 0.18 * i + 0.55)
        return landed > 0 ? <Manju key={x} x={x} y={y} steamed={steamed} scale={plump} /> : null
      })}
      <rect x={POT_L} y={RIM_Y} width={POT_R - POT_L} height={POT_BOTTOM - RIM_Y} rx="2" fill={bamboo} />
      <rect x={POT_L} y={RIM_Y} width={POT_R - POT_L} height="2.2" fill={shade(bamboo, -0.1)} />
      <rect x={POT_L} y={POT_BOTTOM - 2.4} width={POT_R - POT_L} height="2.4" rx="1" fill={band} />
      {[0.25, 0.5, 0.75].map((k) => (
        <path key={k} d={`M${POT_L + (POT_R - POT_L) * k} ${RIM_Y + 2.4} V${POT_BOTTOM - 2.6}`} stroke={band} strokeWidth="0.6" opacity="0.7" />
      ))}
      {/* ふちから たれる はっぱ(せいろに しいた はっぱ) */}
      <path d={`M${POT_L + 6} ${RIM_Y} q-2 6 2 9 q3 -4 -2 -9 Z`} fill={PALETTE.leafDark} opacity={0.4 + 0.6 * open} />
      <path d={`M${POT_R - 9} ${RIM_Y} q2 6 -2 9 q-3 -4 2 -9 Z`} fill={PALETTE.leafDark} opacity={0.4 + 0.6 * open} />
    </Layer>
  )
}

/** せいろ の ふた。あくと ちょうつがい を じくに ななめに なる。しまって ゆげ の ときは かたかた ゆれる */
function Lid({ t }: SceneProps) {
  const open = lidOpen(t)
  const steamLevel = span(t, STEAM, STEAM + 0.6) * (1 - span(t, OPEN2 - 0.2, OPEN2))
  const rattle = wave(t, 0.2) * 1.1 * steamLevel
  const hop = Math.abs(wave(t, 0.2)) * 0.9 * steamLevel
  const grow = span(t, 0.3, 0.9, backOut)
  const lid = '#c28f4a'
  return (
    <Layer scale={grow} origin={[POT_MID, POT_BOTTOM]}>
      <Layer rotate={(lidAngle(open) * 180) / Math.PI + rattle} y={-hop} origin={LID_HINGE}>
        <path d={`M${LID_HINGE[0]} ${RIM_Y} Q${POT_MID} ${RIM_Y - 18} ${LID_HINGE[0] + LID_WIDTH} ${RIM_Y} Z`} fill={lid} />
        <path d={`M${LID_HINGE[0] + 5} ${RIM_Y - 1.4} Q${POT_MID} ${RIM_Y - 14.5} ${LID_HINGE[0] + LID_WIDTH - 5} ${RIM_Y - 1.4}`} fill="none" stroke="#e0b269" strokeWidth="1" strokeLinecap="round" />
        <circle cx={POT_MID} cy={RIM_Y - 9.2} r="2" fill="#8a6236" />
      </Layer>
    </Layer>
  )
}

/** ゆげ: ふちの すきま から わいて、ゆらゆら のぼる(4〜8画目の あたり)。amount 0〜1 */
function Steam({ t, amount, burst }: { readonly t: number; readonly amount: number; readonly burst: number }) {
  if (amount <= 0 && burst <= 0) return null
  const count = 10
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const p = (((t * 0.42 + i / count) % 1) + 1) % 1
        const x0 = 38 + (i * 37) % 44 + 0
        const x = x0 + Math.sin(p * 6 + i * 1.7) * (2.5 + p * 3)
        const y = RIM_Y - 2 - p * 34
        const r = 3.2 + p * 5.2 + burst * 1.6
        const op = Math.sin(p * Math.PI) * Math.min(1, amount + burst * 0.5) * 1
        return <circle key={i} cx={x} cy={y} r={r} fill="#ffffff" stroke="#d3dce8" strokeWidth="0.5" opacity={op} />
      })}
    </g>
  )
}

/** おさら と、のっている おまんじゅう の 生地(なげいれる まで) */
function Plate({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y + 1.2} rx="7" ry="1.7" fill="#f4f1ea" stroke="#cfc8b8" strokeWidth="0.5" />
      {SEATS.map((_seat, i) => {
        const gone = t >= TOSS + 0.18 * i
        return gone ? null : <ellipse key={i} cx={x + (i - 1) * 4.4} cy={y - 1.2} rx="2.4" ry="2.2" fill={DOUGH} />
      })}
    </g>
  )
}

/** おまんじゅう が おさら から せいろ へ ぽん と とぶ */
function Flights({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  return (
    <>
      {SEATS.map(([tx, ty], i) => {
        const p = span(t, TOSS + 0.18 * i, TOSS + 0.18 * i + 0.5)
        if (p <= 0 || p >= 1) return null
        const sx = from[0] + (i - 1) * 4.4
        const sy = from[1] - 1.2
        const x = sx + (tx - sx) * p
        const y = sy + (ty - sy) * p - Math.sin(p * Math.PI) * 12
        return <ellipse key={tx} cx={x} cy={y} rx="2.6" ry="2.4" fill={DOUGH} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const gran = grandmaAt(t)
  const head = personRig({ ...gran.base, pose: gran.pose }).world.head
  const amount = span(t, STEAM, STEAM + 1.2) * (1 - span(t, OPEN2 - 0.1, OPEN2 + 0.1)) * 0.85
  const burst = span(t, OPEN2, OPEN2 + 0.5, easeOut)
  const joy = during(t, OPEN2 + 0.4, INK + 2.6, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const plateAt = gran.hold.at
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={84} window={null} />
        <Garland t={t} />
        <Stove t={t} />
        <Steamer t={t} />
        <Lid t={t} />
        <Steam t={t} amount={Math.max(amount, burst * 0.9)} burst={burst} />
        <Flights t={t} from={plateAt} />
        <Person
          {...gran.base}
          pose={gran.pose}
          look={LOOKS.grandma}
          face={gran.face}
          gaze={0}
          held={<Plate t={t} x={plateAt[0]} y={plateAt[1]} />}
        />
        <Hearts t={t} x={head[0] - 4} y={head[1] - 9} show={joy} />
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
    { at: 0, label: 'かまどに 火が ついている', sound: 'pop' },
    { at: 0.5, label: 'おばあちゃんが おまんじゅうを もってくる' },
    { at: OPEN1, label: 'ふたを あけて、はっぱの 上へ おまんじゅう', sound: 'pop' },
    { at: STEAM, label: 'したから ゆげが もくもく' },
    { at: OPEN2, label: 'ふたを あけると ゆげが ぶわっ。ふくらんだ！', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '蒸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
