/*
 * 真(しん): あしの ついた カメラで、ほんとうの すがたを パチリ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … カメラの うえの ひさし(ひかりを よける いた)
 *   2画目(丨)    … ひさし を つらぬく はしら。てっぺんに フラッシュ
 *   3〜7画目     … カメラの はこ(3・4画目 が わく、5〜7画目 が じゃばら の ひだ)
 *   8画目(一)    … カメラを のせる 台
 *   9・10画目    … 台の あし(ひらいた 2本)
 *
 * ながれ
 *   あしの ついた カメラ が たつ → カメラマン が あるいてきて、ゴムの シャッター を もつ
 *   → 木の きりかぶ に 小鳥が とまる。でも、うで を うごかしたら おどろいて にげる(しょんぼり)
 *   → もどってきた 小鳥を、じっと いきを とめて まつ
 *   → パチリ!フラッシュ。しゃしん が でて、小鳥の ほんとうの すがた が うつる(だいよろこび)
 *   → ほね が ひかって、絵が うすくなり、字「真」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '真'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const WALK_END = 2.0
/** 小鳥 が とんでくる */
const BIRD_IN = 2.2
const LANDED = 3.0
/** うで を うごかして、小鳥 が おどろく */
const JERK = 3.3
const FLEE = 3.6
/** もどってくる */
const BACK = 4.6
const BACK_LANDED = 5.3
/** いきを とめて まつ → パチリ */
const CLICK = 6.2
const PHOTO = 6.5
const INK = 7.9
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
/** カメラマン の こし の x(台の 左はし の すぐ そば) */
const MAN_X = 9
const MAN_HEIGHT = 56
/** ゴムの シャッター(にぎる 手) と、カメラの よこ の つなぎめ */
const BULB: readonly [number, number] = [19, 62]
const CAMERA_SIDE: readonly [number, number] = [31, 58]
/** きりかぶ の うえ(小鳥 が とまる) */
const STUMP_X = 100
const STUMP_TOP = 90
const PERCH: readonly [number, number] = [STUMP_X, STUMP_TOP - 3.6]
/** フラッシュ の 場所(2画目の てっぺん) */
const FLASH: readonly [number, number] = [52, 9]

const BODY = '#4f6076'
const PANEL = '#6f849c'
const DARK = '#364354'
const WOOD = '#9a6b45'

/** あしの ついた カメラ。下から 台と あし → はこ → ひさし と フラッシュ の じゅんに たつ */
function Camera({ t }: SceneProps) {
  const stand = span(t, 0, 0.55, backOut)
  const box = span(t, 0.25, 0.8, backOut)
  const top = span(t, 0.5, 1.0, backOut)
  const lensGlint = during(t, CLICK - 0.5, CLICK, 0.2)
  return (
    <>
      <ellipse cx="54" cy="98.4" rx={42 * stand} ry="3" fill="#000000" opacity="0.1" />
      {/* 台 と、ひらいた 2本の あし(8・9・10画目) */}
      <Layer scale={stand} origin={[55, 96]}>
        <Bone char={CHAR} n={9} color={WOOD} width={3.8} />
        <Bone char={CHAR} n={10} color={WOOD} width={3.8} />
        <Bone char={CHAR} n={8} color={shadeWood} width={4.4} />
        <rect x="47" y="71" width="14" height="6.5" rx="1.2" fill={DARK} />
      </Layer>
      {/* はこ(3・4画目 が わく、5〜7画目 が じゃばら の ひだ) */}
      <Layer scale={box} origin={[54, 72]}>
        <rect x="31" y="31" width="46" height="41.5" rx="4" fill={BODY} />
        <rect x="34.5" y="34.5" width="39" height="34.5" rx="2.2" fill={PANEL} />
        {[46.6, 57.4, 68].map((y, i) => (
          <path key={y} d={`M35 ${y - 1.2 + i * 0.2} L73.5 ${y - 2 + i * 0.1}`} stroke={DARK} strokeWidth="1.6" strokeLinecap="round" />
        ))}
        {/* レンズ の つつ(右がわ へ つき出す) */}
        <rect x="76" y="44" width="10" height="13" rx="2.4" fill={DARK} />
        <circle cx="86.2" cy="50.5" r="5.3" fill={BODY} />
        <circle cx="86.2" cy="50.5" r="3.6" fill={PALETTE.water} />
        <circle cx="85.2" cy="49.3" r="1.1" fill="#ffffff" opacity={0.6 + lensGlint * 0.4} />
        {/* ゴム の くだ の つなぎめ */}
        <circle cx={CAMERA_SIDE[0]} cy={CAMERA_SIDE[1]} r="1.9" fill={DARK} />
      </Layer>
      {/* ひさし(1画目)と はしら(2画目)と フラッシュ */}
      <Layer scale={top} origin={[52, 30]}>
        <Bone char={CHAR} n={1} color={DARK} width={3.2} />
        <Bone char={CHAR} n={2} color={DARK} width={2.6} />
        <path d="M46 13 Q46 4.5 52 4.5 Q58 4.5 58 13 Z" fill="#8a97a6" />
        <circle cx={FLASH[0]} cy={FLASH[1]} r="3.6" fill="#ffe58a" />
        <circle cx={FLASH[0] - 1} cy={FLASH[1] - 1} r="1.2" fill="#fff6c8" />
      </Layer>
    </>
  )
}

/** 台の 色(うすい き の ろ) */
const shadeWood = '#b07c54'

/** きりかぶ(小鳥 の とまりぎ) */
function Stump({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  return (
    <Layer scale={grow} origin={[STUMP_X, GROUND]}>
      <path d={`M${STUMP_X - 6.5} 97 Q${STUMP_X - 4.5} 94 ${STUMP_X - 5.6} ${STUMP_TOP} L${STUMP_X + 5.6} ${STUMP_TOP} Q${STUMP_X + 4.5} 94 ${STUMP_X + 6.5} 97 Z`} fill={PALETTE.bark} />
      <ellipse cx={STUMP_X} cy={STUMP_TOP} rx="5.6" ry="1.7" fill="#d9b48a" />
      <ellipse cx={STUMP_X} cy={STUMP_TOP} rx="3" ry="0.9" fill="none" stroke="#b48a60" strokeWidth="0.5" />
    </Layer>
  )
}

/** 小鳥 の ばしょ と ようす。とんでくる → とまる → おどろいて にげる → もどる → じっと とまる */
function birdAt(t: number): { readonly x: number; readonly y: number; readonly flying: boolean; readonly facing: 'left' | 'right' } | null {
  if (t < BIRD_IN) return null
  if (t < LANDED) {
    const p = span(t, BIRD_IN, LANDED, easeOut)
    return { x: 122 + (PERCH[0] - 122) * p, y: 6 + (PERCH[1] - 6) * p - Math.sin(p * Math.PI) * 10, flying: p < 1, facing: 'left' }
  }
  if (t < FLEE) return { x: PERCH[0], y: PERCH[1] - Math.abs(wave(t, 0.5)) * 0.8, flying: false, facing: 'left' }
  if (t < FLEE + 0.7) {
    const p = span(t, FLEE, FLEE + 0.7, easeIn)
    return { x: PERCH[0] + p * 28, y: PERCH[1] - p * 40, flying: true, facing: 'right' }
  }
  if (t < BACK) return null
  if (t < BACK_LANDED) {
    const p = span(t, BACK, BACK_LANDED, easeOut)
    return { x: 125 + (PERCH[0] - 125) * p, y: 0 + (PERCH[1] - 0) * p - Math.sin(p * Math.PI) * 8, flying: p < 1, facing: 'left' }
  }
  return { x: PERCH[0], y: PERCH[1] - (t < CLICK - 0.6 ? Math.abs(wave(t, 0.7)) * 0.7 : 0), flying: false, facing: 'left' }
}

/** カメラマン の ようす。しょんぼり から、いきを とめて、だいよろこび へ */
function manAt(t: number): Placement & { readonly face: 'normal' | 'smile' | 'surprised' | 'sad' | 'strain' | 'joy' } {
  const walking = walk(t, { from: MAN_X - 40, to: MAN_X, start: WALK_START, end: WALK_END, build: 'adult', height: MAN_HEIGHT, armSwing: 20 })
  const hang = walking.pose.leftArm ?? { swing: 4, bend: 8 }
  // ゴム を にぎる 手。おどろかせた とき は、ぴくっと うごく
  const hold = mixLimb(hang, { to: BULB }, span(t, WALK_END + 0.05, WALK_END + 0.7, easeInOut))
  const jerk = during(t, JERK, FLEE + 0.2, 0.12)
  const arm = jerk > 0 ? mixLimb(hold, { to: [BULB[0] + 6, BULB[1] - 9] }, jerk) : hold
  const droop = span(t, FLEE + 0.5, FLEE + 1.1) * (1 - span(t, BACK_LANDED, BACK_LANDED + 0.4))
  const freeze = span(t, BACK_LANDED, BACK_LANDED + 0.4) * (1 - span(t, CLICK + 0.2, CLICK + 0.4))
  const pose: PersonPose = { ...walking.pose, leftArm: arm, torso: 3 + droop * 6 - freeze * 3, head: droop * 8 + freeze * 2 }
  const face = t < WALK_END ? 'normal' : t < BIRD_IN + 0.5 ? 'smile' : t < FLEE + 0.2 ? 'surprised' : t < BACK_LANDED ? 'sad' : t < CLICK + 0.2 ? 'strain' : 'joy'
  const hop = t > PHOTO ? Math.abs(wave(t - PHOTO, 0.55)) * 2.2 * during(t, PHOTO, INK - 0.2, 0.2) : 0
  return { ...walking, y: GROUND, lift: hop, pose, face }
}

/** ゴム の シャッター(手に にぎる)。パチリ で ぎゅっと つぶれる */
function Bulb({ t }: SceneProps) {
  const show = span(t, WALK_END + 0.4, WALK_END + 0.7)
  if (show <= 0) return null
  const press = during(t, CLICK - 0.1, CLICK + 0.2, 0.08)
  const sx = 1 - 0.28 * press
  return (
    <>
      <path d={`M${BULB[0]} ${BULB[1]} Q${(BULB[0] + CAMERA_SIDE[0]) / 2} ${BULB[1] + 7} ${CAMERA_SIDE[0]} ${CAMERA_SIDE[1]}`} fill="none" stroke={DARK} strokeWidth="0.9" strokeLinecap="round" />
      <Layer scaleX={sx} scaleY={1 + 0.14 * press} origin={BULB}>
        <ellipse cx={BULB[0] + 0.6} cy={BULB[1]} rx="2.5" ry="2.9" fill="#d95a4f" />
        <ellipse cx={BULB[0] - 0.2} cy={BULB[1] - 1} rx="0.8" ry="1" fill="#f6a69e" />
      </Layer>
    </>
  )
}

/** パチリ の フラッシュ。てっぺん から ぱっと ひかり、がめん ぜんたい が 一しゅん しろく なる */
function Flash({ t }: SceneProps) {
  const burst = during(t, CLICK, CLICK + 0.45, 0.06)
  if (burst <= 0) return null
  const p = span(t, CLICK, CLICK + 0.45, easeOut)
  return (
    <>
      <rect x="0" y="0" width="109" height="109" fill="#ffffff" opacity={burst * 0.5} />
      <g opacity={burst}>
        <circle cx={FLASH[0]} cy={FLASH[1]} r={3.6 + p * 9} fill="#fff3b0" opacity="0.8" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d={`M${FLASH[0]} ${FLASH[1] - 7 - p * 4} L${FLASH[0]} ${FLASH[1] - 12 - p * 7}`} stroke="#ffd24a" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${a} ${FLASH[0]} ${FLASH[1]})`} />
        ))}
      </g>
    </>
  )
}

/** しゃしん。ぽん と でて、小鳥 の ほんとうの すがた が うつっている */
function Photo({ t }: { readonly t: number }) {
  const pop = span(t, PHOTO, PHOTO + 0.5, backOut)
  if (pop <= 0) return null
  const tilt = mix(t, PHOTO, PHOTO + 0.6, 14, -5, easeOut) + wave(t, 2.4) * 1.2
  return (
    <Layer x={94} y={31} scale={Math.max(0, pop)} rotate={tilt} origin={[0, 0]}>
      <rect x="-10" y="-9.5" width="20" height="22" rx="1.2" fill="#fbfbf4" />
      <rect x="-8" y="-7.5" width="16" height="14.5" fill="#bfe6fa" />
      <rect x="-8" y="2.6" width="16" height="4.4" fill={PALETTE.leafLight} />
      <ellipse cx="0" cy="4.6" rx="3.8" ry="1" fill="#000000" opacity="0.1" />
      <Bird x={0} y={0.6} size={1.5} facing="left" />
    </Layer>
  )
}

/** ひとりで ひらひら おちる 葉(のんびり した ようす を 出す) */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 1.2, BIRD_IN + 0.6)
  if (p <= 0 || p >= 1) return null
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${70 + p * 6 + Math.sin(p * 9) * 4} ${12 + p * 70}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const man = manAt(t)
  const head = personRig(man).world.head
  const bird = birdAt(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stump t={t} />
        <Camera t={t} />
        <FallingLeaf t={t} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.15)}>
          <Person {...man} look={{ ...LOOKS.woman, top: CLOTHES.green.top }} />
        </Layer>
        <Bulb t={t} />
        {bird && <Bird {...bird} t={t} />}
        <Notice x={PERCH[0] - 9} y={PERCH[1] - 8} r={3.4} show={during(t, FLEE - 0.3, FLEE + 0.1, 0.05)} dir={-1} />
        <Sigh x={head[0] - 6} y={head[1] + 4} p={span(t, FLEE + 0.6, FLEE + 1.5, easeOut)} show={during(t, FLEE + 0.6, FLEE + 1.5, 0.2)} />
        <Flash t={t} />
        <Photo t={t} />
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
    { at: 0, label: 'あしの ついた カメラが たつ', sound: 'pop' },
    { at: WALK_START, label: 'カメラマンが あるいてくる' },
    { at: BIRD_IN, label: '小鳥が とまる' },
    { at: FLEE, label: 'おどろいて にげちゃう', sound: 'pop' },
    { at: BACK_LANDED, label: 'もどってきた。じっと まつ' },
    { at: CLICK, label: 'パチリ!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '真 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
