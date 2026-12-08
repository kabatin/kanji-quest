/*
 * 象(ぞう): ながい はなを ぶらんと さげた、おおきな ぞう。
 *
 * ほね(画と絵の対応)
 *   この字は 1つの絵(分けない字)。ぞうを よこから 見た 形が、そのまま 字になる。
 *   1・2画目   … ぞうの あたまの うえ(ひたい と みみ の ふち)
 *   3〜6画目   … あたま から せなか の あたり
 *   7・9・10画目 … ながい はな(ぶらんと さがって、さきが まえへ)と まえあし
 *   8画目      … おなか の まるい せん
 *   11・12画目 … うしろあし と しっぽ
 *   (字の 画の 位置と だいたい おなじ 場所・おなじ むきに、ぞうの 大きな 体が ある)
 *
 * ながれ
 *   子が 草はらを あるいてきて ひとやすみ → おおきな ぞうが のっしのっし やってくる
 *   → 子は びっくり、すこし こわくて どきどき
 *   → ぞうは 足もとの 花を はなで そっと つんで、子に さしだす
 *   → 子は うけとって 大よろこび。ぞうも「ぱおーん」と はなを 上げて よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「象」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Flower, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, walk, type Expression } from '../sceneFigures'

const CHAR = '象'

/** くぎり の時間(秒) */
const KID_IN = 0.1
const KID_STOP = 1.1
/** ぞうが あるいてくる */
const ELE_IN = 1.0
const ELE_STOP = 3.3
/** はなで 花を つむ */
const PICK = 4.1
/** 子に さしだす */
const OFFER = 4.7
/** 子が うけとる */
const TAKE = 5.7
/** はなを 上げて「ぱおーん」 */
const TRUMPET = 6.4
const INK = 7.5
const DONE = 10.6
const DURATION = 11.2

const GROUND = 97
/** 子の 足もと(ぞうの はなの すぐ 手前) */
const KID_X = 10
const KID_HEIGHT = 38
/** 花の はえている ところ */
const FLOWER: readonly [number, number] = [25, 96]
/** 子が 手を のばす ところ(はなの さき と おなじ) */
const HAND_GOAL: readonly [number, number] = [18.5, 65]

type Pt = readonly [number, number]
/** はなの 形: つけね から さきまでの 3次ベジェ(4点) */
type Trunk = readonly [Pt, Pt, Pt, Pt]

const TRUNK_HANG: Trunk = [[27, 50], [21, 64], [19, 78], [22, 90]]
const TRUNK_PICK: Trunk = [[27, 50], [21, 66], [21, 82], [25, 94]]
const TRUNK_OFFER: Trunk = [[27, 50], [22, 62], [16, 68], [HAND_GOAL[0], HAND_GOAL[1]]]
const TRUNK_UP: Trunk = [[27, 50], [18, 46], [11, 38], [13, 27]]

function mixTrunk(a: Trunk, b: Trunk, k: number): Trunk {
  const m = (p: Pt, q: Pt): Pt => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]
  return [m(a[0], b[0]), m(a[1], b[1]), m(a[2], b[2]), m(a[3], b[3])]
}

/** はなの うごき: ぶらん → 花を つむ → さしだす → もどす → 上へ */
function trunkAt(t: number): Trunk {
  const swing = wave(t, 2.6) * 1.2
  const hang: Trunk = [TRUNK_HANG[0], TRUNK_HANG[1], [TRUNK_HANG[2][0] + swing, TRUNK_HANG[2][1]], [TRUNK_HANG[3][0] + swing * 1.6, TRUNK_HANG[3][1]]]
  if (t < PICK - 0.5) return hang
  if (t < OFFER) return mixTrunk(hang, TRUNK_PICK, easeInOut(span(t, PICK - 0.5, PICK)))
  if (t < TAKE) return mixTrunk(TRUNK_PICK, TRUNK_OFFER, easeInOut(span(t, OFFER, TAKE - 0.2)))
  if (t < TRUMPET) return mixTrunk(TRUNK_OFFER, TRUNK_UP, easeInOut(span(t, TAKE + 0.2, TRUMPET)))
  return TRUNK_UP
}

/** 3次ベジェの 点(u = 0〜1) */
function bezier(tr: Trunk, u: number): Pt {
  const v = 1 - u
  const c = (i: 0 | 1) => v * v * v * tr[0][i] + 3 * v * v * u * tr[1][i] + 3 * v * u * u * tr[2][i] + u * u * u * tr[3][i]
  return [c(0), c(1)]
}

const GRAY = '#a7b0bb'
const GRAY_DARK = '#8a95a2'
const GRAY_EAR = '#97a2af'
const EAR_INNER = '#e8b9b9'
const TOENAIL = '#f1ece4'

/** あし 1本。つけね(x, 64)を じくに ふる。足の うらは y = 96 */
function Leg({ x, angle, color }: { readonly x: number; readonly angle: number; readonly color: string }) {
  return (
    <Layer rotate={angle} origin={[x, 62]}>
      <path d={`M${x - 5.2} 60 L${x - 5.6} 92 Q${x - 5.8} 96.4 ${x - 2} 96.4 L${x + 2} 96.4 Q${x + 5.8} 96.4 ${x + 5.6} 92 L${x + 5.2} 60 Z`} fill={color} />
      {[-3.2, 0, 3.2].map((o) => (
        <ellipse key={o} cx={x + o} cy="95.4" rx="1.5" ry="1.1" fill={TOENAIL} />
      ))}
    </Layer>
  )
}

/** ぞう。よこむき(左むき)。dx は よこの ずれ、t で 足・耳・しっぽ が うごく */
function Elephant({ t, dx }: { readonly t: number; readonly dx: number }) {
  // 足の ふり: あるいた きょりに あわせる。とまる ときは しぜんに 0 へ
  const phase = ((60 - dx) / 15) * Math.PI * 2
  const moving = span(t, ELE_IN, ELE_IN + 0.3) * (1 - span(t, ELE_STOP - 0.35, ELE_STOP))
  const a = Math.sin(phase) * 14 * moving
  const bob = Math.abs(Math.sin(phase)) * 0.7 * moving
  const earFlap = wave(t, 1.5) * 4 + (t > TRUMPET ? 5 : 0)
  const tailSway = wave(t, 1.9) * 7
  const trunk = trunkAt(t)
  const trunkPath = `M${trunk[0][0]} ${trunk[0][1]} C${trunk[1][0]} ${trunk[1][1]} ${trunk[2][0]} ${trunk[2][1]} ${trunk[3][0]} ${trunk[3][1]}`
  const mid = bezier(trunk, 0.55)
  return (
    <Layer x={dx}>
      <ellipse cx="62" cy="97.6" rx="36" ry="3" fill="#000000" opacity="0.1" />
      {/* むこうがわの 足 */}
      <Leg x={53} angle={-a} color={GRAY_DARK} />
      <Leg x={72} angle={a} color={GRAY_DARK} />
      <Layer y={-bob}>
        {/* しっぽ */}
        <Layer rotate={tailSway} origin={[92, 46]}>
          <path d="M92 46 Q99 55 97 67" fill="none" stroke={GRAY_DARK} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="97" cy="69" rx="1.8" ry="2.6" fill={PALETTE.hairDark} />
        </Layer>
        {/* からだ・あたま */}
        <ellipse cx="66" cy="52" rx="28" ry="21" fill={GRAY} />
        <path d="M44 66 Q66 78 90 64 Q92 72 80 74 L50 74 Z" fill={GRAY_DARK} opacity="0.35" />
        <circle cx="36" cy="46" r="14.5" fill={GRAY} />
      </Layer>
      {/* てまえがわの 足 */}
      <Leg x={44} angle={a} color={GRAY} />
      <Leg x={81} angle={-a} color={GRAY} />
      <Layer y={-bob}>
        {/* みみ(あたま の 上から おおきく たれる) */}
        <Layer rotate={earFlap} origin={[44, 38]}>
          <ellipse cx="45" cy="50" rx="8.6" ry="13.6" fill={GRAY_EAR} />
          <ellipse cx="44.6" cy="50.4" rx="5" ry="9.6" fill={EAR_INNER} opacity="0.7" />
        </Layer>
        {/* きば と め */}
        <path d="M29.5 55 Q24 61 24.4 66" fill="none" stroke="#fffaf0" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="29" cy="45" r="1.5" fill={PALETTE.eye} />
        <circle cx="28.5" cy="44.5" r="0.5" fill="#ffffff" />
        <ellipse cx="29.6" cy="50" rx="2" ry="1.3" fill={PALETTE.cheek} opacity="0.6" />
        {/* ながい はな(つけねは あたまに なだらかに つながる) */}
        <ellipse cx="27.5" cy="52" rx="4.6" ry="5.4" fill={GRAY} />
        <path d={trunkPath} fill="none" stroke={GRAY} strokeWidth="6.4" strokeLinecap="round" />
        <path d={`M${mid[0] - 2.6} ${mid[1] - 1} l5.2 0.6 M${mid[0] - 2.4} ${mid[1] + 3} l4.8 0.6`} fill="none" stroke={GRAY_DARK} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
      </Layer>
    </Layer>
  )
}

/** てにもつ 花(あたま の まんなか が x, y) */
function HeldFlower({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <path d={`M${x} ${y} Q${x - 0.5} ${y + 3} ${x} ${y + 5.5}`} fill="none" stroke={PALETTE.leafDark} strokeWidth="1.1" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={x + Math.cos((i / 5) * Math.PI * 2) * 1.9} cy={y + Math.sin((i / 5) * Math.PI * 2) * 1.9} r="1.5" fill="#f07f9e" />
      ))}
      <circle cx={x} cy={y} r="1.1" fill={PALETTE.sun} />
    </g>
  )
}

/** 子の 場所 と かっこう */
function kidProps(t: number) {
  const w = walk(t, { from: -14, to: KID_X, start: KID_IN, end: KID_STOP, build: 'child', height: KID_HEIGHT })
  const reach = span(t, OFFER + 0.2, TAKE - 0.1, easeInOut)
  const hang = w.pose.leftArm ?? { swing: 4, bend: 8 }
  const hello = mixLimb(hang, { to: HAND_GOAL }, reach)
  const face: Expression = t < 1.7 ? 'smile' : t < 3.9 ? 'surprised' : t < TAKE ? 'worried' : 'joy'
  const hop = Math.abs(wave(t - TAKE, 0.6)) * 2.2 * during(t, TAKE + 0.1, TRUMPET + 1.0, 0.15)
  const gaze = t < 1.7 ? 0 : 1
  return { ...w, y: GROUND, look: LOOKS.girl, face, lift: hop, gaze, pose: { ...w.pose, leftArm: hello } }
}

/** はなを 上げて「ぱおーん」: さきから ひろがる 3本の すじ */
function Trumpet({ t }: SceneProps) {
  const show = during(t, TRUMPET + 0.1, TRUMPET + 1.5, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - TRUMPET + offset) % 1) / 1
        return <path key={offset} d={`M${6 - p * 5} ${20 - p * 3} Q${3 - p * 5} ${24 - p * 1} ${7 - p * 5} ${28 + p * 1}`} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidProps(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const hand = rig.world.arms.left.end
  const dx = 60 * (1 - easeOut(span(t, ELE_IN, ELE_STOP)))
  const trunk = trunkAt(t)
  const tip = trunk[3]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // 花: はじめは 地面。つまれると はなの さき、わたされると 子の 手
  const flowerStage = t < PICK ? 0 : t < TAKE ? 1 : 2
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {flowerStage === 0 && <Flower x={FLOWER[0]} y={FLOWER[1]} grow={span(t, 0.2, 0.9)} sway={wave(t, 2.2) * 3} />}
        <Elephant t={t} dx={dx} />
        {flowerStage === 1 && <HeldFlower x={tip[0]} y={tip[1] - 2} />}
        <Dust x={34} y={GROUND} p={span(t, ELE_STOP - 0.1, ELE_STOP + 0.7)} reach={12} />
        <Person {...kid} />
        {flowerStage === 2 && <HeldFlower x={hand[0] + 1} y={hand[1] - 3} />}
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, 1.7, 2.6, 0.15)} dir={1} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - headR - 3} show={during(t, TAKE + 0.2, TRUMPET + 1.4, 0.25)} />
        <Trumpet t={t} />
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
    { at: 0, label: '子が 草はらを あるいてくる', sound: 'pop' },
    { at: ELE_IN, label: 'おおきな ぞうが やってくる' },
    { at: 1.7, label: '子は びっくり', sound: 'pop' },
    { at: PICK, label: 'ぞうは ながい はなで 花を つむ' },
    { at: OFFER, label: '花を 子に さしだす' },
    { at: TAKE, label: '子は 大よろこび', sound: 'pop' },
    { at: TRUMPET, label: 'ぞうも ぱおーん と はなを 上げる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '象 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
