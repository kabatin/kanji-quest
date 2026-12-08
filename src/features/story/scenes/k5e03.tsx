/*
 * 布(ぬの): せんたくした ぬのを、てで ぱっと ひろげて、ものほしざおに かける。
 *
 * ほね(画と絵の対応)
 *   2画目(一)  … ものほしざお(よこに わたした たけ)
 *   3画目(丨)  … ぬの の ひだりはし
 *   4画目      … ぬの の まわり(みぎはし と した)
 *   5画目(丨)  … ぬの の まんなかの おりめ
 *   1画目(ノ)  … (人の 手の しるし。絵には とくに 作らず、字の画は <Ink> が書く)
 *
 * ながれ
 *   くもり空。おかあさんが ぬれた ぬのを だいて、こまった顔で あるいてくる
 *   → ざおの したで ぬのを たかく さしあげる
 *   → 「ぱっ」と ひろげて ざおに かける。そのとき お日さまが 顔を出す
 *   → ぬのが 風に ゆれて、しずくが おちる。おかあさんは にっこり
 *   → ほね が ひかって、絵が うすくなり、字「布」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixLimb, PALETTE, Person, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '布'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.4
/** ぬのを さしあげる */
const LIFT = 2.6
/** 「ぱっ」と ひろげる */
const SPREAD = 3.5
/** 手を はなして よろこぶ */
const HAPPY = 4.5
const INK = 6.4
const DONE = 9.4
const DURATION = 10

const GROUND = 96
const WOMAN_X = 22
const HEIGHT = 58
/** ざお(2画目)の たかさ と、ぬの の かかる はし */
const POLE_Y = 28.5
const CLOTH_LEFT = 37
const CLOTH_RIGHT = 82
const CLOTH_BOTTOM = 84
/** さしあげた 手先(ざお の すぐ した、ぬの の ひだりはし) */
const HANDS: readonly [number, number] = [34, 32]

const CLOTH = '#9fd0f2'
const CLOTH_SHADE = '#7fb9e6'
const CLOTH_WET = '#7aaed6'
const POLE = '#c9a06a'

/** ざお と 2本の はしら。したから のびる */
function Pole({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <>
      <Layer scaleY={grow} origin={[54, GROUND]}>
        <rect x="12.4" y="27" width="3.4" height="70" rx="1.2" fill={PALETTE.bark} />
        <rect x="93.4" y="27" width="3.4" height="70" rx="1.2" fill={PALETTE.bark} />
      </Layer>
      <Layer opacity={span(t, 0.3, 0.7)} scaleX={0.4 + 0.6 * span(t, 0.3, 0.9, backOut)} origin={[54, POLE_Y]}>
        <Bone char={CHAR} n={2} color={POLE} width={3.2} />
      </Layer>
    </>
  )
}

/** ぬれた ぬの の たば(だいて はこぶ) */
function Bundle({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <path d={`M${x - 6} ${y + 3} Q${x - 7} ${y - 4} ${x - 1} ${y - 5} Q${x + 6} ${y - 6} ${x + 6.4} ${y + 1} Q${x + 6.6} ${y + 5} ${x} ${y + 5} Z`} fill={CLOTH_WET} />
      <path d={`M${x - 4} ${y - 1} q3 -2 6 0 M${x - 3} ${y + 2} q3 -2 6 0`} fill="none" stroke={CLOTH} strokeWidth="1.1" strokeLinecap="round" />
    </g>
  )
}

/** ざおに かかった ぬの。ひろがって から 風に ゆれる。ぬれている あいだは こい色 */
function Cloth({ t }: SceneProps) {
  const open = span(t, SPREAD, SPREAD + 0.55, backOut)
  if (open <= 0) return null
  const dry = span(t, HAPPY, INK - 0.4)
  const sway = wave(t, 2.1) * 1.4 * span(t, SPREAD + 0.6, SPREAD + 1.2)
  const w = CLOTH_RIGHT - CLOTH_LEFT
  const mid = CLOTH_LEFT + w / 2
  const bottom = CLOTH_BOTTOM
  const wave1 = sway
  // ひだりはし(3画目)・みぎはし(4画目)・おりめ(5画目) に そろえた おおきな ぬの
  const body = `M${CLOTH_LEFT} ${POLE_Y - 1.5} L${CLOTH_RIGHT} ${POLE_Y - 1.5} L${CLOTH_RIGHT + wave1 * 0.4} ${bottom - 3} Q${CLOTH_RIGHT - w / 4} ${bottom + 2 + wave1} ${mid} ${bottom - 1} Q${CLOTH_LEFT + w / 4} ${bottom - 4 - wave1} ${CLOTH_LEFT - wave1 * 0.4} ${bottom - 1} Z`
  return (
    <Layer scaleX={Math.max(0.05, open)} scaleY={Math.max(0.05, mix(t, SPREAD, SPREAD + 0.55, 0.3, 1, backOut))} origin={[CLOTH_LEFT, POLE_Y]}>
      <path d={body} fill={dry < 0.5 ? CLOTH_WET : CLOTH} />
      <path d={body} fill={CLOTH} opacity={dry} />
      {/* まんなかの おりめ と、右の かげ */}
      <path d={`M${mid} ${POLE_Y + 2} L${mid + wave1 * 0.2} ${bottom - 2}`} stroke={CLOTH_SHADE} strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d={`M${CLOTH_RIGHT - 6} ${POLE_Y + 3} L${CLOTH_RIGHT - 6 + wave1 * 0.3} ${bottom - 5}`} stroke={CLOTH_SHADE} strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.7" />
      {/* ざおに かかった ところ */}
      <rect x={CLOTH_LEFT} y={POLE_Y - 2.6} width={w} height="3.6" rx="1.6" fill={CLOTH_SHADE} />
    </Layer>
  )
}

/** ぬれた ぬのから ぽたぽた しずく。かわくと とまる */
function Drips({ t }: SceneProps) {
  const show = during(t, SPREAD + 0.5, HAPPY + 1.4, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.water}>
      {[0, 0.5, 0.85].map((offset, i) => {
        const p = ((t - SPREAD + offset) % 1) / 1
        const x = CLOTH_LEFT + 8 + i * 15
        return <path key={offset} d={`M${x} ${CLOTH_BOTTOM - 1 + p * (96 - CLOTH_BOTTOM)} q1.1 1.8 0 2.6 q-1.1 -0.8 0 -2.6 Z`} opacity={1 - p * 0.5} />
      })}
    </g>
  )
}

/** 「ぱっ」の ひろがる すじ。ぬのの まわりに 3本 */
function Pop({ t }: SceneProps) {
  const show = during(t, SPREAD, SPREAD + 0.5, 0.1)
  if (show <= 0) return null
  const p = span(t, SPREAD, SPREAD + 0.5, easeOut)
  return (
    <g opacity={show} stroke="#f0a43c" strokeWidth="1.2" strokeLinecap="round" fill="none">
      <path d={`M${CLOTH_LEFT - 3 - p * 3} ${POLE_Y + 10} l${-3 - p * 2} -1.5`} />
      <path d={`M${CLOTH_LEFT - 2 - p * 3} ${POLE_Y + 16} l${-3.4 - p * 2} 1`} />
      <path d={`M${CLOTH_LEFT - 2} ${POLE_Y - 6 - p * 3} l-1.5 ${-3 - p * 2}`} />
    </g>
  )
}

/** 主役の おかあさん。あるいて きて、ぬのを かける */
function womanAt(t: number): Placement & { readonly face: Expression; readonly bundle: readonly [number, number] | null } {
  const w = walk(t, { from: -20, to: WOMAN_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 10 })
  const base: Placement = { ...w, y: GROUND, build: 'adult', height: HEIGHT }
  const hold = holdPose(base, 'chest', 11)
  const lift = span(t, LIFT, LIFT + 0.8, easeInOut)
  const joy = span(t, HAPPY, HAPPY + 0.4)
  // さしあげる: だいた うで から 手先を ざお の したへ。広げた あと 手を はなす
  const release = span(t, HAPPY - 0.2, HAPPY + 0.5, easeInOut)
  const holdR = hold.pose.rightArm ?? { swing: 20, bend: 40 }
  const holdL = hold.pose.leftArm ?? { swing: 20, bend: 40 }
  const rest = { swing: 4, bend: 8 }
  const cheer = { swing: 150 + wave(t, 0.5) * 8, bend: 20 + wave(t, 0.5) * 10 }
  const rightArm = t < HAPPY - 0.2 ? mixLimb(holdR, { to: HANDS }, lift) : mixLimb(mixLimb({ to: HANDS }, rest, release), cheer, joy)
  const leftArm = t < HAPPY - 0.2 ? mixLimb(holdL, { to: HANDS }, lift) : mixLimb({ to: HANDS }, rest, release)
  const walking = t < ARRIVE
  const pose: PersonPose = { ...(walking ? { ...w.pose, ...hold.pose } : {}), rightArm, leftArm, head: mix(t, LIFT, LIFT + 0.8, 0, -10, easeInOut) * (1 - joy), torso: -4 * lift * (1 - joy) }
  const face: Expression = t < SPREAD - 0.1 ? 'worried' : t < HAPPY ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - HAPPY, 0.6)) * 2 * during(t, HAPPY + 0.2, INK - 0.3, 0.2)
  const bundle: readonly [number, number] | null =
    t >= SPREAD + 0.12 ? null : [mix(t, LIFT, LIFT + 0.8, hold.at[0], HANDS[0] + 1, easeInOut), mix(t, LIFT, LIFT + 0.8, hold.at[1], HANDS[1] - 2, easeInOut)]
  return { ...base, lift: hop, pose, face, bundle }
}

/** 風で ふんわり とんでくる 小鳥。右の はしらに とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, HAPPY + 0.2, HAPPY + 1.2, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={125 - arrive * 28.4} y={6 + arrive * 17 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const woman = womanAt(t)
  const { bundle, ...person } = woman
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={mix(t, SPREAD - 0.4, SPREAD + 1.2, 1, 0)} />
        <Pole t={t} />
        <Cloth t={t} />
        <Pop t={t} />
        <Drips t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={LOOKS.woman} held={bundle ? <Bundle x={bundle[0]} y={bundle[1]} /> : undefined} />
        </Layer>
        <Songbird t={t} />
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
    { at: 0, label: 'ものほしざおが たつ', sound: 'pop' },
    { at: WALK, label: 'ぬれた ぬのを だいて あるいてくる' },
    { at: LIFT, label: 'ざおの したで さしあげる' },
    { at: SPREAD, label: '手で ぱっと ひろげて ざおに かける', sound: 'pop' },
    { at: HAPPY, label: 'お日さまが 出て にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '布 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
