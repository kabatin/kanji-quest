/*
 * 血(ち): おさらの うえに、あかい しずくが ぽとん。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … おちてくる しずく の とおり道(ゆびさき から おさらへ、ななめに ひかる)
 *   2・3画目   … おさら の ふち と がわ(おさらの 左がわ と ふち)
 *   4・5画目   … おさら の 中の ふくらみ(うつわ の かげ の すじ)
 *   6画目(一)  … おさら を のせた 木の だい(いた)
 *
 * ながれ
 *   おさらが のった だいが でてくる → 子が ゆびを おさえて あるいてくる(ゆびを ひっかいた。かなしい顔)
 *   → ゆびさき を おさらの うえに かざす → あかい しずくが ふくらんで ぽとん
 *   → おさらに あかい しずくが ひとつ、ひろがる(子は びっくり)→ 「ち が でただけ」と ほっとして にっこり
 *   → ほね が ひかって、絵が うすくなり、字「血」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, turnAround, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '血'

/** くぎり の時間(秒) */
const TABLE = 0.9
const WALK_END = 2.7
/** ゆびを おさらの うえへ */
const RAISE = 3.1
/** しずくが ふくらむ・おちる・ひろがる */
const SWELL = 3.8
const FALL = 5.0
const SPLASH = 5.32
const RELIEF = 6.6
const INK = 7.7
const DONE = 11.2
const DURATION = 12

const BLOOD = '#e2364d'
const BLOOD_DARK = '#b8243a'
const GROUND = 96
/** 子の 場所(こし の x)。おさらの みぎ がわ に たつ */
const KID_X = 94
const KID_HEIGHT = 60
/** しずくが おちる x(おさらの みぎ よりの うえ) */
const LAND_X = 74
/** ゆびさき を かざす 場所(おさらの まんなか の すこし うえ) */
const FINGER_GOAL: readonly [number, number] = [LAND_X, 43]
/** おさら の ふち(だ円)の まんなか と おおきさ */
const RIM = { cx: 54, cy: 50, rx: 27, ry: 4.2 }
/** しずくが おちる x と、おさらの ふちの 面に ついた y */
const LAND_Y = 52

/** だい(6画目) と おさら */
function Table({ t }: SceneProps) {
  const rise = span(t, 0, TABLE, backOut)
  const dish = span(t, 0.3, TABLE + 0.2, backOut)
  return (
    <>
      <ellipse cx="54" cy="98" rx={44 * rise} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} origin={[54, 98]}>
        {/* だい の あし */}
        <rect x="16" y="86" width="5" height="12" rx="1.2" fill={PALETTE.barkDark} />
        <rect x="88" y="86" width="5" height="12" rx="1.2" fill={PALETTE.barkDark} />
        {/* だい の いた(6画目) */}
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={5} />
      </Layer>
      <Layer scale={dish} origin={[54, 84]}>
        <Dish t={t} />
      </Layer>
    </>
  )
}

/** おさら(まるい うつわ)。ふち が 3画目、ふくらみ が 4・5画目 のあたり */
function Dish({ t }: SceneProps) {
  // しずくが ついた あと、あかい 水たまり が ひろがる
  const pool = span(t, SPLASH, SPLASH + 0.9, easeOut)
  const ripple = span(t, SPLASH, SPLASH + 1.1)
  return (
    <>
      {/* うつわ の からだ(ふち から そこ へ すぼまる) */}
      <path d="M26 49.5 Q27 70 33 80 Q36 83.4 42 83.4 L66 83.4 Q72 83.4 75 80 Q81 70 81.5 48.6 Z" fill="#f4efe6" />
      <path d="M66 83.4 Q72 83.4 75 80 Q81 70 81.5 48.6 L72 49 Q71 70 66 83.4 Z" fill="#d9d1c4" />
      {/* もよう の すじ(4・5画目 の あたり) */}
      <path d="M44.5 56 Q45 70 45.6 80" fill="none" stroke="#d9d1c4" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M62.6 56 Q62.4 70 61.8 80" fill="none" stroke="#d9d1c4" strokeWidth="1.2" strokeLinecap="round" />
      {/* ふち の うえの 面(うえから すこし 見える) */}
      <ellipse cx={RIM.cx} cy={RIM.cy} rx={RIM.rx + 1} ry={RIM.ry + 0.8} fill="#fffaf0" />
      <ellipse cx={RIM.cx} cy={RIM.cy + 0.5} rx={RIM.rx - 3} ry={RIM.ry - 1} fill="#e8e0d2" />
      {/* あかい しずく の あと */}
      <ellipse cx={LAND_X} cy={LAND_Y - 0.6} rx={7 * pool} ry={2.1 * pool} fill={BLOOD} />
      <ellipse cx={LAND_X - 1} cy={LAND_Y - 1} rx={4 * pool} ry={0.9 * pool} fill={BLOOD_DARK} opacity="0.5" />
      {ripple > 0 && ripple < 1 && <ellipse cx={LAND_X} cy={LAND_Y - 0.6} rx={3 + ripple * 9} ry={1 + ripple * 2.6} fill="none" stroke="#ffffff" strokeWidth="0.7" opacity={(1 - ripple) * 0.8} />}
      {/* おさら の ひかり */}
      <path d="M31 60 Q32 68 35 74" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
    </>
  )
}

/** 子の 場所と かっこう。あるいてきて、ゆびを おさらの うえへ かざす */
function kidAt(t: number): Placement & { readonly face: Expression } {
  const walking = walk(t, { from: 140, to: KID_X, start: TABLE + 0.2, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const arrived = t >= WALK_END
  const raise = span(t, RAISE, SWELL, easeInOut)
  const lower = span(t, RELIEF + 0.2, RELIEF + 1.0, easeInOut)
  // ひっかいた ゆび(てまえの うで =子が ひだり むき の とき みぎ)を おさらの うえへ
  const hang = { swing: 6, bend: 14 }
  const finger = mixLimb(hang, { to: FINGER_GOAL }, raise * (1 - lower))
  const pose = arrived
    ? { rightArm: finger, leftArm: { swing: 4, bend: 10 }, torso: 0, head: -4 * raise * (1 - lower) }
    : { ...walking.pose, torso: 4, head: 8 }
  const face: Expression = t < RAISE ? 'sad' : t < SPLASH ? 'worried' : t < RELIEF ? 'surprised' : 'smile'
  return { ...walking, ...(arrived ? turnAround(t, WALK_END, 'left', 'left') : {}), y: GROUND, facing: 'left', pose, face }
}

/** ゆびの さき から ふくらんで おちる しずく。ゆびの きず も ほんの すこし あか */
function Drop({ t, tip }: { readonly t: number; readonly tip: readonly [number, number] }) {
  const swell = span(t, SWELL, FALL, easeInOut)
  if (swell <= 0 || t >= SPLASH) return null
  const fall = span(t, FALL, SPLASH, easeIn)
  const r = 0.4 + 1.7 * swell
  const x = tip[0]
  const y = tip[1] + 1.4 + r * 0.8 + fall * (LAND_Y - tip[1] - 2.6)
  // しずく の かたち(うえが とがる)
  const d = `M${x} ${y - r * 1.9} Q${x + r * 1.1} ${y - r * 0.2} ${x + r * 0.9} ${y + r * 0.2} A${r * 0.95} ${r * 0.95} 0 1 1 ${x - r * 0.9} ${y + r * 0.2} Q${x - r * 1.1} ${y - r * 0.2} ${x} ${y - r * 1.9} Z`
  return (
    <>
      <path d={d} fill={BLOOD} />
      <ellipse cx={x - r * 0.35} cy={y + r * 0.1} rx={r * 0.22} ry={r * 0.38} fill="#ffffff" opacity="0.6" />
    </>
  )
}

/** おちる しずく が はねる ちいさな つぶ */
function Splash({ t }: SceneProps) {
  const p = span(t, SPLASH, SPLASH + 0.5, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill={BLOOD} opacity={1 - p}>
      {[-1, 1].map((s) => (
        <circle key={s} cx={LAND_X + s * (3 + p * 6)} cy={LAND_Y - 1 - Math.sin(p * Math.PI) * 5} r={0.9 - p * 0.4} />
      ))}
    </g>
  )
}

/** ほっとした 子の ため息(「ふう」) */
function Relief({ t, head }: { readonly t: number; readonly head: readonly [number, number] }) {
  const show = during(t, RELIEF, RELIEF + 1.2, 0.2)
  return <Sigh x={head[0] - 7} y={head[1] + 5} p={span(t, RELIEF, RELIEF + 1.2, easeOut)} show={show} dir={-1} />
}

/** ちいさな にぎやかし: とんでいく ちょうちょ */
function Cloud1({ t }: SceneProps) {
  const x = 10 + ((t * 5) % 120)
  const y = 20 + Math.sin(t * 1.6) * 3
  return <ellipse cx={x} cy={y} rx="5" ry="2" fill="#ffffff" opacity="0.7" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: KID_HEIGHT })
  const tip = rig.world.arms.right.end
  const head = rig.world.head
  // しずくの とおり道 を 1画目の ななめの すじ で 見せる(おちる ころ だけ)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Cloud1 t={t} />
        <Table t={t} />
        <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.girl} gaze={0} />
        <Drop t={t} tip={[tip[0], tip[1]]} />
        <Splash t={t} />
        <Relief t={t} head={head} />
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
    { at: 0, label: 'おさらを のせた だいが でてくる', sound: 'pop' },
    { at: TABLE + 0.2, label: 'ゆびを ひっかいた 子が あるいてくる' },
    { at: RAISE, label: 'ゆびを おさらの うえへ' },
    { at: FALL, label: 'あかい しずくが ぽとん', sound: 'pop' },
    { at: RELIEF, label: 'ほっと にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '血 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
