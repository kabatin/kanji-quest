/*
 * 打(うつ): かなづちで くぎを とんとん うって、ぐらぐらの 板を しっかり とめる。
 *
 * ほね(画と絵の対応)
 *   扌(て)
 *   1画目(一)  … たかく のばした うで と、にぎった かなづち(さいごに 手を まえへ のばして「できた!」)
 *   2画目(亅)  … 大工さんの どう と あし
 *   3画目(ノ)  … かなづちを もった うでの かたの すじ(かたから まえへ のぼる ライン)
 *   丁(ちょう) = くぎ
 *   4画目(一)  … くぎの あたま(と、のっている 板)
 *   5画目(亅)  … くぎの 足 と、板を ささえる はしら
 *
 * ながれ
 *   はしらの 上に 板が のって、くぎが 1ぽん たっている。小鳥が 板の はしに とまる
 *   → 大工さんが あるいてきて、板が ぐらぐら するのを みて 「あれ?」と こまる
 *   → かなづちを ふりあげて、とん、とん、とん、とん。くぎが しずむたびに、ぐらぐらが 小さくなる
 *   → しっかり とまって、にっこり。ほね が ひかって、絵が うすくなり、字「打」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '打'

/** くぎりの 時間(秒) */
const WALK_START = 0.8
const ARRIVE = 2.4
/** かなづちを うつ 時刻(1ぽんずつ) */
const HITS: readonly number[] = [3.3, 4.1, 4.9, 5.7]
const PROUD = 6.6
const INK = 7.4
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const HIP_X = 36
const HEIGHT = 80

/** くぎ・板・はしら の 場所 */
const NAIL_X = 78
const PLANK_TOP = 34
const PLANK_BOTTOM = 44
const NAIL_HEAD_W = 24
const NAIL_HEAD_H = 3.4
/** くぎが 板から でている 長さ(うつ まえ / うった あと) */
const EX_BEFORE: readonly number[] = [10, 7, 4, 2]
const EX_AFTER: readonly number[] = [7, 4, 2, 0]

/** かなづち: 柄の ながさ と あたまの おおきさ */
const HANDLE = 20
const HEAD_HALF = 3.5
const HAMMER_WOOD = '#b9854d'
const HAMMER_IRON = '#7b8794'
const HAMMER_SHINE = '#aab4bf'
const PLANK = '#d9a76a'
const PLANK_DARK = '#b9854d'
const NAIL_IRON = '#8d949c'

/** かなづちを うつ とき の てもと(うった しゅんかん は、あたまの 下が くぎの あたまに ぴったり) */
type Key = { readonly at: number; readonly x: number; readonly y: number; readonly th: number; readonly ease?: (p: number) => number }

function handKeys(): readonly Key[] {
  const swings = HITS.flatMap((h, i): Key[] => {
    const headTop = PLANK_TOP - 3 - EX_BEFORE[i]
    const y = headTop - HEAD_HALF
    return [
      { at: h - 0.5, x: 55, y: y - 4, th: -30, ease: easeInOut },
      { at: h, x: NAIL_X - HANDLE, y, th: 0, ease: easeIn },
      { at: h + 0.12, x: NAIL_X - HANDLE - 1, y: y - 2, th: -20, ease: easeOut },
    ]
  })
  return [{ at: ARRIVE, x: 41, y: 64, th: 70 }, ...swings, { at: PROUD, x: 47.9, y: 32.6, th: -80, ease: easeInOut }]
}
const KEYS = handKeys()

function sampleKeys(t: number): { readonly x: number; readonly y: number; readonly th: number } {
  if (t <= KEYS[0].at) return KEYS[0]
  for (let i = 0; i < KEYS.length - 1; i += 1) {
    const a = KEYS[i]
    const b = KEYS[i + 1]
    if (t < b.at) {
      const p = span(t, a.at, b.at, b.ease ?? easeInOut)
      return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, th: a.th + (b.th - a.th) * p }
    }
  }
  return KEYS[KEYS.length - 1]
}

/** くぎが 板から でている 長さ。うつたびに しずむ */
function nailExposed(t: number): number {
  const sunk = HITS.reduce((sum, h, i) => sum + (EX_BEFORE[i] - EX_AFTER[i]) * span(t, h, h + 0.1, easeOut), 0)
  return EX_BEFORE[0] - sunk
}

/** 板の ぐらぐら。うつたびに 小さくなって、さいごに とまる */
function wobbleAmount(t: number): number {
  const fixed = HITS.reduce((sum, h) => sum + span(t, h, h + 0.2), 0) / HITS.length
  return span(t, 0.9, 1.2) * (1 - fixed)
}

function Stand({ t }: SceneProps) {
  const post = span(t, 0, 0.5, backOut)
  const plank = span(t, 0.35, 0.9, backOut)
  const nail = span(t, 0.8, 1.1, backOut)
  const ex = nailExposed(t) * nail
  const wobble = wave(t, 0.28) * 6 * wobbleAmount(t)
  return (
    <>
      <ellipse cx={NAIL_X} cy="97.4" rx={16 * post} ry="2.6" fill="#000000" opacity="0.1" />
      {/* はしら(5画目の 足): したが ひろがった 台 */}
      <Layer scaleY={post} origin={[NAIL_X, 96]}>
        <path d="M72.5 44 H83.5 V90 Q83.5 93 87 93.5 L90 96 H66 L69 93.5 Q72.5 93 72.5 90 Z" fill={PLANK_DARK} />
        <path d="M80 46 V90 M75.5 52 q1 8 0 14" fill="none" stroke="#9a6b3a" strokeWidth="1" strokeLinecap="round" />
      </Layer>
      <Layer rotate={wobble} origin={[NAIL_X, 38]} y={-(1 - plank) * 30} opacity={Math.min(1, plank * 3)}>
        {/* 板(4画目) */}
        <rect x="56" y={PLANK_TOP} width="44" height={PLANK_BOTTOM - PLANK_TOP} rx="2" fill={PLANK} />
        <rect x="56" y="40.5" width="44" height="3.5" rx="1.5" fill={PLANK_DARK} />
        <path d="M60 37 h12 M84 37.5 h10" fill="none" stroke={PLANK_DARK} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
        {/* くぎ: 足(はしらの 中へ) と あたま */}
        <rect x={NAIL_X - 1.8} y={PLANK_TOP - ex} width="3.6" height={ex + 0.2} fill={NAIL_IRON} />
        <rect x={NAIL_X - NAIL_HEAD_W / 2} y={PLANK_TOP - ex - NAIL_HEAD_H} width={NAIL_HEAD_W} height={NAIL_HEAD_H} rx="1.4" fill={NAIL_IRON} />
        <rect x={NAIL_X - NAIL_HEAD_W / 2 + 1.5} y={PLANK_TOP - ex - NAIL_HEAD_H + 0.5} width={NAIL_HEAD_W - 3} height="0.9" rx="0.45" fill="#c3c9cf" />
      </Layer>
    </>
  )
}

/** うった しゅんかん の ちいさな ひばな */
function Spark({ t }: SceneProps) {
  return (
    <>
      {HITS.map((h, i) => {
        const p = span(t, h, h + 0.28)
        if (p <= 0 || p >= 1) return null
        const y = PLANK_TOP - EX_BEFORE[i] - 3
        return (
          <g key={h} opacity={1 - p} stroke="#ffd24a" strokeWidth="1.2" strokeLinecap="round">
            {[-50, -10, 30].map((deg) => {
              const a = ((deg - 90) * Math.PI) / 180
              return <line key={deg} x1={NAIL_X + Math.cos(a) * (3 + p * 2)} y1={y + Math.sin(a) * (3 + p * 2)} x2={NAIL_X + Math.cos(a) * (5 + p * 6)} y2={y + Math.sin(a) * (5 + p * 6)} />
            })}
          </g>
        )
      })}
    </>
  )
}

/** かなづち。手(こぶし)の 場所に、角度 th で 柄を のばす */
function Hammer({ x, y, th }: { readonly x: number; readonly y: number; readonly th: number }) {
  return (
    <Layer x={x} y={y} rotate={th}>
      <rect x="-4" y="-1.1" width={HANDLE + 2} height="2.2" rx="1.1" fill={HAMMER_WOOD} />
      <rect x={HANDLE - 2.5} y={-HEAD_HALF} width="5.6" height={HEAD_HALF * 2} rx="1.2" fill={HAMMER_IRON} />
      <rect x={HANDLE - 1.6} y={-HEAD_HALF + 0.7} width="1.4" height={HEAD_HALF * 2 - 1.4} rx="0.7" fill={HAMMER_SHINE} />
      <circle cx="0" cy="0" r="2.3" fill={PALETTE.skin} />
    </Layer>
  )
}

/** 小鳥: 板の はしに とまって いて、さいしょの とん! で びっくりして とんでいく */
function Songbird({ t }: SceneProps) {
  const start = span(t, 1.0, 1.4)
  const fly = span(t, HITS[0] - 0.05, HITS[0] + 0.9, easeIn)
  if (start <= 0 || fly >= 1) return null
  const x = 94 + fly * 34
  const y = PLANK_TOP - 3 - fly * 34 - (fly <= 0 ? 0 : Math.sin(fly * Math.PI) * 4)
  return <Bird x={x} y={y - (1 - start) * 8} t={t} flying={fly > 0} facing={fly > 0 ? 'right' : 'left'} />
}

function personAt(t: number): Placement & { readonly face: 'worried' | 'strain' | 'joy' } {
  const walking = walk(t, { from: -16, to: HIP_X, start: WALK_START, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 14 })
  const arrived = t >= ARRIVE
  const hand = sampleKeys(t)
  const hang = { swing: 8, bend: 22 }
  const settle = span(t, ARRIVE, ARRIVE + 0.4)
  const pose: PersonPose = arrived
    ? { leftArm: mixLimb(hang, { to: [hand.x, hand.y] }, settle), rightArm: { swing: -6, bend: 26 }, torso: 3, head: 0 }
    : { ...walking.pose, head: 4 }
  const hitting = t >= HITS[0] - 0.5 && t < HITS[HITS.length - 1] + 0.3
  const face = t >= HITS[HITS.length - 1] + 0.3 ? 'joy' : hitting ? 'strain' : 'worried'
  return { ...walking, y: GROUND, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const person = personAt(t)
  const rig = personRig(person)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const th = t < ARRIVE ? 70 : sampleKeys(t).th
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stand t={t} />
        <Songbird t={t} />
        <Person {...person} look={LOOKS.man} />
        <Hammer x={hand[0]} y={hand[1]} th={th} />
        <Spark t={t} />
        <Question x={head[0] + 8} y={head[1] - 10} show={during(t, ARRIVE - 0.1, ARRIVE + 0.9, 0.2)} t={t} />
        <Sweat t={t} x={head[0] - 9} y={head[1] - 6} show={during(t, HITS[1], HITS[3] + 0.3, 0.25)} />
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
    { at: 0, label: 'はしらの 上に 板と くぎ', sound: 'pop' },
    { at: WALK_START, label: '大工さんが あるいてくる' },
    { at: ARRIVE, label: '板が ぐらぐら。あれ?' },
    { at: HITS[0], label: 'かなづちで とん!', sound: 'pop' },
    { at: HITS[2], label: 'とんとん。くぎが しずむ', sound: 'pop' },
    { at: HITS[3] + 0.4, label: 'しっかり とまった!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '打 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
