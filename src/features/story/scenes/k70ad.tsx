/*
 * 炭(すみ): 山の かまで 木を やいて、もえきらずに 黒い すみを 作る。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(山) … 山。まんなか の 高い 山(1画目)、ひだり(2画目の たて)と みぎ(3画目)の 山
 *   4画目(一)       … かまの 入口の うえに わたした 太い き(まぐさ)
 *   5画目(ノ)       … かまの ひだりがわの 石がき(ななめに おちる かべ)
 *   8・9画目        … かまに 立てかけた 2本の 大きな まき(「ハ」の 字に ひらく)
 *   6・7画目(火の 左右の 点) … まき の よこに ぺろっと のびる ほのお
 *   (「灰」の 部分 = 厂(かま)+ 火(もえる まき)。山 の 下に かまが ある)
 *
 * ながれ
 *   山が せりあがり、ふもとに かま。けむりだしが たつ
 *   → おじさんが まきを かかえて あるいてくる(おもそう)→ かまに まきを ほうりこむ
 *   → たいまつを なげて 火を つける。ほのお が もえあがり、けむりが もくもく
 *   → 「もえきらない ように」 どろの とびらを ぐっと しめる。じっと まつ
 *   → とびらを あける と、まきは まっ黒な すみに! おじさん 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「炭」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flame, holdPose, LOOKS, Mountain, mixColor, mixLimb, PALETTE, Person, personRig, posture, Sweat, walk, type Limb, type MountainShape, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '炭'

/** くぎり の時間(秒) */
const WALK_START = 0.8
const WALK_END = 2.4
/** まきを ほうりこむ(うで を ふる → 手を はなれる → かまに おちる) */
const TOSS = 2.65
const RELEASE = 2.95
const LAND = 3.4
/** たいまつ: かかげる → ふりかぶる → なげる → とんで → 火が つく */
const TORCH_UP = 3.4
const WINDUP = 3.85
const THROW = 4.05
const FLY_END = 4.5
const LIT = 4.55
/** とびら: しめる → じっと まつ → あける */
const SHUT_START = 5.4
const SHUT_END = 6.0
const OPEN_START = 7.0
const OPEN_END = 7.6
/** 大よろこび */
const CHEER = 7.7
const INK = 8.4
const DONE = 11.2
const DURATION = 11.8

const GROUND = 96
/** おじさん(こし)の x。かまの いりぐちの みぎがわ に 立つ */
const STAND_X = 91
const HEIGHT = 56

/** かまの 入口(まぐさ の 下)。ひだりの かべは 5画目の 石がき に そう */
const MOUTH = 'M27.4 47 L90 47 L90 97.5 L14 97.5 C20 87 26 76 28.4 62 C28.8 56 28.2 51 27.4 47 Z'
const CLIP_ID = 'k70ad-mouth'

const CHARCOAL = '#2c2628'
const CHARCOAL_LIGHT = '#4d4548'
const BUNDLE_AT_LAND: readonly [number, number] = [58, 86]

const HANG: Limb = { swing: 3, bend: 8 }
/** まきを ほうる とき の うで(前へ) */
const TOSS_ARM: Limb = { swing: 98, bend: 8 }
/** たいまつ の うで: かかげる・ふりかぶる・なげる */
const TORCH_ARM: Limb = { swing: 42, bend: 78 }
const WINDUP_ARM: Limb = { swing: -32, bend: 36 }
const THROW_ARM: Limb = { swing: 112, bend: 10 }
/** とびら を おす 手(とびらの みぎはし の あたり) */
const PUSH_ARM: Limb = { to: [85, 67] }

type Key = readonly [number, Limb]

/** じかん ごとの うでの かっこう を つないで うごかす */
function armAt(t: number, keys: readonly Key[]): Limb {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 0; i < keys.length - 1; i += 1) {
    const [from, a] = keys[i]
    const [to, b] = keys[i + 1]
    if (t < to) return mixLimb(a, b, span(t, from, to, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** とびら が どれだけ しまったか(0 = あいている、1 = しまった) */
const shut = (t: number) => span(t, SHUT_START, SHUT_END, easeInOut) - span(t, OPEN_START, OPEN_END, easeInOut)

/** 火の おおきさ(つく → もえる → とびらを しめて きえる) */
const fireSize = (t: number) => span(t, LIT, LIT + 0.5, backOut) * (1 - span(t, SHUT_START + 0.3, SHUT_END + 0.1))

/** おじさんの 立ち位置と かっこう(あるく は walk、まきを もつ は holdPose) */
function manAt(t: number): { readonly place: Placement; readonly face: 'worried' | 'smile' | 'strain' | 'joy'; readonly lean: number; readonly lift: number; readonly torch: boolean } {
  const w = walk(t, { from: 135, to: STAND_X, start: WALK_START, end: WALK_END, build: 'adult', height: HEIGHT, armSwing: 12 })
  const base: Placement = { ...w, y: GROUND }
  const hold = holdPose(base, 'chest', 12)
  const carrying = t < TOSS ? hold.pose : {}
  const left = armAt(t, [
    [TOSS, hold.pose.leftArm ?? HANG],
    [RELEASE, TOSS_ARM],
    [RELEASE + 0.5, HANG],
    [CHEER, HANG],
    [CHEER + 0.4, posture('banzai', 'left').leftArm ?? HANG],
  ])
  const right = armAt(t, [
    [TOSS, hold.pose.rightArm ?? HANG],
    [RELEASE, TOSS_ARM],
    [RELEASE + 0.45, HANG],
    [TORCH_UP, HANG],
    [TORCH_UP + 0.3, TORCH_ARM],
    [WINDUP, WINDUP_ARM],
    [THROW, THROW_ARM],
    [FLY_END, HANG],
    [SHUT_START, HANG],
    [SHUT_START + 0.25, PUSH_ARM],
    [SHUT_END + 0.2, PUSH_ARM],
    [SHUT_END + 0.6, HANG],
    [OPEN_START - 0.2, HANG],
    [OPEN_START, PUSH_ARM],
    [OPEN_END + 0.1, PUSH_ARM],
    [CHEER, HANG],
    [CHEER + 0.4, posture('banzai', 'left').rightArm ?? HANG],
  ])
  const pushing = (t >= SHUT_START && t < SHUT_END + 0.4) || (t >= OPEN_START - 0.2 && t < OPEN_END)
  const lean = pushing ? 5 : 0
  const cheer = span(t, CHEER, CHEER + 0.4)
  const jump = Math.abs(wave(t - CHEER, 0.5)) * 2.4 * span(t, CHEER + 0.4, CHEER + 0.5) * (t < INK ? 1 : 0)
  const walking = t < WALK_END
  const pose: PersonPose = { ...(walking ? w.pose : {}), ...carrying, leftArm: left, rightArm: right, ...(cheer > 0 ? { head: -6 * cheer } : {}), ...(pushing ? { torso: 8 } : {}) }
  const face = t < TORCH_UP ? 'worried' : t < SHUT_START ? (t < THROW + 0.2 ? 'strain' : 'smile') : t < OPEN_START ? (t < SHUT_END + 0.2 ? 'strain' : 'worried') : t < CHEER ? 'worried' : 'joy'
  return { place: { ...base, pose }, face, lean, lift: jump, torch: t >= TORCH_UP + 0.1 && t < THROW + 0.15 }
}

/** 山(1〜3画目)。高い 山を まんなかに、とおくの 山を りょうわきに */
function Peaks({ t }: SceneProps) {
  const rise = (from: number, to: number) => span(t, from, to, easeOut)
  const peak = (top: readonly [number, number], half: number): MountainShape => ({ top: [top[0], top[1]], foot: 46, half })
  return (
    <>
      <Mountain shape={peak([30, 21], 21)} rise={rise(0.1, 0.8)} far />
      <Mountain shape={peak([81, 17], 23)} rise={rise(0.05, 0.7)} far />
      <Mountain shape={peak([54, 13], 25)} rise={rise(0, 0.65)} />
    </>
  )
}

/** かまの つち(やま の ふもと の もりあがり)。てっぺんに 草 */
function Mound({ t }: SceneProps) {
  const pop = span(t, 0, 0.5, easeOut)
  return (
    <Layer scaleY={pop} origin={[54, 97]}>
      <path d="M-2 98 L-2 46 Q54 33 111 46 L111 98 Z" fill={PALETTE.soil} />
      <path d="M-2 46 Q54 33 111 46" fill="none" stroke={PALETTE.leafDark} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M-2 45 Q54 32 111 45" fill="none" stroke={PALETTE.leafLight} strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
      {/* つち の ぶち と こいし */}
      <ellipse cx="8" cy="78" rx="3" ry="1.6" fill={PALETTE.soilDark} opacity="0.5" />
      <ellipse cx="100" cy="68" rx="3.4" ry="1.8" fill={PALETTE.soilDark} opacity="0.5" />
      <ellipse cx="97" cy="82" rx="2.2" ry="1.2" fill={PALETTE.rock} />
      <rect x="-2" y="95.6" width="113" height="3" fill={PALETTE.soilDark} opacity="0.45" />
    </Layer>
  )
}

/** けむりだし(ひだりの つちの 上)と、そこから のぼる けむり */
function Chimney({ t }: SceneProps) {
  const grow = span(t, 0.3, 0.8, backOut)
  const amount = span(t, LIT, LIT + 0.7) * (1 - span(t, SHUT_END, SHUT_END + 0.6) * 0.6) * (1 - span(t, OPEN_END, OPEN_END + 1.0))
  const white = span(t, SHUT_START, SHUT_END + 0.6)
  const tone = mixColor('#6e6a72', '#f2f2f6', white)
  return (
    <>
      <Layer scaleY={grow} origin={[9, 46]}>
        <rect x="5.4" y="34.5" width="7.2" height="12" rx="1" fill={PALETTE.soilDark} />
        <rect x="4.4" y="33" width="9.2" height="3" rx="1" fill={PALETTE.rock} />
      </Layer>
      {amount > 0 &&
        [0, 0.25, 0.5, 0.75].map((offset) => {
          const p = (((t * 0.42 + offset) % 1) + 1) % 1
          const x = 9 - p * 3 + Math.sin(p * 5 + offset * 9) * 2.2
          return <circle key={offset} cx={x} cy={32 - p * 25} r={1.6 + p * 3.6} fill={tone} opacity={(1 - p) * 0.85 * amount} />
        })}
    </>
  )
}

/** 火の 粉。ほのおの うえに のぼって きえる */
function Sparks({ t, size }: { readonly t: number; readonly size: number }) {
  if (size <= 0.05) return null
  return (
    <>
      {[0, 0.31, 0.62].map((offset, i) => {
        const p = (((t * 0.9 + offset) % 1) + 1) % 1
        return <circle key={offset} cx={55 + (i - 1) * 6 + Math.sin(p * 7 + i) * 2} cy={72 - p * 20} r="0.7" fill={PALETTE.ember} opacity={(1 - p) * size} />
      })}
    </>
  )
}

/** 2本の まき(8・9画目)。もえた あとは 黒く なる */
function Logs({ t }: SceneProps) {
  const char = span(t, SHUT_START + 0.4, OPEN_START + 0.2)
  const body = mixColor('#9c6a45', CHARCOAL, char)
  const light = mixColor('#a97650', CHARCOAL_LIGHT, char)
  const land = span(t, LAND - 0.1, LAND + 0.3, backOut)
  const ember = span(t, OPEN_START + 0.2, OPEN_END + 0.3) * (0.55 + 0.45 * wave(t, 0.7))
  if (land <= 0) return null
  return (
    <Layer scale={land} origin={[58, 96]}>
      {[8, 9].map((n) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={body} width={7.4} />
          <Bone char={CHAR} n={n} color={light} width={2} opacity={0.75} />
          {ember > 0 && <Bone char={CHAR} n={n} color={PALETTE.ember} width={1.1} opacity={ember * 0.8} />}
        </g>
      ))}
    </Layer>
  )
}

/** かまの 中: くらい 中、あかり、まき、ほのお、とびら。入口の かたちで きりとる */
function Kiln({ t }: SceneProps) {
  const size = fireSize(t)
  const closed = shut(t)
  const glow = size * 0.3 + span(t, OPEN_START + 0.2, OPEN_END + 0.4) * 0.16
  return (
    <>
      <defs>
        <clipPath id={CLIP_ID}>
          <path d={MOUTH} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${CLIP_ID})`}>
        <path d={MOUTH} fill="#352729" />
        <ellipse cx="57" cy="93" rx="32" ry="3.4" fill="#4a3532" />
        <circle cx="58" cy="82" r={32} fill="#ff9a3a" opacity={glow} />
        <Logs t={t} />
        {/* ほのお: まんなか の 大きな ひ と、6・7画目 の あたりに のびる 2つ */}
        <Flame t={t} x={59} y={91} size={1.55 * size} glow={false} />
        <Layer rotate={-34} origin={[46, 76]}>
          <Flame t={t + 0.2} x={46} y={76} size={0.9 * size} glow={false} />
        </Layer>
        <Layer rotate={36} origin={[68, 74]}>
          <Flame t={t + 0.4} x={68} y={74} size={1.2 * size} glow={false} />
        </Layer>
        <Sparks t={t} size={size} />
        <Door closed={closed} />
      </g>
    </>
  )
}

/** どろの とびら。みぎから よこに すべって しまる */
function Door({ closed }: { readonly closed: number }) {
  if (closed <= 0) return null
  return (
    <Layer x={(1 - closed) * 68}>
      <rect x="24" y="45" width="68" height="54" fill="#cfae85" />
      <rect x="24" y="45" width="68" height="54" fill="none" stroke="#b28d62" strokeWidth="1.6" />
      <path d="M40 46 V98 M56 46 V98 M72 46 V98" stroke="#b9956a" strokeWidth="1.1" />
      <path d="M26 62 Q57 59 90 62 M26 80 Q57 77 90 80" fill="none" stroke="#b9956a" strokeWidth="1" />
      <circle cx="56" cy="56" r="1.8" fill="#5a4034" />
      <rect x="82" y="64" width="3" height="9" rx="1.4" fill="#7d5435" />
    </Layer>
  )
}

/** まぐさ(4画目)・石がき(5画目)・みぎの はしら。かまの 入口の わく */
function MouthFrame({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.7)
  return (
    <Layer opacity={grow}>
      <Bone char={CHAR} n={4} color={PALETTE.bark} width={5} />
      <Bone char={CHAR} n={4} color="#a97650" width={1.4} opacity={0.7} />
      <Bone char={CHAR} n={5} color={PALETTE.rock} width={5.2} />
      <Bone char={CHAR} n={5} color={PALETTE.rockLight} width={1.4} opacity={0.8} />
      <rect x="90" y="46" width="3.2" height="52" rx="1" fill={PALETTE.bark} />
    </Layer>
  )
}

/** かかえて きた まきの たば。あるく あいだ もつ → ほうる → かまへ とんでいく */
function Bundle({ x, y, tilt = 0 }: { readonly x: number; readonly y: number; readonly tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      {[-3, 0, 3].map((dy, i) => (
        <g key={dy}>
          <rect x="-7" y={dy - 1.5} width="14" height="3" rx="1.5" fill={i === 1 ? '#a97650' : PALETTE.bark} />
          <circle cx="7" cy={dy} r="1.3" fill="#d9a76a" />
        </g>
      ))}
    </g>
  )
}

/** おじさん(主役)と、てもとの まき・たいまつ */
function Man({ t }: SceneProps) {
  const { place, face, lean, lift, torch } = manAt(t)
  const rig = personRig({ ...place, lean })
  const holdLive = holdPose({ ...place, pose: {} }, 'chest', 12)
  const carrying = t < RELEASE
  const bundle = carrying ? <Bundle x={holdLive.at[0]} y={holdLive.at[1]} /> : null
  // たいまつ の 手の 位置から さきを きめる(うでの あと に ついて うごく)
  const hand = rig.world.arms.right.end
  const tip: readonly [number, number] = [hand[0] - 2.2, hand[1] - 9]
  const head = rig.world.head
  const sweat = Math.max(during(t, WALK_START + 0.3, WALK_END, 0.2), during(t, SHUT_START + 0.2, SHUT_END + 0.5, 0.2) * 0.9)
  return (
    <>
      <Person {...place} y={GROUND} lean={lean} lift={lift} look={LOOKS.man} face={face} held={bundle} tools={torch ? { right: { kind: 'stick', tip } } : undefined} />
      {torch && <Flame t={t} x={tip[0]} y={tip[1] + 0.6} size={0.45} glow={false} />}
      <Sweat t={t} x={head[0] + 3} y={head[1] - 7} show={sweat} />
    </>
  )
}

/** なげた まき と たいまつ(とんでいく とちゅう) */
function Flights({ t }: SceneProps) {
  const base = walk(WALK_END, { from: 135, to: STAND_X, start: WALK_START, end: WALK_END, build: 'adult', height: HEIGHT, armSwing: 12 })
  const placed: Placement = { ...base, y: GROUND }
  const hold = holdPose(placed, 'chest', 12)
  const bundleP = span(t, RELEASE, LAND, easeIn)
  const throwRig = personRig({ ...placed, pose: { rightArm: THROW_ARM } })
  const h = throwRig.world.arms.right.end
  const torchStart: readonly [number, number] = [h[0] - 2.2, h[1] - 9]
  const torchP = span(t, THROW + 0.08, FLY_END)
  return (
    <>
      {bundleP > 0 && bundleP < 1 && (
        <Bundle x={hold.at[0] + (BUNDLE_AT_LAND[0] - hold.at[0]) * bundleP} y={hold.at[1] + (BUNDLE_AT_LAND[1] - hold.at[1]) * bundleP - Math.sin(bundleP * Math.PI) * 12} tilt={-bundleP * 40} />
      )}
      {torchP > 0 && torchP < 1 && <ThrownTorch t={t} p={torchP} from={torchStart} />}
    </>
  )
}

function ThrownTorch({ t, p, from }: { readonly t: number; readonly p: number; readonly from: readonly [number, number] }) {
  const x = from[0] + (59 - from[0]) * p
  const y = from[1] + (88 - from[1]) * p - Math.sin(p * Math.PI) * 9
  return (
    <>
      <g transform={`translate(${x} ${y}) rotate(${-p * 300})`}>
        <rect x="-0.8" y="-1" width="1.6" height="9" rx="0.8" fill={PALETTE.bark} />
      </g>
      <Flame t={t} x={x} y={y} size={0.4} glow={false} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[97, 9]} clouds={[[66, 3, 0.5]]} />
        <Peaks t={t} />
        <Mound t={t} />
        <Chimney t={t} />
        <Layer opacity={span(t, 0.2, 0.7)}>
          <Kiln t={t} />
          <MouthFrame t={t} />
        </Layer>
        <Flights t={t} />
        <Man t={t} />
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
    { at: 0, label: '山が せりあがり、ふもとに かま', sound: 'pop' },
    { at: WALK_START, label: 'おじさんが まきを かかえて あるいてくる' },
    { at: RELEASE, label: 'まきを かまに ほうりこむ', sound: 'pop' },
    { at: THROW, label: 'たいまつを なげて 火を つける', sound: 'pop' },
    { at: LIT, label: '火が もえあがり、けむりが のぼる' },
    { at: SHUT_START, label: 'もえきらない ように とびらを しめる' },
    { at: OPEN_START, label: 'とびらを あけると、まきは 黒い すみに', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '炭 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
