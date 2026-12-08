/*
 * 統(すべる・とういつ): たくさんの 糸を ひとつの ぼう(そうさぼう)に まとめて、人形を おどらせる。
 *
 * ほね(画と絵の対応)
 *   糸(1〜6画目)  … 左がわ。人形つかいの人。てっぺんの はねた かみ・かた・どう と あし
 *   充(7〜12画目) … 右がわ。7画目 = 人形の あたま、8画目 = 糸を まとめた そうさぼう(よこ線)、
 *                    9・10画目 = ひろげた うで、11・12画目 = おどる 足
 *   (人も 人形も 本来の 形で描く。字の画とは「だいたい 同じ場所・同じ向き」)
 *
 * ながれ
 *   人形つかいが ぼうを もって あるいてくる → 糸が からまって 人形は ぐったり、こまる
 *   → 糸を ほどいて ひとつに そろえ、ぼうを もちあげる → 人形が たちあがり、そろって おどる
 *   → ほね が ひかって、絵が うすくなり、字「統」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, PALETTE, Person, personRig, Question, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '統'

/** くぎり の時間(秒) */
const WALK_START = 0.3
const WALK_END = 1.5
const APPEAR = 1.6
const WORRY = 2.2
const UNTANGLE = 3.5
const LIFT = 4.0
const DANCE = 5.3
const INK = 7.9
const DONE = 11.1
const DURATION = 11.7

const GROUND = 96
const STAND_X = 30
const ADULT_HEIGHT = 58
/** そうさぼう の 長さ */
const BAR_LEN = 46
/** 人形の 大きさ(ほねの 長さ に かける) */
const PUPPET_SCALE = 1.12
/** ぼうを もつ 手の 高さ(ぐったり のとき → もちあげた とき) */
const HAND_LOW = 62
const HAND_HIGH = 34
const HAND_X = 41

/** 糸の つなぎ先: 人形の どこに つなぐか と、ぼうの 上の ならび(0〜1) */
const STRINGS = [
  { joint: 'head', order: 0.5, tangle: 0.82 },
  { joint: 'handL', order: 0.04, tangle: 0.3 },
  { joint: 'handR', order: 0.96, tangle: 0.1 },
  { joint: 'shoulderL', order: 0.3, tangle: 0.62 },
  { joint: 'shoulderR', order: 0.7, tangle: 0.45 },
  { joint: 'kneeL', order: 0.18, tangle: 0.95 },
  { joint: 'kneeR', order: 0.82, tangle: 0.05 },
] as const

type Pt = readonly [number, number]

/** 点 o から、まうえ(180度 = ま上)から はかった 角度で len だけ はなれた 点。0度 = ま下、+ = みぎ */
function offset(o: Pt, len: number, deg: number): Pt {
  const r = (deg * Math.PI) / 180
  return [o[0] + len * PUPPET_SCALE * Math.sin(r), o[1] + len * PUPPET_SCALE * Math.cos(r)]
}

type Puppet = {
  readonly hip: Pt
  readonly shoulder: Pt
  readonly head: Pt
  readonly armL: readonly [Pt, Pt]
  readonly armR: readonly [Pt, Pt]
  readonly legL: readonly [Pt, Pt]
  readonly legR: readonly [Pt, Pt]
}

/** 人形の ほね。stand 0 = ぐったり すわりこむ、1 = たちあがる。dance = おどりの つよさ */
function puppetJoints(t: number, cx: number, stand: number, dance: number): Puppet {
  const slump = 1 - stand
  const ph = wave(t, 0.9)
  const limp = wave(t, 2.6) * slump * 3
  const hip: Pt = [cx + slump * 5, mix(stand, 0, 1, 82.5, 71.2) - dance * Math.abs(ph) * 2]
  const torso = 40 * slump + dance * 7 * ph + limp
  const shoulder = offset(hip, -13, torso)
  const head = offset(shoulder, -7.5, torso + 35 * slump - dance * 6 * ph + limp)
  // うで: ぐったり は ま下に たれる、おどり は 上へ ひろげて ふる
  const aL = -(14 + dance * (58 + 30 * ph))
  const aR = 14 + dance * (58 - 30 * ph)
  const upperL = offset(shoulder, 8, aL * stand + 6 * slump)
  const upperR = offset(shoulder, 8, aR * stand + 14 * slump)
  const armL: readonly [Pt, Pt] = [upperL, offset(upperL, 8, aL * stand + 4 * slump - dance * 18)]
  const armR: readonly [Pt, Pt] = [upperR, offset(upperR, 8, aR * stand + 10 * slump + dance * 18)]
  // あし: ぐったり は まえに なげだす、おどり は ひだり みぎ に ひざを あげる
  const tL = 80 * slump + stand * (-5 + dance * 24 * ph)
  const tR = 70 * slump + stand * (5 - dance * 24 * ph)
  const kneeL = offset(hip, 10, tL)
  const kneeR = offset(hip, 10, tR)
  const legL: readonly [Pt, Pt] = [kneeL, offset(kneeL, 10, tL - 75 * slump - dance * Math.max(0, ph) * 34)]
  const legR: readonly [Pt, Pt] = [kneeR, offset(kneeR, 10, tR - 65 * slump - dance * Math.max(0, -ph) * 34)]
  return { hip, shoulder, head, armL, armR, legL, legR }
}

/** 糸の つなぎ先の 場所 */
function jointPoint(p: Puppet, joint: (typeof STRINGS)[number]['joint']): Pt {
  switch (joint) {
    case 'head':
      return [p.head[0], p.head[1] - 6]
    case 'handL':
      return p.armL[1]
    case 'handR':
      return p.armR[1]
    case 'shoulderL':
      return [p.shoulder[0] - 3, p.shoulder[1]]
    case 'shoulderR':
      return [p.shoulder[0] + 3, p.shoulder[1]]
    case 'kneeL':
      return p.legL[0]
    case 'kneeR':
      return p.legR[0]
  }
}

const WOOD = '#d9a35f'
const WOOD_DARK = '#b57f3e'
const SHIRT = '#e0564a'
const SHIRT_DARK = '#b8403a'
const PANTS = '#4f7fd0'
const PANTS_DARK = '#3c64ab'
const THREAD = '#7b6a8a'

function limb(from: Pt, joint: Pt, end: Pt, color: string, width: number) {
  return <polyline points={`${from[0]},${from[1]} ${joint[0]},${joint[1]} ${end[0]},${end[1]}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
}

/** 木の 人形(あたま・どう・うで・あし が 関節で つながる) */
function PuppetBody({ p, face }: { readonly p: Puppet; readonly face: 'sad' | 'happy' }) {
  const mouth = face === 'sad' ? `M${p.head[0] - 1.6} ${p.head[1] + 2.8} q1.6 -1.4 3.2 0` : `M${p.head[0] - 1.8} ${p.head[1] + 1.6} q1.8 2 3.6 0`
  return (
    <>
      {limb(p.hip, p.legR[0], p.legR[1], PANTS_DARK, 3.4)}
      {limb(p.shoulder, p.armR[0], p.armR[1], SHIRT_DARK, 3)}
      {limb(p.hip, p.legL[0], p.legL[1], PANTS, 3.4)}
      <path d={`M${p.hip[0] - 4} ${p.hip[1]} L${p.shoulder[0] - 4.2} ${p.shoulder[1]} L${p.shoulder[0] + 4.2} ${p.shoulder[1]} L${p.hip[0] + 4} ${p.hip[1]} Z`} fill={SHIRT} stroke={SHIRT} strokeWidth="1" strokeLinejoin="round" />
      <path d={`M${p.hip[0] - 4} ${p.hip[1]} L${p.hip[0] + 4} ${p.hip[1]} L${p.hip[0] + 4.4} ${p.hip[1] + 2.6} L${p.hip[0] - 4.4} ${p.hip[1] + 2.6} Z`} fill={PANTS} />
      {limb(p.shoulder, p.armL[0], p.armL[1], SHIRT, 3)}
      <circle cx={p.armL[1][0]} cy={p.armL[1][1]} r="1.9" fill={WOOD} />
      <circle cx={p.armR[1][0]} cy={p.armR[1][1]} r="1.9" fill={WOOD_DARK} />
      <ellipse cx={p.legL[1][0] + 1.2} cy={p.legL[1][1] + 0.6} rx="2.8" ry="1.7" fill="#6b4a2f" />
      <ellipse cx={p.legR[1][0] + 1.2} cy={p.legR[1][1] + 0.6} rx="2.8" ry="1.7" fill="#4f3822" />
      <circle cx={p.head[0]} cy={p.head[1]} r="6" fill={WOOD} />
      <path d={`M${p.head[0] - 5.2} ${p.head[1] - 1.4} Q${p.head[0]} ${p.head[1] - 9} ${p.head[0] + 5.2} ${p.head[1] - 1.4} Q${p.head[0]} ${p.head[1] - 4.4} ${p.head[0] - 5.2} ${p.head[1] - 1.4} Z`} fill="#3a4a8a" />
      <circle cx={p.head[0] - 1.9} cy={p.head[1] + 0.2} r="0.7" fill="#3a2a1c" />
      <circle cx={p.head[0] + 1.9} cy={p.head[1] + 0.2} r="0.7" fill="#3a2a1c" />
      <path d={mouth} fill="none" stroke="#3a2a1c" strokeWidth="0.6" strokeLinecap="round" />
      <circle cx={p.head[0] - 3.4} cy={p.head[1] + 1.8} r="0.9" fill="#f08a7a" opacity="0.8" />
      <circle cx={p.head[0] + 3.4} cy={p.head[1] + 1.8} r="0.9" fill="#f08a7a" opacity="0.8" />
    </>
  )
}

/** たくさんの 糸。からまって いる ときは ゆれて ぴんと はらず、そろうと まっすぐ はる */
function Strings({ t, puppet, left, angle, untangle, stand }: { readonly t: number; readonly puppet: Puppet; readonly left: Pt; readonly angle: number; readonly untangle: number; readonly stand: number }) {
  const dir: Pt = [Math.cos(angle), Math.sin(angle)]
  return (
    <>
      {STRINGS.map((s, i) => {
        const frac = mix(untangle, 0, 1, s.tangle, s.order)
        const top: Pt = [left[0] + dir[0] * BAR_LEN * frac, left[1] + dir[1] * BAR_LEN * frac]
        const end = jointPoint(puppet, s.joint)
        const slack = (1 - stand) * 7 + (1 - untangle) * 3
        const wobble = (1 - untangle) * Math.sin(t * 3 + i * 1.7) * 4
        const mx = (top[0] + end[0]) / 2 + wobble
        const my = (top[1] + end[1]) / 2 + slack
        return <path key={s.joint} d={`M${top[0]} ${top[1]} Q${mx} ${my} ${end[0]} ${end[1]}`} fill="none" stroke={THREAD} strokeWidth="0.55" strokeLinecap="round" />
      })}
    </>
  )
}

/** そろって おどる ときの おんぷ */
function Notes({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#f07f9e" stroke="#f07f9e" strokeWidth="0.8" strokeLinecap="round">
      {[0, 0.5].map((offsetP, i) => {
        const p = ((t * 0.6 + offsetP) % 1)
        const nx = x + (i === 0 ? -8 : 10) + Math.sin(p * 6 + i) * 2
        const ny = y - p * 14
        return (
          <g key={i} opacity={Math.sin(p * Math.PI)}>
            <path d={`M${nx} ${ny} v-4.6 l2.6 -0.8 v4.2`} fill="none" />
            <ellipse cx={nx - 0.8} cy={ny} rx="1.2" ry="0.9" stroke="none" />
            <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.2" ry="0.9" stroke="none" />
          </g>
        )
      })}
    </g>
  )
}

/** 人形つかい の 場所と かっこう。ぼうを もつ 手の 目あて を 返す */
function personAt(t: number): Placement & { readonly face: 'normal' | 'worried' | 'smile' | 'joy' } {
  const walking = walk(t, { from: STAND_X - 50, to: STAND_X, start: WALK_START, end: WALK_END, build: 'adult', height: ADULT_HEIGHT, armSwing: 16 })
  const lift = span(t, LIFT, DANCE - 0.2, easeInOut)
  const handY = mix(lift, 0, 1, HAND_LOW, HAND_HIGH)
  const grip = mixLimb(walking.pose.rightArm ?? { swing: 0, bend: 0 }, { to: [HAND_X, handY] }, span(t, WALK_END, APPEAR + 0.2, easeOut))
  const shake = during(t, WORRY, UNTANGLE, 0.3)
  const dance = span(t, DANCE, DANCE + 0.4)
  const pose: PersonPose = {
    ...walking.pose,
    rightArm: grip,
    head: t < WORRY ? 3 : -lift * 8 + shake * wave(t, 0.5) * 8,
    torso: 3 * dance * wave(t, 0.9),
  }
  const face = t < WORRY ? 'normal' : t < LIFT + 0.6 ? 'worried' : t < DANCE ? 'smile' : 'joy'
  return { ...walking, y: GROUND, lean: lift * 4, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const person = personAt(t)
  const rig = personRig(person)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const stand = easeInOut(span(t, LIFT + 0.2, DANCE - 0.3))
  const untangle = easeInOut(span(t, UNTANGLE, LIFT + 0.4))
  const dance = easeInOut(span(t, DANCE, DANCE + 0.5))
  const angle = dance * wave(t, 1.8) * 0.07
  const cx = hand[0] + BAR_LEN / 2 + 1
  const puppet = puppetJoints(t, cx, stand, dance)
  const right: Pt = [hand[0] + Math.cos(angle) * BAR_LEN, hand[1] + Math.sin(angle) * BAR_LEN]
  const appear = span(t, APPEAR, APPEAR + 0.5)
  const pitch = during(t, WORRY, UNTANGLE + 0.2, 0.3)
  // 人形が 立つ とき、あしもとの かげ
  const shadowW = 5 + 12 * stand
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <ellipse cx={cx} cy="96.8" rx={shadowW} ry="2" fill="#000000" opacity={0.12 * appear} />
        <Layer opacity={appear}>
          <Strings t={t} puppet={puppet} left={hand} angle={angle} untangle={untangle} stand={stand} />
          <PuppetBody p={puppet} face={t < LIFT + 0.8 ? 'sad' : 'happy'} />
          <line x1={hand[0]} y1={hand[1]} x2={right[0]} y2={right[1]} stroke={PALETTE.bark} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx={right[0]} cy={right[1]} r="1.7" fill={PALETTE.barkDark} />
        </Layer>
        <Person {...person} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={pitch} />
        <Question x={head[0] + 8} y={head[1] - 9} show={during(t, WORRY, UNTANGLE - 0.2, 0.25)} t={t} />
        <Notes t={t} x={cx} y={40} show={during(t, DANCE + 0.3, INK - 0.1, 0.4)} />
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
    { at: 0, label: '人形つかいが ぼうを もって くる', sound: 'pop' },
    { at: APPEAR, label: 'たくさんの 糸が からまって、人形が ぐったり' },
    { at: UNTANGLE, label: '糸を ほどいて ひとつに まとめる', sound: 'pop' },
    { at: DANCE, label: '人形が そろって おどる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '統 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
