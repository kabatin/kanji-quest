/*
 * 優(やさしい): ころんで しんぱいそうな ともだちの そばへ、人が そっと よりそって こえを かける。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻)   … よりそう 人(おとな)。1画目は かた から のばした うで の むき、2画目は どう と あし
 *   3〜9画目        … ともだち の あたまの 上に うかぶ「しんぱい」の くも(頁の 上の ぶぶん)
 *   10画目          … ともだち の あたま と かた の あたり
 *   11〜14画目      … ともだち の むね(しんぱい する 心)
 *   15〜17画目      … ともだち の 足(さいごに 立ちあがった 足)
 *
 * ながれ
 *   男の子が かけてきて、石に つまずいて ころぶ → すわって しょんぼり(しんぱい の くもが うかぶ)
 *   → 通りかかった 人が 気づいて かけよる → ひざを ついて そっと よりそい、こえを かける(ハート)
 *   → くもが はれて 男の子が にっこり → てを とって 立ちあがる
 *   → ほね が ひかって、絵が うすくなり、字「優」が のこる
 *
 * 人は Person。かけるのは run、あるくのは walk、すわる・ひざを つく は posture。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Hearts, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Rock, run, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '優'

/** くぎり の時間(秒) */
const TRIP = 1.45
const SIT = 2.2
const WALK_FROM = 2.5
const WALK_TO = 4.1
const KNEEL = 4.3
const TALK = 5.0
const RISE = 6.8
const INK = 7.8
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
const ROCK_X = 74
/** ころんで すわる ところ と、立ちあがった ところ */
const SIT_X = 68
const STAND_X = 52
/** 人が ひざを つく ところ と、立ちあがった ところ */
const KNEEL_X = 40
const HELPER_X = 31
/** にぎった 手の ところ(2人の まんなか) */
const HANDS: readonly [number, number] = [41.5, 70]
const CHILD_H = 44
const HELPER_H = 58

const HANG: PersonPose = { leftArm: { swing: 3, bend: 8 }, rightArm: { swing: 3, bend: 8 } }
/** つまずいて まえへ のめる かっこう(左むき: + が まえ) */
const STUMBLE: PersonPose = {
  leftArm: { swing: 80, bend: 14 },
  rightArm: { swing: 62, bend: 18 },
  leftLeg: { swing: -34, bend: 30 },
  rightLeg: { swing: 36, bend: 6 },
  torso: 34,
  head: 10,
}
const SIT_POSE: PersonPose = { ...posture('sitFloor', 'left'), torso: 8, head: 14 }
const KNEEL_POSE: PersonPose = { ...posture('kneel', 'right'), torso: 12 }

/** 男の子 の場所と かっこう */
function childAt(t: number) {
  const dash = run(t, { from: 132, to: 40, start: 0.15, end: 2.6, build: 'child', height: CHILD_H })
  const faceOf = (): 'joy' | 'surprised' | 'cry' | 'worried' | 'normal' | 'smile' => {
    if (t < TRIP) return 'joy'
    if (t < KNEEL + 0.4) return t < SIT ? 'surprised' : 'cry'
    if (t < TALK + 0.9) return 'worried'
    if (t < TALK + 1.5) return 'normal'
    return 'smile'
  }
  const face = faceOf()
  if (t < TRIP) return { ...dash, y: GROUND, face }
  const tripX = run(TRIP, { from: 132, to: 40, start: 0.15, end: 2.6, build: 'child', height: CHILD_H }).x
  const tripPose = run(TRIP, { from: 132, to: 40, start: 0.15, end: 2.6, build: 'child', height: CHILD_H }).pose
  const common = { facing: 'left', build: 'child', height: CHILD_H, y: GROUND, face } as const
  if (t < SIT) {
    // のめって、ずざっと すべる
    const k = span(t, TRIP, SIT, easeOut)
    return { ...common, x: tripX + (SIT_X - tripX) * k, pose: mixPose(tripPose, STUMBLE, span(t, TRIP, TRIP + 0.3)), lift: 0 }
  }
  if (t < RISE) {
    const settle = mixPose(STUMBLE, SIT_POSE, span(t, SIT, SIT + 0.5, easeInOut))
    const shrug = t >= SIT + 0.5 && t < KNEEL + 0.4 ? wave(t, 0.5) * 1.5 : 0
    // よりそわれて ほっと、うつむきが ゆるむ
    const eased = span(t, TALK, TALK + 1.2)
    return { ...common, x: SIT_X, pose: { ...settle, head: (settle.head ?? 0) - eased * 14 + shrug, torso: (settle.torso ?? 0) - eased * 6 }, lift: 0 }
  }
  // 手を とって 立ちあがる
  const k = span(t, RISE, RISE + 0.9, easeInOut)
  const hand = k > 0.4 ? mixLimb({ swing: 70, bend: 20 }, { to: HANDS }, span(k, 0.4, 1)) : { swing: 70, bend: 20 }
  const standing: PersonPose = { ...HANG, rightArm: hand, head: -4 }
  return { ...common, x: SIT_X + (STAND_X - SIT_X) * k, pose: mixPose({ ...SIT_POSE, rightArm: { swing: 70, bend: 20 } }, standing, k), lift: 0 }
}

/** よりそう 人(おとな)の 場所と かっこう */
function helperAt(t: number, childHead: readonly [number, number]) {
  const common = { facing: 'right', build: 'adult', height: HELPER_H, y: GROUND } as const
  if (t < WALK_TO) {
    const w = walk(t, { from: -22, to: KNEEL_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: HELPER_H, step: 22 })
    // 気づいた しゅんかん から いそぎ足
    return { ...w, y: GROUND, face: 'worried' as const }
  }
  const down = span(t, KNEEL, KNEEL + 0.6, easeInOut)
  const target: readonly [number, number] = [childHead[0] - 3, childHead[1] + 9]
  const reach = span(t, KNEEL + 0.5, TALK, easeInOut)
  const nod = t >= TALK && t < RISE ? wave(t, 1.4) * 2.5 : 0
  if (t < RISE) {
    const bent = mixPose({}, KNEEL_POSE, down)
    const pose: PersonPose = { ...bent, leftArm: mixLimb({ swing: 3, bend: 8 }, { to: target }, reach), head: (bent.head ?? 0) + nod }
    return { ...common, x: KNEEL_X, pose, face: t < TALK + 0.6 ? ('worried' as const) : ('smile' as const) }
  }
  const k = span(t, RISE, RISE + 0.9, easeInOut)
  const arm = mixLimb({ to: target }, { to: HANDS }, k)
  const pose: PersonPose = { ...mixPose(KNEEL_POSE, {}, k), leftArm: arm }
  return { ...common, x: KNEEL_X + (HELPER_X - KNEEL_X) * k, pose, face: 'smile' as const }
}

/** しんぱい の くも: ともだち の あたまの 上に うかぶ。なぐさめられると ちいさく、うすく なる */
function WorryCloud({ t }: SceneProps) {
  const grow = Math.max(0, backOut(span(t, SIT + 0.1, SIT + 0.9)))
  const clear = span(t, TALK + 0.6, TALK + 1.8, easeInOut)
  const size = grow * (1 - clear * 0.55)
  if (size <= 0.01) return null
  const bob = wave(t, 2.6) * 0.8
  const tone = clear > 0.5 ? '#c9d3e0' : '#9aa6bb'
  const dark = clear > 0.5 ? '#aebbd0' : '#7d8aa3'
  return (
    <g transform={`translate(64 ${27 + bob}) scale(${size.toFixed(3)}) translate(-64 -27)`} opacity={0.95 - clear * 0.25}>
      <ellipse cx="64" cy="36" rx="19" ry="4.4" fill={dark} />
      <circle cx="52" cy="29" r="9" fill={tone} />
      <circle cx="64" cy="23" r="12" fill={tone} />
      <circle cx="77" cy="29" r="9.5" fill={tone} />
      <ellipse cx="64" cy="32" rx="21" ry="7.5" fill={tone} />
      {/* もやもや の うず */}
      <path d="M58 26 q4 -5 8 -1 q3 4 -2 5" fill="none" stroke={dark} strokeWidth="1.2" strokeLinecap="round" />
      {/* くもから おちる しずく */}
      <path d="M57 42 q-1.4 2.4 0 3.4 q1.4 -1 0 -3.4 Z" fill="#7cc4f2" opacity={1 - clear} />
    </g>
  )
}

/** こえを かける: くちもと から やわらかい 音の すじ が ひろがる */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, TALK + 0.1, RISE - 0.1, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a3b7" strokeWidth="0.9" strokeLinecap="round">
      {[0, 0.5, 1].map((offset) => {
        const p = ((t - TALK + offset) % 1.5) / 1.5
        const r = 2 + p * 6
        return <path key={offset} d={`M${x + r * 0.7} ${y - r * 0.7} A${r} ${r} 0 0 1 ${x + r * 0.7} ${y + r * 0.7}`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 17)
  const child = childAt(t)
  const childHead = personRig({ ...child, pose: child.pose }).world.head
  const helper = helperAt(t, childHead)
  const helperHead = personRig(helper).world.head
  const childR = personRig(child).body.headR * personRig(child).scale
  const helperR = personRig(helper).body.headR * personRig(helper).scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Rock x={ROCK_X} y={GROUND + 1} size={4.6} grow={span(t, 0, 0.4)} />
        <Person {...child} look={LOOKS.boy} />
        <Dust x={ROCK_X - 4} y={GROUND + 0.5} p={span(t, TRIP + 0.1, TRIP + 0.9)} reach={11} />
        <Sweat t={t} x={childHead[0] + 8} y={childHead[1] - 6} show={during(t, SIT + 0.3, KNEEL, 0.25)} />
        <WorryCloud t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.2)}>
          <Person {...helper} look={LOOKS.woman} />
          <Notice x={helperHead[0]} y={helperHead[1]} r={helperR} show={during(t, WALK_FROM + 0.2, WALK_FROM + 0.9, 0.15)} dir={1} />
          <Voice t={t} x={helperHead[0] + helperR + 1.5} y={helperHead[1] + 2} />
        </Layer>
        <Hearts t={t} x={(helperHead[0] + childHead[0]) / 2} y={Math.min(helperHead[1], childHead[1]) - childR - 4} show={during(t, TALK + 0.5, RISE + 1.2, 0.3)} />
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
    { at: 0, label: '男の子が かけてくる', sound: 'pop' },
    { at: TRIP, label: '石に つまずいて ころぶ', sound: 'pop' },
    { at: SIT + 0.1, label: 'しんぱいの くもが うかぶ' },
    { at: WALK_FROM + 0.2, label: '人が 気づいて かけよる' },
    { at: KNEEL, label: 'ひざを ついて そっと よりそう' },
    { at: TALK, label: 'こえを かける', sound: 'pop' },
    { at: RISE, label: 'てを とって 立ちあがる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '優 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
