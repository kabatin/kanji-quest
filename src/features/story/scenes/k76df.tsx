/*
 * 盟(ちかう): あかるい お日さまの 下、お皿を かこんで ふたりが ずっと なかま だと ちかう。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日) … 空の 左の お日さま(まるい 日 を 字の「日」の 場所に おく)
 *   5〜8画目(月) … 空の 右の 月(昼の 白い 月。字の「月」の 場所に おく)
 *   9画目        … おそなえ だいの 左の あし
 *   10画目       … だいの 上の いた と 右の あし(上に お皿が のる)
 *   11・12画目   … だいの まんなかの 2本の いた
 *   13画目       … だいの 下の ながい ふみいた
 *
 * ながれ
 *   朝。お日さまが のぼり、お皿の のった だいが できる
 *   → 女の子が こまった顔で あるいてくる(ひとりぼっちで ふあん)。男の子も はんたいから あるいてくる
 *   → 男の子が 先に お皿の ふちに 手を のせて「いっしょに」とさそう
 *   → 女の子も おそるおそる 手を のせ、にっこり。ふたりの 顔が ぱっと 明るくなる(ハートが ふわり)
 *   → ほね が ひかって、絵が うすくなり、字「盟」が のこる
 *
 * 人は Person。あるきは walk。手を お皿の ふちへ のばす うで は { to } で 点を 指定する。
 * お日さまは Sun、月・お皿・だい は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Person, Sun, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '盟'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const ARRIVE = 2.8
/** 男の子が 先に 手を のばす */
const BOY_REACH = 3.2
const GIRL_REACH = 4.0
const JOY = 4.9
const INK = 6.2
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_HEIGHT = 44
/** ふたりの 立つ x(こし)。だい の 両がわ */
const GIRL_X = 22
const BOY_X = 88

/** お皿の ふち(手を のせる ところ) */
const RIM_Y = 66
const GIRL_HAND: readonly [number, number] = [38.5, RIM_Y]
const BOY_HAND: readonly [number, number] = [71.5, RIM_Y]
const DISH_X = 55
const TABLE_WOOD = '#b98757'
const WOOD_DARK = '#9a6c40'
const SWEET = ['#fff3f0', '#f7b6c8', '#e9f2d0'] as const

/** 空の 左の お日さま(4画目までの「日」の まんなか) */
const SUN_AT: readonly [number, number] = [35.5, 36]
const SUN_R = 11.5
/** 空の 右の 月(「月」の まんなか) */
const MOON_AT: readonly [number, number] = [74.5, 35]
const MOON_R = 12

/** 昼の 空に うかぶ 白い 月 */
function DayMoon({ t }: SceneProps) {
  const show = span(t, 0.3, 1.2)
  const [cx, cy] = MOON_AT
  const bob = wave(t, 4) * 0.5
  return (
    <g opacity={show * 0.95} transform={`translate(0 ${bob})`}>
      <circle cx={cx} cy={cy} r={MOON_R + 2.2} fill="#ffffff" opacity="0.35" />
      <path
        d={`M${cx + 3} ${cy - MOON_R} A${MOON_R} ${MOON_R} 0 1 0 ${cx + 3} ${cy + MOON_R} A${MOON_R * 0.78} ${MOON_R * 0.92} 0 1 1 ${cx + 3} ${cy - MOON_R} Z`}
        fill="#fff8d8"
      />
      <circle cx={cx - 5.5} cy={cy + 1.5} r="1.3" fill="#f0e6b4" />
      <circle cx={cx - 3.5} cy={cy + 6} r="1" fill="#f0e6b4" />
    </g>
  )
}

/** おそなえ だい。9〜13画目を 木の いた として 使う(あし と いた と 下の ふみいた) */
function Altar({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.9, backOut)
  return (
    <Layer scaleY={Math.max(0.001, grow)} scaleX={0.7 + 0.3 * Math.min(1, grow)} origin={[55, 96]}>
      <ellipse cx="56" cy="95.4" rx="44" ry="2.6" fill="#000000" opacity="0.1" />
      {/* だい の うしろの 面 */}
      <rect x="29.5" y="72" width="51" height="19" rx="1" fill={WOOD_DARK} />
      {[11, 12, 13].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={TABLE_WOOD} width={n === 13 ? 3.2 : n === 10 ? 4 : 3} />
      ))}
      {/* 左右の あし は まっすぐ(9画目・10画目の 右がわ の いち) */}
      <rect x="28.6" y="70" width="3.2" height="21.5" rx="1.2" fill={TABLE_WOOD} />
      <rect x="78.2" y="70" width="3.2" height="21.5" rx="1.2" fill={TABLE_WOOD} />
      {/* うえの いた は まっすぐ ひろい いた に して、お皿が のる ところを たいらに する */}
      <rect x="28" y="68.2" width="54" height="4.2" rx="1.4" fill={TABLE_WOOD} />
    </Layer>
  )
}

/** お皿 と おかし。お皿は だい の 上の いたに のる */
function Dish({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0.6, 1.3, backOut))
  const glow = during(t, JOY - 0.1, INK, 0.3)
  return (
    <Layer scale={pop} origin={[DISH_X, 69]}>
      {glow > 0 && <ellipse cx={DISH_X} cy="66" rx={22 + glow * 3} ry="8" fill="#fff3b0" opacity={glow * 0.55} />}
      {SWEET.map((c, i) => (
        <circle key={c} cx={DISH_X - 8 + i * 8} cy={64.6 - (i === 1 ? 1 : 0)} r="3.9" fill={c} stroke="#d9a7a0" strokeWidth="0.4" />
      ))}
      <path d={`M${DISH_X - 17.5} 66.6 Q${DISH_X} 62 ${DISH_X + 17.5} 66.6 Q${DISH_X + 15} 70 ${DISH_X} 70 Q${DISH_X - 15} 70 ${DISH_X - 17.5} 66.6 Z`} fill="#8fc4ea" />
      <path d={`M${DISH_X - 17.5} 66.6 Q${DISH_X} 70.6 ${DISH_X + 17.5} 66.6 Q${DISH_X + 15} 71.4 ${DISH_X} 71.4 Q${DISH_X - 15} 71.4 ${DISH_X - 17.5} 66.6 Z`} fill="#5ea3d6" />
      <ellipse cx={DISH_X} cy="66.6" rx="17.5" ry="2.6" fill="#d7ecfa" />
    </Layer>
  )
}

/** 女の子: 左から あるいてきて、おずおず 手を のばす */
function girlAt(t: number) {
  const w = walk(t, { from: -20, to: GIRL_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const k = span(t, GIRL_REACH, GIRL_REACH + 0.7, easeInOut)
  const reachArm = mixLimb({ swing: 3, bend: 8 }, { to: GIRL_HAND }, k)
  const pose: PersonPose = t < ARRIVE ? { ...w.pose, torso: 4, head: 8 } : { leftArm: reachArm, rightArm: { swing: 2, bend: 8 }, torso: 4 + k * 4, head: 6 - k * 8 }
  const face = t < GIRL_REACH + 0.3 ? 'worried' : t < JOY ? 'smile' : 'joy'
  return { ...w, y: GROUND, pose, face } as const
}

/** 男の子: 右から あるいてきて、先に 手を のせて さそう */
function boyAt(t: number) {
  const w = walk(t, { from: 130, to: BOY_X, start: WALK_FROM + 0.1, end: ARRIVE + 0.1, build: 'child', height: KID_HEIGHT, armSwing: 18 })
  const k = span(t, BOY_REACH, BOY_REACH + 0.6, easeInOut)
  const reachArm = mixLimb({ swing: 3, bend: 8 }, { to: BOY_HAND }, k)
  const pose: PersonPose = t < ARRIVE + 0.1 ? { ...w.pose, torso: 2, head: 4 } : { rightArm: reachArm, leftArm: { swing: 2, bend: 8 }, torso: 3 + k * 4, head: 4 - k * 6 }
  const face = t < JOY ? 'smile' : 'joy'
  return { ...w, y: GROUND, pose, face } as const
}

/** 小鳥が 空を よこぎる(にぎやかし) */
function FlyBird({ t }: SceneProps) {
  const p = span(t, 2.2, 5.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={116 - p * 126} y={10 + Math.sin(p * 6) * 2} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const girl = girlAt(t)
  const boy = boyAt(t)
  const rise = span(t, 0, 1.2, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[]} />
        <Layer y={(1 - rise) * 22} opacity={0.4 + 0.6 * rise}>
          <Sun t={t} x={SUN_AT[0]} y={SUN_AT[1]} r={SUN_R} />
        </Layer>
        <DayMoon t={t} />
        <FlyBird t={t} />
        <Altar t={t} />
        <Dish t={t} />
        <Person {...girl} look={LOOKS.girl} />
        <Person {...boy} look={LOOKS.boy} />
        <Sweat t={t} x={GIRL_X + 7} y={GROUND - KID_HEIGHT - 1} show={during(t, WALK_FROM + 0.4, ARRIVE + 0.7, 0.2)} />
        <Hearts t={t} x={DISH_X - 3} y={56} show={during(t, JOY, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'あさ。お日さまが のぼる', sound: 'pop' },
    { at: WALK_FROM, label: 'ふたりが あるいてくる' },
    { at: BOY_REACH, label: 'お皿の ふちに 手を のせる', sound: 'pop' },
    { at: JOY, label: 'ずっと なかま。にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '盟 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
