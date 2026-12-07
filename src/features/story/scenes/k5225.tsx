/*
 * 別(べつ): すしやさんが さかなを さばいて、ほね と 身を べつべつに する。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(另) … ひだり。まないたに のこった さかなの ほね(あたま・せぼね・おなかの ほね・しっぽ)
 *   6・7画目(刂) … みぎ。ほうちょう で きりわけた 身(さしみ)が、おさらに べつべつに のる
 *   (字の 画と 絵は だいたい 同じ ばしょ・同じ むき。ほうちょう の うごき が 刂 の よこに ある)
 *
 * ながれ
 *   すしやさんが 店に はいってくる → 大きな さかなを みて「どうやって さばこう?」(まよう)
 *   → ほうちょうを もって、あたまの うしろに すっと 1回、せぼねに そって すーっと きる(ぐっと 力)
 *   → 身を ひとまとめに もちあげて おさらへ。ほねは まないたに のこる → にっこり「べつべつ!」
 *   → ほね が ひかって、絵が うすくなり、字「別」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { mixColor, mixLimb, Person, personRig, Question, Sweat, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '別'

/** くぎり の時間(秒) */
const ENTER = 0.5
const TURN = 1.9
const THINK_END = 3.0
/** ほうちょう を もちあげる */
const READY = 2.7
/** 1回目: あたまの うしろに すっと */
const CUT1 = 3.3
/** 2回目: せぼねに そって すーっと */
const CUT2 = 4.0
const CUT2_END = 5.0
/** 身を もちあげて おさらへ */
const LIFT = 5.3
const LIFT_END = 6.5
const INK = 7.7
const DONE = 10.5
const DURATION = 11.2

/** かべ と カウンター。ゆかは y = 96 */
const COUNTER_TOP = 77
const CHEF_X = 58
const HEIGHT = 58

/** さかな(あたまが みぎ)。せぼね の たかさ */
const SPINE_Y = 69.5
const FISH_LEFT = 26
const FISH_HEAD_X = 49
/** 身(せぼね の まわりの ぶぶん) の よこはば */
const FILLET_LEFT = 30
const FILLET_CENTER = 39.5
const PLATE_X = 78
const SKIN = '#8fb2c9'
const BELLY = '#e3edf2'
const FLESH = '#f59a8a'
const FISH_BONE = '#f6f1e3'

const REST_ARM = { swing: 4, bend: 8 }
/** ほうちょう の ちからの かかる かた と 手 の ずれ(手 から さきが 刃) */
const GRIP = { dx: 4.5, dy: -9 }

/** ほうちょう の 刃の さき の いち。よみ: かまえ → 1回目 → もちあげ → 2回目(のこぎり) → ひく */
function knifeTip(t: number): readonly [number, number] {
  if (t < CUT1) return [47, 64]
  if (t < CUT1 + 0.25) return [mix(t, CUT1, CUT1 + 0.25, 47, 50, easeOut), mix(t, CUT1, CUT1 + 0.25, 64, 74, easeOut)]
  if (t < CUT2 - 0.1) return [50, mix(t, CUT1 + 0.25, CUT2 - 0.1, 74, 66, easeInOut)]
  if (t < CUT2_END) {
    const p = span(t, CUT2, CUT2_END, easeInOut)
    return [mix(t, CUT2, CUT2_END, 48.5, 31), SPINE_Y + wave(t, 0.22) * 0.9 * Math.sin(p * Math.PI)]
  }
  return [mix(t, CUT2_END, CUT2_END + 0.4, 31, 38, easeOut), mix(t, CUT2_END, CUT2_END + 0.4, SPINE_Y, 62, easeOut)]
}

/** 身が おさらへ うつる とちゅう の ずれ */
function filletShift(t: number): readonly [number, number] {
  const p = span(t, LIFT, LIFT_END, easeInOut)
  return [p * (PLATE_X - FILLET_CENTER), -Math.sin(p * Math.PI) * 11 - p * 0.8]
}

/** すしやさん。あるいてきて、まえむきに なる。うで は ほうちょうと 身 で うごく */
function chefAt(t: number): Placement & { readonly face: 'normal' | 'worried' | 'strain' | 'smile' | 'joy' } {
  const walking = walk(t, { from: 128, to: CHEF_X, start: ENTER, end: TURN - 0.1, build: 'adult', height: HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const tip = knifeTip(t)
  const hand: readonly [number, number] = [tip[0] + GRIP.dx, tip[1] + GRIP.dy]
  const raise = span(t, READY, READY + 0.5, easeInOut) * (1 - span(t, CUT2_END + 0.4, CUT2_END + 1.2, easeInOut))
  const shift = filletShift(t)
  const grab: readonly [number, number] = [FILLET_CENTER + 6 + shift[0], 63 + shift[1]]
  const hold = span(t, LIFT - 0.4, LIFT, easeInOut) * (1 - span(t, LIFT_END + 0.1, LIFT_END + 0.8, easeInOut))
  const pose: PersonPose =
    t < TURN
      ? { ...walking.pose, torso: 2, head: 4 }
      : { rightArm: mixLimb(REST_ARM, { to: hand }, raise), leftArm: mixLimb(REST_ARM, { to: grab }, hold), head: t < THINK_END ? 4 : 8, torso: 0 }
  const face = t < TURN ? 'normal' : t < THINK_END ? 'worried' : t < LIFT ? 'strain' : t < LIFT_END + 0.2 ? 'normal' : t < INK - 0.4 ? 'smile' : 'joy'
  return { ...walking, ...(t < TURN ? {} : turn), y: 96, pose, face }
}

/** ほうちょう。手の さきから、刃 が したへ のびる */
function Knife({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const show = span(t, READY, READY + 0.25) * (1 - span(t, CUT2_END + 0.9, CUT2_END + 1.2))
  if (show <= 0) return null
  const [x, y] = hand
  // 刃の むき(手 → さき)。柄は その ぎゃく
  const bx = -GRIP.dx
  const by = -GRIP.dy
  return (
    <g opacity={show}>
      {/* 柄 */}
      <path d={`M${x + 0.2} ${y - 0.2} L${x + 5.4} ${y - 9.6}`} stroke="#7a4a2b" strokeWidth="2.6" strokeLinecap="round" />
      {/* 刃(うすい 三角) */}
      <path d={`M${x - 1.2} ${y + 0.6} L${x + bx + 0.1} ${y + by + 0.1} L${x + 1.8} ${y + 0.9} Z`} fill="#e8edf1" stroke="#aeb7bf" strokeWidth="0.35" strokeLinejoin="round" />
    </g>
  )
}

/** カウンター(ゆかまで)と まないた・おさら */
function CounterFront({ t }: SceneProps) {
  const slide = span(t, 0, 0.5, easeOut)
  return (
    <g opacity={slide}>
      <rect x="0" y={COUNTER_TOP + 2.4} width="109" height={96 - COUNTER_TOP + 8} fill="#a8774d" />
      <rect x="0" y={COUNTER_TOP + 2.4} width="109" height="2" fill="#8a5d39" />
      <rect x="0" y={COUNTER_TOP} width="109" height="2.6" rx="0.6" fill="#d9a873" />
      {/* まないた */}
      <rect x="15" y={COUNTER_TOP - 2.2} width="42" height="2.4" rx="1" fill="#e9cf9c" />
      {/* おさら */}
      <ellipse cx={PLATE_X} cy={COUNTER_TOP - 0.6} rx="14.5" ry="2.4" fill="#fdfdfb" />
      <ellipse cx={PLATE_X} cy={COUNTER_TOP - 1.1} rx="11.5" ry="1.6" fill="#e4eef2" />
    </g>
  )
}

/** さかな の ほね・あたま・しっぽ(まないた に のこる ぶぶん) */
function FishFrame({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.8, backOut)
  const bones = span(t, CUT2 + 0.6, LIFT + 0.4)
  return (
    <Layer scale={pop} origin={[40, COUNTER_TOP - 2]}>
      {/* しっぽ */}
      <path d={`M${FISH_LEFT + 1.5} ${SPINE_Y} L19 62.5 Q22.5 ${SPINE_Y} 19 76.5 Z`} fill={SKIN} />
      {/* ほね(身を とると みえる) */}
      <g opacity={bones}>
        <path d={`M${FISH_LEFT + 1} ${SPINE_Y} L${FISH_HEAD_X + 2} ${SPINE_Y}`} stroke={FISH_BONE} strokeWidth="1.6" strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 31 + i * 3.4
          return <path key={i} d={`M${x} ${SPINE_Y - 4.6 + Math.abs(i - 2.5) * 0.5} L${x + 0.6} ${SPINE_Y + 4.4 - Math.abs(i - 2.5) * 0.5}`} stroke={FISH_BONE} strokeWidth="1" strokeLinecap="round" />
        })}
      </g>
      {/* あたま */}
      <path d={`M${FISH_HEAD_X} 62.6 Q57.5 63.6 58.6 ${SPINE_Y + 1} Q57.5 75.6 ${FISH_HEAD_X} 76 Z`} fill={SKIN} />
      <path d={`M${FISH_HEAD_X} 71.6 Q57 74 ${FISH_HEAD_X} 76 Z`} fill={BELLY} />
      <circle cx="54.6" cy="67.6" r="1.3" fill="#ffffff" />
      <circle cx="54.9" cy="67.7" r="0.7" fill="#2b2b33" />
      <path d="M58.2 70.6 q-1.2 0.7 -2.4 0.2" fill="none" stroke="#6d8aa0" strokeWidth="0.5" strokeLinecap="round" />
    </Layer>
  )
}

/** 身(せぼね の よこの ぶぶん)。きられて、もちあげられて、おさらへ */
function Fillet({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.8, backOut)
  const [dx, dy] = filletShift(t)
  const flip = mixColor(SKIN, FLESH, span(t, LIFT, LIFT + 0.4))
  const belly = mixColor(BELLY, '#fbc9bd', span(t, LIFT, LIFT + 0.4))
  const w = FISH_HEAD_X - FILLET_LEFT
  return (
    <g transform={`translate(${dx} ${dy})`}>
      <Layer scale={pop} origin={[40, COUNTER_TOP - 2]}>
        <path d={`M${FILLET_LEFT} ${SPINE_Y} Q${FILLET_LEFT + 6} 61.6 ${FISH_HEAD_X} 62.6 L${FISH_HEAD_X} 76 Q${FILLET_LEFT + 6} 77 ${FILLET_LEFT} ${SPINE_Y} Z`} fill={flip} />
        <path d={`M${FILLET_LEFT + 1} ${SPINE_Y + 2} Q${FILLET_LEFT + 6} 75.4 ${FISH_HEAD_X} 76 L${FISH_HEAD_X} 72 Q${FILLET_LEFT + 6} 72.4 ${FILLET_LEFT + 1} ${SPINE_Y + 2} Z`} fill={belly} />
        {/* ひれ の すじ(きられる まえ だけ ひかえめに) */}
        <path d={`M${FILLET_LEFT + 3} 66 q${w * 0.3} -1.6 ${w * 0.7} -0.6`} fill="none" stroke="#6d8aa0" strokeWidth="0.6" strokeLinecap="round" opacity={1 - span(t, LIFT, LIFT + 0.3)} />
      </Layer>
    </g>
  )
}

/** きりめ の せん。ほうちょうの さきに あわせて のびる */
function CutLines({ t }: SceneProps) {
  const tip = knifeTip(t)
  const down = span(t, CUT1, CUT1 + 0.25)
  const along = span(t, CUT2, CUT2_END) * (1 - span(t, LIFT, LIFT + 0.2))
  return (
    <g fill="none" stroke="#4a5d6c" strokeWidth="0.7" strokeLinecap="round" opacity={1 - span(t, LIFT, LIFT + 0.3)}>
      {down > 0 && <path d={`M${FISH_HEAD_X} 62.6 L${FISH_HEAD_X} ${62.6 + down * 13.4}`} />}
      {along > 0 && <path d={`M${FISH_HEAD_X} ${SPINE_Y} L${Math.max(tip[0], FILLET_LEFT)} ${SPINE_Y}`} />}
    </g>
  )
}

/** 小さな にぎやかし: きる ときの こまかい しぶき */
function Splash({ t }: SceneProps) {
  const show = during(t, CUT2 + 0.1, CUT2_END, 0.2)
  if (show <= 0) return null
  const tip = knifeTip(t)
  return (
    <g opacity={show} fill="#bfe4f5">
      {[0, 1, 2].map((i) => {
        const p = ((t * 3 + i * 0.37) % 1)
        return <circle key={i} cx={tip[0] + 2 + i * 1.6 + p * 4} cy={SPINE_Y - 3 - p * 7 + i} r={0.6 + (1 - p) * 0.6} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const chef = chefAt(t)
  const rig = personRig(chef)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 1.0, DONE - 0.5) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <rect x="0" y="0" width="109" height="109" fill="#f6e6c8" />
        <rect x="0" y="0" width="109" height="62" fill="#fbf1dc" />
        {/* のれん と まど(おみせの しるし) */}
        <rect x="74" y="12" width="26" height="22" rx="2" fill="#bfe4f5" />
        <rect x="72.6" y="10.6" width="28.8" height="24.8" rx="2" fill="none" stroke="#c8935a" strokeWidth="1.6" />
        <path d="M4 6 H34 V16 H4 Z" fill="#d85c4a" />
        <path d="M13 6 V16 M24 6 V16" stroke="#fbf1dc" strokeWidth="0.7" />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.2)}>
          <Person {...chef} />
          <Question x={head[0] + 10} y={head[1] - 12} show={during(t, TURN + 0.2, THINK_END, 0.25)} t={t} size={5.5} />
          <Sweat t={t} x={head[0] + 8} y={head[1] - 4} show={during(t, CUT1 + 0.1, CUT2_END, 0.3)} />
        </Layer>
        <CounterFront t={t} />
        <FishFrame t={t} />
        <Fillet t={t} />
        <CutLines t={t} />
        <Splash t={t} />
        <Knife t={t} hand={hand} />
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
    { at: 0, label: 'おすしやさんの カウンター。さかなが のる', sound: 'pop' },
    { at: ENTER, label: 'すしやさんが やってくる' },
    { at: TURN + 0.3, label: '「どうやって さばこう?」' },
    { at: CUT1, label: 'ほうちょう で すっと きる', sound: 'pop' },
    { at: CUT2, label: 'せぼねに そって すーっと' },
    { at: LIFT, label: '身を おさらへ。ほねは のこる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '別 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
