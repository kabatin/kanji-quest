/*
 * 穀(こく): いねの ほを ぼうで たたくと、からが われて、つぶが ぽろぽろ。
 *
 * ほね(画と絵の対応)
 *   1・2・3・4・5画目 … たたいた ひょうしに とびちる、いねの から(もみがら)。さいごに ほね の 場所で ふわっと とまる
 *   6画目             … 下へ たれた いねの ほ(つぶ が たくさん ついている)
 *   7画目             … いねの はっぱ(よこへ のびた 葉)
 *   8画目             … いねの くき
 *   9・10画目         … くきの ねもとの 葉
 *   11画目            … 子どもが たかく あげた ぼう(よろこんで あげた ところ)
 *   12・13・14画目    … (子どもの あたり。字の 右がわ の ひろがり。ここは 字だけで あらわす)
 *
 * ながれ
 *   いねが そだつ(ほ は まだ からに つつまれて、かたい)
 *   → 子どもが ぼうを かついで あるいてくる。ほを 見て 「たべられないよ?」と こまる
 *   → 「そうだ!」と ひらめいて、ぼうを ふりおろす(1かいめ: ほが ゆれて つぶが 2つ おちるだけ)
 *   → もう 1かい、ちからいっぱい たたく。からが ぱかっと われて とびちり、つぶが ぽろぽろ むしろの 上へ
 *   → 子どもは 大よろこびで ぼうを たかく あげる。すずめも つぶを ついばみに くる
 *   → ほね が ひかって、絵が うすくなり、字「穀」が のこる
 *
 * 人は Person(あるきは walk)。ぼうは tools の stick。すずめは Bird。
 * むしろ・いね・つぶ・からは この場面の 中で 描く。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, Notice, Person, personRig, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '穀'

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const ARRIVE = 2.5
const IDEA = 3.3
const HIT1 = 4.0
const HIT2 = 5.0
const CHEER = 5.9
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const GROUND = 96
/** 子どもの こし の x(ぼうを あげた とき、ぼうが 11画目に 重なる) */
const KID_X = 58
const KID_HEIGHT = 44
/** ぼうの 長さ(手から 先まで) */
const STICK = 22
/** かたから 手まで の 長さ */
const ARM = 14

const RICE_GREEN = '#6cbf6a'
const RICE_GREEN_DARK = '#4fa355'
const EAR_GOLD = '#d9b04a'
const HUSK = '#d9b455'
const HUSK_DARK = '#b99443'
const GRAIN = '#fffaf0'
const GRAIN_EDGE = '#e6d9b8'
const MAT = '#d9b46a'
const MAT_DARK = '#b88f48'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const rad = (deg: number): number => (deg * Math.PI) / 180

/** きまった 時間に きまった 値を 通り、あいだを なめらかに つなぐ */
function keyed(t: number, keys: readonly (readonly [number, number])[]): number {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return lerp(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── 子どもの ぼう ───── */

/**
 * ぼうを もつ うでの むき(度。0 = 右、-90 = 上、180 = 左)。
 * かついで あるく(上) → ふりかぶる → ほへ ふりおろす → もう1かい → よろこんで たかく あげる
 */
function armAngle(t: number): number {
  return keyed(t, [
    [IDEA + 0.2, 280],
    [HIT1 - 0.3, 303],
    [HIT1 - 0.04, 192],
    [HIT1 + 0.2, 192],
    [HIT2 - 0.5, 268],
    [HIT2 - 0.28, 310],
    [HIT2 - 0.04, 188],
    [HIT2 + 0.35, 190],
    [CHEER + 0.5, 278],
  ])
}

/* ───── いね ───── */

/** 6画目(ほ)の 通り道の点。つぶ は この下に ぶらさがる */
const EAR_POINTS: readonly Pt[] = [[38.2, 51.1], [35.6, 53], [33, 54.7], [30.2, 56.2], [27.3, 57.7], [24.4, 59], [21.5, 60.3]]

/** ほに ついている つぶ(ほの 点の 番号・上下の ずれ・むしろの 上で とまる x) */
type GrainSpec = { readonly at: number; readonly dy: number; readonly landX: number }
const GRAINS: readonly GrainSpec[] = [
  { at: 1, dy: 2.5, landX: 44 },
  { at: 5, dy: 2.4, landX: 17 },
  { at: 0, dy: 2.4, landX: 47 },
  { at: 2, dy: 2.5, landX: 40 },
  { at: 3, dy: 2.5, landX: 31 },
  { at: 4, dy: 2.5, landX: 25 },
  { at: 6, dy: 2.4, landX: 14 },
  { at: 2, dy: -2.2, landX: 35 },
  { at: 4, dy: -2.2, landX: 21 },
  { at: 5, dy: -2.1, landX: 29 },
]
const GRAIN_FALL = 0.55
const MAT_TOP = 96.2

/** その つぶが ほから はなれる 時間(1かいめ では 2つだけ。2かいめ で のこりが いっせいに) */
const fallStart = (i: number): number => (i < 2 ? HIT1 + 0.1 + i * 0.12 : HIT2 + 0.06 + (i - 2) * 0.085)

function grainFrom(i: number): Pt {
  const g = GRAINS[i]
  const p = EAR_POINTS[g.at]
  return [p[0], p[1] + g.dy]
}

function Grain({ x, y, rot, husk }: { readonly x: number; readonly y: number; readonly rot: number; readonly husk: boolean }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})`}>
      <ellipse cx="0" cy="0" rx="1.9" ry="1.15" fill={husk ? HUSK : GRAIN} stroke={husk ? HUSK_DARK : GRAIN_EDGE} strokeWidth="0.35" />
      {husk && <path d="M-1.4 0 H1.4" stroke={HUSK_DARK} strokeWidth="0.25" />}
    </g>
  )
}

/** いね: くき・はっぱ・ほ。ほ は 小さく ゆれる(たたかれた とき だけ 大きく) */
function Rice({ t }: SceneProps) {
  const stem = span(t, 0, 0.7, backOut)
  const leaves = span(t, 0.35, 0.95, backOut)
  const ear = span(t, 0.6, 1.1, backOut)
  const hit = (center: number, power: number): number => during(t, center, center + 0.55, 0.08) * Math.sin((t - center) * 38) * power
  const shake = hit(HIT1, 3.2) + hit(HIT2, 5)
  const sway = wave(t, 3) * 0.8
  return (
    <>
      <Layer scaleY={stem} scaleX={0.6 + 0.4 * stem} origin={[36, 97]}>
        <Bone char={CHAR} n={8} color={RICE_GREEN_DARK} width={3.4} />
        <path d="M35.4 58.5 Q36.6 52.5 39.2 48.5" fill="none" stroke={RICE_GREEN_DARK} strokeWidth="3.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={leaves} origin={[36, 82]} rotate={sway * 0.5}>
        <Bone char={CHAR} n={7} color={RICE_GREEN} width={3} />
        <Bone char={CHAR} n={9} color={RICE_GREEN} width={3.2} />
        <Bone char={CHAR} n={10} color={RICE_GREEN} width={2.8} />
      </Layer>
      <Layer scale={ear} origin={[39.5, 48.3]} rotate={shake + sway}>
        <Bone char={CHAR} n={6} color={EAR_GOLD} width={2.6} />
        {GRAINS.map((_, i) => {
          if (t >= fallStart(i)) return null
          const [x, y] = grainFrom(i)
          return <Grain key={i} x={x} y={y} rot={-18 + (i % 3) * 14} husk />
        })}
      </Layer>
    </>
  )
}

/** ほから おちる つぶ(白い つぶ が ぽろぽろ)と、はなれて とぶ からの かけら。むしろの 上に つもる */
function FallingGrains({ t }: SceneProps) {
  return (
    <>
      {GRAINS.map((g, i) => {
        const t0 = fallStart(i)
        if (t < t0) return null
        const k = span(t, t0, t0 + GRAIN_FALL)
        const [x0, y0] = grainFrom(i)
        const land = MAT_TOP - (i % 3) * 0.7
        const fall = easeIn(k)
        const x = lerp(x0, g.landX, easeOut(k))
        const y = lerp(y0, land, fall) - (k >= 1 ? 0 : Math.sin(k * Math.PI) * 1.2)
        // 地面で ぽんと はねる
        const bounce = k >= 1 ? Math.abs(Math.sin(span(t, t0 + GRAIN_FALL, t0 + GRAIN_FALL + 0.28) * Math.PI)) * 1.4 : 0
        const flake = span(t, t0, t0 + 0.5, easeOut)
        return (
          <g key={i}>
            <Grain x={x} y={y - bounce} rot={k * 200} husk={false} />
            {flake < 1 && (
              <g opacity={1 - flake} transform={`translate(${(x0 + (i % 2 ? 6 : -5) * flake).toFixed(2)} ${(y0 - 3 * flake + 8 * flake * flake).toFixed(2)}) rotate(${(flake * 260).toFixed(0)})`}>
                <ellipse cx="0" cy="0" rx="1.5" ry="0.7" fill={HUSK} />
              </g>
            )}
          </g>
        )
      })}
    </>
  )
}

/** 1〜5画目: たたかれて とびちった から。ふわっと うかんで、ほね の 場所に おちつく */
function FlyingHusks({ t }: SceneProps) {
  const k = span(t, HIT2 + 0.02, HIT2 + 1.0, easeOut)
  if (k <= 0) return null
  const bob = wave(t, 1.6) * 0.7 * (1 - span(t, INK - 0.8, INK))
  return (
    <Layer origin={[30, 57]} scale={0.3 + 0.7 * k} y={(1 - k) * 4 + bob} rotate={(1 - k) * -14} opacity={Math.min(1, k * 3)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={HUSK} width={n === 2 ? 2.6 : 2.9} />
      ))}
    </Layer>
  )
}

/** たたいた しゅんかん の ぱっと ひろがる けむり */
function HitPuff({ t, at, center }: { readonly t: number; readonly at: number; readonly center: Pt }) {
  const p = span(t, at, at + 0.5, easeOut)
  if (p <= 0 || p >= 1) return null
  return <Dust x={center[0]} y={center[1]} p={p} />
}

/** むしろ(わらで あんだ 敷物)。つぶ が おちる 場所 */
function Mat({ t }: SceneProps) {
  const pop = span(t, 0.4, 0.9, backOut)
  return (
    <Layer scaleX={pop} origin={[34, 97]}>
      <rect x="9" y="95.6" width="50" height="4.4" rx="1.4" fill={MAT} />
      <path d="M12 97.6 H56 M12 99 H56" stroke={MAT_DARK} strokeWidth="0.4" opacity="0.7" />
      <path d="M17 95.8 V99.8 M26 95.8 V99.8 M35 95.8 V99.8 M44 95.8 V99.8 M52 95.8 V99.8" stroke={MAT_DARK} strokeWidth="0.3" opacity="0.5" />
    </Layer>
  )
}

/** すずめ: つぶの においに さそわれて とんできて、ついばむ */
function Sparrow({ t }: SceneProps) {
  const arrive = span(t, CHEER - 0.2, CHEER + 0.9, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const x = lerp(-6, 19, arrive)
  const y = lerp(30, 95.2, arrive) - Math.sin(arrive * Math.PI) * 14
  const peck = landed ? Math.max(0, wave(t, 0.6)) * 1.2 : 0
  return <Bird x={x} y={y + peck} t={t} flying={!landed} facing="right" size={0.9} color="#a8743f" dark="#7d5230" />
}

/* ───── 子ども ───── */

/** 子どもの 場所と かっこう(ぼうの 先と、手の 場所も かえす) */
function kidAt(t: number): { readonly props: PersonProps; readonly tip: Pt; readonly hand: Pt } {
  const walking = walk(t, { from: KID_X + 70, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const base: PersonProps = { ...walking, y: GROUND, look: LOOKS.boy }
  const root = personRig(base).world.arms.right.root
  const a = rad(armAngle(t))
  const hand: Pt = [root[0] + Math.cos(a) * ARM, root[1] + Math.sin(a) * ARM]
  const tip: Pt = [hand[0] + Math.cos(a) * STICK, hand[1] + Math.sin(a) * STICK]
  const swing = during(t, HIT1 - 0.3, HIT1 + 0.2, 0.1) + during(t, HIT2 - 0.5, HIT2 + 0.3, 0.1)
  const arm: Limb = { to: hand }
  const face = t >= HIT2 + 0.9 ? 'joy' : t >= HIT2 + 0.05 ? 'surprised' : swing > 0.5 ? 'strain' : t >= HIT1 + 0.1 ? 'worried' : t >= IDEA ? 'smile' : 'worried'
  const jump = span(t, CHEER + 0.2, CHEER + 0.8)
  const props: PersonProps = {
    ...base,
    face,
    gaze: 0,
    lift: Math.sin(jump * Math.PI) * 3,
    pose: { ...walking.pose, rightArm: arm, torso: keyed(t, [[HIT1 - 0.3, 0], [HIT1 - 0.04, 9], [HIT1 + 0.3, 0], [HIT2 - 0.28, -4], [HIT2 - 0.04, 11], [HIT2 + 0.4, 2], [CHEER + 0.4, 0]]) },
    tools: { right: { kind: 'stick', tip } },
  }
  return { props, tip, hand }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const kid = kidAt(t)
  const head = personRig(kid.props).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Mat t={t} />
        <Rice t={t} />
        <FallingGrains t={t} />
        <FlyingHusks t={t} />
        <HitPuff t={t} at={HIT1 + 0.02} center={[28, 56]} />
        <HitPuff t={t} at={HIT2 + 0.02} center={[28, 56]} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...kid.props} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 6} show={during(t, ARRIVE + 0.1, IDEA - 0.1, 0.2)} />
          <Notice x={head[0] + 3} y={head[1] - 12} r={4} show={during(t, IDEA, IDEA + 0.55, 0.1)} dir={1} />
        </Layer>
        <Sparrow t={t} />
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
    { at: 0, label: 'いねが そだつ', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが ぼうを かついで あるいてくる' },
    { at: ARRIVE, label: 'ほは かたい から の まま…こまった' },
    { at: IDEA, label: 'そうだ! ぼうで たたいてみよう', sound: 'pop' },
    { at: HIT1, label: 'こつん。つぶが ふたつ おちた' },
    { at: HIT2, label: 'えいっ! からが われて、つぶが ぽろぽろ', sound: 'pop' },
    { at: CHEER, label: 'やった! すずめも やってくる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '穀 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
