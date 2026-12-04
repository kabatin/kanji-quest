/*
 * 根(ね): しおれた 木の なえ。女の子が みずを やると、水が つちに しみて、根が のびる。
 * (共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)  ※ 絵は つちの だんめん(上が 空、y = 40 から 下が つち)
 *   1画目       … じめん(つちの いちばん 上の せん)
 *   2画目       … なえの くき(上)と、まっすぐ 下へ のびる 根(下)
 *   3・4画目    … くき の つけねから 左下・右下へ のびる よこ根
 *   5・6・7画目 … 女の子の からだ(水を やる しゃがんだ すがた の あたり)
 *   8画目       … ジョウロ から おちて、つちに しみこむ 水(まっすぐ 下へ、さいごに 右へ まがる)
 *   9・10画目   … しみこんだ 水が ななめに ひろがる すじ
 *
 * ながれ
 *   ひなた。なえが しおれて うなだれている → 女の子が ジョウロを もって あるいてくる(しんぱい顔)
 *   → しゃがんで、なえの ほうへ 水を かける → 水が つちに しみこむ
 *   → 根が 水の ほうへ ぐんぐん のびて、のみこむ → なえが しゃんと のびて、葉が ひらく
 *   → 女の子 が 大よろこび → ほね が ひかって、絵が うすくなり、字「根」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '根'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.5
const ARRIVE_TO = 1.7
const CROUCH_TO = 2.4
const TILT_TO = 3.1
const POUR_FROM = 3.1
const POUR_TO = 5.4
const SEEP_FROM = 3.5
const SEEP_TO = 5.2
const ROOT_FROM = 4.3
const PERK_FROM = 5.0
const PERK_TO = 6.2
const INK = 7.0
const DONE = 9.6
const DURATION = 10.4

/** じめん(つちの いちばん 上)の たかさ */
const SURFACE = 40
/** 女の子(こし)の x。しゃがんで、左の なえを むく */
const KID_X = 77
const KID_HEIGHT = 40
/** 水が おちる x(8画目の まっすぐな ところ) */
const WATER_X = 54
const STEM_X = 31.5

const SOIL = PALETTE.soil
const SOIL_DARK = PALETTE.soilDark
const WET = '#5b4636'
const ROOT_COLOR = '#e9d5b0'
const CAN = '#e5694b'
const CAN_DARK = '#c24e36'

/** ジョウロ の 手が にぎる ところ(手 の 場所)から みた 口の さき */
const SPOUT_TIP: readonly [number, number] = [-15, 3.5]

function Sky() {
  return (
    <>
      <rect x="0" y="0" width="109" height="60" fill="#cfeaff" />
      <circle cx="96" cy="14" r="8" fill="#ffe27a" />
      <circle cx="96" cy="14" r="11" fill="#ffe27a" opacity="0.25" />
      <ellipse cx="14" cy="12" rx="9" ry="3.4" fill="#ffffff" opacity="0.9" />
      <ellipse cx="20" cy="9.5" rx="6" ry="3.2" fill="#ffffff" opacity="0.9" />
    </>
  )
}

/** つち の だんめん。じめん の 草 と、小石・つぶ */
function Ground() {
  return (
    <>
      <rect x="0" y={SURFACE} width="109" height={109 - SURFACE} fill={SOIL} />
      <path d={`M0 ${SURFACE + 14} Q30 ${SURFACE + 9} 60 ${SURFACE + 14} T109 ${SURFACE + 12} V109 H0 Z`} fill={SOIL_DARK} opacity="0.25" />
      <rect x="0" y={SURFACE - 2.2} width="109" height="4" rx="2" fill="#6fc47e" />
      <rect x="0" y={SURFACE - 2.2} width="109" height="1.6" fill="#8bd69a" />
      {[
        [12, 52, 2.6],
        [20, 88, 3],
        [44, 70, 2.2],
        [66, 93, 3.2],
        [92, 68, 2.4],
        [100, 92, 2.6],
        [8, 70, 1.8],
        [85, 52, 1.8],
      ].map(([x, y, r]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.7} fill={SOIL_DARK} opacity="0.55" />
      ))}
    </>
  )
}

/** しおれた なえ → しゃんと した なえ。くき(2画目の 上)と 葉 */
function Sapling({ t }: SceneProps) {
  const perk = span(t, PERK_FROM, PERK_TO, backOut)
  const wilt = 1 - Math.min(1, perk)
  const lean = wilt * 34
  const droop = wilt
  const sway = perk >= 1 ? wave(t, 3.2) * 1.2 : 0
  const leafColor = droop > 0.5 ? '#a9c47a' : PALETTE.leaf
  const leafSize = 1 + 0.35 * Math.max(0, perk)
  return (
    <Layer rotate={lean + sway} origin={[STEM_X, SURFACE]}>
      <Bone char={CHAR} n={2} color="#6aa84f" width={3.4} to={0.3} />
      {/* 葉: しおれて いる ときは したを むく */}
      <g transform={`translate(${STEM_X} 19) scale(${leafSize})`}>
        <g transform={`rotate(${-18 + droop * 58} 0 3)`}>
          <ellipse cx="-6" cy="0" rx="6.4" ry="3" fill={leafColor} />
        </g>
        <g transform={`rotate(${18 - droop * 58} 0 3)`}>
          <ellipse cx="6" cy="0" rx="6.4" ry="3" fill={leafColor} />
        </g>
        <ellipse cx="0" cy={-4 - 2 * (1 - droop)} rx="3" ry={5.4 * (1 - droop * 0.35)} fill={PALETTE.leafDark} transform={`rotate(${droop * 20} 0 0)`} />
      </g>
    </Layer>
  )
}

/** つち の 中の 根(2画目の 下・3・4画目)。水の ほうへ のびる */
function Roots({ t }: SceneProps) {
  const tap = span(t, ROOT_FROM, ROOT_FROM + 1.4, easeOut)
  const sideL = span(t, ROOT_FROM + 0.8, ROOT_FROM + 1.9, easeOut)
  const sideR = span(t, ROOT_FROM + 0.5, ROOT_FROM + 1.7, easeOut)
  return (
    <>
      <Bone char={CHAR} n={2} color={ROOT_COLOR} width={3.2} from={0.27} to={0.27 + 0.73 * tap} />
      <Bone char={CHAR} n={3} color={ROOT_COLOR} width={2.4} to={sideL} />
      <Bone char={CHAR} n={4} color={ROOT_COLOR} width={2.4} to={sideR} />
    </>
  )
}

/** 水の しみこみ(8・9・10画目)。つちが ぬれて 色が こくなる */
function Seep({ t }: SceneProps) {
  const down = span(t, SEEP_FROM, SEEP_TO)
  const spread = span(t, SEEP_FROM + 1.0, SEEP_TO + 0.8)
  const wet = (n: number, from: number, to: number, w: number, o: number) => <Bone key={n} char={CHAR} n={n} color={WET} width={w} from={from} to={to} opacity={o} />
  return (
    <>
      {wet(8, 0.3, 0.3 + 0.7 * easeInOut(down), 5, 0.75)}
      {wet(10, 0, spread, 3.2, 0.55)}
      {wet(9, 0, spread, 3, 0.55)}
    </>
  )
}

/** ジョウロ。手が にぎる ところが 0,0。口は 左 */
function Can({ x, y, tilt }: { readonly x: number; readonly y: number; readonly tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path d="M-4 5 Q0 -4 4 5" fill="none" stroke={CAN_DARK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M-6 4.6 L-15 1.6 L-16 3.4 L-6.6 9.6 Z" fill={CAN_DARK} />
      <ellipse cx="-16" cy="2.6" rx="1.2" ry="2.4" fill="#8f3a28" />
      <rect x="-6.5" y="4" width="13" height="9" rx="2.4" fill={CAN} />
      <rect x="-6.5" y="4" width="13" height="2.6" rx="1.3" fill="#ffffff" opacity="0.25" />
    </g>
  )
}

type KidState = {
  readonly person: ReturnType<typeof walk>
  readonly pose: PersonPose
  readonly can: { readonly x: number; readonly y: number; readonly tilt: number }
  readonly face: 'worried' | 'smile' | 'joy'
}

function kidAt(t: number): KidState {
  const w = walk(t, { from: 135, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const x = w.x
  const crouch = span(t, ARRIVE_TO, CROUCH_TO, easeInOut)
  const tilt = -36 * span(t, CROUCH_TO, TILT_TO, easeInOut) * (1 - span(t, POUR_TO, POUR_TO + 0.5, easeInOut))
  // 手(にぎる ところ): あるく ときは こしの よこ、しゃがむと 体の まえ
  const hand = mixPt([x - 9, SURFACE - 19], [x - 12, SURFACE - 24], crouch)
  const pose: PersonPose = mixPose(
    { ...w.pose, rightArm: { to: hand } },
    { ...posture('squat', 'left'), rightArm: { to: hand }, leftArm: { to: [hand[0] + 3, hand[1] + 6] } },
    crouch,
  )
  const cheer = span(t, PERK_FROM + 0.5, PERK_FROM + 1.0)
  const pose2: PersonPose = cheer > 0 ? { ...pose, rightArm: mixLimb({ to: hand }, { to: [hand[0] + 2, hand[1] - 8] }, cheer) } : pose
  const face = t >= PERK_FROM + 0.6 ? 'joy' : t >= SEEP_FROM ? 'smile' : 'worried'
  return { person: w, pose: pose2, can: { x: hand[0] + 0.5, y: hand[1] + 0.5, tilt }, face }
}

const mixPt = (a: readonly [number, number], b: readonly [number, number], k: number): readonly [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** 口の さきの 場所(ジョウロ を かたむけた あと) */
function spoutTip(can: { readonly x: number; readonly y: number; readonly tilt: number }): readonly [number, number] {
  const a = (can.tilt * Math.PI) / 180
  const [sx, sy] = SPOUT_TIP
  return [can.x + sx * Math.cos(a) - sy * Math.sin(a), can.y + sx * Math.sin(a) + sy * Math.cos(a)]
}

/** ジョウロ から じめんへ おちる 水 */
function Stream({ t, tip }: { readonly t: number; readonly tip: readonly [number, number] }) {
  const show = during(t, POUR_FROM, POUR_TO, 0.2)
  if (show <= 0) return null
  const drops = [0, 0.33, 0.66].map((o) => (((t * 2.2 + o) % 1) + 1) % 1)
  const splash = Math.abs(wave(t, 0.3))
  return (
    <g opacity={show}>
      <path d={`M${tip[0]} ${tip[1]} Q${tip[0] - 1.5} ${tip[1] + 4} ${WATER_X} ${SURFACE - 1}`} fill="none" stroke={PALETTE.water} strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2.4 1.6" strokeDashoffset={-t * 14} />
      {drops.map((d) => (
        <circle key={d} cx={tip[0] + (WATER_X - tip[0]) * d} cy={tip[1] + (SURFACE - 1 - tip[1]) * d} r="0.9" fill={PALETTE.waterLight} />
      ))}
      <ellipse cx={WATER_X} cy={SURFACE - 0.5} rx={2.4 + splash} ry="0.9" fill={PALETTE.waterLight} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const tip = spoutTip(kid.can)
  const rig = personRig({ ...kid.person, y: SURFACE, pose: kid.pose, facing: 'left', build: 'child', height: KID_HEIGHT })
  const head = rig.world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sky />
        <Ground />
        <Seep t={t} />
        <Roots t={t} />
        <Sapling t={t} />
        <Person {...kid.person} y={SURFACE} facing="left" pose={kid.pose} face={kid.face} look={{ ...LOOKS.girl, hat: 'straw' }} />
        <Can {...kid.can} />
        <Stream t={t} tip={tip} />
        <Sweat t={t} x={head[0] + 6} y={head[1] - 6} show={during(t, ARRIVE_TO, SEEP_FROM, 0.2)} />
        <Hearts t={t} x={head[0] - 4} y={head[1] - 8} show={during(t, PERK_FROM + 0.6, INK, 0.3)} />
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
    { at: 0, label: 'つちの 中。なえが しおれている', sound: 'pop' },
    { at: ARRIVE_FROM, label: '女の子が ジョウロを もってくる' },
    { at: POUR_FROM, label: '水を かける。水が つちに しみる', sound: 'pop' },
    { at: ROOT_FROM, label: '根が 水を めざして のびる' },
    { at: PERK_FROM, label: 'なえが しゃんと のびる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '根 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
