/*
 * 肺(はい): 大きく いきを すうと、むねの なかで 肺が ふくらむ。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(月)  … 左がわに 立つ 子の からだ(むね の まわり)
 *   5・6画目       … 上から ふいてくる あさの かぜ(いき の もと)
 *   7画目(丨)     … むね の 中の 左の 肺 の ふち
 *   8画目(コ)     … むね の 中の 右の 肺 の ふち(うえ・みぎ・した)
 *   9画目(丨)     … 肺 の あいだ を 通る 気管(のど から むね へ)
 *   (むね の 中は、子の むね から ひろがる まるい「のぞき窓」に 見せる)
 *
 * ながれ
 *   はしって つかれた 子が、あせを かいて あるいてくる → 立ち止まって 正面を むく
 *   → ひんやり した かぜ が ふいてきて「はっ」→ 目を とじて、りょうてを ひろげ、大きく いきを すう
 *   → むね の のぞき窓 の中で、左右の 肺 が ぷっくり ふくらむ → 「ふぅ」と にっこり
 *   → ほね が ひかって、絵が うすくなり、字「肺」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flower, LOOKS, mixLimb, Notice, Person, personRig, Sweat, turnAround, walk, Wind, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '肺'

/** くぎり の時間(秒) */
const WALK = 0.5
const TURN = 2.5
/** かぜ が ふいてきて、「はっ」と 気づく */
const BREEZE = 3.0
/** いきを すいはじめる(うでを ひろげる・目を とじる) */
const INHALE = 3.8
/** すいおわって、肺 が いっぱいに なる */
const FULL = 5.5
const INK = 6.8
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96
const KID_X = 28
const KID_HEIGHT = 44

/** むね の のぞき窓(まるい 窓)の まんなか と 半径。肺 は この まんなか に ある */
const WINDOW: readonly [number, number] = [70, 60]
const WINDOW_R = 30

/** 子の 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: Expression } {
  const walking = walk(t, { from: KID_X - 46, to: KID_X, start: WALK, end: TURN - 0.1, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const open = span(t, INHALE, FULL - 0.4, easeInOut)
  // うで は ぶらん → りょうて を 大きく ひろげて いきを すう(正面 では + が 外がわ)
  const hang = { swing: 6, bend: 6 }
  const wide = { swing: 78, bend: 8 }
  const resting: PersonPose = {
    leftArm: mixLimb(hang, wide, open),
    rightArm: mixLimb(hang, wide, open),
    torso: 0,
    head: -6 * open + (t < INHALE ? 4 : 0),
  }
  const pose = t < TURN ? { ...walking.pose, torso: 6, head: 8 } : resting
  const face: Expression = t < BREEZE - 0.4 ? 'worried' : t < INHALE - 0.2 ? 'surprised' : t < FULL + 0.2 ? 'closed' : 'joy'
  return { ...walking, ...(t < TURN ? {} : turn), y: GROUND, pose, face }
}

/** 空気 の つぶ。はじめ(a)→ まがって → おわり(b)へ すすむ とちゅう の 点(2次の ベジェ) */
function bezier(a: readonly [number, number], c: readonly [number, number], b: readonly [number, number], p: number): readonly [number, number] {
  const q = 1 - p
  return [q * q * a[0] + 2 * q * p * c[0] + p * p * b[0], q * q * a[1] + 2 * q * p * c[1] + p * p * b[1]]
}

/** すう いき: 空の ほうから 子の くち へ、しろい つぶ が ながれてくる */
function Inflow({ t, mouth }: { readonly t: number; readonly mouth: readonly [number, number] }) {
  const show = during(t, INHALE, FULL + 0.3, 0.25)
  if (show <= 0) return null
  const lanes = [-4, 0, 4]
  return (
    <g opacity={show} fill="#ffffff" stroke="#bcdcf0" strokeWidth="0.35">
      {lanes.map((lane, i) =>
        [0, 0.2, 0.4, 0.6, 0.8].map((offset) => {
          const p = (((t - INHALE) * 0.55 + offset + i * 0.07) % 1 + 1) % 1
          const [x, y] = bezier([102, 24 + lane * 1.5], [60, 6 + lane * 2], [mouth[0] + 3, mouth[1] + lane * 0.4], p)
          return <circle key={`${i}-${offset}`} cx={x} cy={y} r={1.2 + (1 - p) * 0.8} opacity={Math.sin(p * Math.PI) * 0.9} />
        }),
      )}
    </g>
  )
}

/** むね の のぞき窓 の 中の 肺。すう と 左右 ぷっくり ふくらむ */
function LungWindow({ t, chest }: { readonly t: number; readonly chest: readonly [number, number] }) {
  const pop = Math.max(0, span(t, INHALE - 0.2, INHALE + 0.35, backOut))
  if (pop <= 0) return null
  // 肺 の おおきさ: すうほど 大きく(さいごは 7・8画目の ふち に ほぼ ぴったり)
  const swell = 0.8 + 0.2 * span(t, INHALE + 0.2, FULL, easeInOut)
  const [wx, wy] = WINDOW
  // 子の むね から 窓 へ のびる ふきだし の さき
  const angle = Math.atan2(chest[1] - wy, chest[0] - wx)
  const tipA = [wx + Math.cos(angle - 0.3) * WINDOW_R, wy + Math.sin(angle - 0.3) * WINDOW_R]
  const tipB = [wx + Math.cos(angle + 0.3) * WINDOW_R, wy + Math.sin(angle + 0.3) * WINDOW_R]
  return (
    <Layer scale={pop} origin={[wx, wy]}>
      <defs>
        <clipPath id="lung-window">
          <circle cx={wx} cy={wy} r={WINDOW_R} />
        </clipPath>
      </defs>
      <path d={`M${chest[0]} ${chest[1]} L${tipA[0].toFixed(2)} ${tipA[1].toFixed(2)} L${tipB[0].toFixed(2)} ${tipB[1].toFixed(2)} Z`} fill="#ffffff" opacity="0.92" />
      <circle cx={chest[0]} cy={chest[1]} r="2.6" fill="#ffffff" opacity="0.92" />
      <circle cx={wx} cy={wy} r={WINDOW_R + 1.6} fill="#ffffff" opacity="0.95" />
      <circle cx={wx} cy={wy} r={WINDOW_R} fill="#fde8d4" />
      <g clipPath="url(#lung-window)">
        {/* むね の ほね(あばら)。うっすら */}
        <path d="M46 52 Q70 40 94 52 M44 62 Q70 50 96 62 M46 72 Q70 60 94 72 M50 82 Q70 70 90 82" fill="none" stroke="#f3cfae" strokeWidth="1.6" strokeLinecap="round" />
        {/* 気管: 9画目 の うえ の ぶぶん(のど から 肺 の まんなか まで) */}
        <rect x="68.8" y="30" width="3.4" height="21" rx="1.7" fill="#f7d9e0" />
        <Layer scale={swell} origin={[70.5, 62]}>
          {/* 左の 肺(画面の ひだり)と 右の 肺 */}
          <path d="M69 50 C65 46 55 46 52 54 C50 62 51 72 57 74 C62 76 69 75 69 70 Z" fill="#f2a0a8" />
          <path d="M72 50 C76 46 86 46 89 54 C91 62 90 72 84 74 C79 76 72 75 72 70 Z" fill="#f2a0a8" />
          {/* 肺 の かげ(下がわ)と、気管支 */}
          <path d="M55 70 C57 74 63 75 68 73 L69 70 Z M73 70 L73 73 C78 75 83 74 86 71 Z" fill="#e07f8c" />
          <path d="M70.5 48 Q64 51 60 58 M70.5 48 Q77 51 82 58 M64 55 Q62 62 62 68 M77 55 Q79 62 79 68" fill="none" stroke="#fbd6dc" strokeWidth="1" strokeLinecap="round" />
        </Layer>
      </g>
    </Layer>
  )
}

/** すいおわって、「ふぅ」と ちいさく はく いき */
function Puff({ t, mouth }: { readonly t: number; readonly mouth: readonly [number, number] }) {
  const show = during(t, FULL + 0.3, INK + 0.3, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#ffffff" stroke="#bcdcf0" strokeWidth="0.35">
      {[0, 0.3, 0.6].map((offset) => {
        const p = (((t - FULL) * 0.9 + offset) % 1 + 1) % 1
        return <circle key={offset} cx={mouth[0] - 4 - p * 9} cy={mouth[1] + 2 - p * 3} r={1.3 + p * 2} opacity={(1 - p) * 0.95} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const mouth: readonly [number, number] = [head[0], head[1] + headR * 0.45]
  const chest: readonly [number, number] = [head[0], head[1] + headR * 2.2]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* あさの はな。かぜ に ゆれる */}
        <Flower x={92} y={97} color="#f48fb1" grow={span(t, 0.1, 0.6)} sway={mix(t, BREEZE, BREEZE + 0.6, 0, 1)} />
        <Flower x={103} y={96} color="#ffd24a" grow={span(t, 0.2, 0.7)} sway={mix(t, BREEZE, BREEZE + 0.6, 0, 1)} />
        <Wind t={t} x={100} y={18} dir={-1} reach={36} show={during(t, BREEZE - 0.2, FULL, 0.3)} />
        <LungWindow t={t} chest={chest} />
        <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.girl} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, WALK + 0.3, TURN + 0.6, 0.2)} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, BREEZE + 0.1, BREEZE + 0.8, 0.15)} />
        <Inflow t={t} mouth={mouth} />
        <Puff t={t} mouth={mouth} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.55, 0.2) * 0.85} />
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
    { at: 0, label: 'つかれた 子が あるいてくる', sound: 'pop' },
    { at: BREEZE, label: 'ひんやり した かぜ。「はっ」', sound: 'pop' },
    { at: INHALE, label: '大きく いきを すうと、むね の 中で 肺が ふくらむ' },
    { at: FULL, label: 'ふぅ。すっきり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '肺 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
