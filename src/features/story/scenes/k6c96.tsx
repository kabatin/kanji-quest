/*
 * 沖(おき): 子どもが ふねで きしを はなれ、うみの まんなかへ こぎだす。
 *
 * ほね(画と絵の対応)
 *   1・2画目(丶)  … きしで くだけた なみの しぶき(2つぶ)
 *   3画目(ノ)    … きしに うちよせる なみの もりあがり(あわ)
 *   4・5・6画目   … ふねの ほ(帆)の ふち(左がわ・上と右がわ・した の なわ)
 *   7画目(丨)    … ふねの はしら(マスト)。ふねが うみの まんなかに ついたとき、字の 位置に のる
 *
 * ながれ
 *   子が ふねに のって きしの なみを ふりかえる(ちょっと ふあん)
 *   → かいを こいで きしを はなれる → きしが どんどん とおくなる
 *   → 風を つかまえようと、なわを ひいて ほを あげる → ほが ふくらんで ふねが すいすい すすむ
 *   → まわりが ぜんぶ うみ。にっこり「おき に きたよ」 → ほね が ひかって、絵が うすくなり、字「沖」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, LOOKS, PALETTE, Person, posture, Sun, Sweat, Wind, type Expression } from '../sceneFigures'

const CHAR = '沖'

/** くぎり の時間(秒) */
const PADDLE = 1.3
const PADDLE_END = 3.7
const HOIST = 3.9
const HOISTED = 5.0
const GLIDE_END = 6.8
const INK = 7.5
const DONE = 10.9
const DURATION = 11.7

/** ふね の まんなか(はしら の x)。はじめ は きしの そば、さいご は 7画目の 場所 */
const START_X = 54
const MID_X = 59
const END_X = 67
/** ふね の いろ */
const HULL = '#b9764a'
const HULL_DARK = '#8f5733'
const HULL_STRIPE = '#e9d6a4'
const SEA = '#7cc4f2'
const SEA_DEEP = '#5fb0e6'
const SEA_FOAM = '#eaf6ff'
const SAIL = '#fff6e0'
const SAIL_SHADE = '#f1dfb8'
const HORIZON = 62
/** ふね の ゆか(こども が すわる ところ)と ふなべり の たかさ */
const FLOOR = 90
const RAIL = 82

/** ふね の いちを 時間から。こいで すこし、ほ を あげて ぐんと */
function boatX(t: number): number {
  const rowed = mix(t, PADDLE, PADDLE_END, START_X, MID_X, easeInOut)
  const sailed = mix(t, HOISTED - 0.4, GLIDE_END, MID_X, END_X, easeInOut)
  return t < HOISTED - 0.4 ? rowed : sailed
}

/** ふね が すすんだ ぶん(きし・なみ が うしろへ ながれる ものさし) */
function travelled(t: number): number {
  return boatX(t) - START_X
}

/** 空・うみ・とおくの くも と お日さま */
function SeaBackdrop({ t }: SceneProps) {
  const far = travelled(t)
  return (
    <>
      <rect x="-2" y="-2" width="113" height={HORIZON + 4} fill="#cfeaff" />
      <rect x="-2" y="40" width="113" height={HORIZON - 36} fill="#e3f3ff" opacity="0.7" />
      <Sun t={t} x={97} y={16} r={5.6} />
      <Clouds t={t} at={[[78, 30, 1.6], [30, 52, 1.3]]} speed={0.7} />
      {/* うみ: そらと の さかい(すいへいせん)から したへ */}
      <rect x="-2" y={HORIZON} width="113" height={50} fill={SEA} />
      <rect x="-2" y={HORIZON} width="113" height="3" fill={SEA_DEEP} opacity="0.6" />
      {/* とおくの しま(ふねが すすむと ゆっくり うしろへ) */}
      <path d={`M${88 - far * 0.3} ${HORIZON} Q${96 - far * 0.3} ${HORIZON - 7} ${106 - far * 0.3} ${HORIZON} Z`} fill="#8bbf9b" />
    </>
  )
}

/** うみの なみの すじ。ふねが すすむと うしろ(左)へ ながれる */
function Ripples({ t }: SceneProps) {
  const shift = travelled(t) * 1.6
  const rows: readonly (readonly [number, number])[] = [
    [70, 8], [76, 30], [82, 52], [98, 74], [100, 14], [104, 40], [106, 90], [72, 96], [92, 100],
  ]
  return (
    <>
      {rows.map(([y, x], i) => {
        const cx = (((x - shift + wave(t, 2.6, i) * 1.5) % 120) + 120) % 120 - 6
        return <path key={i} d={`M${cx - 4} ${y} q2 -1.6 4 0 q2 1.6 4 0`} fill="none" stroke={SEA_FOAM} strokeWidth="1" strokeLinecap="round" opacity="0.8" />
      })}
    </>
  )
}

/** きし: すなはま・こやと、うちよせる なみ(3画目)・しぶき(1・2画目) */
function Shore({ t }: SceneProps) {
  const away = travelled(t) * 3.2
  const swell = span(t, 0, 0.5, easeOut)
  // きしに ぶつかった なみの しぶき。しばらく とんで おちる
  const spray = during(t, 0.5, 2.6, 0.5)
  const rise = easeOut(span(t, 0.5, 1.2))
  return (
    <Layer x={-away}>
      <path d="M-30 66 Q-4 66 6 74 Q16 82 12 96 Q9 104 12 112 L-30 112 Z" fill="#f2dfae" />
      <path d="M-30 66 Q-8 62 2 66 L2 72 L-30 72 Z" fill="#8fcf88" />
      <rect x="-12" y="52" width="14" height="10" fill="#f6efe2" />
      <path d="M-14 53 L-5 44 L4 53 Z" fill="#d86a5a" />
      <rect x="-9" y="56" width="4" height="6" fill="#8c5b3c" />
      {/* 3画目: なみの もりあがり(あわ) */}
      <Layer opacity={swell}>
        <Bone char={CHAR} n={3} color={SEA_FOAM} width={4.2} />
        <Bone char={CHAR} n={3} color={SEA} width={2} />
      </Layer>
      {/* 1・2画目: しぶき の しずく */}
      <Layer opacity={spray} y={(1 - rise) * 14}>
        <Bone char={CHAR} n={1} color={SEA_DEEP} width={4.2} />
        <Bone char={CHAR} n={2} color={SEA_DEEP} width={4.2} />
        <Bone char={CHAR} n={1} color={SEA_FOAM} width={2.2} />
        <Bone char={CHAR} n={2} color={SEA_FOAM} width={2.2} />
      </Layer>
    </Layer>
  )
}

/** かいを こぐ ときの ようす(0〜1 の くりかえし) */
function stroke(t: number): number {
  return wave(t, 1.3)
}

/** ほ(帆)・はしら。ほ は ひきあげられる ほど 上へ のぼる。ふねの うごきと いっしょに よこへ */
function Mast({ t, bx }: { readonly t: number; readonly bx: number }) {
  const hoist = span(t, HOIST, HOISTED, easeInOut)
  const puff = span(t, HOISTED - 0.2, HOISTED + 0.6, backOut)
  const flap = wave(t, 0.5)
  return (
    <Layer x={bx - END_X}>
      <Bone char={CHAR} n={7} color={PALETTE.bark} width={2.6} />
      {/* はしらの てっぺんの 小さな はた */}
      <path d={`M67 15.4 l${9 + flap * 1.2} ${-0.6 + flap * 0.9} l${-1 + flap * 0.5} 3.2 l${-8 - flap * 0.7} 0.6 Z`} fill="#e8625a" />
      {/* ほ: ひきあげる ほど のぼる。ふくらむと まんなか が まえへ */}
      <Layer y={(1 - hoist) * 24} opacity={hoist > 0 ? 1 : 0}>
        <path
          d={`M47 38.6 L90.4 38.6 Q${92 + puff * 2.4} 48 90 58 Q${68 + puff * 2} ${60.4 + puff * 1.4} 47 58.4 Z`}
          fill={SAIL}
        />
        <path d={`M67.5 38.6 L67.5 59.2 L47 58.4 L47 38.6 Z`} fill={SAIL_SHADE} opacity="0.55" />
        <Bone char={CHAR} n={4} color={PALETTE.barkDark} width={1.5} />
        <Bone char={CHAR} n={5} color={PALETTE.barkDark} width={1.5} />
        <Bone char={CHAR} n={6} color={PALETTE.barkDark} width={1.5} />
      </Layer>
    </Layer>
  )
}

/** ふねの そこ(うしろがわ)と、ふなべり(まえがわ)。こどもは この あいだに すわる */
function HullBack({ bx }: { readonly bx: number }) {
  return (
    <>
      <path d={`M${bx - 26} ${RAIL} L${bx + 27} ${RAIL} Q${bx + 22} 94 ${bx + 10} 95 L${bx - 12} 95 Q${bx - 24} 94 ${bx - 26} ${RAIL} Z`} fill={HULL_DARK} />
      {/* こどもが こしかける いた */}
      <rect x={bx - 22} y={FLOOR - 3} width="20" height="2.4" rx="1" fill="#a86a43" />
    </>
  )
}

function HullFront({ t, bx }: { readonly t: number; readonly bx: number }) {
  const bob = wave(t, 1.9) * 0.5
  return (
    <Layer y={bob}>
      <path d={`M${bx - 27} ${RAIL - 1.5} L${bx + 30} ${RAIL - 4.5} Q${bx + 24} 94 ${bx + 10} 95.6 L${bx - 12} 95.6 Q${bx - 25} 94 ${bx - 27} ${RAIL - 1.5} Z`} fill={HULL} />
      <path d={`M${bx - 26.6} ${RAIL + 2.2} L${bx + 29} ${RAIL - 0.8} L${bx + 28.4} ${RAIL + 2} L${bx - 26.2} ${RAIL + 5} Z`} fill={HULL_STRIPE} />
      <circle cx={bx + 14} cy={RAIL + 9} r="1.4" fill={HULL_DARK} />
      <circle cx={bx - 2} cy={RAIL + 9.4} r="1.4" fill={HULL_DARK} />
    </Layer>
  )
}

/** ふねの まわりの みず(はしの したを かくす)と、うしろに ひく あわ */
function Water({ t, bx }: { readonly t: number; readonly bx: number }) {
  const speed = span(t, PADDLE, PADDLE + 0.6) * (t < HOISTED - 0.4 ? 0.5 : 1)
  const wake = Math.max(0, speed)
  return (
    <>
      <path d={`M${bx - 36} 89 q4 -1.8 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 L${bx + 36} 102 L${bx - 36} 102 Z`} fill={SEA} opacity="0.9" />
      <g opacity={0.9 * wake}>
        <path d={`M${bx - 26} 91 Q${bx - 38} 92.5 ${bx - 46 - wake * 6} 94 Q${bx - 38} 95.4 ${bx - 24} 94.6 Z`} fill={SEA_FOAM} />
        <circle cx={bx - 34 - wake * 2} cy="92" r="1.2" fill={SEA_FOAM} />
        <circle cx={bx - 42} cy="95.2" r="0.9" fill={SEA_FOAM} />
      </g>
    </>
  )
}

/** こどもの かっこう(すわって かいを こぐ → なわを ひく → ひとやすみ) */
function Boy({ t, bx }: { readonly t: number; readonly bx: number }) {
  const px = bx - 11
  const s = stroke(t)
  const rowing = t >= PADDLE - 0.2 && t < PADDLE_END + 0.3
  const hoisting = t >= HOIST - 0.2 && t < HOISTED
  const base = posture('sitFloor', 'right')
  const pullPhase = Math.abs(wave(t, 0.8))
  // かい: ひじを まげのばし しながら、みずを うしろへ かく
  const hand: readonly [number, number] = [px + 8 + s * 2.4, 76 + Math.max(0, -s) * 2.4]
  const tip: readonly [number, number] = [hand[0] + 9 - s * 8, 92.6]
  const rope: readonly [number, number] = [px + 7, 70 + pullPhase * 9]
  const resting = !rowing && !hoisting
  const look = span(t, GLIDE_END - 0.6, GLIDE_END + 0.4)
  const face: Expression = t < PADDLE ? 'worried' : t < HOIST ? 'strain' : t < HOISTED + 0.6 ? 'strain' : t < GLIDE_END - 0.4 ? 'smile' : 'joy'
  const pose = rowing
    ? { ...base, leftArm: { to: hand }, rightArm: { to: [hand[0] - 1, hand[1] + 1.2] as const }, torso: -6 + s * 6 }
    : hoisting
      ? { ...base, leftArm: { to: rope }, rightArm: { to: [rope[0] - 1.2, rope[1] + 1.4] as const }, torso: 2 }
      : { ...base, leftArm: { swing: 32 - look * 70, bend: 28 }, rightArm: { swing: 28 - look * 150, bend: 24 }, torso: -4, head: -look * 6 }
  return (
    <Person
      x={px}
      y={FLOOR}
      build="child"
      height={44}
      facing="right"
      look={LOOKS.boy}
      face={face}
      pose={pose}
      tools={rowing ? { left: { kind: 'stick', tip } } : undefined}
      lift={0}
      held={undefined}
      hairSway={resting ? wave(t, 0.9) * 6 : 0}
    />
  )
}

/** かいの はね(みず に つかる はば の ひろい ぶぶん) */
function PaddleBlade({ t, bx }: { readonly t: number; readonly bx: number }) {
  const rowing = t >= PADDLE - 0.2 && t < PADDLE_END + 0.3
  if (!rowing) return null
  const px = bx - 11
  const s = stroke(t)
  const hx = px + 8 + s * 2.4
  const tx = hx + 9 - s * 8
  const splash = Math.abs(s)
  return (
    <>
      <path d={`M${hx} ${76 + Math.max(0, -s) * 2.4} L${tx} 93.6`} stroke="#a86a43" strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx={tx} cy="93.6" rx="3.4" ry="1.5" fill="#c58a5a" transform={`rotate(${-12 - s * 10} ${tx} 93.6)`} />
      <path d={`M${tx - 4} 92 q1.4 -3 3 -3.4 M${tx + 3.4} 92 q1.2 -2.2 2.6 -2.4`} fill="none" stroke={SEA_FOAM} strokeWidth="0.8" strokeLinecap="round" opacity={splash} />
    </>
  )
}

/** ほ を あげる とき の、はしらの なわ(てっぺん → 子の 手) */
function Halyard({ t, bx }: { readonly t: number; readonly bx: number }) {
  const hoisting = t >= HOIST - 0.2 && t < HOISTED + 0.1
  if (!hoisting) return null
  const rope: readonly [number, number] = [bx - 11 + 7, 70 + Math.abs(wave(t, 0.8)) * 9]
  return <path d={`M${bx - 0.8} 40 L${rope[0]} ${rope[1]}`} fill="none" stroke="#a88a5c" strokeWidth="0.7" strokeLinecap="round" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const bx = boatX(t)
  const gust = during(t, HOIST + 0.3, GLIDE_END, 0.4)
  const gull = span(t, 4.6, 8.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <SeaBackdrop t={t} />
        <Ripples t={t} />
        <Shore t={t} />
        <Wind t={t} x={4} y={44} show={gust} dir={1} reach={26} />
        <Mast t={t} bx={bx} />
        <HullBack bx={bx} />
        <Halyard t={t} bx={bx} />
        <Boy t={t} bx={bx} />
        <HullFront t={t} bx={bx} />
        <Water t={t} bx={bx} />
        <PaddleBlade t={t} bx={bx} />
        <Sweat t={t} x={bx - 8} y={63} show={during(t, PADDLE + 0.6, PADDLE_END, 0.3)} />
        {gull > 0 ? <Bird x={108 - gull * 52} y={26 + Math.sin(gull * 9) * 3 + gull * 6} t={t} flying facing="left" size={0.9} /> : null}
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
    { at: 0, label: 'きしの なみ。子が ふねに のっている', sound: 'pop' },
    { at: PADDLE, label: 'かいを こいで きしを はなれる' },
    { at: HOIST, label: 'ほを あげる', sound: 'pop' },
    { at: HOISTED + 0.6, label: 'すいすい うみの まんなかへ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '沖 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
