/*
 * 洋(おおきな うみ): 大きな ふねで、ひろい 海を わたる。(氵 = みず・波、羊 = ふね の ほばしら と 帆)
 *
 * ほね(画と絵の対応)
 *   1・2画目(氵の 2つの てん)… ふねの へさきで はねあがった 水しぶき の しずく
 *   3画目(氵の はね)           … へさきに ぶつかって もりあがる 大きな 波
 *   4・5画目(羊の つの)        … ふねの まわりを とぶ 2わの かもめ の とぶ 道すじ
 *   6・7・8画目(羊の よこ)     … ほばしら に わたした 3本の よこげた(帆を つるす 木)
 *   9画目(羊の たて)           … ほばしら
 *
 * ながれ
 *   子どもが ふねの 上から 海を 見わたす(どこまでも 水 ばかりで ちょっと ふあん)
 *   → 波を こえて すすむ ふね。しぶきが あがる
 *   → かもめが とんで きて、子どもは 「うみは ひろいな!」と にっこり
 *   → ほね が ひかって、絵が うすくなり、字「洋」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, LOOKS, mixLimb, PALETTE, Person, personRig, Sun, Sweat, Notice, type PersonPose } from '../sceneFigures'

const CHAR = '洋'

/** くぎり の時間(秒) */
const SPRAY = 2.4
const GULLS = 4.0
const CHEER = 5.2
const INK = 6.3
const DONE = 9.3
const DURATION = 10

/** 海の 水面(ふねは ここに うかぶ) */
const SEA = 82
/** ふねの かんぱん の たかさ と 子どもの 場所 */
const DECK = 85
const KID_X = 35.5
const KID_HEIGHT = 44
/** 帆の いろ */
const SAIL = '#fbf6ea'
const SAIL_SHADE = '#e4dac4'

/** ふね の ゆれ。字になる まえに ぴたっと とまる */
function bob(t: number): { readonly dy: number; readonly tilt: number } {
  const calm = 1 - span(t, INK - 0.7, INK - 0.1)
  return { dy: wave(t, 2.6) * 1.1 * calm, tilt: wave(t, 2.6, 0.25) * 1.6 * calm }
}

/** うしろの空と 海 */
function SeaAndSky({ t }: SceneProps) {
  const drift = (t * 6) % 24
  return (
    <>
      <rect x="-2" y="-2" width="113" height="113" fill="#bfe6ff" />
      <rect x="-2" y="40" width="113" height="45" fill="#d6f0ff" opacity="0.8" />
      <Sun t={t} x={92} y={14} r={6} />
      <Clouds t={t} at={[[18, 12, 1], [60, 20, 0.8]]} speed={1.2} />
      {/* とおくの 水平線 */}
      <rect x="-2" y={SEA - 4} width="113" height="40" fill={PALETTE.water} />
      <rect x="-2" y={SEA - 4} width="113" height="1.6" fill={PALETTE.waterLight} opacity="0.7" />
      {/* ながれる 波の すじ(ふねが すすむ ので 右から 左へ) */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${130 - drift - i * 24} ${SEA + 5 + (i % 2) * 7} q4 -2.4 8 0 t8 0`} fill="none" stroke={PALETTE.waterLight} strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <path key={`b${i}`} d={`M${116 - drift - i * 24 - 10} ${SEA + 15 + (i % 2) * 5} q4 -2.4 8 0 t8 0`} fill="none" stroke={PALETTE.waterDark} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      ))}
    </>
  )
}

/** 帆: 2まいの よこ長の 帆。風を はらんで ふくらむ(すすむ むき = 左) */
function Sails({ t }: SceneProps) {
  const puff = 2.2 + wave(t, 1.9) * 0.8
  return (
    <>
      <path d={`M45 33 L88 30 L86 48 L50 51 Q${45 - puff} 42 45 33 Z`} fill={SAIL} />
      <path d={`M50 51 L86 48 L95 68 L41 72 Q${44 - puff} 62 50 51 Z`} fill={SAIL} />
      {/* 帆の かげ(1だん) */}
      <path d="M62 31 Q60 41 63 50 L66 50 L66 31 Z M64 50 Q62 61 63 71 L66 70 L66 50 Z" fill={SAIL_SHADE} opacity="0.7" />
    </>
  )
}

/** ふね ぜんたい(船体 + ほばしら + 帆 + 子ども)。子どもを のせて ゆれる */
function Ship({ t, kid }: { readonly t: number; readonly kid: React.ReactNode }) {
  const { dy, tilt } = bob(t)
  const appear = span(t, 0, 0.6, backOut)
  return (
    <Layer y={dy + (1 - appear) * 14} rotate={tilt} origin={[62, 92]} opacity={Math.min(1, appear * 2)}>
      {/* 船体: へさき(左)が すこし 高い */}
      <path d="M22 80 Q28 87 32 89 L96 89 Q94 98 84 100 L40 100 Q30 96 26 88 Z" fill="#b5703f" />
      <path d="M22 80 Q27 86 32 89 L97 89 L98 85 L33 85 Z" fill="#d68f55" />
      <rect x="31" y="86" width="66" height="1.4" fill="#8c5330" />
      {[40, 52, 64, 76, 88].map((x) => (
        <circle key={x} cx={x} cy="94.4" r="1.7" fill="#fff3d6" stroke="#8c5330" strokeWidth="0.7" />
      ))}
      {/* ほばしら(9画目)と その てっぺん */}
      <path d="M66 34 L66 29" stroke={PALETTE.bark} strokeWidth="3" strokeLinecap="round" />
      <Bone char={CHAR} n={9} color={PALETTE.bark} width={3.4} />
      <Sails t={t} />
      {/* よこげた(6・7・8画目) */}
      {[6, 7, 8].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.barkDark} width={2.2} />
      ))}
      {/* てっぺんの はた */}
      <path d={`M66 29 L${75 + wave(t, 0.8) * 1.2} ${27 + wave(t, 0.8, 0.3)} L66 24.6 Z`} fill="#f06a5b" />
      {kid}
    </Layer>
  )
}

/** 子ども: 水の 上を 見わたす → かもめを 見て よろこぶ */
function Kid({ t }: SceneProps) {
  const base = { x: KID_X, y: DECK, build: 'child', height: KID_HEIGHT, facing: 'left' } as const
  const rig = personRig(base)
  const [hx, hy] = rig.world.head
  // 手を ひたいに かざして とおくを 見る → かもめへ 手を ふる
  const look = span(t, 0.6, 1.2, easeInOut) * (1 - span(t, GULLS + 0.4, GULLS + 0.9))
  const wave2 = wave(t, 0.5) * 10
  const cheer = span(t, GULLS + 0.5, CHEER, easeOut)
  const shade = { to: [hx - 5.5, hy - 2.5] } as const
  const hang = { swing: 4, bend: 6 }
  const high = { swing: 150 + wave2, bend: 18 }
  const rightArm = mixLimb(mixLimb(hang, shade, look), high, cheer)
  const sway = wave(t, 2.6) * 2
  const pose: PersonPose = {
    rightArm,
    leftArm: mixLimb(hang, { swing: 30, bend: 10 }, cheer),
    torso: sway * 0.4 - cheer * 2,
    head: mix(t, 0.4, 1.4, 0, -4) + (cheer > 0 ? -cheer * 4 : 0),
    leftLeg: { swing: -2, bend: 0 },
    rightLeg: { swing: 3, bend: 0 },
  }
  const face = t < GULLS - 0.3 ? 'worried' : t < GULLS + 0.5 ? 'surprised' : 'joy'
  const gazeY = t < GULLS ? 0 : -0.8
  return (
    <>
      <Person {...base} look={LOOKS.boy} face={face} gazeY={gazeY} lift={cheer * Math.abs(wave(t, 0.5)) * 1.2} pose={pose} />
      <Sweat t={t} x={hx + 5} y={hy - 4} show={during(t, 1.4, GULLS - 0.3, 0.3)} />
      <Notice x={hx - 3} y={hy - 11} r={3} show={during(t, GULLS - 0.3, GULLS + 0.5, 0.15)} />
    </>
  )
}

/** へさきで もりあがる 大きな 波(3画目)と、はねあがる しずく(1・2画目) */
function BowWave({ t }: SceneProps) {
  const rise = span(t, SPRAY - 0.5, SPRAY + 0.5, backOut)
  // 波は ふねの へさきの すこし 手前から もりあがる
  const swell = Math.max(0, rise)
  const drop1 = span(t, SPRAY + 0.35, SPRAY + 0.95, easeOut)
  const drop2 = span(t, SPRAY + 0.55, SPRAY + 1.15, easeOut)
  const hold = 1 - span(t, INK - 0.1, INK)
  return (
    <Layer opacity={hold}>
      <Layer scale={swell} origin={[12, 90]}>
        {/* 波の かたまり(水の もりあがり)。ふねの うしろ に ある */}
        <path d="M6 93 Q14 91 17 85 Q25 72 33 64 Q31 78 38 92 Z" fill={PALETTE.waterDark} />
        <Bone char={CHAR} n={3} color={PALETTE.waterLight} width={3.4} />
      </Layer>
      {[
        { n: 1, k: drop1, cx: 26, cy: 20 },
        { n: 2, k: drop2, cx: 21, cy: 43 },
      ].map(({ n, k, cx, cy }) => (
        <Layer key={n} scale={k} origin={[cx, cy]}>
          <Bone char={CHAR} n={n} color={PALETTE.waterLight} width={4.2} />
          <Bone char={CHAR} n={n} color={PALETTE.water} width={2.2} />
        </Layer>
      ))}
    </Layer>
  )
}

/** かもめ 2わ: 右から とんで きて、つの(4・5画目)の 道すじを まう */
function Gulls({ t }: SceneProps) {
  const a = span(t, GULLS - 0.4, GULLS + 1.4, easeOut)
  const b = span(t, GULLS - 0.1, GULLS + 1.6, easeOut)
  if (a <= 0) return null
  const flap = INK - 0.2
  const hold = 1 - span(t, flap, flap + 0.4)
  // 4画目: (47.9,14.3) → (55.8,25.2) / 5画目: (83.4,11.8) → (72.7,27.6) の あたり に おちつく
  const ax = 118 - a * 62 + wave(t, 1.5) * 1.5
  const ay = 8 + a * 14 + Math.sin(a * Math.PI) * -4
  const bx = 125 - b * 44 + wave(t, 1.7) * 1.5
  const by = 6 + b * 16 + Math.sin(b * Math.PI) * -4
  return (
    <g opacity={hold}>
      <Bird x={ax} y={ay} t={t} flying facing="left" size={1.1} color="#ffffff" dark="#c9d3df" />
      <Bird x={bx} y={by} t={t + 0.1} flying facing="left" size={0.9} color="#ffffff" dark="#c9d3df" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <SeaAndSky t={t} />
        <BowWave t={t} />
        <Ship t={t} kid={<Kid t={t} />} />
        <Gulls t={t} />
        {/* ふねの てまえの 波(船底を かくす) */}
        <path d={`M-2 ${SEA + 15} Q8 ${SEA + 12.4 + wave(t, 2) * 1} 18 ${SEA + 15} T38 ${SEA + 15} T58 ${SEA + 15} T78 ${SEA + 15} T98 ${SEA + 15} T118 ${SEA + 15} L118 112 L-2 112 Z`} fill={PALETTE.water} />
        <path d={`M-2 ${SEA + 15} Q8 ${SEA + 12.4 + wave(t, 2) * 1} 18 ${SEA + 15} T38 ${SEA + 15} T58 ${SEA + 15} T78 ${SEA + 15} T98 ${SEA + 15} T118 ${SEA + 15}`} fill="none" stroke={PALETTE.waterLight} strokeWidth="1.2" />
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
    { at: 0, label: '大きな ふねが うみに うかぶ', sound: 'pop' },
    { at: 0.6, label: '子どもが とおくを 見わたす' },
    { at: SPRAY, label: '波を こえて しぶきが あがる', sound: 'pop' },
    { at: GULLS, label: 'かもめが とんで きた!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '洋 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
