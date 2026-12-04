/*
 * 路(ろ): 足で てくてく あるいて 行く 道。ロの 音。
 *
 * ほね(画と絵の対応)
 *   足(あし)
 *   1〜3画目  … 道しるべの 立て札(ロの かたち。ふちの わく)
 *   4画目(丨) … 立て札の はしら
 *   5画目(一) … はしらの よこ木(ちいさな やじるし の いた)
 *   6画目(丨) … 道ばたの くい
 *   7画目(ノ) … くいに わたした よこ木(かんたんな さく)
 *   各(かく)
 *   8〜10画目 … おかの 上から くだってくる 山道(わかれ道)
 *   11〜13画目 … ゴールの ひろい レジャーシート(ロの かたち)
 *
 * ながれ
 *   立て札が 立ち、シートが ひろがる → えんそくの 子どもたちが 1列で てくてく あるいてくる
 *   → 先頭の 女の子は あしが つかれて 汗(あせ)、足あと が のこる
 *   → 立て札の むこうに シートを 見つけて「はっ」 → 着いて りょうてを あげて よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「路」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, Footprint, Hearts, LOOKS, mixLimb, Notice, PALETTE, Path, Person, personRig, Sweat, walk, walkPrints, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '路'

/** くぎり の時間(秒) */
const START = 0.8
/** 先頭が 立ち止まる(みんな とうちゃく) */
const ARRIVE = 4.7
/** 先頭が シートに 気づく */
const NOTICE = 3.7
const CHEER = 5.0
const INK = 7.4
const DONE = 10.3
const DURATION = 11

const GROUND = 96
/** 道の 中心の たかさ(足あと を 置く y) */
const ROAD_Y = 97.5

/** 立て札・シート・山道 の 色 */
const BOARD_FACE = '#f3dfb4'
const SHEET_CREAM = '#fff4dc'
const SHEET_RED = '#e0605a'

/** 行列(先頭から)。いちばん とおくまで 行く子から じゅんに 出る(おいこさない) */
const WALKERS = [
  { id: 'leader', from: -20, to: 71, build: 'child', height: 44, delay: 0, look: LOOKS.girl },
  { id: 'friend', from: -36, to: 53, build: 'child', height: 42, delay: 0.1, look: { ...LOOKS.boy, top: CLOTHES.green.top } },
  { id: 'little', from: -50, to: 38, build: 'child', height: 40, delay: 0.2, look: { ...LOOKS.little } },
  { id: 'teacher', from: -68, to: 22, build: 'adult', height: 58, delay: 0.3, look: { ...LOOKS.woman, top: CLOTHES.yellow.top } },
] as const

type Walker = (typeof WALKERS)[number]

function planOf(w: Walker) {
  return { from: w.from, to: w.to, start: START + w.delay, end: ARRIVE + w.delay, build: w.build, height: w.height, step: w.height * 0.4 } as const
}

/** 立て札 と はしら と よこ木、道ばたの さく。ぜんぶ 木で できている */
function Signpost({ t }: SceneProps) {
  const post = span(t, 0, 0.5, backOut)
  const board = span(t, 0.3, 0.8, backOut)
  return (
    <>
      <Layer scaleY={post} origin={[30, 78]}>
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={4} />
        <Bone char={CHAR} n={5} color={PALETTE.barkDark} width={3.2} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={3.2} />
        <Bone char={CHAR} n={7} color={PALETTE.barkDark} width={2.6} />
      </Layer>
      {/* 立て札の いた。ふち(1〜3画目)の 中に、くつ の あと の しるし */}
      <Layer scale={board} origin={[27, 38]}>
        <rect x="15.4" y="19.6" width="23.6" height="17.4" rx="2" fill={BOARD_FACE} />
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={2.6} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={2.6} />
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={2.6} />
        {/* ふたつ ならんだ 足あと(あるく 道の しるし) */}
        <Footprint x={22} y={31.5} size={7} facing="right" />
        <Footprint x={31.5} y={26} size={7} facing="right" />
      </Layer>
    </>
  )
}

/** おかの 山道。8〜10画目 の 線を そのまま 道に する */
function Trail({ t }: SceneProps) {
  const p = span(t, 0.4, 1.1)
  if (p <= 0) return null
  return (
    <g opacity={p}>
      {/* 道が のっている おか。そらに 道が うかばない ように */}
      <path d="M34 100 Q40 34 70 14 Q104 6 122 56 L122 100 Z" fill="#b9e3a6" />
      <path d="M44 100 Q52 44 76 26 Q100 16 122 62 L122 100 Z" fill="#a4d98f" />
      {[8, 9, 10].map((n) => (
        <Bone key={`e${n}`} char={CHAR} n={n} color={PALETTE.pathEdge} width={5.4} />
      ))}
      {[8, 9, 10].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.path} width={3.6} />
      ))}
    </g>
  )
}

/** ゴールの レジャーシート(11〜13画目)。ひろがって、おべんとう が のる */
function Sheet({ t }: SceneProps) {
  const open = span(t, 0.7, 1.4, backOut)
  if (open <= 0) return null
  const food = span(t, ARRIVE - 0.4, ARRIVE + 0.3, backOut)
  return (
    <Layer scale={open} origin={[66, 82]}>
      <path d="M49 70 L80 68 L82 90 L54 94 Z" fill={SHEET_CREAM} />
      {/* よこたて の しま(1だん の かげ) */}
      <path d="M58 69.4 L60 92.6 M69 68.8 L70 91.4" stroke="#f6e2bb" strokeWidth="3" fill="none" />
      <Bone char={CHAR} n={11} color={SHEET_RED} width={3} />
      <Bone char={CHAR} n={12} color={SHEET_RED} width={3} />
      <Bone char={CHAR} n={13} color={SHEET_RED} width={3} />
      {/* おべんとう と おにぎり(ぽん と のる) */}
      <Layer scale={food} origin={[66, 82]}>
        <rect x="58" y="78" width="9" height="6" rx="1.2" fill="#f6b64a" />
        <rect x="58" y="78" width="9" height="2" rx="1" fill="#fbd37c" />
        <path d="M70 84 L73.4 77.6 L76.8 84 Z" fill="#ffffff" stroke="#e3d6bb" strokeWidth="0.4" strokeLinejoin="round" />
        <rect x="71.6" y="80.8" width="3.6" height="3.2" fill="#2f3b34" />
      </Layer>
    </Layer>
  )
}

/** 1人ぶんの 人。先頭は 気持ちが かわる(つかれた → はっ → うれしい) */
function Walker({ t, w }: { readonly t: number; readonly w: Walker }) {
  const plan = planOf(w)
  const step = walk(t, plan)
  const leader = w.id === 'leader'
  const arrived = t >= plan.end
  let face: Expression = 'normal'
  let pose: PersonPose = step.pose
  let lift = 0
  if (leader) {
    face = t < NOTICE ? 'worried' : t < ARRIVE ? 'surprised' : 'joy'
    // つかれて うで は ぶらぶら(あるくふり を 小さく)。着いたら りょうてを あげて ぴょん
    const up = span(t, CHEER, CHEER + 0.5, easeInOut)
    const raise = { swing: 122 + wave(t, 0.5) * 8, bend: 24 }
    pose = { ...step.pose, rightArm: mixLimb(step.pose.rightArm ?? { swing: 4, bend: 8 }, raise, up), leftArm: mixLimb(step.pose.leftArm ?? { swing: 4, bend: 8 }, raise, up) }
    lift = Math.abs(wave(t - CHEER, 0.6)) * 2.4 * during(t, CHEER + 0.2, INK - 0.1, 0.2)
  } else if (arrived) {
    face = 'smile'
    // 着いたら みんな 手を ふって よろこぶ(先頭より すこし おくれて)
    const hello = span(t, CHEER + 0.3 + w.delay, CHEER + 0.8 + w.delay, easeOut)
    pose = { ...step.pose, leftArm: mixLimb(step.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 140, bend: 16 + wave(t, 0.5) * 14 }, hello) }
  } else {
    face = 'smile'
  }
  return <Person {...step} y={GROUND} look={w.look} face={face} pose={pose} lift={lift} pack={w.build === 'child' ? 'rucksack' : undefined} />
}

/** あるいた 道の しるし(あしあと)。先頭の 足あと が ついていく */
function Prints({ t }: SceneProps) {
  return (
    <>
      {walkPrints(planOf(WALKERS[0])).map((p) => (
        <Footprint key={p.at} x={p.x} y={ROAD_Y + (p.side === 'left' ? -0.4 : 0.6)} size={4.4} facing={p.facing} grow={span(t, p.at, p.at + 0.25)} />
      ))}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const leaderPlan = planOf(WALKERS[0])
  const leader = walk(t, leaderPlan)
  const head = personRig({ ...leader, y: GROUND, build: 'child', height: 44 }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // 歩く とちゅう は 同じ 向き の 前後で まもる
  const tired = during(t, START + 0.4, NOTICE, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Trail t={t} />
        <Layer opacity={span(t, 0.3, 0.7)}>
          <Path near={[-8, ROAD_Y, 3.4]} far={[118, ROAD_Y, 3.4]} />
        </Layer>
        <Signpost t={t} />
        <Sheet t={t} />
        <Prints t={t} />
        {/* 後ろの人から 前の人へ(先頭が いちばん てまえに 見える) */}
        {[...WALKERS].reverse().map((w) => (
          <Walker key={w.id} t={t} w={w} />
        ))}
        <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={tired} />
        <Notice x={head[0]} y={head[1]} r={5.6} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} />
        <Hearts t={t} x={head[0] + 5} y={head[1] - 7} show={during(t, CHEER + 0.2, INK - 0.2, 0.25)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '立て札が 立ち、シートが ひろがる', sound: 'pop' },
    { at: START, label: 'えんそくの みんなが てくてく あるく' },
    { at: NOTICE, label: 'つかれた 先頭の子が シートを 見つける', sound: 'pop' },
    { at: CHEER, label: 'ついた! りょうてを あげて よろこぶ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '路 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
