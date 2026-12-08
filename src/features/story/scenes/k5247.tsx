/*
 * 則(きそく・おてほん): しょくにんが、なべの かたを かたなで ていねいに けずる。みんなの お手本。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … かたの わく(左の へり と、上から 右の へり)
 *   3・4・5画目 … かたの おもてに ほる 3本の みぞ(かたなで 右から けずる)
 *   6・7画目   … かたを ささえる ふたつの あし
 *   8画目      … しょくにんが 立てて 見せる かたな(はもの)
 *   9画目      … しょくにん ほんにんの せなか と あし(右がわ)
 *
 * ながれ
 *   へやに かた(木の かたまり)が できる → しょくにんが あるいてきて、かたなを かまえる
 *   → ぐっと 力を こめて みぞを 3本 けずる(けずりくずが ぱらぱら おちる)
 *   → ほり おわって ほっとして、かたなを 立てて 「どうだ」と 見せる
 *   → 女の子が とおりかかって かたを 見て びっくり → おてほんだ! と よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「則」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。かたな・かた・けずりくずは この場面で 描く(1回きり)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, PALETTE, Hearts, Notice, Person, personRig, Room, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '則'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.3
const ARRIVE_TO = 1.3
/** みぞを ほる はじまり(3本。1本に 1秒) */
const CARVE = [1.5, 2.5, 3.5] as const
const CARVE_END = 4.5
/** しょくにんが かたなを 立てて 見せる */
const SHOW_FROM = 4.7
const SHOW_TO = 5.6
/** 女の子が あるいてきて、かたを 見る */
const KID_FROM = 4.7
const KID_TO = 5.8
const KID_TURN = 5.9
const SURPRISE = 6.3
const CHEER = 7.0
const INK = 7.6
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
const FLOOR = 84

/** しょくにん の こし の x(かた の 右がわ に 立つ) */
const MASTER_X = 82
const MASTER_HEIGHT = 58
/** 女の子 の x(かた と しょくにん の あいだ) */
const KID_X = 56
const KID_HEIGHT = 44

/** かた(3・4・5画目の みぞ の 高さ。画の 線の y) */
const GROOVE_Y = [37.4, 54, 71.6] as const
/** かた の おもて(右の へり)の x */
const MOLD_FACE = 48.8
/** かたな: 手から さき まで と、手から うしろ(つか)まで の 長さ */
const BLADE_REACH = 20
const HANDLE_BACK = 8
/** みぞを ほる とき の 手の x(へりに あてる まえ と、おし こんだ とき) */
const HAND_OUT = 69
const HAND_IN = 62
/** 立てて 見せる ときの 手 */
const SHOW_HAND: readonly [number, number] = [68, 57]

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

const HANG = { swing: 3, bend: 8 } as const

/** みぞごとの かたなの むき(度)。高い みぞは うで が あたまに かからない よう、手を ひくくして 上むきに あてる */
const CARVE_ANGLE = [214, 180, 160] as const
const tipRise = (deg: number): number => BLADE_REACH * Math.sin((deg * Math.PI) / 180)

/** 手の 場所と かたなの むき: みぞを ほる 3回(あて → おしこみ → ひく)を へる */
function carvingState(t: number): { readonly hand: Pt; readonly theta: number } {
  let hand: Pt = [HAND_OUT, 64]
  let theta = 176
  CARVE.forEach((s, i) => {
    const y = GROOVE_Y[i] - tipRise(CARVE_ANGLE[i])
    const approach = span(t, s - 0.35, s, easeInOut)
    const push = span(t, s, s + 0.45, easeOut)
    const pull = span(t, s + 0.6, s + 0.9, easeInOut)
    if (t >= s - 0.35) {
      const ready = lerpPt(hand, [HAND_OUT, y], approach)
      hand = lerpPt(lerpPt(ready, [HAND_IN, y], push), [HAND_OUT, y], pull)
      theta = lerp(theta, CARVE_ANGLE[i], approach)
    }
  })
  return { hand, theta }
}

/** しょくにん の 場所と かっこう(1人 を 1か所 で 描く) */
function masterAt(t: number) {
  const arrive = walk(t, { from: 125, to: MASTER_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'adult', height: MASTER_HEIGHT, armSwing: 16 })
  const carving = carvingState(t)
  const show = span(t, SHOW_FROM, SHOW_TO, easeInOut)
  const hand = lerpPt(carving.hand, SHOW_HAND, show)
  const reaching = mixLimb(arrive.pose.rightArm ?? HANG, { to: hand }, span(t, ARRIVE_TO, ARRIVE_TO + 0.35, easeOut))
  const working = t >= ARRIVE_TO && t < CARVE_END
  const pose: PersonPose =
    t < ARRIVE_TO
      ? { ...arrive.pose, torso: 4 }
      : { rightArm: reaching, leftArm: mixLimb(HANG, { swing: 22, bend: 28 }, working ? 1 : 1 - span(t, CARVE_END, CARVE_END + 0.4)), torso: working ? 10 - Math.abs(wave(t, 0.5)) * 1.5 : 3, head: working ? 8 : 0 }
  const face = t < ARRIVE_TO ? 'normal' : working ? 'strain' : 'smile'
  return { theta: lerp(carving.theta, 270, show), placement: { ...arrive, x: Math.min(arrive.x, 125), y: GROUND, facing: 'left' as const, pose }, face: face as 'normal' | 'strain' | 'smile', show }
}

/** かたな。手(こぶし)を 中心に、角度 theta(度。0 = 右・90 = 下・180 = 左・270 = 上)の むきに はもの が のびる */
function Knife({ hand, theta }: { readonly hand: Pt; readonly theta: number }) {
  const a = (theta * Math.PI) / 180
  const dir: Pt = [Math.cos(a), Math.sin(a)]
  const side: Pt = [-dir[1], dir[0]]
  const at = (along: number, across = 0): string => `${(hand[0] + dir[0] * along + side[0] * across).toFixed(2)} ${(hand[1] + dir[1] * along + side[1] * across).toFixed(2)}`
  return (
    <>
      {/* つか(木) */}
      <path d={`M${at(-HANDLE_BACK)} L${at(2)}`} stroke={PALETTE.barkDark} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      {/* はもの: つばから さきへ ほそく とがる */}
      <path d={`M${at(2.5, -1.9)} L${at(BLADE_REACH - 3, -1.5)} Q${at(BLADE_REACH, -0.2)} ${at(BLADE_REACH, 0.4)} L${at(2.5, 1.9)} Z`} fill="#dde6ee" />
      <path d={`M${at(3, 0.6)} L${at(BLADE_REACH - 1.5, 0.3)}`} stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" fill="none" />
      <path d={`M${at(2.2, -2.3)} L${at(2.2, 2.3)}`} stroke="#8a95a1" strokeWidth="1.1" strokeLinecap="round" />
      {/* にぎった こぶし */}
      <circle cx={hand[0]} cy={hand[1]} r="2.5" fill={PALETTE.skin} />
    </>
  )
}

/** かた(木の かたまり)。わく は 1・2画目、みぞ は 3〜5画目、あし は 6・7画目 の 線の上に のる */
function Mold({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, backOut)
  return (
    <>
      <ellipse cx="33" cy="97.4" rx={26 * rise} ry="2.6" fill="#000000" opacity="0.12" />
      <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[34, 96]}>
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={4.6} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={4.6} />
        <rect x="18.4" y="17" width="32.4" height="63" rx="3" fill="#e5c28b" />
        <rect x="18.4" y="75" width="32.4" height="5" rx="2" fill="#cfa66d" />
        <Bone char={CHAR} n={1} color="#cfa66d" width={4} />
        <Bone char={CHAR} n={2} color="#cfa66d" width={4} />
        {/* ほり おわった みぞ(右の へり から ほりこむ) */}
        {GROOVE_Y.map((_, i) => {
          const depth = span(t, CARVE[i], CARVE[i] + 0.45, easeOut)
          if (depth <= 0) return null
          return <Bone key={CARVE[i]} char={CHAR} n={3 + i} color="#9b6a3d" width={2.6} from={1 - 0.3 * depth} to={1} />
        })}
      </Layer>
    </>
  )
}

/** けずりくず: みぞを ほると、くるっと まいた くずが 1つずつ おちて、足もとに たまる */
function Shavings({ t }: SceneProps) {
  return (
    <>
      {GROOVE_Y.map((y, i) => {
        const start = CARVE[i] + 0.25
        const p = span(t, start, start + 0.9)
        if (p <= 0) return null
        const fall = p * p
        return [0, 1].map((j) => {
          const x = MOLD_FACE + 1.6 + j * 2.4 + Math.sin(p * 6 + j * 2) * 1.2 + p * (4 + j * 3)
          const cy = y + fall * (94.2 - y)
          return <path key={`${i}-${j}`} d="M-1.8 0 Q0 -2.4 1.8 0 Q0 1.2 -1.2 0.6" fill="none" stroke="#f1d9a6" strokeWidth="1" strokeLinecap="round" transform={`translate(${x.toFixed(2)} ${cy.toFixed(2)}) rotate(${(p * 200 + j * 70).toFixed(1)})`} />
        })
      })}
    </>
  )
}

/** あしもとに たまった けずりくず */
function Pile({ t }: SceneProps) {
  const grow = span(t, CARVE[0] + 1, CARVE_END)
  if (grow <= 0) return null
  return (
    <g opacity={Math.min(1, grow * 2)} fill="#f1d9a6">
      <ellipse cx="56" cy="95.6" rx={5 * grow} ry="1.5" />
      <ellipse cx="53.4" cy="95" rx={2.8 * grow} ry="1.1" fill="#e6c88c" />
    </g>
  )
}

/** 女の子 の 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: -14, to: KID_X, start: KID_FROM, end: KID_TO, build: 'child', height: KID_HEIGHT })
  const point = span(t, SURPRISE + 0.1, SURPRISE + 0.5, easeOut)
  const cheer = span(t, CHEER, CHEER + 0.2, easeOut)
  const arm = (hang: Parameters<typeof mixLimb>[0], aim: Parameters<typeof mixLimb>[1]) => mixLimb(mixLimb(hang, aim, point), { swing: 160, bend: 14 }, cheer)
  const pose: PersonPose = t < KID_TO ? walking.pose : { rightArm: arm(HANG, { to: [51, 62] }), leftArm: mixLimb(HANG, { swing: 160, bend: 14 }, cheer) }
  const face = t < SURPRISE ? 'normal' : t < CHEER ? 'surprised' : 'joy'
  const hop = t >= CHEER + 0.2 && t < CHEER + 1.8 ? Math.abs(wave(t - CHEER, 0.7)) * 2.4 : 0
  const turn = t < KID_TURN ? {} : turnAround(t, KID_TURN, 'right', 'left')
  return { ...walking, ...turn, y: GROUND, pose, lift: hop, face: face as 'normal' | 'surprised' | 'joy' }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const master = masterAt(t)
  const masterProps = { ...master.placement, build: 'adult' as const }
  const mRig = personRig(masterProps)
  const hand = mRig.world.arms.right.end
  const kid = kidAt(t)
  const kidRig = personRig({ ...kid, build: 'child' })
  const kidHead = kidRig.world.head
  const masterHead = mRig.world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} window={[58, 16, 26, 20]} />
        <Mold t={t} />
        <Pile t={t} />
        <Shavings t={t} />
        <Layer opacity={span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.1)}>
          <Person {...masterProps} look={LOOKS.man} face={master.face} />
          {t >= ARRIVE_TO && <Knife hand={hand} theta={master.theta} />}
          <Sweat t={t} x={masterHead[0] + 7} y={masterHead[1] - 6} show={during(t, CARVE[0] + 0.3, CARVE_END - 0.2, 0.3)} dir={1} />
        </Layer>
        {t >= KID_FROM - 0.2 && (
          <>
            <Person {...kid} look={LOOKS.girl} />
            <Notice x={kidHead[0]} y={kidHead[1]} r={kidRig.body.headR * kidRig.scale + 2} show={during(t, SURPRISE, SURPRISE + 0.6, 0.15)} dir={-1} />
            <Hearts t={t} x={kidHead[0] - 2} y={kidHead[1] - 9} show={during(t, CHEER + 0.2, INK - 0.3, 0.25)} />
          </>
        )}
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
    { at: 0, label: 'なべの かた(木)が できる', sound: 'pop' },
    { at: ARRIVE_FROM, label: 'しょくにんが かたなを もって やってくる' },
    { at: CARVE[0], label: 'かたを ていねいに けずる', sound: 'pop' },
    { at: SHOW_FROM, label: 'できた! かたなを 立てて 見せる' },
    { at: SURPRISE, label: '女の子が お手本を 見て びっくり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '則 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
