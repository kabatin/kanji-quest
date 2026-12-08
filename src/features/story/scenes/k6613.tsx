/*
 * 易(やさしい・かんたん): こどもが うつわ(水さし)を かたむけて、みずを とくとく。
 *
 * ほね(画と絵の対応)
 *   日(1〜4画目)  … みずを うける うつわ(コップ)。日の 四角 = コップ、
 *                    まんなかの 横線 = みずの かさ(すこしずつ ふえる)
 *   勿(5〜8画目)  … かたむけた 水さし から ながれる みず の すじ(ななめ下へ そそぐ)
 *   (絵は げんじつの かたち を 先に まもる。字と ぴったり 重ならなくても、だいたい 同じ場所 なら よい)
 *
 * ながれ
 *   のどが かわいた おとうと が まっている → おねえさんが 水さしを もって あるいてくる(こぼさないか しんぱい)
 *   → ゆっくり かたむける(ぐっと 力を 入れる)→ みずが とくとく コップに たまる
 *   → こぼさず できた! おとうとも にっこり → ほね が ひかって、絵が うすくなり、字「易」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, Sigh, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '易'

/** くぎり の時間(秒) */
const WALK_START = 0.6
const WALK_END = 2.2
const TILT_START = 2.8
const TILT_FULL = 3.8
const TILT_BACK = 5.4
const TILT_END = 6.1
const POUR_START = 3.5
const POUR_END = 5.2
const INK = 6.7
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** おねえさん(せ 44)が たつ ばしょ と 水さしを もつ ばしょ */
const GIRL_X = 30
const JUG_DX = 17
const JUG_Y = 66
/** コップ の ばしょ(つくえの うえ) */
const TABLE_X = 64
const TABLE_TOP = 84
const CUP_RIM = 76
const WATER_TOP = 78.4
const TILT_DEG = 62

/** いろ(水さし の やきもの) */
const CLAY = '#d9905f'
const CLAY_DARK = '#b86f45'
const WOOD = '#b98a5e'
const WOOD_DARK = '#946840'
const GLASS = '#e6f4fb'

type Pt = readonly [number, number]

/** 水さし の かたむき(度) */
function tiltAt(t: number): number {
  const down = span(t, TILT_START, TILT_FULL, easeInOut)
  const up = span(t, TILT_BACK, TILT_END, easeInOut)
  return TILT_DEG * down * (1 - up)
}

/** 水さし の ローカル 点を、水さし の まんなか を じくに かたむけた 画面の 点 */
function jugPoint(cx: number, tilt: number, local: Pt): Pt {
  const r = (tilt * Math.PI) / 180
  const [lx, ly] = local
  return [cx + lx * Math.cos(r) - ly * Math.sin(r), JUG_Y + lx * Math.sin(r) + ly * Math.cos(r)]
}

/** 水さし の くち(そそぎぐち) */
const SPOUT: Pt = [5.6, -5.4]

/** 水さし。まんなか が 手の ところ。右 が そそぎぐち、左 に とって */
function Jug({ cx, tilt }: { readonly cx: number; readonly tilt: number }) {
  return (
    <g transform={`translate(${cx} ${JUG_Y}) rotate(${tilt})`}>
      {/* とって */}
      <path d="M-4.6 -3.2 Q-10 -3 -9 1.6 Q-8.4 5 -4.8 4.2" fill="none" stroke={CLAY_DARK} strokeWidth="1.8" strokeLinecap="round" />
      {/* どう */}
      <path d="M-5 -4.4 Q-6.4 0 -4.6 5.6 Q-4 7 -2.4 7 L3.4 7 Q5 7 5.4 5.6 Q6.8 0 5 -4.4 Z" fill={CLAY} />
      <path d="M2.6 -3.6 Q4.4 0 3.4 5.8 L4.6 5.6 Q6 0 4.6 -4 Z" fill={CLAY_DARK} opacity="0.55" />
      {/* くち と そそぎぐち */}
      <path d="M-4.6 -4.6 L5.4 -4.6 L8 -6.6 L4.2 -6.6 L-3.4 -6.6 Z" fill={CLAY_DARK} />
      <ellipse cx="0" cy="-5.6" rx="4.6" ry="1.1" fill={PALETTE.water} />
    </g>
  )
}

/** ひくい つくえ と コップ(みずが たまっていく) */
function TableAndCup({ fill, appear }: { readonly fill: number; readonly appear: number }) {
  const water = CUP_RIM + 7.6 - (CUP_RIM + 7.6 - WATER_TOP) * fill
  return (
    <Layer opacity={appear} y={(1 - appear) * 6}>
      <ellipse cx={TABLE_X} cy="97.4" rx="15" ry="1.8" fill="#000000" opacity="0.1" />
      <rect x={TABLE_X - 11} y={TABLE_TOP} width="2.6" height={GROUND - TABLE_TOP} rx="0.8" fill={WOOD_DARK} />
      <rect x={TABLE_X + 8.4} y={TABLE_TOP} width="2.6" height={GROUND - TABLE_TOP} rx="0.8" fill={WOOD_DARK} />
      <rect x={TABLE_X - 13} y={TABLE_TOP - 2} width="26" height="3.4" rx="1.4" fill={WOOD} />
      {/* コップ(すきとおる うつわ) */}
      <path d={`M${TABLE_X - 5.6} ${CUP_RIM} L${TABLE_X + 5.6} ${CUP_RIM} L${TABLE_X + 4.4} ${TABLE_TOP - 2} L${TABLE_X - 4.4} ${TABLE_TOP - 2} Z`} fill={GLASS} />
      <path d={`M${TABLE_X - 5.1 + (water - CUP_RIM) * 0.16} ${water} L${TABLE_X + 5.1 - (water - CUP_RIM) * 0.16} ${water} L${TABLE_X + 4.4} ${TABLE_TOP - 2} L${TABLE_X - 4.4} ${TABLE_TOP - 2} Z`} fill={PALETTE.water} opacity={fill > 0 ? 1 : 0} />
      <ellipse cx={TABLE_X} cy={CUP_RIM} rx="5.6" ry="1.1" fill="#ffffff" opacity="0.8" />
      <path d={`M${TABLE_X - 3.6} ${CUP_RIM + 2} L${TABLE_X - 3} ${TABLE_TOP - 4}`} stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
    </Layer>
  )
}

/** そそがれる みず の すじ と しぶき */
function Stream({ t, from }: { readonly t: number; readonly from: Pt }) {
  const on = during(t, POUR_START, POUR_END, 0.15)
  if (on <= 0) return null
  const fill = span(t, POUR_START, POUR_END)
  const surface = CUP_RIM + 7.6 - (CUP_RIM + 7.6 - WATER_TOP) * fill
  const [sx, sy] = from
  const endY = Math.max(sy + 1, surface)
  const wob = wave(t, 0.3) * 0.25
  return (
    <g opacity={on}>
      <path d={`M${sx} ${sy} Q${sx + 1.4 + wob} ${sy + (endY - sy) * 0.4} ${sx + 1.6} ${endY}`} fill="none" stroke={PALETTE.water} strokeWidth="1.7" strokeLinecap="round" />
      {[0, 1, 2].map((i) => {
        const p = (t * 2.6 + i / 3) % 1
        return <circle key={i} cx={sx + 1.6 * p} cy={sy + (endY - sy) * p} r="0.55" fill="#ffffff" opacity="0.8" />
      })}
      <ellipse cx={sx + 1.6} cy={endY} rx={2.4 + wave(t, 0.4) * 0.5} ry="0.7" fill="#ffffff" opacity="0.6" />
    </g>
  )
}

/** おねえさん の ようす */
function girlAt(t: number) {
  const w = walk(t, { from: -22, to: GIRL_X, start: WALK_START, end: WALK_END, build: 'child', height: 44, armSwing: 6 })
  const tilt = tiltAt(t)
  const jx = w.x + JUG_DX
  const near = jugPoint(jx, tilt, [-6.4, 1])
  const far = jugPoint(jx, tilt, [1.5, 7])
  const effort = during(t, TILT_START, TILT_BACK + 0.2, 0.3)
  const pose: PersonPose = {
    ...w.pose,
    leftArm: { to: near },
    rightArm: { to: far },
    torso: 3 + effort * 4,
    head: 2 + effort * 4,
  }
  const face = t < TILT_START ? 'worried' : t < TILT_BACK ? 'strain' : 'joy'
  return { w, pose, face, jx, tilt } as const
}

/** おとうと(のどが かわいて まっている)。みず が たまると にっこり、手を のばす */
function brotherPose(t: number): { readonly pose: PersonPose; readonly face: 'sad' | 'worried' | 'joy' } {
  const eager = span(t, POUR_END + 0.2, POUR_END + 0.9, easeOut)
  const wait = wave(t, 0.9) * 3
  const pose: PersonPose = {
    leftArm: mixLimb({ swing: 6 + wait, bend: 10 }, { swing: 50, bend: 20 }, eager),
    rightArm: mixLimb({ swing: 10 - wait, bend: 10 }, { swing: 36, bend: 24 }, eager),
  }
  const face = t < POUR_START ? 'sad' : t < POUR_END + 0.2 ? 'worried' : 'joy'
  return { pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const girl = girlAt(t)
  const spout = jugPoint(girl.jx, girl.tilt, SPOUT)
  const fill = easeInOut(span(t, POUR_START + 0.15, POUR_END))
  const brother = brotherPose(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const girlHead = girl.w.x
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <TableAndCup fill={fill} appear={span(t, 0.1, 0.6, easeOut)} />
        <Person x={92} y={GROUND} build="toddler" height={32} facing="left" look={LOOKS.baby} face={brother.face} pose={brother.pose} />
        <Person {...girl.w} y={GROUND} pose={girl.pose} face={girl.face} look={LOOKS.girl} held={<Jug cx={girl.jx} tilt={girl.tilt} />} />
        <Stream t={t} from={spout} />
        <Sweat t={t} x={girlHead + 8} y={52} show={during(t, TILT_START + 0.3, TILT_BACK - 0.3, 0.3)} />
        <Sigh x={girlHead + 10} y={56} p={span(t, TILT_BACK, TILT_BACK + 0.7, easeOut)} show={during(t, TILT_BACK, TILT_BACK + 0.8, 0.2)} />
        <Bird x={mix(t, 0, 9, 118, -10)} y={14 + wave(t, 1.1) * 2} t={t} flying />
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
    { at: 0, label: 'おとうとが のどを かわかして まっている', sound: 'pop' },
    { at: WALK_START, label: 'おねえさんが 水さしを もってくる' },
    { at: TILT_START, label: 'こぼさないように ゆっくり かたむける' },
    { at: POUR_START, label: 'みずが とくとく コップに たまる', sound: 'pop' },
    { at: TILT_BACK, label: 'こぼさず できた! かんたん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '易 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
