/*
 * 段(だん): 石工さんが いわを こつこつ けずって、石の 階段を つくる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)    … いわの 左うえの なだらかな かた(いわの てっぺんへ のぼる ふち)
 *   2画目(丨)    … いわの 左がわの かべ(いわの いちばん 左の ふち)
 *   3・4・5画目  … けずって できた 階段の「だん」(ふみ面)。うえから 3だん
 *   6画目(ノ)    … いわの 右がわ。けずる まえの なだらかな ふち
 *   7画目        … 石工さんが ふりあげた ハンマー(あたま と え)
 *   8・9画目     … 石工さんの からだ(ふんばった あし)と、ハンマーを もつ うで
 *
 * ながれ
 *   山道に 大きな いわが ごろん → 石工さんが あせを かいて あるいてくる(いわが じゃまで 山に のぼれない)
 *   → 「そうだ!」と ひらめき、のみ と ハンマー で こつこつ → かけらが とんで、うえから 1だん 2だん 3だん
 *   → できた! ハンマーを たかく ふりあげて 大よろこび(小鳥も とまる)
 *   → ほね が ひかって、絵が うすくなり、字「段」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, mixLimb, Notice, Person, personRig, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '段'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.6
/** 「そうだ!」と ひらめく */
const IDEA = 2.9
/** ハンマーで たたく 時刻(2回で 1だん。うえから じゅんに) */
const HITS = [3.9, 4.3, 5.2, 5.6, 6.5, 6.9] as const
/** できた! ハンマーを ふりあげる */
const CHEER = 7.4
const INK = 8.4
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
/** 石工さん の こし の x */
const WORKER_X = 80
const WORKER_HEIGHT = 58
/** いわの けずる まえの 右の かべ(6画目の したの あたり) */
const FACE_X = 56
/** たたく たかさ(うえの だん から) */
const HIT_Y = [36, 52, 68] as const
/** のみ の 長さ と、ハンマー の え の 長さ */
const CHISEL_LEN = 8
const HANDLE = 9
/** ハンマーの あたまが のみの おしりに あたる 場所(のみ の 右はし の すこし 右) */
const HEAD_X = FACE_X + CHISEL_LEN + 2
/** ふりあげた ときの 手先(7画目の え の あたり) */
const CHEER_HAND: readonly [number, number] = [WORKER_X - 3, 36]

const ROCK = { base: '#a3acb6', light: '#c4cbd3', shade: '#818b96', dark: '#6c7580' }

type Pt = readonly [number, number]
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** 1だん ぶんの けずり の すすみ具合(1回目で 3わり、2回目で のこり) */
function cutProgress(t: number, step: number): number {
  const first = HITS[step * 2]
  const second = HITS[step * 2 + 1]
  return 0.35 * span(t, first - 0.04, first + 0.12, easeOut) + 0.65 * span(t, second - 0.04, second + 0.14, easeOut)
}

/** けずる まえ(なだらか)と けずった あと(だん)の 角の 場所。うえの だんから 1つずつ 変わる */
const STEPS = [
  { before: [53.5, 25.5], after: [44, 43], beforeEnd: [55, 27.2], afterEnd: [48, 43] },
  { before: [56, 50], after: [48, 60], beforeEnd: [56, 55], afterEnd: [52, 60] },
  { before: [56, 66], after: [52, 78], beforeEnd: [56, 70], afterEnd: [56, 78] },
] as const satisfies readonly { before: Pt; after: Pt; beforeEnd: Pt; afterEnd: Pt }[]

function Rock({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const cuts = [0, 1, 2].map((i) => cutProgress(t, i))
  const corners = STEPS.map((s, i) => ({ a: lerpPt(s.before, s.after, cuts[i]), b: lerpPt(s.beforeEnd, s.afterEnd, cuts[i]) }))
  // 右の ふち: ふもと → 左の かべ を のぼって、てっぺん、そして だんの 角 を じゅんに
  const outline = [
    'M21 97.5 L21 33 Q21 31 22.4 29.6 L37 14 Q39 12 41.6 12.6 L43 13.4 Q44 14 44 16',
    ...corners.map((c) => `L${c.a[0].toFixed(2)} ${c.a[1].toFixed(2)} L${c.b[0].toFixed(2)} ${c.b[1].toFixed(2)}`),
    'L56 97.5 Z',
  ].join(' ')
  return (
    <>
      <ellipse cx="40" cy="98" rx={26 * rise} ry="2.6" fill="#000000" opacity="0.12" />
      <Layer scaleX={0.7 + 0.3 * rise} scaleY={rise} origin={[38, 97]}>
        <path d={outline} fill={ROCK.base} />
        {/* 左がわの ひかげ と、てっぺんの ひなた */}
        <path d="M21 97.5 L21 33 Q21 31 22.4 29.6 L24 28 L24 97.5 Z" fill={ROCK.shade} />
        <path d="M23 29 L37 14.4 Q39 12.8 41 13.2" fill="none" stroke={ROCK.light} strokeWidth="2.2" strokeLinecap="round" />
        {/* 石の もよう(われ め) */}
        <path d="M30 86 q3 -3 7 -1 M28 70 q3 2 6 0 M31 31 q3 1 4 4" fill="none" stroke={ROCK.dark} strokeWidth="0.9" strokeLinecap="round" opacity="0.55" />
        {/* できた だんの ふみ面(うえの 明るい すじ) */}
        {corners.map((c, i) => (
          <path key={i} d={`M${c.a[0]} ${c.a[1] + 0.2} L${c.b[0]} ${c.b[1] + 0.2}`} fill="none" stroke={ROCK.light} strokeWidth={2.4 * cuts[i]} strokeLinecap="round" />
        ))}
        {corners.map((c, i) => (
          <path key={`r${i}`} d={`M${c.a[0]} ${c.a[1] + 1} L${c.a[0]} ${(STEPS[i + 1]?.after[1] ?? 96) - 0.5}`} fill="none" stroke={ROCK.shade} strokeWidth={1.6 * cuts[i]} strokeLinecap="round" opacity="0.6" />
        ))}
      </Layer>
    </>
  )
}

/** たたく たびに とぶ いしの かけら */
const CHIP_SEEDS = [
  { vx: 9, vy: -9, size: 1.7, spin: 160 },
  { vx: 15, vy: -4, size: 1.3, spin: -200 },
  { vx: 5, vy: -13, size: 1.5, spin: 240 },
  { vx: 12, vy: -12, size: 1.1, spin: -120 },
] as const

function hitHeight(index: number): number {
  return HIT_Y[Math.floor(index / 2)]
}

function Chips({ t }: SceneProps) {
  return (
    <>
      {HITS.map((h, index) => {
        const p = span(t, h, h + 0.55)
        if (p <= 0 || p >= 1) return null
        const y0 = hitHeight(index)
        return (
          <g key={h}>
            {CHIP_SEEDS.map((c, i) => {
              const x = FACE_X + 1 + c.vx * p
              const y = y0 + c.vy * p + 24 * p * p
              return <path key={i} d={`M${-c.size} ${c.size * 0.7} L0 ${-c.size} L${c.size} ${c.size * 0.5} Z`} fill={i % 2 === 0 ? ROCK.base : ROCK.shade} opacity={1 - p * p} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(c.spin * p).toFixed(1)})`} />
            })}
            <Dust x={FACE_X + 3} y={y0 + 3} p={span(t, h, h + 0.5)} reach={4} color="#d9dde2" />
          </g>
        )
      })}
    </>
  )
}

/** ハンマーを たかく あげて、いちど おろす 動き(0 = たたく しゅんかん、1 = いちばん うえ) */
function swingRaise(t: number): number {
  const next = HITS.findIndex((h) => h > t)
  if (next < 0) return 0
  const u = clamp01((t - (HITS[next] - 0.5)) / 0.5)
  return u < 0.7 ? easeOut(u / 0.7) : 1 - easeIn((u - 0.7) / 0.3)
}

/** いま ねらっている たかさ。つぎの だんへ うつる ときは なめらかに 動かす */
function aimHeight(t: number): number {
  const next = HITS.findIndex((h) => h > t)
  const index = next < 0 ? HITS.length - 1 : next
  const step = Math.floor(index / 2)
  if (index === 0 || next < 0) return HIT_Y[step]
  const prevStep = Math.floor((index - 1) / 2)
  return prevStep === step ? HIT_Y[step] : mix(t, HITS[index - 1] + 0.15, HITS[index - 1] + 0.65, HIT_Y[prevStep], HIT_Y[step], easeInOut)
}

type WorkerPlan = {
  readonly props: Parameters<typeof Person>[0]
  readonly angle: number
  readonly chisel: number
  readonly aim: number
}

function workerAt(t: number): WorkerPlan {
  const w = walk(t, { from: 128, to: WORKER_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: WORKER_HEIGHT, armSwing: 12 })
  const aim = aimHeight(t)
  const raise = swingRaise(t)
  const cheer = span(t, CHEER, CHEER + 0.6, easeInOut)
  const lastHit = HITS[HITS.length - 1]
  const ready = span(t, WALK_TO, WALK_TO + 0.6, easeInOut)
  const strike: Pt = [HEAD_X + HANDLE, aim]
  // たたく とき: ふりあげる ほど 手が 上へ(かおの まえを さけて すこし まえ)。さいごは ふりあげて 立つ
  const swinging: Pt = [strike[0] - 4 * raise, strike[1] - 10 * raise]
  const hand = t > lastHit ? lerpPt(strike, CHEER_HAND, cheer) : swinging
  const lift = t > lastHit ? cheer : raise
  const carryAngle = 95
  const angle = mix(ready, 0, 1, carryAngle, 180 + 90 * lift)
  const holding = ready * (1 - span(t, lastHit + 0.2, lastHit + 0.8))
  const walkLeft = w.pose.leftArm ?? { swing: 4, bend: 8 }
  const walkRight = w.pose.rightArm ?? { swing: 4, bend: 8 }
  const bow = ready * (1 - cheer) * (3 + 12 * clamp01((aim - 36) / 32))
  const pose: PersonPose = {
    ...w.pose,
    rightArm: mixLimb(walkRight, { to: hand }, ready),
    leftArm: mixLimb(walkLeft, { to: [FACE_X + 4, aim] }, holding),
    torso: (w.pose.torso ?? 0) * (1 - ready) + bow,
    head: ready * (cheer > 0 ? -8 * cheer : 4),
  }
  const face: Expression = t < IDEA ? 'worried' : t < CHEER - 0.1 ? 'strain' : 'joy'
  return { props: { ...w, y: GROUND, build: 'adult', height: WORKER_HEIGHT, face, pose, lift: 0 }, angle, chisel: holding > 0.02 ? holding : 0, aim }
}

/** ハンマー: え の さき(あたま)に 金づちの あたま。手の 場所 から 向き angle(0 = 右、90 = 下)へ のびる */
function Hammer({ hand, angle }: { readonly hand: Pt; readonly angle: number }) {
  const rad = (angle * Math.PI) / 180
  const tip: Pt = [hand[0] + Math.cos(rad) * HANDLE, hand[1] + Math.sin(rad) * HANDLE]
  return (
    <g transform={`translate(${tip[0].toFixed(2)} ${tip[1].toFixed(2)}) rotate(${angle.toFixed(1)})`}>
      <line x1={-HANDLE - 1.5} y1="0" x2="0" y2="0" stroke="#9a6a3f" strokeWidth="1.7" strokeLinecap="round" />
      <rect x="-2.8" y="-4.4" width="5.6" height="8.8" rx="1.2" fill="#7d8791" />
      <rect x="-2.8" y="0.4" width="5.6" height="4" rx="1.2" fill="#626c76" />
      <rect x="-1.9" y="-3.6" width="1.4" height="6.2" rx="0.6" fill="#b4bdc6" />
    </g>
  )
}

/** のみ: さきを いわの かべに あてる */
function Chisel({ y, show }: { readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={Math.min(1, show * 3)} transform="translate(-1.4 0)">
      <path d={`M${FACE_X} ${y} L${FACE_X + 2.6} ${y - 1.1} L${FACE_X + CHISEL_LEN} ${y - 1.2} L${FACE_X + CHISEL_LEN} ${y + 1.2} L${FACE_X + 2.6} ${y + 1.1} Z`} fill="#aab4be" />
      <rect x={FACE_X + CHISEL_LEN - 1.6} y={y - 1.4} width="1.8" height="2.8" rx="0.6" fill="#76818c" />
    </g>
  )
}

/** いわが できあがったら、小鳥が てっぺんに とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, CHEER + 0.2, CHEER + 1.1, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 78} y={4 + arrive * 6.4 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const plan = workerAt(t)
  const rig = personRig(plan.props)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const hand = rig.world.arms.right.end
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Rock t={t} />
        <Chips t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.2)}>
          <Person {...plan.props} />
          <Chisel y={plan.aim} show={plan.chisel} />
          <Hammer hand={hand} angle={plan.angle} />
          <Sweat t={t} x={head[0] + 3} y={head[1] - 4} show={during(t, WALK_FROM + 0.2, IDEA, 0.25) + 0.6 * during(t, HITS[2], CHEER - 0.2, 0.3)} dir={1} />
          <Notice x={head[0] - 1} y={head[1] - headR - 3} r={headR * 0.8} show={during(t, IDEA, IDEA + 0.6, 0.15)} dir={-1} />
        </Layer>
        <Songbird t={t} />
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
    { at: 0, label: '山道に 大きな いわ', sound: 'pop' },
    { at: WALK_FROM, label: '石工さんが あるいてくる' },
    { at: IDEA, label: '「そうだ!」と ひらめく', sound: 'pop' },
    { at: HITS[0], label: 'こつこつ けずる', sound: 'pop' },
    { at: HITS[4], label: '3だん できた' },
    { at: CHEER, label: '階段の できあがり! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '段 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
