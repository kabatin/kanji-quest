/*
 * 着(きる): ひつじの 毛で あんだ セーターを きて、あたたかい。
 *
 * ほね(画と絵の対応・ぜんぶ だいたいの 場所)
 *   1・2画目(ハ) … 丘の 上の ひつじの、まるまった 2本の つの
 *   3〜6画目      … ひつじの ふわふわの 毛 と せなか(よこに ならんだ 毛の かたまり)
 *   7画目(ノ)    … 丘の ゆるい さか
 *   8〜12画目(目) … 子どもが きた セーター(どう の たて と、よこに ならんだ あみ目)
 *
 * ながれ
 *   ゆきの 日。丘の 上に ひつじが いる
 *   → さむい 子どもが ぶるぶる ふるえながら あるいてくる
 *   → ひつじに 気づく。ひつじが ぶるっと ふると、毛が ふわふわ とんで 子どもの 手に あつまる
 *   → 毛が 毛糸玉に なり、セーターに なる
 *   → あたまから すぽっと きる → ぽかぽか(ハートが ふわり)
 *   → ほね が ひかって、絵が うすくなり、字「着」が のこる
 *
 * 人は Person(あるきは walk、ふりむきは turnAround、物を もつ・かかげる は holdPose)。
 * ひつじ・セーター・毛の かたまり・丘 は この場面の中で 描く(ほしい部品: Sheep)。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, holdPose, LOOKS, mixLimb, Notice, Person, personRig, Snowfall, turnAround, walk, type Limb, type Look, type PersonProps } from '../sceneFigures'

const CHAR = '着'

/** くぎり の時間(秒) */
const POP = 0.5
const WALK_FROM = 0.8
const ARRIVE = 2.4
const NOTICE = 2.9
const WOOL_FROM = 3.2
const KNIT = 4.2
const LIFT = 4.8
const DRESS = 5.5
const WARM = 5.9
const INK = 6.5
const DONE = 9.3
const DURATION = 10.3

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

const GROUND = 97
const KID_X = 66
const KID_HEIGHT = 44
/** 丘の 上 の ひつじ。丘の てっぺん が 足もと */
const HILL_TOP = 83
const SHEEP_X = 26
const SHEEP_SIZE = 1.15
/** ひつじの 毛(やわらかい 白) */
const WOOL = '#fbf5e6'
const WOOL_SHADE = '#e6dcc3'
const SWEATER = '#f1dfb4'
const SWEATER_SHADE = '#dcc690'
const STRIPE = '#e8534a'
const HILL_SNOW = '#f2f8fc'
const HILL_SHADE = '#d9e8f3'

const COLD_LOOK: Look = { ...LOOKS.boy, top: '#7fb6e8', sleeves: 'short' }
const WARM_LOOK: Look = { ...LOOKS.boy, top: SWEATER, sleeves: 'long' }

/** ゆきの 丘 */
function Hill() {
  return (
    <>
      <path d="M-2 99 L-2 94 Q8 83.6 26 83 Q44 83.6 56 96 L58 99 Z" fill={HILL_SHADE} />
      <path d="M-2 94 Q8 83.6 26 83 Q40 83.4 49 90 Q30 87.6 12 91 Q4 92.6 -2 96 Z" fill={HILL_SNOW} />
    </>
  )
}

/** もこもこの 毛の かたまり(ひつじの どう・あたまの 毛・とんでいく 毛 に 使う) */
function Puff({ x, y, r }: { readonly x: number; readonly y: number; readonly r: number }) {
  return (
    <>
      <circle cx={x} cy={y + r * 0.16} r={r} fill={WOOL_SHADE} />
      <circle cx={x} cy={y} r={r * 0.92} fill={WOOL} />
    </>
  )
}

/**
 * ひつじ(右むき。足もとの まんなかが x, y)。
 * どう は 毛の かたまり、あたま と 足 は くろっぽい 顔 と 足。つのは あたまの 横から くるんと まく。
 * shake は ぶるっと ふるう ときの よこ ゆれ、bounce は うれしくて はねる 高さ。
 */
function Sheep({ x, y, size, shake, bounce }: { readonly x: number; readonly y: number; readonly size: number; readonly shake: number; readonly bounce: number }) {
  const face = '#4a3b34'
  return (
    <Layer x={x + shake} y={y - bounce} scale={size} origin={[0, 0]}>
      <ellipse cx="0" cy="0.6" rx="15" ry="2.2" fill="#000000" opacity="0.1" />
      {/* 足(むこう → てまえ) */}
      {[-7.5, 5.5].map((lx) => <rect key={lx} x={lx} y="-8" width="2.2" height="8" rx="1" fill="#3a2e29" />)}
      {[-4.5, 8.5].map((lx) => <rect key={lx} x={lx} y="-8" width="2.4" height="8" rx="1" fill={face} />)}
      {/* どう の 毛 */}
      <Puff x={-8} y={-12} r={6.6} />
      <Puff x={0} y={-15} r={7.8} />
      <Puff x={8} y={-12.6} r={6.6} />
      <Puff x={-3} y={-9} r={6.4} />
      <Puff x={5} y={-9.4} r={6.2} />
      {/* あたま(まえ むき)と つの */}
      <path d="M11.2 -19 Q8.4 -26 12.4 -27.4 Q16.6 -28 16 -23.6 Q15.4 -21.4 13.6 -21.8" fill="none" stroke="#d6b06a" strokeWidth="1.9" strokeLinecap="round" />
      <ellipse cx="13.4" cy="-13.6" rx="4.7" ry="5.6" fill={face} />
      <ellipse cx="9.2" cy="-15.6" rx="2.6" ry="1.4" fill={face} transform="rotate(24 9.2 -15.6)" />
      <Puff x={13} y={-18.2} r={3.1} />
      <circle cx="15.2" cy="-14.6" r="0.85" fill="#ffffff" />
      <circle cx="15.5" cy="-14.5" r="0.45" fill="#2b2b2b" />
      <path d="M15.4 -10.8 q1.2 0.9 2.2 0" fill="none" stroke="#f2b9b3" strokeWidth="0.7" strokeLinecap="round" />
    </Layer>
  )
}

/** とんでいく 毛。ひつじの せなか から 子どもの むね へ、ふわっと 弧を えがいて あつまる */
function FlyingWool({ t, from, to }: { readonly t: number; readonly from: Pt; readonly to: Pt }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const start = WOOL_FROM + i * 0.16
        const p = span(t, start, start + 0.85, easeInOut)
        if (p <= 0 || p >= 1) return null
        const [px, py] = lerpPt([from[0] + i * 1.2, from[1] - i * 0.6], to, p)
        const y = py - Math.sin(p * Math.PI) * (6 + i * 2)
        return <circle key={i} cx={px} cy={y} r={Math.max(0.1, 3.4 * (1 - p * 0.3))} fill={WOOL} stroke={WOOL_SHADE} strokeWidth="0.4" opacity={1 - span(p, 0.85, 1) * 0.6} />
      })}
    </>
  )
}

/** 毛糸玉。まく 毛糸の すじが ゆっくり まわる */
function YarnBall({ x, y, size, t }: { readonly x: number; readonly y: number; readonly size: number; readonly t: number }) {
  const spin = wave(t, 1.4) * 10
  return (
    <Layer x={x} y={y} scale={size}>
      <circle cx="0" cy="0.5" r="5.6" fill={WOOL_SHADE} />
      <circle cx="0" cy="0" r="5.2" fill={WOOL} />
      <g fill="none" stroke={STRIPE} strokeWidth="0.9" strokeLinecap="round" transform={`rotate(${spin})`}>
        <path d="M-4.4 -1.8 Q0 -4.4 4.4 -1.6" />
        <path d="M-4.8 0.6 Q0 -2.2 4.8 0.8" />
        <path d="M-3.8 3 Q0 0.6 4 3" />
      </g>
    </Layer>
  )
}

/**
 * セーター(正面。まんなかが x, y)。どうと 長い そで、くび の あな、よこに ならんだ あみ目の しま。
 * 子どもの りょう手が そで の 下を もつ(うで は どう の よこ)。
 */
function Sweater({ x, y, size }: { readonly x: number; readonly y: number; readonly size: number }) {
  return (
    <Layer x={x} y={y} scale={size}>
      {/* そで(ななめ下に たれる) */}
      <path d="M-6.6 -6 L-14.4 2.4 Q-15.4 4 -13.6 4.8 L-11.4 5.4 Q-10.4 5.4 -9.8 4.4 L-4 -1 Z" fill={SWEATER_SHADE} />
      <path d="M6.6 -6 L14.4 2.4 Q15.4 4 13.6 4.8 L11.4 5.4 Q10.4 5.4 9.8 4.4 L4 -1 Z" fill={SWEATER_SHADE} />
      {/* どう */}
      <path d="M-6.8 -8 Q0 -9.6 6.8 -8 L7.6 8.4 Q0 9.8 -7.6 8.4 Z" fill={SWEATER} />
      {/* あみ目の しま */}
      <path d="M-7.2 -2.4 Q0 -1.2 7.2 -2.4 L7.3 0 Q0 1.2 -7.3 0 Z M-7.4 3.4 Q0 4.6 7.4 3.4 L7.5 5.8 Q0 7 -7.5 5.8 Z" fill={STRIPE} />
      <path d="M-7.6 8.4 Q0 9.8 7.6 8.4 L7.5 9.6 Q0 11 -7.6 9.6 Z" fill={SWEATER_SHADE} />
      {/* くび の あな */}
      <path d="M-3.4 -8.7 Q0 -6.2 3.4 -8.7 Q0 -10.2 -3.4 -8.7 Z" fill="#8a6c3e" />
    </Layer>
  )
}

/** 子どもが 手に もつ 物: 毛糸玉 → セーター(ぽん と ひろがる) */
function Holding({ t, at, torso }: { readonly t: number; readonly at: Pt; readonly torso: { readonly neck: Pt; readonly pelvis: Pt; readonly half: number } | null }) {
  const ball = span(t, WOOL_FROM + 0.7, WOOL_FROM + 1.0, backOut) * (1 - span(t, KNIT, KNIT + 0.2))
  const sweater = span(t, KNIT + 0.1, KNIT + 0.5, backOut) * (1 - span(t, DRESS + 0.2, DRESS + 0.45))
  return (
    <>
      {ball > 0.01 && t < KNIT + 0.25 && <YarnBall x={at[0]} y={at[1] + 1} size={Math.max(0.01, ball * 0.9)} t={t} />}
      {sweater > 0.01 && <Sweater x={at[0]} y={at[1]} size={Math.max(0.01, sweater * 0.95)} />}
      {torso && [0.3, 0.62].map((k) => {
        const y = lerp(torso.neck[1], torso.pelvis[1], k)
        return <rect key={k} x={lerp(torso.neck[0], torso.pelvis[0], k) - torso.half} y={y} width={torso.half * 2} height="1.7" rx="0.5" fill={STRIPE} />
      })}
    </>
  )
}

/** 子どもの 場所と かっこう。あるいてきて、ふるえて、ひつじに 気づき、セーターを きる */
function kidAt(t: number): PersonProps & { readonly holdAt: Pt } {
  const walking = walk(t, { from: KID_X + 70, to: KID_X, start: WALK_FROM, end: ARRIVE - 0.05, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const turn = turnAround(t, ARRIVE, 'left', 'front')
  const base = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'front' } as const
  const chest = holdPose(base, 'chest', 17)
  const over = holdPose(base, 'overhead', 14)
  // うで の かたち: さむくて 体を だく → セーターを もつ → あたまの 上へ → おろして また だく
  const cx = base.x
  const hugRight: Limb = { to: [cx + 3.5, 71], depth: 4 }
  const hugLeft: Limb = { to: [cx - 3.5, 70], depth: 4 }
  const hold = Math.min(1, span(t, WOOL_FROM + 0.6, WOOL_FROM + 1.1, easeInOut))
  // 上へ あげる(0 → 1)・おろす(1 → 0)
  const up = span(t, LIFT, LIFT + 0.4, easeInOut) * (1 - span(t, DRESS - 0.2, DRESS + 0.35, easeInOut))
  const coldHug = 1 - hold * (1 - span(t, WARM, WARM + 0.4))
  const handsRight = mixLimb(chest.pose.rightArm ?? hugRight, over.pose.rightArm ?? hugRight, up)
  const handsLeft = mixLimb(chest.pose.leftArm ?? hugLeft, over.pose.leftArm ?? hugLeft, up)
  const right = mixLimb(mixLimb(hugRight, handsRight, hold), hugRight, span(t, WARM, WARM + 0.4))
  const left = mixLimb(mixLimb(hugLeft, handsLeft, hold), hugLeft, span(t, WARM, WARM + 0.4))
  const shiver = t >= ARRIVE && t < WOOL_FROM + 0.6 ? wave(t, 0.1) * 0.5 : t >= WARM + 0.4 ? 0 : 0
  const looking = during(t, NOTICE, WOOL_FROM + 1.2, 0.15)
  const dressed = t >= DRESS + 0.1
  const face = t < ARRIVE ? 'sad' : t < NOTICE ? 'worried' : t < NOTICE + 0.45 ? 'surprised' : t < KNIT ? 'smile' : t < LIFT ? 'joy' : t < DRESS + 0.25 ? 'closed' : 'joy'
  const holdAt = lerpPt(chest.at, over.at, up)
  const standing = {
    x: base.x + shiver,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'front',
    look: dressed ? WARM_LOOK : COLD_LOOK,
    face,
    gaze: -0.9 * looking,
    gazeY: -0.2 * looking,
    pose: { rightArm: right, leftArm: left, torso: coldHug > 0.5 ? 3 : 0, head: -2 * looking },
  } as const
  const walkingNow = t < ARRIVE
  return walkingNow
    ? { ...walking, ...turn, y: GROUND, look: COLD_LOOK, face, holdAt, opacity: span(t, WALK_FROM - 0.1, WALK_FROM + 0.1), pose: { ...walking.pose, torso: 5, head: 6 } }
    : { ...standing, holdAt }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const sheepPop = span(t, 0.2, POP + 0.4, backOut)
  const rattle = during(t, WOOL_FROM - 0.1, WOOL_FROM + 0.9, 0.1)
  const shake = Math.sin(t * 40) * 0.7 * rattle
  const bounce = Math.abs(wave(t, 0.5)) * 1.4 * span(t, WOOL_FROM + 0.9, WARM + 0.3) * during(t, WOOL_FROM + 1.0, WARM + 1.6, 0.2)
  const sheepBack: Pt = [SHEEP_X + 2, HILL_TOP - 20]
  const chestPoint = kid.holdAt
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={1} sun={null} clouds={[[84, 14, 0.8], [30, 20, 0.6]]} />
        <Layer scale={sheepPop} origin={[SHEEP_X, 98]}>
          <Hill />
          <Sheep x={SHEEP_X} y={HILL_TOP} size={SHEEP_SIZE * 1.0} shake={shake} bounce={bounce} />
        </Layer>
        <Person {...kid} held={<Holding t={t} at={kid.holdAt} torso={t >= DRESS + 0.1 ? { neck: rig.world.neck, pelvis: rig.world.pelvis, half: rig.body.shoulderHalf * rig.scale * 0.8 } : null} />} />
        <FlyingWool t={t} from={sheepBack} to={[chestPoint[0], chestPoint[1] - 2]} />
        <Notice x={head[0] + 7} y={head[1] - 9} r={3.4} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
        <Hearts t={t} x={head[0] + 8} y={head[1] - 6} show={during(t, WARM, WARM + 2.0, 0.3)} />
        <Snowfall t={t} amount={0.45} ground={GROUND} top={-2} />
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
    { at: 0, label: 'ゆきの 丘に ひつじが いる', sound: 'pop' },
    { at: WALK_FROM, label: 'さむい 子どもが ふるえながら あるいてくる' },
    { at: NOTICE, label: 'ひつじに 気づく', sound: 'pop' },
    { at: WOOL_FROM, label: 'ひつじの 毛が とんできて、毛糸玉に なる' },
    { at: KNIT, label: '毛で あんだ セーター', sound: 'pop' },
    { at: LIFT, label: 'セーターを すぽっと きる' },
    { at: WARM, label: 'ぽかぽか あたたかい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '着 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
