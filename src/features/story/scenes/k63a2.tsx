/*
 * 探(さがす): りすが かくした どんぐりを、木の あなに 手を入れて さがす。
 *
 * ほね(画と絵の対応)
 *   1画目(一)   … 立てふだ(みちしるべ)の 上の 板。どんぐりの しるしが かいてあり、木のほうを さす
 *   2画目(丨)   … 立てふだの 柱
 *   3画目(ノ)   … 立てふだの 下の 板(木の うえのほうを さして ななめ)
 *   4〜7画目    … 木の 上のほうの えだと しげみ(どんぐりが なる ところ)
 *   8画目(一)   … 木の よこに のびた 大きな えだ
 *   9画目(丨)   … 木の みき(まんなかに どんぐりを かくした あな)
 *   10・11画目  … みきから ななめに おりる 大きな えだ(左右)
 *   ※ 手(扌)は、あなに 手を入れる 子どもの うで。子どもは 人の 大きさの まま、あなの 前で しゃがむ
 *
 * ながれ
 *   木が そだち、立てふだが たつ
 *   → りすが どんぐりを くわえて はしってきて、みきの あなに かくし、木を のぼって いなくなる
 *   → 女の子が あるいてきて、どんぐりを さがして きょろきょろ。あなに 気づく
 *   → しゃがんで 手を入れ、ごそごそ さがす → どんぐりを 見つけて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「探」が のこる
 *
 * 人は Person(あるきは walk、しゃがみは posture('squat'))。りす・どんぐり・あな は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Question, Sigh, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '探'

/** くぎり の時間(秒) */
const SQ_RUN = 0.8
const SQ_JUMP = 1.8
const SQ_STASH = 2.1
const SQ_CLIMB = 2.5
const SQ_GONE = 3.5
const ARRIVE_FROM = 2.7
const ARRIVE_TO = 4.5
/** きょろきょろ → あなに 気づく */
const LOOK = 4.6
const NOTICE = 5.6
const SQUAT = 5.8
const REACH = 6.2
/** ごそごそ さがす */
const RUMMAGE_TO = 7.4
const PULL = 7.9
const STAND = 8.0
const INK = 8.7
const DONE = 11.1
const DURATION = 12

const GROUND = 96
/** 子どもの 立つ ばしょ(こし の x)。しゃがんで あなに 手が とどく ところ */
const KID_X = 47
const KID_HEIGHT = 44
/** みきの あな(左がわの めん) */
const HOLE: readonly [number, number] = [64.4, 82.5]
const HOLE_RX = 3
const HOLE_RY = 4.2

type Pt = readonly [number, number]

const FUR = '#b86b3a'
const FUR_DARK = '#8f4f28'
const FUR_BELLY = '#f4d9b0'
const WOOD = '#d9a766'
const WOOD_DARK = '#a5764b'
const NUT = '#c98a3f'
const NUT_CAP = '#7a4a2a'

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** どんぐり(x, y は まんなか。s は 大きさ) */
function Acorn({ x, y, s = 1 }: { readonly x: number; readonly y: number; readonly s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0.7" rx="1.5" ry="2" fill={NUT} />
      <path d="M-1.9 -0.4 Q-1.9 -2.2 0 -2.3 Q1.9 -2.2 1.9 -0.4 Q0 0.3 -1.9 -0.4 Z" fill={NUT_CAP} />
      <path d="M0 -2.3 v-0.9" stroke={NUT_CAP} strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** 木: みき・えだ・しげみ。みきの あな は ここで 描く */
function BigTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  return (
    <>
      <ellipse cx="66" cy="97.6" rx={24 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[66, GROUND]}>
        <path d="M55 97.5 Q61.5 92 61 84 L71 84 Q70.5 92 77 97.5 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={10} />
        <path d="M68.6 52 q1.4 5 0 10 M63 70 q-1.2 4 0.2 7" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
        {/* あな: ふちの 色 と おくの くらがり */}
        <ellipse cx={HOLE[0]} cy={HOLE[1]} rx={HOLE_RX + 0.9} ry={HOLE_RY + 0.9} fill={PALETTE.barkDark} />
        <ellipse cx={HOLE[0]} cy={HOLE[1]} rx={HOLE_RX} ry={HOLE_RY} fill="#2e1c12" />
      </Layer>
      <Layer scale={boughs} origin={[66, 55]}>
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={4.4} from={0.28} />
        {/* ななめに おりる えだ は 短く して、しゃがむ 子どもに ぶつからない ように */}
        <Bone char={CHAR} n={10} color={PALETTE.bark} width={4} to={0.3} />
        <Bone char={CHAR} n={11} color={PALETTE.bark} width={4} to={0.62} />
        <circle cx="87.5" cy="66" r="6" fill={PALETTE.leafDark} />
        <circle cx="85.8" cy="63.6" r="4" fill={PALETTE.leaf} />
        <circle cx="57.4" cy="67" r="3.6" fill={PALETTE.leafDark} />
      </Layer>
    </>
  )
}

/** しげみ(どんぐりが なる)。りすが のぼって 見えなくなる ように、りすより 手前に 描く */
function Crown({ t }: SceneProps) {
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <Canopy x={68} y={24} r={28} grow={span(t, 0.5, 1)} sway={sway} />
      {/* しげみの どんぐり */}
      <Layer scale={span(t, 0.8, 1.1, backOut)} origin={[68, 30]}>
        <Acorn x={52} y={37} />
        <Acorn x={84} y={36} />
        <Acorn x={70} y={42} />
      </Layer>
    </>
  )
}

/** 立てふだ: どんぐりの しるしの 板が、木のほうを さす(1・2・3画目) */
function Signpost({ t }: SceneProps) {
  const pop = span(t, 0.15, 0.65, backOut)
  return (
    <Layer scale={pop} origin={[29.6, GROUND]}>
      <ellipse cx="29.6" cy="97.4" rx="6" ry="1.6" fill="#000000" opacity="0.1" />
      {/* 柱(2画目) */}
      <rect x="27.7" y="15" width="3.8" height="82" rx="1.2" fill={WOOD_DARK} />
      {/* 下の 板(3画目): 木の 上の ほうを さして ななめ */}
      <g transform="rotate(-33 24.6 60.7)">
        <path d="M8 57.9 H34 L39.5 60.7 L34 63.5 H8 Z" fill={WOOD} />
        <path d="M10 59.2 H30" stroke={WOOD_DARK} strokeWidth="0.5" opacity="0.6" />
      </g>
      {/* 上の 板(1画目): 木のほう(右)を さす。どんぐりの しるし */}
      <path d="M11 33.4 H36 L41.5 37 L36 40.6 H11 Z" fill={WOOD} />
      <path d="M13 34.8 H33" stroke={WOOD_DARK} strokeWidth="0.5" opacity="0.6" />
      <Acorn x={19.5} y={37.4} s={1.5} />
      <rect x="29.6" y="35.6" width="1.4" height="1.4" rx="0.5" fill={WOOD_DARK} />
    </Layer>
  )
}

/* ───── りす ───── */

/** りす(右むき。あし の 下 が 0,0 。くち に どんぐり を くわえる) */
function Squirrel({ carry, flap }: { readonly carry: boolean; readonly flap: number }) {
  return (
    <>
      {/* しっぽ: せなか から ふんわり 立つ */}
      <g transform={`rotate(${flap * 4} -3 -4)`}>
        <path d="M-2.4 -3 Q-9.6 -2.6 -8.4 -10.6 Q-7.4 -16.4 -2.6 -14.6 Q-5.6 -10 -0.6 -6.4 Z" fill={FUR} />
        <path d="M-8.4 -10.6 Q-7.4 -16.4 -2.6 -14.6 Q-5.6 -12 -6.4 -9.6 Z" fill={FUR_BELLY} opacity="0.85" />
      </g>
      <ellipse cx="-1.6" cy="-0.8" rx="2.2" ry="1" fill={FUR_DARK} />
      <ellipse cx="0.2" cy="-4.2" rx="4.4" ry="3.3" fill={FUR} />
      <ellipse cx="1.4" cy="-3.4" rx="2.4" ry="2" fill={FUR_BELLY} />
      <ellipse cx="3.6" cy="-1" rx="1.3" ry="0.9" fill={FUR_DARK} />
      {/* あたま */}
      <circle cx="4.2" cy="-7.4" r="2.7" fill={FUR} />
      <ellipse cx="3" cy="-10.1" rx="0.85" ry="1.3" fill={FUR_DARK} />
      <ellipse cx="6.2" cy="-6.6" rx="1.3" ry="1" fill={FUR_BELLY} />
      <circle cx="5.2" cy="-8" r="0.5" fill="#2b2b2b" />
      <circle cx="7.3" cy="-6.9" r="0.4" fill="#2b2b2b" />
      {carry && <Acorn x={7.6} y={-4.3} s={0.9} />}
    </>
  )
}

/** りす の うごき: はしって きて → ジャンプ → あなに かくす → みきを のぼる */
function SquirrelAct({ t }: SceneProps) {
  if (t < SQ_RUN || t >= SQ_GONE) return null
  const run = span(t, SQ_RUN, SQ_JUMP)
  const jump = span(t, SQ_JUMP, SQ_STASH, easeOut)
  const turn = span(t, SQ_CLIMB, SQ_CLIMB + 0.25, easeInOut)
  const climb = span(t, SQ_CLIMB + 0.2, SQ_GONE, easeInOut)
  const carry = t < SQ_STASH + 0.2
  // はしる あいだ は ぴょん ぴょん はねる
  const hop = t < SQ_JUMP ? Math.abs(Math.sin(run * Math.PI * 7)) * 2.4 : 0
  const x0 = lerp(-8, 53, run)
  const x = lerp(lerp(x0, 58.6, jump), 60.8, turn)
  const baseY = lerp(GROUND, 84.5, jump)
  const y = baseY - hop - Math.sin(jump * Math.PI) * 4 - climb * 46
  const rot = -turn * 82
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})`}>
      <Squirrel carry={carry} flap={wave(t, 0.5)} />
    </g>
  )
}

/* ───── 子ども ───── */

const STAND_POSE = posture('stand', 'right')
const SQUAT_POSE = posture('squat', 'right')
/** あなに 手を 入れる(あなの ふち) */
const IN_HOLE: Pt = [HOLE[0] - 1.2, HOLE[1] + 0.4]
/** 見つけた どんぐりを 高く かかげる 手の ばしょ */
const RAISED: Pt = [53, 54]

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -8, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT })
  const down = span(t, SQUAT, SQUAT + 0.4, easeInOut) * (1 - span(t, STAND, STAND + 0.5, easeInOut))
  const base = t < ARRIVE_TO ? walking.pose : mixPose(STAND_POSE, SQUAT_POSE, down)
  const hang: Limb = base.leftArm ?? { swing: 6, bend: 8 }
  // ごそごそ: あなの なかで 手を ゆらす
  const rummage = t >= REACH + 0.25 && t < RUMMAGE_TO ? 1 : 0
  const wiggle: Pt = [IN_HOLE[0] + wave(t, 0.34) * 0.9 * rummage, IN_HOLE[1] + wave(t, 0.5) * 1.6 * rummage]
  const inside: Limb = { to: wiggle }
  const out: Limb = { to: [HOLE[0] - 7, HOLE[1] - 3] }
  const raised: Limb = { to: RAISED }
  const leftArm = keyed<Limb>(
    t,
    [
      [REACH - 0.1, hang],
      [REACH + 0.25, inside],
      [RUMMAGE_TO, inside],
      [PULL, out],
      [STAND + 0.1, out],
      [STAND + 0.6, raised],
    ],
    mixLimb
  )
  // ぞくぞくと うれしくて からだが ゆれる
  const cheer = span(t, STAND + 0.5, STAND + 0.9)
  const torso = (base.torso ?? 0) + rummage * wave(t, 0.5) * 2 + (t >= STAND + 0.5 ? wave(t, 0.4) * 2 * cheer : 0)
  const searching = t >= LOOK && t < NOTICE
  const found = t >= PULL
  const face = found ? 'joy' : t >= NOTICE ? (t >= REACH + 0.25 && t < PULL - 0.1 ? 'worried' : 'surprised') : searching ? 'worried' : 'smile'
  // きょろきょろ: 地面 → 木の 上 → 地面 → あな の じゅんに 目線 を うつす
  const gazeY = searching ? 0.7 * Math.abs(wave(t - LOOK, 1.2)) - 0.5 * during(t, LOOK + 0.2, LOOK + 0.6, 0.15) : 0.3
  const head = (base.head ?? 0) + (searching ? wave(t - LOOK, 0.9) * 8 : 0)
  return {
    ...walking,
    y: GROUND,
    facing: 'right',
    look: LOOKS.girl,
    face,
    gazeY,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + (found ? wave(t, 0.36) * 6 : 0),
    lift: found && t >= STAND + 0.5 ? Math.max(0, Math.sin((t - STAND - 0.5) * 9)) * 2 * (1 - span(t, STAND + 1.3, STAND + 1.6)) : 0,
    pose: { ...base, leftArm, torso, head },

  }
}

/** ごそごそ の しるし(あなの よこ で 小さな 線が ふるえる) */
function RustleMarks({ t }: SceneProps) {
  const show = during(t, REACH + 0.3, RUMMAGE_TO, 0.15)
  if (show <= 0) return null
  const k = wave(t, 0.34) * 0.8
  return (
    <g opacity={show} stroke="#6b4a33" strokeWidth="0.8" strokeLinecap="round" fill="none">
      <path d={`M${HOLE[0] + 5} ${HOLE[1] - 7 + k} q2 -1.4 3.6 0`} />
      <path d={`M${HOLE[0] + 6} ${HOLE[1] - 3.4 - k} q2.6 -0.8 4.4 0.4`} />
      <path d={`M${HOLE[0] + 5.6} ${HOLE[1] + 0.6 + k} q2.2 0.2 3.8 1.2`} />
    </g>
  )
}

/** しげみから 葉が 1まい ひらひら おちる */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 1.2, 4.2)
  if (p <= 0 || p >= 1) return null
  const x = 90 - p * 28 + Math.sin(p * 9) * 5
  return <path d="M0 -2.8 Q2.6 0 0 2.8 Q-2.6 0 0 -2.8 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${34 + p * 60}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

/** 小鳥が 木の よこの えだ に とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 3.6, 4.4, easeOut)
  const leave = span(t, STAND + 0.5, STAND + 1.2, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const landed = arrive >= 1 && leave <= 0
  const x = arrive < 1 ? lerp(118, 80, arrive) : lerp(80, 120, leave)
  const y = (arrive < 1 ? lerp(10, 51.4, arrive) - Math.sin(arrive * Math.PI) * 6 : lerp(51.4, 10, leave)) - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)
  return <Bird x={x} y={y} t={t} flying={!landed} facing={leave > 0 ? 'right' : 'left'} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // どんぐり: 見つけた しゅんかん から 手の中
  const acornShown = t >= PULL - 0.15
  const acornPop = span(t, PULL - 0.15, PULL + 0.15, backOut)
  const kidPop = span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Signpost t={t} />
        <BigTree t={t} />
        <SquirrelAct t={t} />
        <Crown t={t} />
        <RustleMarks t={t} />
        <Songbird t={t} />
        <FallingLeaf t={t} />
        <Layer opacity={kidPop}>
          <Person {...kid} />
          <Question x={head[0] + 5} y={head[1] - 9} show={during(t, LOOK + 0.1, NOTICE - 0.2, 0.2)} t={t} />
          <Notice x={head[0] + 5} y={head[1] - 8} r={2.6} show={during(t, NOTICE, NOTICE + 0.45, 0.1)} />
          <Sigh x={head[0] + 6} y={head[1] + 3} dir={1} p={span(t, ARRIVE_TO - 0.2, ARRIVE_TO + 0.3, easeOut)} show={during(t, ARRIVE_TO - 0.2, ARRIVE_TO + 0.3, 0.15)} />
          {acornShown && <Acorn x={hand[0]} y={hand[1] - 1.4} s={1.9 * acornPop} />}
        </Layer>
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
    { at: 0, label: '木が そだち、立てふだが たつ', sound: 'pop' },
    { at: SQ_RUN, label: 'りすが どんぐりを くわえて はしってくる' },
    { at: SQ_STASH, label: 'みきの あなに どんぐりを かくす', sound: 'pop' },
    { at: ARRIVE_FROM, label: '女の子が どんぐりを さがしに くる' },
    { at: LOOK, label: 'きょろきょろ。ない なあ' },
    { at: NOTICE, label: 'あなに 気づいて しゃがむ', sound: 'pop' },
    { at: REACH, label: '手を入れて、ごそごそ さがす' },
    { at: PULL, label: 'みつけた! どんぐり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '探 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
