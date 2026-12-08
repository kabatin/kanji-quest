/*
 * 結(むすぶ): 子どもが、ほどけた くつひもを くるっと まわして、きゅっと むすぶ。
 *
 * ほね(画と絵の対応)
 *   1〜6画目 糸 … くつひも。ほどけて たれた ひもが、くるっと わに なり、ちょうちょ むすびに なる
 *                 (ひもの 絵は 字の 左がわ、くつの まわりに ある)
 *   7〜12画目 吉 … 「きゅっ」と むすんだ できばえ。ぴんと 立った 子どもの 体と、
 *                  ばんざいの うで(字の 右がわ)に だいたい 重なる
 *   (絵は 字の 形に ぴったりは 合わせない。しゃがむ 子どもと くつひもの 話を そのまま 描く)
 *
 * ながれ
 *   くつひもが ほどけたまま 子どもが あるいてくる(ひもを ひきずって「?」)
 *   → しゃがんで ひもを つまむ → くるっと わを つくって まわす
 *   → きゅっと ひっぱると ちょうちょ むすびに なる(うれしい顔)
 *   → すっくと 立って、とびあがって ばんざい(ちょうちょも ひらひら)
 *   → ほね が ひかって、絵が うすくなり、字「結」が のこる
 *
 * 人は Person。あるきは walk、しゃがみは posture('squat')。
 * くつ は Person が 描く。その上に のる ひも だけ ここで 描く(held に わたして、手の おく に 置く)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '結'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 2.0
const SQUAT = 2.1
/** ひもを つまんで わ を つくる */
const LOOP_FROM = 2.9
const LOOP_TO = 3.9
/** きゅっと ひっぱる */
const PULL = 4.0
const TIED = 4.35
const STAND = 5.1
const CHEER = 5.7
const INK = 6.5
const DONE = 9.4
const DURATION = 10.2

const GROUND = 96
const KID_X = 38
const KID_HEIGHT = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]
const r2 = (n: number): number => Math.round(n * 100) / 100
const pt = (p: Pt): string => `${r2(p[0])} ${r2(p[1])}`

/** くつひもの 色(くつの 色と ちがって 見える) */
const LACE = '#ffffff'
const LACE_EDGE = '#9aa0ad'
const LACE_WIDTH = 0.85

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

const SQUAT_POSE = posture('squat', 'right')
const STAND_POSE = posture('stand', 'right')
const REST_ARM: Limb = SQUAT_POSE.leftArm ?? { swing: 8, bend: 80 }
const HANG_ARM: Limb = { swing: 3, bend: 8 }
/** よろこんで まえ上へ あげる うで(横むき で あたまの うしろ に ならない よう、右は 高く 左は まえ) */
const UP_LEFT: Limb = { swing: 112, bend: 14 }
const UP_RIGHT: Limb = { swing: 140, bend: 10 }

/** 子どもの 場所と かっこう(うで いがい)。あるいてきて、しゃがみ、立って とびあがる */
function kidBase(t: number): PersonProps {
  const walking = walk(t, { from: -16, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const crouch = span(t, SQUAT, SQUAT + 0.5, easeInOut) * (1 - span(t, STAND, STAND + 0.45, easeInOut))
  const pose = t < SQUAT ? walking.pose : mixPose(STAND_POSE, SQUAT_POSE, crouch)
  const jump = span(t, CHEER, CHEER + 0.5)
  const face = t >= TIED ? 'joy' : t >= SQUAT ? 'normal' : 'worried'
  // しゃがんで ひもを 見る あいだは 目線を 下げる
  const looking = during(t, SQUAT + 0.2, TIED + 0.1, 0.2)
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    gazeY: looking,
    lift: Math.sin(jump * Math.PI) * 4,
    pose: { ...pose, head: t < SQUAT ? (pose.head ?? 0) : lerp(pose.head ?? 0, 16, looking) },
  }
}

/** ひもを つまむ ばしょ(くつの 上。くつの ばしょから 計算) */
function lacePoint(kid: PersonProps): Pt {
  const rig = personRig(kid)
  const near = rig.world.legs.left.end
  return [near[0] + 1.2, near[1] - 1.4]
}

/** ひもを つかむ・まわす・ひく ときの 手の うごき。左手 が ひもの もと、右手 が ひもの 先 */
function armsAt(t: number, lace: Pt, baseRight: Limb, baseLeft: Limb): { readonly left: Limb; readonly right: Limb } {
  const twirl = span(t, LOOP_FROM, LOOP_TO)
  const around = (r: number, a: number): Limb => ({ to: add(lace, [Math.cos(a) * r + 1.5, Math.sin(a) * r * 0.8 - 2]) })
  const pinch: Limb = { to: add(lace, [0.6, -0.4]) }
  const pull = span(t, PULL, TIED, easeOut)
  const apartLeft: Limb = { to: add(lace, [-3.5, -0.6]) }
  const apartRight: Limb = { to: add(lace, [6, -2.6]) }
  const left = keyed<Limb>(
    t,
    [[SQUAT + 0.4, baseLeft], [SQUAT + 0.8, pinch], [PULL - 0.05, pinch], [TIED, apartLeft], [TIED + 0.4, pinch], [TIED + 0.8, baseLeft], [STAND, baseLeft], [STAND + 0.4, HANG_ARM], [CHEER, HANG_ARM], [CHEER + 0.35, UP_LEFT]],
    mixLimb,
  )
  // 右手は ひもの 先を もって、くるっと わを えがく
  const right =
    t < LOOP_TO + 0.1
      ? mixLimb(baseRight, mixLimb(pinch, around(3, twirl * Math.PI * 2 - 1.2), span(t, LOOP_FROM - 0.2, LOOP_FROM + 0.2)), span(t, SQUAT + 0.4, SQUAT + 0.8))
      : keyed<Limb>(t, [[LOOP_TO + 0.1, around(3, Math.PI * 2 - 1.2)], [PULL - 0.05, pinch], [TIED, apartRight], [TIED + 0.4, pinch], [TIED + 0.8, baseRight], [STAND, baseRight], [STAND + 0.4, HANG_ARM], [CHEER, HANG_ARM], [CHEER + 0.35, UP_RIGHT]], mixLimb)
  void pull
  return { left, right }
}

/* ───── くつひも ───── */

/** ひもを 線で 描く(白に ふち) */
function Strand({ d, opacity = 1 }: { readonly d: string; readonly opacity?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={opacity}>
      <path d={d} stroke={LACE_EDGE} strokeWidth={LACE_WIDTH + 0.5} />
      <path d={d} stroke={LACE} strokeWidth={LACE_WIDTH} />
    </g>
  )
}

/** ほどけて たれた ひも(2本)。あるく あいだは ゆれて、ひきずる */
function LooseLace({ lace, t, show }: { readonly lace: Pt; readonly t: number; readonly show: number }) {
  if (show <= 0) return null
  const sway = wave(t, 0.5) * 1.2
  const [x, y] = lace
  const toGround = GROUND + 0.4
  return (
    <>
      <Strand d={`M${pt(lace)} Q${pt([x + 2.5, y + 0.4])} ${pt([x + 4 + sway, toGround - 1])} T${pt([x + 7 + sway, toGround])}`} opacity={show} />
      <Strand d={`M${pt(lace)} Q${pt([x - 1.6, y + 1.2])} ${pt([x - 2.4 - sway, toGround - 1.2])} T${pt([x - 5, toGround - 0.4])}`} opacity={show} />
    </>
  )
}

/** くるっと まわして できる わ(だんだん 大きく なる) */
function LaceLoop({ lace, t }: { readonly lace: Pt; readonly t: number }) {
  const grow = span(t, LOOP_FROM, LOOP_TO, easeOut)
  const gone = 1 - span(t, PULL + 0.05, PULL + 0.2)
  if (grow <= 0 || gone <= 0) return null
  const r = Math.max(0, 3 * grow)
  const c: Pt = [lace[0] + 1.5, lace[1] - 2.4]
  return (
    <>
      <Strand d={`M${pt(lace)} Q${pt([lace[0] + 0.4, lace[1] - 1.2])} ${pt([c[0], c[1] + r])}`} opacity={gone} />
      <g opacity={gone}>
        <circle cx={r2(c[0])} cy={r2(c[1])} r={r2(r)} fill="none" stroke={LACE_EDGE} strokeWidth={LACE_WIDTH + 0.5} />
        <circle cx={r2(c[0])} cy={r2(c[1])} r={r2(r)} fill="none" stroke={LACE} strokeWidth={LACE_WIDTH} />
      </g>
    </>
  )
}

/** きゅっと むすんだ ちょうちょ むすび(ぽん と 出る) */
function Bow({ lace, t }: { readonly lace: Pt; readonly t: number }) {
  const pop = span(t, PULL + 0.05, TIED + 0.15, backOut)
  if (pop <= 0) return null
  const s = Math.max(0, pop)
  const [x, y] = lace
  const a = Math.sin(span(t, PULL, TIED) * Math.PI)
  return (
    <Layer x={x} y={y - 0.6} scale={s} origin={[0, 0]}>
      <Strand d="M0 0 C-1 -4.2 -5.2 -4.4 -4.6 -1.4 C-4.2 0.4 -1.2 0.4 0 0" />
      <Strand d="M0 0 C1 -4.2 5.2 -4.4 4.6 -1.4 C4.2 0.4 1.2 0.4 0 0" />
      <Strand d={`M0 0 Q-1 ${r2(1.6 + a)} ${r2(-2 - a)} 3.6`} />
      <Strand d={`M0 0 Q1 ${r2(1.6 + a)} ${r2(2.2 + a)} 3.4`} />
      <circle cx="0" cy="0" r="0.9" fill={LACE} stroke={LACE_EDGE} strokeWidth="0.4" />
    </Layer>
  )
}

/** きゅっ! の 小さな ひかり(むすびめ から 4本) */
function Squeeze({ lace, t }: { readonly lace: Pt; readonly t: number }) {
  const show = during(t, PULL + 0.1, TIED + 0.45, 0.12)
  if (show <= 0) return null
  const grow = span(t, PULL + 0.1, TIED + 0.3, easeOut)
  const c: Pt = [lace[0], lace[1] - 2]
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
      {[-150, -110, -70, -30].map((deg) => {
        const rad = (deg * Math.PI) / 180
        const from = 4.6 + grow * 1.2
        const to = 7 + grow * 2
        return <path key={deg} d={`M${pt([c[0] + Math.cos(rad) * from, c[1] + Math.sin(rad) * from])} L${pt([c[0] + Math.cos(rad) * to, c[1] + Math.sin(rad) * to])}`} />
      })}
    </g>
  )
}

/* ───── 絵 ───── */

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const base = kidBase(t)
  const lace = lacePoint(base)
  const baseLeft = (t < SQUAT ? base.pose?.leftArm : undefined) ?? (t < STAND ? REST_ARM : HANG_ARM)
  const baseRight = (t < SQUAT ? base.pose?.rightArm : undefined) ?? (t < STAND ? REST_ARM : HANG_ARM)
  const arms = armsAt(t, lace, t < SQUAT ? baseRight : REST_ARM, t < SQUAT ? baseLeft : REST_ARM)
  const kid: PersonProps = {
    ...base,
    pose: { ...base.pose, leftArm: t < SQUAT + 0.4 ? base.pose?.leftArm ?? arms.left : arms.left, rightArm: t < SQUAT + 0.4 ? base.pose?.rightArm ?? arms.right : arms.right },
  }
  // ひもは 結ぶ まえ だけ たれている
  const loose = 1 - span(t, LOOP_FROM, LOOP_FROM + 0.4)
  const head = personRig(kid).world.head
  const laceNode = (
    <>
      <LooseLace lace={lace} t={t} show={loose} />
      <LaceLoop lace={lace} t={t} />
      <Bow lace={lace} t={t} />
    </>
  )
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[88, 16, 0.7]]} />
        <Person {...kid} held={laceNode} />
        <Squeeze lace={lace} t={t} />
        <Question x={head[0] + 7} y={head[1] - 9} show={during(t, WALK_FROM + 0.4, SQUAT + 0.3, 0.2)} t={t} />
        <Butterfly x={lerp(112, 74, span(t, CHEER + 0.3, CHEER + 1.6, easeInOut))} y={34 + Math.sin(span(t, CHEER + 0.3, CHEER + 1.6) * Math.PI * 3) * 4} t={t} />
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
    { at: 0, label: 'くつひもが ほどけた まま あるいてくる', sound: 'pop' },
    { at: SQUAT, label: 'しゃがんで ひもを つまむ' },
    { at: LOOP_FROM, label: 'くるっと わを つくって まわす' },
    { at: PULL, label: 'きゅっと ひっぱって むすぶ', sound: 'pop' },
    { at: CHEER, label: 'できた! とびあがって ばんざい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '結 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
void Bone
void PALETTE
void mix
