/*
 * 銅(どう): かけっこで 3いに なった子が、ちゃいろい どうメダルを もらう。
 *
 * ほね(画と絵の対応)
 *   1〜8画目(金)  … メダルを わたす 先生と、メダルを うけとる 子(左がわ)の あたり
 *   9〜14画目(同) … ひだり がわ の 子が 見せる、まるい メダル の まわり(右がわ)
 *   (「金と おなじ かたちの メダル」。金メダルの 金と、どうメダルの 銅は 同じ 部分を もつ)
 *   絵は だいたい の ばしょ だけ 合わせ、字は <Ink> が 書く
 *
 * ながれ
 *   かけっこ。3人が はしって、子は 3ばんめに ゴール → 2人は よろこび、子は がっかり
 *   → 先生が メダルを もって あるいてくる → 子が 顔を あげて、ゆっくり 近づく
 *   → 先生が メダルを くびに かけてくれる → 子は にっこり、りょうてで メダルを 見せる
 *   → ほね が ひかって、絵が うすくなり、字「銅」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, Person, personRig, posture, run, Sigh, Sweat, turnAround, walk, holdPose, type Limb, type LimbAngles, type PersonProps, type Placement } from '../sceneFigures'

const CHAR = '銅'

/** くぎり の時間(秒) */
const GOAL_A = 2.1
const GOAL_B = 2.6
const GOAL_KID = 3.0
/** 子が がっかり から 先生の ほうへ むきなおる */
const TURN_TO = 4.4
const KID_WALK = 4.9
const KID_ARRIVE = 5.5
/** 先生が あるいてくる */
const TEACHER_WALK = 3.5
const TEACHER_STOP = 4.9
/** メダルを くびに かける */
const HANG = 5.6
const HUNG = 6.3
/** 子が 正面を むいて、メダルを 見せる */
const SHOW = 6.5
const INK = 7.7
const DONE = 11.0
const DURATION = 11.8

const GROUND = 98
/** ゴールの せん(ここを 越えたら ゴール) */
const LINE_X = 62
const KID_GOAL_X = 68
const KID_FINAL_X = 64
const TEACHER_X = 38

const DOWN: LimbAngles = { swing: 4, bend: 8 }
const MEDAL_BRONZE = '#b86f3a'
const MEDAL_DARK = '#8c4f26'
const MEDAL_LIGHT = '#e0a068'
const RIBBON = '#3b6fb5'

type Point = readonly [number, number]

/** 子の 場所と かっこう(はしる → がっかり → 先生へ むく → あるく → 正面) */
function kidAt(t: number): Placement & { readonly face: NonNullable<PersonProps['face']> } {
  const base = { build: 'child', height: 44, y: GROUND } as const
  if (t < TURN_TO) {
    const r = run(t, { from: -14, to: KID_GOAL_X, start: 0.3, end: GOAL_KID, build: 'child', height: 44 })
    const slump = span(t, GOAL_KID, GOAL_KID + 0.5, easeOut)
    // はしり おわったら、かたで いきを して うなだれる
    const breath = Math.sin(t * 7) * 1.5 * slump
    const pose = { ...r.pose, ...(r.moving ? {} : { torso: 14 * slump + breath, head: 14 * slump }) }
    return { ...base, ...r, pose, y: GROUND, face: t < GOAL_KID ? 'strain' : 'sad' }
  }
  if (t < SHOW) {
    const w = walk(t, { from: KID_GOAL_X, to: KID_FINAL_X, start: KID_WALK, end: KID_ARRIVE, build: 'child', height: 44, armSwing: 14 })
    const turn = turnAround(t, TURN_TO, 'right', 'left')
    const face = t < KID_WALK ? 'surprised' : t < HANG ? 'normal' : 'smile'
    return { ...base, ...w, ...turn, pose: { ...w.pose, head: t < KID_WALK ? -6 : 0 }, y: GROUND, face }
  }
  const turn = turnAround(t, SHOW, 'left', 'front')
  return { ...base, x: KID_FINAL_X, y: GROUND, ...turn, pose: {}, face: 'joy' }
}

/** 先生の かっこう。メダルを もって あるいてきて、りょうてを まえへ さしだす */
function teacherAt(t: number): Placement {
  const w = walk(t, { from: -18, to: TEACHER_X, start: TEACHER_WALK, end: TEACHER_STOP, build: 'adult', height: 58, armSwing: 18 })
  const place: Placement = { x: TEACHER_X, y: GROUND, build: 'adult', height: 58, facing: 'right', pose: {} }
  const offer = holdPose(place, 'offer', 6).pose
  const give = span(t, TEACHER_STOP, TEACHER_STOP + 0.4, easeInOut)
  const back = span(t, HUNG - 0.2, HUNG + 0.4, easeInOut)
  const arm = (side: 'leftArm' | 'rightArm'): Limb | undefined => {
    const target = offer[side]
    if (!target) return w.pose[side]
    return mixLimb(mixLimb(w.pose[side] ?? DOWN, target, give), DOWN, back)
  }
  return { ...w, y: GROUND, pose: t < TEACHER_STOP ? w.pose : { leftArm: arm('leftArm'), rightArm: arm('rightArm') } }
}

/** メダル。ribbon の 2つの はしを a・b に、まるい ほんたいは その 下に ぶらさがる */
function Medal({ a, b, drop, pop }: { readonly a: Point; readonly b: Point; readonly drop: number; readonly pop: number }) {
  const mx = (a[0] + b[0]) / 2
  const my = (a[1] + b[1]) / 2 + drop
  const r = 4.3 * Math.max(0, pop)
  return (
    <g>
      <path d={`M${a[0]} ${a[1]} L${mx} ${my - r + 0.4} M${b[0]} ${b[1]} L${mx} ${my - r + 0.4}`} fill="none" stroke={RIBBON} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={mx} cy={my} r={r} fill={MEDAL_BRONZE} />
      <circle cx={mx} cy={my} r={r * 0.72} fill="none" stroke={MEDAL_DARK} strokeWidth="0.7" />
      <circle cx={mx - r * 0.3} cy={my - r * 0.32} r={r * 0.22} fill={MEDAL_LIGHT} />
    </g>
  )
}

/** ゴールの せん と、はしる トラック */
function Track() {
  return (
    <g>
      <rect x="-2" y="84" width="113" height="19" rx="2" fill="#e8c997" />
      <path d="M-2 92.5 H111 M-2 99 H111" stroke="#ffffff" strokeWidth="0.7" opacity="0.7" />
      <path d={`M${LINE_X - 1} 84 L${LINE_X + 2} 84 L${LINE_X + 3} 103 L${LINE_X} 103 Z`} fill="#ffffff" opacity="0.9" />
    </g>
  )
}

/** 前に ゴールした 子。ゴール したあと、りょうてを あげて よろこぶ(1ばん)・手を ふる(2ばん) */
function Racer({ t, lane, goalAt, goalX, height, look, cheer }: { readonly t: number; readonly lane: number; readonly goalAt: number; readonly goalX: number; readonly height: number; readonly look: PersonProps['look']; readonly cheer: 'banzai' | 'wave' }) {
  const r = run(t, { from: -14, to: goalX, start: goalAt === GOAL_A ? 0.4 : 0.35, end: goalAt, build: 'child', height })
  if (t < 0.35) return null
  const up = span(t, goalAt, goalAt + 0.35, easeOut) * (1 - span(t, TURN_TO - 0.3, TURN_TO + 0.3))
  const raise = posture(cheer, 'right')
  const pose = r.moving
    ? r.pose
    : { leftArm: mixLimb(DOWN, raise.leftArm ?? DOWN, up), rightArm: mixLimb(DOWN, raise.rightArm ?? DOWN, up) }
  return <Person {...r} y={lane} pose={pose} look={look} face={r.moving ? 'strain' : 'joy'} lift={r.moving ? r.lift : Math.abs(Math.sin((t - goalAt) * 6)) * 1.6 * up} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const kid = kidAt(t)
  const teacher = teacherAt(t)
  const kidRig = personRig({ ...kid, pose: {} })
  const shoulderMid: Point = [(kidRig.world.arms.left.root[0] + kidRig.world.arms.right.root[0]) / 2, (kidRig.world.arms.left.root[1] + kidRig.world.arms.right.root[1]) / 2]
  const neckA: Point = [shoulderMid[0] - 2.2, shoulderMid[1] - 1]
  const neckB: Point = [shoulderMid[0] + 2.2, shoulderMid[1] - 1]
  // 先生の てから ぶらさがる とき の ほどよい ばしょ(あいてに わたす まで)
  const grip = personRig(teacher).world.arms.left.end
  const handoff = span(t, HANG, HUNG, easeInOut)
  const lerp = (p: Point, q: Point): Point => [mix(handoff, 0, 1, p[0], q[0]), mix(handoff, 0, 1, p[1], q[1])]
  const medalA = lerp([grip[0] - 0.6, grip[1]], neckA)
  const medalB = lerp([grip[0] + 0.6, grip[1]], neckB)
  const medalDrop = mix(handoff, 0, 1, 6, 6.5)
  // 見せる とき: メダルを むねの 前へ 少し もちあげる
  const present = span(t, SHOW + 0.15, SHOW + 0.7, backOut)
  const medalMid: Point = [(medalA[0] + medalB[0]) / 2, (medalA[1] + medalB[1]) / 2 + medalDrop - present * 3.2]
  const shown = t >= SHOW
  const hands = holdMedal(medalMid, present)
  const joy = during(t, SHOW + 0.2, INK - 0.3, 0.2)
  const kidPose = shown ? { ...kid.pose, ...hands } : kid.pose
  const hop = shown ? Math.abs(Math.sin((t - SHOW) * 6)) * 2.2 * joy : 0
  const sweat = during(t, GOAL_KID + 0.1, TURN_TO, 0.2)
  const sigh = during(t, GOAL_KID + 0.3, TURN_TO - 0.1, 0.2)
  const head = kidRig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Track />
        <Racer t={t} lane={90} goalAt={GOAL_A} goalX={98} height={40} look={LOOKS.girl} cheer="banzai" />
        <Racer t={t} lane={94} goalAt={GOAL_B} goalX={84} height={42} look={{ ...LOOKS.boy, top: CLOTHES.green.top }} cheer="wave" />
        {t >= 3.5 && <Person {...teacher} look={LOOKS.woman} face="smile" />}
        {t >= 0.3 && <Person {...kid} pose={kidPose} lift={(kid.lift ?? 0) + hop} look={{ ...LOOKS.boy, top: CLOTHES.red.top }} />}
        <Sweat t={t} x={head[0] - 6} y={head[1] - 4} show={sweat} />
        <Sigh x={head[0] - 6} y={head[1] + 4} p={span(t, GOAL_KID + 0.3, TURN_TO - 0.1, easeOut)} show={sigh} />
        {t >= TEACHER_WALK && <Medal a={medalA} b={medalB} drop={medalDrop - present * 3.2} pop={span(t, TEACHER_WALK - 0.1, TEACHER_WALK + 0.2)} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** りょうてで メダルの りょうがわを もつ(正面) */
function holdMedal(mid: Point, k: number) {
  const reach = (side: -1 | 1): LimbAngles | { readonly to: Point; readonly depth: number } => ({ to: [mid[0] + side * 4.6, mid[1]], depth: 4 * k })
  return { rightArm: k > 0.02 ? reach(-1) : DOWN, leftArm: k > 0.02 ? reach(1) : DOWN }
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'かけっこが はじまる', sound: 'pop' },
    { at: GOAL_KID, label: '3ばんめに ゴール。がっかり' },
    { at: TEACHER_WALK, label: '先生が メダルを もってくる' },
    { at: HANG, label: 'メダルを くびに かける', sound: 'pop' },
    { at: SHOW, label: 'どうメダル! にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '銅 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
