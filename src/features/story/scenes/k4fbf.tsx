/*
 * 便(べんり): おもい はこを、くふうして なおした。タイヤを つけたら らくらく。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … はこを おす 人。あたま から どう・あし(2画目 が 人の 立つ ところ)
 *   3〜7画目      … 大きな はこ(うえの ふた・かべ・なかの いた)。「なおす」ものの 中心
 *   8・9画目(更の 下) … はこの 下に つけた タイヤ と、すすむ みち(ななめの 線 は タイヤが ころがる さき)
 *   (はこ は 画より 少し 下に 立つ。字の画と ぴったりは 重ならない。だいたい 同じ 場所・むき)
 *
 * ながれ
 *   おとこの人が あるいてきて、おもい はこを おす → うごかない(あせ・ためいき)
 *   → 左はしの タイヤに 気づく → とりに いって かかえて もどる
 *   → はこの 下に タイヤを つける(1つ は ころがして) → はこが ふわっと うく
 *   → おすと すいすい すすむ(にこにこ) → ほね が ひかって、絵が うすくなり、字「便」が のこる
 *
 * 人は Person(あるきは walk、ふりむきは turnAround、しゃがむのは posture('squat'))。
 * はこ・タイヤ は 1回きりの 物なので、ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, holdPose, LOOKS, Notice, PALETTE, Person, posture, shade, Sigh, Sweat, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '便'

/** くぎり の時間(秒) */
const ENTER = 0.1
const PUSH = 1.2
const GIVE_UP = 2.7
const NOTICE = 3.2
const GO_FROM = 3.6
const GO_TO = 4.2
const GRAB = 4.7
const BACK_FROM = 5.0
const BACK_TO = 5.6
const FIX = 5.7
const ROLL_END = 6.7
const RISE = 6.7
const EASY_FROM = 7.3
const EASY_TO = 8.5
const INK = 8.8
const DONE = 11.2
const DURATION = 12

const GROUND = 98
/** 人(こし)の x。はこの 左はしから この ぶん はなれて 立つ */
const STAND_X = 28
const REACH = 14
const PERSON_HEIGHT = 58
/** はこ の 大きさ。ゆか(地面)に ぺたんと のっている とき の 下の y */
const BOX_W = 42
const BOX_H = 38
const BOX_FLOOR = 94
const LIFT = 7
/** タイヤ の はんけい と、地面 に つく ところ */
const TIRE_R = 7.5
const TIRE_Y = 95 - TIRE_R
/** タイヤの やま(左はし) */
const PILE_X = 10

/** 人の はこを おす 手の 高さ */
const PUSH_Y = 72

type Wheel = { readonly x: number; readonly rot: number }

function Tire({ x, y, rot = 0, r = TIRE_R }: { readonly x: number; readonly y: number; readonly rot?: number; readonly r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#3b3b44" />
      <circle r={r * 0.66} fill="#4a4a55" />
      <circle r={r * 0.5} fill="#cfd3da" />
      <g transform={`rotate(${rot})`} stroke="#8e939c" strokeWidth="0.9" strokeLinecap="round">
        <line x1={-r * 0.46} y1="0" x2={r * 0.46} y2="0" />
        <line x1="0" y1={-r * 0.46} x2="0" y2={r * 0.46} />
      </g>
      <circle r={r * 0.14} fill="#8e939c" />
    </g>
  )
}

/** 大きな 木の はこ */
function Crate({ x, y }: { readonly x: number; readonly y: number }) {
  const wood = '#cf9e5f'
  const dark = shade(wood, 0.2)
  const band = shade(wood, 0.35)
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width={BOX_W} height={BOX_H} rx="2" fill={wood} />
      <rect x="0" y={BOX_H - 4} width={BOX_W} height="4" rx="1.5" fill={dark} />
      <path d={`M0 ${BOX_H * 0.34} H${BOX_W} M0 ${BOX_H * 0.67} H${BOX_W}`} stroke={dark} strokeWidth="0.9" fill="none" />
      <rect x="3" y="0" width="4.2" height={BOX_H} fill={band} />
      <rect x={BOX_W - 7.2} y="0" width="4.2" height={BOX_H} fill={band} />
      <path d={`M7.2 3 L${BOX_W - 7.2} ${BOX_H - 4} M7.2 ${BOX_H - 4} L${BOX_W - 7.2} 3`} stroke={dark} strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.75" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)

  // ---- 人の うごき ----
  const w1 = walk(t, { from: -16, to: STAND_X, start: ENTER, end: PUSH - 0.1, build: 'adult', height: PERSON_HEIGHT, armSwing: 16 })
  const wGo = walk(t, { from: STAND_X, to: PILE_X + 10, start: GO_FROM, end: GO_TO, build: 'adult', height: PERSON_HEIGHT, armSwing: 16 })
  const wBack = walk(t, { from: PILE_X + 10, to: STAND_X, start: BACK_FROM, end: BACK_TO, build: 'adult', height: PERSON_HEIGHT, armSwing: 8 })
  const wPush = walk(t, { from: STAND_X, to: STAND_X + 10, start: EASY_FROM, end: EASY_TO, build: 'adult', height: PERSON_HEIGHT, armSwing: 10 })

  // 人の x(こし)。はこは これに くっついて すすむ
  const personX = t < GO_FROM ? w1.x : t < BACK_FROM ? wGo.x : t < EASY_FROM ? wBack.x : wPush.x
  const boxLeft = STAND_X + REACH + (t >= EASY_FROM ? wPush.x - STAND_X : 0)

  const rise = LIFT * backOut(span(t, RISE, RISE + 0.4))
  const pushing = t >= PUSH && t < GIVE_UP
  const wobble = pushing ? wave(t, 0.45) * 0.45 : 0
  const boxTop = BOX_FLOOR - BOX_H - rise
  const handY = PUSH_Y - rise * 0.5
  const hands = { to: [boxLeft + 0.6 + wobble, handY] as [number, number] }

  const phase = t < PUSH ? 'walkIn' : t < GIVE_UP ? 'push' : t < GO_FROM ? 'idea' : t < GRAB - 0.3 ? 'go' : t < BACK_FROM - 0.3 ? 'grab' : t < BACK_TO ? 'back' : t < FIX + 0.1 ? 'turnBack' : t < ROLL_END ? 'fix' : t < EASY_FROM ? 'stand' : 'easy'

  // 向き
  let person: PersonProps = { x: personX, y: GROUND, build: 'adult', height: PERSON_HEIGHT, facing: 'right', look: LOOKS.man, face: 'normal', pose: {} }
  if (phase === 'walkIn') person = { ...person, ...w1, y: GROUND, face: 'normal', pose: { ...w1.pose, torso: 4 } }
  else if (phase === 'push') {
    const k = span(t, PUSH, PUSH + 0.3)
    const strain = wave(t, 0.6) * 0.5 + 0.5
    person = { ...person, face: 'strain', lean: -(10 + strain * 4) * k, pose: { leftArm: hands, rightArm: hands, torso: 14 * k, head: 0, leftLeg: { swing: 28, bend: 0 }, rightLeg: { swing: -6, bend: 0 } } }
  } else if (phase === 'idea') {
    const slump = span(t, GIVE_UP, GIVE_UP + 0.3)
    const turn = turnAround(t, NOTICE, 'right', 'left')
    person = { ...person, ...(t >= NOTICE ? turn : {}), face: t < NOTICE ? 'sad' : 'surprised', pose: { leftArm: { swing: 4, bend: 8 }, rightArm: { swing: 4, bend: 8 }, torso: 8 * slump * (t < NOTICE ? 1 : 0), head: t < NOTICE ? 14 * slump : 0 } }
  } else if (phase === 'go') {
    person = { ...person, ...wGo, y: GROUND, face: 'smile', pose: { ...wGo.pose, torso: 2 } }
  } else if (phase === 'grab') {
    const pile = { to: [PILE_X + 1, 88] as [number, number] }
    person = { ...person, x: PILE_X + 10, facing: 'left', face: 'smile', pose: { ...posture('squat', 'left'), leftArm: pile, rightArm: pile } }
  } else if (phase === 'back') {
    const hold = holdPose({ ...wBack, y: GROUND, build: 'adult', height: PERSON_HEIGHT, pose: wBack.pose }, 'chest', 12)
    const turn = turnAround(t, GRAB + 0.0, 'left', 'right')
    person = { ...person, ...wBack, ...(t < BACK_FROM ? turn : {}), y: GROUND, face: 'smile', pose: { ...wBack.pose, ...hold.pose }, held: <TireStack x={hold.at[0]} y={hold.at[1]} /> }
  } else if (phase === 'turnBack') {
    const hold = holdPose({ x: STAND_X, y: GROUND, facing: 'right', build: 'adult', height: PERSON_HEIGHT, pose: {} }, 'chest', 12)
    const sq = span(t, BACK_TO, FIX + 0.1, easeInOut)
    person = { ...person, x: STAND_X, face: 'smile', pose: { ...hold.pose }, held: sq < 1 ? <TireStack x={hold.at[0]} y={hold.at[1]} /> : undefined }
  } else if (phase === 'fix') {
    const target = { to: [STAND_X + 11, 90] as [number, number] }
    person = { ...person, x: STAND_X, face: 'smile', pose: { ...posture('squat', 'right'), leftArm: target, rightArm: target } }
  } else if (phase === 'stand') {
    const up = span(t, ROLL_END, EASY_FROM)
    person = { ...person, x: STAND_X, face: 'joy', pose: { leftArm: mixHand(up, hands.to), rightArm: mixHand(up, hands.to) } }
  } else {
    person = { ...person, ...wPush, y: GROUND, face: 'joy', pose: { ...wPush.pose, leftArm: hands, rightArm: hands, torso: 6 } }
  }

  // ---- タイヤ ----
  const travel = t >= EASY_FROM ? wPush.x - STAND_X : 0
  const rollRot = ((t >= EASY_FROM ? travel : 0) / TIRE_R) * (180 / Math.PI)
  const attachedA = boxLeft + 9
  const attachedB = boxLeft + BOX_W - 9
  const wheelAState = wheelA(t, attachedA)
  const wheelBState = wheelB(t, attachedB, attachedA)
  const pileShown = t < GRAB
  const head = [personX, GROUND - PERSON_HEIGHT]

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* タイヤ の やま(左はし) */}
        {pileShown ? (
          <g opacity={span(t, 0.1, 0.5)}>
            <Tire x={PILE_X + 3} y={TIRE_Y - 0.5} rot={10} />
            <Tire x={PILE_X - 3} y={TIRE_Y} rot={50} />
          </g>
        ) : null}
        <g opacity={span(t, 0, 0.5)}>
          <ellipse cx={boxLeft + BOX_W / 2} cy="97" rx="25" ry="2.4" fill="#000000" opacity="0.12" />
          <Layer scale={0.7 + 0.3 * backOut(span(t, 0, 0.6))} origin={[boxLeft + BOX_W / 2, 96]}>
            <Crate x={boxLeft + wobble} y={boxTop} />
          </Layer>
        </g>
        {wheelAState.show ? <Tire x={wheelAState.x} y={TIRE_Y} rot={wheelAState.rot + rollRot} /> : null}
        {wheelBState.show ? <Tire x={wheelBState.x} y={TIRE_Y} rot={wheelBState.rot + rollRot} /> : null}
        <Person {...person} />
        <Sweat t={t} x={person.x - 6} y={head[1] + 4} show={during(t, PUSH + 0.4, GIVE_UP, 0.2)} />
        <Sigh x={person.x + 4} y={head[1] + 10} p={span(t, GIVE_UP, NOTICE, easeOut)} show={during(t, GIVE_UP, NOTICE, 0.1)} dir={1} />
        <Notice x={person.x - 2} y={head[1] - 8} r={4} show={during(t, NOTICE, GO_FROM + 0.1, 0.1)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

function mixHand(k: number, to: readonly [number, number]) {
  return { to: [to[0], to[1] - (1 - k) * 8] as [number, number] }
}

/** かかえて いる タイヤ 2こ(かさねて) */
function TireStack({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <Tire x={x + 2.5} y={y} r={6} rot={20} />
      <Tire x={x - 1.5} y={y + 0.5} r={6} rot={60} />
    </g>
  )
}

/** 1つめ の タイヤ: 手から はなれて、はこの 左はしの 下へ ころがる */
function wheelA(t: number, goal: number): Wheel & { readonly show: boolean } {
  const p = span(t, FIX, FIX + 0.6, easeOut)
  const from = STAND_X + 9
  return { show: t >= FIX, x: from + (goal - from) * p, rot: (goal - from) * p / TIRE_R * (180 / Math.PI) }
}

/** 2つめ の タイヤ: ころがして、はこの 右はしの 下へ */
function wheelB(t: number, goal: number, passed: number): Wheel & { readonly show: boolean } {
  const start = FIX + 0.4
  const p = span(t, start, ROLL_END, easeOut)
  const from = STAND_X + 12
  void passed
  return { show: t >= start, x: from + (goal - from) * p, rot: (goal - from) * p / TIRE_R * (180 / Math.PI) }
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おもい はこ', sound: 'pop' },
    { at: PUSH, label: 'おしても うごかない' },
    { at: NOTICE, label: 'タイヤに 気づく', sound: 'pop' },
    { at: FIX, label: 'タイヤを つけて なおす', sound: 'pop' },
    { at: EASY_FROM, label: 'らくらく すすむ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '便 の できあがり', sound: 'ok' },
  ],
  Scene,
}

void mix
void PALETTE
export default scene
