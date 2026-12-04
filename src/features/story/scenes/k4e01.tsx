/*
 * 丁(ちょう): 大工さん みたいに、とんかちで くぎを とんとん うつ。
 *
 * ほね(画と絵の対応)  ※ 分けない字。ぜんぶで 1つの 絵(くぎ)
 *   1画目(一) … くぎの あたま(ひらたい 頭)
 *   2画目(丨) … くぎの 軸(はり)。さいごの はね は、とがった さき
 *
 * ながれ
 *   作業台に、ぐらぐらの くぎが 1本 たっている
 *   → 男の子が とんかちを もって やってきて、こまった顔 (ころびそう、あぶない)
 *   → とんかちを ふりあげ、とん・とん・とん と うつと、くぎが まっすぐ 台に しずむ
 *   → 「できた!」と よろこぶ
 *   → カメラが くぎに ぐーっと よる。台が すきとおって、くぎ の 全体(あたま と はり)が 見える
 *   → ほね が ひかって、絵が うすくなり、字「丁」が のこる
 *
 * くぎは 本当の 大きさ(男の子の 手のひら くらい)で 描き、さいごに カメラが よって 字の 大きさに 合わせる。
 * 人が 見るのは 実物の くぎ なので、字に 合わせて 人や 物を ゆがめない。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, PALETTE, Person, personRig, Sweat, walk, type Point } from '../sceneFigures'

const CHAR = '丁'

/** くぎり の時間(秒) */
const WALK_FROM = 0.8
const WALK_TO = 2.2
const RAISE = 2.7
/** 1回目・2回目・3回目 に うつ しゅんかん */
const HITS = [3.2, 3.9, 4.6] as const
const JOY = HITS[2] + 0.1
const ZOOM_FROM = 5.5
const ZOOM_TO = 6.9
const INK = 7.1
const DONE = 9.9
const DURATION = 10.7

const GROUND = 96
const KID_X = 40
const KID_HEIGHT = 62

/** 作業台: 上の面 と ざいもくの ぶあつさ */
const BENCH_TOP = 70
const BENCH_FRONT = 71.2
const BENCH_BOTTOM = 85
const BENCH_LEFT = 50
const BENCH_RIGHT = 100

/** くぎ(本当の 大きさ)。x は まんなか */
const NAIL_X = 62
const NAIL_LEN = 12.5
const NAIL_HEAD_W = 6.2
const NAIL_HEAD_H = 1.1
const NAIL_SHAFT_W = 1.15
/** 台に しずみきった とき の あたまの うえ */
const NAIL_FLUSH = 70.2
/** 1回 うつごとに しずむ 深さ(ぜんぶで 10) */
const SINK = [4, 3.5, 2.5] as const
const NAIL_START = NAIL_FLUSH - 10

/** カメラが よった さいごの 場所: くぎの あたまの まんなか が、1画目の まんなか へ */
const ZOOM = 5.54
const NAIL_CENTER: Point = [NAIL_X, NAIL_FLUSH + NAIL_HEAD_H / 2]
const ZOOM_GOAL: Point = [57.5, 20.8]

const STEEL = '#aab3bd'
const STEEL_DARK = '#7d8791'
const STEEL_LIGHT = '#dfe5ea'
const WOOD_LIGHT = '#b98255'
const GRIP = '#8c5b3c'

/** とんかちの 大きさ(くぎ と 同じ 本当の 大きさ) */
const HANDLE = 9.5
const HANDLE_BACK = 4
const HEAD_LEN = 7.5
const HEAD_THICK = 3.4

/** てのひら の 場所と、とんかち の むき(度。0 = 右、-90 = 上、90 = 下) */
type HammerPlace = { readonly hand: Point; readonly angle: number }
/** もちあるく: ま下に たらして さき が 下 */
const CARRY: HammerPlace = { hand: [44, 66], angle: 78 }
/** ふりあげ */
const RAISED: HammerPlace = { hand: [57, 50], angle: -58 }
/** くぎの あたまに ひらたい 面 が あたる(ちょうど 手が くぎの すこし 左 うえ) */
function strikePlace(nailTop: number): HammerPlace {
  return { hand: [NAIL_X - 9.5, nailTop - 1.6], angle: -10 }
}

function mixPlace(a: HammerPlace, b: HammerPlace, k: number): HammerPlace {
  return {
    hand: [mix(k, 0, 1, a.hand[0], b.hand[0]), mix(k, 0, 1, a.hand[1], b.hand[1])],
    angle: mix(k, 0, 1, a.angle, b.angle),
  }
}

/** くぎの あたまの たかさ(うつ たびに しずむ) */
function nailTop(t: number): number {
  return NAIL_START + HITS.reduce((sum, h, i) => sum + SINK[i] * span(t, h, h + 0.1, easeOut), 0)
}

/** くぎの かたむき(度)。ぐらぐら → 1回目で ほぼ まっすぐ → 2回目で ぴったり */
function nailTilt(t: number): number {
  const loose = 13 + wave(t, 0.9) * 2.2 * (1 - span(t, RAISE, RAISE + 0.3))
  const afterFirst = span(t, HITS[0], HITS[0] + 0.12, easeOut)
  const afterSecond = span(t, HITS[1], HITS[1] + 0.12, easeOut)
  return loose * (1 - afterFirst) * 1 + 4 * afterFirst * (1 - afterSecond)
}

/** ふりあげて うつ 動き。0 = もちあるく、1 = ふりあげ、あとは うつ しゅんかん に 面 が あたる */
function hammerAt(t: number): HammerPlace {
  const raise = span(t, RAISE, RAISE + 0.4, easeInOut)
  const lower = span(t, HITS[2] + 0.55, HITS[2] + 1.0, easeInOut)
  const ready = mixPlace(CARRY, RAISED, raise)
  // うつ: おろす(はやく)→ あたって はねかえる(すこし ゆっくり)
  const strike = HITS.reduce((sum, h) => sum + span(t, h - 0.14, h, easeIn) * (1 - span(t, h + 0.05, h + 0.4, easeOut)), 0)
  const top = nailTop(t)
  const swung = mixPlace(ready, strikePlace(top), Math.min(1, strike))
  return mixPlace(swung, CARRY, lower)
}

/** 手 から のびる とんかち。手の ひら が 柄 の まんなか あたり をにぎる */
function Hammer({ hand, angle }: HammerPlace) {
  return (
    <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${angle})`}>
      <rect x={-HANDLE_BACK} y={-0.65} width={HANDLE_BACK + HANDLE} height={1.3} rx={0.6} fill={GRIP} />
      <rect x={HANDLE - 1.2} y={-HEAD_LEN / 2} width={HEAD_THICK} height={HEAD_LEN} rx={0.7} fill={STEEL_DARK} />
      <rect x={HANDLE - 1.2} y={-HEAD_LEN / 2} width={HEAD_THICK * 0.45} height={HEAD_LEN} rx={0.5} fill={STEEL} />
    </g>
  )
}

/** 作業台。うえの 面 と、まえの 面。まえの 面 は くぎ の あとに 描く(くぎの はり が 台に しずむ) */
function BenchTop() {
  return <path d={`M${BENCH_LEFT} ${BENCH_FRONT} L${BENCH_LEFT + 3} ${BENCH_TOP} L${BENCH_RIGHT - 3} ${BENCH_TOP} L${BENCH_RIGHT} ${BENCH_FRONT} Z`} fill={WOOD_LIGHT} />
}

function BenchFront({ see }: { readonly see: number }) {
  return (
    <>
      <g opacity={see}>
        <rect x={BENCH_LEFT} y={BENCH_FRONT} width={BENCH_RIGHT - BENCH_LEFT} height={BENCH_BOTTOM - BENCH_FRONT} rx={1} fill={PALETTE.wood} />
        <path d="M56 74.5 q6 -1 12 0 M80 77.5 q5 -0.8 10 0" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.5" strokeLinecap="round" />
      </g>
      <g opacity={see}>
        <rect x={BENCH_LEFT + 3} y={BENCH_BOTTOM - 0.4} width={4.5} height={GROUND - BENCH_BOTTOM + 0.4} fill={PALETTE.barkDark} />
        <rect x={BENCH_RIGHT - 7.5} y={BENCH_BOTTOM - 0.4} width={4.5} height={GROUND - BENCH_BOTTOM + 0.4} fill={PALETTE.barkDark} />
      </g>
    </>
  )
}

/** くぎ。あたまの うえ から はり。かたむきの じく は 台に さした ところ */
function Nail({ top, tilt }: { readonly top: number; readonly tilt: number }) {
  const half = NAIL_HEAD_W / 2
  const shaft = NAIL_SHAFT_W / 2
  const end = top + NAIL_LEN
  return (
    <Layer rotate={tilt} origin={[NAIL_X, BENCH_FRONT]}>
      <path d={`M${NAIL_X - shaft} ${top + NAIL_HEAD_H} L${NAIL_X + shaft} ${top + NAIL_HEAD_H} L${NAIL_X + shaft} ${end - 1.5} L${NAIL_X} ${end} L${NAIL_X - shaft} ${end - 1.5} Z`} fill={STEEL} />
      <rect x={NAIL_X - shaft} y={top + NAIL_HEAD_H} width={shaft * 0.7} height={NAIL_LEN - NAIL_HEAD_H - 1.5} fill={STEEL_LIGHT} opacity="0.7" />
      <rect x={NAIL_X - half} y={top} width={NAIL_HEAD_W} height={NAIL_HEAD_H} rx={0.35} fill={STEEL} />
      <rect x={NAIL_X - half} y={top} width={NAIL_HEAD_W} height={NAIL_HEAD_H * 0.4} rx={0.35} fill={STEEL_LIGHT} />
    </Layer>
  )
}

/** うった しゅんかん の ぴかっ と ちる ひばな */
function Sparks({ t }: SceneProps) {
  const top = nailTop(t)
  return (
    <>
      {HITS.map((h) => {
        const p = span(t, h, h + 0.22, easeOut)
        if (p <= 0 || p >= 1) return null
        return (
          <g key={h} opacity={1 - p} stroke="#ffd24a" strokeWidth="0.45" strokeLinecap="round">
            {[-150, -115, -65, -30].map((deg) => {
              const rad = (deg * Math.PI) / 180
              const r1 = 2 + p * 2
              const r2 = 3.2 + p * 3.4
              return <line key={deg} x1={NAIL_X + Math.cos(rad) * r1} y1={top - 0.4 + Math.sin(rad) * r1} x2={NAIL_X + Math.cos(rad) * r2} y2={top - 0.4 + Math.sin(rad) * r2} />
            })}
          </g>
        )
      })}
    </>
  )
}

/** 男の子の 場所と かっこう */
function boyAt(t: number) {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'teen', height: KID_HEIGHT, armSwing: 14 })
  const place = hammerAt(t)
  const arrived = t >= WALK_TO
  // 手に とんかち を もつ。あるく あいだは うでを すこし まげて ぶらさげる
  const hammerArm = arrived ? { to: place.hand } : { swing: 8, bend: 38 }
  const working = t >= RAISE - 0.1 && t < JOY
  const cheer = span(t, JOY, JOY + 0.3)
  const pose = {
    ...walking.pose,
    leftArm: hammerArm,
    ...(arrived ? { rightArm: { swing: 18 + (working ? 10 : 0), bend: 30 }, torso: working ? 10 : 2, head: working ? 14 : 8 - cheer * 8 } : {}),
  }
  const face = t < RAISE ? 'worried' : t < JOY ? 'strain' : 'joy'
  const hop = Math.sin(span(t, JOY, JOY + 0.5) * Math.PI) * 3
  return { props: { ...walking, y: GROUND, pose, lift: hop, gazeY: arrived && t < JOY ? 1 : 0 }, face, angle: place.angle } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 2)
  const boy = boyAt(t)
  const rig = personRig(boy.props)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const top = nailTop(t)
  // カメラ: 実物の くぎ から、字の 大きさ まで よる(大きさ は ゆっくり ふえ、場所も いっしょ に 合わさる)
  const zoom = span(t, ZOOM_FROM, ZOOM_TO, easeInOut)
  const scale = Math.pow(ZOOM, zoom)
  const slide = zoom
  // 台が すきとおって、くぎの ぜんぶ が 見える
  const see = 1 - 0.85 * span(t, ZOOM_FROM + 0.3, ZOOM_FROM + 1.1)
  const actors = 1 - span(t, ZOOM_FROM - 0.6, ZOOM_FROM - 0.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={1 - 0.7 * zoom}>
          <Backdrop t={t} />
        </Layer>
        <Layer x={slide * (ZOOM_GOAL[0] - NAIL_CENTER[0])} y={slide * (ZOOM_GOAL[1] - NAIL_CENTER[1])} scale={scale} origin={NAIL_CENTER}>
          <Layer opacity={span(t, 0, 0.45, backOut)} origin={[75, 96]} scale={0.7 + 0.3 * span(t, 0, 0.45, backOut)}>
            <Layer opacity={see}><BenchTop /></Layer>
            <Nail top={top} tilt={nailTilt(t)} />
            <BenchFront see={see} />
            <Sparks t={t} />
            {HITS.map((h) => (
              <Dust key={h} x={NAIL_X} y={BENCH_TOP} p={span(t, h, h + 0.5)} reach={4} />
            ))}
          </Layer>
          <Layer opacity={actors * span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
            <Person {...boy.props} face={boy.face} build="teen" height={KID_HEIGHT} look={LOOKS.student} />
            <Hammer hand={hand} angle={boy.angle} />
            <Sweat t={t} x={head[0] - 6} y={head[1] - 4} show={during(t, WALK_FROM + 0.5, RAISE + 0.3, 0.2)} />
          </Layer>
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ぐらぐらの くぎが たっている', sound: 'pop' },
    { at: WALK_FROM, label: 'とんかちを もって やってくる' },
    { at: RAISE, label: 'とんかちを ふりあげる' },
    { at: HITS[0], label: 'とん! とん! とん!', sound: 'pop' },
    { at: JOY, label: 'できた!', sound: 'ok' },
    { at: ZOOM_FROM, label: 'くぎに ぐーっと よる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '丁 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
