/*
 * 婦(おとなの おんなの ひと): おちばだらけの にわを、おんなの ひとが ほうきで はく。
 *
 * ほね(画と絵の対応)  部位: 女(1〜3画目) + 帚(4〜11画目)
 *   1〜3画目(女) … ほうきを もった 女の人 の あたま・どう・あし(おとなの おんなの ひと)
 *   4〜6画目     … 右の 木の しげみ から おちてくる 葉(にわを よごす もと)
 *   7〜11画目(帚)… ほうき の え と、はき あつめた 葉の やま
 *   ※ 絵は 現実の 形を 守る。字の画は だいたい 同じ 場所・むき に かさなれば よい。
 *
 * ながれ
 *   木が そだつ → 葉が ひらひら おちて、にわに つもる
 *   → 女の人が ほうきを もって あるいてくる。「あらあら」と こまり顔
 *   → さっさっと はきはじめる。葉が 1まい ずつ ひとところに あつまる(あせ も ちょっと)
 *   → きれいに なって にっこり → ほね が ひかって、絵が うすくなり、字「婦」が のこる
 *
 * 人は Person。あるきは walk。ほうきの え は tools(stick)で もたせ、毛の ところは ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, Sweat, Tree, walk, type PersonPose } from '../sceneFigures'

const CHAR = '婦'

/** くぎり の時間(秒) */
const FALL = 0.9
const WALK = 1.9
const ARRIVE = 3.2
const SWEEP = 3.5
const SWEPT = 6.5
const INK = 7.3
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** 女の人(こし)の x。あたま・どう・あし が 1〜3画目に のる */
const STAND_X = 27
const HEIGHT = 58

const WOMAN = { ...LOOKS.girl, hairStyle: 'bun' } as const

/** 葉の いろ */
const LEAF_COLORS = ['#e8963a', '#d9693a', '#f0c24a', '#c9772f'] as const
/** 葉が おちる ばしょ(木の しげみの 下 → にわ)と、はきあつめた やま の ばしょ */
const LEAVES = [
  { land: 40, drop: 0.0 },
  { land: 46, drop: 0.25 },
  { land: 43, drop: 0.5 },
  { land: 50, drop: 0.75 },
  { land: 38, drop: 1.0 },
  { land: 48, drop: 1.25 },
  { land: 52, drop: 1.5 },
  { land: 44, drop: 1.7 },
] as const
const PILE_X = 62

function leafAt(t: number, i: number) {
  const leaf = LEAVES[i]
  const fall = span(t, FALL + leaf.drop, FALL + leaf.drop + 1.1)
  const sweptAt = SWEEP + 0.4 + i * 0.4
  const swept = span(t, sweptAt, sweptAt + 0.4, easeInOut)
  const sx = 82 + (i % 3) * 4
  const fx = sx + (leaf.land - sx) * fall + Math.sin(fall * 8 + i) * 4 * (1 - fall)
  const fy = 40 + 55 * fall
  const px = PILE_X - 5 + (i % 4) * 3.4
  return { fall, swept, x: fx + (px - fx) * swept, y: fy - swept * (1 + (i % 2)) - swept * 0.8, spin: Math.sin(fall * 8 + i) * 50 + i * 40 + swept * 20 }
}

function Leaf({ t, i }: { readonly t: number; readonly i: number }) {
  const l = leafAt(t, i)
  if (l.fall <= 0) return null
  return (
    <path
      d="M0 -2.6 Q2.4 0 0 2.6 Q-2.4 0 0 -2.6 Z"
      fill={LEAF_COLORS[i % LEAF_COLORS.length]}
      stroke="#8a4a1c"
      strokeWidth="0.35"
      transform={`translate(${l.x} ${l.y}) rotate(${l.spin})`}
    />
  )
}

/** はきあつめた 葉の やま。葉が あつまる ほど おおきく */
function LeafPile({ t }: SceneProps) {
  const amount = LEAVES.reduce((sum, _l, i) => sum + leafAt(t, i).swept, 0) / LEAVES.length
  const k = Math.max(0, amount)
  if (k <= 0) return null
  return (
    <g>
      <ellipse cx={PILE_X} cy={GROUND + 1.6} rx={10 * k} ry={1.6 * k} fill="#000000" opacity="0.1" />
      <path d={`M${PILE_X - 10 * k} ${GROUND + 1} Q${PILE_X - 6 * k} ${GROUND - 8 * k} ${PILE_X} ${GROUND - 8 * k} Q${PILE_X + 6 * k} ${GROUND - 8 * k} ${PILE_X + 10 * k} ${GROUND + 1} Z`} fill="#c9772f" />
      <path d={`M${PILE_X - 6 * k} ${GROUND - 2 * k} Q${PILE_X - 3 * k} ${GROUND - 7 * k} ${PILE_X + 1 * k} ${GROUND - 6.4 * k} Q${PILE_X + 5 * k} ${GROUND - 5 * k} ${PILE_X + 6 * k} ${GROUND - 2 * k} Z`} fill="#e8963a" />
    </g>
  )
}

/** ほうき: え は tools で 手に もたせる。ここは 毛(あつまった ところ)だけ */
function Bristles({ tip, lean }: { readonly tip: readonly [number, number]; readonly lean: number }) {
  // え の さき から ひろがる 毛。え の かたむき(lean)に あわせて ななめ
  return (
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${lean})`}>
      <path d="M-1.4 -1 L1.4 -1 L4.2 7.4 Q0 8.6 -4.2 7.4 Z" fill="#d9b14e" />
      <path d="M-1 1 L-2.2 7.6 M1 1 L2.2 7.6 M0 1 L0 8" stroke="#a9832a" strokeWidth="0.45" strokeLinecap="round" />
      <rect x="-2" y="-0.6" width="4" height="1.5" rx="0.6" fill="#8a5a2c" />
    </g>
  )
}

function Woman({ t }: SceneProps) {
  const w = walk(t, { from: STAND_X - 44, to: STAND_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 12 })
  const sweepAmt = span(t, ARRIVE, SWEEP + 0.2, easeInOut)
  const stroke = wave(t - SWEEP, 1.0)
  // はいている間は 毛が 前後に うごく。おわると 立てて とまる
  const working = t >= SWEEP && t < SWEPT
  const settle = span(t, SWEPT, SWEPT + 0.6, easeOut)
  const reach = working ? 16 + 6 * stroke : 14 + 2 * (1 - settle)
  const dx = mix(t, WALK, ARRIVE, 11, 12) * (1 - sweepAmt) + reach * sweepAmt
  const x = w.x
  // 毛が にわの じめん に つく ように、え の さき は 地面より 少し 上
  const tip: [number, number] = [x + dx, GROUND - 7]
  const handA: [number, number] = [tip[0] - 6, tip[1] - 22]
  const handB: [number, number] = [tip[0] - 8.5, tip[1] - 30]
  const bend = working ? Math.sin(Math.max(0, stroke) * 1.2) * 4 : 0
  const pose: PersonPose = {
    ...w.pose,
    leftArm: { to: handA },
    rightArm: mixLimb(w.pose.rightArm ?? { swing: 4, bend: 8 }, { to: handB }, Math.max(sweepAmt, 0.6)),
    torso: 6 * sweepAmt + bend,
    head: 6 * sweepAmt - settle * 8,
  }
  const face = t < ARRIVE ? 'worried' : t < SWEPT ? 'normal' : 'smile'
  const lean = Math.atan2(tip[0] - handA[0], handA[1] - tip[1]) * (180 / Math.PI)
  return (
    <>
      <Person
        {...w}
        y={GROUND}
        look={WOMAN}
        face={face}
        pose={pose}
        tools={{ left: { kind: 'stick', tip } }}
        gazeY={t < ARRIVE ? 0.2 : 0.8}
      />
      <Bristles tip={tip} lean={-lean} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const sweatShow = during(t, SWEEP + 1.2, SWEPT, 0.3)
  const bounce = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const birdIn = span(t, SWEPT + 0.2, SWEPT + 1.2, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree x={98} y={GROUND} height={58} grow={span(t, 0, 0.8, backOut)} sway={wave(t, 3.4) * 1.2} />
        <LeafPile t={t} />
        {LEAVES.map((_l, i) => (
          <Leaf key={i} t={t} i={i} />
        ))}
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Woman t={t} />
          <Sweat t={t} x={STAND_X + 6} y={GROUND - 54} show={sweatShow} />
        </Layer>
        {birdIn > 0 && <Bird x={105 - birdIn * 40} y={10 + birdIn * 84 - Math.sin(birdIn * Math.PI) * 8} t={t} flying={birdIn < 1} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Layer scale={1 + bounce} origin={[54.5, 54.5]}>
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
    { at: 0, label: '木が そだち、葉が おちる', sound: 'pop' },
    { at: WALK, label: '女の人が ほうきを もって くる' },
    { at: SWEEP, label: 'さっさっと にわを はく', sound: 'pop' },
    { at: SWEPT, label: 'きれいに なって にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '婦 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
