/*
 * 給(きゅうしょく の きゅう): 給食とうばんの 子が、エプロンの ひもを むすび、おなべを あけて、みんなに くばる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(糸)  … 左がわ。エプロンの ひもを むすぶ 子(あたま から ひも、どう と あし は 4画目あたり)
 *   7・8画目(人)  … おなべの ふた(やねの かたち)。ふたを とると 湯気が たちのぼる
 *   9画目(一)     … ふたの 下の ふち
 *   10〜12画目(口) … おなべの 本体(たて・よこ・そこ)
 *
 * ながれ
 *   へやと テーブルと おなべが できる → 当番の 子が エプロンを して あるいてくる
 *   → うしろむきで ひもを むすぶ(リボンが できる) → ふりむいて おわんを もつ
 *   → おなべの ふたを あけて(湯気)、おたまで スープを おわんに よそう
 *   → ならんでいた 友だちに おわんを わたす → 友だちが にっこり
 *   → ほね が ひかり、絵が うすくなって 字「給」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。おなべ・ふた・おたま・おわん・お盆は ここで 描く
 * (1回きりの 物)。ほしい 部品: おなべ・おたま・おわん(給食まわり)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Person, personRig, Room, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '給'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.5
const ARRIVE_TO = 1.7
const TURN_BACK = 1.8
const TIE_FROM = 2.15
const TIE_TO = 3.05
const TURN_FRONT = 3.2
const STEP_FROM = 3.7
const STEP_TO = 4.2
const LID_FROM = 4.6
const LID_MID = 5.0
const LID_TO = 5.4
const LADLE_FROM = 5.4
const DIP = 5.8
const LIFT = 6.2
const POUR = 6.6
const BACK = 7.0
const TURN_FRIEND = 7.2
const HAND_FROM = 7.6
const HAND_TO = 8.1
const INK = 8.5
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const HEIGHT = 44
const TIE_X = 27
const POT_SIDE_X = 41
const FRIEND_X = 14

/* ───── テーブル・おなべ ───── */
const TABLE_TOP = 84
const POT_X = 56
const POT_W = 28
const POT_TOP = 64
const POT_CX = POT_X + POT_W / 2
/** ふたの はんぶんの はば と 高さ */
const LID_R = 13
const LID_H = 7.5

const STEEL = '#c9d2dc'
const STEEL_DARK = '#9aa6b4'
const WOOD = '#d9a76a'
const WOOD_DARK = '#b9824f'
const APRON = '#fbfbf4'
const RIBBON = '#ff6b8a'
const SOUP = '#e8a548'
const BOWL = '#f4f1e8'
const BOWL_EDGE = '#d9d4c4'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const rad = (deg: number): number => (deg * Math.PI) / 180

/** きまった時間に きまった 値を 通り、あいだを なめらかに つなぐ */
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

/* ───── ふた ───── */
type LidState = { readonly x: number; readonly y: number; readonly rot: number }
const LID_ON: LidState = { x: POT_CX, y: POT_TOP, rot: 0 }
/** もちあげて、ななめに かたむけた ところ(左の ふちを 手で もつ) */
const LID_UP: LidState = { x: 56, y: 52, rot: 28 }
/** おなべの 左がわに、たてて もたせかける(ひらべったい 面が おなべへ) */
const LID_LEAN: LidState = { x: POT_X - 0.5, y: TABLE_TOP - LID_R, rot: -90 }
const lerpLid = (a: LidState, b: LidState, k: number): LidState => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), rot: lerp(a.rot, b.rot, k) })

function lidAt(t: number): LidState {
  return keyed<LidState>(t, [[LID_FROM, LID_ON], [LID_MID, LID_UP], [LID_TO, LID_LEAN]], lerpLid)
}

/** ふたの 左の ふち(手で もつ ところ)の 画面の 場所 */
function lidEdge(lid: LidState): Pt {
  const a = rad(lid.rot)
  return [lid.x + -LID_R * Math.cos(a), lid.y + -LID_R * Math.sin(a)]
}

function Lid({ lid }: { readonly lid: LidState }) {
  return (
    <g transform={`translate(${lid.x.toFixed(2)} ${lid.y.toFixed(2)}) rotate(${lid.rot.toFixed(1)})`}>
      <path d={`M${-LID_R} 0 Q${-LID_R} ${-LID_H} 0 ${-LID_H} Q${LID_R} ${-LID_H} ${LID_R} 0 Z`} fill={STEEL} />
      <path d={`M${-LID_R + 2} ${-1.5} Q${-LID_R + 3} ${-LID_H + 1.5} ${-4} ${-LID_H + 1}`} fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
      <rect x={-LID_R} y="-0.4" width={LID_R * 2} height="1.4" rx="0.5" fill={STEEL_DARK} />
      <rect x="-1.1" y={-LID_H - 2.4} width="2.2" height="2.6" rx="0.8" fill="#6b4f3a" />
    </g>
  )
}

/** テーブルと おなべ(ふたは べつ)。はじめに 下から ぽん と たちあがる */
function Counter({ t, lid }: SceneProps & { readonly lid: LidState }) {
  const pop = span(t, 0.1, 0.7, backOut)
  return (
    <Layer scale={pop} origin={[52, GROUND]}>
      {/* テーブル */}
      <rect x="6" y={TABLE_TOP} width="92" height="4.4" rx="1.4" fill={WOOD} />
      <rect x="6" y={TABLE_TOP + 3} width="92" height="1.4" fill={WOOD_DARK} />
      <rect x="10" y={TABLE_TOP + 4} width="3.2" height={GROUND - TABLE_TOP - 4} fill={WOOD_DARK} />
      <rect x="90.8" y={TABLE_TOP + 4} width="3.2" height={GROUND - TABLE_TOP - 4} fill={WOOD_DARK} />
      {/* おなべ(うつわ。ふたを とると 中の スープが 見える) */}
      <path d={`M${POT_X} ${POT_TOP} H${POT_X + POT_W} V${TABLE_TOP - 3} Q${POT_X + POT_W} ${TABLE_TOP} ${POT_X + POT_W - 3} ${TABLE_TOP} H${POT_X + 3} Q${POT_X} ${TABLE_TOP} ${POT_X} ${TABLE_TOP - 3} Z`} fill={STEEL} />
      <rect x={POT_X} y={POT_TOP + 8} width={POT_W} height="1.2" fill={STEEL_DARK} opacity="0.6" />
      <rect x={POT_X - 3} y={POT_TOP + 2} width="3.4" height="2.6" rx="1.2" fill={STEEL_DARK} />
      <rect x={POT_X + POT_W - 0.4} y={POT_TOP + 2} width="3.4" height="2.6" rx="1.2" fill={STEEL_DARK} />
      <path d={`M${POT_X + 3} ${POT_TOP + 3} V${TABLE_TOP - 6}`} stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity="0.55" />
      <rect x={POT_X} y={POT_TOP - 1.2} width={POT_W} height="2.4" rx="1.2" fill={STEEL_DARK} />
      <ellipse cx={POT_CX} cy={POT_TOP + 0.3} rx={POT_W / 2 - 1} ry="1.2" fill={SOUP} opacity={span(t, LID_MID - 0.1, LID_MID + 0.2)} />
      <Lid lid={lid} />
    </Layer>
  )
}

/** ふたを あけたら、湯気が もくもく のぼる(おたまで よそう あいだも ゆるく つづく) */
function Steam({ t }: SceneProps) {
  const show = span(t, LID_MID - 0.1, LID_MID + 0.3) * (1 - span(t, POUR + 0.4, BACK + 0.6))
  if (show <= 0) return null
  return (
    <g opacity={show * 0.85} fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = (((t * 0.7 + i / 3) % 1) + 1) % 1
        const x = POT_CX - 7 + i * 7 + Math.sin(p * 7 + i * 2) * 1.8
        const y = POT_TOP - 3 - p * 13
        return <path key={i} d={`M${x.toFixed(2)} ${y.toFixed(2)} q-2 -2.4 0 -4.6 q2 -2.4 0 -4.6`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/* ───── おたま・おわん・お盆 ───── */

function Ladle({ hand, tip }: { readonly hand: Pt; readonly tip: Pt }) {
  const dx = tip[0] - hand[0]
  const dy = tip[1] - hand[1]
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI
  const len = Math.hypot(dx, dy)
  return (
    <g transform={`translate(${tip[0].toFixed(2)} ${tip[1].toFixed(2)}) rotate(${ang.toFixed(1)})`}>
      <rect x={-len - 1.5} y="-0.55" width={len + 1.5} height="1.1" rx="0.5" fill={STEEL_DARK} />
      <path d="M-1.2 -0.8 Q0.5 3.8 3.4 1.6 Q5.2 -0.4 3.4 -2.4 Z" fill={STEEL} transform="rotate(-20)" />
    </g>
  )
}

function Bowl({ x, y, fill }: { readonly x: number; readonly y: number; readonly fill: number }) {
  return (
    <g>
      <path d={`M${x - 4.6} ${y - 2.6} H${x + 4.6} Q${x + 4.2} ${y + 3.4} ${x} ${y + 3.6} Q${x - 4.2} ${y + 3.4} ${x - 4.6} ${y - 2.6} Z`} fill={BOWL} />
      <path d={`M${x - 4.4} ${y - 0.6} H${x + 4.4}`} stroke="#e8836a" strokeWidth="0.9" />
      <ellipse cx={x} cy={y - 2.6} rx="4.6" ry="1.1" fill={BOWL_EDGE} />
      {fill > 0 && <ellipse cx={x} cy={y - 2.5} rx={4 * Math.min(1, fill + 0.2)} ry={0.8 * fill + 0.2} fill={SOUP} />}
    </g>
  )
}

function Tray({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <rect x={x - 8} y={y} width="16" height="1.8" rx="0.8" fill={WOOD_DARK} />
      <rect x={x - 7} y={y - 0.4} width="14" height="0.8" rx="0.4" fill={WOOD} />
    </g>
  )
}

/* ───── 主役(当番の 子)───── */

const SERVER_LOOK = { ...LOOKS.girl, top: APRON, hat: 'knit', hatColor: APRON } as const
const FRIEND_LOOK = { ...LOOKS.boy, top: '#ff8f5a' } as const

/** おわんを おく はじめの ばしょ(テーブルの 上) と、持った あとの ばしょ(おなべの 左) */
const BOWL_REST: Pt = [46, TABLE_TOP - 3.6]
const BOWL_HELD: Pt = [49.5, 78]
const BOWL_OFFER: Pt = [29.5, 77]

const HANG: Limb = { swing: 4, bend: 8 }

type Server = PersonProps & { readonly ladleHand: Pt | null; readonly ladleTip: Pt }

function serverAt(t: number): Server {
  const walkIn = walk(t, { from: -16, to: TIE_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: HEIGHT })
  const step = walk(t, { from: TIE_X, to: POT_SIDE_X, start: STEP_FROM, end: STEP_TO, build: 'child', height: HEIGHT, armSwing: 14 })
  const place = t < STEP_FROM ? walkIn : step

  // むき: あるいてくる(右) → うしろ(ひもを むすぶ) → 右(おなべへ) → 左(友だちへ)
  const facing = { facing: 'right' as const, squash: 1 }
  const turnBack = turnAround(t, TURN_BACK, 'right', 'back')
  const turnFront = turnAround(t, TURN_FRONT, 'back', 'right')
  const turnFriend = turnAround(t, TURN_FRIEND, 'right', 'left')
  const turn = t >= TURN_FRIEND ? turnFriend : t >= TURN_FRONT ? turnFront : t >= TURN_BACK ? turnBack : facing

  const x = place.x
  const waistY = GROUND - HEIGHT * 0.47
  const hip = 0.4 + wave(t, 0.5) * 0.15

  // ひもを むすぶ: うしろで 両手を こしの まんなかへ よせて、こまかく うごかす
  const tying = during(t, TURN_BACK + 0.2, TURN_FRONT, 0.2)
  const jig = Math.sin(t * 22) * 1.4 * tying
  const tieL: Limb = { to: [x - 1.2 + jig, waistY + 1.2] }
  const tieR: Limb = { to: [x + 1.2 - jig, waistY + 1.2] }

  // おなべの ふた: 右むきの とき、むこう がわ の 手(右手)で もつ
  const lid = lidAt(t)
  const lidHand: Limb = { to: lidEdge(lid) }

  // おたま: ふたを おいたら 右手で もつ
  const potTip: Pt = [POT_CX - 4, POT_TOP + 5]
  const bowlTip: Pt = [BOWL_HELD[0] + 0.5, BOWL_HELD[1] - 6]
  const rest: Pt = [POT_CX + 8, POT_TOP + 2]
  const ladleTip = keyed<Pt>(t, [[LADLE_FROM - 0.3, rest], [DIP, potTip], [LIFT, potTip], [POUR - 0.1, bowlTip], [POUR + 0.25, bowlTip], [BACK, rest]], lerpPt)
  const ladleArm = t >= LADLE_FROM - 0.3 && t < BACK + 0.1
  const ladleHandPt: Pt = [ladleTip[0] - 9, ladleTip[1] - 8]

  const rightArm = keyed<Limb>(
    t,
    [[LID_FROM - 0.35, HANG], [LID_FROM - 0.05, lidHand], [LID_TO, lidHand], [LID_TO + 0.2, { to: [rest[0] - 9, rest[1] - 8] }], [LADLE_FROM + 0.3, { to: ladleHandPt }], [BACK, { to: ladleHandPt }], [BACK + 0.35, HANG]],
    mixLimb,
  )

  // おわん: 左手(てまえの 手)で もつ。まず テーブルから とる
  const bowlRestHand: Limb = { to: [BOWL_REST[0] - 1, BOWL_REST[1] + 1] }
  const bowlHeldHand: Limb = { to: [BOWL_HELD[0] - 1, BOWL_HELD[1] + 1.8] }
  const offerHand: Limb = { to: [BOWL_OFFER[0] + 1, BOWL_OFFER[1] + 2] }
  const leftArm = keyed<Limb>(t, [[STEP_TO - 0.2, HANG], [STEP_TO + 0.05, bowlRestHand], [STEP_TO + 0.15, bowlRestHand], [LID_FROM - 0.05, bowlHeldHand], [BACK + 0.2, bowlHeldHand], [HAND_FROM, offerHand], [HAND_TO, offerHand]], mixLimb)

  const walking = t < TURN_BACK || (t >= STEP_FROM && t < STEP_TO + 0.05)
  const tiePose = t >= TURN_BACK && t < TURN_FRONT + 0.3
  const pose = tiePose
    ? { rightArm: tieR, leftArm: tieL, torso: 3 + Math.sin(t * 9) * 0.6 * tying, head: 0 }
    : walking && t < STEP_FROM
      ? { ...walkIn.pose, torso: 2 }
      : t >= STEP_FROM && t < STEP_TO + 0.05
        ? { ...step.pose, rightArm: HANG, leftArm: step.pose.leftArm }
        : { rightArm, leftArm, torso: 3 + hip, head: t >= LID_FROM && t < LADLE_FROM ? 8 : 4 }

  const face = t >= HAND_TO ? 'joy' : t >= LID_MID - 0.1 && t < POUR ? 'surprised' : 'smile'
  return {
    ...place,
    ...turn,
    y: GROUND,
    look: SERVER_LOOK,
    face,
    gaze: 0,
    gazeY: t >= LADLE_FROM && t < BACK ? 1 : 0,
    pose,
    opacity: span(t, ARRIVE_FROM - 0.05, ARRIVE_FROM + 0.1),
    ladleHand: ladleArm ? ladleHandPt : null,
    ladleTip,
  }
}

/* ───── 友だち ───── */

function friendAt(t: number, offerFrom: number): PersonProps {
  const come = walk(t, { from: -20, to: FRIEND_X, start: 4.4, end: 6.2, build: 'child', height: 42 })
  const wait: Limb = HANG
  const offer: Limb = { to: [BOWL_OFFER[0] - 3.4, BOWL_OFFER[1] + 4] }
  const arms = keyed<Limb>(t, [[offerFrom - 0.3, wait], [offerFrom, offer]], mixLimb)
  const joy = t >= HAND_TO
  return {
    ...come,
    y: GROUND,
    look: FRIEND_LOOK,
    face: joy ? 'joy' : 'smile',
    gaze: 0,
    gazeY: 0,
    lift: joy ? Math.max(0, Math.sin((t - HAND_TO) * 9)) * 1.6 * (1 - span(t, HAND_TO + 0.6, HAND_TO + 0.8)) : 0,
    pose: t >= offerFrom - 0.3 ? { ...come.pose, rightArm: arms, leftArm: arms, torso: 2 } : come.pose,
    opacity: span(t, 4.4, 4.55),
  }
}

/** エプロンの ひも: うしろむき の とき だけ 見える。むすぶと リボンに なる */
function ApronBow({ t, at }: { readonly t: number; readonly at: Pt }) {
  const back = t >= TURN_BACK + 0.15 && t < TURN_FRONT + 0.15
  if (!back) return null
  const knot = span(t, TIE_FROM + 0.3, TIE_TO - 0.1, backOut)
  const flap = Math.sin(t * 22) * 0.8 * during(t, TURN_BACK + 0.2, TIE_FROM + 0.5, 0.1)
  const [x, y] = at
  return (
    <g>
      <path d={`M${x - 5} ${y} Q${x} ${y + 1} ${x + 5} ${y}`} fill="none" stroke={RIBBON} strokeWidth="1" strokeLinecap="round" />
      {knot > 0 && (
        <g transform={`translate(${x} ${y + 0.6}) scale(${Math.max(0, knot)})`}>
          <path d="M0 0 Q-4.8 -3.4 -4.4 0.2 Q-4.2 3 0 0 Z" fill={RIBBON} />
          <path d="M0 0 Q4.8 -3.4 4.4 0.2 Q4.2 3 0 0 Z" fill={RIBBON} />
          <path d="M0 0 Q-2.4 3.6 -3.4 6.6 L-1.2 6.4 Z M0 0 Q2.4 3.6 3.4 6.6 L1.2 6.4 Z" fill="#e8517a" />
          <circle cx="0" cy="0" r="1.1" fill="#e8517a" />
        </g>
      )}
      {knot <= 0 && <path d={`M${x - 4 + flap} ${y} q2 3 ${flap} 5 M${x + 4 - flap} ${y} q-2 3 ${-flap} 5`} fill="none" stroke={RIBBON} strokeWidth="0.9" strokeLinecap="round" />}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const server = serverAt(t)
  const rig = personRig(server)
  const friend = friendAt(t, HAND_FROM - 0.1)
  const friendRig = personRig(friend)
  const lid = lidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05

  // おわんの ばしょ: テーブル → 左手 → 友だちの お盆
  const nearArm = rig.world.arms[rig.near ?? 'left'].end
  const handsMid: Pt = [(rig.world.arms.left.end[0] + rig.world.arms.right.end[0]) / 2, (rig.world.arms.left.end[1] + rig.world.arms.right.end[1]) / 2]
  const handed = span(t, HAND_TO - 0.05, HAND_TO + 0.35, easeOut)
  const tray: Pt = [BOWL_OFFER[0] - 3.8, BOWL_OFFER[1] + 4.6]
  const carried: Pt = t < STEP_TO + 0.15 ? BOWL_REST : t < TURN_FRIEND ? [nearArm[0] + 0.5, nearArm[1] - 1.4] : lerpPt(handsMid, [tray[0], tray[1] - 2.6], 0)
  const bowlPos: Pt = t >= HAND_TO - 0.05 ? lerpPt(handsMid, [tray[0], tray[1] - 2.8], handed) : carried
  const fill = span(t, POUR - 0.05, POUR + 0.3)
  const friendHand = friendRig.world.arms.right.end
  const trayAt: Pt = t >= HAND_FROM ? [friendHand[0] + 1, friendHand[1] + 1.6] : tray
  const showTray = t >= HAND_FROM - 0.2

  const potFront = server.ladleHand !== null
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={78} window={[16, 14, 26, 22]} />
        <Counter t={t} lid={lid} />
        <Steam t={t} />
        {/* ふたを とった あとの ふち(ふたの したに かくれていた ところ) */}
        {potFront && <Ladle hand={server.ladleHand ?? [0, 0]} tip={server.ladleTip} />}
        <Person {...friend} />
        {showTray && <Tray x={trayAt[0]} y={trayAt[1]} />}
        <Person {...server} />
        <ApronBow t={t} at={[server.x, rig.world.pelvis[1] - 1.5]} />
        <Layer opacity={t < STEP_TO ? span(t, 0.5, 0.7) : 1}>
          <Bowl x={bowlPos[0]} y={bowlPos[1]} fill={fill} />
        </Layer>
        <Hearts t={t} x={FRIEND_X + 8} y={GROUND - 54} show={during(t, HAND_TO + 0.1, INK + 0.4, 0.2)} />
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
    { at: 0, label: 'テーブルと おなべが できる', sound: 'pop' },
    { at: ARRIVE_FROM, label: '給食とうばんの 子が あるいてくる' },
    { at: TIE_FROM, label: 'エプロンの ひもを むすぶ', sound: 'pop' },
    { at: LID_FROM, label: 'おなべの ふたを あける。湯気!' },
    { at: DIP, label: 'おたまで スープを よそう' },
    { at: HAND_FROM, label: 'みんなに くばる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '給 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
