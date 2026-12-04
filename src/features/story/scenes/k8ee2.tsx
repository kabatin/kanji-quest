/*
 * 転(ころがる): 子が おした 車の わが、さかみちを くるくる まわって ころがっていく。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(車) … 車の わ(くるま の わ)。 まるい わ・こしき(まんなか)・ほね(スポーク)が ぐるぐる まわる
 *   8〜11画目(云) … ころがる わ の あとを おいかけて、くもの ように ふわっと のぼる ほこり と 子
 *   (わ の 絵 は 字 と ぴったり 重ならない。わ は ころがる ほうが 大事 なので、かたち を ゆがめない)
 *
 * ながれ
 *   子が 車の わ を おして くる(わ が くるくる まわる) → さかの 上で、わ が 手を はなれて ころがりはじめる
 *   → 子は「はっ」と おどろいて おいかける(わ は だんだん はやく、くるくる)
 *   → ふもとで わ が ゆっくり とまる → 子が おいついて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「転」が のこる
 */
import { backOut, during, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, run, Tuft, turnAround, walk, type Limb, type Placement } from '../sceneFigures'

const CHAR = '転'

/** くぎり の時間(秒) */
const PUSH_FROM = 0.3
const PUSH_TO = 1.6
/** わ が 手を はなれて ころがりはじめる */
const ROLL = 1.9
const CHASE = 2.5
const SLOPE_TIME = 2.4
const FLAT_TIME = 1.5
const STOP = ROLL + SLOPE_TIME + FLAT_TIME
const INK = 7.0
const DONE = 10.2
const DURATION = 10.8

/** 地形: x が この より 右 は ひらたい 上の ひろば、左へ くだり、ふもと で また ひらたい */
const TOP_Y = 52
const TOP_X = 84
const FOOT_Y = 96
const FOOT_X = 28
const SLOPE_LEN = Math.hypot(TOP_X - FOOT_X, FOOT_Y - TOP_Y)
/** さか の むき(くだる ほう の 単位ベクトル) と、さか の 上向き の 法線 */
const DOWN: readonly [number, number] = [-(TOP_X - FOOT_X) / SLOPE_LEN, (FOOT_Y - TOP_Y) / SLOPE_LEN]
const NORMAL: readonly [number, number] = [-DOWN[1], DOWN[0]]
/** ふもと の ひらち で わ が すすむ きょり */
const FLAT_RUN = 8

const WHEEL_R = 8
const KID_H = 44
const KID_START = 117
const KID_STOP = 96
/** こども が わ の まえ に おく あいだ(こども の こし から わ の まんなか まで) */
const PUSH_GAP = 12

function terrainY(x: number): number {
  if (x >= TOP_X) return TOP_Y
  if (x <= FOOT_X) return FOOT_Y
  return TOP_Y + ((TOP_X - x) / (TOP_X - FOOT_X)) * (FOOT_Y - TOP_Y)
}

/** いまの こども の こし の x */
function kidWalkX(t: number): number {
  return walk(t, { from: KID_START, to: KID_STOP, start: PUSH_FROM, end: PUSH_TO, build: 'child', height: KID_H, armSwing: 14 }).x
}

/** わ が ころがった きょり(さか の 上 を すすんだ ながさ)。0 から FLAT 終わりまで */
function rolled(t: number): number {
  const p = span(t, ROLL, ROLL + SLOPE_TIME)
  if (p < 1) return SLOPE_LEN * Math.pow(p, 1.35)
  const q = span(t, ROLL + SLOPE_TIME, STOP)
  return SLOPE_LEN + FLAT_RUN * (1 - (1 - q) * (1 - q))
}

/** わ の まんなか の 場所 と、まわった かくど(ひだりへ ころがる ので マイナス) */
function wheelState(t: number): { readonly x: number; readonly y: number; readonly spin: number } {
  const wheelPlateauX = kidWalkX(t) - PUSH_GAP
  if (t < ROLL) {
    const travelled = kidWalkX(PUSH_FROM) - PUSH_GAP - wheelPlateauX
    return { x: wheelPlateauX, y: TOP_Y - WHEEL_R, spin: -(travelled / WHEEL_R) * 57.3 }
  }
  const s = rolled(t)
  // おしてきた きょり(はじまり の わ の x から、はなれる ところ まで)
  const pushTravel = KID_START - KID_STOP
  const spin = -((pushTravel + s) / WHEEL_R) * 57.3
  if (s <= SLOPE_LEN) {
    // さか の 上: さかの おもて から 半径 ぶん うかせる。ひろば の ふち では ひろば の たかさ から なめらかに
    const blend = Math.min(1, s / 8)
    const px = TOP_X + DOWN[0] * s + NORMAL[0] * WHEEL_R
    const py = TOP_Y + DOWN[1] * s + NORMAL[1] * WHEEL_R
    // ひろば の まま すすんだ 場合の 場所 から、さか の 上 の 場所 へ ゆっくり うつる
    const flatY = TOP_Y - WHEEL_R
    const flatX = TOP_X - s
    return { x: flatX + (px - flatX) * blend, y: flatY + (py - flatY) * blend, spin }
  }
  const startX = FOOT_X + NORMAL[0] * WHEEL_R
  return { x: startX - (s - SLOPE_LEN), y: FOOT_Y - WHEEL_R, spin }
}

/** 車の わ: 黒い タイヤ・木の わ・ほね 6本・こしき */
function Wheel({ x, y, spin, lean }: { readonly x: number; readonly y: number; readonly spin: number; readonly lean: number }) {
  return (
    <Layer rotate={lean} origin={[x, y + WHEEL_R]}>
      <ellipse cx={x + 1.5} cy={y + WHEEL_R + 0.8} rx={WHEEL_R * 0.9} ry="1.6" fill="#000000" opacity="0.1" />
      <Layer rotate={spin} origin={[x, y]}>
        <circle cx={x} cy={y} r={WHEEL_R} fill={PALETTE.soilDark} />
        <circle cx={x} cy={y} r={WHEEL_R - 1.6} fill="#d9a56f" />
        {[0, 60, 120].map((deg) => (
          <line key={deg} x1={x} y1={y - (WHEEL_R - 1.8)} x2={x} y2={y + (WHEEL_R - 1.8)} stroke={PALETTE.bark} strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${deg} ${x} ${y})`} />
        ))}
        <circle cx={x} cy={y} r="2.1" fill={PALETTE.bark} />
        <circle cx={x} cy={y} r="0.8" fill={PALETTE.soilDark} />
      </Layer>
    </Layer>
  )
}

/** 子: おしている → おどろく → おいかける → よろこぶ */
function kidAt(t: number): Placement & { readonly face: 'smile' | 'surprised' | 'worried' | 'joy' } {
  const walking = walk(t, { from: KID_START, to: KID_STOP, start: PUSH_FROM, end: PUSH_TO, build: 'child', height: KID_H, armSwing: 14 })
  const wheel = wheelState(Math.min(t, ROLL))
  // おす てさき: わ の 右がわ の ふち(こども に ちかい ほう)
  const hand: readonly [number, number] = [wheel.x + WHEEL_R - 1.5, wheel.y - 1]
  const pushing = { rightArm: { to: hand }, leftArm: { to: [hand[0], hand[1] + 4] as const } } as const
  if (t < CHASE) {
    // わ が はなれる しゅんかん まで は てを のばし、はなれたら ぽとんと おちる
    const letGo = span(t, ROLL, ROLL + 0.5)
    const arm = (a: { readonly to: readonly [number, number] }) => mixLimb(a, { swing: 35, bend: 20 }, letGo)
    const basePose = t < PUSH_TO ? { ...walking.pose, ...pushing } : {}
    const pose = t < PUSH_TO ? basePose : { rightArm: arm(pushing.rightArm), leftArm: arm(pushing.leftArm) }
    return { ...walking, y: TOP_Y, pose, face: t < ROLL ? 'smile' : 'surprised' }
  }
  const chase = run(t, { from: KID_STOP, to: 30, start: CHASE, end: 5.0, build: 'child', height: KID_H })
  const cheer = span(t, 5.0, 5.4)
  const hop = Math.abs(wave(t, 0.5)) * 1.6 * cheer
  // おいついたら 正面を むいて、りょうてを あげて 大よろこび
    // うでを まっすぐ 上へ(あたま に さわらない ように ひじ は ほとんど のばす)
  const arm = (up: Limb) => mixLimb({ swing: 6, bend: 10 }, up, cheer)
  const pose = t < 5.0 ? chase.pose : { leftArm: arm({ swing: 150, bend: 4 }), rightArm: arm({ swing: 150, bend: 4 }) }
  const turn = t < 5.0 ? {} : turnAround(t, 5.0, 'left', 'front', 0.3)
  return { ...chase, ...turn, y: terrainY(chase.x), lift: t < 5.0 ? chase.lift : hop, pose, face: t < 5.0 ? 'worried' : 'joy' }
}

/** ひろば の ふち から とびだす ほこり */
function Puff({ t }: SceneProps) {
  const p = span(t, ROLL, ROLL + 0.9)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={(1 - p) * 0.8} fill={PALETTE.dust}>
      <circle cx={TOP_X + 8 + p * 4} cy={TOP_Y - 2 - p * 3} r={2 + p * 3} />
      <circle cx={TOP_X + 12 + p * 5} cy={TOP_Y - 1 - p * 5} r={1.4 + p * 2.4} />
    </g>
  )
}

function Hill() {
  return (
    <>
      <path d={`M0 109 V${FOOT_Y} H24 Q${FOOT_X} ${FOOT_Y} 31 93.5 L80.5 54.3 Q83 ${TOP_Y} 87 ${TOP_Y} H109 V109 Z`} fill={PALETTE.grass} />
      <rect x="0" y="101" width="109" height="8" fill={PALETTE.hill} opacity="0.7" />
      <Tuft x={60} y={72} />
      <Tuft x={14} y={95} />
      <Tuft x={46} y={85} />
      <Tuft x={98} y={52} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const wheel = wheelState(t)
  // とまりぎわ に 左右へ ゆらゆら してから とまる
  const settle = span(t, STOP - 0.3, STOP + 1.0)
  const lean = t < STOP - 0.3 ? 0 : Math.sin((t - STOP) * 9) * 7 * (1 - settle)
  const head = personRig({ ...kid, build: 'child', height: KID_H }).world.head
  const rise = span(t, 0, 0.5, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={150} />
        <Layer scaleY={rise} origin={[54, 109]}>
          <Hill />
        </Layer>
        <Layer opacity={span(t, 0.15, 0.4)}>
          <Wheel x={wheel.x} y={wheel.y} spin={wheel.spin} lean={lean} />
          <Puff t={t} />
          <Person {...kid} look={LOOKS.boy} />
          <Notice x={head[0]} y={head[1]} r={5} show={during(t, ROLL + 0.1, CHASE + 0.3, 0.15)} dir={1} />
        </Layer>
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
    { at: 0, label: '子が 車の わ を おしてくる', sound: 'pop' },
    { at: ROLL, label: 'わ が さかを ころがりだす', sound: 'pop' },
    { at: CHASE, label: '子は おどろいて おいかける' },
    { at: STOP, label: 'ふもとで わ が とまる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '転 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
