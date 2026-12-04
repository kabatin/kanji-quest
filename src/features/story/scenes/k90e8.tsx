/*
 * 部(ぶ): ちずに せんを ひいて、まちを みっつに わける。
 *
 * ほね(画と絵の対応)
 *   11画目(丨)  … ちずを たてに わける 1本目の せん(まちの まんなかを とおる)
 *   5画目(一)   … ちずを よこに わける 2本目の せん(左がわの まちを 上と下に わける)
 *   1〜8画目    … 左がわの 2つの まち(咅)。せん で 上と下に わかれた 家の かたまり
 *   9〜10画目   … 右がわの 1つの まち(⻏)。ひとまとまりの 家の かたまり
 *   (ちずは 少し 上から 見た 大きな 紙。せん は 字の画と だいたい 同じ むき)
 *
 * ながれ
 *   ひくい つくえに ひろげた まちの ちず。家が ごちゃごちゃ で、こどもは こまった かお
 *   → 「はっ」と ひらめいて、ふでで たてに せんを ひき、つづいて よこにも せんを ひく
 *   → まちが みっつに わかれて、それぞれ ちがう色に なり、こどもは にっこり
 *   → ほね が ひかって、絵が うすくなり、字「部」が のこる
 */
import { during, easeInOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, House, LOOKS, LowTable, Notice, Person, personRig, posture, Question, Room, type Limb, type Placement, type Point } from '../sceneFigures'

const CHAR = '部'

/** くぎり の時間(秒) */
const HOUSES = 0.3
const WORRY = 1.3
const IDEA = 2.7
const LINE1 = 3.2
const LINE2 = 4.5
const SPLIT = 5.7
const INK = 6.6
const DONE = 9.4
const DURATION = 10

/** こども(正座)の まえに ひろげた ちず。つくえ は ひくく 大きい */
const TABLE = { x: 54, y: 101, width: 96, height: 5, top: 20 } as const
const KID_X = 44
const GROUND = 96
const REACH = 9
/** ふで を にぎる 手 は、ふで の 先 の 少し 上 */
const HAND_ABOVE_TIP: Point = [-0.8, -4.8]

/** ちず(紙)の かど。LowTable の 紙 と 同じ 形 */
const PAPER_FAR_Y = TABLE.y - TABLE.height - TABLE.top * 0.86
const PAPER_NEAR_Y = TABLE.y - TABLE.height - TABLE.top * 0.14
const PAPER_FAR: readonly [number, number] = [17.8, 90.2]
const PAPER_NEAR: readonly [number, number] = [15.6, 92.4]
/** 1本目(たて)の せん の x、2本目(よこ)の せん の y */
const CUT_X = 64
const CUT_Y = 86
/** せん の 色(あかい ふで) */
const CUT_COLOR = '#d9534f'

/** 2本の せん の はじまり と おわり */
const LINE1_FROM: Point = [CUT_X, PAPER_FAR_Y + 0.8]
const LINE1_TO: Point = [CUT_X, PAPER_NEAR_Y - 0.6]
const LINE2_FROM: Point = [CUT_X - 0.8, CUT_Y]
const LINE2_TO: Point = [26, CUT_Y]
/** ふで を まっているときの 手 の 先 */
const BRUSH_REST: Point = [KID_X + 6, 89]
/** もう 一方の 手(こども の みぎ手 = 画面の 左)は ちずの はしに そえる */
const LEFT_HAND: Point = [KID_X - 9, 89]
/** 紙 から ふで を 上げた 高さ */
const LIFT = 3.5

/** 3つの まち の 色 と、その 中の 家 */
const TOWN_COLORS = ['#7fcf8e', '#ffd86b', '#86c5f2'] as const
const ROOF_DULL = '#b8a99a'
const WALL_DULL = '#e9dfd0'

interface Home {
  readonly x: number
  readonly y: number
  readonly town: 0 | 1 | 2
}

/** 家の ばしょ(やねの 色は 3つの まち ごと) */
const HOMES: readonly Home[] = [
  { x: 27, y: 85, town: 0 },
  { x: 41, y: 85.4, town: 0 },
  { x: 54, y: 84.8, town: 0 },
  { x: 27, y: 92.6, town: 1 },
  { x: 41, y: 93, town: 1 },
  { x: 54, y: 92.6, town: 1 },
  { x: 73, y: 85, town: 2 },
  { x: 84, y: 84.6, town: 2 },
  { x: 77, y: 92.8, town: 2 },
  { x: 87, y: 92.6, town: 2 },
]
const ROOFS = ['#e0645c', '#e0a13a', '#4f86d0'] as const

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** せん を ひき おえた ところ まで の 点 */
function along(from: Point, to: Point, k: number): Point {
  return [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]
}

/** ふで の 先: まって いる → 1本目 → 2本目 → もどる。紙 から はなれる ときは 上へ 上げる */
function brushTip(t: number): Point {
  const toStart1 = span(t, IDEA + 0.15, LINE1, easeInOut)
  const draw1 = span(t, LINE1, LINE2 - 0.5, easeInOut)
  const toStart2 = span(t, LINE2 - 0.5, LINE2, easeInOut)
  const draw2 = span(t, LINE2, SPLIT - 0.3, easeInOut)
  const away = span(t, SPLIT - 0.3, SPLIT + 0.3, easeInOut)
  if (t < LINE1) {
    const p = along(BRUSH_REST, LINE1_FROM, toStart1)
    return [p[0], p[1] - LIFT * (1 - toStart1)]
  }
  if (t < LINE2 - 0.5) return along(LINE1_FROM, LINE1_TO, draw1)
  if (t < LINE2) {
    const p = along(LINE1_TO, LINE2_FROM, toStart2)
    return [p[0], p[1] - Math.sin(toStart2 * Math.PI) * LIFT]
  }
  if (t < SPLIT - 0.3) return along(LINE2_FROM, LINE2_TO, draw2)
  const p = along(LINE2_TO, BRUSH_REST, away)
  return [p[0], p[1] - Math.sin(away * Math.PI) * LIFT]
}

/** ちず の 上の せん(ひき おえた 長さ だけ) */
function Cuts({ t }: SceneProps) {
  const a = along(LINE1_FROM, LINE1_TO, span(t, LINE1, LINE2 - 0.5, easeInOut))
  const b = along(LINE2_FROM, LINE2_TO, span(t, LINE2, SPLIT - 0.3, easeInOut))
  return (
    <g fill="none" stroke={CUT_COLOR} strokeWidth="1" strokeLinecap="round">
      {t > LINE1 && <path d={`M${LINE1_FROM[0]} ${LINE1_FROM[1]} L${a[0].toFixed(2)} ${a[1].toFixed(2)}`} />}
      {t > LINE2 && <path d={`M${LINE2_FROM[0]} ${LINE2_FROM[1]} L${b[0].toFixed(2)} ${b[1].toFixed(2)}`} />}
    </g>
  )
}

/** みっつに わかれた まち の 色(せん が ひかれて から ふわっと そまる) */
function TownTints({ t }: SceneProps) {
  const k = span(t, SPLIT - 0.4, SPLIT + 0.5) * 0.55
  if (k <= 0) return null
  const leftEdge = lerp(PAPER_FAR[0], PAPER_NEAR[0], (CUT_Y - PAPER_FAR_Y) / (PAPER_NEAR_Y - PAPER_FAR_Y))
  const polys = [
    `M${PAPER_FAR[0]} ${PAPER_FAR_Y} H${CUT_X} V${CUT_Y} H${leftEdge.toFixed(2)} Z`,
    `M${leftEdge.toFixed(2)} ${CUT_Y} H${CUT_X} V${PAPER_NEAR_Y} H${PAPER_NEAR[0]} Z`,
    `M${CUT_X} ${PAPER_FAR_Y} H${PAPER_FAR[1]} L${PAPER_NEAR[1]} ${PAPER_NEAR_Y} H${CUT_X} Z`,
  ]
  return (
    <g opacity={k}>
      {polys.map((d, i) => (
        <path key={i} d={d} fill={TOWN_COLORS[i]} />
      ))}
    </g>
  )
}

/** ちず の 上の 家。はじめは ぜんぶ おなじ 色 で ごちゃごちゃ、わかれた あとに まち ごとの 色 */
function Homes({ t }: SceneProps) {
  const colored = span(t, SPLIT, SPLIT + 0.6)
  return (
    <>
      {HOMES.map((h, i) => (
        <House
          key={i}
          x={h.x}
          y={h.y}
          width={6.2}
          grow={span(t, HOUSES + i * 0.07, HOUSES + 0.4 + i * 0.07)}
          wall={WALL_DULL}
          roof={colored > 0.5 ? ROOFS[h.town] : ROOF_DULL}
        />
      ))}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const tip = brushTip(t)
  const seiza = posture('seiza', 'front')
  const hand: Limb = { to: [tip[0] + HAND_ABOVE_TIP[0], tip[1] + HAND_ABOVE_TIP[1]], depth: REACH }
  const kid: Placement = {
    x: KID_X,
    y: GROUND,
    height: 50,
    facing: 'front',
    pose: { ...seiza, leftArm: hand, rightArm: { to: LEFT_HAND, depth: REACH }, head: t < IDEA ? 2 : 4 },
  }
  const rig = personRig(kid)
  const head = rig.world.head
  const face = t < WORRY ? 'normal' : t < IDEA ? 'worried' : t < IDEA + 0.5 ? 'surprised' : t < SPLIT ? 'normal' : 'joy'
  const looksDown = t < IDEA - 0.2 || (t >= IDEA + 0.5 && t < SPLIT)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const table = (
    <>
      <LowTable {...TABLE} paper />
      <TownTints t={t} />
      <Homes t={t} />
      <Cuts t={t} />
    </>
  )
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={72} time={0} />
        <Person
          {...kid}
          look={LOOKS.girl}
          face={face}
          gazeY={looksDown ? 1 : 0}
          tools={{ left: { kind: 'brush', tip, ink: CUT_COLOR } }}
          held={table}
        />
        <Question x={head[0] + 11} y={head[1] - 8} show={during(t, WORRY, IDEA - 0.1, 0.2)} t={t} />
        <Notice x={head[0] + 9} y={head[1] - 7} r={5} show={during(t, IDEA, IDEA + 0.7, 0.15)} dir={1} />
        <Hearts t={t} x={head[0] + 9} y={head[1] - 8} show={during(t, SPLIT + 0.3, INK - 0.1, 0.2)} />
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
    { at: 0, label: 'まちの ちず。家が ごちゃごちゃ', sound: 'pop' },
    { at: WORRY, label: 'どう わけよう…と こまる' },
    { at: IDEA, label: 'ひらめいた!', sound: 'pop' },
    { at: LINE1, label: 'ふでで たてに せんを ひく' },
    { at: LINE2, label: 'よこにも せんを ひく' },
    { at: SPLIT, label: 'まちが みっつに わかれた', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '部 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
