/*
 * 位(くらい): すうじカードを もって ならぶ。右はしに たつ 子が「いちの くらい」。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … ならんで たっている 左はしの 子(どう と あし が 2画目)
 *   3画目        … 右はしの 子が あたまの うえに かかげた カードの まんなか(あたま)
 *   4画目        … 右はしの 子の かた の たかさ(カードを かかげた うで)
 *   5・6画目     … 右はしの 子の あし
 *   7画目        … 子どもたちが たっている 白い ならびの 線
 *   (人の 大きさは 体格どおり。字の 画は だいたい おなじ 場所・むき に かさなる)
 *
 * ながれ
 *   校庭に 白い 線が ひかれ、すうじカードを もった 子が 2人 ならぶ
 *   → 右はしの あいている ところに 目じるし。おくれた 子が あせって はしって(あるいて)くる
 *   → 右はしに たって ほっとする。まわりの 子が にっこり むかえる
 *   → カードを たかく かかげる「ぼくが いちの くらい!」
 *   → ほね が ひかって、絵が うすくなり、字「位」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、カードを もつのは holdPose。
 * カードは ここで 描く(1回きり の 物)。数は 点で あらわす(文字は 使わない)。
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixLimb, Person, personRig, posture, Sweat, turnAround, walk, type Limb, type PersonProps, type Placement } from '../sceneFigures'

const CHAR = '位'

/** くぎり の時間(秒) */
const LATE = 1.3
const TURN = 3.5
const GLAD = 4.0
const HOLD_UP = 4.9
const INK = 6.7
const DONE = 9.3
const DURATION = 10

const GROUND = 95
const HEIGHT = 44
/** ならぶ 3人 の x。右はしが「いちの くらい」 */
const FIRST_X = 26.5
const SECOND_X = 47
const LAST_X = 67
/** カード の 大きさ(正面)・よこむき の とき の はば */
const CARD_W = 11
const CARD_H = 8
const CARD_SIDE_W = 5
/** かかげた とき は 手を あたまの 外がわ に おく ため、少し ひろい カード */
const CARD_UP_W = 16
const REST_ARM: Limb = { swing: 4, bend: 8 }

type Pt = readonly [number, number]
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** すうじカード。数は 点で あらわす(1 → まんなか に 大きな 点、2・3 → ならべる) */
function Card({ x, y, width, dots, color, tilt = 0 }: { readonly x: number; readonly y: number; readonly width: number; readonly dots: 1 | 2 | 3; readonly color: string; readonly tilt?: number }) {
  const spots: readonly Pt[] = dots === 1 ? [[0, 0]] : dots === 2 ? [[-0.22, 0], [0.22, 0]] : [[-0.28, 0], [0, 0], [0.28, 0]]
  const dotR = dots === 1 ? CARD_H * 0.26 : CARD_H * 0.17
  const k = width / CARD_W
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k} 1)`}>
      <rect x={-CARD_W / 2} y={-CARD_H / 2} width={CARD_W} height={CARD_H} rx="1" fill="#fffdf4" stroke={color} strokeWidth="0.9" />
      {spots.map(([dx, dy]) => (
        <ellipse key={dx} cx={dx * CARD_W} cy={dy} rx={dotR / k} ry={dotR} fill={color} />
      ))}
    </g>
  )
}

/** ならんで まっている 子。むかえる ときに、右(あとから くる 子)を 見る */
function Waiter({ t, x, look, color, dots, pop, glance }: { readonly t: number; readonly x: number; readonly look: PersonProps['look']; readonly color: string; readonly dots: 1 | 2 | 3; readonly pop: number; readonly glance: number }) {
  const place: Placement = { x, y: GROUND, build: 'child', height: HEIGHT, facing: 'front', pose: posture('stand', 'front') }
  const hold = holdPose(place, 'chest', CARD_W)
  const welcome = during(t, GLAD, HOLD_UP + 1.2, 0.2)
  // よろこんで 小さく はずむ(カードは からだ と いっしょに うごく)
  const bob = Math.max(0, wave(t, 0.7)) * welcome * 1.2
  return (
    <Layer scale={pop} origin={[x, GROUND]} opacity={Math.min(1, pop * 2)}>
      <Layer y={-bob}>
        <Person
          {...place}
          look={look}
          pose={{ ...place.pose, ...hold.pose }}
          face={t < GLAD ? 'normal' : 'joy'}
          gaze={glance * 0.8}
          held={<Card x={hold.at[0]} y={hold.at[1]} width={CARD_W} dots={dots} color={color} />}
        />
      </Layer>
    </Layer>
  )
}

/** 右はしの 子の 場所と かっこう。あせって あるいてくる → ふりむく → ならぶ → カードを かかげる */
function lastKid(t: number): PersonProps {
  const walking = walk(t, { from: 128, to: LAST_X, start: LATE, end: TURN - 0.1, build: 'child', height: HEIGHT, step: HEIGHT * 0.36, armSwing: 8 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const front: Placement = { x: LAST_X, y: GROUND, build: 'child', height: HEIGHT, facing: 'front', pose: posture('stand', 'front') }
  const side: Placement = { ...walking, y: GROUND }
  const sideHold = holdPose(side, 'chest', CARD_SIDE_W)
  const chest = holdPose(front, 'chest', CARD_W)
  const up = holdPose(front, 'overhead', CARD_UP_W)
  const raise = span(t, HOLD_UP, HOLD_UP + 0.6, backOut)
  const useSide = t < TURN + 0.15
  const at = useSide ? sideHold.at : lerpPt(chest.at, up.at, raise)
  const pose = useSide
    ? { ...walking.pose, ...sideHold.pose }
    : { leftArm: mixLimb(chest.pose.leftArm ?? REST_ARM, up.pose.leftArm ?? REST_ARM, raise), rightArm: mixLimb(chest.pose.rightArm ?? REST_ARM, up.pose.rightArm ?? REST_ARM, raise) }
  const face = t < TURN ? 'worried' : t < GLAD ? 'normal' : t < HOLD_UP ? 'smile' : 'joy'
  return {
    ...walking,
    ...(t < TURN ? {} : turn),
    y: GROUND,
    look: { ...LOOKS.boy, top: '#e5463b' },
    face,
    pose,
    lift: Math.sin(raise * Math.PI) * 1.6,
    // カードの 位置は held に そのまま わたす
    held: <Card x={at[0]} y={at[1]} width={useSide ? CARD_SIDE_W : CARD_W + (CARD_UP_W - CARD_W) * raise} dots={1} color="#f08a1e" />,
  }
}

/** 右はしの 目じるし(白い 線の 上の 黄色い まる)。子が ついたら やさしく ひかる */
function Spot({ t }: SceneProps) {
  const grow = span(t, 0.7, 1.1, backOut)
  const arrived = span(t, TURN, TURN + 0.3)
  const pulse = 1 + wave(t, 0.8) * 0.08 * (1 - arrived)
  return (
    <g opacity={Math.min(1, grow * 2)}>
      <ellipse cx={LAST_X} cy={GROUND + 1.2} rx={Math.max(0, 10 * grow * pulse)} ry={Math.max(0, 2.4 * grow * pulse)} fill="#ffd24a" opacity={0.85} />
      <ellipse cx={LAST_X} cy={GROUND + 1.2} rx={Math.max(0, 6 * grow)} ry={Math.max(0, 1.4 * grow)} fill="#fff1b8" />
    </g>
  )
}

/** 校庭の 白い ならびの 線 */
function Line({ t }: SceneProps) {
  const p = span(t, 0, 0.6, easeOut)
  return <rect x={14} y={GROUND + 0.4} width={Math.max(0, 84 * p)} height="2.2" rx="1.1" fill="#ffffff" opacity="0.9" />
}

/** とおくを とぶ 小鳥(にぎやかし) */
function Flyer({ t }: SceneProps) {
  const p = span(t, 1.8, 5.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={124 - p * 140} y={16 + Math.sin(p * 6) * 3} t={t} flying size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = lastKid(t)
  const head = personRig({ ...kid }).world.head
  const glance = span(t, LATE, LATE + 1.0) * (1 - span(t, TURN + 0.4, TURN + 0.8))
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 24]} clouds={[[28, 20, 0.7]]} />
        <Line t={t} />
        <Spot t={t} />
        <Flyer t={t} />
        <Waiter t={t} x={FIRST_X} look={LOOKS.girl} color="#e5463b" dots={3} pop={span(t, 0.2, 0.6, backOut)} glance={glance} />
        <Waiter t={t} x={SECOND_X} look={{ ...LOOKS.boy, top: '#4f9be0' }} color="#4f9be0" dots={2} pop={span(t, 0.5, 0.9, backOut)} glance={glance} />
        <Layer opacity={span(t, LATE - 0.1, LATE + 0.15)}>
          <Person {...kid} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, LATE + 0.3, TURN, 0.2)} />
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
    { at: 0, label: '校庭に 白い 線。すうじカードを もった 子が ならぶ', sound: 'pop' },
    { at: LATE, label: 'おくれた 子が あせって やってくる' },
    { at: TURN, label: '右はしに ならぶ', sound: 'pop' },
    { at: HOLD_UP, label: 'カードを たかく かかげる。「いちの くらい!」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '位 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
