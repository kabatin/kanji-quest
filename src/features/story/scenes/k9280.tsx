/*
 * 銀(ぎん): 子どもが 土の なかから、しろく ぴかぴか ひかる きんぞく を ほりだす。
 *
 * ほね(画と絵の対応)
 *   1〜8画目(金) … ほりだした 白い きんぞく の かたまり と、それが はなつ ひかり
 *                    (子どもが 頭の 上に かかげた かたまり の まわりに、ひかりが ひろがる)
 *   9〜14画目(艮) … 子どもの からだ と、ほった あな の まわり
 *   (字の 画に ぴったり は 重ならない。「だいたい 同じ 場所」で ほね が ひかる)
 *
 * ながれ
 *   土の 上に、ちいさく きらっ と ひかる もの → 子どもが あるいてきて、気づく
 *   → しゃがんで 手で 土を ほる(土が とぶ、あなが ふかく なる)
 *   → しろい きんぞく の かたまり が 出てくる。「えっ!」
 *   → 両手で もちあげて、立ちあがり、あたまの 上に かかげる。ぴかぴか ひかって 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「銀」が のこる
 *
 * 人は Person。あるきは walk、しゃがむのは posture('squat')、かかげるのは holdPose('overhead')。
 * 土・あな・きんぞく の かたまり・土けむり は、この場面で 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '銀'

/** くぎり の時間(秒) */
const GLINT = 1.0
const WALK_FROM = 0.9
const ARRIVE = 3.0
const SQUAT = 3.5
const DIG_FROM = 3.7
const DIG_TO = 5.6
const FIND = 5.6
const PICK = 6.5
const STAND = 7.0
const CHEER = 7.8
const INK = 8.6
const DONE = 11.6
const DURATION = 12

const GROUND = 96
const KID_HEIGHT = 44
/** 子どもが しゃがむ ばしょ(こし)と、ほる あな の まんなか */
const KID_X = 58
const HOLE_X = 47
const HOLE_Y = 96.6

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 銀いろ(かたまり)。ひかる面 と かげ の 1だん ずつ */
const SILVER = '#dfe7f0'
const SILVER_LIGHT = '#ffffff'
const SILVER_SHADE = '#a9b6c8'
const SOIL = '#a77a52'
const SOIL_DARK = '#6f4a2e'
const SOIL_LIGHT = '#c29669'
const GLOW = '#fff6c9'

/** 銀の かたまり。x, y は まんなか。s は 大きさ。ごつごつ した まるい 形 */
function Nugget({ x, y, s, shine = 0 }: { readonly x: number; readonly y: number; readonly s: number; readonly shine?: number }) {
  const p = (u: number, v: number) => `${(x + u * s).toFixed(2)} ${(y + v * s).toFixed(2)}`
  return (
    <>
      {shine > 0 && <circle cx={x} cy={y} r={s * (1.7 + shine * 0.6)} fill={GLOW} opacity={0.5 * shine} />}
      <path d={`M${p(-1, 0.3)} Q${p(-1.1, -0.4)} ${p(-0.5, -0.8)} Q${p(0, -1.1)} ${p(0.6, -0.7)} Q${p(1.1, -0.4)} ${p(1, 0.2)} Q${p(0.8, 0.8)} ${p(0, 0.85)} Q${p(-0.8, 0.9)} ${p(-1, 0.3)} Z`} fill={SILVER} />
      <path d={`M${p(-0.2, 0.85)} Q${p(0.8, 0.8)} ${p(1, 0.2)} Q${p(0.7, 0.55)} ${p(-0.2, 0.55)} Z`} fill={SILVER_SHADE} />
      <path d={`M${p(-0.85, -0.05)} Q${p(-0.8, -0.5)} ${p(-0.35, -0.65)} Q${p(-0.6, -0.3)} ${p(-0.55, 0.1)} Z`} fill={SILVER_LIGHT} />
    </>
  )
}

/** 4つの とがった きらり(ほし の ひかり)。r は 大きさ、k は 0〜1 */
function Glint({ x, y, r, k }: { readonly x: number; readonly y: number; readonly r: number; readonly k: number }) {
  if (k <= 0) return null
  const a = r * k
  const b = a * 0.22
  return <path d={`M${x} ${y - a} L${x + b} ${y - b} L${x + a} ${y} L${x + b} ${y + b} L${x} ${y + a} L${x - b} ${y + b} L${x - a} ${y} L${x - b} ${y - b} Z`} fill="#ffffff" opacity={Math.min(1, k * 1.4)} />
}

/** 土の ばしょ。あなが ふかく なり、ほった 土が 左がわ に つもる */
function Soil({ t }: SceneProps) {
  const patch = span(t, 0, 0.5, easeOut)
  const depth = span(t, DIG_FROM, DIG_TO, easeInOut)
  const pile = span(t, DIG_FROM + 0.2, DIG_TO)
  return (
    <>
      <ellipse cx={HOLE_X + 2} cy={98} rx={24 * patch} ry={3.6 * patch} fill={SOIL} />
      <ellipse cx={HOLE_X - 3} cy={97.4} rx={14 * patch} ry={2.2 * patch} fill={SOIL_LIGHT} />
      {/* あな */}
      <ellipse cx={HOLE_X} cy={HOLE_Y} rx={3 + 5.5 * depth} ry={0.8 + 1.7 * depth} fill={SOIL_DARK} />
      {/* ほった 土の やま(あな の ひだりがわ) */}
      {pile > 0 && (
        <>
          <path d={`M${HOLE_X - 13 - 5 * pile} 98.4 Q${HOLE_X - 13} ${98.4 - 7 * pile} ${HOLE_X - 13 + 6 * pile} 98.4 Z`} fill={SOIL} />
          <path d={`M${HOLE_X - 13 - 2 * pile} 98.4 Q${HOLE_X - 12} ${98.4 - 5 * pile} ${HOLE_X - 13 + 5 * pile} 98.4 Z`} fill={SOIL_LIGHT} opacity="0.8" />
        </>
      )}
    </>
  )
}

/** ほる あいだ、手から 土が ぱっぱっ と とぶ */
function Spray({ t }: SceneProps) {
  if (t < DIG_FROM || t > DIG_TO) return null
  return (
    <g fill={SOIL_DARK}>
      {[0, 1, 2, 3].map((i) => {
        const p = (((t - DIG_FROM) * 1.7 + i / 4) % 1)
        const x = HOLE_X - 2 - p * 11 - i * 0.8
        const y = HOLE_Y - 1 - Math.sin(p * Math.PI) * (7 + i)
        return <circle key={i} cx={x} cy={y} r={0.9 + (i % 2) * 0.4} opacity={1 - p * 0.4} />
      })}
    </g>
  )
}

/** 土の 上の ちいさな きらり(子どもが 気づく もと) と、ほりだした あと の ひかり */
function Treasure({ t, carried }: { readonly t: number; readonly carried: boolean }) {
  // 子どもが 来る まえ から、土の 中の きんぞく が 少しだけ 光を はね返す
  const tiny = t < DIG_FROM ? span(t, GLINT, GLINT + 0.4, backOut) * (0.5 + 0.5 * Math.abs(wave(t, 0.9))) : 0
  const rise = span(t, DIG_TO - 0.4, FIND + 0.5, backOut)
  return (
    <>
      <Glint x={HOLE_X + 1} y={HOLE_Y - 3.5} r={4} k={tiny} />
      {!carried && rise > 0 && <Nugget x={HOLE_X} y={HOLE_Y - 0.4 - rise * 1.2} s={4.2 * Math.max(0, rise)} shine={rise} />}
    </>
  )
}

/** あたまの 上で かかげた かたまり から、ひかり の すじ が 四方へ とぶ */
function Rays({ t, at }: { readonly t: number; readonly at: Pt }) {
  const burst = span(t, STAND + 0.3, CHEER + 0.6)
  if (burst <= 0) return null
  const pulse = 0.55 + 0.45 * Math.abs(wave(t, 0.8))
  const fade = 1 - span(t, INK - 0.2, INK + 0.5)
  return (
    <g stroke="#fff1a8" strokeWidth="1.2" strokeLinecap="round" opacity={fade}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2 + 0.2
        const r0 = 8
        const r1 = 8 + 4.5 * pulse * Math.min(1, burst * 2)
        return <line key={i} x1={at[0] + Math.cos(a) * r0} y1={at[1] + Math.sin(a) * r0} x2={at[0] + Math.cos(a) * r1} y2={at[1] + Math.sin(a) * r1} />
      })}
    </g>
  )
}

/** 空を とぶ 小鳥(にぎやかし) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 2.0, 6.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

/* ───── 子ども ───── */

const STAND_POSE = posture('stand', 'left')
const SQUAT_POSE = posture('squat', 'left')

/** 立った ときの 場所(あるいて とまった ばしょ)。かかげる うで と かたまり の 場所 を ここから きめる */
const STANDING: PersonProps = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left', pose: STAND_POSE }
/** 立って、両手を まえ上へ のばして かかげる(かおに かぶらない よう、あたまの まえ) */
const UP_ARM: Limb = { swing: 152, bend: 4 }
const UP_RIG = personRig({ ...STANDING, pose: { ...STAND_POSE, leftArm: UP_ARM, rightArm: UP_ARM } })
const UP_HAND = UP_RIG.world.arms.left.end
const HOLD = { at: [UP_HAND[0] - 1.5, UP_HAND[1] - 3.2] as Pt, pose: { leftArm: UP_ARM, rightArm: UP_ARM } }
const HOLD_CHEST = holdPose(STANDING, 'chest', 9)

/** かたまり の いち。あな の 中 → 手で もちあげる → あたまの 上 */
function nuggetAt(t: number): Pt {
  const hole: Pt = [HOLE_X, HOLE_Y - 1.6]
  const lifted: Pt = [HOLE_X + 1, HOLE_Y - 7]
  const up = span(t, PICK, PICK + 0.4, easeInOut)
  const carry = span(t, PICK + 0.4, STAND, easeInOut)
  const over = span(t, STAND, CHEER, easeInOut)
  return lerpPt(lerpPt(lerpPt(hole, lifted, up), HOLD_CHEST.at, carry), HOLD.at, over)
}

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 100, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const down = span(t, ARRIVE + 0.1, SQUAT, easeInOut) * (1 - span(t, PICK + 0.2, STAND, easeInOut))
  const crouch = mixPose(STAND_POSE, SQUAT_POSE, down)
  // ほる: 右手 が あな の 上から 土を かきだす(てまえ の 手)。左手 は あな の ふち
  const scoop = Math.abs(wave(t, 0.5))
  const digging = t >= DIG_FROM && t < DIG_TO
  const digHand: Limb = { to: [HOLE_X + 2 - scoop * 3, HOLE_Y - 2 - scoop * 6] }
  const edgeHand: Limb = { to: [HOLE_X + 5, HOLE_Y - 1.5] }
  const reachHole: Limb = { to: [HOLE_X + 4, HOLE_Y - 4] }
  const hang = crouch.rightArm ?? { swing: 4, bend: 8 }
  const nug = nuggetAt(t)
  const gripLimb: Limb = { to: [nug[0] + 1.5, nug[1] + 2.5] }
  // うで: おちつき → ほる → かたまり を つかむ → かかげる
  const arm = (dig: Limb, grip: Limb): Limb => {
    let limb: Limb = mixLimb(hang, dig, span(t, SQUAT, DIG_FROM))
    if (!digging && t >= DIG_TO) limb = mixLimb(dig, reachHole, span(t, DIG_TO, FIND + 0.4))
    if (t >= PICK - 0.2) limb = mixLimb(limb, grip, span(t, PICK - 0.2, PICK + 0.1))
    return limb
  }
  const over = span(t, STAND, CHEER, easeInOut)
  const rightArm = t < SQUAT ? undefined : mixLimb(arm(digHand, gripLimb), HOLD.pose.rightArm ?? gripLimb, over)
  const leftArm = t < SQUAT ? undefined : mixLimb(arm(edgeHand, gripLimb), HOLD.pose.leftArm ?? gripLimb, over)
  const face = t >= STAND ? 'joy' : t >= FIND ? 'surprised' : digging ? 'strain' : t >= GLINT + 0.6 && t < ARRIVE + 0.3 ? 'surprised' : 'smile'
  // あな を のぞきこむ: ほる ときは 目線 を 下へ
  const gazeY = t >= SQUAT && t < STAND ? 1 : 0
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    gazeY,
    pose: t < ARRIVE ? walking.pose : { ...crouch, rightArm, leftArm, torso: crouch.torso, head: crouch.head },
  } as PersonProps
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const carried = t >= PICK
  const nug = nuggetAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const shine = carried ? 0.5 + 0.5 * Math.abs(wave(t, 0.8)) : 0
  // かたまり は 子どもの 手の あいだ に もたせる(held)
  const held = carried ? <Nugget x={nug[0]} y={nug[1]} s={4.4 + 2.2 * span(t, STAND, CHEER, easeOut)} shine={shine * span(t, STAND, CHEER)} /> : undefined
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Songbird t={t} />
        <Soil t={t} />
        <Treasure t={t} carried={carried} />
        <Spray t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...kid} held={held} />
          <Notice x={head[0]} y={head[1] - 2} r={5} show={during(t, ARRIVE - 0.4, ARRIVE + 0.3, 0.1) + during(t, FIND, FIND + 0.7, 0.15)} dir={-1} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 4} show={during(t, DIG_FROM + 0.8, DIG_TO - 0.2, 0.3)} dir={1} />
        </Layer>
        <Glint x={nug[0] + 4} y={nug[1] - 5} r={4.5} k={carried ? shine * span(t, STAND, CHEER) : 0} />
        <Glint x={nug[0] - 5} y={nug[1] + 3} r={3} k={carried ? (1 - shine) * span(t, STAND, CHEER) : 0} />
        <Rays t={t} at={nug} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '土の ばしょ が できる', sound: 'pop' },
    { at: GLINT, label: '土の 中で なにか きらっ と ひかる' },
    { at: WALK_FROM + 0.4, label: '子どもが あるいてきて、気づく' },
    { at: DIG_FROM, label: 'しゃがんで 手で 土を ほる' },
    { at: FIND, label: 'しろい きんぞく が 出てきた!', sound: 'pop' },
    { at: STAND, label: 'もちあげて、あたまの 上に かかげる。ぴかぴか!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '銀 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
