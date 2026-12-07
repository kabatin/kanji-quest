/*
 * 輪(わ): おじさんが 荷車の 車輪の ぼうを きちんと ならべて、くるくる まわして ひく。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(車の ぶぶん) … 荷車の 左がわ。いちばん 長い 7画目(たて)が、荷車を ひく おじさんの 体
 *   8・9画目(人)         … 荷車に つんだ わらの やま(まんなかが とがって、左右へ ひろがる)
 *   10画目(一)           … わらの やまと 荷台の さかい
 *   11〜15画目            … 車輪(わく と ぼう)。ぼうが ならぶ ところ
 *
 * ながれ
 *   荷車が あらわれる(わらを つんだ まま、車輪の ぼうが ばらばらで 動けない)
 *   → おじさんが こまって「?」 → 手を のばして ぼうを 1ぼん ずつ きちんと ならべる
 *   → くるっと むきを かえて 荷車を ひき、車輪が くるくる まわって すすむ
 *   → にっこり → ほね が ひかって、絵が うすくなり、字「輪」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, Question, shade, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '輪'

/** くぎり の時間(秒) */
const FIX = 1.7
const TURN = 3.8
const WALK = 4.1
const ARRIVE = 6.5
const INK = 6.9
const DONE = 9.7
const DURATION = 10.3

const GROUND = 92
/** おじさんの 背(おとな) */
const HEIGHT = 58
/** おじさんの こし の x。はじめ と おわり */
const UNCLE_FROM = 50
const UNCLE_TO = 32
/** 荷車の 車輪の まんなか は、おじさんの こし から この きょり うしろ */
const CART_GAP = 40
const WHEEL_Y = 74.5
const WHEEL_R = 17.5
const SPOKES = 5

/** ぼうが ばらばら の ときの ずれ(度)。ならぶと 0 になる */
const MESS = [-34, 26, -16, 38, -28] as const

const HAY = '#e8c25a'
const HAY_DARK = '#c99a38'

/** おじさんの こし の x */
function uncleX(t: number): number {
  return walk(t, { from: UNCLE_FROM, to: UNCLE_TO, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT }).x
}

/** 車輪が まわった 角度(度)。左へ すすむと 反時計まわり */
function wheelTurn(t: number): number {
  return (-(UNCLE_FROM - uncleX(t)) / WHEEL_R) * (180 / Math.PI)
}

/** 車輪。ぼうは 1ぼん ずつ ずれが なおって、きちんと ならぶ */
function Wheel({ t, cx }: { readonly t: number; readonly cx: number }) {
  const rattle = during(t, 0.9, FIX, 0.15) * wave(t, 0.22) * 1.6
  return (
    <Layer rotate={wheelTurn(t) + rattle} origin={[cx, WHEEL_Y]}>
      <circle cx={cx} cy={WHEEL_Y} r={WHEEL_R} fill="none" stroke={PALETTE.barkDark} strokeWidth="4.4" />
      <circle cx={cx} cy={WHEEL_Y} r={WHEEL_R} fill="none" stroke={PALETTE.bark} strokeWidth="2.6" />
      {Array.from({ length: SPOKES }, (_, i) => {
        const fixed = span(t, FIX + i * 0.22, FIX + i * 0.22 + 0.5, backOut)
        const angle = (360 / SPOKES) * i + MESS[i] * (1 - fixed)
        return (
          <g key={i} transform={`rotate(${angle.toFixed(2)} ${cx} ${WHEEL_Y})`}>
            <line x1={cx} y1={WHEEL_Y} x2={cx} y2={WHEEL_Y - WHEEL_R + 1} stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )
      })}
      <circle cx={cx} cy={WHEEL_Y} r="3.6" fill={PALETTE.barkDark} />
      <circle cx={cx} cy={WHEEL_Y} r="1.4" fill="#d8b98a" />
    </Layer>
  )
}

/** 荷車。わらの やま と 荷台。車輪は まえに 出る */
function Cart({ t, cx }: { readonly t: number; readonly cx: number }) {
  const pop = span(t, 0, 0.8, backOut)
  const sway = wave(t, 0.5) * 0.5 * span(t, WALK, WALK + 0.4)
  return (
    <>
      <ellipse cx={cx} cy={GROUND + 0.8} rx={WHEEL_R + 8} ry="2.6" fill="#000000" opacity={0.1 * pop} />
      <Layer scale={pop} origin={[cx, GROUND]}>
        <Layer rotate={sway} origin={[cx, 56]}>
          {/* わらの やま。てっぺんが とがり、左右へ ひろがる */}
          <path d={`M${cx - 24} 53 Q${cx - 14} 34 ${cx - 4} 16 Q${cx + 10} 32 ${cx + 26} 53 Z`} fill={HAY} />
          <path d={`M${cx - 4} 16 Q${cx + 10} 32 ${cx + 26} 53 L${cx + 8} 53 Q${cx + 4} 34 ${cx - 4} 16 Z`} fill={HAY_DARK} opacity="0.45" />
          <path d={`M${cx - 14} 44 l8 -5 M${cx - 6} 34 l5 -2 M${cx + 6} 42 l7 4 M${cx + 14} 48 l5 1`} fill="none" stroke={HAY_DARK} strokeWidth="1" strokeLinecap="round" />
          {/* わらを しばる ひも */}
          <path d={`M${cx - 16} 47 Q${cx + 2} 41 ${cx + 21} 48`} fill="none" stroke="#9a6a3a" strokeWidth="1.2" strokeLinecap="round" />
          {/* 荷台 */}
          <rect x={cx - 26} y="51" width="52" height="6.4" rx="1.6" fill={PALETTE.bark} />
          <rect x={cx - 26} y="51" width="52" height="2.2" rx="1.1" fill={shade(PALETTE.bark, 1.18)} />
        </Layer>
      </Layer>
    </>
  )
}

/** ひき棒。はじめは 地面に おいてあり、ひくときは おじさんの 手へ あがる */
function Shaft({ cx, hand, grab }: { readonly cx: number; readonly hand: readonly [number, number]; readonly grab: number }) {
  const from: readonly [number, number] = [cx - 25, 56]
  const rest: readonly [number, number] = [cx - 40, GROUND - 1]
  const to: readonly [number, number] = [rest[0] + (hand[0] - rest[0]) * grab, rest[1] + (hand[1] - rest[1]) * grab]
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={PALETTE.barkDark} strokeWidth="2.2" strokeLinecap="round" />
}

/** 主役の おじさん。こまる → ぼうを ならべる → ひく → にっこり */
function uncleAt(t: number) {
  const walking = walk(t, { from: UNCLE_FROM, to: UNCLE_TO, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 8 })
  const x = walking.x
  const hand: readonly [number, number] = [x - 7, GROUND - 24]
  const turned = t >= TURN
  const reach = span(t, 1.1, 1.6, easeInOut) * (1 - span(t, FIX + 1.2, FIX + 1.7, easeInOut))
  // 手を のばして ぼうを さわる(車輪の わくの 左はし)
  const wheelEdge: readonly [number, number] = [x + CART_GAP - WHEEL_R + 1, WHEEL_Y - 2]
  const idle = { swing: 4, bend: 8 }
  const grabbing = mixLimb(idle, { to: hand }, span(t, TURN, TURN + 0.4))
  const pose: PersonPose = turned
    ? { ...walking.pose, rightArm: grabbing, leftArm: grabbing, torso: 4 * span(t, WALK, WALK + 0.4) }
    : { leftArm: mixLimb(idle, { to: wheelEdge }, reach), rightArm: idle, head: 6 * (1 - reach) - 2 }
  const face = t < FIX ? 'worried' : t < TURN ? 'smile' : t < WALK + 0.2 ? 'smile' : 'joy'
  return { person: { ...walking, ...(turned ? turnAround(t, TURN, 'right', 'left') : { facing: 'right' as const }), y: GROUND, pose, face } as const, hand, x }
}

/** ばらばらの ぼうを 見て、「?」 */
function Doubt({ t, head }: { readonly t: number; readonly head: readonly [number, number] }) {
  return <Question x={head[0] + 7} y={head[1] - 9} show={during(t, 0.6, FIX + 0.1, 0.2)} t={t} />
}

/** ならべおわって うれしい ときの きらっと */
function Twinkle({ t, cx }: { readonly t: number; readonly cx: number }) {
  const show = during(t, FIX + 1.35, TURN, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#ffe27a">
      {[[-12, -16, 1.5], [14, -12, 1.2], [0, -22, 1]].map(([dx, dy, r], i) => (
        <path key={i} d={`M${cx + dx} ${WHEEL_Y + dy - r * 2} L${cx + dx + r * 0.6} ${WHEEL_Y + dy - r * 0.6} L${cx + dx + r * 2} ${WHEEL_Y + dy} L${cx + dx + r * 0.6} ${WHEEL_Y + dy + r * 0.6} L${cx + dx} ${WHEEL_Y + dy + r * 2} L${cx + dx - r * 0.6} ${WHEEL_Y + dy + r * 0.6} L${cx + dx - r * 2} ${WHEEL_Y + dy} L${cx + dx - r * 0.6} ${WHEEL_Y + dy - r * 0.6} Z`} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const { person, hand, x } = uncleAt(t)
  const cx = x + CART_GAP
  const head = personRig(person).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const moving = person.moving ? 1 : 0
  const puff = (((t - WALK) * 1.6) % 1 + 1) % 1
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0, 0.3)}>
          <Cart t={t} cx={cx} />
          <Shaft cx={cx} hand={hand} grab={span(t, TURN, TURN + 0.4)} />
          <Wheel t={t} cx={cx} />
          <Twinkle t={t} cx={cx} />
          <Dust x={cx + WHEEL_R + 4} y={GROUND} p={moving ? puff : 0} reach={6} />
          <Person {...person} look={{ ...LOOKS.man, top: '#d8a04a' }} />
          <Doubt t={t} head={head} />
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
    { at: 0, label: 'わらを つんだ 荷車が あらわれる', sound: 'pop' },
    { at: 0.6, label: 'ぼうが ばらばら。おじさんは こまった' },
    { at: FIX, label: 'ぼうを きちんと ならべる', sound: 'pop' },
    { at: WALK, label: '荷車を ひく。車輪が くるくる まわる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '輪 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
