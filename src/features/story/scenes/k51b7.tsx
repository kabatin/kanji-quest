/*
 * 冷(つめたい): おかあさんの いいつけで こおりを はこぶ。手が ひやっと つめたい。
 *
 * ほね(画と絵の対応)
 *   1・2画目(冫) … 左がわの こおり。こおりの かたまり の ひだりの ふち に、
 *                    ひかる かけら(1画目)と、ななめの つるつるした 面(2画目)
 *   3・4画目(人) … おかあさんの「いいつけ」の ふきだし と、そこから ひろがる 声
 *                    (上から ななめに ひらく 屋根の ような 形)
 *   5〜7画目     … いいつけ を うけた 子どもが、手で だいて はこぶ こおり
 *   (絵と 字は「だいたい 同じ 場所・同じ むき」。さいごに 字の画が そろう)
 *
 * ながれ
 *   こおりの かたまり が ごろん と 出る → おかあさんが「あれを はこんで」と 指さす(ふきだし)
 *   → 子どもが うなずいて、むきを かえ、こおりの ところへ あるいていく
 *   → かがんで こおりを だき上げる → ひやっ! おどろいて、ぶるぶる ふるえる(つめたい)
 *   → ほね が ひかって、絵が うすくなり、字「冷」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、だき上げる は holdPose(chest)。
 * こおり と ふきだし は この場面で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, holdPose, LOOKS, mixLimb, Notice, Person, personRig, posture, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '冷'

/** くぎり の時間(秒) */
const SPEAK = 0.9
const TURN = 2.5
const WALK_FROM = 2.8
const WALK_TO = 4.0
const BEND = 4.0
const LIFT = 4.5
const HIYA = 5.4
const INK = 7.0
const DONE = 9.8
const DURATION = 10.6

const GROUND = 96
const MOM_X = 88
const MOM_HEIGHT = 58
const KID_START = 52
const KID_X = 38
const KID_HEIGHT = 44

/** こおり の かたまり(まんなか と おおきさ) */
const ICE_X = 24
const ICE_W = 13
const ICE_H = 11
const ICE_REST_Y = GROUND - ICE_H / 2

const ICE_LIGHT = '#d8f1fd'
const ICE_BODY = '#a9dcf5'
const ICE_EDGE = '#78bfe6'
const CHILL = '#5aa9dc'

const HANG: Limb = { swing: 3, bend: 8 }
/** おかあさんが 指さす うで(まえへ すこし 下げて) */
const POINT: Limb = { swing: 42, bend: 6 }

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** 子どもが たっている ときの 場所(だき上げた あとの 位置を きめる もと) */
const STAND = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left', pose: posture('stand', 'left') } as const
const HOLD = holdPose(STAND, 'chest', ICE_W)

/** こおり の かたまり。x, y は まんなか。うすい 青い 面 と、ひかる すじ */
function Ice({ x, y, grow = 1 }: { readonly x: number; readonly y: number; readonly grow?: number }) {
  const w = Math.max(2, ICE_W * grow)
  const h = Math.max(2, ICE_H * grow)
  if (grow <= 0) return null
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={2} fill={ICE_BODY} stroke={ICE_EDGE} strokeWidth={0.5} />
      <rect x={x - w / 2 + 0.8} y={y - h / 2 + 0.8} width={w - 1.6} height={h * 0.38} rx={1.3} fill={ICE_LIGHT} />
      <path d={`M${x - w * 0.3} ${y + h * 0.05} L${x - w * 0.12} ${y - h * 0.08} M${x - w * 0.34} ${y + h * 0.26} L${x - w * 0.04} ${y + h * 0.04}`} fill="none" stroke="#ffffff" strokeWidth={0.8} strokeLinecap="round" opacity={0.85} />
    </g>
  )
}

/** こおり から ほわっと 立ちのぼる 白い 冷気 */
function Mist({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.34, 0.67].map((offset) => {
        const p = (((t * 0.7 + offset) % 1) + 1) % 1
        return <ellipse key={offset} cx={x - 3 + offset * 7 + Math.sin(p * 6 + offset * 9) * 1.2} cy={y - p * 10} rx={1.5 + p * 1.5} ry={1 + p} fill="#ffffff" opacity={0.7 * Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** ふきだし: おかあさんの いいつけ。中に こおり の えが 入っている。(x, y)は ふきだしの まんなか、tail は おかあさんの くち */
function Speech({ x, y, tail, show }: { readonly x: number; readonly y: number; readonly tail: Pt; readonly show: number }) {
  if (show <= 0) return null
  const pop = backOut(Math.min(1, show))
  return (
    <Layer scale={Math.max(0, pop)} origin={[x, y]} opacity={Math.min(1, show * 2)}>
      <path d={`M${x + 6} ${y + 5} L${tail[0]} ${tail[1]} L${x + 11} ${y + 3} Z`} fill="#ffffff" stroke="#c4d3e0" strokeWidth={0.6} strokeLinejoin="round" />
      <rect x={x - 11} y={y - 8} width={22} height={16} rx={6} fill="#ffffff" stroke="#c4d3e0" strokeWidth={0.6} />
      <path d={`M${x + 5.4} ${y + 3.6} L${x + 10.4} ${y + 3}`} stroke="#ffffff" strokeWidth={2.4} />
      <rect x={x - 5} y={y - 4} width={10} height={8} rx={1.8} fill={ICE_BODY} stroke={ICE_EDGE} strokeWidth={0.4} />
      <rect x={x - 4.2} y={y - 3.4} width={8.4} height={3} rx={1} fill={ICE_LIGHT} />
    </Layer>
  )
}

/** 子どもの 場所と かっこう。むきを かえて あるき、かがんで だき上げ、ひやっと ふるえる */
function kidAt(t: number): PersonProps & { readonly iceAt: Pt } {
  const walking = walk(t, { from: KID_START, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'left')
  const bend = span(t, BEND, LIFT - 0.1, easeInOut)
  const lift = span(t, LIFT, LIFT + 0.85, easeInOut)
  const shiver = t >= HIYA ? wave(t, 0.13) * 0.45 : 0
  // こおり: じめんの 上 → だき上げて むねの まえ
  const iceAt: Pt = [lerp(ICE_X, HOLD.at[0], lift) + shiver, lerp(ICE_REST_Y, HOLD.at[1], lift)]
  // かがんだ とき 手は こおり の 子どもがわ の 上すみ に
  const grab: Limb = { to: [iceAt[0] + ICE_W / 2 - 1.2, iceAt[1] - 2.5] }
  const holdArm = HOLD.pose.leftArm ?? HANG
  const arm: Limb = lift > 0 ? mixLimb(grab, holdArm, lift) : mixLimb(HANG, grab, bend)
  const shake = t >= HIYA ? wave(t, 0.13) * 2.5 : 0
  const face = t < SPEAK + 0.6 ? 'smile' : t < HIYA ? 'normal' : t < HIYA + 0.55 ? 'surprised' : 'worried'
  return {
    ...walking,
    ...turn,
    x: walking.x + shiver,
    y: GROUND,
    face,
    look: LOOKS.boy,
    gazeY: t >= BEND - 0.3 && t < LIFT + 0.6 ? 1 : 0,
    pose: {
      ...(t < WALK_TO ? walking.pose : {}),
      ...(t >= WALK_TO ? { leftArm: arm, rightArm: arm, torso: 38 * bend * (1 - lift) + shake * 0.4, head: 4 + 8 * bend * (1 - lift) } : {}),
    },
    iceAt,
  }
}

/** おかあさん: はじめ ゆびさして いいつけ、あとは 子どもを みまもる */
function momAt(t: number): PersonProps {
  const point = span(t, SPEAK - 0.2, SPEAK + 0.3, easeOut) * (1 - span(t, TURN + 0.6, TURN + 1.0, easeInOut))
  return {
    x: MOM_X,
    y: GROUND,
    build: 'adult',
    height: MOM_HEIGHT,
    facing: 'left',
    look: LOOKS.woman,
    face: t >= HIYA ? 'worried' : 'smile',
    pose: { rightArm: mixLimb(HANG, POINT, point), leftArm: HANG, torso: 2 * point, head: 0 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const mom = momAt(t)
  const momHead = personRig(mom).world.head
  const kidRig = personRig(kid)
  const kidHead = kidRig.world.head
  const headR = kidRig.body.headR * kidRig.scale
  const carried = t >= LIFT + 0.5
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const cold = during(t, HIYA + 0.1, INK + 0.2, 0.3)
  const flicker = 0.6 + 0.4 * Math.abs(wave(t, 0.26))
  const [ix, iy] = kid.iceAt
  const kidWithIce = <Person {...kid} held={<Ice x={ix} y={iy} grow={span(t, 0.1, 0.6, backOut)} />} />
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0.05, 0.35)}>
          <Person {...mom} />
        </Layer>
        <Speech x={momHead[0] - 20} y={momHead[1] - 12} tail={[momHead[0] - 7, momHead[1] - 1]} show={during(t, SPEAK + 0.1, TURN + 0.4, 0.3)} />
        {kidWithIce}
        <Mist t={t} x={ix} y={iy - ICE_H / 2} show={carried ? 1 : 0} />
        <Notice x={kidHead[0]} y={kidHead[1]} r={headR} show={during(t, HIYA, HIYA + 0.5, 0.1)} dir={1} />
        <g opacity={cold * flicker} stroke={CHILL} strokeWidth={0.9} strokeLinecap="round" fill="none">
          <path d={`M${ix - 11} ${iy - 3} l-3 -1.6 M${ix - 11.5} ${iy + 2} l-3.4 0.4`} />
          <path d={`M${ix + 9} ${iy - 7} l2.4 -2.4 M${ix + 12} ${iy - 3} l3 -0.6`} />
        </g>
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
    { at: 0, label: 'こおりの かたまり が ごろん と 出る', sound: 'pop' },
    { at: SPEAK, label: 'おかあさんが「あれを はこんで」と いいつける' },
    { at: WALK_FROM, label: '子どもが こおりの ところへ いく', sound: 'pop' },
    { at: LIFT, label: 'こおりを だき上げる' },
    { at: HIYA, label: 'ひやっ! 手が つめたい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '冷 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
