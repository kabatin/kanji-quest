/*
 * 球(たま): 子どもが まるい ボールを ころころ ころがして、おいかけて つかまえる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(王) … 左がわ。はじめに 子どもが 立つ あたり(2画目 = 子どもの どう と あし)
 *   6画目(丨)     … ボールを つかまえて 立つ 子ども(どう・あし・上に のばした うで)
 *   5画目(一)     … あたまの 上に かかげた ボール の あたり
 *   7〜11画目      … ボールの まわり、ころがった あと の 地面 など(だいたい の 場所・向き)
 *   (絵は 字の形に 合わせて ゆがめない。さいごの 子どもの 場所 と ボール の 高さ が だいたい 重なる)
 *
 * ながれ
 *   ボールが ぽん と あらわれる → 子どもが 見つけて うれしくなり、手で ぐっと おす
 *   → ころころ ころがる ボールを、子どもが 走って おいかける(ボール は だんだん ゆっくり)
 *   → ボールが とまる → 子どもが かがんで だきあげ、あたまの 上に かかげて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「球」が のこる
 *
 * 人は Person。はしるのは run。ボール は ここで 描く(ころがる ぶん だけ 回して、ほんとうに 転がって 見える)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Flower, LOOKS, mixLimb, Person, run, type Limb } from '../sceneFigures'

const CHAR = '球'

/** くぎり の時間(秒) */
const NOTICE = 1.2
const PUSH = 1.9
const CHASE_FROM = 2.1
const CHASE_TO = 4.5
const PICK = 4.6
const LIFT = 5.2
const INK = 6.6
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_HEIGHT = 44
/** 子どもの はじめと おわり の x(おわり は 6画目 の 上) */
const KID_X0 = 20
const KID_X1 = 67.5
/** ボール */
const BALL_R = 6
const BALL_X0 = 32
const BALL_X1 = 78
const BALL_Y = GROUND - BALL_R
/** あたまの 上に かかげた ボール の 場所 */
const OVERHEAD: readonly [number, number] = [76, 50]

const BALL_RED = '#ee5a4f'
const BALL_WHITE = '#fff7ee'
const BALL_YELLOW = '#ffd24a'
const HANG: Limb = { swing: 3, bend: 8 }

/** ボール の 場所。おされて ころがり、だんだん ゆっくり なって とまり、だきあげられて かかげられる */
function ballAt(t: number): { readonly x: number; readonly y: number; readonly roll: number } {
  const rolled = BALL_X0 + (BALL_X1 - BALL_X0) * easeOut(span(t, PUSH, CHASE_TO + 0.1))
  const up = span(t, LIFT, LIFT + 0.7, easeInOut)
  const x = rolled + (OVERHEAD[0] - rolled) * up
  const y = BALL_Y + (OVERHEAD[1] - BALL_Y) * up
  return { x, y, roll: ((rolled - BALL_X0) / BALL_R) * (180 / Math.PI) }
}

/** まるい ボール。赤い ボールに 白い 帯 と 黄色い 点。ころがった ぶん だけ 回る */
function Ball({ t }: SceneProps) {
  const pop = span(t, 0.6, 1.0, backOut)
  const b = ballAt(t)
  const r = BALL_R
  return (
    <Layer scale={pop} origin={[b.x, GROUND]}>
      <ellipse cx={b.x} cy={GROUND + 0.8} rx={r * 0.95 * (1 - (GROUND - b.y - r) / 120)} ry={1.4} fill="#000000" opacity={0.12} />
      <g transform={`translate(${b.x} ${b.y}) rotate(${b.roll})`}>
        <clipPath id="ball-clip">
          <circle cx="0" cy="0" r={r} />
        </clipPath>
        <circle cx="0" cy="0" r={r} fill={BALL_RED} />
        <g clipPath="url(#ball-clip)">
          <rect x={-r} y={-1.5} width={r * 2} height={3} fill={BALL_WHITE} />
          <circle cx={0} cy={-r * 0.62} r={1.1} fill={BALL_YELLOW} />
          <circle cx={0} cy={r * 0.62} r={1.1} fill={BALL_YELLOW} />
        </g>
        {/* つや は ころがっても うごかない ように 回さない */}
      </g>
      <path d={`M${b.x - r * 0.55} ${b.y - r * 0.5} q1.4 -1.8 3 -2`} fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity={0.55 * (1 - span(t, LIFT, LIFT + 0.2))} />
    </Layer>
  )
}

/** ころがる ときの 後ろへ 流れる すじ */
function RollLines({ t }: SceneProps) {
  const b = ballAt(t)
  const speed = b.x - ballAt(t - 0.08).x
  const on = Math.min(1, speed / 1.5) * (1 - span(t, CHASE_TO - 0.6, CHASE_TO))
  if (t < PUSH || on <= 0 || t > CHASE_TO) return null
  return (
    <g opacity={on * 0.8} stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round">
      <path d={`M${b.x - 9} ${BALL_Y - 2} h-5`} />
      <path d={`M${b.x - 10} ${BALL_Y + 1.5} h-7`} />
      <path d={`M${b.x - 9} ${BALL_Y + 5} h-4`} />
    </g>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const r = run(t, { from: KID_X0, to: KID_X1, start: CHASE_FROM, end: CHASE_TO, build: 'child', height: KID_HEIGHT })
  const ball = ballAt(t)
  // おす: ボール の ほうへ 上体を たおして、手で ぐっと おす
  const bend = span(t, NOTICE + 0.2, PUSH - 0.1, easeInOut) * (1 - span(t, PUSH + 0.05, PUSH + 0.35))
  const pushHand: Limb = { to: [BALL_X0 - 3, BALL_Y - 1] }
  // だきあげる: ボール に 両手を そえて、あたまの 上へ
  const grab = span(t, PICK, PICK + 0.4, easeInOut)
  const crouch = grab * (1 - span(t, LIFT, LIFT + 0.5))
  const holdHand: Limb = { to: [ball.x - 2, ball.y + (ball.y < 80 ? BALL_R - 2 : 0)] }
  const running = r.moving
  const baseArm = (side: 'leftArm' | 'rightArm'): Limb => r.pose[side] ?? HANG
  const arm = (side: 'leftArm' | 'rightArm'): Limb => {
    if (t < CHASE_FROM) return mixLimb(HANG, pushHand, bend)
    return mixLimb(baseArm(side), holdHand, grab)
  }
  const torso = t < CHASE_FROM ? 28 * bend : (r.pose.torso ?? 0) * (1 - grab) + 24 * crouch
  const lookUp = span(t, LIFT + 0.2, LIFT + 0.7)
  const face = t < NOTICE ? 'normal' : t < PUSH ? 'smile' : t >= LIFT ? 'joy' : t >= CHASE_FROM ? 'joy' : 'smile'
  return {
    ...r,
    y: GROUND,
    look: LOOKS.boy,
    face,
    gazeY: t < NOTICE ? 0.8 : 0.3 - lookUp * 1.2,
    hairSway: running ? wave(t, 0.36) * 8 : 0,
    opacity: span(t, 0.35, 0.6),
    lift: r.lift + Math.sin(span(t, LIFT + 0.5, LIFT + 1.0) * Math.PI) * 2.5,
    pose: {
      ...(running ? r.pose : {}),
      leftArm: arm('leftArm'),
      rightArm: arm('rightArm'),
      torso,
      head: -lookUp * 12 + crouch * 6,
      // かがむ とき は ひざを まげる
      ...(crouch > 0 ? { leftLeg: { swing: 40 * crouch, bend: 70 * crouch }, rightLeg: { swing: 30 * crouch, bend: 60 * crouch } } : {}),
    },
  } as const
}

/** とおくを とぶ 小鳥(にぎやかし) */
function FlyingBird({ t }: SceneProps) {
  const p = span(t, 1.4, 5.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={22 + Math.sin(p * 7) * 2.5} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const sway = wave(t, 3.2) * 4
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={10} y={98} color="#f07f9e" grow={span(t, 0.1, 0.5, backOut)} sway={sway} />
        <Flower x={98} y={98.5} color="#f2c14e" grow={span(t, 0.2, 0.6, backOut)} sway={-sway} />
        <FlyingBird t={t} />
        <Dust x={BALL_X0 - 4} y={GROUND - 1} p={span(t, PUSH, PUSH + 0.6)} />
        <RollLines t={t} />
        <Person {...kid} />
        <Ball t={t} />
        {/* ボール を すくい あげた しゅんかん の きらきら は ここでは 出さない(字の きらきら と ぶつかるため) */}
        <g opacity={during(t, LIFT + 0.6, INK - 0.2, 0.2) * 0.9} stroke="#ffd24a" strokeWidth="1" strokeLinecap="round">
          <path d={`M${OVERHEAD[0] - 9} ${OVERHEAD[1] - 5} l-3 -2 M${OVERHEAD[0] + 9} ${OVERHEAD[1] - 5} l3 -2 M${OVERHEAD[0]} ${OVERHEAD[1] - 10} v-3`} fill="none" />
        </g>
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
    { at: 0, label: 'まるい ボールが あらわれる', sound: 'pop' },
    { at: NOTICE, label: '子どもが 見つけて、ぐっと おす' },
    { at: CHASE_FROM, label: 'ころころ ころがる ボールを おいかける', sound: 'pop' },
    { at: PICK, label: 'つかまえて だきあげる' },
    { at: LIFT + 0.4, label: 'あたまの 上に かかげて 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '球 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
