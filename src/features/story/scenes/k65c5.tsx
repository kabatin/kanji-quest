/*
 * 旅(たび): はたを もった ひとに ついて、みんなで ならんで とおくへ でかける。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)      … はたの さお(上の ほう)
 *   2画目(一)      … はたの ぬの(さおから 横に ひらひら のびる)
 *   3〜6画目        … ぬの と その ひだ(はた ぜんたい。ぬのは 絵では 1まい)
 *   7〜10画目(从)  … はたの あとに ならぶ ひとびと(まんなかの 子の からだ = 8画目)
 *   (はたは 字の 左がわ、ならぶ 子どもは 字の 右がわ。「だいたい 同じ 場所・同じ 向き」)
 *
 * ながれ
 *   はたを もった ひとが とおくへ あるいていく。うしろの 子は ひとり おくれて ふあん
 *   → はたの ひとが 立ちどまって ふりむき「おいで」と よぶ → 子は いそぎあしで おいつき、ともだちも くわわる
 *   → みんな ならんで、また とおくへ むかう → ほね が ひかって、絵が うすくなり、字「旅」が のこる
 */
import { during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, Person, personRig, Sweat, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '旅'

/** くぎり の時間(秒) */
const LEAD_START = 0.5
/** はたの ひとが 立ちどまる */
const STOP = 3.6
/** 立ちどまって ふりむき、よぶ */
const CALL = 3.9
/** 子が いそぎあしで 追いかける */
const HURRY = 4.0
/** 子が おいつく */
const JOIN = 5.2
/** みんな そろって とおくへ むきなおる */
const FACE_AWAY = 5.9
const INK = 6.6
const DONE = 9.7
const DURATION = 10.3

const LEAD_X = 35
const KID_X = 63
const FRIEND_X = 88
const GROUND = 96
/** はたの さお の てっぺん と 手の たかさ */
const POLE_TOP = 14
const HAND_Y = 62
const HEIGHT_ADULT = 58
const HEIGHT_CHILD = 44

const POLE = '#8c5b3c'
const CLOTH = '#e8594f'
const CLOTH_DARK = '#c23f3a'

/** はた(さお と ぬの)。ぬのは 風に ひらひら。うしろから 風が ふいて、ぬのは 左へ なびく */
function Flag({ t, x }: { readonly t: number; readonly x: number }) {
  const flutter = (k: number) => wave(t + k, 1.1) * 1.6
  const len = 22
  const top = 17
  const bottom = 32
  const tip = x - len
  return (
    <g>
      <line x1={x} y1={POLE_TOP + 1} x2={x} y2={92} stroke={POLE} strokeWidth="1.7" strokeLinecap="round" />
      <circle cx={x} cy={POLE_TOP} r="1.7" fill="#ffd24a" />
      <path
        d={`M${x} ${top} Q${x - len * 0.5} ${top - 2 + flutter(0)} ${tip} ${top + 1 + flutter(0.4)} L${tip + 1} ${bottom + 1 + flutter(0.4)} Q${x - len * 0.5} ${bottom + 2 - flutter(0.2)} ${x} ${bottom} Z`}
        fill={CLOTH}
      />
      <path d={`M${x} ${top + 7} Q${x - len * 0.5} ${top + 5 + flutter(0.2)} ${tip + 1} ${top + 8 + flutter(0.4)}`} fill="none" stroke={CLOTH_DARK} strokeWidth="1.1" strokeLinecap="round" />
    </g>
  )
}

/** はたの ひと(おとな)。とおくから あるいてきて 立ちどまり、ふりむいて 「おいで」と よび、また むきなおる */
function leaderAt(t: number): { readonly place: Placement; readonly face: Expression; readonly poleX: number } {
  const w = walk(t, { from: 135, to: LEAD_X, start: LEAD_START, end: STOP, build: 'adult', height: HEIGHT_ADULT, step: HEIGHT_ADULT * 0.4, armSwing: 18 })
  const turn = t < STOP ? { facing: w.facing } : t < FACE_AWAY ? turnAround(t, STOP, 'left', 'right') : turnAround(t, FACE_AWAY, 'right', 'left')
  const facing = turn.facing
  const poleX = w.x + (facing === 'left' ? -5 : 5)
  const poleArm = facing === 'left' ? 'rightArm' : 'leftArm'
  const freeArm = facing === 'left' ? 'leftArm' : 'rightArm'
  // よぶ ときは あいてのうで を 上げて 手まねき。ほかは たらす
  const call = span(t, CALL, CALL + 0.35, easeOut) * (1 - span(t, JOIN + 0.3, JOIN + 0.7))
  const beckon = { swing: 8 + 105 * call, bend: 12 + 24 * call + wave(t, 0.5) * 18 * call }
  const base: PersonPose = t < STOP ? w.pose : {}
  const pose: PersonPose = { ...base, [poleArm]: { to: [poleX, HAND_Y] }, [freeArm]: t < STOP ? base[freeArm] : beckon }
  const face: Expression = t < STOP ? 'normal' : t < JOIN ? 'joy' : 'smile'
  return { place: { ...w, ...turn, y: GROUND, pose }, face, poleX }
}

/** 主役の 子。はじめは ひとり おくれて ふあん → よばれて いそぎあしで おいつき、うれしい */
function kidAt(t: number) {
  const slow = walk(t, { from: 150, to: 100, start: 1.2, end: 3.8, build: 'child', height: HEIGHT_CHILD, step: 9, armSwing: 8 })
  const fast = walk(t, { from: 100, to: KID_X, start: HURRY, end: JOIN, build: 'child', height: HEIGHT_CHILD, step: HEIGHT_CHILD * 0.46, armSwing: 30 })
  const w = t < HURRY ? slow : fast
  const face: Expression = t < 3.8 ? 'worried' : t < 4.4 ? 'surprised' : t < JOIN ? 'smile' : 'joy'
  const hop = Math.abs(wave(t - JOIN, 0.5)) * 2.2 * during(t, JOIN + 0.1, FACE_AWAY - 0.1, 0.1)
  const place: Placement = { ...w, y: GROUND + 1, lift: hop }
  return { place, face }
}

/** 「おーい」の こえ。はたの ひとの くちの まえ、ひろがる すじ */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, CALL + 0.1, JOIN, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - CALL + offset) % 1) / 1
        return <path key={offset} d={`M${x + p * 8} ${y - 3 - p * 1.4} Q${x + 2 + p * 8} ${y} ${x + p * 8} ${y + 3 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** そらを とぶ 小鳥(とおくへ いく こころ) */
function FlyingBird({ t }: SceneProps) {
  const p = span(t, 0.2, 6.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={120 - p * 135} y={6 + Math.sin(p * 9) * 1.5} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const lead = leaderAt(t)
  const kid = kidAt(t)
  const friend = walk(t, { from: 175, to: FRIEND_X, start: 2.0, end: 5.6, build: 'child', height: HEIGHT_CHILD, step: HEIGHT_CHILD * 0.4 })
  const friendFace: Expression = t < 5.6 ? 'normal' : 'smile'
  const kidHead = personRig({ ...kid.place, build: 'child', height: HEIGHT_CHILD }).world.head
  const leadHead = personRig({ ...lead.place, build: 'adult', height: HEIGHT_ADULT }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <FlyingBird t={t} />
        <Person {...friend} y={GROUND + 2} look={{ ...LOOKS.girl }} face={friendFace} />
        <Person {...kid.place} look={{ ...LOOKS.boy }} face={kid.face} />
        <Sweat t={t} x={kidHead[0] + 5} y={kidHead[1] - 6} show={during(t, 2.4, 3.8, 0.2)} />
        <Person {...lead.place} look={{ ...LOOKS.man, hat: 'cap' }} face={lead.face} />
        <Flag t={t} x={lead.poleX} />
        <Voice t={t} x={leadHead[0] + 7} y={leadHead[1]} />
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
    { at: 0, label: 'はたを もった ひとが あるいていく', sound: 'pop' },
    { at: 2.4, label: 'うしろの 子は おくれて ふあん' },
    { at: CALL, label: '立ちどまって「おいで」と よぶ', sound: 'pop' },
    { at: JOIN, label: 'おいついて、みんなで ならぶ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '旅 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
