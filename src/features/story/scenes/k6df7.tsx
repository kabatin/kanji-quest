/*
 * 混(まぜる): 水に 赤と 青の えのぐを ぽたり。ふでで ぐるぐる まぜると むらさきに なる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵)   … コップの 水(左がわ の 3つの しずく)。絵では えのぐの しずく が ぽたりと 水に おちる
 *   4〜11画目(昆)   … 日(コップの うえ)と 比(ぐるぐる まざる 赤と 青)。
 *                      「だいたい 同じ 場所」で よい ので、絵は 字に ぴったり 重ねない
 *
 * ながれ
 *   つくえに コップ(水)と えのぐの おさら → 子が ふでを もって あるいてくる
 *   → 赤を ふでに つけて、コップの 水に ぽたり。ぱっと 赤が ひろがる
 *   → 青を つけて ぽたり。こんどは 青が ひろがる(まだ わかれたまま)
 *   → ふでで ぐるぐる まぜると、赤と 青が うずを まいて とけあい、むらさきに なる
 *   → 子は びっくり → 大よろこび → ほね が ひかって、絵が うすくなり 字「混」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Room, toolEnds, walk, type Expression, type Point } from '../sceneFigures'

const CHAR = '混'

/** くぎり の時間(秒) */
const WALK_START = 0.3
const WALK_END = 1.5
const RED_DIP = 2.1
const RED_DROP = 3.3
const BLUE_DIP = 4.3
const BLUE_DROP = 5.5
const STIR = 6.0
const STIR_END = 8.2
const INK = 8.6
const DONE = 11.4
const DURATION = 12

const GROUND = 96
const CHILD_X = 28
const CHILD_HEIGHT = 52
/** つくえの うえの めん */
const TABLE_TOP = 76
/** コップ(まんなかの x、うえ・した、うえの はば・したの はば) */
const CUP_X = 62
const CUP_TOP = 54
const CUP_HALF_TOP = 12
const CUP_HALF_BOTTOM = 10
/** 水の おもて の y */
const SURFACE = 62
const RED_DISH_X = 40.5
const BLUE_DISH_X = 46

const RED = '#e5484d'
const BLUE = '#3b7fe0'
const PURPLE = '#8f56c8'
const WATER = '#a6daf6'
const BRUSH_ANGLE = 38
const BRUSH_LENGTH = 17
/** 手 から ふでの 先 までの ずれ(角度 と 長さ から) */
const TIP_OFFSET: Point = (() => {
  const a = (BRUSH_ANGLE * Math.PI) / 180
  return [Math.cos(a) * BRUSH_LENGTH * 0.6, Math.sin(a) * BRUSH_LENGTH * 0.6]
})()

/** ふでの 先の 通り道(かぎ の 時刻 と 場所)。かぎ の あいだ は なめらかに つなぐ */
const TIP_KEYS: readonly { readonly at: number; readonly p: Point }[] = [
  { at: WALK_END, p: [38, 62] },
  { at: RED_DIP - 0.3, p: [RED_DISH_X, 66] },
  { at: RED_DIP, p: [RED_DISH_X, 72] },
  { at: RED_DIP + 0.4, p: [RED_DISH_X, 66] },
  { at: RED_DROP - 0.4, p: [59, 57] },
  { at: RED_DROP + 0.5, p: [59, 57] },
  { at: BLUE_DIP - 0.3, p: [BLUE_DISH_X, 66] },
  { at: BLUE_DIP, p: [BLUE_DISH_X, 72] },
  { at: BLUE_DIP + 0.4, p: [BLUE_DISH_X, 66] },
  { at: BLUE_DROP - 0.4, p: [62, 57] },
  { at: BLUE_DROP + 0.5, p: [62, 57] },
  { at: STIR - 0.2, p: [stirPoint(0)[0], stirPoint(0)[1]] },
]

/** ぐるぐる まぜる ふでの 先(円を えがく。たてに つぶれた 楕円) */
function stirPoint(turns: number): Point {
  const a = turns * Math.PI * 2
  return [CUP_X + Math.cos(a) * 4, 68 + Math.sin(a) * 2.6]
}

function tipAt(t: number): Point {
  if (t >= STIR - 0.2 && t < STIR_END) {
    const turns = ((t - (STIR - 0.2)) / (STIR_END - STIR + 0.2)) * 4.5
    return stirPoint(turns)
  }
  if (t >= STIR_END) {
    const back = span(t, STIR_END, STIR_END + 0.6, easeInOut)
    const last = stirPoint(4.5)
    return [mix(back, 0, 1, last[0], 55), mix(back, 0, 1, last[1], 50)]
  }
  for (let i = TIP_KEYS.length - 1; i >= 0; i -= 1) {
    const key = TIP_KEYS[i]
    if (t >= key.at) {
      const next = TIP_KEYS[i + 1]
      if (!next) return key.p
      const k = span(t, key.at, next.at, easeInOut)
      return [key.p[0] + (next.p[0] - key.p[0]) * k, key.p[1] + (next.p[1] - key.p[1]) * k]
    }
  }
  return TIP_KEYS[0].p
}

/** ふでの 毛の 色: 水 → 赤 → (赤の しずくを おとす) → 青 */
function brushInk(t: number): string {
  if (t < RED_DIP) return '#7a5a46'
  if (t < RED_DROP + 0.3) return RED
  if (t < BLUE_DIP) return mixColor(RED, '#7a5a46', 0.5)
  if (t < BLUE_DROP + 0.3) return BLUE
  if (t < STIR) return mixColor(BLUE, '#7a5a46', 0.5)
  return mixColor(PURPLE, '#7a5a46', 0.3)
}

function faceAt(t: number): Expression {
  if (t < RED_DROP) return 'normal'
  if (t < RED_DROP + 0.7) return 'surprised'
  if (t < STIR + 1.6) return 'smile'
  if (t < STIR_END - 0.6) return 'surprised'
  return 'joy'
}

/** 子の 人としての ようす(場所・ポーズ・ふで) */
function childProps(t: number) {
  const walking = walk(t, { from: -14, to: CHILD_X, start: WALK_START, end: WALK_END, build: 'child', height: CHILD_HEIGHT, armSwing: 20 })
  const engage = span(t, WALK_END, WALK_END + 0.4, easeOut)
  const hang = { swing: 3, bend: 8 }
  const tip = tipAt(t)
  const hand: Point = [tip[0] - TIP_OFFSET[0], tip[1] - TIP_OFFSET[1]]
  const arm = t < WALK_END ? walking.pose.rightArm : mixLimb(hang, { to: hand }, engage)
  const lean = engage * 5
  const base = {
    ...walking,
    y: GROUND,
    height: CHILD_HEIGHT,
    build: 'child' as const,
    lean,
    look: LOOKS.girl,
    face: faceAt(t),
    gazeY: engage * 0.7,
    pose: { ...walking.pose, rightArm: arm, torso: engage * 6, head: engage * 6 },
    tools: { right: { kind: 'brush' as const, angle: BRUSH_ANGLE, length: BRUSH_LENGTH, ink: brushInk(t) } },
  }
  return base
}

/** つくえ と 絵の具の おさら */
function Table({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, easeOut)
  return (
    <g opacity={grow}>
      <rect x="40" y={TABLE_TOP + 3} width="3" height={GROUND - TABLE_TOP - 3} fill={PALETTE.barkDark} />
      <rect x="100" y={TABLE_TOP + 3} width="3" height={GROUND - TABLE_TOP - 3} fill={PALETTE.barkDark} />
      <rect x="37" y={TABLE_TOP} width="71" height="4" rx="1.4" fill={PALETTE.bark} />
      <rect x="37" y={TABLE_TOP} width="71" height="1.2" rx="0.6" fill="#ffffff" opacity="0.25" />
      <Dish x={RED_DISH_X} color={RED} t={t} dip={RED_DIP} />
      <Dish x={BLUE_DISH_X} color={BLUE} t={t} dip={BLUE_DIP} />
    </g>
  )
}

/** えのぐの おさら(絵の具は ふでで すくうと すこし へる) */
function Dish({ x, color, t, dip }: { readonly x: number; readonly color: string; readonly t: number; readonly dip: number }) {
  const used = span(t, dip, dip + 0.4)
  return (
    <g>
      <path d={`M${x - 3.2} ${TABLE_TOP - 2} L${x + 3.2} ${TABLE_TOP - 2} Q${x + 3} ${TABLE_TOP} ${x} ${TABLE_TOP} Q${x - 3} ${TABLE_TOP} ${x - 3.2} ${TABLE_TOP - 2} Z`} fill="#f4efe6" />
      <ellipse cx={x} cy={TABLE_TOP - 2.1} rx="2.8" ry={1.1 - used * 0.2} fill={color} />
    </g>
  )
}

/** 水の おもて の たかさ での 水の はんぶんの はば(コップの かべに そう) */
function waterHalf(level: number): number {
  return mix(level, TABLE_TOP, CUP_TOP, CUP_HALF_BOTTOM, CUP_HALF_TOP) - 0.8
}

/** 水の 色が 赤・青・むらさきに かわる ようす */
function CupWater({ t }: SceneProps) {
  const fill = span(t, 0.6, 1.5, easeOut)
  const level = mix(fill, 0, 1, TABLE_TOP - 1, SURFACE)
  const reds = span(t, RED_DROP + 0.2, RED_DROP + 1, easeOut)
  const blues = span(t, BLUE_DROP + 0.2, BLUE_DROP + 1, easeOut)
  const mixed = span(t, STIR + 0.2, STIR_END - 0.4, easeInOut)
  const turns = ((t - STIR) / (STIR_END - STIR)) * 4.5
  const spin = Math.max(0, turns) * Math.PI * 2
  // 赤と 青は、まぜる ほど うず を まいて 中心へ よる
  const orbit = 3 * (1 - mixed)
  const redC: Point = [CUP_X - 2.5 + Math.cos(spin) * orbit, 68 + Math.sin(spin) * orbit * 0.4]
  const blueC: Point = [CUP_X + 2.5 + Math.cos(spin + Math.PI) * orbit, 68 + Math.sin(spin + Math.PI) * orbit * 0.4]
  const cloudFade = 0.9 * (1 - mixed * 0.85)
  const body = mixColor(WATER, PURPLE, mixed)
  return (
    <>
      <path d={`M${CUP_X - waterHalf(level)} ${level} L${CUP_X + waterHalf(level)} ${level} L${CUP_X + CUP_HALF_BOTTOM - 0.6} ${TABLE_TOP - 1} L${CUP_X - CUP_HALF_BOTTOM + 0.6} ${TABLE_TOP - 1} Z`} fill={body} opacity={0.92} />
      <ellipse cx={redC[0]} cy={redC[1] + 1.5} rx={Math.max(0, 5 * reds)} ry={Math.max(0, 3.4 * reds)} fill={RED} opacity={cloudFade * reds} />
      <ellipse cx={blueC[0]} cy={blueC[1] + 1.5} rx={Math.max(0, 5 * blues)} ry={Math.max(0, 3.4 * blues)} fill={BLUE} opacity={cloudFade * blues} />
      {/* 水の おもて(すこし ゆれる) */}
      <ellipse cx={CUP_X} cy={level} rx={CUP_HALF_TOP - 0.8} ry="1.5" fill={mixColor(body, '#ffffff', 0.35)} opacity={fill > 0 ? 0.9 : 0} />
    </>
  )
}

/** コップ(ガラス) */
function Cup({ t, front }: { readonly t: number; readonly front?: boolean }) {
  const grow = span(t, 0.1, 0.6, easeOut)
  const shape = `M${CUP_X - CUP_HALF_TOP} ${CUP_TOP} L${CUP_X + CUP_HALF_TOP} ${CUP_TOP} L${CUP_X + CUP_HALF_BOTTOM} ${TABLE_TOP} L${CUP_X - CUP_HALF_BOTTOM} ${TABLE_TOP} Z`
  if (!front) return <path d={shape} fill="#e8f6ff" opacity={0.55 * grow} />
  return (
    <g opacity={grow}>
      <path d={shape} fill="none" stroke="#9fc6dc" strokeWidth="1.2" strokeLinejoin="round" />
      <path d={`M${CUP_X - CUP_HALF_TOP + 2.4} ${CUP_TOP + 3} L${CUP_X - CUP_HALF_BOTTOM + 2.2} ${TABLE_TOP - 4}`} stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
    </g>
  )
}

/** ふでの 先から おちる しずく と、水に おちたときの わ */
function Drop({ t, at, color, x }: { readonly t: number; readonly at: number; readonly color: string; readonly x: number }) {
  const form = span(t, at - 0.35, at)
  const fall = span(t, at, at + 0.28)
  const ring = span(t, at + 0.28, at + 0.9, easeOut)
  const y = 57 + (SURFACE - 57) * fall * fall
  return (
    <>
      {form > 0 && fall < 1 && <ellipse cx={x} cy={y + 1} rx={0.9 + form * 0.7} ry={1.2 + form * 1.0} fill={color} />}
      {ring > 0 && ring < 1 && <ellipse cx={x} cy={SURFACE} rx={1 + ring * 8} ry={0.4 + ring * 1.6} fill="none" stroke={color} strokeWidth="0.9" opacity={(1 - ring) * 0.9} />}
      {ring > 0 && ring < 0.7 && (
        <g fill={color} opacity={1 - ring / 0.7}>
          <circle cx={x - 3 * ring * 2} cy={SURFACE - 4 * Math.sin(ring * Math.PI * 1.4)} r="0.8" />
          <circle cx={x + 3 * ring * 2} cy={SURFACE - 5 * Math.sin(ring * Math.PI * 1.4)} r="0.7" />
        </g>
      )}
    </>
  )
}

/** ぐるぐる の しるし(ふでの まわりの うず) */
function Swirl({ t }: SceneProps) {
  const show = during(t, STIR + 0.2, STIR_END - 0.1, 0.3)
  if (show <= 0) return null
  const rot = (t - STIR) * 330
  return (
    <g opacity={show * 0.9} transform={`translate(${CUP_X} 49) rotate(${rot})`} fill="none" stroke={mixColor(PURPLE, '#ffffff', 0.2)} strokeWidth="1" strokeLinecap="round">
      <path d="M-7 0 A7 3 0 0 1 4 -2.6" />
      <path d="M7 0 A7 3 0 0 1 -4 2.6" />
    </g>
  )
}

/** そのときの ふでの 先の x(しずくは ほんとうの ふでの 先から おちる。コップの 上に おさめる) */
function dropX(at: number): number {
  const base = childProps(at)
  const rig = personRig(base)
  const tip = toolEnds({ kind: 'brush', angle: BRUSH_ANGLE, length: BRUSH_LENGTH }, rig.world.arms.right.end, rig.scale).tip
  return Math.min(CUP_X + 6, Math.max(CUP_X - 6, tip[0]))
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const base = childProps(t)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={74} window={[78, 14, 26, 22]} />
        <Table t={t} />
        <Cup t={t} />
        <CupWater t={t} />
        <Cup t={t} front />
        <Drop t={t} at={RED_DROP} color={RED} x={dropX(RED_DROP)} />
        <Drop t={t} at={BLUE_DROP} color={BLUE} x={dropX(BLUE_DROP)} />
        <Swirl t={t} />
        <Person {...base} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'つくえに コップの 水', sound: 'pop' },
    { at: WALK_START, label: 'ふでを もった 子が くる' },
    { at: RED_DROP, label: '赤い えのぐを ぽたり', sound: 'pop' },
    { at: BLUE_DROP, label: '青い えのぐも ぽたり', sound: 'pop' },
    { at: STIR, label: 'ぐるぐる まぜると むらさきに' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '混 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
