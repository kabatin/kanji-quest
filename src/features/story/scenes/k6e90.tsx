/*
 * 源(みなもと): たんけんたいの 子が 山を のぼると、がけの 下から 水が わき出て いた。川の はじまり。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … 左の たに(谷)を くねくね ながれていく 川。川の ほそい 曲がりかど の 3か所
 *   4画目           … がけの てっぺん(草の ふち)
 *   5画目           … がけの 左がわの かべ
 *   6画目           … がけの ふちから しみ出す、さいしょの 水の すじ
 *   7・8・10画目    … がけに あいた くぼみ(水が たまる いずみ)の ふち(左・上と右・下)
 *   9画目           … いずみの 水の おもて の ひかり
 *   11画目          … いずみの 下から おちる いちばん 太い 水
 *   12・13画目      … 左右へ ながれ出る 小さな 水
 *
 * ながれ
 *   がけが せりあがる → つかれた 子が あせを かいて あるいてくる(おなかも のども からから)
 *   → がけの 下で ひと休み。ふと 見上げると、がけの ふちから 水が しみ出す
 *   → くぼみに 水が たまり、あふれて 3本に なって おちてくる
 *   → 子は 手で すくって ごくごく。ぷはあ!
 *   → 水は 地面を ながれて、左の たにへ ほそい 川に なって つづく。「ここが 川の はじまり!」
 *   → ほね が ひかって、絵が うすくなり、字「源」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。手は { to } で 水に とどかせる。
 * がけ・いずみ・川 は 1回きり の 物 なので ここで 描く(川の 太さ・水の 流れ は 場面の 中の 小さな 関数)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Flower, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, PineTree, Sigh, Sweat, Tuft, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '源'

/** くぎり の時間(秒) */
const WALK_FROM = 0.55
const ARRIVE = 2.8
/** がけの ふちから 水が しみ出す */
const SEEP = 3.0
const NOTICE = 3.4
/** くぼみに 水が たまる */
const FILL = 3.5
/** あふれて おちる */
const FALL = 4.2
const FALL_END = 5.0
const CUP = 4.5
const SIP = 5.65
const TURN = 6.3
const RIVER_FROM = 5.2
const RIVER_TO = 6.9
const INK = 7.8
const DONE = 10.8
const DURATION = 11.6

const GROUND = 99
/** がけの 足もと(地面との さかい) */
const FOOT = 91
const KID_X = 58
const KID_HEIGHT = 44
const CUP_AT: readonly [number, number] = [69.6, 80]
/** 川を 指さす 先(左の たに) */
const POINT_AT: readonly [number, number] = [26, 66]

const ROCK_LIGHT = PALETTE.rockLight
const ROCK = PALETTE.rock
const ROCK_DARK = PALETTE.rockDark
const HOLLOW = '#6f7580'
const VALLEY = '#d3ecbd'
const VALLEY_FAR = '#bfe3a8'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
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

/* ───── がけ ───── */

/** がけ。かべ(5画目)の 線に そって、てっぺんの 草(4画目)・いずみ の ふち(7・8・10画目)を のせる */
function Cliff({ t }: SceneProps) {
  const rise = span(t, 0, 0.9, backOut)
  return (
    <Layer scaleY={rise} origin={[70, FOOT]}>
      <path d={`M43.03 19.73 c0.81 0.81 1.44 1.89 1.41 3.22 c-0.57 24.17 -2.57 47.3 -14.95 63.52 L27 ${FOOT} H112 V15.5 L94.2 16.3 C80 15.5 62 18.5 41 19 Z`} fill={ROCK} />
      {/* 日の あたる 面 と、ごつごつ */}
      <ellipse cx="100" cy="56" rx="5.4" ry="3.2" fill={ROCK_LIGHT} opacity="0.7" />
      <ellipse cx="102" cy="34" rx="4.6" ry="2.6" fill={ROCK_LIGHT} opacity="0.6" />
      <ellipse cx="48.5" cy="48" rx="2.8" ry="1.9" fill={ROCK_DARK} opacity="0.45" />
      <ellipse cx="101" cy="78" rx="4.6" ry="2.6" fill={ROCK_DARK} opacity="0.4" />
      <ellipse cx="82" cy="84" rx="3.6" ry="2" fill={ROCK_DARK} opacity="0.4" />
      <ellipse cx="50" cy="26" rx="3.4" ry="1.8" fill={ROCK_LIGHT} opacity="0.6" />
      {/* かべ(5画目)の ふち、てっぺんの 草(4画目) */}
      <Bone char={CHAR} n={5} color={ROCK_DARK} width={2.4} />
      <Bone char={CHAR} n={4} color={PALETTE.leaf} width={4.4} />
      <path d="M94.2 16.3 L112 15.6" fill="none" stroke={PALETTE.leaf} strokeWidth="4.4" strokeLinecap="round" />
      <Tuft x={58} y={17} size={0.9} color={PALETTE.leafDark} />
      <Tuft x={80} y={15.6} size={0.8} color={PALETTE.leafDark} />
    </Layer>
  )
}

/** がけの てっぺんの 松 */
function Pine({ t }: SceneProps) {
  return <PineTree x={101} y={15.5} height={15} grow={span(t, 0.5, 1.1)} sway={wave(t, 3.2) * 1.2} />
}

/* ───── 水 ───── */

/** 画の 水(ひとすじ)。p まで 上から したへ のびる。ふちを 少し こい 色で */
function Stream({ n, p, width }: { readonly n: number; readonly p: number; readonly width: number }) {
  if (p <= 0) return null
  return (
    <>
      <Bone char={CHAR} n={n} color={PALETTE.waterDark} width={width + 1} to={p} />
      <Bone char={CHAR} n={n} color={PALETTE.water} width={width} to={p} />
    </>
  )
}

/** いずみ: がけの くぼみ(7・8・10画目が ふち)。水が たまって、水面(9画目)が ひかる */
function Spring({ t }: SceneProps) {
  const level = span(t, FILL, FILL + 0.8, easeOut)
  const top = 58.4 - 22.6 * level
  return (
    <>
      <path d="M55 36.6 L88 33.4 Q91.6 34.4 91.2 38.2 L88.6 58.4 L58.6 60 Z" fill={HOLLOW} />
      {level > 0 && (
        <>
          <rect x="56" y={top} width="33" height={58.4 - top} rx="1.2" fill={PALETTE.water} />
          <rect x="56" y={top} width="33" height="1.6" rx="0.8" fill={PALETTE.waterLight} opacity="0.8" />
          <Bone char={CHAR} n={9} color={PALETTE.waterLight} width={1.1} opacity={span(t, FILL + 0.5, FILL + 1.1)} />
        </>
      )}
      <Bone char={CHAR} n={7} color={ROCK_DARK} width={3.2} />
      <Bone char={CHAR} n={8} color={ROCK_DARK} width={3.2} />
      <Bone char={CHAR} n={10} color={ROCK_DARK} width={3.2} />
      {/* わきでる あわ(水面で ゆれる) */}
      {level >= 1 &&
        [0, 1, 2].map((i) => {
          const q = (((t * 0.7 + i / 3) % 1) + 1) % 1
          return <circle key={i} cx={62 + i * 11 + wave(t, 1.6, i) * 0.8} cy={56 - q * 8} r={0.7 + q * 0.4} fill={PALETTE.waterLight} opacity={Math.sin(q * Math.PI) * 0.8} />
        })}
    </>
  )
}

/** 水の おちる 太い すじ(11画目)の ひかり。上から したへ ながれる 線 */
const FALL_D = 'M70.73 60.03 c0.62 0.62 1.12 1.97 1.12 3.45 c0 7.64 -0.16 25.22 -0.16 27.65 c0 7.12 -5.57 0.12 -7.06 -1.05'

function Falls({ t }: SceneProps) {
  const main = span(t, FALL, FALL_END, easeIn2)
  const left = span(t, FALL + 0.35, FALL_END + 0.2)
  const right = span(t, FALL + 0.45, FALL_END + 0.3)
  const seep = span(t, SEEP, SEEP + 0.5)
  return (
    <>
      <Stream n={6} p={seep} width={2} />
      {/* 12・13画目は、がけの われめ から しみ出す(われめ の しるし を 先に 見せる) */}
      <g fill={HOLLOW} opacity={span(t, FALL, FALL + 0.4)}>
        <ellipse cx="57.7" cy="70.6" rx="2.2" ry="1.6" />
        <ellipse cx="84.3" cy="70.9" rx="2.2" ry="1.6" />
      </g>
      <Stream n={12} p={left} width={2.4} />
      <Stream n={13} p={right} width={2.4} />
      <Stream n={11} p={main} width={3.4} />
      {main >= 1 && <path d={FALL_D} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round" pathLength="1" strokeDasharray="0.1 0.16" strokeDashoffset={-t * 0.9} opacity="0.9" />}
    </>
  )
}

/** はじめは ゆっくり、あとは すっと おちる */
function easeIn2(x: number): number {
  return x * x
}

/** 足もとの みずたまり。おちた 水が ひろがり、波もんが ひろがる */
function Pool({ t }: SceneProps) {
  const grow = span(t, FALL_END - 0.4, FALL_END + 0.5, easeOut)
  if (grow <= 0) return null
  const ring = (offset: number) => (((t * 0.8 + offset) % 1) + 1) % 1
  return (
    <>
      <ellipse cx="67" cy="94" rx={11 * grow} ry={3 * grow} fill={PALETTE.waterDark} />
      <ellipse cx="67" cy="93.8" rx={9.8 * grow} ry={2.5 * grow} fill={PALETTE.water} />
      {[0, 0.5].map((offset) => (
        <ellipse key={offset} cx="65.4" cy="93.8" rx={1 + ring(offset) * 5} ry={0.3 + ring(offset) * 1.1} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.5" opacity={(1 - ring(offset)) * grow} />
      ))}
    </>
  )
}

/** たにを ながれる 川(氵 の 3画 を 通る)。じめんから 左の たにへ、ほそく なりながら くねくね おくへ */
const RIVER: readonly (readonly [number, number, number])[] = [
  [68, 94, 5],
  [48, 95.5, 5.4],
  [30, 93, 5],
  [15, 89, 4.4],
  [26, 71, 3.4],
  [30, 60, 3],
  [26, 49, 2.6],
  [14, 42, 2.2],
  [24, 33, 1.9],
  [30, 23, 1.6],
  [20, 15, 1.2],
]

const midpoint = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

function River({ t }: SceneProps) {
  const progress = span(t, RIVER_FROM, RIVER_TO)
  if (progress <= 0) return null
  const n = RIVER.length
  return (
    <>
      {RIVER.map(([x, y, w], i) => {
        const p = Math.min(1, Math.max(0, progress * n - i))
        if (p <= 0) return null
        const here: Pt = [x, y]
        const from = i === 0 ? here : midpoint([RIVER[i - 1][0], RIVER[i - 1][1]], here)
        const to = i === n - 1 ? here : midpoint(here, [RIVER[i + 1][0], RIVER[i + 1][1]])
        const d = `M${from[0]} ${from[1]} Q${x} ${y} ${to[0]} ${to[1]}`
        return (
          <g key={i} fill="none" strokeLinecap="round">
            <path d={d} stroke={PALETTE.waterDark} strokeWidth={w + 1.2} pathLength="1" strokeDasharray={`${p} 2`} />
            <path d={d} stroke={PALETTE.water} strokeWidth={w} pathLength="1" strokeDasharray={`${p} 2`} />
            {p >= 1 && <path d={d} stroke={PALETTE.waterLight} strokeWidth={Math.max(0.4, w * 0.12)} pathLength="1" strokeDasharray="0.16 0.4" strokeDashoffset={-t * 0.4 - i * 0.13} opacity="0.85" />}
          </g>
        )
      })}
    </>
  )
}

/* ───── 地形 ───── */

/** 左の たに(とおくの おか)と、足もとの 地面 */
function Land() {
  return (
    <>
      <path d="M-2 13 Q16 9 34 17 Q44 21 47 26 L47 94 L-2 94 Z" fill={VALLEY} />
      <path d="M-2 13 Q16 9 34 17 Q44 21 47 26 L47 33 Q22 24 -2 23 Z" fill={VALLEY_FAR} />
      <path d={`M-2 ${FOOT + 1} H112 V101 H-2 Z`} fill={PALETTE.grass} />
    </>
  )
}

/* ───── 子ども ───── */

const HANG: Limb = { swing: 4, bend: 10 }
const KID_LOOK = { ...LOOKS.boy, hat: 'cap', top: CLOTHES.orange.top } as const

/** 子どもの 場所と かっこう。あるいてきて、水を すくって のみ、川を 指さす */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = t < TURN ? {} : turnAround(t, TURN, 'right', 'left')
  const torso = keyed(t, [[ARRIVE - 0.2, 6], [ARRIVE + 0.3, 0], [CUP - 0.3, 0], [CUP + 0.2, 10], [SIP - 0.2, 10], [SIP + 0.1, -3], [SIP + 0.5, 0]], lerp)
  const head = keyed(t, [[ARRIVE - 0.2, 8], [ARRIVE + 0.5, -10], [FALL + 0.6, -10], [CUP + 0.2, 6], [SIP - 0.1, 6], [SIP + 0.3, -9], [SIP + 0.7, 0]], lerp)
  const base = { ...walking, ...turn, y: GROUND, look: KID_LOOK, pack: 'rucksack' as const }
  // ごくごく のむ ときの 口の 場所(あたまの まんなか から 少し まえ・した)
  const rig = personRig({ ...base, pose: { torso, head } })
  const [hx, hy] = rig.world.head
  const r = rig.body.headR * rig.scale
  const mouth: Pt = [hx + r * 0.85, hy + r * 0.7]
  const leftArm = keyed<Limb>(t, [[FALL, HANG], [CUP, { to: CUP_AT }], [SIP - 0.45, { to: CUP_AT }], [SIP, { to: mouth }], [SIP + 0.45, { to: mouth }], [SIP + 0.85, HANG]], mixLimb)
  const rightArm = keyed<Limb>(t, [[TURN + 0.1, HANG], [TURN + 0.6, { to: POINT_AT }]], mixLimb)
  const face = t < NOTICE ? 'sad' : t < FALL + 0.2 ? 'surprised' : t < SIP ? 'smile' : t < SIP + 0.45 ? 'closed' : 'joy'
  const jump = Math.max(0, Math.sin(span(t, SIP + 0.5, SIP + 0.9) * Math.PI)) * 2.5
  return {
    ...base,
    lift: jump,
    face,
    pose: t < ARRIVE ? { ...walking.pose, torso: 6, head: 8 } : { leftArm, rightArm, torso, head },
  }
}

/** 水を のんで うれしい 子の まわりの しるし(あせ・ためいき・「はっ」)の 場所 */
function Reactions({ t, kid }: { readonly t: number; readonly kid: PersonProps }) {
  const rig = personRig(kid)
  const [hx, hy] = rig.world.head
  const r = rig.body.headR * rig.scale
  return (
    <>
      <Sweat t={t} x={hx - 7} y={hy - 5} show={during(t, 0.9, ARRIVE, 0.2)} />
      <Sigh x={hx + r} y={hy + r * 0.6} p={span(t, ARRIVE + 0.1, NOTICE, easeOut)} show={during(t, ARRIVE + 0.1, NOTICE, 0.2)} dir={1} />
      <Notice x={hx} y={hy} r={r} show={during(t, NOTICE, FALL + 0.1, 0.15)} dir={1} />
    </>
  )
}

/** のんだ あと、手元から こぼれる しずく */
function Drops({ t, kid }: { readonly t: number; readonly kid: PersonProps }) {
  const show = during(t, SIP + 0.3, SIP + 0.9, 0.15)
  if (show <= 0) return null
  const [mx, my] = personRig(kid).world.arms.left.end
  return (
    <g opacity={show} fill={PALETTE.water}>
      {[0, 1].map((i) => {
        const q = span(t, SIP + 0.3 + i * 0.12, SIP + 0.9)
        return <circle key={i} cx={mx + 1 + i * 2} cy={my + 1 + q * 9} r="0.8" />
      })}
    </g>
  )
}

/** 空を とぶ 小鳥(うれしい 水の ひろがりを 見に きた) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 4.6, 8.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={112 - p * 120} y={9 + Math.sin(p * 5) * 2.2} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[58, 6]} clouds={[[26, 6, 0.55]]} tufts={[6, 100]} />
        <Land />
        <River t={t} />
        <Cliff t={t} />
        <Pine t={t} />
        <Layer scaleY={span(t, 0, 0.9, backOut)} origin={[70, FOOT]}>
          <Spring t={t} />
        </Layer>
        <Falls t={t} />
        <Pool t={t} />
        <Flower x={87} y={95} grow={span(t, 6.0, 6.7, backOut)} sway={wave(t, 2.6) * 4} />
        <Flower x={40} y={96} color="#f7b6c8" grow={span(t, 6.2, 6.9, backOut)} sway={wave(t, 2.9) * 4} />
        <Songbird t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...kid} />
          <Reactions t={t} kid={kid} />
          <Drops t={t} kid={kid} />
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
    { at: 0, label: 'がけが せりあがる', sound: 'pop' },
    { at: WALK_FROM, label: 'つかれた 子が あるいてくる' },
    { at: SEEP, label: 'がけの ふちから 水が しみ出す', sound: 'pop' },
    { at: FILL, label: 'くぼみに 水が たまる' },
    { at: FALL, label: '水が あふれて おちてくる', sound: 'pop' },
    { at: CUP, label: '手で すくって ごくごく' },
    { at: RIVER_FROM, label: '水が 川に なって ながれていく' },
    { at: TURN, label: '「ここが 川の はじまり!」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '源 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
