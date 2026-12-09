/*
 * 勤(つとめる): はなやさんの おねえさんが、すみれの はちを ちからいっぱい はこぶ。
 *
 * ほね(画と絵の対応)
 *   1〜10画目(菫)  … 左がわ。はなやの たなと、すみれの はち(たなの 板・はしら・はち の かたまり)
 *   11・12画目(力) … 右がわ。はちを だいじに かかえて はこぶ おねえさん(力いっぱいの うで・体)
 *   (字の画に ぴったり 重ねるより、人と たなの 形を 正しく 描くことを えらぶ)
 *
 * ながれ
 *   はなやの たなが できる → おねえさんが あるいてきて、大きな はち の まえで しゃがむ
 *   → 「よいしょ」と 力いっぱい もちあげる(あせ) → むきを かえて お店の つくえ へ はこぶ
 *   → そっと おく → すみれが ひらいて、にっこり → ほね が ひかって、絵が うすくなり、字「勤」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, Hearts, LOOKS, mixPose, PALETTE, Person, holdPose, posture, Sweat, turnAround, walk, type Expression, type PersonPose, type Placement, type Point } from '../sceneFigures'

const CHAR = '勤'

/** くぎり の時間(秒) */
const ENTER_START = 0.7
const ENTER_END = 2.4
const SQUAT = 2.6
const LIFT = 3.3
const TURN = 4.4
const CARRY_START = 4.8
const CARRY_END = 6.5
const SET = 6.6
const HAPPY = 7.5
const INK = 8.6
const DONE = 11.5
const DURATION = 12

const GROUND = 96
const PERSON_HEIGHT = 58
/** はちを ひろう ところ の おねえさんの x(はち は その すこし ひだり) */
const PICK_X = 58
/** お店の つくえ */
const TABLE_X = 98
const TABLE_W = 16
const TABLE_TOP = 79
const SHOP_X = 80
const POT_W = 12
const POT_H = 10
const VIOLET = '#8a5ccf'
const VIOLET_LIGHT = '#b794ec'
const POT_COLOR = '#d0764a'

/** すみれの はち。x は まんなか、y は そこ。bloom で 花が ひらく */
function Pot({ x, y, width = POT_W, bloom = 1 }: { readonly x: number; readonly y: number; readonly width?: number; readonly bloom?: number }) {
  const h = width * (POT_H / POT_W)
  const top = y - h
  const flowers: readonly (readonly [number, number, number])[] = [
    [-0.28, -0.34, 0.16],
    [0.02, -0.52, 0.18],
    [0.3, -0.3, 0.15],
    [-0.08, -0.22, 0.13],
  ]
  return (
    <g>
      <path d={`M${x - width * 0.38} ${top - h * 0.1} q${-width * 0.2} ${-h * 0.5} ${width * 0.04} ${-h * 0.7} M${x + width * 0.34} ${top - h * 0.1} q${width * 0.2} ${-h * 0.5} ${-width * 0.02} ${-h * 0.65}`} fill="none" stroke={PALETTE.leafDark} strokeWidth={width * 0.09} strokeLinecap="round" />
      <ellipse cx={x} cy={top - h * 0.1} rx={width * 0.42} ry={h * 0.32} fill={PALETTE.leaf} />
      <ellipse cx={x - width * 0.2} cy={top - h * 0.08} rx={width * 0.22} ry={h * 0.2} fill={PALETTE.leafLight} />
      {flowers.map(([dx, dy, r], i) => (
        <g key={i} opacity={Math.min(1, bloom * 1.4 - i * 0.12 > 0 ? 1 : 0)}>
          <circle cx={x + dx * width} cy={top + dy * h} r={Math.max(0, r * width * (0.5 + 0.5 * bloom))} fill={VIOLET} />
          <circle cx={x + dx * width - width * 0.03} cy={top + dy * h - width * 0.03} r={Math.max(0, r * width * 0.55 * (0.5 + 0.5 * bloom))} fill={VIOLET_LIGHT} />
          <circle cx={x + dx * width} cy={top + dy * h} r={width * 0.03} fill="#ffd24a" />
        </g>
      ))}
      <path d={`M${x - width * 0.5} ${top} H${x + width * 0.5} L${x + width * 0.38} ${y} H${x - width * 0.38} Z`} fill={POT_COLOR} />
      <rect x={x - width * 0.54} y={top - h * 0.1} width={width * 1.08} height={h * 0.26} rx={h * 0.1} fill="#b8603a" />
    </g>
  )
}

/** はなやの たな(ひだり)。板が 2まい、はしら が 2本。すみれの はち が ならぶ */
function Shelf({ t }: SceneProps) {
  const rise = span(t, 0.1, 0.8, backOut)
  const pots = span(t, 0.5, 1.2, backOut)
  const boards = [52, 76]
  return (
    <>
      <Layer scaleY={rise} origin={[19, 96]}>
        <rect x="6" y="38" width="3" height="58" rx="1" fill={PALETTE.bark} />
        <rect x="31" y="38" width="3" height="58" rx="1" fill={PALETTE.bark} />
        {boards.map((y) => (
          <rect key={y} x="4" y={y} width="32" height="3" rx="1.2" fill="#a77449" />
        ))}
        <rect x="3" y="35" width="34" height="4" rx="1.6" fill="#e0624a" />
        <path d="M3 39 q3.4 4 6.8 0 q3.4 4 6.8 0 q3.4 4 6.8 0 q3.4 4 6.8 0 q3.4 4 6.8 0" fill="#f2f0e8" />
      </Layer>
      <Layer scale={pots} origin={[19, 96]}>
        <Pot x={12} y={52} width={9} />
        <Pot x={27} y={52} width={9} />
        <Pot x={12} y={76} width={9} />
        <Pot x={27} y={76} width={9} />
      </Layer>
    </>
  )
}

/** お店の つくえ。上に はちを おく */
function Table({ t }: SceneProps) {
  const pop = span(t, 0.3, 1.0, backOut)
  return (
    <Layer scale={pop} origin={[TABLE_X, GROUND]}>
      <rect x={TABLE_X - TABLE_W / 2 + 1} y={TABLE_TOP} width="2.4" height={GROUND - TABLE_TOP} fill={PALETTE.barkDark} />
      <rect x={TABLE_X + TABLE_W / 2 - 3.4} y={TABLE_TOP} width="2.4" height={GROUND - TABLE_TOP} fill={PALETTE.barkDark} />
      <rect x={TABLE_X - TABLE_W / 2 - 1} y={TABLE_TOP - 2} width={TABLE_W + 2} height="3.2" rx="1.4" fill="#c99766" />
    </Layer>
  )
}

/** おねえさん の ポーズ・場所・はちの 位置 */
type Plan = {
  readonly place: Placement
  readonly face: Expression
  readonly pot: Point
  readonly held: boolean
  readonly squash?: number
}

function planAt(t: number): Plan {
  const enter = walk(t, { from: 130, to: PICK_X, start: ENTER_START, end: ENTER_END, build: 'adult', height: PERSON_HEIGHT, step: PERSON_HEIGHT * 0.38 })
  const stand: Placement = { x: PICK_X, y: GROUND, build: 'adult', height: PERSON_HEIGHT, facing: 'left' }
  const holdL = holdPose(stand, 'chest', POT_W)
  const squatPose: PersonPose = posture('squat', 'left')
  const groundPot: Point = [holdL.at[0], GROUND - POT_H / 2]
  if (t < ENTER_END) return { place: { ...enter, y: GROUND }, face: 'normal', pot: groundPot, held: false }
  if (t < LIFT) {
    const down = span(t, SQUAT, SQUAT + 0.55, easeInOut)
    return { place: { ...stand, pose: mixPose({}, squatPose, down) }, face: t < SQUAT ? 'normal' : 'smile', pot: groundPot, held: false }
  }
  if (t < TURN) {
    const up = span(t, LIFT, LIFT + 0.9, easeInOut)
    const at: Point = [groundPot[0] + (holdL.at[0] - groundPot[0]) * up, groundPot[1] + (holdL.at[1] - groundPot[1]) * up]
    return { place: { ...stand, pose: mixPose(squatPose, holdL.pose, up) }, face: 'strain', pot: at, held: true }
  }
  // むきを かえて、あるきだす
  const turn = turnAround(t, TURN, 'left', 'right')
  const w = walk(t, { from: PICK_X, to: SHOP_X, start: CARRY_START, end: CARRY_END, build: 'adult', height: PERSON_HEIGHT, armSwing: 6, step: PERSON_HEIGHT * 0.3 })
  const base: Placement = { ...w, y: GROUND, ...(t < CARRY_START ? { x: PICK_X, ...turn, pose: {} } : {}) }
  const hold = holdPose({ ...base, pose: undefined }, 'chest', POT_W)
  if (t < SET) return { place: { ...base, pose: { ...base.pose, ...hold.pose } }, face: 'strain', pot: hold.at, held: true, squash: turn.squash }
  // つくえに そっと おく: 体を まえに かたむけ、はちを おろす
  const down = span(t, SET, SET + 0.7, easeInOut)
  const target: Point = [TABLE_X - 2, TABLE_TOP - POT_H / 2 - 0.5]
  const at: Point = [hold.at[0] + (target[0] - hold.at[0]) * down, hold.at[1] + (target[1] - hold.at[1]) * down]
  const lowered: PersonPose = { torso: 16 * down, rightArm: { to: [at[0] - 2, at[1] + 1] }, leftArm: { to: [at[0] + 2.5, at[1] + 1] } }
  const release = span(t, SET + 0.8, SET + 1.2, easeOut)
  const rest: PersonPose = mixPose(lowered, {}, release)
  const potStill = t >= SET + 0.8
  return {
    place: { ...base, x: SHOP_X, pose: potStill ? rest : lowered },
    face: t < SET + 0.8 ? 'strain' : 'smile',
    pot: target,
    held: !potStill && t < SET + 0.8,
    squash: undefined,
  }
}

/** おねえさん と 手の はち */
function Girl({ t }: SceneProps) {
  const plan = planAt(t)
  const { place, face, pot, held, squash } = plan
  const bloom = span(t, SET + 0.9, HAPPY + 0.8)
  const heldPot = held ? <Pot x={pot[0]} y={pot[1] + POT_H / 2} bloom={0.2} /> : undefined
  const clothes = { ...LOOKS.woman, top: CLOTHES.green.top }
  return (
    <>
      <Person {...place} squash={squash} look={clothes} face={face} held={heldPot} />
      {!held && <Pot x={pot[0]} y={pot[1] + POT_H / 2} bloom={t < SET ? 0.2 : 0.2 + 0.8 * bloom} />}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const plan = planAt(t)
  const head: Point = [plan.place.x, GROUND - PERSON_HEIGHT]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shelf t={t} />
        <Table t={t} />
        <Girl t={t} />
        <Sweat t={t} x={head[0] - 7} y={head[1] + 2} show={during(t, LIFT + 0.3, SET + 0.8, 0.25)} />
        <Hearts t={t} x={head[0] + 6} y={head[1] - 4} show={during(t, HAPPY - 0.3, INK, 0.3)} />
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
    { at: 0, label: 'はなやの たなが できる', sound: 'pop' },
    { at: ENTER_START, label: 'おねえさんが あるいてくる' },
    { at: SQUAT, label: '大きな はちの まえで しゃがむ' },
    { at: LIFT, label: '「よいしょ」と 力いっぱい もちあげる', sound: 'pop' },
    { at: CARRY_START, label: 'お店の つくえへ はこぶ' },
    { at: SET, label: 'そっと おく' },
    { at: HAPPY, label: 'すみれが ひらいて にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '勤 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
