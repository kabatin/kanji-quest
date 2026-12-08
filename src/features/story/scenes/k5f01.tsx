/*
 * 弁(べん): えんそくの おひるごはん。りょうてで おにぎりを もって、いただきます。
 *
 * ほね(画と絵の対応)
 *   1・2画目(厶) … りょうてで たかく もちあげた おにぎり(さんかくの かたち)
 *   3画目(一)    … ながい ベンチ(ざたく)の 天板
 *   4・5画目     … 天板を ささえる 2本の あし(ひだりは ハの字に ひらく)
 *   (「廾=りょうて」は、おにぎりを もつ りょうての いみ。あし の 画に 手が のる)
 *
 * ながれ
 *   ベンチが あらわれる → おなかが ぺこぺこの お母さんが あるいてくる(ぐう〜)
 *   → ベンチの 前で 正面を むき、おべんとうばこの おにぎりを みつけて びっくり
 *   → りょうてで そっと もって、たかく もちあげて「いただきます」
 *   → ほね が ひかって、絵が うすくなり、字「弁」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixLimb, Person, personRig, Sigh, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '弁'

/** くぎり の時間(秒) */
const WALK = 0.9
const TURN = 2.8
const SEE = 3.3
const GRAB = 4.3
const LIFT = 5.0
const INK = 6.5
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 54
const KID_HEIGHT = 58
/** ベンチの 天板(3画目)の 上の 面 と あつみ */
const TOP_Y = 60.5
const TOP_THICK = 4.5
/** おべんとうばこ の まんなか(天板の 上) */
const BOX_X = 54
const BOX_W = 17
const BOX_H = 3.2
/** おにぎり の おおきさ(さんかくの 高さ) */
const RICE_H = 8

const WOOD = '#c98a4f'
const WOOD_DARK = '#a86c38'

/** ベンチ の 天板 と あし。あし の 画(4・5画目)は 天板より 下だけ 描く */
function Bench({ t }: SceneProps) {
  const rise = span(t, 0, 0.6, backOut)
  if (rise <= 0) return null
  return (
    <Layer scaleY={rise} origin={[54.5, 98]} opacity={Math.min(1, rise * 2)}>
      <ellipse cx="54" cy="99" rx="38" ry="2.2" fill="#000000" opacity="0.1" />
      {/* 5画目: まっすぐ な あし */}
      <path d={`M68 ${TOP_Y} L68 98.6`} fill="none" stroke={WOOD_DARK} strokeWidth="3.4" strokeLinecap="round" />
      {/* 4画目: ハの字に ひらく あし */}
      <path d={`M41.4 ${TOP_Y} C41.9 72 41 86 22.5 98.6`} fill="none" stroke={WOOD_DARK} strokeWidth="3.4" strokeLinecap="round" />
      {/* 3画目: 天板 */}
      <rect x="12.5" y={TOP_Y - 1} width="85" height={TOP_THICK} rx="2" fill={WOOD} />
      <rect x="12.5" y={TOP_Y - 1} width="85" height="1.6" rx="0.8" fill="#e0a56e" />
    </Layer>
  )
}

/** おにぎり: まるい さんかく の ごはん と、した の のり */
function Onigiri({ x, y, h = RICE_H, tilt = 0 }: { readonly x: number; readonly y: number; readonly h?: number; readonly tilt?: number }) {
  const w = h * 0.55
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path d={`M0 ${-h * 0.55} L${w} ${h * 0.45} L${-w} ${h * 0.45} Z`} fill="#fffaf0" stroke="#fffaf0" strokeWidth={h * 0.28} strokeLinejoin="round" />
      <path d={`M${-w * 0.62} ${h * 0.12} L${w * 0.62} ${h * 0.12} L${w * 0.9} ${h * 0.5} L${-w * 0.9} ${h * 0.5} Z`} fill="#2f3b34" stroke="#2f3b34" strokeWidth={h * 0.1} strokeLinejoin="round" />
    </g>
  )
}

/** おべんとうばこ: ふたを あけた 箱 と、中の おにぎり(つまみ食いの もと) */
function LunchBox({ t }: SceneProps) {
  const pop = span(t, WALK + 0.3, WALK + 0.9, backOut)
  if (pop <= 0) return null
  const taken = span(t, GRAB, GRAB + 0.35)
  return (
    <Layer scale={pop} origin={[BOX_X, TOP_Y - 1]}>
      {/* ふた は うしろへ ひらく */}
      <rect x={BOX_X - BOX_W / 2 - 1} y={TOP_Y - 1 - BOX_H - 2} width={BOX_W + 2} height="2.4" rx="1" fill="#e8765f" />
      <rect x={BOX_X - BOX_W / 2} y={TOP_Y - 1 - BOX_H} width={BOX_W} height={BOX_H} rx="1.4" fill="#f5937d" />
      <rect x={BOX_X - BOX_W / 2 + 1} y={TOP_Y - 1 - BOX_H} width={BOX_W - 2} height="1.2" fill="#fff3d6" />
      {taken < 1 ? <Onigiri x={BOX_X} y={TOP_Y - 1 - BOX_H - RICE_H * 0.05} h={RICE_H} /> : null}
    </Layer>
  )
}

/** 子の 場所・かっこう・おにぎりの いち */
function kidAt(t: number) {
  const walking = walk(t, { from: -16, to: KID_X, start: WALK, end: TURN - 0.1, build: 'adult', height: KID_HEIGHT, armSwing: 12 })
  const place: Placement = { x: KID_X, y: GROUND, facing: 'front', build: 'adult', height: KID_HEIGHT }
  const hold = holdPose(place, 'overhead', 11)
  const grabY = TOP_Y - 3
  // 箱の おにぎり の りょうがわ を つまむ。おにぎり を もつまで は、めを おとして しぜんに ひらいた うで
  const grabR: PersonPose['rightArm'] = { to: [KID_X - 5, grabY] }
  const grabL: PersonPose['leftArm'] = { to: [KID_X + 5, grabY] }
  const rest: PersonPose['rightArm'] = { swing: 4, bend: 6 }
  const reach = span(t, SEE + 0.3, GRAB, easeInOut)
  const up = span(t, GRAB + 0.05, LIFT + 0.5, easeInOut)
  // つかんだ あと は 手先を まっすぐ 上へ(うでが よこへ ひらかない よう、点で うごかす)
  const lerpTo = (a: readonly [number, number], b: readonly [number, number]) => ({ to: [mix(up, 0, 1, a[0], b[0]), mix(up, 0, 1, a[1], b[1])] as const })
  const aimR = up > 0 ? lerpTo(grabR.to, (hold.pose.rightArm as { to: readonly [number, number] }).to) : mixLimb(rest, grabR, reach)
  const aimL = up > 0 ? lerpTo(grabL.to, (hold.pose.leftArm as { to: readonly [number, number] }).to) : mixLimb({ swing: 4, bend: 6 }, grabL, reach)
  const standing: PersonPose = { rightArm: aimR, leftArm: aimL, head: 0 }
  const pose = t < TURN ? { ...walking.pose, torso: 4, head: 6 } : standing
  const face = t < SEE ? 'worried' : t < SEE + 0.9 ? 'surprised' : t < LIFT ? 'smile' : 'joy'
  const turn = turnAround(t, TURN, 'right', 'front')
  const gazeY = t >= SEE && t < GRAB + 0.2 ? 1 : 0
  // おにぎり の いち: 箱 → りょうて の あいだ → あたまの 上
  const boxAt: readonly [number, number] = [BOX_X, TOP_Y - 1 - BOX_H - RICE_H * 0.05]
  const liftK = span(t, GRAB + 0.05, LIFT + 0.5, easeInOut)
  const riceAt: readonly [number, number] = [mix(liftK, 0, 1, boxAt[0], hold.at[0]), mix(liftK, 0, 1, boxAt[1], hold.at[1])]
  return { person: { ...walking, ...(t < TURN ? {} : turn), y: GROUND, pose, face, gazeY } as const, riceAt, holding: t >= GRAB }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const { person, riceAt, holding } = kidAt(t)
  const head = personRig(person).world.head
  const gurgle = during(t, WALK + 0.4, TURN - 0.2, 0.2)
  const bump = Math.sin(span(t, DONE - 1.0, DONE - 0.5) * Math.PI) * 0.05
  const birdP = span(t, LIFT + 0.2, LIFT + 1.4, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bench t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={LOOKS.woman} />
          <Sigh x={head[0] - 7} y={head[1] + 4} p={span(t, WALK + 0.4, TURN - 0.2, easeOut)} show={gurgle} />
        </Layer>
        <LunchBox t={t} />
        {holding ? <Onigiri x={riceAt[0]} y={riceAt[1]} tilt={wave(t, 0.8) * 2 * span(t, LIFT + 0.6, LIFT + 0.9)} /> : null}
        {birdP > 0 ? <Bird x={112 - birdP * 28} y={12 + birdP * 6} t={t} flying={birdP < 1} /> : null}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.55, 0.2) * 0.85} />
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
    { at: 0, label: 'ベンチが あらわれる', sound: 'pop' },
    { at: WALK, label: 'おなかが ぺこぺこの お母さんが あるいてくる' },
    { at: SEE, label: 'おべんとうの おにぎりを みつけた', sound: 'pop' },
    { at: GRAB, label: 'りょうてで おにぎりを もつ' },
    { at: LIFT, label: 'たかく もちあげて「いただきます」', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 1.0, label: '弁 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
