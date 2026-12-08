/*
 * 測(はかる): 川に ものさしを 入れて、深さを はかる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵)  … 川の 水(左がわの 水しぶき・ながれ。字では 左に ならんだ 3つの しずく)
 *   4〜10画目(貝)    … 子どもの かお・からだ と、水に つかった ものさしの めもり
 *                       (貝は「はかる」ための 大事な もの。めもりの よこ線が 貝の 横画)
 *   11・12画目(刂)   … ものさしを 立てる ぼう と、まっすぐ のびた ものさしの 右がわ
 *   (子どもの 体は 現実の かたち。字の 画とは だいたい 同じ 場所・向きに かさなる)
 *
 * ながれ
 *   川が ながれる → 子どもが ものさしを もって あるいてくる(「どのくらい ふかいの?」)
 *   → しゃがんで、ものさしを そっと 水に 入れる → 水に ぬれた ところまで めもりを よむ
 *   → 「はっ」「わかった!」と にっこり → ほね が ひかって、絵が うすくなり、字「測」が のこる
 *
 * 人は Person、あるきは walk、ふりむきは turnAround、しゃがみは posture('squat')。
 * ものさしは tools の 'stick' で にぎり、めもりと 水ぎわの しるし は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixPose, Notice, PALETTE, Person, personRig, posture, Question, River, Tuft, turnAround, walk } from '../sceneFigures'

const CHAR = '測'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 2.1
const TURN = 2.1
const SQUAT_FROM = 2.7
const SQUAT_TO = 3.4
/** ものさしを 水に 入れる */
const DIP_FROM = 3.5
const DIP_TO = 4.7
const READ = 4.9
const HAPPY = 5.6
const INK = 7.0
const DONE = 10.6
const DURATION = 11.4

const BANK_Y = 73
/** 川の 上の はし と はば(水ぎわは 少し 手前) */
const RIVER_TOP = 74
const RIVER_WIDTH = 22
const WATER_LINE = 77
const KID_X = 46
const KID_HEIGHT = 44
/** ものさしの x(子どもの 右がわ = 画面の 右)と ながさ */
const RULER_X = KID_X + 12
const RULER_LENGTH = 30
const RULER_TIP_DEEP = 91
const RULER_TIP_HIGH = 74

type Pt = readonly [number, number]

/** ものさしの 先の 高さ(入れる ほど 下へ) */
function rulerTip(t: number): number {
  return mix(t, DIP_FROM, DIP_TO, RULER_TIP_HIGH, RULER_TIP_DEEP, easeInOut)
}

/** 子どもの かっこう(あるく → ふりむく → しゃがんで ものさしを 入れる) */
function kidAt(t: number) {
  const w = walk(t, { from: -24, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const squat = span(t, SQUAT_FROM, SQUAT_TO, easeInOut)
  const tip = rulerTip(t)
  const stand = posture('stand', 'front')
  const down = posture('squat', 'front')
  const crouch = mixPose(stand, down, squat)
  // しゃがんだ あと、手先を ものさしの 先より すこし 上(にぎる ところ)へ
  const grip: Pt = [RULER_X, tip - 14]
  const reaching = squat > 0.5
  const pose = t < TURN ? { ...w.pose, leftArm: { swing: 38, bend: 20 } } : reaching ? { ...crouch, leftArm: { to: grip } } : crouch
  const face = t < READ ? (t < SQUAT_FROM ? 'worried' : 'normal') : t < HAPPY ? 'surprised' : 'joy'
  const tools = t < TURN
    ? ({ left: { kind: 'stick', angle: 70, length: RULER_LENGTH } } as const)
    : ({ left: { kind: 'stick', tip: [RULER_X, tip] as Pt } } as const)
  return { ...w, ...(t < TURN ? {} : turn), y: BANK_Y, pose, face, tools, gazeY: t >= SQUAT_FROM && t < READ ? 1 : 0 } as const
}

/** ものさしの めもり(水の中の ぶぶん に つよい 線) */
function Ticks({ t }: SceneProps) {
  const show = span(t, SQUAT_TO, SQUAT_TO + 0.3)
  if (show <= 0) return null
  const tip = rulerTip(t)
  const marks = Array.from({ length: 6 }, (_, i) => tip - 2 - i * 3)
  return (
    <g opacity={show}>
      {marks.map((y, i) => (
        <line key={i} x1={RULER_X + 1} y1={y} x2={RULER_X + (i % 3 === 0 ? 4.2 : 3)} y2={y} stroke="#6a4a2a" strokeWidth="0.6" strokeLinecap="round" />
      ))}
    </g>
  )
}

/** 水ぎわの 赤い しるし(ここまで ぬれた) */
function WaterMark({ t }: SceneProps) {
  const show = span(t, READ, READ + 0.3, easeOut) * (1 - span(t, INK - 0.1, INK + 0.3))
  if (show <= 0) return null
  const pulse = 1 + wave(t, 0.5) * 0.12
  return (
    <g opacity={show}>
      <rect x={RULER_X - 2.4} y={WATER_LINE - 1.1 * pulse} width="9" height={2.2 * pulse} rx="1.1" fill="#e5463b" opacity="0.9" />
    </g>
  )
}

/** 水に 入ったところ の ものさしと 手を、すこし 水いろに かさねる */
function Underwater({ t }: SceneProps) {
  const dip = span(t, DIP_FROM, DIP_FROM + 0.4)
  return <rect x={RULER_X - 6} y={WATER_LINE} width="14" height={RIVER_TOP + RIVER_WIDTH - WATER_LINE} fill={PALETTE.water} opacity={0.42 * dip} />
}

/** ものさしを 入れた ところの 水の わ */
function Ripples({ t }: SceneProps) {
  const p = span(t, DIP_FROM + 0.1, DIP_TO + 0.5)
  if (p <= 0) return null
  const rings = [0, 0.3, 0.6].map((o) => (((p * 1.4 + o) % 1) + 1) % 1)
  return (
    <g fill="none" stroke={PALETTE.waterLight} strokeWidth="0.7">
      {rings.map((k, i) => (
        <ellipse key={i} cx={RULER_X + 0.6} cy={WATER_LINE + 0.5} rx={1.5 + k * 7} ry={0.5 + k * 1.8} opacity={(1 - k) * 0.9} />
      ))}
    </g>
  )
}

/** 川の 小さな さかな(ものさしに おどろいて すいっと にげる) */
function Fish({ t }: SceneProps) {
  const swim = span(t, DIP_FROM + 0.3, DONE)
  const x = 100 - swim * 60 + wave(t, 1.4) * 2
  const y = 86 + wave(t, 2.2) * 1.2
  const flick = wave(t, 0.4) * 1.6
  return (
    <g>
      <ellipse cx={x} cy={y} rx="3.4" ry="1.6" fill="#f2a45a" />
      <path d={`M${x + 3} ${y} l3 ${-1.6 + flick} v${3.2 - flick * 2} Z`} fill="#e48a3c" />
      <circle cx={x - 1.9} cy={y - 0.3} r="0.4" fill="#2b2b2b" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: "child", height: KID_HEIGHT })
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const bankIn = span(t, 0, 0.5, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* 岸の 草地(川の てまえ と むこう) */}
        <Layer opacity={bankIn}>
          <rect x="-2" y="68" width="113" height={RIVER_TOP - 66} fill={PALETTE.grass} />
          <Tuft x={8} y={BANK_Y} />
          <Tuft x={86} y={BANK_Y - 1} />
          <Tuft x={98} y={BANK_Y} size={1.2} />
        </Layer>
        <River t={t} y={RIVER_TOP} width={RIVER_WIDTH} flow={1} />
        <Fish t={t} />
        <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.girl} />
        <Ticks t={t} />
        <Underwater t={t} />
        <Ripples t={t} />
        <WaterMark t={t} />
        <Question x={head[0] + 10} y={head[1] - 7} show={during(t, TURN + 0.1, SQUAT_FROM + 0.4, 0.2)} t={t} />
        <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, READ, HAPPY + 0.3, 0.15)} dir={1} />
        <Bird x={118 - span(t, 1, 5) * 100} y={14 + wave(t, 0.9) * 2} t={t} flying />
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
    { at: 0, label: '川が ながれる', sound: 'pop' },
    { at: WALK_FROM, label: 'ものさしを もった 子どもが くる' },
    { at: SQUAT_FROM, label: 'しゃがんで ものさしを 水に 入れる', sound: 'pop' },
    { at: READ, label: '水に ぬれた めもりを よんで、ふかさが わかる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '測 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
