/*
 * 治(なおる): ころんで すりむいた ひざ を 水で あらい、台に すわって やすむと、すぐ なおる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … 左がわ。水で ひざ を あらう(水が ながれ おちる ところ)
 *   4・5画目(ム)    … 台に こしかけた 子どもの 上半身
 *   6・7・8画目(口) … 台(木の はこ)。左の 足・うえ と 右の 足・した の 板
 *
 * ながれ
 *   台が ぽんと あらわれる → ひざを すりむいた 子が、なきながら あるいてくる
 *   → バケツの そばに しゃがんで、手で 水を すくって ひざに かける(しみて「いたっ」)
 *   → 立って、台に よじのぼって こしかける → ふう。ひざの きずが すうっと きえて、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「治」が のこる
 *
 * 人は Person。あるきは walk、しゃがむ・すわる は posture(しゃがみ → 立ち → すわり は mixPose で つなぐ)。
 * 台は Bone で 6・7・8画目を そのまま 板に する。バケツは Bucket。水の しずく・きず は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Bucket, HANG_ARM, Hearts, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, seatHeight, Sigh, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '治'

/** くぎり の時間(秒) */
const WALK_IN = 0.6
const SQUAT = 1.8
const SCOOP = 2.3
const POUR = 3.2
const STAND = 4.4
const WALK_TO_DAI = 4.8
const HOP = 5.8
const HOP_END = 6.3
const HEAL = 6.7
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const CHILD = 44
/** 台(はこ)の 上の 面 の 高さ と、すわった ときの こし の x */
const DAI_TOP = 65
const SEAT_X = 62
const SEAT_Y = DAI_TOP + seatHeight('child', CHILD)
/** バケツ の ばしょ(しゃがんだ 子の まえ) */
const BUCKET_X = 41
const BUCKET_Y = 92
/** 水を すくう 手の ばしょ(バケツの 水面) */
const WATER_SURFACE: readonly [number, number] = [BUCKET_X - 1, 88.4]

const WOOD = '#c58a54'
const WOOD_DARK = '#a5764b'
const WOOD_LIGHT = '#dcab74'
const SCRAPE = '#e5594f'
const SCRAPE_SKIN = '#f1a094'

type Pt = readonly [number, number]

/** 台: 6・7・8画目 の ほね を そのまま 板にする。ぽん と あらわれる */
function Dai({ t }: SceneProps) {
  const grow = Math.max(0, span(t, 0, 0.6, backOut))
  return (
    <Layer scaleX={0.7 + 0.3 * grow} scaleY={grow} origin={[67, 96]} opacity={Math.min(1, grow * 3)}>
      <ellipse cx="68" cy="97.2" rx="21" ry="2.6" fill="#000000" opacity="0.1" />
      <rect x="49" y={DAI_TOP} width="36" height="27" rx="2" fill={WOOD} />
      <rect x="49" y={DAI_TOP} width="36" height="4" rx="2" fill={WOOD_LIGHT} />
      {[6, 7, 8].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={3.6} />
      ))}
      <path d="M58 76 q3 1 6 0 M69 82 q3 -1 6 0" fill="none" stroke={WOOD_DARK} strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
    </Layer>
  )
}

/** 子どもの 場所・向き・かっこう(うで 以外)。きまった時間ごとに つなぐ */
function bodyAt(t: number): Placement & { readonly face: Expression } {
  const arrive = walk(t, { from: -14, to: 22, start: WALK_IN, end: SQUAT - 0.1, build: 'child', height: CHILD, armSwing: 10 })
  const toDai = walk(t, { from: 22, to: 46, start: WALK_TO_DAI, end: HOP, build: 'child', height: CHILD, armSwing: 14 })
  const squatPose = posture('squat', 'right')
  const sitPose = posture('sitChair', 'right')
  const crouch = span(t, SQUAT, SQUAT + 0.4, easeInOut) * (1 - span(t, STAND, STAND + 0.4, easeInOut))
  const hop = span(t, HOP, HOP_END, easeInOut)
  const sit = span(t, HOP + 0.05, HOP + 0.4, easeInOut)
  const pose: PersonPose = t < SQUAT ? arrive.pose : t < WALK_TO_DAI ? mixPose({}, squatPose, crouch) : t < HOP ? toDai.pose : mixPose({}, sitPose, sit)
  const x = t < WALK_TO_DAI ? arrive.x : t < HOP ? toDai.x : 46 + (SEAT_X - 46) * hop
  const y = t < HOP ? GROUND : GROUND + (SEAT_Y - GROUND) * easeOut(span(t, HOP, HOP_END))
  const lift = Math.sin(hop * Math.PI) * 7
  const face: Expression = t < POUR ? 'cry' : t < STAND ? 'strain' : t < HOP_END ? 'normal' : t < HEAL + 0.6 ? 'smile' : 'joy'
  return { x, y, build: 'child', height: CHILD, facing: 'right', pose, lift, face }
}

/** しゃがんだ 子の 手: バケツの 水を すくい、ひざ の 上で かける。おわったら もとの うでに もどる */
function withWashingArm(placement: Placement, t: number): Placement {
  const knee = personRig(placement).world.legs.left.mid
  const hold = placement.pose?.leftArm ?? HANG_ARM
  const above: Pt = [knee[0] - 1, knee[1] - 9 + wave(t, 0.5) * 0.6]
  const scooped = mixLimb(hold, { to: WATER_SURFACE }, span(t, SCOOP, SCOOP + 0.45, easeInOut))
  const toKnee = mixLimb(scooped, { to: above }, span(t, SCOOP + 0.5, POUR, easeInOut))
  const back = mixLimb(toKnee, hold, span(t, STAND - 0.1, STAND + 0.3, easeInOut))
  return { ...placement, pose: { ...placement.pose, leftArm: back } }
}

/** 手から ひざ へ おちる 水の しずく */
function Drops({ t, from, to }: { readonly t: number; readonly from: Pt; readonly to: Pt }) {
  const show = during(t, POUR, STAND - 0.1, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 1, 2, 3].map((i) => {
        const p = (t * 2.4 + i * 0.25) % 1
        const x = from[0] + (to[0] - from[0]) * p + (i - 1.5) * 0.7
        const y = from[1] + (to[1] - from[1]) * p * p
        return <path key={i} d="M0 -1.5 Q1.1 0.3 0 1 Q-1.1 0.3 0 -1.5 Z" fill={PALETTE.water} opacity={Math.sin(p * Math.PI) ** 0.5} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(1.7)`} />
      })}
    </g>
  )
}

/** バケツの 水に さざなみ(すくった とき) */
function Ripple({ t }: SceneProps) {
  const p = span(t, SCOOP + 0.35, SCOOP + 0.9)
  if (p <= 0 || p >= 1) return null
  return <ellipse cx={BUCKET_X} cy={BUCKET_Y - 4} rx={1 + p * 3} ry={0.4 + p * 0.6} fill="none" stroke="#ffffff" strokeWidth="0.5" opacity={1 - p} />
}

/** ひざ の すりきず。あらうと しみて、台で やすむと すうっと きえる */
function Scrape({ t, knee }: { readonly t: number; readonly knee: Pt }) {
  const heal = 1 - span(t, HEAL, HEAL + 1.0, easeInOut)
  if (heal <= 0) return null
  const clean = 1 - 0.35 * span(t, STAND - 0.6, STAND)
  return (
    <g opacity={heal} transform={`translate(${knee[0].toFixed(2)} ${knee[1].toFixed(2)}) scale(${(0.6 + 0.4 * heal).toFixed(2)})`}>
      <ellipse cx="0" cy="0" rx="2.6" ry="2.2" fill={SCRAPE_SKIN} />
      <ellipse cx="0" cy="0" rx="1.6" ry="1.3" fill={SCRAPE} opacity={clean} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const base = bodyAt(t)
  const { face, ...plain } = base
  const placed = withWashingArm(plain, t)
  const rig = personRig(placed)
  const knee = rig.world.legs.left.mid
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flyIn = span(t, HOP, HEAL + 2.0)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Dai t={t} />
        <Layer opacity={Math.min(1, span(t, 0.3, 0.7))}>
          <Bucket x={BUCKET_X} y={BUCKET_Y} width={10} water />
        </Layer>
        <Ripple t={t} />
        <Person {...placed} look={LOOKS.boy} face={face} />
        <Scrape t={t} knee={knee} />
        <Drops t={t} from={[hand[0], hand[1] + 1]} to={[knee[0], knee[1] - 1]} />
        <Sigh x={head[0] - 6} y={head[1] + 4} p={span(t, HOP_END, HOP_END + 0.7, easeOut)} show={during(t, HOP_END, HOP_END + 0.7, 0.2)} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - 9} show={during(t, HEAL + 0.4, INK - 0.1, 0.25)} />
        {flyIn > 0 && <Bird x={118 - flyIn * 80} y={20 + Math.sin(flyIn * 9) * 3} t={t} flying facing="left" />}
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
    { at: 0, label: '台が あらわれる', sound: 'pop' },
    { at: WALK_IN, label: 'ひざを すりむいた 子が なきながら あるいてくる' },
    { at: SCOOP, label: '水を すくって' },
    { at: POUR, label: 'ひざを 水で あらう', sound: 'pop' },
    { at: HOP, label: '台に のぼって こしかける' },
    { at: HEAL, label: 'すぐ なおる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '治 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
