/*
 * 茨(いばら): おうじさまの まえに、とげの ある くさが、つぎつぎ のびて くる。いばらの みち。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 上を よこぎる いばらの つる(右の しげみ から 左へ のびる)
 *   2・3画目     … その つるから ぶらさがる、とげの ある 小さな つる 2本(艹 の ふたば)
 *   4画目(一)    … おうじさまの おうかん(あたまの てっぺん)
 *   5画目(ノ)    … こしに さげた けん(さや の さき が 左下、つか が 右上。画より 少し 下)
 *   6画目        … つるから たれさがる いばら
 *   7画目        … 6画目 の 中ほど から よこへ のびて、先が くるっと まく えだ
 *   8画目        … おうじさまの まえの 地面 から わいて、右上へ のびる いばら
 *   9画目        … 右の しげみ から 地面を はって、左上へ のびる いばら
 *
 * ながれ
 *   おうじさまが 道を あるいてくる → ふと 立ちどまる(たのしそう)
 *   → 足もとから とげの ある くさが にょきっと のびる(びっくり)
 *   → つぎつぎ のびて、道を ふさぎ、上にも ひろがる(こまった・あせ)
 *   → けんの つかに 手を かけて、きっと 前を 見る(まけないぞ)
 *   → いばらに ばらの 花が ぽんぽん さく → ほね が ひかって、絵が うすくなり、字「茨」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Sweat, walk, type Expression, type Limb } from '../sceneFigures'

const CHAR = '茨'

/** くぎり の時間(秒) */
const WALK_FROM = 0.4
const WALK_TO = 2.0
/** さいしょの いばら(8画目)が のびはじめる */
const SPROUT = 2.4
const HAND_ON_SWORD = 5.6
const BLOOM = 6.3
const INK = 7.8
const DONE = 10.5
const DURATION = 11.2

const GROUND = 96
const PRINCE_X = 27
const PRINCE_HEIGHT = 48

type Pt = readonly [number, number]

/** いばらの いろ */
const CANE = '#4f7a35'
const CANE_DARK = '#3c5f28'
const THORN = '#8a4a3a'
const ROSE = '#f27a98'
const ROSE_DARK = '#d9567a'
const GOLD = '#ffd24a'
const GOLD_DARK = '#e0a526'

/**
 * 画ごとの 通り道の点(scene-info の 点)。とげ や 花を 線の上に のせるために つかう。
 * どれも 8点で、とちゅうの きょり は だいたい 同じ。
 */
const POINTS: Readonly<Record<number, readonly Pt[]>> = {
  1: [[19, 27.8], [28.9, 27.8], [38.9, 26.9], [48.8, 26.1], [58.8, 25.2], [68.8, 24.5], [78.8, 23.9], [88.8, 24.3]],
  2: [[35.3, 15.5], [37.6, 17.8], [38.1, 21.1], [38.6, 24.4], [39.1, 27.6], [39.5, 30.9], [40, 34.2], [40.5, 37.5]],
  3: [[70.3, 12.3], [70.8, 15.5], [70.1, 18.8], [69.4, 22], [68.6, 25.3], [67.8, 28.5], [67, 31.8], [66.3, 35]],
  6: [[54.3, 37.8], [53.9, 41.7], [52.7, 45.5], [51.1, 49.1], [49.2, 52.7], [47.2, 56.1], [44.9, 59.4], [42.3, 62.5]],
  7: [[53.2, 51.6], [58.9, 51.8], [64.7, 50.5], [70.4, 49.3], [76.2, 48.1], [82, 47.7], [81.5, 53], [78, 57.7]],
  8: [[59.3, 62.7], [58.6, 68.7], [56.6, 74.5], [53.8, 79.9], [50.3, 85], [46.3, 89.5], [41.5, 93.4], [36.3, 96.5]],
  9: [[58.2, 71.4], [62.6, 75.5], [67, 79.4], [71.6, 83.2], [76.2, 86.9], [81, 90.5], [85.9, 93.8], [91.2, 96.2]],
}

/** つるの 通り道の 点 i の むき(となりの 点 から) */
function normalAt(points: readonly Pt[], i: number): Pt {
  const a = points[Math.max(0, i - 1)]
  const b = points[Math.min(points.length - 1, i + 1)]
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len = Math.hypot(dx, dy) || 1
  return [-dy / len, dx / len]
}

/** とげ 1本(三角)。点 i から、つるの 外がわへ とがる */
function Thorn({ p, n, side, width, size }: { readonly p: Pt; readonly n: Pt; readonly side: 1 | -1; readonly width: number; readonly size: number }) {
  // つけねは つるの 上、先は つるの はばの 外へ
  const tan: Pt = [n[1], -n[0]]
  const base = 1.2 * size
  const reach = width / 2 + 2.4 * size
  const a: Pt = [p[0] + tan[0] * base, p[1] + tan[1] * base]
  const b: Pt = [p[0] - tan[0] * base, p[1] - tan[1] * base]
  // すこし 先のほうへ かたむけて、かぎ型に
  const tip: Pt = [p[0] + n[0] * side * reach + tan[0] * 0.8 * size, p[1] + n[1] * side * reach + tan[1] * 0.8 * size]
  return <path d={`M${a[0].toFixed(2)} ${a[1].toFixed(2)} L${tip[0].toFixed(2)} ${tip[1].toFixed(2)} L${b[0].toFixed(2)} ${b[1].toFixed(2)} Z`} fill={THORN} />
}

/** 画 n の いばら 1本。reverse なら 画の おわり から のびる(地面や しげみ から わく) */
function Vine({ n, width, grow, reverse = false }: { readonly n: number; readonly width: number; readonly grow: number; readonly reverse?: boolean }) {
  if (grow <= 0) return null
  const points = POINTS[n]
  const from = reverse ? 1 - grow : 0
  const to = reverse ? 1 : grow
  return (
    <>
      <Bone char={CHAR} n={n} color={CANE} width={width} from={from} to={to} />
      {points.map((p, i) => {
        const u = i / (points.length - 1)
        // とげ は つるが とどいてから ちょっと おくれて ひらく
        const reached = reverse ? span(u, 1 - grow, 1 - grow + 0.12) : span(grow - u, 0, 0.12)
        if (i === 0 && !reverse && n !== 1) return null
        if (reached <= 0 || i % 2 === 0) return null
        return (
          <g key={i} opacity={reached}>
            <Thorn p={p} n={normalAt(points, i)} side={i % 4 === 1 ? 1 : -1} width={width} size={0.9 + width * 0.12} />
          </g>
        )
      })}
    </>
  )
}

/** 6画目 の いばら。つるから ぶらさがる 長い くき(まっすぐ ひとつながり)と その いばら */
function HangingVine({ grow }: { readonly grow: number }) {
  if (grow <= 0) return null
  const stem = span(grow, 0, 0.25)
  return (
    <>
      <path d={`M54.3 ${25.6} V${25.6 + 12.2 * stem}`} stroke={CANE} strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <Vine n={6} width={2.8} grow={span(grow, 0.2, 1)} />
    </>
  )
}

/** ばらの 花(いばら の 花) */
function Rose({ at, pop }: { readonly at: Pt; readonly pop: number }) {
  if (pop <= 0) return null
  return (
    <Layer x={at[0]} y={at[1]} scale={Math.max(0, pop)}>
      <ellipse cx="-2.2" cy="1.6" rx="2" ry="1" fill={PALETTE.leaf} transform="rotate(-25 -2.2 1.6)" />
      <ellipse cx="2.2" cy="1.6" rx="2" ry="1" fill={PALETTE.leaf} transform="rotate(25 2.2 1.6)" />
      <circle cx="0" cy="0" r="2.9" fill={ROSE} />
      <circle cx="0" cy="0" r="1.8" fill={ROSE_DARK} />
      <circle cx="0.1" cy="0" r="0.8" fill={ROSE} />
    </Layer>
  )
}

/** 右がわの いばらの しげみ。つるは ここから のびてくる */
function Thicket({ t }: SceneProps) {
  const grow = span(t, 0.3, 1.2, backOut)
  return (
    <Layer scaleX={Math.max(0.01, grow)} origin={[109, 60]}>
      {[[101, 24, 9], [104, 40, 8], [100, 56, 9], [103, 72, 9], [99, 88, 9], [106, 98, 8]].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={CANE_DARK} />
      ))}
      {[[102, 30, 5], [100, 62, 5], [104, 82, 5]].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={PALETTE.leaf} />
      ))}
    </Layer>
  )
}

/** おうじさま。あるいてきて、いばらに おどろき、こまり、けんの つかに 手を かける */
function princeAt(t: number) {
  const w = walk(t, { from: -14, to: PRINCE_X, start: WALK_FROM, end: WALK_TO, build: 'teen', height: PRINCE_HEIGHT })
  const surprise = span(t, SPROUT, SPROUT + 0.35, easeOut)
  // おどろいて のけぞり、すこし おちつく
  const lean = -(mix(t, SPROUT, SPROUT + 0.3, 0, 7, easeOut) - mix(t, SPROUT + 1.2, SPROUT + 2, 0, 4)) * (1 - span(t, HAND_ON_SWORD, HAND_ON_SWORD + 0.5))
  const hang: Limb = { swing: 4, bend: 8 }
  const raise: Limb = { swing: 40, bend: 30 }
  const grip: Limb = { to: [33.4, 72.4] }
  const leftArm = t < HAND_ON_SWORD - 0.5 ? mixLimb(hang, raise, surprise * (1 - span(t, SPROUT + 0.9, SPROUT + 1.4))) : mixLimb(hang, grip, span(t, HAND_ON_SWORD - 0.5, HAND_ON_SWORD, easeInOut))
  const face: Expression = t < SPROUT ? 'smile' : t < SPROUT + 1.3 ? 'surprised' : t < HAND_ON_SWORD ? 'worried' : 'strain'
  const head = t >= HAND_ON_SWORD ? -3 : t >= SPROUT ? 3 : 0
  return {
    ...w,
    y: GROUND,
    lean,
    face,
    look: { ...LOOKS.student, top: '#c43d4b', bottom: '#5a4a8a', hair: '#d9a441', sleeves: 'long' as const, shoes: '#6b4a36' },
    pose: { ...w.pose, leftArm: t >= SPROUT ? leftArm : w.pose.leftArm, head },
  }
}

/** おうかん(あたまの 中心が 0,0、半径 1)。4画目の 線に のる */
const CROWN = (
  <g>
    <path d="M-0.78 -0.78 L-0.86 -1.5 L-0.42 -1.18 L0 -1.62 L0.42 -1.18 L0.86 -1.5 L0.78 -0.78 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth="0.06" strokeLinejoin="round" />
    <circle cx="0" cy="-0.98" r="0.13" fill={ROSE_DARK} />
  </g>
)

/** こしに さげた けん。5画目: さやの さきが 左下、つかが 右上 */
function Sword({ dx }: { readonly dx: number }) {
  // はやいと ぶらさがる けん: 本当の こしの たかさ(y = 72 あたり)に つかが くる
  return (
    <Layer x={dx}>
      <path d="M31.2 74.2 L18 87" stroke="#6b4a36" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M19.6 85.4 L17.8 87.2" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M31 69.6 L35.4 74" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M31.2 74.2 L33.4 72" stroke="#a5764b" strokeWidth="2" strokeLinecap="round" />
      <circle cx="34.2" cy="71.2" r="1.1" fill={GOLD} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const prince = princeAt(t)
  const rig = personRig(prince)
  const head = rig.world.head
  // いばら が のびる じゅんばん(つぎつぎ)
  const g8 = span(t, SPROUT, SPROUT + 0.9, easeOut)
  const g9 = span(t, SPROUT + 0.8, SPROUT + 1.7, easeOut)
  const g1 = span(t, SPROUT + 1.6, SPROUT + 2.6, easeInOut)
  const g2 = span(t, SPROUT + 2.4, SPROUT + 3.0, easeOut)
  const g3 = span(t, SPROUT + 2.6, SPROUT + 3.2, easeOut)
  const g6 = span(t, SPROUT + 3.0, SPROUT + 3.8, easeOut)
  const g7 = span(t, SPROUT + 3.6, SPROUT + 4.3, easeInOut)
  const sway = wave(t, 2.6) * 0.5
  const roses: readonly (readonly [Pt, number])[] = [
    [[48.8, 26.1], 0],
    [[78.8, 23.9], 0.15],
    [[53.8, 79.9], 0.3],
    [[71.6, 83.2], 0.45],
    [[64.7, 50.5], 0.6],
    [[38.9, 26.9], 0.75],
  ]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Thicket t={t} />
        <Layer origin={[54, 96]} rotate={sway}>
          <Vine n={8} width={3.6} grow={g8} reverse />
          <Vine n={9} width={3.6} grow={g9} reverse />
          <Vine n={1} width={3.2} grow={g1} reverse />
          <Vine n={2} width={2.6} grow={g2} />
          <Vine n={3} width={2.6} grow={g3} />
          <HangingVine grow={g6} />
          <Vine n={7} width={2.8} grow={g7} />
          {roses.map(([at, delay]) => (
            <Rose key={`${at[0]}-${at[1]}`} at={at} pop={span(t, BLOOM + delay, BLOOM + delay + 0.4, backOut)} />
          ))}
        </Layer>
        <Layer opacity={span(t, WALK_FROM - 0.05, WALK_FROM + 0.1)}>
          <Person {...prince} headwear={CROWN} />
          <Sword dx={prince.x - PRINCE_X} />
          <Notice x={head[0] + 9} y={head[1] - 9} r={3.2} show={during(t, SPROUT + 0.05, SPROUT + 0.9, 0.2)} dir={1} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, SPROUT + 1.8, HAND_ON_SWORD, 0.3)} />
        </Layer>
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
    { at: 0, label: '右に とげの しげみ。おうじさまが あるいてくる', sound: 'pop' },
    { at: SPROUT, label: '足もとから とげの くさが のびる', sound: 'pop' },
    { at: SPROUT + 1.6, label: 'つぎつぎ のびて、道を ふさぐ' },
    { at: HAND_ON_SWORD, label: 'けんに 手を かけて、きっと 前を 見る' },
    { at: BLOOM, label: 'いばらに ばらの 花が さく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '茨 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
