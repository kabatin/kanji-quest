/*
 * 預(あずける): 旅行に いく人が、となりの おばあさんに あたまを 下げて、いぬを あずける。
 *
 * ほね(画と絵の対応)
 *   予(1〜4画目) … 左がわ。りょこうの よていを かんがえる おとこの人(4画目 が 人の どう と あし)
 *   頁(5〜13画目)… 右がわ。うけとる おばあさんの 体(7画目 が どう、12・13画目 が あし)
 *   ※ 絵は 人や いぬ の 形を まもる ことを いちばんに して、字とは「だいたい 同じ 場所」だけ そろえる
 *
 * ながれ
 *   となりの 家が たつ → おとこの人が いぬを つれて あるいてくる(りょこうの たのしみで にこにこ)
 *   → 立ちどまって ひこうきの ゆめ(ふきだし)→ ふと いぬを 見て、こまった かお(いぬも しょんぼり)
 *   → おばあさんに「おねがいします」と あたまを 下げる → おばあさんが うなずき、リードを うけとる
 *   → いぬが よろこんで しっぽを ふる(なでられて ハート)→ おとこの人は ほっとして 手を ふる
 *   → ほね が ひかって、絵が うすくなり、字「預」が のこる
 *
 * 人は Person(あるきは walk、おじぎは posture('bow')、うでの うごきは mixLimb)。
 * いぬ・リード・ふきだし は 部品に ない ので ここで 描く(いぬは 「ほしい部品」)。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, House, LOOKS, mixLimb, mixPose, Person, personRig, posture, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '預'

/** くぎり の時間(秒) */
const WALK_FROM = 0.6
const ARRIVE = 3.0
const THOUGHT_TO = 4.0
const WORRY = 3.7
const BOW = 4.3
const BOW_UP = 5.3
const TAKE = 5.6
const PAT = 6.4
const WAVE = 7.2
const INK = 8.2
const DONE = 11.3
const DURATION = 12

const GROUND = 96
const OWNER_HEIGHT = 56
const OLD_HEIGHT = 52
/** おとこの人が 立ちどまる x と、いぬ の 先まわり(いぬは 人の まえ) */
const OWNER_STOP = 30
const DOG_AHEAD = 16
const OLD_X = 78
const OLD_STOP = 69
/** いぬ の 大きさ(下の Dog は 足もとが 0,0 の 小さな 座標) */
const DOG_SCALE = 1.25
/** いぬ の くび(リード の つなぎ目)と あたま の 場所(足もと から) */
const COLLAR: readonly [number, number] = [5.6 * DOG_SCALE, -9.8 * DOG_SCALE]
const DOG_HEAD: readonly [number, number] = [9 * DOG_SCALE, -16 * DOG_SCALE]

const DOG_FUR = '#d9a066'
const DOG_FUR_DARK = '#a8743f'
const DOG_BELLY = '#f0cc9a'
const LEASH = '#e5463b'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const HANG: Limb = { swing: 4, bend: 8 }
/** リードを にぎって、いぬの ほうへ のばした うで */
const HOLD: Limb = { swing: 30, bend: 16 }

/* ───── いぬ ───── */

/** いぬ(右むき)。sad = 1 で しょんぼり(あたま を 下げ、耳 と しっぽ が たれる)、0 で にこにこ(しっぽ を ふる) */
function Dog({ t, x, y, moving, sad }: { readonly t: number; readonly x: number; readonly y: number; readonly moving: boolean; readonly sad: number }) {
  const trot = moving ? Math.sin(t * 15) * 28 : 0
  const tail = lerp(wave(t, 0.26) * 28, -72, sad)
  const headTilt = sad * 20
  const leg = (hx: number, angle: number, color: string) => (
    <g transform={`rotate(${angle} ${hx} -7)`}>
      <path d={`M${hx} -7 V-0.8`} stroke={color} strokeWidth="2.3" strokeLinecap="round" fill="none" />
      <ellipse cx={hx + 0.5} cy="-0.7" rx="1.7" ry="0.9" fill={color} />
    </g>
  )
  return (
    <g transform={`translate(${x} ${y}) scale(${DOG_SCALE})`}>
      <ellipse cx="0" cy="0.4" rx="10" ry="1.4" fill="#000000" opacity="0.1" />
      {/* むこうがわの 足 */}
      {leg(-3.4, -trot, DOG_FUR_DARK)}
      {leg(3.6, trot, DOG_FUR_DARK)}
      {/* しっぽ(つけねが じく) */}
      <g transform={`translate(-7 -10.4) rotate(${tail})`}>
        <path d="M0 0 Q-2.4 -3.4 -1 -8" fill="none" stroke={DOG_FUR} strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <ellipse cx="0" cy="-9.4" rx="8" ry="4.3" fill={DOG_FUR} />
      <ellipse cx="0.5" cy="-7.4" rx="5.6" ry="1.9" fill={DOG_BELLY} />
      {/* てまえがわの 足 */}
      {leg(-5.2, trot, DOG_FUR)}
      {leg(2.2, -trot, DOG_FUR)}
      {/* くびわ */}
      <rect x="4.4" y="-12.2" width="1.9" height="4.6" rx="0.8" fill={LEASH} transform="rotate(-18 5.4 -10)" />
      {/* あたま(くびの まわり に しょんぼり で かたむく) */}
      <g transform={`translate(8 -13.2) rotate(${headTilt} -1 2)`}>
        <ellipse cx="-0.8" cy="-2.6" rx="1.6" ry="3" fill={DOG_FUR_DARK} transform={`rotate(${sad * 34} -0.8 -4.6)`} />
        <circle cx="0" cy="0" r="3.8" fill={DOG_FUR} />
        <ellipse cx="3.7" cy="1.2" rx="3" ry="2.1" fill={DOG_BELLY} />
        <circle cx="6.1" cy="0.7" r="0.95" fill="#3a2a22" />
        <circle cx="1.6" cy="-0.9" r="0.6" fill="#3a2a22" />
        {sad > 0.5 ? (
          <path d="M3.4 2.9 Q4.7 2 5.8 2.9" fill="none" stroke="#3a2a22" strokeWidth="0.5" strokeLinecap="round" />
        ) : (
          <>
            <path d="M3.4 2.3 Q4.7 3.4 5.9 2.3" fill="none" stroke="#3a2a22" strokeWidth="0.5" strokeLinecap="round" />
            <ellipse cx="4.7" cy="3.7" rx="0.9" ry="1.2" fill="#f08a96" />
          </>
        )}
      </g>
    </g>
  )
}

/* ───── いえ・ふきだし・リード ───── */

/** りょこうの ゆめ の ふきだし(ひこうき) */
function Dream({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={Math.min(1, show)} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * Math.min(1, show)})`}>
      <circle cx="3" cy="14" r="1.3" fill="#ffffff" stroke="#c9d6e6" strokeWidth="0.5" />
      <circle cx="5" cy="10.4" r="2" fill="#ffffff" stroke="#c9d6e6" strokeWidth="0.5" />
      <ellipse cx="0" cy="0" rx="12" ry="8.6" fill="#ffffff" stroke="#c9d6e6" strokeWidth="0.6" />
      <g transform="rotate(-14)">
        <path d="M-1 0 L-5 -6 L-2.6 -6 L3 0 Z" fill="#8bbbe8" />
        <path d="M-1 0 L-5 6 L-2.6 6 L3 0 Z" fill="#8bbbe8" />
        <path d="M-6 0 L-8.6 -3.2 L-7 -3.2 L-3.4 0 Z" fill="#8bbbe8" />
        <ellipse cx="0" cy="0" rx="7.6" ry="1.9" fill="#4f9be0" />
        <circle cx="5" cy="-0.3" r="0.55" fill="#ffffff" />
        <circle cx="2.8" cy="-0.3" r="0.55" fill="#ffffff" />
      </g>
    </g>
  )
}

/** リード。もっている 手 から いぬの くび まで、少し たるませて むすぶ */
function Leash({ from, to }: { readonly from: Pt; readonly to: Pt }) {
  const sag = Math.max(1.5, Math.abs(to[0] - from[0]) * 0.08)
  const mx = (from[0] + to[0]) / 2
  const my = (from[1] + to[1]) / 2 + sag
  return <path d={`M${from[0].toFixed(2)} ${from[1].toFixed(2)} Q${mx.toFixed(2)} ${my.toFixed(2)} ${to[0].toFixed(2)} ${to[1].toFixed(2)}`} fill="none" stroke={LEASH} strokeWidth="0.8" strokeLinecap="round" />
}

/* ───── 人 ───── */

/** おとこの人: あるいてきて 立ちどまり、ふきだし → こまる → おじぎ → ほっとして 手を ふる */
function ownerAt(t: number): PersonProps {
  const walking = walk(t, { from: -36, to: OWNER_STOP, start: WALK_FROM, end: ARRIVE, build: 'adult', height: OWNER_HEIGHT, armSwing: 18 })
  const bow = span(t, BOW, BOW + 0.5, easeInOut) * (1 - span(t, BOW_UP, BOW_UP + 0.5, easeInOut))
  const stand = { ...posture('stand', 'right'), leftArm: HOLD }
  const bowing = mixPose(stand, { ...posture('bow', 'right'), leftArm: HOLD }, bow * 0.7)
  // リードを わたしたら うでを おろし、ほっと して 手を ふる
  const free = mixLimb(HOLD, HANG, span(t, TAKE + 0.3, TAKE + 0.8, easeInOut))
  const waving = mixLimb(free, { swing: 125, bend: 30 + wave(t, 0.5) * 14 }, span(t, WAVE, WAVE + 0.4, easeInOut))
  const arm = t < TAKE + 0.3 ? HOLD : waving
  const face = t < WORRY ? 'smile' : t < TAKE ? 'worried' : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.man,
    face,
    pose: t < ARRIVE ? { ...walking.pose, leftArm: mixLimb(walking.pose.leftArm ?? HANG, HOLD, span(t, ARRIVE - 0.5, ARRIVE)) } : { ...bowing, leftArm: arm },
  }
}

/** おばあさん: ずっと にこにこ。おじぎに うなずき、リードを うけとって いぬを なでる */
function oldAt(t: number): PersonProps {
  const walking = walk(t, { from: OLD_X, to: OLD_STOP, start: TAKE - 0.1, end: TAKE + 0.5, build: 'elder', height: OLD_HEIGHT })
  const reach = span(t, TAKE + 0.2, TAKE + 0.8, easeInOut)
  const dogHead: Pt = [OLD_STOP - 12.6 + 0.4, GROUND + DOG_HEAD[1] + 0.6 + wave(t, 0.5) * 1.2]
  const nod = Math.sin(span(t, BOW + 0.5, BOW + 1.1) * Math.PI) * 8
  const patLean = 20 * span(t, TAKE + 0.2, TAKE + 0.8, easeInOut)
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.grandma,
    face: t >= PAT ? 'joy' : 'smile',
    gazeY: 0.5 * span(t, TAKE, TAKE + 0.6),
    pose: { ...walking.pose, rightArm: mixLimb(walking.pose.rightArm ?? HANG, { to: dogHead }, reach), torso: patLean + (t < TAKE ? nod * 0.5 : 0), head: t < TAKE ? nod : 6 },
    opacity: span(t, 0.5, 0.8),
  }
}

/* ───── 場面 ───── */

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const owner = ownerAt(t)
  const old = oldAt(t)
  const ownerRig = personRig(owner)
  const oldRig = personRig(old)
  const ownerHand = ownerRig.world.arms.left.end
  const oldHand = oldRig.world.arms.right.end
  // いぬ は 人の まえ を あるき、おばあさんの そばで ぴたっと 止まる
  const ownerX = typeof owner.x === 'number' ? owner.x : OWNER_STOP
  const dogX = ownerX + DOG_AHEAD
  const dogMoving = t >= WALK_FROM && t < ARRIVE
  // しょんぼり: 立ちどまって ひとり ぼっち に なる あいだ。なでられると にこにこ
  const sad = span(t, WORRY + 0.1, WORRY + 0.5) * (1 - span(t, PAT, PAT + 0.3))
  const collar: Pt = [dogX + COLLAR[0], GROUND + COLLAR[1]]
  const holder = t < TAKE + 0.3 ? ownerHand : oldHand
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const bird = span(t, 1.2, 5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[16, 14, 0.8], [86, 22, 0.6]]} />
        <House x={96} y={98} width={26} grow={span(t, 0, 0.8, backOut)} light={0} />
        {bird > 0 && bird < 1 && <Bird x={118 - bird * 130} y={12 + Math.sin(bird * 6) * 3} t={t} flying facing="left" />}
        <Person {...old} />
        <Dog t={t} x={dogX} y={GROUND} moving={dogMoving} sad={sad} />
        <Person {...owner} />
        <Leash from={holder} to={collar} />
        <Dream x={ownerX + 5} y={26} show={during(t, ARRIVE + 0.1, THOUGHT_TO, 0.3)} />
        <Hearts t={t} x={dogX + 6} y={GROUND - 28} show={during(t, PAT + 0.2, INK - 0.2, 0.3)} />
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
    { at: 0, label: 'となりの 家が たつ', sound: 'pop' },
    { at: WALK_FROM, label: 'いぬを つれて、りょこうの よてい' },
    { at: ARRIVE, label: 'ひこうきの ゆめ。でも いぬが しんぱい' },
    { at: BOW, label: 'おばあさんに あたまを 下げて おねがい', sound: 'pop' },
    { at: TAKE, label: 'おばあさんが リードを うけとる' },
    { at: PAT, label: 'いぬ が よろこぶ。手を ふる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '預 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
