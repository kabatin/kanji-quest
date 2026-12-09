/*
 * 装(よそおう): はっぴょうかいの ひ、わかものが りっぱな いしょう を きて、びしっと きまる。
 *
 * ほね(画と絵の対応)
 *   1画目       … 左の いしょうかけ(ハンガーラック)の はしら
 *   2・3画目    … ラックの うでと、さきの まるい かぎ(3画目の かぎに マントが かかる)
 *   4画目       … ぶたいの カーテンレール(あかい カーテンの かざりが さがる)
 *   5画目       … ぶたいの 上から さがる スポットライトの ひも
 *   6画目       … ガーランド(小さな はた を つないだ ひも)
 *   7画目       … わかものの むね(マントの とめがね・くび の下)
 *   8画目       … 「びしっ」と 左右に ひろげた りょううで(かた の たかさ で よこ)
 *   9・12画目   … マントの ひろがった ふち(左右 ななめ下へ)
 *   10・11画目  … マントの ひだ
 *
 * ながれ
 *   ぶたいの うら。ラックと カーテンが できる
 *   → きんちょう した わかものが、そわそわ あせ を かきながら あるいてくる
 *   → ラックに かかった まっかな マントに 気づいて、手を のばして とる
 *   → マントを はおると 服が きらっと かわる。ひろい 場所へ あるいて、くるっと 正面を むく
 *   → スポットライトが ついて、りょううでを ひろげて びしっと きまる(顔は 大よろこび)
 *   → ほね が ひかって、絵が うすくなり、字「装」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。マント・ラック・カーテン・ライト・紙ふぶき は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, PALETTE, Person, personRig, Room, Sweat, turnAround, walk, Notice, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '装'

/** くぎり の時間(秒) */
const ENTER_FROM = 0.7
const ENTER_TO = 2.5
const REACH_FROM = 2.55
const GRAB = 3.2
const WEAR = 3.9
const TURN_RIGHT = 3.95
const STRUT_FROM = 4.4
const STRUT_TO = 5.1
const TURN_FRONT = 5.1
const POSE = 5.55
const INK = 6.7
const DONE = 9.9
const DURATION = 10.6

const GROUND = 98
const HEIGHT = 54
/** 正面で たつ x(うで が 8画目に のる)と、いしょう を とる ときの x */
const CENTER_X = 54.5
const GRAB_X = 44
/** かた の たかさ(うで が 8画目の たかさ に なる) */
const SHOULDER_Y = 56

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── 色 ───── */
const CAPE = '#d94a4a'
const CAPE_DARK = '#b13a3e'
const GOLD = '#f2b632'
const WOOD = PALETTE.furniture
const WOOD_DARK = PALETTE.furnitureDark
const FLAGS = ['#e8534a', '#f4c542', '#4f9be0', '#59b88a'] as const

/** マント の 形(えりもと が 0,0。したへ 40、はば ±30 まで ひろがる) */
const CAPE_SHAPE = 'M-6 0 Q-8 18 -30 39 Q-20 43 -10 40.5 Q0 44 10 40.5 Q20 43 30 39 Q8 18 6 0 Z'
const CAPE_FOLDS = 'M-3 6 Q-8 24 -17 40 M3 6 Q8 24 17 40'

/* ───── ぶたいの うら(ラック・カーテン・ライト・ガーランド) ───── */

/** 左の いしょうかけ。はしら が 1画目、うで が 2・3画目 */
function Rack({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.65, backOut)
  return (
    <Layer scaleY={grow} origin={[40.5, 98]}>
      <ellipse cx="40.5" cy="98" rx={9} ry="1.8" fill="#000000" opacity="0.12" />
      <path d="M40.5 51 V96" stroke={WOOD} strokeWidth="3" strokeLinecap="round" />
      <path d="M33.5 97.5 H47.5" stroke={WOOD_DARK} strokeWidth="2.4" strokeLinecap="round" />
      <Bone char={CHAR} n={1} color={WOOD} width={3} />
      <Bone char={CHAR} n={2} color={WOOD} width={2.2} />
      <Bone char={CHAR} n={3} color={WOOD} width={2.2} />
      {/* うでの つけね と かぎ(まるい さき) */}
      <path d="M31.6 26.8 L40.5 25 M34.1 38 L40.5 36.5" stroke={WOOD} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="23" cy="19.4" r="1.9" fill={WOOD_DARK} />
      <circle cx="21" cy="45.1" r="1.9" fill={WOOD_DARK} />
    </Layer>
  )
}

/** 4画目 カーテンレール、そこに さがる あかい かざり、5画目の ひもと スポットライト、6画目の ガーランド */
function StageTop({ t }: SceneProps) {
  const grow = span(t, 0.35, 0.85, backOut)
  return (
    <Layer scale={grow} origin={[69, 26]}>
      <path d={`M49 26 H89 V30 ${Array.from({ length: 8 }, () => 'q-2.5 3.4 -5 0').join(' ')} Z`} fill={CAPE} />
      <path d={`M49 27.5 H89`} stroke={CAPE_DARK} strokeWidth="1.2" opacity="0.6" />
      <Bone char={CHAR} n={4} color={GOLD} width={2.1} />
      <circle cx="49.2" cy="26.9" r="1.9" fill={GOLD} />
      <circle cx="89" cy="24" r="1.9" fill={GOLD} />
      {/* ガーランド: 6画目の ひも に 小さな はた */}
      <Bone char={CHAR} n={6} color={WOOD_DARK} width={0.8} />
      {FLAGS.concat(FLAGS).map((c, i) => {
        const x = 54 + i * 4.4
        return <path key={`${x}-${i}`} d={`M${x} 42.6 l2.1 0 l-1.05 3.8 Z`} fill={c} transform={`translate(0 ${(x - 54) * -0.06})`} />
      })}
      {/* スポットライト: 5画目の ひも で つるす */}
      <Bone char={CHAR} n={5} color="#5b4a3c" width={0.9} />
      <path d="M64.4 42 L66.2 35.6 H69.2 L71 42 Z" fill="#4a4f66" />
      <ellipse cx="67.7" cy="42" rx="3.3" ry="1" fill="#2f3345" />
      <ellipse cx="67.7" cy="42.3" rx="2.2" ry="0.7" fill={GOLD} opacity={0.4 + 0.6 * span(t, 4.9, 5.3)} />
    </Layer>
  )
}

/** スポットライト の ひかり(ライト から 人の ほうへ ひろがる) */
function Beam({ t }: SceneProps) {
  const on = span(t, 4.9, 5.35) * (0.9 + wave(t, 0.5) * 0.1)
  if (on <= 0) return null
  return (
    <>
      <path d="M65 43 L69.8 43 L82 98 L38 98 Z" fill="#fff6c8" opacity={0.42 * on} />
      <path d="M66 43 L69 43 L74 98 L48 98 Z" fill="#fffbe0" opacity={0.36 * on} />
      <ellipse cx="55" cy="98.4" rx="19" ry="2.4" fill="#fff6c8" opacity={0.5 * on} />
    </>
  )
}

/* ───── マント ───── */

type FacingKey = 'left' | 'right' | 'front' | 'back'
type CapeSpot = { readonly x: number; readonly y: number; readonly sx: number; readonly sy: number; readonly rot: number }

/** ラックの かぎ に かかった マント。かぎ(25, 45)から 下へ さがる */
const CAPE_HUNG: CapeSpot = { x: 25, y: 45.5, sx: 0.36, sy: 0.6, rot: 0 }

/** きている マント。人の えりもと に つく。よこむき では 細く うしろへ 流れ、正面 では ひろがる */
function wornCape(x: number, facing: FacingKey, squash: number, y: number): CapeSpot {
  const front = facing === 'front' ? Math.max(0.28, squash) : 0.28
  const behind = facing === 'left' ? 1 : facing === 'right' ? -1 : 0
  return { x: x + behind * 3.4 * (1 - front), y, sx: front, sy: 1, rot: behind * -3 * (1 - front) }
}

function CapeShape({ spot, flutter }: { readonly spot: CapeSpot; readonly flutter: number }) {
  return (
    <Layer x={spot.x} y={spot.y} scaleX={spot.sx} scaleY={spot.sy} rotate={spot.rot + flutter} origin={[0, 0]}>
      <path d={CAPE_SHAPE} fill={CAPE} />
      <path d={CAPE_FOLDS} fill="none" stroke={CAPE_DARK} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M-30 39 Q-20 43 -10 40.5 Q0 44 10 40.5 Q20 43 30 39" fill="none" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" />
    </Layer>
  )
}

/* ───── わかもの ───── */

const PLAIN = LOOKS.student
/** いしょう を きた すがた(こんいろ の ふく に あかい マント) */
const DRESSED = { ...LOOKS.student, top: '#2f4a8a', bottom: '#2b2f4f', sleeves: 'long' } as const
const HANG: Limb = { swing: 4, bend: 8 }
/** りょううで を ひろげる(かた の たかさ で よこ。手先が 8画目の 線に のる) */
const SPREAD: Limb = { swing: 92, bend: 4 }
/** マント に とどく 手 の ばしょ */
const CAPE_HAND: Pt = [27.5, 50.5]

type Man = PersonProps & { readonly squash: number }

function manAt(t: number): Man {
  const enter = walk(t, { from: 128, to: GRAB_X, start: ENTER_FROM, end: ENTER_TO, build: 'teen', height: HEIGHT, step: HEIGHT * 0.4, armSwing: 14 })
  const strut = walk(t, { from: GRAB_X, to: CENTER_X, start: STRUT_FROM, end: STRUT_TO, build: 'teen', height: HEIGHT, armSwing: 14 })
  const reach = mixLimb(mixLimb(HANG, { to: CAPE_HAND }, span(t, REACH_FROM, GRAB, easeInOut)), HANG, span(t, GRAB + 0.1, WEAR, easeInOut))
  const dressed = t >= WEAR
  const look = dressed ? DRESSED : PLAIN
  if (t < TURN_RIGHT) {
    const pose = t < REACH_FROM ? { ...enter.pose, torso: 5, head: 6 } : { ...enter.pose, rightArm: reach, torso: 3 * span(t, REACH_FROM, GRAB), head: -4 }
    const face = t < REACH_FROM ? 'worried' : t < GRAB ? 'surprised' : 'smile'
    return { ...enter, y: GROUND, look, face, pose, squash: 1 }
  }
  if (t < TURN_FRONT) {
    const turn = turnAround(t, TURN_RIGHT, 'left', 'right')
    const pose = { ...strut.pose, torso: -1, head: -3 }
    return { ...strut, ...turn, y: GROUND, look, face: 'smile', pose }
  }
  const turn = turnAround(t, TURN_FRONT, 'right', 'front')
  const k = span(t, POSE, POSE + 0.35, easeOut)
  const arms = mixLimb(HANG, SPREAD, k)
  return {
    x: CENTER_X,
    y: GROUND,
    build: 'teen',
    height: HEIGHT,
    ...turn,
    look,
    face: t >= POSE ? 'joy' : 'smile',
    gazeY: -0.3 * span(t, POSE, POSE + 0.3),
    pose: { leftArm: arms, rightArm: arms, torso: 0, head: 0 },
  }
}

/* ───── にぎやかし ───── */

/** きらん(4つの とがった ほし) */
function Twinkle({ x, y, size, show, rot = 0 }: { readonly x: number; readonly y: number; readonly size: number; readonly show: number; readonly rot?: number }) {
  if (show <= 0) return null
  const s = size * show
  return <path d={`M0 ${-s} Q${s * 0.18} ${-s * 0.18} ${s} 0 Q${s * 0.18} ${s * 0.18} 0 ${s} Q${-s * 0.18} ${s * 0.18} ${-s} 0 Q${-s * 0.18} ${-s * 0.18} 0 ${-s} Z`} fill="#fff4b0" stroke={GOLD} strokeWidth="0.4" transform={`translate(${x} ${y}) rotate(${rot})`} />
}

/** 紙ふぶき: 「びしっ」と きまった とき、上から ひらひら おちてくる */
function Confetti({ t }: SceneProps) {
  const colors = ['#e8534a', '#f4c542', '#4f9be0', '#59b88a', '#f08fb0']
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => {
        const start = POSE - 0.1 + (i % 5) * 0.12
        const p = span(t, start, start + 2.4)
        if (p <= 0 || p >= 1) return null
        const x = 10 + ((i * 37) % 89) + Math.sin(p * 7 + i) * 3
        const y = -2 + p * 100
        return <rect key={i} x="-1" y="-0.6" width="2" height="1.2" fill={colors[i % colors.length]} opacity={1 - p * 0.4} transform={`translate(${x} ${y}) rotate(${Math.sin(p * 8 + i) * 70 + i * 25})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const man = manAt(t)
  const rig = personRig(man)
  const head = rig.world.head
  // マント: かぎ に かかって いる → 手に とられて とんでくる → 肩に のる
  const worn = wornCape(man.x ?? CENTER_X, man.facing ?? 'front', man.squash ?? 1, SHOULDER_Y)
  const taken = span(t, GRAB, WEAR, easeInOut)
  const moving = t < WEAR ? { x: lerp(CAPE_HUNG.x, worn.x, taken), y: lerp(CAPE_HUNG.y, worn.y, taken) - Math.sin(taken * Math.PI) * 5, sx: lerp(CAPE_HUNG.sx, worn.sx, taken), sy: lerp(CAPE_HUNG.sy, worn.sy, taken), rot: lerp(CAPE_HUNG.rot, worn.rot, taken) + Math.sin(taken * Math.PI) * 18 } : worn
  const flutter = t >= WEAR ? wave(t, 1.3) * 1.2 : wave(t, 2.2) * 1.5 * (1 - taken)
  const flash = during(t, WEAR - 0.1, WEAR + 0.55, 0.18)
  const glint = during(t, 1.4, REACH_FROM + 0.6, 0.3)
  const pose = span(t, POSE, POSE + 0.2)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={null} />
        <Rack t={t} />
        <StageTop t={t} />
        <Beam t={t} />
        <Twinkle x={CAPE_HUNG.x + 2.5} y={55} size={2.8} show={glint * (0.6 + 0.4 * Math.abs(wave(t, 0.6)))} rot={wave(t, 1) * 20} />
        {/* マント は 人の うしろ に 着ている(かぎ に かかって いる あいだも おなじ そうさ) */}
        <Layer opacity={span(t, 0.3, 0.6)}>
          <CapeShape spot={moving} flutter={flutter} />
        </Layer>
        <Person {...man} />
        <Sweat t={t} x={head[0] + 5} y={head[1] - 4} show={during(t, ENTER_FROM + 0.6, ENTER_TO + 0.3, 0.2)} dir={1} />
        <Notice x={head[0]} y={head[1] - 4} r={4.5} show={during(t, REACH_FROM - 0.1, REACH_FROM + 0.5, 0.1)} dir={-1} />
        {/* いしょう を きた しゅんかん の ぴかっ */}
        <g opacity={flash} stroke="#fff4b0" strokeWidth="1.2" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d={`M${worn.x + Math.cos((a * Math.PI) / 180) * 13} ${60 + Math.sin((a * Math.PI) / 180) * 13} l${Math.cos((a * Math.PI) / 180) * 5} ${Math.sin((a * Math.PI) / 180) * 5}`} />
          ))}
        </g>
        <Twinkle x={30} y={64} size={3.6} show={pose * (0.7 + 0.3 * wave(t, 0.7))} rot={10} />
        <Twinkle x={80} y={70} size={3} show={pose * (0.7 + 0.3 * wave(t + 0.3, 0.7))} rot={-8} />
        <Twinkle x={58} y={40} size={2.4} show={pose * 0.9} rot={20} />
        <Confetti t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'ぶたいの うらに ラックと カーテンが できる', sound: 'pop' },
    { at: ENTER_FROM, label: 'きんちょう した わかものが あるいてくる' },
    { at: REACH_FROM, label: 'まっかな マントに 気づいて 手を のばす', sound: 'pop' },
    { at: WEAR, label: 'マントを はおると いしょうに なる', sound: 'pop' },
    { at: POSE, label: 'スポットライト! びしっと きまる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '装 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
