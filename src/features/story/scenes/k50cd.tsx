/*
 * 働(はたらく): パンやさんが、あさから からだを うごかして、パンを こねる。せっせと はたらく。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻)  … パンやさん(1画目 = うしろへ ひいた うで と かた、2画目 = どう と あし)
 *   3・4画目      … まどの 上の ひさし(ななめの ふち と、下の ふち)
 *   5〜8画目      … パンやの まど(わく と、よこの さん)
 *   9画目         … まどの まんなかの さん
 *   10画目        … パンを こねる つくえ の 上の 面
 *   11画目        … つくえ の 下の こむぎこ ぶくろ
 *   12画目(力)    … れんが の かま(パンを やく)
 *   13画目(ノ)    … かまの まえに たてかけた、パンを いれる 長い へら(ペル)
 *
 * ながれ
 *   朝。パンやが できる → ねむそうな パンやさんが あくびを しながら やってくる
 *   → つくえの 上の 生地を、ぐいぐい こねる(力を こめて あせが ながれる)
 *   → こねた 生地を もって、かまの ところへ あるく → かまに いれる
 *   → やけるのを まって もどってくる。こんがり やけて、いい におい(にっこり)
 *   → ほね が ひかって、絵が うすくなり、字「働」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、物を もつのは holdPose と held。
 * かま・つくえ・まど・ひさし・パン は この場面の 中で 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Desk, Flame, Hearts, holdPose, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Room, shade, Sigh, Sweat, turnAround, walk, Window, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '働'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]

/** くぎり の時間(秒) */
const ENTER_FROM = 0.6
const ENTER_TO = 2.0
const DOUGH = 2.2
const KNEAD_FROM = 2.5
const KNEAD_TO = 4.6
const CARRY_FROM = 4.9
const CARRY_TO = 5.9
const PUT_FROM = 5.9
const PUT_TO = 6.4
const BACK_TURN = 6.6
const BACK_FROM = 6.9
const BACK_TO = 7.8
const FACE_AGAIN = 7.95
const BAKE_FROM = 6.7
const BAKE_TO = 7.7
const INK = 8.4
const DONE = 11.2
const DURATION = 12

/** 人 */
const HEIGHT = 58
const HOME_X = 22.8
/** かまの まえで とまる 場所 */
const OVEN_X = 65
/** 人の 足もと(つくえ より 少し てまえ) */
const GROUND = 98
const HANG: Limb = { swing: 3, bend: 8 }
const BAKER_LOOK = { ...LOOKS.man, top: '#f7f3ea', bottom: '#6b7fa8', hat: 'knit', hatColor: '#f7f3ea' } as const

/** つくえ(上の 面 は y = 70)・生地・パンの 場所 */
const TABLE_X = 46
const TABLE_BASE = 94
const TABLE_TOP = 70
const DOUGH_AT: Pt = [38.5, 69.4]
/** かま の 中(パンを いれる ところ) */
const OVEN_LOAF: Pt = [83.5, 69]
const OVEN_REACH: Pt = [80, 69]

const DOUGH_COLOR = '#f6e3b8'
const BAKED_COLOR = '#d98f3f'
const BRICK = '#c26b4e'
const BRICK_DARK = '#9b4f39'

/* ───── 生地・パン ───── */

/** 生地 / パン ひとつ。x, y は 底の まんなか。baked 0 → 1 で こんがり、焼けると 切れめ が 出る */
function Loaf({ x, y, w = 12, baked = 0, squash = 1 }: { readonly x: number; readonly y: number; readonly w?: number; readonly baked?: number; readonly squash?: number }) {
  const h = w * 0.46 * squash
  const wide = w * (1 + (1 - squash) * 0.5)
  const color = mixColor(DOUGH_COLOR, BAKED_COLOR, baked)
  return (
    <g>
      <ellipse cx={x} cy={y - h * 0.5} rx={wide / 2} ry={h / 2} fill={color} />
      <ellipse cx={x - wide * 0.12} cy={y - h * 0.72} rx={wide * 0.26} ry={h * 0.16} fill="#ffffff" opacity={0.3} />
      {baked > 0.5 && (
        <path d={`M${x - wide * 0.22} ${y - h * 0.85} l${wide * 0.1} ${h * 0.4} M${x} ${y - h * 0.9} l${wide * 0.1} ${h * 0.42} M${x + wide * 0.22} ${y - h * 0.85} l${wide * 0.1} ${h * 0.4}`} fill="none" stroke={shade(BAKED_COLOR, 0.3)} strokeWidth="0.7" strokeLinecap="round" opacity={(baked - 0.5) * 2} />
      )}
    </g>
  )
}

/** パンが やけた しゅんかん の 色(生地 → こんがり) */
const bakedAt = (t: number): number => span(t, BAKE_FROM, BAKE_TO, easeInOut)

/* ───── パンやの みせ ───── */

/** まどの 上の しましまの ひさし */
function Awning() {
  const stripes = [0, 1, 2, 3, 4, 5]
  const top = [38, 62] as const
  const bottom = [29, 71] as const
  const pt = (k: number, row: 0 | 1): number => lerp(row === 0 ? top[0] : bottom[0], row === 0 ? top[1] : bottom[1], k)
  return (
    <g>
      {stripes.map((i) => {
        const k0 = i / 6
        const k1 = (i + 1) / 6
        const mid = (pt((k0 + k1) / 2, 1))
        return (
          <path key={i} d={`M${pt(k0, 0)} 17 L${pt(k1, 0)} 17 L${pt(k1, 1)} 33 Q${mid} 36.4 ${pt(k0, 1)} 33 Z`} fill={i % 2 === 0 ? '#e8534a' : '#fff6e6'} />
        )
      })}
      <rect x="38" y="15.4" width="24" height="2.2" rx="1" fill={PALETTE.furnitureDark} />
    </g>
  )
}

/** れんが の かま。まえに パンを いれる あな と、したに 火の あな */
function Oven({ t }: SceneProps) {
  const fire = span(t, 0.9, 1.7, easeOut)
  const smoke = span(t, 1.2, 1.8)
  return (
    <g>
      {/* えんとつ */}
      <rect x="84" y="31" width="7" height="14" rx="1" fill={BRICK_DARK} />
      <rect x="82.6" y="29.6" width="9.8" height="3" rx="1" fill={shade(BRICK_DARK, 0.15)} />
      {smoke > 0 &&
        [0, 0.5].map((off) => {
          const p = (((t * 0.45 + off) % 1) + 1) % 1
          return <circle key={off} cx={88 + Math.sin(p * 6 + off * 5) * 2.4 + p * 3} cy={28 - p * 13} r={1.4 + p * 2.4} fill="#ffffff" opacity={(1 - p) * 0.8 * smoke} />
        })}
      {/* からだ */}
      <rect x="71" y="43" width="25" height="45" rx="3" fill={BRICK} />
      <path d="M71 55 H96 M71 67 H96 M71 79 H96 M80 43 V55 M90 43 V55 M76 55 V67 M86 55 V67 M80 67 V79 M90 67 V79" fill="none" stroke={BRICK_DARK} strokeWidth="0.6" opacity="0.6" />
      {/* パンを いれる あな(中は くらい) */}
      <path d="M76.6 72 V61 Q76.6 52.5 84 52.5 Q91.4 52.5 91.4 61 V72 Z" fill="#3a2a26" />
      <rect x="76.6" y="71" width="14.8" height="2.2" fill="#d9a76a" />
      <ellipse cx="84" cy="66" rx="6.4" ry="9" fill="#ff9a3c" opacity={0.16 * fire} />
      {/* したの 火の あな */}
      <path d="M78.4 85 V80 Q78.4 76.6 84 76.6 Q89.6 76.6 89.6 80 V85 Z" fill="#2d211e" />
      <Flame t={t} x={84} y={85} size={0.42 * fire + 0.22 * span(t, BAKE_FROM, BAKE_TO)} glow={false} />
    </g>
  )
}

/** パンを いれる 長い へら。かまの まえに たてかけて ある(13画目) */
function Peel() {
  return (
    <g>
      <Bone char={CHAR} n={13} color={PALETTE.bark} width={2.2} from={0} to={0.84} />
      <path transform="translate(61.4 89.8) rotate(128)" d="M0 -3.8 H8.6 Q10.4 -3.8 10.4 -2 V2 Q10.4 3.8 8.6 3.8 H0 Z" fill="#b98552" />
      <circle cx="82.1" cy="22" r="1.6" fill={PALETTE.barkDark} />
    </g>
  )
}

/** こむぎこの ふくろ(つくえの 下) */
function Flour() {
  return (
    <g>
      <path d="M33.4 94 Q31 86.5 35.4 83.2 Q39.4 81 43.4 83.2 Q47.6 86.5 45.2 94 Z" fill="#efe4cb" />
      <path d="M36.4 83.4 L38.4 81.4 L40.4 83.6" fill="none" stroke="#d9c7a0" strokeWidth="1" strokeLinecap="round" />
      <path d="M46.4 94 Q45 89 48.6 86.4 Q52.4 84.6 56 86.4 Q59.2 89 58 94 Z" fill="#e6d9bb" />
    </g>
  )
}

function Shop({ t }: SceneProps) {
  const roomIn = span(t, 0, 0.3)
  const tablePop = span(t, 0.1, 0.55, backOut)
  const ovenPop = span(t, 0.3, 0.8, backOut)
  const windowPop = span(t, 0.05, 0.4)
  return (
    <>
      <Layer opacity={roomIn}>
        <Room floor={82} window={null} />
      </Layer>
      <Layer opacity={windowPop}>
        <Window x={35} y={44} width={28} height={18} time={0} />
        <Awning />
      </Layer>
      <Layer scale={ovenPop} origin={[83.5, 88]}>
        <Oven t={t} />
      </Layer>
      <Layer scale={tablePop} origin={[TABLE_X, TABLE_BASE]}>
        <Flour />
        <Desk x={TABLE_X} y={TABLE_BASE} width={32} height={TABLE_BASE - TABLE_TOP} />
      </Layer>
    </>
  )
}

/* ───── パンやさん ───── */

/** こねる 手の うごき(1しゅう 0.9秒。左右の 手が かわるがわる おす) */
function press(t: number): { readonly left: number; readonly right: number } {
  const phase = ((t - KNEAD_FROM) * Math.PI * 2) / 0.9
  return { left: Math.max(0, Math.sin(phase)), right: Math.max(0, -Math.sin(phase)) }
}

function kneadArms(t: number): { readonly left: Limb; readonly right: Limb } {
  const p = press(t)
  return {
    left: { to: [DOUGH_AT[0] - 2.6 + p.left * 1.6, DOUGH_AT[1] - 8 + p.left * 3.2] },
    right: { to: [DOUGH_AT[0] + 3 + p.right * 1.4, DOUGH_AT[1] - 8.4 + p.right * 3.4] },
  }
}

function bakerAt(t: number): PersonProps & { readonly press: number } {
  const plan = { build: 'adult', height: HEIGHT } as const
  const enter = walk(t, { ...plan, from: -22, to: HOME_X, start: ENTER_FROM, end: ENTER_TO, armSwing: 12 })
  const carry = walk(t, { ...plan, from: HOME_X, to: OVEN_X, start: CARRY_FROM, end: CARRY_TO, armSwing: 4 })
  const back = walk(t, { ...plan, from: OVEN_X, to: HOME_X, start: BACK_FROM, end: BACK_TO, step: HEIGHT * 0.4 })
  const gait = t < CARRY_FROM ? enter : t < BACK_TURN ? carry : back
  const turn = t < FACE_AGAIN ? turnAround(t, BACK_TURN, 'right', 'left') : turnAround(t, FACE_AGAIN, 'left', 'right')
  const place = { ...gait, y: GROUND, facing: 'right' } as const
  const hold = holdPose(place, 'chest', 11)
  const knead = kneadArms(t)
  const p = press(t)
  const pressNow = Math.max(p.left, p.right)

  // うで: 立つ → こねる → もちあげる → かまへ さしこむ → はなす
  const lift = span(t, KNEAD_TO, CARRY_FROM - 0.1, easeInOut)
  const put = span(t, PUT_FROM, PUT_TO, easeInOut)
  const release = span(t, PUT_TO + 0.1, BACK_TURN + 0.1, easeInOut)
  const loafAt = loafPlace(t, hold.at)
  const reach = (dx: number, dy: number): Limb => ({ to: add(loafAt, [dx, dy]) })
  const holdL = hold.pose.leftArm ?? HANG
  const holdR = hold.pose.rightArm ?? HANG
  const ready = span(t, ENTER_TO, KNEAD_FROM, easeInOut)
  let left: Limb = mixLimb(HANG, knead.left, ready)
  let right: Limb = mixLimb(HANG, knead.right, ready)
  if (t >= KNEAD_TO) {
    left = mixLimb(knead.left, holdL, lift)
    right = mixLimb(knead.right, holdR, lift)
  }
  if (t >= PUT_FROM) {
    left = mixLimb(holdL, reach(-4.6, 1.4), put)
    right = mixLimb(holdR, reach(-4, -0.6), put)
  }
  if (t >= PUT_TO + 0.1) {
    left = mixLimb(reach(-4.6, 1.4), HANG, release)
    right = mixLimb(reach(-4, -0.6), HANG, release)
  }
  const cheer = span(t, FACE_AGAIN + 0.25, FACE_AGAIN + 0.6, easeOut)
  if (t >= FACE_AGAIN) right = mixLimb(HANG, { swing: 132, bend: 34 }, cheer)

  const kneading = t >= KNEAD_FROM && t < KNEAD_TO
  const carrying = t >= KNEAD_TO && t < PUT_FROM
  const torso = kneading ? 11 + pressNow * 6 : carrying ? 4 : t >= PUT_FROM && t < PUT_TO + 0.3 ? 4 + put * 14 : 0
  const head = kneading ? 6 : t < ENTER_TO ? 6 : 0
  const walkingPose = t < ENTER_TO ? enter.pose : t >= BACK_FROM && t < FACE_AGAIN ? back.pose : carrying && t >= CARRY_FROM ? carry.pose : null
  const swing = walkingPose && !(t >= CARRY_FROM && t < PUT_TO + 0.3) ? walkingPose : {}
  const face = t < ENTER_TO + 0.2 ? 'sleepy' : kneading ? 'strain' : t < BACK_TURN ? 'normal' : t < FACE_AGAIN ? 'smile' : 'joy'
  return {
    ...gait,
    ...turn,
    y: GROUND,
    look: BAKER_LOOK,
    face,
    gaze: 0,
    gazeY: kneading ? 1 : 0,
    press: pressNow,
    pose: { ...swing, leftArm: t < ENTER_TO ? (enter.pose.leftArm ?? HANG) : left, rightArm: t < ENTER_TO ? (enter.pose.rightArm ?? HANG) : right, torso, head },
  }
}

/** もっている パンの 場所。ふだんは 胸の まえ、かまの まえで あなの 手前へ、そのあと おくへ おす */
function loafPlace(t: number, chest: Pt): Pt {
  const put = span(t, PUT_FROM, PUT_TO, easeInOut)
  const push = span(t, PUT_TO + 0.05, PUT_TO + 0.3, easeOut)
  const near = lerpPt(chest, OVEN_REACH, put)
  return lerpPt(near, OVEN_LOAF, push)
}

/* ───── 小さな にぎやかし ───── */

/** やけた パンの 湯気 */
function Steam({ t }: SceneProps) {
  const show = during(t, BAKE_TO - 0.1, DONE - 1.4, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.9} fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = (((t * 0.8 + i / 3) % 1) + 1) % 1
        const x = 79.6 + i * 4.4
        return <path key={i} opacity={Math.sin(p * Math.PI)} d={`M${x} ${58 - p * 6} q1.6 -2 0 -4 q-1.6 -2 0 -4`} />
      })}
    </g>
  )
}

/** こねる とき に ふわっと とぶ こむぎこ */
function Flourpuff({ t }: SceneProps) {
  if (t < KNEAD_FROM || t >= KNEAD_TO) return null
  return (
    <g fill="#ffffff">
      {[0, 1, 2, 3].map((i) => {
        const p = (((t - KNEAD_FROM) / 0.9 + i * 0.25) % 1 + 1) % 1
        return <circle key={i} cx={DOUGH_AT[0] - 5 + i * 3.4 + Math.sin(p * 5 + i) * 1.2} cy={DOUGH_AT[1] - 3 - p * 7} r={0.6 + (1 - p) * 0.7} opacity={Math.sin(p * Math.PI) * 0.7} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const baker = bakerAt(t)
  const rig = personRig(baker)
  const head = rig.world.head
  const baked = bakedAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05

  // 生地: つくえの 上 → こねる あいだ つぶれて のびる → もちあげる
  const doughPop = span(t, DOUGH, DOUGH + 0.3, backOut)
  const onTable = t < KNEAD_TO + 0.05
  const squash = 1 - baker.press * 0.22
  // パンを もつ あいだ
  const chest = holdPose({ ...baker, y: GROUND, facing: 'right' }, 'chest', 11).at
  const loaf = loafPlace(t, chest)
  const handsOnLoaf = t >= KNEAD_TO + 0.12 && t < PUT_TO + 0.35
  const inOven = t >= PUT_TO + 0.35
  const loafNode = <Loaf x={loaf[0]} y={loaf[1] + 3} w={11} baked={baked} />

  return (
    <>
      <Layer opacity={ink.picture}>
        <Shop t={t} />
        <Peel />
        {onTable && (
          <Layer scale={doughPop} origin={[DOUGH_AT[0], TABLE_TOP]}>
            <Loaf x={DOUGH_AT[0]} y={TABLE_TOP} w={15} squash={squash} />
          </Layer>
        )}
        <Flourpuff t={t} />
        {inOven && loafNode}
        <Steam t={t} />
        <Person {...baker} held={handsOnLoaf ? loafNode : undefined} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 6} show={during(t, KNEAD_FROM + 0.6, KNEAD_TO + 0.3, 0.2)} />
        <Sigh x={head[0] + 4} y={head[1] + 3} p={span(t, 1.4, 2.3, easeOut)} show={during(t, 1.4, 2.3, 0.2)} dir={1} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - 12} show={during(t, FACE_AGAIN + 0.1, INK + 0.4, 0.25)} />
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
    { at: 0, label: '朝。パンやが できる', sound: 'pop' },
    { at: ENTER_FROM, label: 'ねむそうな パンやさんが やってくる' },
    { at: DOUGH, label: 'つくえの 上の 生地を こねる', sound: 'pop' },
    { at: CARRY_FROM, label: 'こねた 生地を かまへ はこぶ' },
    { at: PUT_FROM, label: 'かまに いれる', sound: 'pop' },
    { at: BAKE_FROM, label: 'こんがり やけた! いい におい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '働 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
