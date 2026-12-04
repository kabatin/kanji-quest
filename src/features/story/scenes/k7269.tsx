/*
 * 物(もの): まきばに、いろいろな もようの うしが あつまる。いろんな ものの「もの」。
 *
 * ほね(画と絵の対応)
 *   牛(1〜4画目) … 子が かごを もって たっている 左がわ(3画目 = 子の からだ の たて)
 *   勿(5〜8画目) … 右がわの まきばに あつまった うしたち(絵 と 字 は だいたい 同じ あたり)
 *
 * ながれ
 *   子が えさの バケツを もって、まきばに あるいてくる → 「おいで」と バケツを かかげる
 *   → しろ・ぶち・くろ、いろんな もようの うしが 1とう ずつ あるいてくる
 *   → みんな バケツの まわりに あつまって、子は うれしくて ぴょんぴょん
 *   → ほね が ひかって、絵が うすくなり、字「物」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Bucket, Hearts, holdPose, LOOKS, mixLimb, Person, personRig, Tuft, walk, type Expression } from '../sceneFigures'

const CHAR = '物'

/** くぎり の時間(秒) */
const WALK = 0.6
const ARRIVE = 2.3
/** 「おいで」と バケツを かかげる */
const CALL = 2.6
const GATHER = 3.0
const HAPPY = 5.0
const INK = 6.8
const DONE = 9.8
const DURATION = 10.4

const GROUND = 96
/** 子の 足もと(こし)の x。からだ が 3画目の あたりに のる */
const GIRL_X = 36
const GIRL_HEIGHT = 44
const OFF_RIGHT = 134

type Coat = 'black' | 'white' | 'spot'

const COATS: Readonly<Record<Coat, { readonly body: string; readonly shade: string }>> = {
  black: { body: '#3c3b46', shade: '#2a2933' },
  white: { body: '#fbfaf5', shade: '#e3e0d6' },
  spot: { body: '#fbfaf5', shade: '#e3e0d6' },
}

const MUZZLE = '#f6bfae'
const HORN = '#f2e2b8'
const SPOT = '#3c3b46'

interface CowPlan {
  readonly coat: Coat
  /** あるきはじめ・ついた 時刻 */
  readonly start: number
  readonly arrive: number
  /** ついた ところ(足もと) */
  readonly x: number
  readonly y: number
  /** 大きさ(とおい うし ほど ちいさい) */
  readonly size: number
}

/** てまえの うし から じゅんに 来る。おくの うし は 先に ついても 絵の うしろに かくれない */
const COWS: readonly CowPlan[] = [
  { coat: 'white', start: GATHER + 0.3, arrive: GATHER + 1.9, x: 93, y: 63, size: 0.56 },
  { coat: 'black', start: GATHER + 0.6, arrive: GATHER + 2.2, x: 64, y: 73, size: 0.6 },
  { coat: 'spot', start: GATHER, arrive: GATHER + 1.5, x: 80, y: 95, size: 0.92 },
]

/**
 * うし(左むき)。足もと の まんなか が 0,0。ぜんたい の 大きさ は 横 44・高さ 26(size 1)。
 * stride が 動くと 4本の あしが ななめに 組んで ふれる。head は 下げる 角度(度)
 */
function Cow({ coat, x, y, size, stride, moving, head, tail }: { readonly coat: Coat; readonly x: number; readonly y: number; readonly size: number; readonly stride: number; readonly moving: boolean; readonly head: number; readonly tail: number }) {
  const c = COATS[coat]
  const edge = coat === 'black' ? 'none' : '#d3cdb9'
  const swing = moving ? Math.sin(stride * Math.PI * 2) * 22 : 0
  const bob = moving ? -Math.abs(Math.sin(stride * Math.PI * 2)) * 0.7 : 0
  const leg = (lx: number, angle: number, color: string) => (
    <g transform={`rotate(${angle} ${lx} -10)`}>
      <rect x={lx - 1.7} y={-10} width={3.4} height={10} rx={1.4} fill={color} />
      <rect x={lx - 1.7} y={-2.2} width={3.4} height={2.2} rx={1} fill="#5b4636" />
    </g>
  )
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx={0} cy={0.6} rx={18} ry={2.2} fill="#000000" opacity={0.1} />
      {/* むこうがわの あし */}
      {leg(-7, -swing, c.shade)}
      {leg(7, swing, c.shade)}
      <g transform={`translate(0 ${bob})`}>
        {/* しっぽ */}
        <g transform={`translate(15.5 -22) rotate(${tail})`}>
          <path d="M0 0 Q4 4 2.4 11" fill="none" stroke={c.shade} strokeWidth={1.4} strokeLinecap="round" />
          <ellipse cx={2.4} cy={12} rx={1.5} ry={2.4} fill={coat === 'black' ? '#1f1e26' : '#3c3b46'} />
        </g>
        {/* どう */}
        <rect x={-16} y={-25} width={32} height={15.5} rx={7} fill={c.body} stroke={edge} strokeWidth={0.6} />
        <ellipse cx={7.5} cy={-9.6} rx={3} ry={1.5} fill="#f2a9a0" />
        {coat === 'spot' && (
          <>
            <ellipse cx={-5} cy={-19.5} rx={5.2} ry={4} fill={SPOT} />
            <ellipse cx={8} cy={-15.5} rx={4.6} ry={3.2} fill={SPOT} />
            <ellipse cx={1} cy={-23} rx={3.2} ry={1.5} fill={SPOT} />
          </>
        )}
        {/* あたま(くびの つけね が じく) */}
        <g transform={`translate(-15 -19) rotate(${-head})`}>
          <ellipse cx={-5} cy={1} rx={7} ry={5.6} fill={c.body} stroke={edge} strokeWidth={0.6} />
          {coat === 'spot' && <ellipse cx={-2.4} cy={-1.4} rx={3} ry={2.6} fill={SPOT} />}
          <ellipse cx={-11} cy={3.6} rx={3.8} ry={3} fill={MUZZLE} />
          <circle cx={-12.3} cy={3.2} r={0.5} fill="#8a4f48" />
          <circle cx={-9.8} cy={3.2} r={0.5} fill="#8a4f48" />
          <path d="M-3.6 -4.2 q-1.2 -3.4 0.8 -4.4" fill="none" stroke={HORN} strokeWidth={1.5} strokeLinecap="round" />
          <ellipse cx={0.6} cy={-3} rx={3} ry={1.6} transform="rotate(28 0.6 -3)" fill={c.shade} />
          <circle cx={-6.4} cy={-0.4} r={1.3} fill="#ffffff" />
          <circle cx={-6.7} cy={-0.3} r={0.8} fill="#2b2b2b" />
        </g>
      </g>
      {/* てまえがわの あし */}
      {leg(-11, swing, c.body)}
      {leg(11, -swing, c.body)}
    </g>
  )
}

/** 1とう の うし。まきばの そとから あるいてきて、バケツの ほうへ あたまを さげる */
function CowWalker({ plan, t }: { readonly plan: CowPlan; readonly t: number }) {
  if (t < plan.start) return null
  const p = span(t, plan.start, plan.arrive, easeInOut)
  const x = mix(t, plan.start, plan.arrive, OFF_RIGHT, plan.x, easeInOut)
  const moving = p > 0 && p < 1
  // あしの ふり は 進んだ きょり に あわせる(すべらない)
  const stride = p * 3.2
  const there = span(t, plan.arrive, plan.arrive + 0.5, easeOut)
  const head = there * (10 + wave(t - plan.arrive, 0.9) * 5) - 4 * (1 - there)
  const tail = wave(t + plan.x, 1.1) * 14
  return <Cow coat={plan.coat} x={x} y={plan.y} size={plan.size} stride={stride} moving={moving} head={head} tail={tail} />
}

/** 子。バケツを もって あるいてきて、「おいで」とかかげ、うしが あつまると ぴょんぴょん */
function Girl({ t }: SceneProps) {
  const w = walk(t, { from: -16, to: GIRL_X, start: WALK, end: ARRIVE, build: 'child', height: GIRL_HEIGHT })
  const place = { ...w, y: GROUND }
  const low = holdPose(place, 'waist', 9)
  const high = holdPose(place, 'chest', 9)
  const up = span(t, CALL, CALL + 0.4, easeOut) * (1 - span(t, HAPPY - 0.3, HAPPY + 0.2))
  // バケツを ふって「おいで」
  const shake = wave(t, 0.5) * 1.2 * during(t, CALL + 0.4, GATHER + 1.6, 0.2)
  const at: readonly [number, number] = [mix(up, 0, 1, low.at[0], high.at[0]), mix(up, 0, 1, low.at[1], high.at[1]) + shake]
  const pose = {
    ...w.pose,
    rightArm: mixLimb(low.pose.rightArm ?? { swing: 0, bend: 0 }, high.pose.rightArm ?? { swing: 0, bend: 0 }, up),
    leftArm: mixLimb(low.pose.leftArm ?? { swing: 0, bend: 0 }, high.pose.leftArm ?? { swing: 0, bend: 0 }, up),
  }
  const face: Expression = t < CALL ? 'normal' : t < GATHER + 1.4 ? 'smile' : 'joy'
  const hop = Math.abs(wave(t - HAPPY, 0.55)) * 2.4 * during(t, HAPPY, INK - 0.3, 0.2)
  return <Person {...w} y={GROUND} look={LOOKS.girl} face={face} lift={hop} pose={pose} held={<Bucket x={at[0]} y={at[1]} width={9} />} />
}

/** 「おいで」の こえ。子の くちの まえから ひろがる 3本の すじ */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, CALL + 0.1, GATHER + 1.0, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth={1.1} strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - CALL + offset) % 1) / 1
        return <path key={offset} d={`M${x + 3 + p * 7} ${y - 2.6 - p * 1.4} Q${x + 5 + p * 7} ${y} ${x + 3 + p * 7} ${y + 2.6 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** 空を よこぎる 小鳥(にぎやかし) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 0.8, 4.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 6) * 2} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const rig = personRig({ x: GIRL_X, y: GROUND, build: 'child', height: GIRL_HEIGHT, facing: 'right' })
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // うしろの うし から じゅんに 描く(てまえの うし が うえに かさなる)
  const cows = [...COWS].sort((a, b) => a.y - b.y)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0, 0.4)}>
          <Tuft x={50} y={90} />
          <Tuft x={104} y={84} />
          <Tuft x={14} y={95} />
        </Layer>
        <PassingBird t={t} />
        {cows.map((plan) => (
          <CowWalker key={plan.coat} plan={plan} t={t} />
        ))}
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Girl t={t} />
        </Layer>
        <Voice t={t} x={GIRL_X + 4} y={head[1] + 2} />
        <Hearts t={t} x={head[0] - 2} y={head[1] - 6} show={during(t, HAPPY, INK - 0.2, 0.3)} />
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
    { at: 0, label: 'まきばに 子が バケツを もってくる', sound: 'pop' },
    { at: CALL, label: '「おいで」と バケツを かかげる' },
    { at: GATHER, label: 'いろいろな もようの うしが あつまる', sound: 'pop' },
    { at: HAPPY, label: 'いろんな うしに 子は うれしい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '物 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
