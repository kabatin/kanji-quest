/*
 * 橋(はし): 川に 大きな 木を たおして わたし、橋に する。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 木の よこに のびた 大きな えだ
 *   2画目(丨)  … 木の みき(たおす まえ)
 *   3・4画目   … 左右に たれた えだ
 *   5〜16画目  … むこうがわ(喬)。だいたい、川の むこうの 岸と、まっている おかあさんの あたり
 *                 (字と ぴったり 重ならなくてよい。ほね が ひかる ときは 絵の 上に 字の形が 出る)
 *
 * ながれ
 *   木の ある 岸に、女の子が とぼとぼ やってくる。川の むこうで おかあさんが 手を ふって よぶ
 *   → でも 川を わたれなくて こまる → 男の人が きて、木を ぐーっと おす
 *   → 木が 川の むこうへ ばたーん と たおれて 橋になる(葉と えだ は ちって いく)
 *   → 女の子は うれしくて、橋を とことこ わたって おかあさんの ところへ
 *   → ほね が ひかって、絵が うすくなり、字「橋」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Canopy, CLOTHES, Clouds, Dust, Hearts, Hills, LOOKS, mixLimb, PALETTE, Person, Sigh, Sun, Tuft, walk, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '橋'

/** くぎり の時間(秒) */
const KID_IN = 0.4
const MOM_CALL = 1.2
const MAN_IN = 2.1
const PUSH = 3.1
/** 木が かたむきはじめる */
const TILT = 3.4
const FALL = 4
const LAND = 4.75
const CROSS = 5
const MEET = 7.7
const INK = 8.2
const DONE = 10.9
const DURATION = 11.4

/** 岸の 上の 面(地面) */
const GROUND = 90
/** 木の ねもと(たおれるときの じく)。みきの まるい 下はし が 地面に のる */
const PIVOT: readonly [number, number] = [30, 85]
/** みき の 高さ(ねもと から てっぺん まで)。たおれると 橋の 長さ に なる */
const TRUNK = 52
/** 2画目の 線の 長さ の 中で、みき の てっぺん と ねもと の 場所(0〜1) */
const TRUNK_TOP = 0.224
const TRUNK_FOOT = 0.864
/** たおれた みき の 上の 面(子が あるく 高さ)。みき の 太さ 9.5 の 半分 を ひく */
const LOG_TOP = PIVOT[1] - 4.75
/** 川の 両がわ の 岸の ふち */
const LEFT_EDGE = 43
const RIGHT_EDGE = 77
/** たおれた みき の むこうはし */
const LOG_END = PIVOT[0] + TRUNK

/** 子の 足もと の 高さ。岸の 上は 地面、たおれた みき の 上は みき の てっぺん の 面 */
function footY(x: number): number {
  const up = easeInOut(Math.min(1, Math.max(0, (x - 21) / 6)))
  const down = easeInOut(Math.min(1, Math.max(0, (x - (LOG_END - 6)) / 6)))
  return GROUND - (GROUND - LOG_TOP) * (up - down)
}

/** 川と 岸。みき が たおれたら、橋の かげ が 水に うつる */
function River({ t }: SceneProps) {
  const shift = (t * 5) % 16
  const shadow = span(t, LAND - 0.1, LAND + 0.3)
  return (
    <>
      <path d={`M${LEFT_EDGE - 2} ${GROUND + 1} H${RIGHT_EDGE + 2} V101 H${LEFT_EDGE - 2} Z`} fill={PALETTE.water} />
      <path d={`M${LEFT_EDGE - 2} ${GROUND + 1} H${RIGHT_EDGE + 2} V${GROUND + 4.5} H${LEFT_EDGE - 2} Z`} fill={PALETTE.waterDark} opacity="0.5" />
      <g stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round">
        {[0, 1, 2].map((i) => {
          const x = LEFT_EDGE + 3 + ((i * 9 + shift) % 18)
          return <path key={i} d={`M${x} ${95 + (i % 2) * 2.6} h${4 + i}`} />
        })}
      </g>
      <path d={`M${LEFT_EDGE + 4} 94.2 H${RIGHT_EDGE - 3} V96 H${LEFT_EDGE + 4} Z`} fill="#000000" opacity={0.12 * shadow} />
      {/* ひだりの 岸 */}
      <path d={`M-2 ${GROUND} H${LEFT_EDGE} Q${LEFT_EDGE + 2.5} ${GROUND} ${LEFT_EDGE + 3} ${GROUND + 4} Q${LEFT_EDGE + 4} ${GROUND + 8} ${LEFT_EDGE + 4.4} 101 H-2 Z`} fill={PALETTE.soil} />
      <path d={`M-2 ${GROUND} H${LEFT_EDGE} Q${LEFT_EDGE + 2.5} ${GROUND} ${LEFT_EDGE + 3} ${GROUND + 3} L-2 ${GROUND + 3} Z`} fill={PALETTE.grass} />
      {/* みぎの 岸 */}
      <path d={`M111 ${GROUND} H${RIGHT_EDGE} Q${RIGHT_EDGE - 2.5} ${GROUND} ${RIGHT_EDGE - 3} ${GROUND + 4} Q${RIGHT_EDGE - 4} ${GROUND + 8} ${RIGHT_EDGE - 4.4} 101 H111 Z`} fill={PALETTE.soil} />
      <path d={`M111 ${GROUND} H${RIGHT_EDGE} Q${RIGHT_EDGE - 2.5} ${GROUND} ${RIGHT_EDGE - 3} ${GROUND + 3} L111 ${GROUND + 3} Z`} fill={PALETTE.grass} />
      <Tuft x={4} y={GROUND} />
      <Tuft x={39} y={GROUND} />
      <Tuft x={82} y={GROUND} color={PALETTE.leafDark} />
      <Tuft x={104} y={GROUND} />
    </>
  )
}

/** ちっていく 葉(たおれる とき、えだ から はなれて おちる) */
const LEAVES = [
  { x: 14, y: 30, drift: -6, delay: 0 },
  { x: 24, y: 16, drift: 5, delay: 0.1 },
  { x: 38, y: 26, drift: 7, delay: 0.05 },
  { x: 46, y: 36, drift: -4, delay: 0.2 },
  { x: 8, y: 44, drift: 4, delay: 0.15 },
] as const

function Leaves({ t }: SceneProps) {
  return (
    <>
      {LEAVES.map((leaf) => {
        const p = span(t, FALL + 0.15 + leaf.delay, FALL + 1.4 + leaf.delay)
        if (p <= 0 || p >= 1) return null
        const x = leaf.x + leaf.drift * p + Math.sin(p * 9 + leaf.x) * 3
        const y = leaf.y + p * (GROUND - 2 - leaf.y)
        return <path key={leaf.x} d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" opacity={1 - p * p} transform={`translate(${x} ${y}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
      })}
    </>
  )
}

/** 木。まっすぐ たって いて、おされて たおれ、みき だけ の 橋になる */
function Tree({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const sway = wave(t, 3.4) * 1.3 * (1 - span(t, TILT - 0.2, TILT))
  // ぐーっと おされて すこし かたむき、そこから 一気に たおれる
  const angle = 7 * easeInOut(span(t, TILT, FALL)) + 83 * easeIn(span(t, FALL, LAND))
  // たおれた しゅんかん、ほんの すこし はずむ
  const bounce = Math.sin(span(t, LAND, LAND + 0.35) * Math.PI) * -0.8
  // えだ と 葉は、たおれる ときに ちって、みき だけ に なる
  const shed = 1 - span(t, FALL, FALL + 0.5)
  return (
    <>
      <ellipse cx="30" cy="91" rx={(14 + angle * 0.04) * grow} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer rotate={angle} origin={PIVOT} y={bounce}>
        <Layer scaleX={0.6 + 0.4 * grow} scaleY={grow} origin={[30, GROUND]}>
          <Bone char={CHAR} n={2} color={PALETTE.bark} width={9.5} from={TRUNK_TOP} to={TRUNK_FOOT} />
          <path d="M28.6 54 q1.4 4.6 0 9.6 M32.6 68 q-1.2 4.4 0.2 9" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
        </Layer>
        <Layer opacity={shed}>
          <Layer scale={span(t, 0.3, 0.75, backOut)} origin={[30, 38]}>
            {[1, 3, 4].map((n) => (
              <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6.2 : 5.4} />
            ))}
          </Layer>
          <Canopy x={30} y={22} r={27} grow={span(t, 0.5, 1)} sway={sway} />
        </Layer>
      </Layer>
    </>
  )
}

/** むこうの 岸で よぶ おかあさん。さいごは りょうて を ひろげて むかえる */
function Mother({ t }: SceneProps) {
  const pop = span(t, 0.7, 1.2, backOut)
  if (pop <= 0) return null
  const x = 98
  const welcome = span(t, MEET - 0.5, MEET + 0.2, easeOut)
  const calling = during(t, MOM_CALL, PUSH, 0.2)
  // よぶ ときは 手を 上げて ふる。むかえる ときは うで を まえ へ ひらく
  const wave1: LimbAngles = { swing: 8 + 142 * span(t, MOM_CALL, MOM_CALL + 0.4, easeOut), bend: 14 + wave(t, 0.5) * 14 * calling }
  const arm = mixLimb(wave1, { swing: 70, bend: 14 }, welcome)
  const face: Expression = t < MEET - 0.4 ? (t < MOM_CALL ? 'normal' : 'smile') : 'joy'
  return (
    <Layer scale={pop} origin={[x, GROUND]}>
      <Person x={x} y={GROUND} facing="left" build="adult" height={37} look={{ ...LOOKS.woman, top: CLOTHES.yellow.top }} face={face} pose={{ rightArm: arm, leftArm: mixLimb({ swing: 6, bend: 10 }, { swing: 70, bend: 14 }, welcome), head: t < LAND ? -3 : 0 }} />
    </Layer>
  )
}

/** 「おーい」の こえ。おかあさんの くち から ひだりへ ひろがる 3本の すじ */
function Voice({ t }: SceneProps) {
  const show = during(t, MOM_CALL + 0.2, PUSH - 0.2, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (t - MOM_CALL + offset) % 1
        const x = 90 - p * 8
        return <path key={offset} d={`M${x} ${60 - p * 1.4} Q${x - 2} 62.6 ${x} ${65.2 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

const MAN_X = 19
/** 男の人の 足もと。木の てまえ(すこし 下)に 立つ */
const MAN_Y = 92.5
const MAN_HEIGHT = 38

/** 木を おす 男の人。りょうてを みき に あてて ぐーっと おし、たおれたら ほっと する */
function Man({ t }: SceneProps) {
  if (t < MAN_IN) return null
  const w = walk(t, { from: -16, to: MAN_X, start: MAN_IN, end: MAN_IN + 1.0, build: 'adult', height: MAN_HEIGHT, step: MAN_HEIGHT * 0.4 })
  const push = span(t, PUSH, PUSH + 0.35, easeOut)
  const release = span(t, FALL + 0.1, FALL + 0.55, easeInOut)
  const hang: LimbAngles = { swing: 4, bend: 8 }
  const stand = w.pose.rightArm ?? hang
  const standLeft = w.pose.leftArm ?? hang
  // 手の 先を みき の 左がわ(木の はだ)に あてる
  const right = mixLimb(mixLimb(stand, { to: [25.6, 63.5] }, push), hang, release)
  const left = mixLimb(mixLimb(standLeft, { to: [25.6, 67] }, push), hang, release)
  const face: Expression = t < PUSH ? 'normal' : t < FALL + 0.3 ? 'strain' : t < LAND ? 'surprised' : 'smile'
  const lean = 7 * push * (1 - release)
  return <Person {...w} y={MAN_Y} look={{ ...LOOKS.man, top: CLOTHES.green.top }} face={face} lean={lean} pose={{ ...w.pose, rightArm: right, leftArm: left }} />
}

/** 主役の 女の子。しょんぼり → わくわく → とことこ 橋を わたって おかあさんの ところへ */
function Kid({ t }: SceneProps) {
  const height = 30
  const kidIn = walk(t, { from: -14, to: 9, start: KID_IN, end: KID_IN + 1.1, build: 'child', height, armSwing: 14 })
  const cross = walk(t, { from: 9, to: 88, start: CROSS, end: MEET, build: 'child', height, step: height * 0.36, armSwing: 26 })
  const plan = t < CROSS ? kidIn : cross
  const face: Expression = t < MAN_IN + 1 ? 'worried' : t < FALL ? 'surprised' : t >= MEET ? 'joy' : 'smile'
  // 橋が できた しゅんかん と、むこうに ついた とき、ぴょんぴょん はねる
  const hop = Math.abs(wave(t - LAND, 0.5)) * 2.6 * during(t, LAND, CROSS, 0.1) + Math.abs(wave(t - MEET, 0.5)) * 2.6 * during(t, MEET, INK - 0.1, 0.1)
  const y = t < CROSS ? GROUND : footY(cross.x)
  return <Person {...plan} y={y} look={LOOKS.girl} face={face} lift={hop} pose={{ ...plan.pose, head: t < MAN_IN + 1 ? 5 : 0 }} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={98} y={12} r={5.4} />
        <Hills />
        <Clouds t={t} at={[[62, 8, 0.8]]} speed={1} />
        <River t={t} />
        <Mother t={t} />
        <Voice t={t} />
        <Tree t={t} />
        <Layer opacity={span(t, KID_IN - 0.1, KID_IN + 0.15)}>
          <Kid t={t} />
        </Layer>
        <Man t={t} />
        <Leaves t={t} />
        <Dust x={LOG_END + 2} y={GROUND} p={span(t, LAND, LAND + 0.7)} reach={10} />
        <Dust x={PIVOT[0] - 4} y={GROUND} p={span(t, LAND + 0.05, LAND + 0.7)} reach={8} />
        <Hearts t={t} x={93} y={50} show={during(t, MEET + 0.1, INK - 0.1, 0.2)} />
        <Sigh x={13} y={65} dir={1} p={span(t, KID_IN + 1.2, MAN_IN + 0.4, easeOut)} show={during(t, KID_IN + 1.2, MAN_IN + 0.4, 0.2)} />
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
    { at: 0, label: '木の ある 岸に 女の子', sound: 'pop' },
    { at: MOM_CALL, label: 'むこうで おかあさんが よぶ' },
    { at: MAN_IN, label: '男の人が きて 木を おす' },
    { at: FALL, label: '木が 川に たおれる', sound: 'pop' },
    { at: CROSS, label: '橋を わたる' },
    { at: MEET, label: 'おかあさんの ところへ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '橋 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
