/*
 * 暑(あつい): ぎらぎらの おひさまの したで、はたけを たがやす 人。あせが ぽたぽた。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日) … 空の お日さま(まるい 日。ぎらぎら あつく なる)
 *   5〜7画目     … 人の あたま の まわり と、まえに のばした うで(くわを にぎる)
 *   8画目(ノ)   … くわ の え(ななめの ぼう)
 *   9〜12画目(日) … 足もとの 水の はいった おけ(はこの かたち。だいたい この あたり)
 *
 * ながれ
 *   お日さまが のぼる → くわを かついだ 人が あるいてくる(にこにこ)
 *   → くわを ふりあげて はたけを たがやす(お日さまは だんだん あかく あつく)
 *   → あせが ぽたぽた。かおが こまった かおに → うでで ひたいを ぬぐって「ふう」
 *   → ほね が ひかって、絵が うすくなり、字「暑」が のこる
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bucket, Dust, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Sigh, Sun, Sweat, walk, type Expression, type Point } from '../sceneFigures'

const CHAR = '暑'

/** くぎり の時間(秒) */
const WALK = 0.5
const ARRIVE = 2.0
/** くわを ふりはじめる */
const WORK = 2.3
/** あつく なりはじめる */
const HOT = 3.0
const SWEAT = 3.4
/** さいごの 1回を うちおわる。ひたいを ぬぐう */
const WIPE = 5.7
const SIGH = 6.5
const INK = 7.6
const DONE = 10.3
const DURATION = 11

const GROUND = 96
/** はたらく 人(こし)の x */
const WORKER_X = 64
const HEIGHT = 58
/** くわを 1回 ふる 時間 */
const CYCLE = 1.5

const SUN_AT: Point = [56, 21]
const SUN_HOT = '#ff9a2e'

/** くわ: 手の 場所(持ち手の 上の ほう)と、ひらの 場所 */
type Hoe = { readonly hand: Point; readonly blade: Point }

const HOE_UP: Hoe = { hand: [51, 47], blade: [61, 31] }
const HOE_DOWN: Hoe = { hand: [51, 62], blade: [27, 92] }

const mixPoint = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
const mixHoe = (a: Hoe, b: Hoe, k: number): Hoe => ({ hand: mixPoint(a.hand, b.hand, k), blade: mixPoint(a.blade, b.blade, k) })

/** あるく とき: くわを かたに かつぐ(ひらは うしろの 上) */
function carriedHoe(x: number): Hoe {
  return { hand: [x + 1, 55], blade: [x + 20, 38] }
}

/** くわを ふる 1回の うごき。0 = ふりあげ、1 = うちおろし */
function swing(phase: number): number {
  if (phase < 0.5) return 1 - easeInOut(phase / 0.5)
  if (phase < 0.65) return easeIn((phase - 0.5) / 0.15)
  return 1
}

/** 時間ごとの くわの かっこう */
function hoeAt(t: number, x: number): Hoe {
  if (t < WORK) return mixHoe(carriedHoe(x), HOE_UP, span(t, ARRIVE, WORK, easeInOut))
  if (t < WIPE) return mixHoe(HOE_UP, HOE_DOWN, swing((((t - WORK) / CYCLE + 0.5) % 1 + 1) % 1))
  return HOE_DOWN
}

/** うちおろした しゅんかん(くわが 土に 当たる 時刻) */
const STRIKES = [0, 1, 2].map((k) => WORK + 0.225 + CYCLE * k)

/** 土に 当たった とき、土けむり が ぽん と 上がる */
function Strikes({ t }: SceneProps) {
  return (
    <>
      {STRIKES.map((at) => {
        const p = span(t, at, at + 0.45)
        return p > 0 && p < 1 ? <Dust key={at} x={HOE_DOWN.blade[0] - 1} y={GROUND - 1} p={p} /> : null
      })}
    </>
  )
}

/** たがやした あと の 土(くわを うつ たびに ふえる) */
function Furrows({ t }: SceneProps) {
  const done = STRIKES.reduce((n, at) => n + span(t, at, at + 0.3), 0)
  const w = 8 + done * 6
  return (
    <>
      <ellipse cx="28" cy="96.4" rx={w} ry="3.4" fill={PALETTE.soil} />
      <ellipse cx="28" cy="95.6" rx={w * 0.8} ry="2" fill={PALETTE.soilDark} opacity="0.55" />
    </>
  )
}

/** くわの ひら: え の さき に ついた、まえに まがった いた */
function HoeBlade({ hoe }: { readonly hoe: Hoe }) {
  const dx = hoe.blade[0] - hoe.hand[0]
  const dy = hoe.blade[1] - hoe.hand[1]
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return (
    <g transform={`translate(${hoe.blade[0]} ${hoe.blade[1]}) rotate(${angle})`}>
      <path d="M-1 -1.4 L4.2 -5.4 L6.2 -3.6 L1.2 1.4 Z" fill={PALETTE.rockDark} />
      <path d="M4.2 -5.4 L6.2 -3.6 L5 -2.8 L3.4 -4.6 Z" fill="#c9cdd4" />
    </g>
  )
}

/** あせを ふく 手(かお の まえで ゆれる) */
function browPoint(head: Point, t: number): Point {
  return [head[0] - 3 + wave(t, 0.5) * 2.2, head[1] - 1.5]
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const walking = walk(t, { from: 122, to: WORKER_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 14 })
  const hoe = hoeAt(t, walking.x)
  const hot = span(t, HOT, WIPE, easeInOut)
  const wipe = span(t, WIPE, WIPE + 0.4, easeOut) * (1 - span(t, SIGH + 0.4, SIGH + 0.9))

  const base = { ...walking, y: GROUND, build: 'adult', height: HEIGHT, look: { ...LOOKS.man, hat: 'straw' } } as const
  const head = personRig({ ...base, pose: walking.pose }).world.head
  // ひたいを ぬぐう: くわを にぎった まま、あいている ほうの うで で
  const wiping = mixLimb({ to: mixPoint(hoe.hand, hoe.blade, 0.12) }, { to: browPoint(head, t) }, wipe)
  const gripping = t >= WORK
  const pose = {
    ...walking.pose,
    ...(t >= ARRIVE ? { torso: -4 + (gripping ? 0 : 0) } : {}),
    rightArm: { to: hoe.hand },
    leftArm: t < ARRIVE ? walking.pose.leftArm : wiping,
  }
  const face: Expression = t < HOT ? 'smile' : t < WIPE ? 'worried' : t < SIGH + 0.6 ? 'sad' : 'smile'
  const sunR = mix(t, HOT, WIPE, 8, 10.2)
  const sunColor = mixColor(PALETTE.sun, SUN_HOT, hot)
  const mouth: Point = [head[0] - 3, head[1] + 3.5]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[[4, 36, 0.75]]} tufts={[6, 40, 84, 104]} />
        <Sun t={t} x={SUN_AT[0]} y={SUN_AT[1]} r={sunR} color={sunColor} />
        {/* あつさ で、空が ほんのり あかく */}
        <rect x="0" y="0" width="109" height="109" fill="#ff8a3c" opacity={hot * 0.14} />
        <Furrows t={t} />
        <Bucket x={92} y={93} width={11} water />
        <Strikes t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.1)}>
          <Person
            {...base}
            pose={pose}
            face={face}
            gaze={0}
            tools={{ right: { kind: 'stick', tip: hoe.blade, length: 44 } }}
            lean={t >= ARRIVE ? 4 : 0}
          />
          <HoeBlade hoe={hoe} />
          <Sweat t={t} x={head[0] + 3} y={head[1] - 2} show={during(t, SWEAT, SIGH + 1.2, 0.3)} dir={1} />
          <Sigh x={mouth[0]} y={mouth[1]} p={span(t, SIGH, SIGH + 0.8, easeOut)} show={during(t, SIGH, SIGH + 0.8, 0.15)} />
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
    { at: 0, label: 'お日さまが のぼる', sound: 'pop' },
    { at: WALK, label: 'くわを かついだ 人が あるいてくる' },
    { at: WORK, label: 'はたけを たがやす', sound: 'pop' },
    { at: HOT, label: 'あつい! あせが ぽたぽた' },
    { at: WIPE, label: 'ひたいを ぬぐって「ふう」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '暑 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
