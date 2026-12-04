/*
 * 短(みじかい): 子どもが、やと まめを ならべて くらべる。どっちも ちょっぴり みじかい。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(矢) … 左に ななめに ささった 矢。うしろ がわ の はね(羽)・やがら・地面に さす ところ
 *   6画目        … 右の だい(高坏)の 一ばん 上の おぼん(まめを のせる)
 *   7〜9画目     … だいの まるい うつわ(まめ いり)
 *   10〜12画目   … だいの あし と、ひろい ざぶとん(土台)
 *   (子どもは まんなか。人の 画は ない ので、子どもの 体は 字に 重ならなくて よい)
 *
 * ながれ
 *   矢が 地面に とすっと ささり、まめの だいが 立つ
 *   → 子どもが あるいてきて まんなかで こちらを むく
 *   → 左の 矢、右の まめ を 見くらべて「?」(ふしぎ)
 *   → 両手で 矢と まめ を さして、「どっちも ちょっぴり みじかい!」と 手を ちかづけて にっこり
 *   → ほね が ひかり、絵が うすくなって 字「短」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。矢・だい・まめ は この場面で 描く(部品が ない)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, Question, shade, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '短'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const TURN = 3.0
/** 矢を 見る → まめを 見る */
const LOOK_ARROW = 3.2
const LOOK_BEAN = 4.0
const POINT = 4.9
const CLOSE = 5.7
const INK = 6.7
const DONE = 9.8
const DURATION = 10.6

const GROUND = 96
const KID_X = 42
const KID_HEIGHT = 44

type Pt = readonly [number, number]

/* ───── 矢: 地面に ななめに ささる(さきは 土の中、うしろに 羽) ───── */
const ARROW_TIP: Pt = [11.5, GROUND]
const ARROW_NOCK: Pt = [33, 38]
const ARROW_LEN = Math.hypot(ARROW_NOCK[0] - ARROW_TIP[0], ARROW_NOCK[1] - ARROW_TIP[1])
/** 矢の むき(さき → うしろ)と、それに 直角な むき */
const ARROW_DIR: Pt = [(ARROW_NOCK[0] - ARROW_TIP[0]) / ARROW_LEN, (ARROW_NOCK[1] - ARROW_TIP[1]) / ARROW_LEN]
const ARROW_SIDE: Pt = [-ARROW_DIR[1], ARROW_DIR[0]]

/** 矢の 上の点(うしろ から d だけ さき の ほう、よこ に w だけ) */
function onArrow(d: number, w: number): string {
  const x = ARROW_NOCK[0] - ARROW_DIR[0] * d + ARROW_SIDE[0] * w
  const y = ARROW_NOCK[1] - ARROW_DIR[1] * d + ARROW_SIDE[1] * w
  return `${x.toFixed(2)} ${y.toFixed(2)}`
}

function Arrow({ t }: SceneProps) {
  // 上から とすっと ささる。ささった ときに ほんの すこし ゆれる
  const drop = span(t, 0.1, 0.55, easeOut)
  const settle = Math.sin(span(t, 0.55, 1.2) * Math.PI * 3) * (1 - span(t, 0.55, 1.2)) * 1.6
  if (drop <= 0) return null
  return (
    <>
      <Layer y={-(1 - drop) * 70} rotate={settle} origin={[ARROW_TIP[0], ARROW_TIP[1]]} opacity={span(t, 0.1, 0.2)}>
        <line x1={ARROW_TIP[0]} y1={ARROW_TIP[1]} x2={ARROW_NOCK[0]} y2={ARROW_NOCK[1]} stroke={PALETTE.bark} strokeWidth="2" strokeLinecap="round" />
        {/* かるい かげ(1だん) */}
        <line x1={ARROW_TIP[0] + 0.5} y1={ARROW_TIP[1]} x2={ARROW_NOCK[0] + 0.5} y2={ARROW_NOCK[1]} stroke={PALETTE.barkDark} strokeWidth="0.6" opacity="0.5" />
        {/* 羽: うしろ がわに 2まい(うすい 赤 と こい 赤) */}
        <path d={`M${onArrow(1.5, 0)} L${onArrow(0, 5.5)} L${onArrow(8, 5.5)} L${onArrow(13, 0)} Z`} fill="#e5463b" />
        <path d={`M${onArrow(1.5, 0)} L${onArrow(0, -5.5)} L${onArrow(8, -5.5)} L${onArrow(13, 0)} Z`} fill="#c93a31" />
        <path d={`M${onArrow(5, 0)} L${onArrow(12, 0)}`} stroke="#ffffff" strokeWidth="0.5" opacity="0.5" fill="none" />
        <circle cx={ARROW_NOCK[0]} cy={ARROW_NOCK[1]} r="1.3" fill={PALETTE.barkDark} />
      </Layer>
      <Dust x={ARROW_TIP[0]} y={ARROW_TIP[1] - 1} p={span(t, 0.5, 1.1)} />
    </>
  )
}

/* ───── まめの だい(高坏): おぼん・うつわ・あし・土台 ───── */
const WOOD = '#b98657'
const WOOD_LIGHT = '#d3a373'
const BEAN = '#e8c46a'
const BEAN_DARK = '#c99a3c'

/** おぼんに のせた まめ(おく の 列 ほど 上) */
const BEANS: readonly (readonly [number, number, number])[] = [
  [60.5, 20.2, 12], [65.5, 20.4, -8], [70.5, 20.2, 15], [75.5, 20.4, -12], [80.5, 20.2, 8],
  [63, 16.2, -10], [68, 16, 10], [73, 16.2, -6], [78, 16, 14],
  [66, 12, 6], [71, 11.8, -12], [76, 12, 10],
]

function Bean({ x, y, tilt }: { readonly x: number; readonly y: number; readonly tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <ellipse cx="0" cy="0" rx="2.6" ry="1.8" fill={BEAN} />
      <path d="M-1.6 0.5 Q0 1.6 1.7 0.4" fill="none" stroke={BEAN_DARK} strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

function Stand({ t }: SceneProps) {
  const rise = span(t, 0.45, 1.05, backOut)
  const beans = span(t, 0.9, 1.4)
  return (
    <Layer scaleY={rise} scaleX={0.7 + 0.3 * Math.min(1, rise)} origin={[72.5, 90]} opacity={span(t, 0.45, 0.6)}>
      <ellipse cx="72.5" cy="91" rx="29" ry="2.4" fill="#000000" opacity="0.1" />
      {/* 土台(12画目) */}
      <rect x="45" y="86" width="55" height="4.6" rx="2" fill={shade(WOOD, 0.18)} />
      {/* あし(10・11画目): うつわの 下で ハの字に ひらく 土台 */}
      <path d="M64 57 L81 57 L89 87 L56 87 Z" fill={WOOD} />
      <path d="M69.5 57 L75.5 57 L77 87 L68 87 Z" fill={WOOD_LIGHT} />
      {/* うつわ(7・8・9画目) */}
      <path d="M55 40 Q55 37 58 37 L83 37 Q86.5 37 86.5 41 L86 53 Q85.5 58 80 58 L61 58 Q55.5 58 55.5 53 Z" fill={WOOD_LIGHT} />
      <path d="M55.5 49 L86.3 49" stroke={WOOD} strokeWidth="1.2" />
      {/* 柱 で つながった おぼん(6画目) */}
      <rect x="67.5" y="25" width="10" height="13" fill={WOOD_LIGHT} />
      <rect x="52" y="22" width="38" height="3.8" rx="1.8" fill={WOOD} />
      <Layer scale={beans} origin={[71, 22]}>
        {BEANS.map(([x, y, tilt]) => <Bean key={`${x}-${y}`} x={x} y={y} tilt={tilt} />)}
      </Layer>
    </Layer>
  )
}

/** まめを ねらって、すずめが おぼんの はしに とまる。ちゅん と 首を かしげる */
function Sparrow({ t }: SceneProps) {
  const arrive = span(t, 1.4, 2.2, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const hop = landed ? Math.max(0, wave(t, 0.9)) * 0.9 : 0
  const x = 126 - arrive * 36
  const y = 4 + arrive * 14.6 - Math.sin(arrive * Math.PI) * 6 - hop
  return <Bird x={x} y={y} t={t} flying={!landed} facing="left" color="#a8743f" dark="#7d5230" />
}

/* ───── 子ども ───── */

/** 矢を さす 手と、だいを さす 手(まっすぐ のばして、さきを 向ける) */
const POINT_ARROW: Limb = { to: [26, 62] }
const POINT_STAND: Limb = { to: [60, 62] }
/** さいごに 手を ちかづけて「これくらい」(ちょっぴり) */
const CLOSE_RIGHT: Limb = { to: [38.5, 70], depth: 12 }
const CLOSE_LEFT: Limb = { to: [45.5, 70], depth: 12 }
const HANG: Limb = { swing: 4, bend: 8 }

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 85, to: KID_X, start: ARRIVE, end: TURN - 0.05, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.4 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const point = span(t, POINT, POINT + 0.4, easeInOut)
  const close = span(t, CLOSE, CLOSE + 0.45, easeInOut)
  // 右手(画面の 左)は 矢、左手(画面の 右)は まめ。そのあと 手を ちかづける
  const rightArm = mixLimb(mixLimb(HANG, POINT_ARROW, point), CLOSE_RIGHT, close)
  const leftArm = mixLimb(mixLimb(HANG, POINT_STAND, point), CLOSE_LEFT, close)
  // 見くらべる: 矢 → まめ。さいごに 正面
  const lookArrow = span(t, LOOK_ARROW, LOOK_ARROW + 0.3, easeInOut)
  const lookBean = span(t, LOOK_BEAN, LOOK_BEAN + 0.3, easeInOut)
  const lookFront = span(t, CLOSE, CLOSE + 0.3, easeInOut)
  const gaze = (-1 * lookArrow + 2 * lookBean) * (1 - lookFront) // 0 → -1 → +1 → 0
  const tilt = wave(t, 0.9) * 4 * during(t, LOOK_ARROW, POINT, 0.2)
  const face = t >= CLOSE ? 'smile' : t >= POINT ? 'surprised' : t >= LOOK_ARROW ? 'worried' : 'normal'
  return {
    ...walking,
    ...turn,
    y: GROUND,
    look: LOOKS.boy,
    face,
    gaze: Math.max(-1, Math.min(1, gaze)),
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.1),
    lift: Math.sin(close * Math.PI) * 1.4,
    pose: t < TURN ? walking.pose : { leftArm, rightArm, head: tilt - close * 3, torso: 0 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Arrow t={t} />
        <Stand t={t} />
        <Sparrow t={t} />
        <Person {...kid} />
        <Question x={head[0] + 9} y={head[1] - 12} show={during(t, LOOK_ARROW, POINT, 0.25)} t={t} />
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
    { at: 0, label: '矢が ささり、まめの だいが 立つ', sound: 'pop' },
    { at: ARRIVE, label: '子どもが あるいてくる' },
    { at: LOOK_ARROW, label: '矢と まめを 見くらべる', sound: 'pop' },
    { at: POINT, label: '両手で 矢と まめを さす' },
    { at: CLOSE, label: 'どっちも ちょっぴり。みじかい!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '短 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
