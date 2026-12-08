/*
 * 張(はる): おにいさんが、ゆみに ながい つるを ぴーんと はる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(弓)  … ゆみ。ひだりがわに たてに たつ、まがった き の ゆみ
 *   4〜11画目(長) … ながい つる。ゆみの さきから さきまで ぴんと はられて、
 *                    ひだりに よりそった おにいさんの うで と つるが ながく のびる
 *   (絵の線を 字の画に ぴったり 合わせると、人や ゆみが ゆがむので、
 *    だいたい 同じ 場所・同じ 向き に そろうだけで よい)
 *
 * ながれ
 *   ゆみが ぽん と たつ。つるは したの さきに むすばれて、じめんに だらんと たれている
 *   → おにいさんが あるいてきて、つるの はしを ひろう(「こまったな」)
 *   → ぐっと ひっぱりながら ゆみの うえの さきへ もっていく(ふんばる)
 *   → うえの さきに むすぶと、つるが ぴーん! ゆみも すこし しなる。にっこり
 *   → ほね が ひかって、絵が うすくなり、字「張」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Point } from '../sceneFigures'

const CHAR = '張'

/** くぎり の時間(秒) */
const COME = 0.9
const STOOP = 2.5
const PULL = 3.4
const PULL_END = 5.0
const TIED = 5.5
const INK = 6.7
const DONE = 9.9
const DURATION = 10.6

const GROUND = 96
const HEIGHT = 51
/** ゆみ の したの さき(つる を むすぶ) と うえの さき */
const TIP_LOW: Point = [27, 92]
const TIP_HIGH: Point = [32, 47]
/** つる の ながさ(ひっぱり おわった ときの きょり に ほぼ 同じ) */
const VINE_LEN = 46
/** おにいさんが はじめに 立つ場所 と 引き上げた あとの 場所 */
const KID_STOP = 62
const KID_PULL = 50
/** はじめ に ひろう つる の はし */
const PICK_UP: Point = [55, 91]

function Bow({ t }: SceneProps) {
  // ゆみ が じめんから ぽん と たつ。つる が はられると すこし しなる
  const grow = span(t, 0, 0.6, backOut)
  const strain = span(t, PULL_END - 0.6, PULL_END, easeOut)
  const bulge = 15 - strain * 3
  const d = `M${TIP_LOW[0]} ${TIP_LOW[1]} Q${bulge} 65 ${TIP_HIGH[0]} ${TIP_HIGH[1]}`
  return (
    <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[28, GROUND]}>
      <ellipse cx="28" cy="97.4" rx="9" ry="2.2" fill="#000000" opacity="0.1" />
      <path d={d} fill="none" stroke={PALETTE.barkDark} strokeWidth="5.6" strokeLinecap="round" />
      <path d={d} fill="none" stroke={PALETTE.bark} strokeWidth="4" strokeLinecap="round" />
      {/* にぎる ところ の まきもの */}
      <ellipse cx={bulge + 4.4} cy="65.5" rx="2.6" ry="6.5" fill="#d9553f" />
    </Layer>
  )
}

/** つる: したの さき から 手 まで。たるんでいる ほど、じめんに うねる */
function Vine({ t, hand }: { readonly t: number; readonly hand: Point }) {
  const appear = span(t, 0.35, 0.8)
  if (appear <= 0) return null
  const dx = hand[0] - TIP_LOW[0]
  const dy = hand[1] - TIP_LOW[1]
  const dist = Math.hypot(dx, dy)
  const slack = Math.max(0, VINE_LEN - dist)
  const amp = Math.min(7, slack * 0.28)
  // ぴーん の あと、ふるえる
  const tied = t >= TIED
  const shake = tied ? Math.exp(-(t - TIED) * 2.4) * Math.sin((t - TIED) * 38) * 1.3 : 0
  const pts: string[] = []
  const N = 28
  for (let i = 0; i <= N; i++) {
    const u = i / N
    const hump = amp * Math.abs(Math.sin(u * Math.PI * 3)) * Math.sin(u * Math.PI)
    const x = TIP_LOW[0] + dx * u + shake * Math.sin(u * Math.PI)
    const y = TIP_LOW[1] + dy * u - hump
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`)
  }
  return (
    <g opacity={appear}>
      <path d={pts.join(' ')} fill="none" stroke={PALETTE.leafDark} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      {/* つる の はっぱ(2まい) */}
      <ellipse cx={TIP_LOW[0] + dx * 0.3} cy={TIP_LOW[1] + dy * 0.3 - 2.2} rx="2.1" ry="1.1" fill={PALETTE.leaf} transform={`rotate(-30 ${TIP_LOW[0] + dx * 0.3} ${TIP_LOW[1] + dy * 0.3 - 2.2})`} />
      {/* うえの さき の むすびめ */}
      {tied && <circle cx={TIP_HIGH[0]} cy={TIP_HIGH[1]} r="1.8" fill={PALETTE.barkDark} />}
      {/* したの さき の むすびめ */}
      <circle cx={TIP_LOW[0]} cy={TIP_LOW[1]} r="1.8" fill={PALETTE.barkDark} />
    </g>
  )
}

/** ぴーん! の しるし(つる の まんなか の よこ) */
function Twang({ t }: { readonly t: number }) {
  const p = span(t, TIED, TIED + 0.7, easeOut)
  const show = during(t, TIED, TIED + 0.8, 0.15)
  if (show <= 0) return null
  const mx = (TIP_LOW[0] + TIP_HIGH[0]) / 2
  const my = (TIP_LOW[1] + TIP_HIGH[1]) / 2
  const g = 3 + p * 5
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="1.2" strokeLinecap="round">
      <path d={`M${mx + 3 + g} ${my - 8} l3 -2`} />
      <path d={`M${mx + 4 + g} ${my} l4 0`} />
      <path d={`M${mx + 3 + g} ${my + 8} l3 2`} />
      <path d={`M${mx - 4 - g * 0.3} ${my - 8} l-3 -2`} />
      <path d={`M${mx - 5 - g * 0.3} ${my} l-4 0`} />
    </g>
  )
}

function kidAt(t: number) {
  const come = walk(t, { from: 118, to: KID_STOP, start: COME, end: STOOP - 0.3, build: 'teen', height: HEIGHT })
  const pull = walk(t, { from: KID_STOP, to: KID_PULL, start: PULL, end: PULL_END - 0.2, build: 'teen', height: HEIGHT, armSwing: 8 })
  const base = t < PULL - 0.1 ? come : pull
  // しゃがむ(つる を ひろう) → ひっぱって うえへ → むすぶ → うでを おろす
  const stoop = span(t, STOOP, STOOP + 0.5, easeInOut) * (1 - span(t, PULL, PULL + 0.4))
  const up = span(t, PULL, PULL_END, easeInOut)
  const down = span(t, TIED + 0.3, TIED + 0.9, easeInOut)
  const rightHand = mixLimb(mixLimb({ swing: 6, bend: 8 }, { to: PICK_UP }, Math.max(stoop, t >= PULL ? 1 : 0)), { to: TIP_HIGH }, up)
  const right = mixLimb(rightHand, { swing: 5, bend: 8 }, down)
  const left = mixLimb({ swing: 6, bend: 10 }, { swing: 40, bend: 50 }, Math.max(stoop, up * (1 - down)))
  const torso = stoop * 28 - up * 4 + (t >= PULL ? 0 : 0)
  const face = t < STOOP ? 'normal' : t < PULL ? 'worried' : t < TIED ? 'strain' : 'joy'
  const pose = t < COME + 0.01 || t >= STOOP - 0.3 ? { ...base.pose, rightArm: right, leftArm: left, torso, head: stoop * 6 } : base.pose
  return { ...base, y: GROUND, pose, face } as const
}

/** とおくを とんで いく 小鳥 */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.2, 3.8)
  if (p <= 0 || p >= 1) return null
  return <Bird x={120 - p * 135} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'teen', height: HEIGHT })
  const rightHandWorld: Point = t < PULL - 0.1 ? [PICK_UP[0], PICK_UP[1]] : (rig.world.arms.right.end as Point)
  // つるの 手のがわの はしは、手の場所 にそろえる(ひろう まえは じめんに おいてある)
  const hand: Point = t < STOOP ? [PICK_UP[0], PICK_UP[1]] : t >= PULL_END - 0.25 ? TIP_HIGH : rightHandWorld
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bow t={t} />
        <Vine t={t} hand={hand} />
        <Songbird t={t} />
        <Person {...kid} build="teen" height={HEIGHT} look={LOOKS.student} />
        <Sweat t={t} x={head[0] + 8} y={head[1] - 5} show={during(t, PULL + 0.3, PULL_END, 0.2)} />
        <Twang t={t} />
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
    { at: 0, label: 'ゆみが たつ。つるは じめんに だらん', sound: 'pop' },
    { at: COME, label: 'おにいさんが あるいてくる' },
    { at: STOOP, label: 'つるの はしを ひろう' },
    { at: PULL, label: 'ぐーっと ひっぱる' },
    { at: TIED, label: 'ぴーん! つるが はれた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '張 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
