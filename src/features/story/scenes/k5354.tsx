/*
 * 協(きょう): うんどうかいの つなひき。ひとりでは ひけない つなを、友だちが きて 力を 合わせて ひく。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 左の はしらの よこぎ(スタートの 旗を かける よこ木)
 *   2画目(丨)    … 左の はしら(ま ん なかの 目じるし の はしら)。1・2画目で「十」の かたち
 *   3・4画目(力) … おくで おうえん する 子。よこに ふる 旗 と、のけぞる からだ の ななめ
 *   5・6画目(力) … つなを ひく 1人目の 子。つなを にぎる うで と、うしろへ そった からだ
 *   7・8画目(力) … つなを ひく 2人目の 子。1人目 と おなじ むき に そった からだ
 *   (3つの「力」は、3人が 力を 合わせる ところ。なりたちの 文の「10人」は、はしの 外に つづく なかま)
 *
 * ながれ
 *   はらっぱに はしら が たち、つなが ごろんと よこたわる
 *   → 女の子が ひとりで きて つなを にぎる。ひっぱるが、あいての ほうが 強くて ずるずる ひきずられる
 *   → おくの 子が「おーい」と 男の子を よぶ。男の子が はしって きて つなを にぎる
 *   → ふたりで 息を 合わせ、ぴょん ぴょん ぴょん と うしろへ とびながら ひく
 *   → 目じるしの 赤い 布が はしらを こえて 大よろこび(あいては どしん と しりもち)
 *   → ほね が ひかって、絵が うすくなり、字「協」が のこる
 *
 * 人は Person。あるきは walk、はしりは run。つなは 子ども の held に わたす
 * (つなは 体の まえ、てまえの うで の おく)。おくの 子は 正面むき で、はしらの 目じるしは Bone。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Clouds, Dust, Hills, LOOKS, mixLimb, PALETTE, Person, personRig, Sun, Sweat, Tuft, run, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '協'

/** くぎり の時間(秒) */
const A_COME = 0.8
const A_STAND = 1.9
const PICK = 2.0
const LIFTED = 2.5
const DRAG = 2.6
const DRAG_END = 3.4
const B_RUN = 3.1
const B_STAND = 4.0
const B_GRIP = 4.3
const HOPS: readonly number[] = [4.7, 5.3, 5.9]
const HOP_TIME = 0.45
const HOP_DIST = 4.5
const WIN = 6.5
const INK = 7.6
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const KID_HEIGHT = 44
/** はしらの x(目じるし の 赤い 布は、はじめ ここの 下) */
const POLE_X = 27
/** つなを にぎる 高さ(はらの あたり)と、ねころんで いる 高さ */
const ROPE_UP = 73
const ROPE_DOWN = 92
/** 1人目 の 立つ x(はじめ) と、2人目 との あいだ */
const A_FIRST_X = 44
const A_DRAGGED_X = 37
const GAP = 26

const ROPE = '#c9a063'
const ROPE_TWIST = '#9a7440'
const CLOTH = '#e5463b'
const BARK = PALETTE.bark

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── 1人目の うごき ───── */

/** はしって きて、つなを ひろい、ひきずられ、ぴょんと とびながら ひく */
function baseX(t: number): number {
  const come = walk(t, { from: 112, to: A_FIRST_X, start: A_COME, end: A_STAND, build: 'child', height: KID_HEIGHT })
  const drag = walk(t, { from: A_FIRST_X, to: A_DRAGGED_X, start: DRAG, end: DRAG_END, build: 'child', height: KID_HEIGHT, armSwing: 0 })
  return t < DRAG ? come.x : drag.x
}

/** ぴょん と とぶたびに うしろ(右)へ すこし さがる */
function hopShift(t: number): number {
  return HOPS.reduce((sum, h) => sum + HOP_DIST * span(t, h, h + HOP_TIME, easeInOut), 0)
}

function hopLift(t: number): number {
  return Math.max(0, ...HOPS.map((h) => Math.sin(span(t, h, h + HOP_TIME) * Math.PI) * 2.6))
}

const firstX = (t: number): number => baseX(t) + hopShift(t)
const secondX = (t: number): number => firstX(t) + GAP
/** つなが 体に 近い あいだ(にぎって いる あいだ) 1。はなして ゆかに おちると 0 */
const gripped = (t: number): number => span(t, PICK, LIFTED) * (1 - span(t, WIN, WIN + 0.3))
const ropeY = (t: number): number => lerp(ROPE_DOWN, ROPE_UP, gripped(t))
/** 目じるしの 赤い 布の x。1人目 と いっしょに うごく(ひきずられると 左へ、ひくと 右へ) */
const clothX = (t: number): number => POLE_X + firstX(t) - A_FIRST_X

/** のけぞり(度)。ひとりで ひく ときは 少し、ふたりで ひく ときは 大きく */
function backLean(t: number): number {
  const alone = 12 * span(t, LIFTED, LIFTED + 0.4)
  const team = 9 * span(t, B_GRIP, B_GRIP + 0.5) * (1 - span(t, WIN, WIN + 0.25))
  const brace = Math.sin(hopLift(t) * 0.6) * 3
  return alone + team + brace
}

/** うしろを むいた ときの 手の 場所(つな は 体の まえ。のけぞると 手 は うしろへ さがる) */
function gripPoint(x: number, t: number, spread: number): readonly [number, number] {
  const lean = backLean(t)
  return [x + 6 - lean * 0.18 + spread, ropeY(t)]
}

const BANZAI_L: Limb = { swing: 120, bend: 22 }
const BANZAI_R: Limb = { swing: 132, bend: 26 }

function firstKid(t: number): PersonProps {
  const come = walk(t, { from: 112, to: A_FIRST_X, start: A_COME, end: A_STAND, build: 'child', height: KID_HEIGHT })
  const drag = walk(t, { from: A_FIRST_X, to: A_DRAGGED_X, start: DRAG, end: DRAG_END, build: 'child', height: KID_HEIGHT, armSwing: 0 })
  const w = t < DRAG ? come : drag
  const x = firstX(t)
  const near = gripPoint(x, t, 0)
  const far = gripPoint(x, t, 3)
  const g = span(t, A_STAND, PICK + 0.3, easeInOut)
  const win = span(t, WIN + 0.05, WIN + 0.35, easeOut)
  const nearArm = mixLimb(mixLimb(w.pose.leftArm ?? { swing: 0, bend: 8 }, { to: near }, g), BANZAI_L, win)
  const farArm = mixLimb(mixLimb(w.pose.rightArm ?? { swing: 0, bend: 8 }, { to: far }, g), BANZAI_R, win)
  // こしを かがめて つなを ひろい、立ちあがって のけぞる
  const bow = 38 * span(t, A_STAND, PICK + 0.1, easeInOut) * (1 - span(t, PICK + 0.3, LIFTED, easeInOut))
  const cheering = t >= WIN
  const face = cheering ? 'joy' : t >= B_GRIP + 0.35 ? 'strain' : t >= B_GRIP - 0.35 ? 'surprised' : t >= LIFTED ? 'strain' : t >= A_STAND ? 'normal' : 'normal'
  return {
    ...w,
    x,
    y: GROUND,
    look: LOOKS.girl,
    face: cheering ? 'joy' : face,
    lean: -(backLean(t) * (1 - win)),
    lift: Math.max(hopLift(t), Math.sin(span(t, WIN, WIN + 0.5) * Math.PI * 2) * 3 * (t < WIN + 0.5 ? 1 : 0)),
    hairSway: wave(t, 0.4) * (w.moving ? 6 : 1.5) + (t > WIN ? wave(t, 0.36) * 8 : 0),
    pose: { ...w.pose, leftArm: nearArm, rightArm: farArm, torso: bow },
  }
}

function secondKid(t: number): PersonProps {
  const x = secondX(t)
  const runFrom = run(t, { from: 130, to: A_DRAGGED_X + GAP, start: B_RUN, end: B_STAND, build: 'child', height: KID_HEIGHT })
  const near = gripPoint(x, t, 0)
  const far = gripPoint(x, t, 3)
  const g = span(t, B_STAND, B_GRIP, easeInOut)
  const win = span(t, WIN + 0.05, WIN + 0.35, easeOut)
  const nearArm = mixLimb(mixLimb(runFrom.pose.leftArm ?? { swing: 0, bend: 8 }, { to: near }, g), BANZAI_L, win)
  const farArm = mixLimb(mixLimb(runFrom.pose.rightArm ?? { swing: 0, bend: 8 }, { to: far }, g), BANZAI_R, win)
  const face = t >= WIN ? 'joy' : t >= B_GRIP + 0.3 ? 'strain' : 'smile'
  const lift = Math.max(hopLift(t), Math.sin(span(t, WIN + 0.1, WIN + 0.6) * Math.PI * 2) * 3)
  return {
    ...runFrom,
    // はしって きた 場所 から、1人目 の うしろへ(はしり おわったら 1人目 に ついて さがる)
    x: t < B_STAND ? runFrom.x : x,
    y: GROUND,
    look: { ...LOOKS.boy, top: '#e8534a' },
    face,
    lean: -(backLean(t) * span(t, B_STAND, B_GRIP) * (1 - win)),
    lift: runFrom.lift + (t >= B_STAND ? lift : 0),
    opacity: span(t, B_RUN, B_RUN + 0.25),
    pose: { ...runFrom.pose, leftArm: nearArm, rightArm: farArm },
  }
}

/* ───── つな ───── */

/** つなの 一部: 左の はし から 右の はし まで。ゆるんで いる(ゆかに ある)ほど くねる */
function RopeSegment({ t, from, to, hang }: { readonly t: number; readonly from: number; readonly to: number; readonly hang: readonly [number, number] }) {
  const slack = 1 - gripped(t)
  const y = ropeY(t)
  const steps = 14
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const px = lerp(from, to, i / steps)
    return `${i === 0 ? 'M' : 'L'}${px.toFixed(2)} ${(y + Math.sin(px * 0.35) * 1.1 * slack).toFixed(2)}`
  }).join(' ')
  const last = to
  const tail = `Q${(last + (hang[0] - last) * 0.9).toFixed(2)} ${(y + (hang[1] - y) * 0.15).toFixed(2)} ${hang[0].toFixed(2)} ${hang[1].toFixed(2)}`
  const d = `${pts} ${tail}`
  return (
    <>
      <path d={d} fill="none" stroke={ROPE} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={ROPE_TWIST} strokeWidth="1.7" strokeLinecap="butt" strokeDasharray="0.6 1.4" opacity="0.7" />
    </>
  )
}

/** つなの まんなかの 目じるし(赤い 布)。つなに むすばれて ぶらさがる */
function Cloth({ t }: { readonly t: number }) {
  const x = clothX(t)
  const y = ropeY(t) + Math.sin(x * 0.35) * 1.1 * (1 - gripped(t))
  return <path d={`M${x - 1.8} ${y} L${x + 1.8} ${y} L${x + 1.6} ${y + 6} L${x} ${y + 4.6} L${x - 1.6} ${y + 6} Z`} fill={CLOTH} />
}

/** 1人目 の held: つなの 左はし(画面の そと)から 手の さきまで。ぜんぶ 体の まえ を 通る */
function FirstRope({ t, x }: { readonly t: number; readonly x: number }) {
  const hold = span(t, B_STAND, B_GRIP)
  const handX = x + 6
  const tail: readonly [number, number] = [lerp(handX + 7, handX + GAP - 6, hold), lerp(ropeY(t) + 22 * gripped(t), ropeY(t), hold)]
  return (
    <>
      <RopeSegment t={t} from={-6} to={handX} hang={tail} />
      <Cloth t={t} />
    </>
  )
}

/** 2人目 の held: 1人目 の つな の つづき(体の まえ を 通って、うしろへ たれる) */
function SecondRope({ t, x }: { readonly t: number; readonly x: number }) {
  if (t < B_STAND) return null
  const handX = x + 6
  const start = handX - GAP + 3
  return <RopeSegment t={t} from={start} to={handX + 4} hang={[handX + 9, GROUND - 1.5]} />
}

/* ───── おくで おうえん する 子 ───── */

const CHEER_X = 66
const CHEER_Y = 60
const CHEER_HEIGHT = 38

function cheerAt(t: number): PersonProps & { readonly flagTip: number } {
  const calling = during(t, 3.0, B_RUN + 0.2, 0.15)
  const joy = span(t, B_GRIP + 0.2, B_GRIP + 0.5)
  const sway = wave(t, 0.5)
  // はじめ は 旗を ふって おうえん、まんなかで「おーい」と よぶ、さいごは とびはねて ふる
  const right: Limb = { swing: lerp(140, 158, joy) + sway * (joy > 0 ? 18 : 12), bend: 10 }
  const left: Limb = calling > 0 ? { swing: 125, bend: 30 } : { swing: lerp(20, 150, joy) - sway * 10 * joy, bend: 14 }
  const face = t >= WIN ? 'joy' : calling > 0 ? 'surprised' : t >= B_GRIP + 0.3 ? 'joy' : t >= LIFTED ? 'worried' : 'smile'
  return {
    x: CHEER_X,
    y: CHEER_Y,
    build: 'child',
    height: CHEER_HEIGHT,
    facing: 'front',
    look: LOOKS.little,
    face,
    lift: joy * Math.abs(Math.sin(t * 7)) * 2.4,
    hairSway: sway * 6,
    opacity: span(t, 1.2, 1.5),
    pose: { rightArm: right, leftArm: left },
    flagTip: sway,
  }
}

/** 旗: 手の 上に ぼうが のび、先に 赤い 布 が たなびく(ぼうは 手の 画面の 上) */
function Flag({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const wag = Math.sin(t * 9) * 1.4
  const [hx, hy] = hand
  return (
    <>
      <line x1={hx} y1={hy + 3} x2={hx} y2={hy - 12} stroke={BARK} strokeWidth="0.9" strokeLinecap="round" />
      <path d={`M${hx} ${hy - 12} Q${hx + 5} ${hy - 13.5 + wag} ${hx + 10} ${hy - 10 + wag} Q${hx + 5} ${hy - 9 + wag * 0.5} ${hx} ${hy - 6.5} Z`} fill={CLOTH} />
    </>
  )
}

/* ───── はしら(1・2画目) ───── */

/** はしら と よこ木。下から のびて、よこ木に 小さな 三角旗 が さがる */
function Pole({ t }: { readonly t: number }) {
  const grow = span(t, 0.1, 0.7, backOut)
  const flap = Math.sin(t * 4) * 0.6
  return (
    <Layer scaleY={grow} origin={[POLE_X, 96]} opacity={span(t, 0.05, 0.2)}>
      <ellipse cx={POLE_X} cy="96.2" rx="6" ry="1.4" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={2} color={BARK} width={3.4} />
      <Bone char={CHAR} n={1} color={BARK} width={2.8} />
      {[17.5, 27.5, 37.5].map((x, i) => (
        <path key={x} d={`M${x} 44 L${x + 3.6} ${44 + flap * (i % 2 === 0 ? 1 : -1)} L${x + 1.8} 51 Z`} fill={i === 1 ? '#f4c542' : CLOTH} />
      ))}
      <circle cx={POLE_X} cy="17" r="2.2" fill="#f4c542" />
    </Layer>
  )
}

/* ───── はらっぱ・あいて・にぎやかし ───── */

/** はしらも 人も のる、ひろい はらっぱ(奥の ほうまで つづく) */
function Field({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, easeOut)
  return (
    <Layer opacity={grow}>
      <Sun t={t} x={13} y={13} />
      <Hills y={-46} />
      <Clouds t={t} at={[[-4, 22, 0.9], [92, 14, 0.8]]} />
      <path d="M-4 52 Q28 46 56 50 T113 49 V110 H-4 Z" fill={PALETTE.grass} />
      <path d="M-4 74 Q40 70 113 76 V82 Q50 76 -4 80 Z" fill="#b7de98" opacity="0.7" />
      {[10, 52, 94, 30, 76].map((x, i) => (
        <Tuft key={x} x={x} y={i < 3 ? 99 : 66} color={PALETTE.leaf} size={i < 3 ? 1 : 0.7} />
      ))}
    </Layer>
  )
}

/** かった ほうの いきおい で、つなの 左がわ(あいて)が どしん と しりもち。けむりが 左はしに あがる */
function Opponents({ t }: SceneProps) {
  const p = span(t, WIN + 0.05, WIN + 0.75)
  return <Dust x={5} y={95} p={p} reach={12} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const first = firstKid(t)
  const second = secondKid(t)
  const cheer = cheerAt(t)
  const cheerRig = personRig(cheer)
  const flagHand = cheerRig.world.arms.right.end
  const sweat = during(t, LIFTED + 0.3, B_RUN, 0.2)
  const head = personRig(first).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Field t={t} />
        <Person {...cheer} />
        <Layer opacity={cheer.opacity}>
          <Flag t={t} hand={flagHand} />
        </Layer>
        <Pole t={t} />
        <Person {...first} opacity={span(t, A_COME - 0.05, A_COME + 0.1)} held={<FirstRope t={t} x={first.x} />} />
        <Person {...second} held={<SecondRope t={t} x={second.x} />} />
        <Sweat t={t} x={head[0] - 4} y={head[1] - 6} show={sweat} />
        <Opponents t={t} />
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
    { at: 0, label: 'はらっぱに はしら が たつ', sound: 'pop' },
    { at: A_COME, label: '女の子が ひとりで つなを にぎる' },
    { at: DRAG, label: 'ひとりでは ひきずられて しまう', sound: 'pop' },
    { at: B_RUN, label: '男の子が はしって きて つなを にぎる' },
    { at: HOPS[0], label: 'せーの! 力を 合わせて ひく', sound: 'pop' },
    { at: WIN, label: 'やった! 赤い 布が こえた', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '協 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
