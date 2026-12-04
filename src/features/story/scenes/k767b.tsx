/*
 * 登(のぼる): ふうせんが 木の えだに ひっかかった。ふみ台に りょうあしで よいしょと のぼって、とる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(癶 あし)  … 上の ほうの 2本の あし。ふみ台に ふみだす 足の きもち(絵では、子どもの 足が ふみ台に かかる)
 *   6〜12画目(豆 まめ)  … ふみ台。6画目 = 台の 上の いた、7〜9画目 = 台の 中、10・11画目 = 台の あし、12画目 = 台の 下の 土台
 *   (字の 形に 合わせて 人や 台を ゆがめない。絵と 字は だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   木の えだに ふうせんが ひっかかっている → 女の子が あるいてきて、とびはねても とどかず しょんぼり
 *   → ふみ台に 気づく → 足を かけて、よいしょと のぼる → 台の 上で のびて、ふうせんの ひもを つかむ
 *   → ひっぱって とれて、大よろこび → ほね が ひかって、絵が うすくなり、字「登」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, Sweat, walk, type Placement } from '../sceneFigures'

const CHAR = '登'

/** くぎり の時間(秒) */
const ENTER_START = 0.6
const ENTER_END = 1.7
const JUMP_1 = 1.95
const JUMP_2 = 2.75
const SADDEN = 3.5
const NOTICE = 4.0
const NEAR_END = 4.9
const STEP = 5.1
const CLIMB = 5.6
const TOP = 6.4
const REACH = 6.7
const GRAB = 7.3
const FREE = 7.8
const INK = 8.6
const DONE = 11.3
const DURATION = 12

const GROUND = 96
const KID = 42
/** ふみ台: 台の 上の いた の 面(y) と まんなか(x)、はば */
const STOOL_TOP = 74
const STOOL_X = 70
const STOOL_HALF = 14
/** 子どもが のぼる まえに 立つ ところ / 台の 上 */
const FAR_X = 40
const NEAR_X = 49
/** ふうせん が ひっかかっている ところ(まんなか)と、ひもの 長さ */
const BALLOON: readonly [number, number] = [74, 20]
const STRING = 13

const HANG = { swing: 4, bend: 6 } as const
const STAND = { swing: 0, bend: 0 } as const

/** えだ と 木 */
function BigTree({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <Layer scale={grow} origin={[104, 96]} rotate={sway * 0.4}>
      <ellipse cx="104" cy="97.6" rx="14" ry="2.6" fill="#000000" opacity="0.1" />
      <path d="M97 97.5 Q102 92 101.4 82 L100.6 56 L109.8 56 L109.4 82 Q109 92 114 97.5 Z" fill={PALETTE.bark} />
      <path d="M104 62 q1.4 6 0 12 M107 78 q-1.2 5 0.2 9" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      {/* ふうせんの ひっかかる えだ(木の みき から ななめ上へ) */}
      <path d="M102 60 Q92 44 80 24" fill="none" stroke={PALETTE.bark} strokeWidth="3.8" strokeLinecap="round" />
      <path d="M90 41 Q84 36 83 31" fill="none" stroke={PALETTE.bark} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="79.2" cy="22.6" r="2.6" fill={PALETTE.leaf} />
      <circle cx="82.6" cy="29.4" r="2.2" fill={PALETTE.leafDark} />
      <Canopy x={108} y={36} r={20} grow={span(t, 0.25, 0.9)} sway={sway} />
    </Layer>
  )
}

/** 木で できた ふみ台(6〜12画目に あたる): いた・中の さん・左右の あし・土台 */
function Stool({ t }: SceneProps) {
  const appear = span(t, 0.1, 0.7, backOut)
  const left = STOOL_X - STOOL_HALF
  const top = STOOL_TOP
  return (
    <Layer scale={appear} origin={[STOOL_X, GROUND - 4]}>
      <ellipse cx={STOOL_X} cy={GROUND - 1.4} rx={STOOL_HALF + 6} ry="2.4" fill="#000000" opacity="0.1" />
      {/* あし(奥の 1本 + てまえの 2本)と、中の さん */}
      <rect x={left + 2} y={top + 2} width="5" height={GROUND - top - 3} rx="1.4" fill="#a8733a" />
      <rect x={left + 2 * STOOL_HALF - 7} y={top + 2} width="5" height={GROUND - top - 3} rx="1.4" fill="#a8733a" />
      <rect x={left + 7} y={top + 8} width={2 * STOOL_HALF - 14} height="3.4" rx="1" fill="#c48a4c" />
      <rect x={left + 7} y={top + 15} width={2 * STOOL_HALF - 14} height="3.4" rx="1" fill="#c48a4c" />
      {/* 土台: 足が ぐらつかない ための 横の いた */}
      <rect x={left - 2} y={GROUND - 5} width={2 * STOOL_HALF + 4} height="4.6" rx="1.6" fill="#8d5f2d" />
      {/* 上の いた(ここに 足を のせる) */}
      <rect x={left - 2} y={top - 0.4} width={2 * STOOL_HALF + 4} height="5.4" rx="1.8" fill="#e0a860" />
      <rect x={left - 2} y={top - 0.4} width={2 * STOOL_HALF + 4} height="1.8" rx="0.9" fill="#f0c486" />
    </Layer>
  )
}

/** 赤い ふうせん。x, y は ふうせん の まんなか、(hx, hy) は ひもの 先 */
function Balloon({ x, y, hx, hy, tilt }: { readonly x: number; readonly y: number; readonly hx: number; readonly hy: number; readonly tilt: number }) {
  const knotY = y + 6.4
  return (
    <>
      <path d={`M${x} ${knotY + 1} Q${x + 3 * Math.sign(tilt || 1)} ${(knotY + hy) / 2} ${hx} ${hy}`} fill="none" stroke="#7a6a5a" strokeWidth="0.7" strokeLinecap="round" />
      <path d={`M${x - 1.4} ${knotY + 2} L${x} ${knotY - 0.4} L${x + 1.4} ${knotY + 2} Z`} fill="#c93b3b" />
      <ellipse cx={x} cy={y} rx="5.4" ry="6.6" fill="#ec5a5a" />
      <ellipse cx={x - 1.9} cy={y - 2.4} rx="1.4" ry="2.2" fill="#ffffff" opacity="0.55" />
    </>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'worried' | 'sad' | 'surprised' | 'strain' | 'joy' | 'smile' } {
  const arrive = walk(t, { from: -12, to: FAR_X, start: ENTER_START, end: ENTER_END, build: 'child', height: KID })
  const approach = walk(t, { from: FAR_X, to: NEAR_X, start: NOTICE + 0.3, end: NEAR_END, build: 'child', height: KID })
  const base = t < NOTICE + 0.3 ? arrive : approach
  const placed = { ...base, y: GROUND }
  // 1・2回目の とびはね: 手を ふうせんの ほうへ のばすが とどかない
  const hop = (s: number) => Math.sin(span(t, s, s + 0.5) * Math.PI)
  const reach = during(t, JUMP_1 - 0.25, SADDEN - 0.1, 0.25)
  const jumping = t >= JUMP_1 - 0.25 && t < SADDEN
  if (t < NOTICE + 0.3 && t >= ENTER_END) {
    const lift = (hop(JUMP_1) + hop(JUMP_2)) * 5.5
    const slump = span(t, SADDEN, SADDEN + 0.4, easeOut)
    const armUp = mixLimb(HANG, { to: [58, 34] }, jumping ? reach : 0)
    return {
      ...placed,
      lift,
      pose: { rightArm: armUp, leftArm: armUp, torso: -4 * reach + slump * 8, head: -14 * reach + slump * 12 },
      face: t < SADDEN ? 'worried' : t < NOTICE ? 'sad' : 'surprised',
    }
  }
  if (t < NOTICE + 0.3) return { ...placed, pose: { ...arrive.pose, torso: 0 }, face: 'worried' }
  if (t < NEAR_END) return { ...placed, pose: { ...approach.pose, torso: 5, head: 0 }, face: 'smile' }
  // 台に 足を かけて のぼる
  const up = span(t, STEP, CLIMB, easeInOut)
  const on = span(t, CLIMB, TOP, easeOut)
  const footUp = span(t, STEP, STEP + 0.5, easeOut)
  const x = NEAR_X + (STOOL_X - 6 - NEAR_X) * up
  const y = GROUND - (GROUND - STOOL_TOP) * up
  // かけた 足(てまえ = 左足)は 台の 上、うしろの 足は ゆかを はなれて ひざを まげる
  const lead = mixLimb(STAND, { to: [STOOL_X - STOOL_HALF + 4 + up * 14, STOOL_TOP] }, footUp)
  const trail = mixLimb(STAND, { swing: -18, bend: 62 }, footUp * (1 - on))
  const stand = t >= TOP
  const reachUp = span(t, REACH, GRAB, easeInOut)
  const pull = span(t, GRAB, FREE, easeInOut)
  const sx = BALLOON[0]
  const sy = BALLOON[1] + STRING + 6.4
  const climbArms = { swing: 38 * (1 - on), bend: 30 }
  const hand = mixLimb(mixLimb(climbArms, HANG, on), { to: [sx - 1, sy] }, reachUp)
  const handPulled = mixLimb(hand, { swing: 42, bend: 40 }, pull)
  return {
    ...placed,
    x: stand ? STOOL_X - 6 : x,
    y,
    lift: 0,
    pose: {
      leftLeg: stand ? STAND : lead,
      rightLeg: stand ? STAND : trail,
      leftArm: handPulled,
      rightArm: mixLimb(climbArms, HANG, on),
      torso: 12 * (1 - on) - 6 * reachUp * (1 - pull),
      head: -10 * reachUp * (1 - pull),
    },
    face: t < TOP ? 'strain' : t < FREE ? 'strain' : 'joy',
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: KID })
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  // ふうせん: ひっかかって ゆれている → ひもを ひっぱられて えだから はずれ、手の 上に うかぶ
  const free = span(t, GRAB, FREE, easeOut)
  const bob = wave(t, 1.6)
  const snagX = BALLOON[0] + bob * 0.8
  const snagY = BALLOON[1] - Math.abs(wave(t, 1.1)) * 0.8
  const heldX = hand[0] + 2
  const heldY = hand[1] - STRING - 6
  const bx = snagX + (heldX - snagX) * free
  const by = snagY + (heldY - snagY) * free
  const sx = BALLOON[0] - 1 + (hand[0] - BALLOON[0] + 1) * free
  const sy = BALLOON[1] + STRING + 6.4 + (hand[1] - BALLOON[1] - STRING - 6.4) * free
  const toss = free >= 1 ? wave(t, 1.3) * 1.2 : 0
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <BigTree t={t} />
        <Stool t={t} />
        <Layer opacity={span(t, 0.2, 0.7)}>
          <Balloon x={bx} y={by + toss} hx={sx} hy={sy} tilt={bob} />
        </Layer>
        <Layer opacity={span(t, ENTER_START - 0.1, ENTER_START + 0.15)}>
          <Person {...kid} build="child" height={KID} look={LOOKS.girl} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, CLIMB - 0.3, TOP + 0.1, 0.2)} />
          <Sigh x={head[0] - 5} y={head[1] + 4} p={span(t, SADDEN, SADDEN + 0.7, easeOut)} show={during(t, SADDEN, SADDEN + 0.7, 0.2)} />
          <Notice x={head[0] + 1} y={head[1] - 6} r={6} show={during(t, NOTICE, NOTICE + 0.5, 0.1)} dir={1} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '木の えだに ふうせんが ひっかかる', sound: 'pop' },
    { at: ENTER_START, label: '女の子が あるいてくる' },
    { at: JUMP_1, label: 'とびはねても とどかない' },
    { at: NOTICE, label: 'ふみ台に 気づく', sound: 'pop' },
    { at: STEP, label: '足を かけて、よいしょと のぼる' },
    { at: STEP + 0.25, label: '足を ふみ台に のせる' },
    { at: CLIMB - 0.2, label: 'のぼっている とちゅう' },
    { at: GRAB, label: 'ふうせんを とって 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '登 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
