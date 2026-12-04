/*
 * 服(ふく): お月さまが でたら、パジャマに きがえる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(月の わく)  … 左の 細長い まど の わく(左の たて と、上から 右の たて)
 *   3・4画目(月の よこ)  … その まど の 2本の さん(よこぼう)。まどの 外に お月さまが のぼる
 *   5画目(𠬝の 上)       … ふく かけ の てっぺんの まがった かぎ
 *   6画目                 … ふく かけ の ほそ長い はしら(たて)
 *   7・8画目              … 子どもの からだ(ふくを ぬぐ うで と 足)に だいたい かさなる
 *                           (字と ぴったりは あわせない。人の かたちを たいせつに した)
 *
 * ながれ
 *   よる。まどの 外に お月さまが のぼる(へやも だんだん くらくなる)
 *   → ねむそうな 子が あるいてきて、お月さまに 気づく
 *   → 両手を あげて ふくを ぬぎ、ふく かけに ひっかける
 *   → ぽんと パジャマ(ぼうし つき)に きがえて、お月さまに 手を ふる
 *   → ほね が ひかって、絵が うすくなり、字「服」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。ふくを ぬぐ とき あたまに かぶさる ふくは headwear、
 * ぬいだ ふくを 手に もって ひっかける ところは、うで を { to } で ふくの 場所へ のばして あわせる。
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Dust, LOOKS, mixLimb, Moon, Notice, PALETTE, Person, Room, Sigh, Stars, turnAround, walk, type Limb, type Look } from '../sceneFigures'

const CHAR = '服'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const TURN = 2.5
/** お月さまに 気づく */
const NOTICE = 2.55
/** ふくを ぬぎはじめる(うでを あげる) */
const UNDRESS = 3.3
/** ふくが あたまに かぶさる 間 */
const OVERHEAD_FROM = 3.7
const OVERHEAD_TO = 4.1
/** ぬいだ ふくを かけに はこぶ */
const CARRY = 4.2
const HUNG = 4.9
/** パジャマに きがえる しゅんかん */
const CHANGE = 5.4
const WAVE = 5.7
const INK = 7.1
const DONE = 10.1
const DURATION = 10.7

const FLOOR_Y = 97
const KID_X = 68
const KID_HEIGHT = 44

/** 月の まど の 中(空 が 見える ところ) */
const WIN = { x: 21.6, y: 20.5, w: 18, h: 66 } as const
const MOON_X = WIN.x + WIN.w / 2
/** ふく かけ の はしら(6画目)の x と、ふくを ひっかける でっぱり */
const POLE_X = 52.7
const PEG_Y = 58
const PEG_END: Pt = [59.4, PEG_Y]

type Pt = readonly [number, number]

const DAY_TOP = '#ffa24a'
const UNDERSHIRT = '#fdf6e8'
const PAJAMA = '#8f9be8'
const DAY_LOOK: Look = { ...LOOKS.boy, top: DAY_TOP, sleeves: 'long' }

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 子の 見た目 を 時間で かえる: ふく → した ぎ → パジャマ(ぼうし つき) */
function lookAt(t: number): Look {
  if (t >= CHANGE) return { ...LOOKS.boy, top: PAJAMA, bottom: PAJAMA, hat: 'knit', hatColor: '#6f7bd0', sleeves: 'long' }
  if (t >= OVERHEAD_FROM + 0.1) return { ...DAY_LOOK, top: UNDERSHIRT, sleeves: 'short' }
  return DAY_LOOK
}

/** 1枚の Tシャツ(えり の まんなか が 0,0。ここを つまんで はこぶ / ひっかける) */
function Shirt({ x, y, tilt = 0 }: { readonly x: number; readonly y: number; readonly tilt?: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(1)})`}>
      <path d="M-2.4 0 Q0 2.2 2.4 0 L6.6 2.2 L5.2 5.6 L3.6 4.8 L3.6 11.4 Q0 12.2 -3.6 11.4 L-3.6 4.8 L-5.2 5.6 L-6.6 2.2 Z" fill={DAY_TOP} />
      <path d="M-3.6 9.2 Q0 10 3.6 9.2" fill="none" stroke="#e8842e" strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** まど(月の 部分): 外は よるの 空、お月さまが のぼる。わく と さん が 1〜4画目 */
function MoonWindow({ t }: SceneProps) {
  const rise = span(t, 0.2, 2.3, easeOut)
  const moonY = lerp(WIN.y + WIN.h + 6, WIN.y + 15, rise)
  const sky = mix(t, 0.2, 2.2, 1, 2)
  return (
    <>
      <clipPath id="k670d-win">
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} />
      </clipPath>
      <g clipPath="url(#k670d-win)">
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={sky < 1.5 ? PALETTE.skyEvening : PALETTE.skyNight} />
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={PALETTE.skyNight} opacity={Math.min(1, Math.max(0, sky - 1))} />
        <Stars t={t} show={span(t, 1.3, 2.4)} at={[[26, 27], [36, 35], [25, 66], [35, 74]]} />
        <Moon x={MOON_X} y={moonY} r={5} phase="crescent" show={span(t, 0.2, 0.7)} />
      </g>
      {/* 1・2画目 = まど の わく、3・4画目 = さん */}
      <Bone char={CHAR} n={1} color={PALETTE.wood} width={2.6} />
      <Bone char={CHAR} n={2} color={PALETTE.wood} width={2.6} />
      <Bone char={CHAR} n={3} color={PALETTE.wood} width={1.7} />
      <Bone char={CHAR} n={4} color={PALETTE.wood} width={1.7} />
      {/* まど の 下 の 台 */}
      <rect x="18" y="86" width="25" height="2.4" rx="1" fill={PALETTE.barkDark} />
    </>
  )
}

/** ふく かけ: はしら(6画目)と まがった てっぺん(5画目)、ひっかける でっぱり、おもり の 台 */
function ClothesRack() {
  return (
    <>
      <ellipse cx={POLE_X} cy="96" rx="9" ry="2.4" fill={PALETTE.barkDark} />
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={2.4} />
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={2.2} />
      <path d={`M${POLE_X} ${PEG_Y} L${PEG_END[0]} ${PEG_Y - 1}`} stroke={PALETTE.bark} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <circle cx={PEG_END[0] + 0.4} cy={PEG_Y - 1} r="1.5" fill={PALETTE.barkDark} />
    </>
  )
}

/** 子の ようす(場所・向き・かっこう・顔・ぬぐ ふく) */
function kidAt(t: number) {
  const walking = walk(t, { from: 124, to: KID_X, start: WALK_FROM, end: TURN, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const hang: Limb = { swing: 6, bend: 6 }
  const up: Limb = { swing: 155, bend: 15 }
  const raise = span(t, UNDRESS, UNDRESS + 0.45, easeInOut)
  const lower = span(t, CARRY, CARRY + 0.4, easeInOut)

  // ぬいだ ふくの いち: あたま の まわり → かけ の でっぱり
  const headPt: Pt = [KID_X - 1, FLOOR_Y - KID_HEIGHT * 0.78]
  const carryK = span(t, CARRY, HUNG, easeInOut)
  const shirtPt = lerpPt(headPt, [PEG_END[0], PEG_END[1] + 1.5], carryK)
  const reaching = t >= CARRY && t < HUNG + 0.45

  let rightArm: Limb = mixLimb(hang, up, raise)
  if (t >= CARRY) rightArm = mixLimb(up, { to: shirtPt }, span(t, CARRY, CARRY + 0.3))
  if (t >= HUNG) rightArm = mixLimb({ to: [PEG_END[0], PEG_END[1] + 1.5] }, hang, span(t, HUNG + 0.1, HUNG + 0.5, easeInOut))
  if (t >= WAVE) rightArm = { swing: 160 + wave(t, 0.5) * 8, bend: 14 + wave(t, 0.5, 0.25) * 14 }
  const leftArm = mixLimb(mixLimb(hang, up, raise), hang, lower)

  const happyHop = Math.sin(span(t, CHANGE, CHANGE + 0.5) * Math.PI) * 2.2
  const pose = t < TURN ? { ...walking.pose, torso: 4, head: 6 } : { leftArm, rightArm, head: t < OVERHEAD_TO ? (span(t, OVERHEAD_FROM, OVERHEAD_TO) > 0 ? -8 : 0) : 0 }
  const face = t < TURN ? 'sleepy' : t < UNDRESS ? 'surprised' : t < CARRY ? 'strain' : t < CHANGE ? 'smile' : t < WAVE + 1.8 ? 'joy' : 'smile'
  const gaze = t >= NOTICE && t < UNDRESS + 0.3 ? -1 : t >= WAVE - 0.2 && t < WAVE + 1.8 ? -1 : 0

  // ふくが あたまに かぶさる(ぬぐ とちゅう)。まっくら に ならない よう、すこし ずらして ひろげる
  const cover = Math.sin(span(t, OVERHEAD_FROM, OVERHEAD_TO) * Math.PI)
  const covering = t >= OVERHEAD_FROM && t < OVERHEAD_TO
  const headwear = covering ? (
    <g transform={`translate(0 -0.15) scale(${(0.5 + cover * 0.95).toFixed(2)})`}>
      <ellipse cx="0" cy="0" rx="1.25" ry="1.05" fill={DAY_TOP} />
      <path d="M-0.5 -0.4 Q0 -0.1 0.5 -0.4" fill="none" stroke="#e8842e" strokeWidth="0.1" strokeLinecap="round" />
    </g>
  ) : undefined

  return {
    props: { ...walking, ...(t < TURN ? {} : turn), y: FLOOR_Y - happyHop, lift: 0, pose, face, gaze, look: lookAt(t), headwear, build: 'child', height: KID_HEIGHT } as const,
    shirtPt,
    shirtMode: t < CARRY ? 'none' : t < HUNG ? 'carry' : 'hung',
    reaching,
  }
}

/** お月さまに あいさつ する 手の 先 に ひかる ちいさな ひかり(「おやすみ」) */
function Goodnight({ t }: SceneProps) {
  const show = during(t, WAVE + 0.2, WAVE + 2.2, 0.3)
  if (show <= 0) return null
  const p = span(t, WAVE + 0.2, WAVE + 2.2)
  return (
    <g opacity={show} fill={PALETTE.moonGlow}>
      <circle cx={MOON_X + 14 - p * 8} cy={52 - p * 6} r="1.1" />
      <circle cx={MOON_X + 20 - p * 10} cy={44 - p * 5} r="0.8" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const night = mix(t, 0.2, 2.2, 1, 2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const shirtOnPeg = kid.shirtMode === 'hung'
  const swing = shirtOnPeg ? wave(t, 1.6) * Math.max(0, 1 - (t - HUNG) * 0.8) * 6 : 0
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={90} time={night} window={null} />
        <MoonWindow t={t} />
        <ClothesRack />
        {kid.shirtMode === 'hung' && <Shirt x={PEG_END[0]} y={PEG_END[1] + 1.5} tilt={swing} />}
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...kid.props} />
          {kid.shirtMode === 'carry' && <Shirt x={kid.shirtPt[0]} y={kid.shirtPt[1]} tilt={-12 * (1 - span(t, CARRY, HUNG))} />}
          <Notice x={KID_X - 7} y={FLOOR_Y - KID_HEIGHT - 6} r={3} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={-1} />
          <Sigh x={KID_X + 8} y={FLOOR_Y - KID_HEIGHT * 0.8} p={span(t, WALK_FROM + 0.4, TURN, easeOut)} show={during(t, WALK_FROM + 0.4, TURN, 0.25)} />
          <Dust x={KID_X} y={FLOOR_Y - 18} p={span(t, CHANGE, CHANGE + 0.6, easeOut)} reach={9} />
        </Layer>
        <Goodnight t={t} />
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
    { at: 0, label: 'よる。まどの 外に お月さまが のぼる', sound: 'pop' },
    { at: WALK_FROM, label: 'ねむそうな 子が あるいてくる' },
    { at: NOTICE, label: 'お月さまに 気づく', sound: 'pop' },
    { at: UNDRESS, label: 'りょうてを あげて、ふくを ぬぐ' },
    { at: CARRY, label: 'ぬいだ ふくを かけに ひっかける' },
    { at: CHANGE, label: 'ぽん と パジャマに きがえる', sound: 'ok' },
    { at: WAVE, label: 'お月さまに 手を ふる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '服 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
