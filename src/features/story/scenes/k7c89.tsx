/*
 * 粉(こな): おばあちゃんと 子が、おこめを ごりごり すって、ふたりで わけて さらさらの こなに する。
 *
 * ほね(画と絵の対応)
 *   米(1〜6画目)  … ひだりがわの おこめ と おばあちゃん(おこめを すり鉢に 入れて、すり方 を おしえる)
 *   分(7〜10画目) … みぎがわの 子 と 2まいの おさら(すった こなを ふたりで 半分ずつ わける)
 *   (絵の 点や 線を 字の画に ぴったり 重ねては いない。「だいたい 同じ 場所」で よい)
 *
 * ながれ
 *   へやに すり鉢が でて、おこめが 入る → 子が すりこぎで ごりごり(だんだん つかれる、あせ)
 *   → おこめが くずれて さらさらの こなに なる → おばあちゃんが 「半分ずつ」と おさらを 出す
 *   → ふたりで 半分ずつ すくって わける。子は にっこり → ほね が ひかって、絵が うすくなり、字「粉」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, Person, posture, Room, Sweat, type Expression, type Point } from '../sceneFigures'

const CHAR = '粉'

/** くぎり の時間(秒) */
const SHOW = 1.1
const GRIND = 1.5
/** すりおわって、こなに なった */
const FINE = 4.7
const SHARE = 5.0
const INK = 7.2
const DONE = 9.9
const DURATION = 10.6

const FLOOR_Y = 94
const GRAN_X = 24
const KID_X = 77
const MORTAR_X = 50
/** すり鉢の ふち の たかさ(ふち の だ円の まんなか) */
const RIM_Y = 82.5
/** おさら の 場所(てまえ。おばあちゃん がわ と 子 がわ) */
const PLATE_Y = 98.5
const PLATE_GRAN = 37
const PLATE_KID = 63

const STONE = '#c3ae93'
const STONE_DARK = '#9d8a72'
const STONE_INSIDE = '#7d6b57'
const FLOUR = '#fffdf6'
const FLOUR_SHADE = '#ece3d0'
const RICE = '#fff7e0'
const PLATE = '#f2e6cc'
const WOOD = '#b27d4c'

/** すりこぎ の 先 と もつ ところ。先は まるく うごき、もつ ところ は そのぶん ゆれる */
function pestle(t: number): { tip: Point; grip: Point } {
  const g = span(t, GRIND, FINE)
  const stir = during(t, GRIND + 0.2, FINE - 0.1, 0.25)
  const phase = (t - GRIND) * 7.5
  const tip: Point = [MORTAR_X + 1 + Math.cos(phase) * 3.2 * stir, RIM_Y + 3.6 + Math.sin(phase) * 0.9 * stir - g * 0.8]
  return { tip, grip: [tip[0] + 7.6 + Math.cos(phase) * 0.8 * stir, tip[1] - 21.5] }
}

/** すり鉢の うしろがわ(ふち の おく・なか・おこめ・こな) */
function MortarBack({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.8, backOut)
  const grind = span(t, GRIND, FINE, easeInOut)
  const taken = span(t, SHARE + 0.4, SHARE + 2.2)
  // おこめ は はじめ ころころ、すると くずれて こなに なる
  const grains = Math.max(0, 1 - grind * 1.25)
  const flour = grind * (1 - taken * 0.88)
  const rice = span(t, 0.6, SHOW)
  return (
    <g opacity={Math.min(1, pop)}>
      <ellipse cx={MORTAR_X} cy={RIM_Y} rx="12.2" ry="3" fill={STONE_DARK} />
      <ellipse cx={MORTAR_X} cy={RIM_Y + 0.4} rx="10.6" ry="2.4" fill={STONE_INSIDE} />
      {/* こな の やま */}
      <ellipse cx={MORTAR_X} cy={RIM_Y + 0.9} rx={Math.max(0.01, 9.4 * Math.min(1, flour * 1.4))} ry={Math.max(0.01, 1.7 * Math.min(1, flour * 1.4))} fill={FLOUR} />
      {/* おこめ: ぱらぱら 入って、ごりごり で ちぢむ */}
      <g opacity={rice * grains}>
        {GRAINS.map(([gx, gy, a], i) => (
          <ellipse key={i} cx={MORTAR_X + gx} cy={RIM_Y + gy - (1 - rice) * (6 + (i % 3) * 3)} rx={1.7 * grains + 0.2} ry={0.9 * grains + 0.1} fill={RICE} stroke="#e1d3a8" strokeWidth="0.25" transform={`rotate(${a} ${MORTAR_X + gx} ${RIM_Y + gy})`} />
        ))}
      </g>
    </g>
  )
}

/** おこめ ひとつぶ ずつ の 場所(すり鉢の まんなか から の ずれ x, y, 角度) */
const GRAINS: readonly (readonly [number, number, number])[] = [
  [-7, 0.4, 10],
  [-4.6, -0.3, -20],
  [-2, 0.8, 30],
  [0.6, -0.2, 0],
  [3, 0.7, -30],
  [5.4, 0.1, 15],
  [7.4, 0.7, -10],
  [-5.4, 1.4, -5],
  [-0.8, 1.4, 20],
  [4, 1.5, -15],
  [-2.8, -0.9, 8],
  [2, -1, -18],
]

/** すり鉢の てまえ がわ(すりこぎ の 先は ここに かくれる) */
function MortarFront({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.8, backOut)
  return (
    <g opacity={Math.min(1, pop)}>
      {/* 本体: ふち から 下へ すぼまる */}
      <path d={`M${MORTAR_X - 12.2} ${RIM_Y} Q${MORTAR_X - 12} ${RIM_Y + 8} ${MORTAR_X - 7.5} ${FLOOR_Y - 1.2} L${MORTAR_X + 7.5} ${FLOOR_Y - 1.2} Q${MORTAR_X + 12} ${RIM_Y + 8} ${MORTAR_X + 12.2} ${RIM_Y} Q${MORTAR_X} ${RIM_Y + 5.4} ${MORTAR_X - 12.2} ${RIM_Y} Z`} fill={STONE} />
      <path d={`M${MORTAR_X - 11.6} ${RIM_Y + 4.5} Q${MORTAR_X - 9.4} ${RIM_Y + 11} ${MORTAR_X - 6.4} ${FLOOR_Y - 2} L${MORTAR_X - 4} ${FLOOR_Y - 2} Q${MORTAR_X - 7.6} ${RIM_Y + 10} ${MORTAR_X - 8.6} ${RIM_Y + 5.4} Z`} fill="#d8c7ad" opacity="0.7" />
      <rect x={MORTAR_X - 8.6} y={FLOOR_Y - 1.8} width="17.2" height="2.4" rx="1.1" fill={STONE_DARK} />
      <ellipse cx={MORTAR_X} cy={FLOOR_Y + 0.8} rx="10.6" ry="1.2" fill="#000000" opacity="0.1" />
    </g>
  )
}

/** すりこぎ。先が すり鉢の なか に ある */
function Pestle({ t }: SceneProps) {
  const { tip, grip } = pestle(t)
  const show = span(t, 0.9, 1.3)
  if (show <= 0) return null
  const dx = grip[0] - tip[0]
  const dy = grip[1] - tip[1]
  const len = Math.hypot(dx, dy)
  return (
    <g opacity={show}>
      <line x1={tip[0]} y1={tip[1]} x2={grip[0] + (dx / len) * 3.4} y2={grip[1] + (dy / len) * 3.4} stroke={WOOD} strokeWidth="3.4" strokeLinecap="round" />
      <line x1={tip[0] + 0.5} y1={tip[1] - 1} x2={grip[0] + 0.4} y2={grip[1]} stroke="#d49c66" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

/** ごりごり の すじ と こなの けむり(すり鉢の ふちから ぽわっと) */
function Grit({ t }: SceneProps) {
  const show = during(t, GRIND + 0.4, FINE, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.5].map((offset) => {
        const p = ((t * 1.4 + offset) % 1)
        return <circle key={offset} cx={MORTAR_X - 8 + offset * 16 + Math.sin(p * 6) * 1.2} cy={RIM_Y - 1 - p * 7} r={0.8 + p * 1.6} fill={FLOUR} opacity={(1 - p) * 0.8} />
      })}
      <g fill="none" stroke="#b79a6c" strokeWidth="0.8" strokeLinecap="round" opacity={0.6 + wave(t, 0.4) * 0.3}>
        <path d={`M${MORTAR_X - 15} ${RIM_Y + 3} q-2 2.5 0 5`} />
        <path d={`M${MORTAR_X + 15} ${RIM_Y + 3} q2 2.5 0 5`} />
      </g>
    </g>
  )
}

/** おさら と、のった こな */
function Plate({ x, amount }: { readonly x: number; readonly amount: number }) {
  return (
    <g>
      <ellipse cx={x} cy={PLATE_Y + 0.8} rx="6.6" ry="1.4" fill="#000000" opacity="0.1" />
      <ellipse cx={x} cy={PLATE_Y} rx="6" ry="1.6" fill={PLATE} stroke="#d9c79f" strokeWidth="0.4" />
      <path d={`M${x - 4.4 * amount} ${PLATE_Y - 0.2} Q${x} ${PLATE_Y - 0.2 - 6 * amount} ${x + 4.4 * amount} ${PLATE_Y - 0.2} Z`} fill={FLOUR} stroke={FLOUR_SHADE} strokeWidth="0.3" opacity={amount > 0.01 ? 1 : 0} />
    </g>
  )
}

/** おばあちゃん の おこめぶくろ(つぎの おこめ。ずっと そこに ある) */
function RiceSack({ t }: SceneProps) {
  const show = span(t, 0.3, 0.8, backOut)
  if (show <= 0) return null
  return (
    <Layer scale={show} origin={[7, FLOOR_Y]}>
      <path d={`M1.2 ${FLOOR_Y} Q0.6 ${FLOOR_Y - 8} 2.4 ${FLOOR_Y - 12} L11.6 ${FLOOR_Y - 12} Q13.4 ${FLOOR_Y - 8} 12.8 ${FLOOR_Y} Z`} fill="#e3cf9f" stroke="#c5ae78" strokeWidth="0.4" />
      <path d={`M2.4 ${FLOOR_Y - 12} q4.6 -3.6 9.2 0`} fill="#d4bd86" />
      <ellipse cx="7" cy={FLOOR_Y - 12.6} rx="3.2" ry="1" fill={RICE} />
      <path d={`M3.2 ${FLOOR_Y - 8} h7.6`} stroke="#b9a266" strokeWidth="0.6" strokeLinecap="round" />
    </Layer>
  )
}

/** ふたり の すがた。おばあちゃん(左・右むき)と 子(右・左むき)。ふたりとも せいざ */
function People({ t }: SceneProps) {
  const pop = span(t, 0.6, SHOW, backOut)
  if (pop <= 0) return null
  const { grip } = pestle(t)
  const grinding = during(t, GRIND, FINE, 0.2)
  const tired = span(t, GRIND + 1.6, FINE)
  const beat = wave(t, 0.84)

  // 子 の 手: すりこぎ の もつ ところ(ふたつの 手 を 少しずらして にぎる)
  const kidHand = (dx: number): Point => [grip[0] + dx, grip[1] + 0.8 + dx * 0.4]
  const scoopK = scoop(t, SHARE + 0.3)
  const scoopG = scoop(t, SHARE + 0.3, 0.6)

  const kidFace: Expression = t < GRIND ? 'normal' : t < GRIND + 1.6 ? 'strain' : t < FINE ? 'worried' : t < SHARE + 2.1 ? 'smile' : 'joy'
  const granFace: Expression = t < SHARE ? 'smile' : 'joy'

  // おばあちゃん: すり鉢 の ふちに てを そえる → おさら に すくう
  const restHand: Point = [MORTAR_X - 9.6, RIM_Y + 6]
  const granHand = scoopPath(scoopG, restHand, [MORTAR_X - 5, RIM_Y + 1.6], [PLATE_GRAN, PLATE_Y - 3.4])
  const kidScoop = scoopPath(scoopK, [KID_X - 8, 82], [MORTAR_X + 5, RIM_Y + 1.6], [PLATE_KID, PLATE_Y - 3.4])
  const kidArm = t < SHARE ? kidHand(0) : kidScoop

  const sit = (facing: 'left' | 'right') => posture('seiza', facing)
  return (
    <Layer scale={pop} origin={[(GRAN_X + KID_X) / 2, FLOOR_Y]}>
      <Person x={GRAN_X} y={FLOOR_Y} build="elder" height={50} facing="right" look={LOOKS.grandma} face={granFace} gaze={0} pose={{ ...sit('right'), leftArm: { to: granHand }, rightArm: { to: [restHand[0] - 2, restHand[1] + 1] }, torso: 2 + (t < SHARE ? 0 : 5 * scoopG.reach) }} tools={t >= SHARE ? { left: { kind: 'stick', tip: [granHand[0] + 3, granHand[1] + 1.8] } } : undefined} />
      <Person
        x={KID_X}
        y={FLOOR_Y}
        build="child"
        height={42}
        facing="left"
        look={LOOKS.girl}
        face={kidFace}
        gazeY={0.6}
        lift={0}
        pose={{
          ...sit('left'),
          rightArm: { to: kidArm },
          leftArm: { to: t < SHARE ? kidHand(1.6) : [KID_X - 6, 86] },
          torso: grinding ? 14 + beat * 3 + tired * 2 : t < SHARE ? 6 : 8 * scoopK.reach,
          head: 6 + tired * 4,
        }}
        tools={t >= SHARE ? { right: { kind: 'stick', tip: [kidArm[0] - 3, kidArm[1] + 1.8] } } : undefined}
      />
      <Sweat t={t} x={KID_X - 7} y={FLOOR_Y - 38} show={during(t, GRIND + 1.7, FINE + 0.2, 0.3)} />
      <Hearts t={t} x={GRAN_X + 4} y={FLOOR_Y - 48} show={during(t, SHARE + 2.1, SHARE + 3.2, 0.3)} />
      {t >= SHARE && <SpoonLoad plan={scoopG} hand={granHand} dir={1} />}
      {t >= SHARE && <SpoonLoad plan={scoopK} hand={kidArm} dir={-1} />}
    </Layer>
  )
}

interface ScoopPlan {
  /** 0 = ふち の そば、1 = すり鉢、2 = おさら への 道 の どこか(0〜2) */
  readonly leg: number
  /** うで を のばして いる 度合い 0〜1 */
  readonly reach: number
  /** さじ に こなが のっている 度合い 0〜1 */
  readonly load: number
}

/** すくう うごき。すり鉢 → おさら → もどる(delay で 子 と ずらす) */
function scoop(t: number, from: number, delay = 0): ScoopPlan {
  const s = from + delay
  const toBowl = span(t, s, s + 0.55, easeInOut)
  const toPlate = span(t, s + 0.75, s + 1.45, easeInOut)
  const back = span(t, s + 1.65, s + 2.2, easeInOut)
  const leg = toBowl + toPlate - back * 2
  return { leg: Math.max(0, leg), reach: Math.min(1, toBowl) * (1 - back), load: toPlate > 0 ? 1 - toPlate : toBowl >= 1 ? 1 : 0 }
}

/** 手の 場所を、「やすみ → すり鉢 → おさら」の 道すじ に そって 出す */
function scoopPath(plan: ScoopPlan, rest: Point, bowl: Point, plate: Point): Point {
  const lerp = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  if (plan.leg <= 1) return lerp(rest, bowl, plan.leg)
  return lerp(bowl, plate, plan.leg - 1)
}

/** さじ の 先 に のった こな */
function SpoonLoad({ plan, hand, dir }: { readonly plan: ScoopPlan; readonly hand: Point; readonly dir: 1 | -1 }) {
  if (plan.load <= 0.02) return null
  return <ellipse cx={hand[0] + dir * 3.2} cy={hand[1] + 1.3} rx={1.8 * plan.load} ry={1 * plan.load} fill={FLOUR} stroke={FLOUR_SHADE} strokeWidth="0.25" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const gained = (from: number) => span(t, from + 0.75 + 0.7, from + 2.2)
  const amountGran = gained(SHARE + 0.9)
  const amountKid = gained(SHARE + 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={70} window={[64, 14, 30, 24]} />
        <RiceSack t={t} />
        <MortarBack t={t} />
        <Pestle t={t} />
        <MortarFront t={t} />
        <Layer opacity={span(t, 0.6, SHOW)}>
          <Grit t={t} />
        </Layer>
        <People t={t} />
        <Layer opacity={span(t, FINE - 0.2, SHARE)}>
          <Plate x={PLATE_GRAN} amount={amountGran} />
          <Plate x={PLATE_KID} amount={amountKid} />
        </Layer>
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
    { at: 0, label: 'へやに すり鉢が でる', sound: 'pop' },
    { at: SHOW, label: 'おばあちゃんと 子が おこめを 入れる' },
    { at: GRIND, label: 'ごりごり すりつぶす', sound: 'pop' },
    { at: FINE, label: 'さらさらの こなに なった' },
    { at: SHARE, label: 'ふたりで 半分ずつ わける', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '粉 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
