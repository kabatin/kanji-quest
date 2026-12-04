/*
 * 県(けん): 山の うえから みわたすと、小さな 町が いっぱい。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(目) … 山の うえに 立つ 子の あたま から からだ の あたり。目の上に 手を かざして とおくを みわたす
 *                    (字の「目」とは だいたい 同じ 場所。子の 背は 体格どおり、字に 合わせて 大きくしない)
 *   6画目       … 山の ふもと(のはらの ふち)の ゆるい 線
 *   7画目(丨)   … 町へ まっすぐ のびる 道
 *   8・9画目    … その道が ふたつに わかれた、左右の 道
 *   (7〜9画目は 「小」。町の 道が 小さく わかれて、家が ならぶ)
 *
 * ながれ
 *   山の うえまで のぼってきた 子が、つかれて ふうふう(下の のはらは きりで 見えない)
 *   → 風が ふいて、きりが はれる → はっと 顔を あげる
 *   → 小さな 家が ぽん ぽん と いくつも 見える。手を 目の上に かざして うれしそうに みわたす
 *   → ほね が ひかって、絵が うすくなり、字「県」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, House, LOOKS, mixLimb, PALETTE, personRig, Person, PineTree, Sigh, Sweat, turnAround, walk, Wind, type Expression } from '../sceneFigures'

const CHAR = '県'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const ARRIVE = 2.6
/** ふうふう ひといき */
const BREATH = 2.9
/** 風が ふいて きりが はれる */
const WIND = 3.6
const CLEAR_END = 5.2
/** 顔を あげて びっくり */
const LOOK_UP = 4.1
/** 手を かざして みわたす */
const SHADE = 4.9
const INK = 6.7
const DONE = 9.5
const DURATION = 10.2

/** 山の うえ(へいらな ところ)の 高さ。子の 足もと */
const PEAK = 56
/** 子が 立ち止まる x(からだ の まんなか) */
const STAND_X = 59
const HEIGHT = 44
/** のはら が はじまる 高さ(6画目の よこ線 の あたり) */
const FOOT = 65

/** 町の 家。x が 小さい(左の)ほう から きりが はれるので、そのじゅんに ぽん ぽん と たつ */
const HOUSES = [
  { x: 12, y: 76, w: 6, wall: '#fde7c8', roof: '#e0705a' },
  { x: 24, y: 74, w: 6.5, wall: undefined, roof: '#5f8fd1' },
  { x: 38, y: 75, w: 6, wall: '#fff3d6', roof: undefined },
  { x: 70, y: 76, w: 6.5, wall: undefined, roof: '#e0705a' },
  { x: 90, y: 78, w: 7, wall: '#fde7c8', roof: '#5f8fd1' },
  { x: 99, y: 76, w: 6, wall: undefined, roof: undefined },
  { x: 44, y: 85, w: 9, wall: undefined, roof: '#5f8fd1' },
  { x: 66, y: 86, w: 9, wall: '#fff3d6', roof: undefined },
  { x: 40, y: 98, w: 12, wall: '#fde7c8', roof: '#e0705a' },
  { x: 70, y: 98, w: 12, wall: undefined, roof: '#5f8fd1' },
  { x: 8, y: 97, w: 11, wall: undefined, roof: undefined },
  { x: 100, y: 98, w: 11, wall: '#fff3d6', roof: '#e0705a' },
  { x: 29, y: 99, w: 9, wall: undefined, roof: '#5f8fd1' },
] as const

/** 山の うえ と ふもとの のはら。山の ふち は 右へ なだらかに おりる */
function Land() {
  return (
    <>
      {/* 山の おもて(うえ の へいらな ところ から、のはら まで) */}
      <path d={`M-5 ${PEAK} L82 ${PEAK} Q96 ${PEAK + 1} 104 ${PEAK + 7} Q110 ${FOOT} 116 ${FOOT + 3} L116 112 L-5 112 Z`} fill={PALETTE.mountain} />
      {/* ひかげの 山はだ(うえ から ふもとへ) */}
      <path d={`M-5 ${PEAK + 3.5} L84 ${PEAK + 3.5} Q97 ${PEAK + 5} 105 ${PEAK + 10.5} Q110 ${FOOT + 1} 116 ${FOOT + 4} L116 112 L-5 112 Z`} fill={PALETTE.mountainShade} />
      {/* ふもとの のはら */}
      <path d={`M-5 ${FOOT} Q20 ${FOOT - 3} 45 ${FOOT - 0.5} Q72 ${FOOT + 2} 96 ${FOOT - 1} Q108 ${FOOT - 2} 116 ${FOOT + 1} L116 112 L-5 112 Z`} fill={PALETTE.grass} />
    </>
  )
}

/** 町の 道。7画目は まっすぐ、8・9画目は ふたつに わかれる(ほんものの 道の かたち) */
function Roads({ t }: SceneProps) {
  const show = span(t, CLEAR_END - 1.2, CLEAR_END - 0.4)
  return (
    <g opacity={show}>
      {[7, 8, 9].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.path} width={n === 7 ? 4.6 : 3.6} />
      ))}
    </g>
  )
}

/** 山の うえの 1本の 松 */
function Pine({ t }: SceneProps) {
  return <PineTree x={82} y={PEAK + 1} height={20} grow={span(t, 0.1, 0.6)} sway={wave(t, 3.2) * 1.2} />
}

/** のはら を おおう きり。風で 右へ ながされて、うすく なって きえる */
function Mist({ t }: SceneProps) {
  const drift = easeInOut(span(t, WIND, CLEAR_END))
  const opacity = 0.96 * (1 - span(t, CLEAR_END - 0.8, CLEAR_END + 0.4))
  if (opacity <= 0) return null
  const sway = wave(t, 2.4) * 0.8
  return (
    <g opacity={opacity} transform={`translate(${(drift * 190 + sway).toFixed(2)} 0)`} fill="#d9e6f2">
      <ellipse cx="-30" cy="82" rx="46" ry="16" />
      <ellipse cx="14" cy="76" rx="34" ry="12" />
      <ellipse cx="46" cy="84" rx="40" ry="15" />
      <ellipse cx="84" cy="78" rx="38" ry="13" />
      <ellipse cx="120" cy="86" rx="40" ry="16" />
      <ellipse cx="20" cy="98" rx="44" ry="14" />
      <ellipse cx="66" cy="100" rx="44" ry="14" />
      <ellipse cx="104" cy="100" rx="40" ry="13" />
      <ellipse cx="-10" cy="106" rx="40" ry="12" />
      <rect x="-60" y={FOOT + 4} width="220" height="50" rx="25" />
      {/* うえの ほう の ふわふわ(きりの 上の ふち を 白く) */}
      <g fill="#f1f7fc">
        <ellipse cx="10" cy="72" rx="22" ry="6" />
        <ellipse cx="58" cy="74" rx="26" ry="6" />
        <ellipse cx="100" cy="72" rx="22" ry="6" />
      </g>
    </g>
  )
}

/** 町の 家(きりが はれる ところから ぽん ぽん と たつ) */
function Town({ t }: SceneProps) {
  const order = [...HOUSES].sort((a, b) => a.y - b.y)
  return (
    <>
      {order.map((h) => (
        <House key={`${h.x}-${h.y}`} x={h.x} y={h.y} width={h.w} wall={h.wall} roof={h.roof} grow={span(t, WIND + 0.4 + (h.x / 100) * 1.3, WIND + 1.0 + (h.x / 100) * 1.3)} />
      ))}
    </>
  )
}

/** 主役の 子。山を のぼって きて、ふうふう → びっくり → 手を かざして みわたす */
function Climber({ t }: SceneProps) {
  const walking = walk(t, { from: -12, to: STAND_X, start: WALK_START, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 14 })
  const turn = turnAround(t, ARRIVE + 0.1, 'right', 'front')
  const face: Expression = t < BREATH + 0.9 ? 'worried' : t < SHADE ? 'surprised' : 'joy'
  const look = LOOKS.girl
  // 目の上に かざす 手(あたま の よこ)。立った 子の あたま の 場所から もとめる
  const head = personRig({ x: STAND_X, y: PEAK, facing: 'front', build: 'child', height: HEIGHT }).world.head
  const brow: readonly [number, number] = [head[0] - 6.5, head[1] - 1.5]
  const shade = span(t, SHADE - 0.3, SHADE + 0.5, easeInOut)
  // ふうふう: いきを するたび かたが 上下 する。つかれて すこし おじぎ
  const tired = during(t, ARRIVE, LOOK_UP, 0.25)
  const pant = wave(t, 0.7) * tired
  const upright = span(t, LOOK_UP, LOOK_UP + 0.4)
  const hang = { swing: 6, bend: 6 }
  const walkingNow = t < ARRIVE + 0.1
  const hop = Math.abs(wave(t - SHADE - 0.6, 0.6)) * 1.8 * during(t, SHADE + 0.6, INK, 0.25)
  const pose = walkingNow
    ? { ...walking.pose, torso: 5, head: 6 }
    : { rightArm: mixLimb(hang, { to: brow }, shade), leftArm: { swing: 6 + pant * 4, bend: 6 }, head: 8 * (1 - upright) + pant * 2 - 2 * upright, torso: 5 * (1 - upright) }
  return (
    <Person {...walking} {...(walkingNow ? {} : turn)} y={PEAK} look={look} face={face} gaze={0} gazeY={upright < 1 ? 0.3 : 1} lift={hop} pose={pose} />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const head = personRig({ x: STAND_X, y: PEAK, facing: 'front', build: 'child', height: HEIGHT }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sweatAt: readonly [number, number] = [head[0] + 8, head[1] - 4]
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Land />
        <Roads t={t} />
        <Town t={t} />
        <Mist t={t} />
        <Pine t={t} />
        <Wind t={t} x={4} y={74} show={during(t, WIND - 0.1, CLEAR_END - 0.4, 0.3)} reach={60} />
        <Layer opacity={span(t, WALK_START - 0.3, WALK_START)}>
          <Climber t={t} />
          <Sweat t={t} x={sweatAt[0]} y={sweatAt[1]} show={during(t, ARRIVE - 0.6, LOOK_UP, 0.2)} dir={1} />
          <Sigh x={head[0] + 7} y={head[1] + 3} p={span(t, BREATH, LOOK_UP, easeOut)} show={during(t, BREATH, LOOK_UP, 0.2)} dir={1} />
        </Layer>
        <Notice t={t} x={head[0] + 10} y={head[1] - 8} />
        <Layer>
          <Birds t={t} />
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

/** 「はっ」と 気づく しるし(顔を あげた しゅんかん) */
function Notice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, LOOK_UP, LOOK_UP + 0.7, 0.1)
  if (show <= 0) return null
  const pop = Math.max(0, backOut(span(t, LOOK_UP, LOOK_UP + 0.25)))
  return (
    <g opacity={show} transform={`translate(${x} ${y}) scale(${pop.toFixed(2)})`} stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      <path d="M0 -3.4 V-6.6 M2.8 -2 L5 -4.2 M3.6 0.6 H6.6" fill="none" />
    </g>
  )
}

/** 町が 見えて から、小鳥が 2わ とぶ(にぎやかし) */
function Birds({ t }: SceneProps) {
  const p = span(t, SHADE, INK + 0.6)
  if (p <= 0 || p >= 1) return null
  return (
    <>
      <Bird x={112 - p * 70} y={30 - p * 6 + Math.sin(p * 11) * 1.4} t={t} flying facing="left" size={0.9} />
      <Bird x={120 - p * 70} y={36 - p * 6 + Math.sin(p * 11 + 1) * 1.4} t={t} flying facing="left" size={0.75} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '山の うえ。したは きりで 見えない', sound: 'pop' },
    { at: WALK_START, label: '子が のぼってくる' },
    { at: BREATH, label: 'ふうふう ひといき' },
    { at: WIND, label: '風が ふいて、きりが はれる', sound: 'pop' },
    { at: LOOK_UP, label: 'あっ! 小さな 町が いっぱい', sound: 'pop' },
    { at: SHADE, label: '手を かざして みわたす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '県 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
