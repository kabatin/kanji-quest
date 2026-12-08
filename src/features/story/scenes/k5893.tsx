/*
 * 墓(はか): ゆうひの中、かぞくで お墓まいり。まわりの 草を ぬいて、手を あわせる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)     … 右の 大きな 木から のびた えだ
 *   2・3画目(丨)  … えだ から さがった 小さな 実の ふさ
 *   4〜7画目(日)  … お墓の 石(四角い わく と、石の おもて)
 *   8画目(一)     … 石を のせた 台(よこ ながの 台石)
 *   9・10画目(ハ) … 石の うしろの おかの 左右の すそ
 *   11〜13画目(土) … 草を ぬいた あとの 土の 地面(13画目 が 地面)
 *
 * ながれ
 *   ゆうがた、お墓の 木が しげる → おかあさんと 子どもが 左右から あるいてくる
 *   → 草が ぼうぼうで びっくり → しゃがんで 草を 1本ずつ ぬく(ふう、あせ)
 *   → 草が なくなって すっきり → ならんで 手を あわせる(夕日が しずむ)
 *   → ほね が ひかって、絵が うすくなり、字「墓」が のこる
 *
 * 人は Person。あるきは walk、しゃがむのは posture('squat')。
 * 草(ぬく ところ)・石・木の 実 は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Dust, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '墓'

/** くぎり の時間(秒) */
const START = 0.9
/** つぎの 草を ぬく まで の あいだ(秒) */
const PULL_GAP = 1.05
/** 立ちあがって、手を あわせはじめる */
const STAND_UP = 6.1
const PRAY = 6.9
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
/** 草の ねもと の y(足もと より ほんの少し 上) */
const WEED_BASE = 94.6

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

/* ───── ふたりの 草ぬき ───── */

type Weeder = {
  readonly id: 'mother' | 'kid'
  readonly x: number
  readonly facing: 'left' | 'right'
  /** まえ(お墓の むき)が +1 / -1 */
  readonly dir: 1 | -1
  /** お墓がわ(てまえ)の うで */
  readonly arm: 'leftArm' | 'rightArm'
  readonly from: number
  readonly arrive: number
  readonly build: 'adult' | 'child'
  readonly height: number
  readonly look: PersonProps['look']
  readonly weeds: readonly number[]
  readonly pile: number
  /** 1本目の 草を ぬく 時間 */
  readonly firstPull: number
  /** 手を あわせる 高さ */
  readonly handsY: number
}

const MOTHER: Weeder = { id: 'mother', x: 27, facing: 'right', dir: 1, arm: 'leftArm', from: -34, arrive: 2.5, build: 'adult', height: 58, look: LOOKS.woman, weeds: [34, 39, 44], pile: 13, firstPull: 3.3, handsY: 62 }
const KID: Weeder = { id: 'kid', x: 81, facing: 'left', dir: -1, arm: 'rightArm', from: 150, arrive: 2.8, build: 'child', height: 44, look: LOOKS.boy, weeds: [74, 69, 64], pile: 92, firstPull: 3.55, handsY: 70 }

const pullAt = (w: Weeder, i: number): number => w.firstPull + i * PULL_GAP
const lastPull = (w: Weeder): number => pullAt(w, w.weeds.length - 1)

/** 草を 手に もっている あいだ(ぬく しゅんかん → なげる しゅんかん) */
const HOLD = 0.65
/** なげた 草が ひろがって おちる まで */
const FLIGHT = 0.4

function weederPose(t: number, w: Weeder): PersonProps {
  const walking = walk(t, { from: w.from, to: w.x, start: START, end: w.arrive, build: w.build, height: w.height })
  const squat = posture('squat', w.facing)
  const stand = posture('stand', w.facing)
  const down = span(t, w.arrive + 0.1, w.arrive + 0.5, easeInOut) * (1 - span(t, STAND_UP, STAND_UP + 0.5, easeInOut))
  const base = mixPose(stand, squat, down)
  const rest: Limb = squat[w.arm] ?? { swing: 8, bend: 80 }
  // 草へ のばす → ぬく → 目の前に かかげる → うしろへ なげる、を 草ごとに くりかえす
  const keys: (readonly [number, Limb])[] = [[w.firstPull - 0.9, rest]]
  w.weeds.forEach((wx, i) => {
    const T = pullAt(w, i)
    const root: Limb = { to: [wx, WEED_BASE - 1] }
    keys.push([T - 0.3, root], [T - 0.04, root], [T + 0.2, { to: [wx - w.dir * 4, 82] }], [T + 0.45, { to: [wx - w.dir * 5, 80.5] }], [T + HOLD, { to: [w.x - w.dir * 4, 84] }])
  })
  const prayHand: Limb = { to: [w.x + w.dir * 8, w.handsY] }
  keys.push([lastPull(w) + HOLD + 0.35, rest], [PRAY, prayHand])
  const swing = keyed<Limb>(t, keys, mixLimb)
  const pray = span(t, PRAY - 0.3, PRAY + 0.3, easeInOut)
  const stooped = mixPose({ ...base, [w.arm]: swing }, { ...stand, leftArm: prayHand, rightArm: prayHand, torso: 9, head: 14 }, pray)
  const tugging = w.weeds.some((_, i) => t > pullAt(w, i) - 0.3 && t < pullAt(w, i))
  const face = t < w.arrive ? 'smile' : t < w.arrive + 0.7 ? 'surprised' : t >= PRAY ? 'closed' : t > lastPull(w) + 1 ? 'smile' : tugging ? 'strain' : 'worried'
  return {
    ...walking,
    y: GROUND,
    look: w.look,
    face,
    pose: t < w.arrive ? walking.pose : stooped,
  }
}

/** 手の 場所 */
const handOf = (t: number, w: Weeder): Pt => personRig(weederPose(t, w)).world.arms[w.arm === 'leftArm' ? 'left' : 'right'].end

/* ───── 草 ───── */

/** 草 ひとむら(ねもと が 0,0)。ぬいた ときは 土の ついた ねっこ が つく */
function Weed({ x, y, size = 1, rotate = 0, root = false, sway = 0 }: { readonly x: number; readonly y: number; readonly size?: number; readonly rotate?: number; readonly root?: boolean; readonly sway?: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(rotate + sway).toFixed(1)}) scale(${size.toFixed(2)})`}>
      {root && (
        <>
          <path d="M-1 0 l-1 2.4 M0.2 0 l0.2 2.8 M1.2 0 l1.2 2.2" fill="none" stroke="#a5764b" strokeWidth="0.5" strokeLinecap="round" />
          <ellipse cx="0.1" cy="1.2" rx="2" ry="1.3" fill={PALETTE.soil} />
        </>
      )}
      <path d="M-1.8 0 Q-4 -4.6 -5.6 -9.2 Q-1.4 -6.2 0.4 -1 Z" fill={PALETTE.leafDark} />
      <path d="M2 0 Q3.6 -4.6 6 -8.6 Q2.4 -5.6 0.8 -0.8 Z" fill={PALETTE.leaf} />
      <path d="M-1 0 Q-1.2 -6 -1 -12.4 Q1.8 -6 1.4 0 Z" fill={PALETTE.leafLight} />
    </g>
  )
}

/** ぬいた 草の やま。なげた 草は ここに かさなる */
function Pile({ x, count }: { readonly x: number; readonly count: number }) {
  const slots: readonly (readonly [number, number, number])[] = [[-2.4, 0, -78], [2.2, 0.2, 72], [0, -1.6, -20]]
  return (
    <>
      {slots.slice(0, count).map(([dx, dy, r]) => (
        <Weed key={`${dx}:${dy}`} x={x + dx} y={WEED_BASE + dy} size={0.78} rotate={r} />
      ))}
    </>
  )
}

/** ひとり ぶんの 草: はえている → 手に もつ → なげる → やまに なる */
function WeedsOf({ t, w }: { readonly t: number; readonly w: Weeder }) {
  const hand = (time: number): Pt => handOf(time, w)
  const landed = w.weeds.filter((_, i) => t >= pullAt(w, i) + HOLD + FLIGHT).length
  return (
    <>
      <Pile x={w.pile} count={landed} />
      {w.weeds.map((wx, i) => {
        const T = pullAt(w, i)
        const grow = span(t, 0.35 + i * 0.12, 0.95 + i * 0.12, backOut)
        if (t < T) {
          // ぬく まえ: ゆれる。ぬこうと すると ぐらぐら
          const tug = during(t, T - 0.3, T, 0.05) * wave(t, 0.16) * 6
          return <Weed key={wx} x={wx} y={WEED_BASE} size={Math.max(0, grow) * 1.15} sway={wave(t + i, 2.6) * 2 + tug} />
        }
        if (t < T + HOLD) {
          const h = hand(t)
          return <Weed key={wx} x={h[0]} y={h[1] + 1} size={1.1} root rotate={w.dir * 6} />
        }
        if (t < T + HOLD + FLIGHT) {
          const k = (t - T - HOLD) / FLIGHT
          const from = hand(T + HOLD)
          const x = lerp(from[0], w.pile, k)
          const y = lerp(from[1], WEED_BASE, k) - Math.sin(k * Math.PI) * 7
          return <Weed key={wx} x={x} y={y} size={0.95} root rotate={-w.dir * k * 110} />
        }
        return null
      })}
    </>
  )
}

/** 草を ぬいた 土から 出る ほこり */
function PullDust({ t, w }: { readonly t: number; readonly w: Weeder }) {
  return (
    <>
      {w.weeds.map((wx, i) => (
        <Dust key={wx} x={wx} y={WEED_BASE + 1} p={span(t, pullAt(w, i), pullAt(w, i) + 0.4)} reach={5} />
      ))}
    </>
  )
}

/* ───── お墓・おか ───── */

const STONE = '#cfcac3'
const STONE_LIGHT = '#e3dfd8'
const STONE_SHADE = '#aaa59d'
const STONE_BASE = '#b8b3ab'

/** お墓: 石(4〜7画目)・台石(8画目)・うしろの おか(9・10画目) */
function Grave({ t }: SceneProps) {
  const rise = span(t, 0.3, 0.9, backOut)
  return (
    <Layer scaleY={rise} scaleX={0.85 + 0.15 * rise} origin={[54.5, GROUND]}>
      {/* うしろの おか(2本の すそ が 9・10画目) */}
      <path d="M45.9 55.9 Q38 62 12.8 87.3 Q8 91 4 96 L104 96 Q99 90 94 85.4 Q78 70 59 59.1 Q52 54 45.9 55.9 Z" fill="#b6e08c" />
      <Bone char={CHAR} n={9} color="#8fc86e" width={2.2} />
      <Bone char={CHAR} n={10} color="#8fc86e" width={2.2} />
      {/* 下の だい */}
      <rect x="31" y="66.6" width="47" height="10.4" rx="1.4" fill={STONE_BASE} />
      <rect x="31" y="66.6" width="47" height="2.2" rx="1" fill={STONE_LIGHT} />
      {/* 台石(8画目) */}
      <rect x="20" y="61" width="69" height="6.2" rx="1.4" fill={STONE_BASE} />
      <rect x="20" y="61" width="69" height="2" rx="1" fill={STONE_LIGHT} />
      {/* お墓の 石(4〜7画目) */}
      <rect x="35" y="33" width="38" height="28.4" rx="2.6" fill={STONE} />
      <rect x="35" y="33" width="38" height="3" rx="1.5" fill={STONE_LIGHT} />
      <rect x="66.6" y="33" width="6.4" height="28.4" rx="2" fill={STONE_SHADE} opacity="0.55" />
      <rect x="40.5" y="39" width="25" height="16" rx="1.4" fill="#bdb8b0" />
      <rect x="40.5" y="39" width="25" height="1.6" rx="0.8" fill="#a9a49c" />
    </Layer>
  )
}

/** 右の 大きな 木。えだ(1画目)が お墓の 上へ のび、小さな 実の ふさ(2・3画目)が さがる */
function Oak({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const bough = span(t, 0.3, 0.85, easeOut)
  const fruits = span(t, 0.7, 1.15, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <Layer scaleY={trunk} origin={[103, 98]}>
        <path d="M95 99 Q99 90 99.4 76 L99.8 38 Q100 24 100.6 14 L108.4 14 Q108.6 24 108.4 40 L108.6 78 Q109 91 114 99 Z" fill={PALETTE.bark} />
        <path d="M103 44 q1.4 5 0 11 M106 64 q-1.2 5 0.2 9" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      {bough > 0 && (
        <>
          <path d="M86.5 21.7 L102 18.6" fill="none" stroke={PALETTE.bark} strokeWidth="4.2" strokeLinecap="round" />
          <Bone char={CHAR} n={1} color={PALETTE.bark} width={3.8} from={1 - bough} to={1} />
        </>
      )}
      <Layer scale={fruits} origin={[54, 22]} rotate={sway * 0.5}>
        {[2, 3].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.leafDark} width={0.9} />
        ))}
        <circle cx="42.8" cy="31.4" r="3" fill={PALETTE.fruit} />
        <circle cx="41.9" cy="30.4" r="0.9" fill="#ffffff" opacity="0.55" />
        <circle cx="63.8" cy="29.4" r="2.8" fill={PALETTE.fruit} />
        <circle cx="62.9" cy="28.4" r="0.9" fill="#ffffff" opacity="0.55" />
      </Layer>
      <Canopy x={102} y={9} r={24} grow={span(t, 0.5, 1.1)} sway={sway} />
    </>
  )
}

/** カラス: ゆうがたの 空を ゆっくり よこぎる */
function Crow({ t }: SceneProps) {
  const p = span(t, 1.6, 6.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={lerp(122, -14, p)} y={46 + Math.sin(p * 7) * 1.8 - p * 8} t={t} flying facing="left" color="#4a4a52" dark="#2e2e36" />
}

/** 木から 葉が 1まい ひらひら おちてくる */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 4.4, 7.6)
  if (p <= 0 || p >= 1) return null
  const x = 94 - p * 12 + Math.sin(p * 9) * 4
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.45" transform={`translate(${x} ${30 + p * 64}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const mother = weederPose(t, MOTHER)
  const kid = weederPose(t, KID)
  const mHead = personRig(mother).world.head
  const kHead = personRig(kid).world.head
  const sweat = (w: Weeder): number => during(t, w.firstPull + 0.4, lastPull(w) + 0.9, 0.3)
  // びっくり の しるし
  const notice = (w: Weeder): number => during(t, w.arrive + 0.05, w.arrive + 0.75, 0.15)
  // 夕日 が だんだん しずむ
  const time = mix(t, 0, INK, 0.7, 1.1)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[18, mix(t, 0, INK, 62, 74)]} clouds={[[78, 14, 0.7]]} tufts={[4, 40, 52, 90]} time={time} moon={null} />
        <Grave t={t} />
        <Oak t={t} />
        <Crow t={t} />
        <FallingLeaf t={t} />
        <WeedsOf t={t} w={MOTHER} />
        <WeedsOf t={t} w={KID} />
        <PullDust t={t} w={MOTHER} />
        <PullDust t={t} w={KID} />
        <Person {...mother} />
        <Person {...kid} />
        <Notice x={mHead[0]} y={mHead[1]} r={5.6} show={notice(MOTHER)} dir={-1} />
        <Notice x={kHead[0]} y={kHead[1]} r={4.8} show={notice(KID)} dir={1} />
        <Sweat t={t} x={mHead[0] - 7} y={mHead[1] - 4} show={sweat(MOTHER)} dir={-1} />
        <Sweat t={t} x={kHead[0] + 6} y={kHead[1] - 3} show={sweat(KID)} dir={1} />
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
    { at: 0, label: 'ゆうがた。お墓の 木が しげる', sound: 'pop' },
    { at: START, label: 'かぞくが 左と 右から あるいてくる' },
    { at: 2.6, label: '草が ぼうぼう! びっくり', sound: 'pop' },
    { at: 3.3, label: 'しゃがんで 草を ぬく' },
    { at: STAND_UP, label: '草が なくなって すっきり' },
    { at: PRAY, label: '夕日の中、手を あわせる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '墓 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
