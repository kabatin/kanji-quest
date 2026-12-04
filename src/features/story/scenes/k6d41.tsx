/*
 * 流(ながれる): こどもが かわに ささぶねを うかべる。すいすい どこまでも ながれる。
 *
 * ほね(画と絵の対応)  ※3年生の字は 画が 多いので、だいたい の 場所 で 合わせる
 *   1・2画目(丶丶) … ひだりうえ の 小さな くもり から おちる 2つぶ の 雨(みず)
 *   3画目(はね)   … かわの きしに しゃがんだ 子 の からだ(みず の そば に いる)
 *   4〜7画目       … そらの ほう(上の 横線 は 雲の すじ・かわの うえ の ひろい 空)
 *   8〜10画目      … かわを ながれて いく ささぶね の とおり道(ほ の たかさ)
 *
 * ながれ
 *   雨が ふって かわが できる → つまらなそうな 子が あるいてくる(ふう)
 *   → しゃがんで ささの はで ふねを つくる(にっこり) → そっと かわへ うかべる
 *   → ふねが すいすい ながれだす(大よろこび)→ 子は おいかけて いっしょに あるく
 *   → ほね が ひかって、絵が うすくなり、字「流」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, River, Sigh, walk, type PersonPose } from '../sceneFigures'

const CHAR = '流'

/** くぎり の時間(秒) */
const WALK_IN = 0.5
const SQUAT = 1.9
const MAKE = 2.5
const PLACE = 3.3
const RELEASE = 3.9
const STAND = 4.0
const FOLLOW = 4.7
const FOLLOW_END = 7.1
const INK = 7.5
const DONE = 10.6
const DURATION = 11.2

/** 子の 足もと(きしの 草の上) */
const GROUND = 89
const SPOT_X = 16
const END_X = 58
/** かわ の 水面(y から y + はば) */
const RIVER_Y = 91
const RIVER_W = 14
/** ふねが うかぶ 高さ(水面 の まんなか あたり) */
const WATER_Y = 96
/** ふねを うかべる ところ */
const LAUNCH_X = 30
const BOAT_END_X = 96

const HEIGHT = 44
const SIDE = 'right'

/** 子が ふねを もつ 高さ(しゃがんだ むね の まえ) */
const CARRY: readonly [number, number] = [SPOT_X + 11, 83]
const WATER_POINT: readonly [number, number] = [LAUNCH_X - 1, WATER_Y - 3]

const STAND_POSE = posture('stand', SIDE)
const SQUAT_POSE = posture('squat', SIDE)

/** 子の 場所と かっこう と 気持ち */
function kidAt(t: number) {
  const came = walk(t, { from: -12, to: SPOT_X, start: WALK_IN, end: SQUAT - 0.2, build: 'child', height: HEIGHT, armSwing: 12 })
  const follow = walk(t, { from: SPOT_X, to: END_X, start: FOLLOW, end: FOLLOW_END, build: 'child', height: HEIGHT, step: HEIGHT * 0.34 })
  const plan = t < FOLLOW - 0.3 ? came : follow
  // しゃがむ → たつ
  const down = span(t, SQUAT - 0.2, SQUAT + 0.4, easeInOut) * (1 - span(t, STAND, STAND + 0.5, easeInOut))
  const walking = t < SQUAT - 0.2 || t >= STAND + 0.5
  const base: PersonPose = walking ? plan.pose : mixPose(STAND_POSE, SQUAT_POSE, down)
  const face = t < MAKE - 0.3 ? 'sad' : t < RELEASE + 0.2 ? 'smile' : 'joy'
  return { plan, base, down, face } as const
}

/** ふねを もつ 手の ねらい(つくる → うかべる → はなす) */
function armFor(t: number, base: PersonPose): { readonly pose: PersonPose; readonly goal: readonly [number, number] } {
  const place = span(t, MAKE + 0.6, PLACE + 0.3, easeInOut)
  const goal: readonly [number, number] = [CARRY[0] + (WATER_POINT[0] - CARRY[0]) * place, CARRY[1] + (WATER_POINT[1] - CARRY[1]) * place + Math.sin(place * Math.PI) * -2.5]
  const reach = span(t, SQUAT + 0.1, MAKE, easeOut) * (1 - span(t, RELEASE, RELEASE + 0.5, easeInOut))
  const fallback = base.leftArm ?? { swing: 4, bend: 8 }
  return { pose: { ...base, leftArm: mixLimb(fallback, { to: goal }, reach) }, goal }
}

/** ささの はで つくった ふね(よこむき。x, y は 水面の いち) */
function Boat({ x, y, tilt = 0, pop = 1 }: { readonly x: number; readonly y: number; readonly tilt?: number; readonly pop?: number }) {
  if (pop <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${pop * 0.85})`}>
      {/* ほ(ささの はを 立てた もの) */}
      <path d="M-0.4 -2 L-0.4 -8 L3.6 -3.6 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.35" strokeLinejoin="round" />
      <path d="M-0.4 -2 L-0.4 -8.4" stroke={PALETTE.barkDark} strokeWidth="0.5" strokeLinecap="round" />
      {/* ふね の 本体: 長い はを 半分に おった かたち */}
      <path d="M-6.4 -2.4 Q-4.6 1.8 0 2 Q4.6 1.8 6.4 -2.4 Q0 -0.6 -6.4 -2.4 Z" fill={PALETTE.leaf} stroke={PALETTE.leafDark} strokeWidth="0.35" strokeLinejoin="round" />
      <path d="M-5 -1.2 Q0 0.2 5 -1.2" fill="none" stroke={PALETTE.leafLight} strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** ひだりうえ の 小さな くもり から、雨が 2つぶ(かわの もと) */
function RainCloud({ t }: SceneProps) {
  const appear = span(t, 0, 0.5, backOut)
  if (appear <= 0) return null
  const drops = [
    { from: [18.4, 18.3], to: [27.8, 26.1], phase: 0 },
    { from: [12.1, 39.3], to: [22.2, 48.3], phase: 0.5 },
  ] as const
  return (
    <>
      <Layer scale={appear} origin={[14, 12]}>
        <g fill={PALETTE.cloud} stroke="#d4e3ef" strokeWidth="0.4">
          <circle cx="9" cy="12" r="4.4" />
          <circle cx="15" cy="9.6" r="5.4" />
          <circle cx="20.6" cy="12" r="4.4" />
          <rect x="9" y="11.4" width="11.6" height="5" rx="2.5" stroke="none" />
        </g>
      </Layer>
      {drops.map((d, i) => {
        const p = ((Math.max(0, t - 0.4) / 1.1 + d.phase) % 1) * during(t, 0.4, 3.2, 0.3)
        const sx = d.from[0] + (d.to[0] - d.from[0]) * p
        const sy = d.from[1] + (d.to[1] - d.from[1]) * p
        return <path key={i} d="M0 -2.6 Q2 0.4 0 2 Q-2 0.4 0 -2.6 Z" fill={PALETTE.water} stroke={PALETTE.waterDark} strokeWidth="0.3" opacity={during(t, 0.4, 3.2, 0.3) * (1 - p * 0.4)} transform={`translate(${sx} ${sy}) rotate(-40)`} />
      })}
    </>
  )
}

/** かわの むこうがわ の 草はら(かわ の うしろ に しく) */
function Bank() {
  return (
    <>
      <rect x="-2" y="62" width="113" height={RIVER_Y - 61} fill={PALETTE.grass} />
      {[6, 40, 71, 100].map((x, i) => (
        <path key={x} d={`M${x} ${76 + (i % 2) * 6} q-1.2 -4 -3 -4.6 M${x} ${76 + (i % 2) * 6} q0.4 -4.4 0.2 -5.6 M${x} ${76 + (i % 2) * 6} q1.4 -3.6 3.4 -4.2`} fill="none" stroke={PALETTE.leaf} strokeWidth="0.9" strokeLinecap="round" />
      ))}
    </>
  )
}

/** ふねの うごき: うかべたら すいすい ながれる。ゆらゆら ゆれる */
function boatState(t: number) {
  const sail = span(t, RELEASE, 7.2, easeInOut)
  const x = LAUNCH_X + (BOAT_END_X - LAUNCH_X) * sail
  const y = WATER_Y + wave(t, 0.9) * 0.6
  return { x, y, tilt: wave(t, 1.1) * 5 * (t >= RELEASE ? 1 : 0), sail }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const arm = armFor(t, kid.base)
  const props = { ...kid.plan, y: GROUND, look: LOOKS.girl, face: kid.face, pose: arm.pose } as const
  const rig = personRig(props)
  const hand = rig.world.arms.left.end
  const boat = boatState(t)
  const made = span(t, SQUAT + 0.3, MAKE, backOut)
  const held = t < PLACE + 0.25
  const bx = held ? hand[0] : boat.x
  const by = held ? hand[1] : boat.y
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const wake = span(t, RELEASE + 0.1, RELEASE + 0.5) * (1 - span(t, 7.0, 7.3))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 12]} clouds={[[62, 8, 0.8]]} ground={62} />
        <Bank />
        <River t={t} y={RIVER_Y} width={RIVER_W} flow={1 + boat.sail * 0.6} />
        <RainCloud t={t} />
        {/* ふねが かわに おちた ところの なみ と、ながれる ときの すじ */}
        <ellipse cx={LAUNCH_X} cy={WATER_Y + 2.4} rx={3 + span(t, PLACE + 0.4, PLACE + 1.2) * 5} ry={1 + span(t, PLACE + 0.4, PLACE + 1.2) * 1.2} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.7" opacity={during(t, PLACE + 0.4, PLACE + 1.3, 0.2)} />
        <g opacity={wake} stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round">
          <path d={`M${boat.x - 7} ${WATER_Y + 2.6} h-5 M${boat.x - 8} ${WATER_Y + 4.2} h-3.6`} />
        </g>
        <Layer opacity={span(t, WALK_IN - 0.1, WALK_IN + 0.2)}>
          <Person {...props} />
          <Sigh x={head[0] - 4} y={head[1] - 3} p={span(t, 1.0, 1.9, easeOut)} show={during(t, 1.0, 1.9, 0.2)} dir={-1} />
        </Layer>
        <Boat x={bx} y={by} tilt={held ? -8 : boat.tilt} pop={made} />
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
    { at: 0, label: '雨が ふって かわが できる', sound: 'pop' },
    { at: WALK_IN, label: 'つまらなそうな 子が あるいてくる' },
    { at: MAKE, label: 'ささぶねを つくる', sound: 'pop' },
    { at: PLACE, label: 'そっと かわに うかべる' },
    { at: RELEASE, label: 'ふねが すいすい ながれる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '流 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
