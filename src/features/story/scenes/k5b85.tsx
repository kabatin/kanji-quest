/*
 * 宅(たく・いえ): ひっこした 家の 庭に、なえを 植えて、ここで 根を はって くらしていく。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … 家の えんとつ
 *   2画目(ノ)    … やね の 左の ふち(のき)
 *   3画目(一)    … やね の てっぺん(長い 屋根の線)
 *   4画目(ノ)    … なえの 2まいの 葉(右は 上へ、左は すこし たれる)
 *   5画目(一)    … 庭の 地面(土の うえの ふち)
 *   6画目(亅)    … なえの くき と、土の 中で のびる 根(まっすぐ 下へ、さいごに 横へ ひろがる)
 *
 * ながれ
 *   家が たつ(えんとつ から けむり) → ひっこして きた 子が、なえを もって、
 *   ちょっと ふあんそうに あるいてくる → 新しい 家を 見あげて「ここが ぼくの 家だ」
 *   → しゃがんで 庭に なえを 植える → 土を ぽん ぽん → 土の 中で 根が のびて ひろがり、
 *   葉も ひらく → 子は うれしくて ばんざい(ここで くらそう)
 *   → ほね が ひかって、絵が うすくなり、字「宅」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Crate, Hearts, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, shade, Tuft, walk, type Placement, type Point } from '../sceneFigures'

const CHAR = '宅'

/** くぎり の時間(秒) */
const HOUSE = 0.9
const WALK = 0.9
const ARRIVE = 2.9
/** 家を 見あげる */
const LOOK = 3.0
/** しゃがんで なえを おろす */
const DOWN = 4.0
/** 土を ぽん ぽん */
const PAT = 5.0
/** 立ちあがって、なえが そだつ */
const UP = 5.9
const GROW = 6.0
const INK = 7.7
const DONE = 10.6
const DURATION = 11.3

/** 子が たつ ところ(こし の x)と、庭の ふちの y */
const CHILD_X = 39
const CHILD_Y = 66.5
const CHILD_HEIGHT = 44

/** なえを 植える 場所(くき の ねもと)。6画目の くき が ここから 上へ のびる */
const PLANT: Point = [50, 63]

/** 庭の 地面の 線。5画目と おなじ 線を、はしの 外へも のばす */
const SURFACE = 'M-5 67.5 L18.75 68.5 c3.96 0.85 7.66 0.38 11.57 -0.39 c13.09 -2.6 27.93 -5.61 43.8 -7.51 c3.69 -0.44 7.45 -0.91 11.13 -0.1 L115 60.4'
/** 6画目の うち、土の 上に 出る くき の ぶん(のこりが 根) */
const STEM_SHARE = 0.14
const ROOT = '#f1dfb6'
const BRICK = '#c9694f'

/** なえ(ローカル座標: ねもと が 0,0、まっすぐ 上が マイナス)の 葉の つけね と さき */
const LEAF_BASE: Point = [-0.5, -17]
const LEAF_RIGHT: Point = [17.5, -28.7]
const LEAF_LEFT: Point = [-17.3, -12.2]

const lerpPoint = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
const r1 = (n: number) => Math.round(n * 100) / 100

/** 葉っぱ 1まい: つけね から さき まで の レンズ形 と、まんなかの すじ */
function Leaf({ tip, width = 3.4 }: { readonly tip: Point; readonly width?: number }) {
  const [px, py] = LEAF_BASE
  const dx = tip[0] - px
  const dy = tip[1] - py
  const len = Math.hypot(dx, dy) || 1
  const nx = (-dy / len) * width
  const ny = (dx / len) * width
  const mx = px + dx / 2
  const my = py + dy / 2
  return (
    <g>
      <path d={`M${px} ${py} Q${r1(mx + nx)} ${r1(my + ny)} ${r1(tip[0])} ${r1(tip[1])} Q${r1(mx - nx)} ${r1(my - ny)} ${px} ${py} Z`} fill={PALETTE.leaf} />
      <path d={`M${px} ${py} L${r1(px + dx * 0.78)} ${r1(py + dy * 0.78)}`} stroke={PALETTE.leafLight} strokeWidth="0.7" strokeLinecap="round" fill="none" />
    </g>
  )
}

/**
 * なえ。ねもと(土の 高さ)が (x, y)。size は 大きさ、open は 葉が ひらいた 度合い
 * (0 = 2まいとも 上へ とじている / 1 = 4画目の ように ひらく)。ball は 根の 土の かたまり。
 */
function Sapling({ x, y, size, open, ball }: { readonly x: number; readonly y: number; readonly size: number; readonly open: number; readonly ball: number }) {
  const closedRight: Point = [LEAF_BASE[0] + 3.2, LEAF_BASE[1] - 11]
  const closedLeft: Point = [LEAF_BASE[0] - 3.2, LEAF_BASE[1] - 10]
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) scale(${r1(size * 100) / 100})`}>
      {ball > 0 && (
        <g opacity={ball}>
          <path d="M-4.2 0.6 Q-4.6 6.4 0 7 Q4.6 6.4 4.2 0.6 Z" fill="#b98a57" />
          <path d="M-3.2 1.2 Q0 2.6 3.2 1.2" stroke="#8a6238" strokeWidth="0.7" fill="none" strokeLinecap="round" />
        </g>
      )}
      <path d={`M0 1 Q0.3 -8 ${LEAF_BASE[0]} ${LEAF_BASE[1]}`} fill="none" stroke={PALETTE.leafDark} strokeWidth="2.4" strokeLinecap="round" />
      <Leaf tip={lerpPoint(closedLeft, LEAF_LEFT, open)} />
      <Leaf tip={lerpPoint(closedRight, LEAF_RIGHT, open)} />
    </g>
  )
}

/** 家。やね は 3画目(てっぺん)と 2画目(左の のき)に そろえ、えんとつ が 1画目 */
function House({ t }: SceneProps) {
  const grow = span(t, 0.1, HOUSE, backOut)
  const smoke = span(t, HOUSE, 1.1)
  const roof = PALETTE.roof
  const roofDark = shade(roof, 0.25)
  return (
    <>
      <Layer scaleY={Math.max(0.01, grow)} scaleX={0.85 + 0.15 * Math.min(1, grow)} origin={[56, 58]}>
        {/* えんとつ(1画目) */}
        <Bone char={CHAR} n={1} color={BRICK} width={5.4} />
        <rect x="48.6" y="9.8" width="8.6" height="2.6" rx="1" fill={shade(BRICK, 0.25)} />
        {/* かべ */}
        <rect x="24" y="38" width="64" height="21" fill={PALETTE.wall} />
        <rect x="24" y="55" width="64" height="4" fill={shade(PALETTE.wall, 0.12)} />
        {/* まど と とびら */}
        <rect x="29" y="45" width="9" height="8" rx="1" fill={PALETTE.windowLight} stroke={PALETTE.wood} strokeWidth="1" />
        <path d="M33.5 45 V53 M29 49 H38" stroke={PALETTE.wood} strokeWidth="0.7" />
        <rect x="62" y="45" width="9" height="8" rx="1" fill={PALETTE.windowLight} stroke={PALETTE.wood} strokeWidth="1" />
        <path d="M66.5 45 V53 M62 49 H71" stroke={PALETTE.wood} strokeWidth="0.7" />
        <rect x="76" y="46" width="8" height="13" rx="1.2" fill={PALETTE.wood} />
        <circle cx="82" cy="53" r="0.8" fill={PALETTE.sun} />
        {/* やね: てっぺん の 線(3画目)と 左の のき(2画目)が ふち */}
        <path d="M23.5 27 L84 22.5 L96 42 L17.5 42 Z" fill={roof} />
        <path d="M17.5 42 H96 L94.6 39.6 H19 Z" fill={roofDark} opacity="0.55" />
        <Bone char={CHAR} n={3} color={roofDark} width={4.4} />
        <Bone char={CHAR} n={2} color={roofDark} width={4.4} />
      </Layer>
      {/* えんとつから けむり */}
      {smoke > 0 && <Smoke t={t} />}
    </>
  )
}

/** えんとつ の けむり。ふわっと のぼって うすくなる */
function Smoke({ t }: SceneProps) {
  return (
    <g fill="#ffffff">
      {[0, 0.5, 1].map((offset, i) => {
        const p = (((t * 0.35 + offset) % 1) + 1) % 1
        return <circle key={i} cx={r1(53.2 + Math.sin(p * 5 + i) * 2 + p * 6)} cy={r1(8 - p * 11)} r={r1(1.6 + p * 2.6)} opacity={r1(Math.sin(p * Math.PI) * 0.8)} />
      })}
    </g>
  )
}

/** 庭: 草、土の だんめん、地面の ふち(5画目) */
function Garden() {
  return (
    <>
      <rect x="-2" y="57" width="113" height="60" fill={PALETTE.grass} />
      <Tuft x={9} y={61} />
      <Tuft x={66} y={59.4} />
      <Tuft x={104} y={59} />
      <path d={`${SURFACE} L115 112 L-5 112 Z`} fill={PALETTE.soil} />
      {/* 土の ざらざら と 小石 */}
      <g fill={PALETTE.soilDark} opacity="0.55">
        <ellipse cx="14" cy="84" rx="2.6" ry="1.6" />
        <ellipse cx="29" cy="94" rx="2.2" ry="1.4" />
        <ellipse cx="100" cy="95" rx="2.8" ry="1.7" />
        <ellipse cx="9" cy="75" rx="1.6" ry="1" />
        <ellipse cx="102" cy="76" rx="2" ry="1.2" />
      </g>
      <path d={SURFACE} fill="none" stroke={PALETTE.leafLight} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

/** 土の 中の 根(6画目の 下の ぶん)。まっすぐ 下へ のびて、さいごに 横へ ひろがる */
function Roots({ progress }: { readonly progress: number }) {
  if (progress <= 0) return null
  const side = span(progress, 0.35, 0.8)
  return (
    <>
      <Bone char={CHAR} n={6} color={ROOT} width={2.8} from={STEM_SHARE - 0.02} to={STEM_SHARE + (1 - STEM_SHARE) * progress} />
      {/* ほそい ひげね。主根の とちゅう から 左へ */}
      <g fill="none" stroke={ROOT} strokeWidth="1.2" strokeLinecap="round" opacity={side}>
        <path d={`M50.6 72 Q${r1(50.6 - 7 * side)} ${r1(73 + 2 * side)} ${r1(50.6 - 12 * side)} ${r1(79 + 1 * side)}`} />
        <path d={`M50.6 80 Q${r1(50.6 - 5 * side)} ${r1(83 + 1 * side)} ${r1(50.6 - 9 * side)} ${r1(89 + 1 * side)}`} />
      </g>
    </>
  )
}

/** 主役の 子。ひっこして きた ばかり。なえを もって あるき、見あげ、しゃがんで 植える */
function childAt(t: number) {
  const walking = walk(t, { from: -13, to: CHILD_X, start: WALK, end: ARRIVE, build: 'child', height: CHILD_HEIGHT, step: 14 })
  const crouch = span(t, DOWN, DOWN + 0.6, easeInOut) * (1 - span(t, UP, UP + 0.6, easeInOut))
  const place: Placement = { ...walking, y: CHILD_Y }
  const stand = walking.pose
  const pose0 = mixPose(stand, posture('squat', 'right'), crouch)
  const rig0 = personRig({ ...place, pose: pose0 })
  const shoulder = rig0.world.arms.left.root
  // なえを もつ 手: かたの すこし まえ・下。もちはこぶ あいだ なえは ここに ある
  const carry: Point = [shoulder[0] + 7, shoulder[1] + 11]
  return { place, pose0, carry }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const { place, pose0, carry } = childAt(t)

  // なえ の 大きさ と 葉。うえつけた あと、すこし 大きく なって 葉が ひらく
  const growK = span(t, GROW, GROW + 1.3, easeOut)
  const size = mix(t, GROW, GROW + 1.3, 0.62, 1, easeOut)
  const open = growK
  const lower = span(t, DOWN + 0.2, DOWN + 0.75, easeInOut)
  const base = lerpPoint([carry[0], carry[1] + 3.2 * 0.62], PLANT, lower)
  const ball = 1 - span(t, DOWN + 0.8, PAT + 0.4)
  const rootGrow = span(t, PAT + 0.5, GROW + 1.5, easeInOut)

  // 手: もつ → ささえる → つちを ぽん ぽん → おろす
  const pat = wave(t - PAT, 0.5) * 1.4
  const holdTarget: Point = [base[0] - 0.2, base[1] - 2.4 * 0.62]
  const patTarget: Point = [45.5 + pat * 0.6, 61.4 + Math.max(0, pat) * 0.8]
  const sapling = t < DOWN + 0.8 ? { to: holdTarget } : { to: patTarget }
  const handsUp = span(t, UP, UP + 0.5)
  const hang = { swing: 4, bend: 10 }
  const handsOn = t < UP ? 1 : 0
  const leftArm = handsOn ? sapling : mixLimb(sapling, hang, handsUp)

  // 顔 と むき
  const joy = span(t, UP + 0.2, UP + 0.5)
  const face = t < LOOK ? 'worried' : t < LOOK + 0.55 ? 'surprised' : joy > 0 ? 'joy' : 'smile'
  const looking = during(t, LOOK, LOOK + 1.0, 0.25)
  const cheer = span(t, GROW + 1.0, GROW + 1.5) * (1 - span(t, GROW + 2.3, GROW + 2.7))
  const hop = Math.abs(wave(t - GROW - 1, 0.6)) * 2 * cheer
  const bonePose = {
    ...pose0,
    leftArm,
    head: (pose0.head ?? 0) - 16 * looking,
  }
  const childProps = { ...place, pose: bonePose, lift: hop }
  const head = personRig(childProps).world.head

  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const moundK = span(t, DOWN + 0.8, PAT + 0.4, easeOut)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <House t={t} />
        <Garden />
        <Layer opacity={span(t, HOUSE - 0.3, HOUSE + 0.1)}>
          <Crate x={96} y={57.6} width={9} />
        </Layer>
        <Roots progress={rootGrow} />
        <Sapling x={base[0]} y={base[1]} size={size} open={open} ball={ball} />
        {/* うえた あとの もりつち */}
        <ellipse cx={PLANT[0]} cy={PLANT[1] + 0.8} rx={r1(5.4 * moundK)} ry={r1(1.8 * moundK)} fill={PALETTE.soil} />
        <ellipse cx={PLANT[0] + 1} cy={PLANT[1] + 0.2} rx={r1(3 * moundK)} ry={r1(0.9 * moundK)} fill={PALETTE.soilDark} opacity="0.5" />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...childProps} look={LOOKS.boy} face={face} />
          <Notice x={head[0]} y={head[1]} r={7} show={during(t, LOOK, LOOK + 0.55, 0.12)} dir={1} />
          <Hearts t={t} x={head[0] + 2} y={head[1] - 8} show={during(t, GROW + 1.3, GROW + 2.9, 0.3)} />
        </Layer>
        <Bird x={118 - span(t, 0.4, 4.4) * 150} y={14 + Math.sin(span(t, 0.4, 4.4) * 6) * 3} t={t} flying facing="left" size={0.8} />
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
    { at: 0, label: '家が たつ', sound: 'pop' },
    { at: WALK, label: 'ひっこして きた 子が、なえを もって あるいてくる' },
    { at: LOOK, label: '新しい 家を 見あげる', sound: 'pop' },
    { at: DOWN, label: '庭に しゃがんで、なえを 植える' },
    { at: GROW, label: '根が のびて、葉が ひらく。ここで くらそう!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '宅 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
