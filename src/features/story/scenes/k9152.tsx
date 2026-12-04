/*
 * 酒(さけ): おまつりの ひ。おじいさんが、つぼ から おさけを ひしゃくで くんで、さかずきに とくとく つぐ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … ひしゃく から さかずき へ おちる おさけの しずく(3つぶ)
 *   4画目(一)       … つぼの ふち(くち の ところ の よこ線)
 *   5画目(丨)       … つぼの ひだりがわ
 *   6画目(コの形)   … つぼの からだ(ひだり・うえ・みぎ・した の ふくらみ)
 *   7・8画目        … つぼの なか の ゆれる おさけ(つぼの 中 の かざり)
 *   9・10画目(一)   … つぼに まいた 2本の なわ
 *
 * ながれ
 *   おまつりの はた が かかり、大きな つぼが ならぶ → からの さかずきを みて おじいさんが こまった かお で あるいてくる
 *   → ひしゃくを つぼに さしいれて おさけを くむ → さかずきの 上へ はこんで かたむける
 *   → とくとく と おさけが たまり、おじいさんが にっこり → ほね が ひかって 絵が うすくなり、字「酒」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Person, personRig, Question, walk, type PersonPose } from '../sceneFigures'

const CHAR = '酒'

/** くぎり の時間(秒) */
const WALK_START = 0.8
const WALK_END = 2.3
const DIP_START = 3.0
const LIFT_START = 3.7
const POUR_START = 4.5
const POUR_END = 6.2
const INK = 7.0
const DONE = 9.8
const DURATION = 10.6

const GROUND = 96
/** おじいさん(こし)の x と 背 */
const GRANDPA_X = 21
const GRANDPA_HEIGHT = 54

/** ひしゃく の 手 と 先(くち の ところ / さかずき の 上) */
const HAND_AT_JAR: readonly [number, number] = [33, 44]
const TIP_OFFSET_AT_JAR: readonly [number, number] = [13, -20]
const HAND_AT_CUP: readonly [number, number] = [26, 60]
const TIP_OFFSET_AT_CUP: readonly [number, number] = [9, 5]

/** さかずき と その だい */
const CUP_X = 36
const STOOL_TOP = 81
const CUP_TOP = 73

const JAR = { clay: '#b9764a', dark: '#8f5532', light: '#d99a6a', rope: '#c94b4b', mouth: '#5b3622' }
const SAKE = '#f2cf62'
const WOOD = '#a8743f'

function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k
}

/** はた(おまつりの かざり)。ひもに さんかくの はた が ならぶ */
function Flags({ t }: SceneProps) {
  const show = span(t, 0.1, 0.8, easeOut)
  const colors = ['#e56a6a', '#f5c94a', '#6ab4e5', '#7acb7a']
  const sway = wave(t, 2.6) * 0.8
  return (
    <g opacity={show}>
      <path d="M2 6 Q54 15 107 5" fill="none" stroke="#7a5a3c" strokeWidth="0.8" strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 8 + i * 11
        const y = 6 + Math.sin(((x - 2) / 105) * Math.PI) * 4.4
        return <path key={x} d={`M${x - 3} ${y} L${x + 3} ${y} L${x + sway * 0.4} ${y + 6.4} Z`} fill={colors[i % colors.length]} />
      })}
    </g>
  )
}

/** 大きな つぼ(酉)。ふち・くび・からだ・なわ。はじめに 地面から ぽん と 出る */
function Jar({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <Layer scale={Math.max(0, grow)} origin={[68, GROUND]}>
      <ellipse cx="68" cy="97.2" rx="29" ry="2.8" fill="#000000" opacity="0.12" />
      {/* からだ と くび */}
      <path d="M50 26 L86 26 Q96 38 93 66 Q92 88 86 93 L50 93 Q44 88 44 66 Q42 38 50 26 Z" fill={JAR.clay} />
      <path d="M50 26 L58 26 Q50 40 51 66 Q51 86 56 93 L50 93 Q44 88 44 66 Q42 38 50 26 Z" fill={JAR.dark} opacity="0.55" />
      <path d="M84 30 Q90 44 88.5 66" fill="none" stroke={JAR.light} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
      {/* しめなわ(2本) */}
      <path d="M44.5 70.5 Q68 74 92.8 70" fill="none" stroke={JAR.rope} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M44.8 86 Q68 89 92 85.6" fill="none" stroke={JAR.rope} strokeWidth="2.4" strokeLinecap="round" />
      {/* ふち と くち */}
      <rect x="38" y="17.5" width="56" height="8" rx="4" fill={JAR.light} />
      <ellipse cx="66" cy="20.5" rx="24" ry="2.6" fill={JAR.mouth} />
    </Layer>
  )
}

/** さかずき を のせる ちいさな だい と、さかずき */
function Cup({ t }: SceneProps) {
  const level = span(t, POUR_START + 0.25, POUR_END, easeOut)
  const fillTop = lerp(STOOL_TOP - 0.8, CUP_TOP + 2.4, level)
  return (
    <>
      <rect x={CUP_X - 7} y={STOOL_TOP} width="14" height="3" rx="1.2" fill={WOOD} />
      <rect x={CUP_X - 5.5} y={STOOL_TOP + 3} width="2.6" height={GROUND - STOOL_TOP - 3} fill="#8a5c32" />
      <rect x={CUP_X + 2.9} y={STOOL_TOP + 3} width="2.6" height={GROUND - STOOL_TOP - 3} fill="#8a5c32" />
      <path d={`M${CUP_X - 5} ${CUP_TOP} L${CUP_X + 5} ${CUP_TOP} L${CUP_X + 3.6} ${STOOL_TOP} L${CUP_X - 3.6} ${STOOL_TOP} Z`} fill="#f4f1ea" />
      {level > 0 && <path d={`M${CUP_X - 4.6 + (fillTop - CUP_TOP) * 0.17} ${fillTop} L${CUP_X + 4.6 - (fillTop - CUP_TOP) * 0.17} ${fillTop} L${CUP_X + 3.4} ${STOOL_TOP - 0.2} L${CUP_X - 3.4} ${STOOL_TOP - 0.2} Z`} fill={SAKE} />}
      <path d={`M${CUP_X - 5} ${CUP_TOP} L${CUP_X + 5} ${CUP_TOP}`} stroke="#d8d2c4" strokeWidth="0.8" />
    </>
  )
}

/** おじいさん の 手 と ひしゃく の 先の 場所 */
function ladlePlan(t: number) {
  const reach = span(t, WALK_END + 0.05, DIP_START - 0.1, easeInOut)
  const dip = span(t, DIP_START, DIP_START + 0.35, easeInOut) * (1 - span(t, DIP_START + 0.35, LIFT_START, easeInOut))
  // 手が さきに さがり、ひしゃくの むきは あとから かわる(顔の まえを よこぎらない)
  const lift = span(t, LIFT_START, POUR_START - 0.1, easeOut)
  const turn = span(t, LIFT_START + 0.2, POUR_START - 0.1, easeInOut)
  const hand: readonly [number, number] = [lerp(HAND_AT_JAR[0], HAND_AT_CUP[0], lift), lerp(HAND_AT_JAR[1], HAND_AT_CUP[1], lift) + dip * 3]
  const tipOffset: readonly [number, number] = [lerp(TIP_OFFSET_AT_JAR[0], TIP_OFFSET_AT_CUP[0], turn), lerp(TIP_OFFSET_AT_JAR[1], TIP_OFFSET_AT_CUP[1], turn)]
  return { reach, hand, tipOffset }
}

/** おじいさん の かっこう(あるく → ひしゃく → とくとく → よろこぶ) */
function grandpaProps(t: number) {
  const walking = walk(t, { from: GRANDPA_X - 46, to: GRANDPA_X, start: WALK_START, end: WALK_END, build: 'elder', height: GRANDPA_HEIGHT, armSwing: 14 })
  const plan = ladlePlan(t)
  const hang = { swing: 6, bend: 22 }
  const cheer = Math.max(0, Math.sin(span(t, POUR_END + 0.1, POUR_END + 1.0) * Math.PI))
  const settled: PersonPose = {
    leftArm: mixLimb(hang, { to: plan.hand }, plan.reach),
    rightArm: { swing: 6 + cheer * 14, bend: 22 },
    torso: t >= LIFT_START ? 3 + span(t, POUR_START, POUR_END) * 4 : 0,
    head: t >= LIFT_START ? 4 : 0,
  }
  const walkingPose: PersonPose = { ...walking.pose, leftArm: hang, head: 4 }
  const pose = t < WALK_END ? walkingPose : settled
  const face = t < WALK_END + 0.4 ? 'worried' : t < POUR_END ? 'normal' : t < POUR_END + 0.5 ? 'smile' : 'joy'
  return { ...walking, y: GROUND, pose, face, look: LOOKS.elder, lift: cheer * 1.4 } as const
}

/** ひしゃく の 先(わん)と、さけ が 入って いるか */
function Ladle({ t, tip }: { readonly t: number; readonly tip: readonly [number, number] }) {
  const filled = t >= DIP_START + 0.3 && t < POUR_START + 1.2
  const emptying = span(t, POUR_START + 0.1, POUR_START + 1.2)
  const tilt = lerp(-30, 28, span(t, LIFT_START, POUR_START + 0.3, easeInOut))
  return (
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${tilt})`}>
      <path d="M-3.6 -0.4 Q-3.4 3.6 0 3.8 Q3.4 3.6 3.6 -0.4 Z" fill={WOOD} />
      {filled && <path d={`M-3.1 ${-0.4} L3.1 ${-0.4} L${3.1 * (1 - 0.2)} ${-0.4 + 2.6 * (1 - emptying)} Z`} fill={SAKE} />}
      <ellipse cx="0" cy="-0.4" rx="3.6" ry="0.8" fill="#7a4f28" />
    </g>
  )
}

/** さけの ながれ と しずく(氵 の 3つぶ)。ひしゃく の ふち から さかずき へ */
function Stream({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  const show = during(t, POUR_START + 0.2, POUR_END, 0.15)
  if (show <= 0) return null
  const x0 = from[0] + 2.4
  const y0 = from[1] + 3.4
  const y1 = CUP_TOP + 2
  return (
    <g opacity={show}>
      <path d={`M${x0} ${y0} L${CUP_X + 0.5} ${y1}`} stroke={SAKE} strokeWidth="1.6" strokeLinecap="round" />
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t * 1.7 + offset) % 1)
        return <circle key={offset} cx={lerp(x0 + 1.4, CUP_X + 1.4, p)} cy={lerp(y0, y1, p)} r={0.8 + 0.4 * p} fill={SAKE} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const grandpa = grandpaProps(t)
  const rig = personRig(grandpa)
  const hand = rig.world.arms.left.end
  const plan = ladlePlan(t)
  const tip: readonly [number, number] = t < WALK_END ? [hand[0] + 7, hand[1] - 13] : [hand[0] + plan.tipOffset[0], hand[1] + plan.tipOffset[1]]
  const head = rig.world.head
  const person = { ...grandpa, tools: { left: { kind: 'stick', tip } } } as const
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flags t={t} />
        <Jar t={t} />
        <Cup t={t} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.15)}>
          <Person {...person} />
          <Ladle t={t} tip={tip} />
          <Question x={head[0] + 7} y={head[1] - 9} show={during(t, WALK_START, WALK_END + 0.3, 0.25)} t={t} size={6} />
        </Layer>
        <Stream t={t} from={tip} />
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
    { at: 0, label: 'おまつりの はた と 大きな つぼ', sound: 'pop' },
    { at: WALK_START, label: 'おじいさんが からの さかずきを みて あるいてくる' },
    { at: DIP_START, label: 'ひしゃくで つぼの おさけを くむ', sound: 'pop' },
    { at: POUR_START, label: 'さかずきに とくとく つぐ' },
    { at: POUR_END, label: 'おじいさんが にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '酒 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
