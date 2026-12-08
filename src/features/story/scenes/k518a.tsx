/*
 * 冊(さつ): むかしの 人が、たけの ふだ を ひもで あんで、本に する。
 *
 * ほね(画と絵の対応)
 *   1画目    … 左はし の たけの ふだ
 *   2画目    … いちばん 右の ふだ(右のたて線)と、ふだ の 上はし が ならんだ 上の よこ線
 *   3・4画目 … まん中 の 2まい の ふだ
 *   5画目    … ふだ を よこに つらぬく ひも
 *   (ふだ は 大きく 見せた 絵。人は ふだ の 前を あるきながら ひもを とおす)
 *
 * ながれ
 *   たけの ふだ が ならぶ → ばらばら で ぐらぐら ゆれて、人が こまる
 *   → 「そうだ!」と ひもを とりだして、左はし から むすび、よこへ あるきながら とおして いく
 *   → ひもを とおした ふだ から ぴたっと とまる → ぜんぶ つながって 本に なり、大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「冊」が のこる
 *
 * 人は Person。あるきは walk。ひもを もつ 手(手前の ひだりて)は、手先を ひもの 先に とどかせる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sweat, walk, LOOKS, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '冊'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.8
const ARRIVE_TO = 1.9
const IDEA = 3.3
const KNOT_FROM = 3.6
const TIE_FROM = 4.1
const TIE_TO = 6.5
const JOY = 6.6
const INK = 7.8
const DONE = 11.2
const DURATION = 12

const BAMBOO = '#dcc56a'
const BAMBOO_DARK = '#b99d46'
const BAMBOO_LIGHT = '#efe09a'
const CORD = '#d2503f'
const CORD_DARK = '#a73a2d'

/** 人の あしもと(ふだ の 前を とおる ので 少し 手前) */
const FLOOR = 98
const HEIGHT = 58
/** 人の こし から ひもを もつ 手 までの よこの きょり */
const REACH_DX = 19
const START_X = 8
const END_X = 76
/** ふだ(中心 x・上・下)。字の 1・3・4・2画目 の 線 に 合わせる */
const SLIPS: readonly (readonly [number, number, number])[] = [
  [28.7, 18, 95],
  [46.6, 22, 91],
  [63.4, 20, 91],
  [82.7, 17, 88],
]
const SLIP_W = 10.4
/** ふだ を さす 台(うしろ に 少し はいる) */
const RACK_TOP = 88
const RACK_BOTTOM = 96
const RACK_X = 19
const RACK_W = 75

/** 5画目 の ひもの たかさ(x に おうじて すこし 右あがり) */
const cordY = (x: number): number => 53.7 - 0.034 * (x - 12.5)
const CORD_FROM_X = 25
const CORD_TAIL_X = 98

/** ひもが 今 どこ まで とどいたか(x) */
function cordTip(t: number): number {
  return CORD_FROM_X + (END_X + REACH_DX - CORD_FROM_X) * span(t, TIE_FROM, TIE_TO)
}

function Slip({ t, i }: { readonly t: number; readonly i: number }) {
  const [x, top, bottom] = SLIPS[i]
  const grow = span(t, 0.1 + 0.25 * i, 0.7 + 0.25 * i, backOut)
  // ぐらぐら: ひもが とおった ふだ から とまる。人が 来ると とくに ゆれる
  const tied = span(cordTip(t), x - 3, x + 3)
  const loose = (1 - tied) * span(t, 0.9, 1.6)
  const tilt = loose * (wave(t, 1.0 + 0.17 * i, i * 1.7) * 5.5 + wave(t, 0.43 + 0.05 * i, i) * 2)
  return (
    <Layer origin={[x, bottom]} scaleY={grow} rotate={tilt}>
      <rect x={x - SLIP_W / 2} y={top} width={SLIP_W} height={bottom - top} rx="2.2" fill={BAMBOO} />
      <rect x={x - SLIP_W / 2 + 1.3} y={top + 2} width="1.8" height={bottom - top - 4} rx="0.9" fill={BAMBOO_LIGHT} />
      <rect x={x - SLIP_W / 2} y={top + (bottom - top) * 0.62} width={SLIP_W} height="1.1" fill={BAMBOO_DARK} />
    </Layer>
  )
}

/** ふだ を さす 台。ふだ の 足もと を かくす */
function Rack({ t }: SceneProps) {
  const p = span(t, 0, 0.5, easeOut)
  return (
    <g opacity={p}>
      <rect x={RACK_X} y={RACK_TOP} width={RACK_W} height={RACK_BOTTOM - RACK_TOP} rx="2" fill={PALETTE.bark} />
      <rect x={RACK_X} y={RACK_TOP} width={RACK_W} height="1.8" rx="0.9" fill="#a5764b" />
    </g>
  )
}

/** とおした ひも。ふだ ごとに 小さな わ(まきつけ)が つく */
function Cord({ t }: SceneProps) {
  const show = span(t, KNOT_FROM, KNOT_FROM + 0.3)
  if (show <= 0) return null
  const tip = cordTip(t)
  const tail = span(t, TIE_TO, JOY + 0.4, easeOut) * (CORD_TAIL_X - (END_X + REACH_DX))
  const end = tip + tail
  const droop = span(t, TIE_TO, JOY + 0.6, easeOut) * 7
  return (
    <>
      <path d={`M${CORD_FROM_X} ${cordY(CORD_FROM_X)} L${tip} ${cordY(tip)}${tail > 0 ? ` Q${tip + tail * 0.7} ${cordY(end)} ${end} ${cordY(end) + droop}` : ''}`} fill="none" stroke={CORD} strokeWidth="1.7" strokeLinecap="round" />
      {SLIPS.map(([x]) => {
        const done = span(tip, x - 6, x - 2)
        if (done <= 0) return null
        const y = cordY(x)
        return <rect key={x} x={x - SLIP_W / 2 - 0.4} y={y - 1.4} width={SLIP_W + 0.8} height="2.8" rx="1.2" fill={CORD_DARK} opacity={done} />
      })}
      {/* さいしょの むすびめ */}
      <circle cx={CORD_FROM_X} cy={cordY(CORD_FROM_X)} r={2.2 * show} fill={CORD_DARK} />
    </>
  )
}

/** 人の ばしょ と かっこう */
function personAt(t: number): Placement & { readonly face: 'worried' | 'surprised' | 'smile' | 'joy'; readonly pose: PersonPose } {
  const arrive = walk(t, { from: -14, to: START_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'adult', height: HEIGHT, armSwing: 14 })
  const tie = walk(t, { from: START_X, to: END_X, start: TIE_FROM, end: TIE_TO, build: 'adult', height: HEIGHT, armSwing: 10 })
  const w = t < TIE_FROM ? arrive : tie
  const hang = { swing: 3, bend: 8 }
  const tip = cordTip(t)
  const hand = { to: [tip, cordY(tip)] as const }
  // ひもを もつ 手: むすぶ とき は まず 左はし へ、そのあと ひもの 先 へ
  const reaching = span(t, IDEA, KNOT_FROM + 0.3, easeInOut) * (1 - span(t, TIE_TO, JOY))
  const worry = t < IDEA ? { torso: 4 + wave(t, 1.3) * 1.5, head: 7 } : { head: -2 }
  const grip: PersonPose = { ...w.pose, ...worry, leftArm: mixLimb(hang, hand, reaching) }
  const pose = mixPose(grip, posture('banzai', 'right'), span(t, JOY, JOY + 0.4, easeOut))
  const hop = Math.abs(wave(t - JOY, 0.7)) * 3.5 * span(t, JOY + 0.3, JOY + 0.5) * (1 - span(t, INK - 0.3, INK))
  const face = t < IDEA ? 'worried' : t < KNOT_FROM + 0.4 ? 'surprised' : t < JOY ? 'smile' : 'joy'
  return { ...w, y: FLOOR, lift: hop, pose, face }
}

/** たけの 林の ほうから 小鳥 が とおる(にぎやかし) */
function Passing({ t }: SceneProps) {
  const p = span(t, 8.2, 10.5)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const person = personAt(t)
  const head = personRig(person).world.head
  const enter = span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Rack t={t} />
        {SLIPS.map((_, i) => (
          <Slip key={i} t={t} i={i} />
        ))}
        {/* 台の 前がわ(ふだ の 足もと を かくす) */}
        <g opacity={span(t, 0, 0.5)}>
          <rect x={RACK_X} y={RACK_TOP + 3.5} width={RACK_W} height={RACK_BOTTOM - RACK_TOP - 3.5} rx="1.6" fill="#8c5b3c" />
        </g>
        <Cord t={t} />
        <Layer opacity={enter}>
          <Person {...person} look={LOOKS.man} />
          <Sweat t={t} x={head[0] + 8} y={head[1] - 4} show={during(t, ARRIVE_TO, IDEA, 0.25)} />
          <Notice x={head[0] + 5} y={head[1] - 12} r={4.4} show={during(t, IDEA, IDEA + 0.6, 0.12)} />
          <Hearts t={t} x={head[0]} y={head[1] - 10} show={during(t, JOY + 0.3, INK - 0.2, 0.3)} />
        </Layer>
        <Passing t={t} />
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
    { at: 0, label: 'たけの ふだ が ならぶ', sound: 'pop' },
    { at: ARRIVE_FROM, label: '人が 来て、ぐらぐら の ふだ に こまる' },
    { at: IDEA, label: 'そうだ! ひもで あもう', sound: 'pop' },
    { at: TIE_FROM, label: 'ひもを とおして、ふだ を つないで いく' },
    { at: JOY, label: '本に なった! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '冊 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
