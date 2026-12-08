/*
 * 紀(き): ながい ひも に、まいとし ひとつ ずつ むすびめ。ひゃっこ で 1せいき。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … 上から たれさがる ながい 糸(ゆるい わ に なって ゆれる)
 *   3〜6画目   … その 糸の とちゅう と はしの ほそい 糸(かぜに ゆれる)
 *   7画目      … 年を かぞえる 木の ふだ の 上と みぎの ふち
 *   8画目      … ふだ の 下の ふち
 *   9画目      … ふだ から ぶらさがる ながい ひも(木の みき に むすんである)。むすびめ が ならぶ
 *
 * ながれ
 *   木が そだち、ふだ と ひもが かかる → 子が あるいてきて「どう やって 年を おぼえよう?」
 *   → 「そうだ!」と ひらめいて、ひもに むすびめ を ひとつ ずつ つくる(1ねん ごとに 木の 葉の 色が かわる)
 *   → どんどん ふえて、ふだ にも しるしが ならび、子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「紀」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixColor, mixLimb, PALETTE, Person, Notice, Question, Sweat, walk, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '紀'

/** くぎり の時間(秒) */
const WALK_START = 1.0
const WALK_END = 2.3
/** 「どう やって おぼえよう?」 */
const WONDER = 2.4
/** 「そうだ!」 */
const IDEA = 3.4
/** むすびめ を つくる じかん(1こめ〜4こめ。子の 手で むすぶ) */
const TIE = [3.9, 4.8, 5.7, 6.6] as const
/** そのあと どんどん ふえる(1こ ごとの ま) */
const RUSH_START = 7.3
const RUSH_GAP = 0.2
/** 子が 手を あげて よろこぶ */
const CHEER = 7.2
const INK = 8.6
const DONE = 11.3
const DURATION = 12

const GROUND = 96
/** 子の こし の x(ひもの すこし 左) */
const KID_X = 45
const KID_H = 44

/** 9画目の ひも の 上に ならぶ むすびめ(はじめの 4こ は 子が 手で むすぶ たて の ぶぶん) */
const KNOTS: readonly (readonly [number, number])[] = [
  [56.3, 57],
  [56.9, 64],
  [56.9, 71],
  [57.1, 78],
  [58.5, 86],
  [65, 90.8],
  [72, 91.3],
  [79, 91.3],
  [86, 90.7],
  [91.8, 87],
  [94, 80.6],
]
const HAND_KNOTS = KNOTS.slice(0, 4)

const ROPE = '#d9a86a'
const ROPE_DARK = '#a8743c'
const BOARD = '#e6c28a'
const BOARD_EDGE = '#9a6a3c'
const THREAD = '#f7ecd0'
const THREAD_SHADE = '#c9a66b'

/** i こめの むすびめ が できる 時刻 */
function knotTime(i: number): number {
  return i < TIE.length ? TIE[i] + 0.25 : RUSH_START + (i - TIE.length) * RUSH_GAP
}

/** いま までに できた むすびめ の かず(なめらかに ふえる。1年 = 1こ) */
function yearsDone(t: number): number {
  return KNOTS.reduce((sum, _, i) => sum + span(t, knotTime(i) - 0.15, knotTime(i) + 0.15), 0)
}

/** 木の 葉の 色: 春 → 夏 → 秋 → 冬 を くりかえす。1年 に 1周 */
const SEASONS = ['#8bd69a', '#3f9c59', '#e8a13a', '#cdbfa6'] as const
function seasonColor(years: number): string {
  const i = Math.floor(years) % 4
  return mixColor(SEASONS[i], SEASONS[(i + 1) % 4], years - Math.floor(years))
}

/** みぎ はし の 木。葉の 色で 年が すぎる のを みせる(冬は 葉が すくない) */
function YearTree({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const years = yearsDone(t)
  const winter = Math.max(0, Math.sin(Math.PI * Math.max(0, (years % 4) - 2.2) / 1.8)) * 0.2
  const sway = wave(t, 3.2) * 0.8
  return (
    <Layer scale={grow} origin={[97, GROUND]}>
      <ellipse cx="97" cy="97.4" rx="9" ry="2.2" fill="#000000" opacity="0.1" />
      <path d="M94.2 97 Q96 92 95.6 76 L99 76 Q98.6 92 100.4 97 Z" fill={PALETTE.bark} />
      <Layer rotate={sway} origin={[97, 76]}>
        <circle cx="97" cy="66" r={9.5 * (1 - winter)} fill={seasonColor(years)} />
        <circle cx="94.6" cy="63.6" r={5.8 * (1 - winter)} fill={mixColor(seasonColor(years), '#ffffff', 0.25)} />
      </Layer>
    </Layer>
  )
}

/** ひだり: 上から たれさがる ながい 糸。かぜで すこし ゆれる(ゆれは 字になる ころ には とまる) */
function Threads({ t }: SceneProps) {
  const drop = span(t, 0.1, 1.0, easeOut)
  const sway = wave(t, 2.6) * 1.1 * (1 - span(t, INK - 0.6, INK))
  const strands: readonly { readonly n: number; readonly width: number }[] = [
    { n: 1, width: 2.4 },
    { n: 2, width: 2.4 },
    { n: 3, width: 2 },
    { n: 4, width: 2.2 },
    { n: 5, width: 2 },
    { n: 6, width: 2 },
  ]
  return (
    <Layer rotate={sway} origin={[36, 0]} opacity={drop}>
      {/* 上の はし から おりてくる ところ */}
      <path d="M31.2 -2 L30.7 14 M45.8 -2 L44 23.2" fill="none" stroke={THREAD_SHADE} strokeWidth="2.8" strokeLinecap="round" />
      <path d="M31.2 -2 L30.7 14 M45.8 -2 L44 23.2" fill="none" stroke={THREAD} strokeWidth="1.6" strokeLinecap="round" />
      {strands.map((s) => (
        <Bone key={`d${s.n}`} char={CHAR} n={s.n} color={THREAD_SHADE} width={s.width + 1} />
      ))}
      {strands.map((s) => (
        <Bone key={`l${s.n}`} char={CHAR} n={s.n} color={THREAD} width={s.width - 0.8} />
      ))}
    </Layer>
  )
}

/** 年を かぞえる 木の ふだ。ふだ の 上と みぎ と 下の ふち が 7・8画目 */
function Board({ t, count }: SceneProps & { readonly count: number }) {
  const grow = span(t, 0.2, 0.9, backOut)
  return (
    <Layer scale={grow} origin={[70, 48]}>
      {/* ふだ を ささえる はしら(みぎの ふち の うしろ) */}
      <rect x="83.6" y="22" width="4.2" height={GROUND + 1 - 22} rx="1.4" fill={PALETTE.barkDark} />
      <rect x="54.2" y="26.4" width="31.4" height="22.2" rx="2.2" fill={BOARD} />
      <Bone char={CHAR} n={7} color={BOARD_EDGE} width={3} />
      <Bone char={CHAR} n={8} color={BOARD_EDGE} width={2.6} />
      {/* むすびめ ひとつ ごとに、きざみ を ひとつ */}
      {Array.from({ length: KNOTS.length }, (_, i) => {
        const pop = Math.min(1, span(t, knotTime(i), knotTime(i) + 0.2))
        if (pop <= 0 || i >= count) return null
        const x = 58.6 + i * 2.3
        return <path key={i} d={`M${x} ${31.4} L${x} ${31.4 + 11 * pop}`} stroke={BOARD_EDGE} strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
      })}
    </Layer>
  )
}

/** むすびめ ひとつ。ぽん と できる */
function Knot({ t, i }: { readonly t: number; readonly i: number }) {
  const [x, y] = KNOTS[i]
  const born = knotTime(i)
  const pop = Math.max(0, span(t, born - 0.1, born + 0.3, backOut))
  if (pop <= 0) return null
  const ray = during(t, born - 0.05, born + 0.45, 0.12)
  return (
    <g transform={`translate(${x} ${y})`}>
      <g opacity={ray} stroke="#ffd24a" strokeWidth="0.9" strokeLinecap="round">
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const a = (k / 6) * Math.PI * 2 + 0.3
          return <path key={k} d={`M${Math.cos(a) * 3.6} ${Math.sin(a) * 3.6} L${Math.cos(a) * 5.4} ${Math.sin(a) * 5.4}`} />
        })}
      </g>
      <g transform={`scale(${pop})`}>
        <circle r="2.5" fill={ROPE_DARK} />
        <circle cx="-0.5" cy="-0.6" r="1.5" fill={ROPE} />
        <path d="M0.8 1.6 q1.6 2.4 0.4 3.8 M-0.8 1.6 q-1.4 2.2 -0.2 3.6" fill="none" stroke={ROPE_DARK} strokeWidth="0.9" strokeLinecap="round" />
      </g>
    </g>
  )
}

/** ふだ から ぶらさがる ながい ひも(9画目)。みぎの 木の みき に むすんである */
function RopeLine({ t }: SceneProps) {
  const hang = span(t, 0.6, 1.4, easeOut)
  return (
    <>
      <Bone char={CHAR} n={9} color={ROPE_DARK} width={3.2} to={hang} />
      <Bone char={CHAR} n={9} color={ROPE} width={2} to={hang} />
      {hang >= 1 && KNOTS.map((_, i) => <Knot key={i} t={t} i={i} />)}
    </>
  )
}

/** 子が むすびめ を つくる とき の 手さき の ばしょ。つぎの むすびめ へ うつる */
function handTarget(t: number): { readonly at: readonly [number, number]; readonly reach: number } {
  const first = HAND_KNOTS[0]
  let at: readonly [number, number] = first
  for (let k = 1; k < HAND_KNOTS.length; k += 1) {
    const move = span(t, TIE[k] - 0.7, TIE[k] - 0.25, easeInOut)
    at = [mix(move, 0, 1, at[0], HAND_KNOTS[k][0]), mix(move, 0, 1, at[1], HAND_KNOTS[k][1])]
  }
  const reach = span(t, TIE[0] - 0.7, TIE[0] - 0.25, easeInOut) * (1 - span(t, TIE[3] + 0.5, TIE[3] + 1.0, easeInOut))
  return { at, reach }
}

/** 主役の 子 */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_H, armSwing: 16 })
  const { at, reach } = handTarget(t)
  const cheer = span(t, CHEER, CHEER + 0.5, easeOut)
  // むすぶ とき、手が こまかく うごく
  const fidget = Math.sin(t * 22) * 0.45 * reach
  const tying: readonly [number, number] = [at[0], at[1] + fidget]
  const hang: LimbAngles = { swing: 4, bend: 8 }
  const up: LimbAngles = { swing: 165 + wave(t, 0.5) * 8, bend: 12 }
  const rightArm = mixLimb(mixLimb(w.pose.rightArm ?? hang, { to: [tying[0], tying[1] + 0.6] }, reach), up, cheer)
  const leftArm = mixLimb(mixLimb(w.pose.leftArm ?? hang, { to: tying }, reach), up, cheer)
  const walking = t < WALK_END
  const face: Expression = t < WONDER ? 'normal' : t < IDEA ? 'worried' : t < IDEA + 0.45 ? 'surprised' : t < CHEER ? 'smile' : 'joy'
  // かんがえている あいだは あたま を すこし かたむけ、むすぶ ときは 手もとを 見る
  const head = t < IDEA ? (walking ? 2 : 6) : 8 * reach * (1 - cheer)
  const hop = Math.abs(wave(t - CHEER, 0.55)) * 2.2 * during(t, CHEER, INK - 0.3, 0.2)
  const gazeY = reach * (1 - cheer) * 0.8
  return (
    <Person
      {...w}
      y={GROUND}
      look={LOOKS.girl}
      face={face}
      gazeY={gazeY}
      lift={hop}
      pose={{ ...w.pose, rightArm, leftArm, head }}
    />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const count = Math.round(yearsDone(t))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const headY = GROUND - KID_H - 6
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[22, 14]} tufts={[10, 44, 70, 104]} />
        <Threads t={t} />
        <YearTree t={t} />
        <Board t={t} count={count} />
        <RopeLine t={t} />
        <Kid t={t} />
        {/* かんがえる → ひらめく → よろこぶ */}
        <Question x={KID_X + 8} y={headY} show={during(t, WONDER, IDEA, 0.2)} t={t} />
        <Notice x={KID_X + 8} y={headY + 1} r={3.4} show={during(t, IDEA, IDEA + 0.6, 0.12)} dir={1} />
        <Sweat t={t} x={KID_X - 6} y={headY + 5} show={during(t, WALK_START + 0.2, WALK_END, 0.2)} />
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
    { at: 0, label: '木が そだち、ふだ と ひもが かかる', sound: 'pop' },
    { at: WALK_START, label: '子が あるいてくる' },
    { at: WONDER, label: 'どう やって 年を おぼえよう?' },
    { at: IDEA, label: 'そうだ! むすびめ', sound: 'pop' },
    { at: TIE[0], label: '1ねん ごとに ひとつ むすぶ', sound: 'pop' },
    { at: RUSH_START, label: 'むすびめ が どんどん ふえる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '紀 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
