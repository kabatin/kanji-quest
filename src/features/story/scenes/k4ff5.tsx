/*
 * 俵(たわら): おこめを わらで つつんだ ふくろ。ひとが よいしょと かつぐ。
 *
 * ほね(画と絵の対応)
 *   亻(1・2画目) … おひゃくしょうさん(おとな)。2画目は その どう と あし
 *   表(3〜10画目) … つみあがった たわら の やま と、その 1つを だきかかえた ところ
 *                    (よこに わたした 線 = たわら の ひもの おび と 山の 段)
 *
 * ながれ
 *   おこめ が ぱらぱら おちて、わらで つつんだ たわら が ぽん ぽん と つみあがる
 *   → おひゃくしょうさん が にこにこ あるいてくる
 *   → 山の 1つに りょうてを かけて「よいしょ」と もちあげ、むねに だきかかえる
 *   → うれしくて にっこり → ほね が ひかって、絵が うすくなり、字「俵」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixLimb, Person, Sweat, walk, type Limb, type Placement, type Point } from '../sceneFigures'

const CHAR = '俵'

/** くぎり の時間(秒) */
const WALK = 1.2
const ARRIVE = 3.2
/** たわら に 手を かける */
const REACH = 3.4
/** もちあげる */
const LIFT = 4.0
const HELD = 5.2
const INK = 6.6
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** おひゃくしょうさん(こし)の x */
const FARMER_X = 27
const FARMER_HEIGHT = 58

/** たわら の 大きさ(はば と 高さ) */
const BALE_W = 20
const BALE_H = 26

/** たわら の 山。([まんなか の x, 底の y, あらわれる 時刻]) 下の だん 3つ・上の だん 2つ */
const PILE: readonly (readonly [number, number, number])[] = [
  [46, GROUND, 0.3],
  [66, GROUND, 0.7],
  [86, GROUND, 1.1],
  [56, GROUND - BALE_H, 1.5],
  [76, GROUND - BALE_H, 1.9],
]
/** 持ちあげる のは、上の だん の 左 */
const PICKED = 3

const STRAW = '#dcb760'
const STRAW_DARK = '#a8803a'
const STRAW_LIGHT = '#efd78f'
const RICE = '#fff6d6'

/** たわら 1つ。まんなか(x, y)、ふくらんだ つつ の かたち。うえの はし から おこめ が のぞく */
function Bale({ x, y, scale = 1, opacity = 1 }: { readonly x: number; readonly y: number; readonly scale?: number; readonly opacity?: number }) {
  const hw = BALE_W / 2
  const hh = BALE_H / 2
  const bulge = hw * 1.1
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${Math.max(0, scale)})`}>
      <path d={`M${-hw} ${-hh} Q${-bulge} 0 ${-hw} ${hh} L${hw} ${hh} Q${bulge} 0 ${hw} ${-hh} Z`} fill={STRAW} />
      {/* わらの すじ */}
      <path d={`M${-hw * 0.45} ${-hh} Q${-hw * 0.6} 0 ${-hw * 0.45} ${hh} M${hw * 0.1} ${-hh} V${hh} M${hw * 0.55} ${-hh} Q${hw * 0.7} 0 ${hw * 0.55} ${hh}`} fill="none" stroke={STRAW_LIGHT} strokeWidth="0.9" strokeLinecap="round" />
      {/* ひもの おび */}
      {[-0.55, 0.55].map((k) => (
        <path key={k} d={`M${-hw * 1.02} ${hh * k} Q0 ${hh * k + 1.4} ${hw * 1.02} ${hh * k}`} fill="none" stroke={STRAW_DARK} strokeWidth="1.6" strokeLinecap="round" />
      ))}
      {/* うえの ふた: おこめ が のぞく */}
      <ellipse cx="0" cy={-hh} rx={hw * 0.88} ry="2.6" fill={STRAW_DARK} />
      <ellipse cx="0" cy={-hh - 0.2} rx={hw * 0.7} ry="1.9" fill={RICE} />
    </g>
  )
}

/** たわら が できる まえに、おこめ が ぱらぱら おちて くる */
function Grains({ t, x, top, at }: { readonly t: number; readonly x: number; readonly top: number; readonly at: number }) {
  const p = span(t, at - 0.4, at)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill={RICE} stroke="#d9c690" strokeWidth="0.25">
      {[-5, -1.5, 2.5, 5.5].map((dx, i) => {
        const q = Math.min(1, Math.max(0, p * 1.3 - i * 0.08))
        return <ellipse key={dx} cx={x + dx} cy={top - 22 + q * 22} rx="1" ry="0.6" opacity={1 - q * 0.3} transform={`rotate(${i * 40} ${x + dx} ${top - 22 + q * 22})`} />
      })}
    </g>
  )
}

/** たわら の 山。いくつか つみあがる(ひとつ は あとで おひゃくしょうさん が もちあげる) */
function Pile({ t, lifted }: { readonly t: number; readonly lifted: boolean }) {
  return (
    <>
      <ellipse cx="66" cy="97.6" rx={40 * span(t, 0.2, 1.2)} ry="2.6" fill="#000000" opacity="0.1" />
      {PILE.map(([x, y, at], i) => {
        if (lifted && i === PICKED) return null
        const pop = span(t, at, at + 0.35, backOut)
        return (
          <g key={x * 100 + y}>
            <Grains t={t} x={x} top={y - BALE_H} at={at} />
            {pop > 0 && <Bale x={x} y={y - BALE_H / 2 + (1 - Math.min(1, pop)) * 3} scale={pop} opacity={Math.min(1, pop * 2)} />}
          </g>
        )
      })}
    </>
  )
}

/** おひゃくしょうさん の 場所と かっこう と 持ちあげる たわら の 場所 */
function farmerAt(t: number) {
  const walking = walk(t, { from: -22, to: FARMER_X, start: WALK, end: ARRIVE, build: 'adult', height: FARMER_HEIGHT, armSwing: 18 })
  const place: Placement = { x: FARMER_X, y: GROUND, facing: 'right', build: 'adult', height: FARMER_HEIGHT, pose: {} }
  const hold = holdPose(place, 'chest', BALE_W)
  const pick = PILE[PICKED]
  const start: Point = [pick[0], pick[1] - BALE_H / 2]
  // たわら に てを かける ところ(左のふち)
  const grab: Limb = { to: [pick[0] - BALE_W / 2 + 1, pick[1] - BALE_H / 2 + 3] }
  const reach = span(t, REACH, LIFT, easeInOut)
  const lift = span(t, LIFT, HELD, easeInOut)
  const bend = reach * (1 - lift)
  const arm = (a: Limb | undefined) => mixLimb(mixLimb({ swing: 3, bend: 8 }, grab, reach), a ?? { swing: 3, bend: 8 }, lift)
  const pose = t < ARRIVE
    ? { ...walking.pose, torso: 4, head: 2 }
    : { leftArm: arm(hold.pose.leftArm), rightArm: arm(hold.pose.rightArm), torso: 14 * bend, head: -4 * bend }
  const at: Point = [mix(t, LIFT, HELD, start[0], hold.at[0], easeInOut), mix(t, LIFT, HELD, start[1], hold.at[1], easeInOut)]
  const hop = Math.abs(wave(t - HELD, 0.6)) * 1.6 * during(t, HELD, INK + 0.2, 0.15)
  const face = t < WALK + 1 ? 'normal' : t < LIFT ? 'smile' : t < HELD ? 'strain' : 'joy'
  return { person: { ...walking, ...(t < ARRIVE ? {} : { x: FARMER_X }), y: GROUND, pose, lift: hop, face } as const, at, holding: t >= LIFT, hold }
}

/** とおくを とぶ 小鳥(にぎやかし) */
function FlyingBird({ t }: SceneProps) {
  const p = span(t, 0.4, 3.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={116 - p * 130} y={14 + Math.sin(p * 6) * 2.5} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const { person, at, holding } = farmerAt(t)
  const bale = holding ? <Bale x={at[0]} y={at[1]} /> : undefined
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sweatShow = during(t, LIFT + 0.1, HELD + 0.1, 0.15)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <FlyingBird t={t} />
        <Pile t={t} lifted={t >= LIFT} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={{ ...LOOKS.man, hat: 'straw' }} held={bale} />
          <Sweat t={t} x={FARMER_X + 6} y={GROUND - FARMER_HEIGHT + 2} show={sweatShow} />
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
    { at: 0, label: 'おこめ が おちて、たわら が できる', sound: 'pop' },
    { at: WALK, label: 'おひゃくしょうさん が あるいてくる' },
    { at: LIFT, label: 'よいしょ と たわら を もちあげる', sound: 'pop' },
    { at: HELD, label: 'たわら を かかえて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '俵 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

