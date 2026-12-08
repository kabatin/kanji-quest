/*
 * 在(ある・いる): つち から 芽が ひょっこり。「ここに いるよ」。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 空に ういた 雨雲(よこに ながい)
 *   2画目(ノ)  … (字の ほね だけ。絵では 雨の すじ の むき に ちかい)
 *   3画目(亅)  … 子どもの 体(立った すがた)
 *   4画目(一)  … 芽の 2まいの ふた葉(よこに ひらく)
 *   5画目(丨)  … 芽の くき
 *   6画目(一)  … つち の じめん
 *
 * ながれ
 *   子どもが あるいてきて、つち に たねを うめる → 雨雲が きて、雨が ふる
 *   → 芽が 出ない(しんぱい) → つち から 芽が ひょっこり! 子どもは びっくり、大よろこび
 *   → 子どもが 字の ばしょ(左)へ もどって「ここに いるよ」 → ほね が ひかって、絵が うすくなり、字「在」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Hearts, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Question, Rain, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '在'

/** くぎり の時間(秒) */
const COME = 0.3
const SQUAT = 1.9
const SEED = 2.5
const COVER = 3.3
const CLOUD = 3.4
const RAIN = 4.2
const RAIN_END = 5.5
const WAIT = 5.6
const POP = 6.4
const STAND = 7.3
const BACK = 7.5
const TURN = 8.4
const INK = 9.0
const DONE = 11.4
const DURATION = 12

const GROUND = 96
const SOIL_TOP = 91
/** 芽の くき の x(5画目) */
const SPROUT_X = 65.8
/** たねを うめる あたり */
const SEED_AT: readonly [number, number] = [64, 90]
const KID_X = 46
const KID_FINAL_X = 28.7
const KID_HEIGHT = 44

/** うえ の つち(6画目の じめん の ところ) */
function Soil() {
  return (
    <>
      <rect x="35" y={SOIL_TOP} width="63" height="9" rx="3" fill="#8a5a3a" />
      <rect x="35" y={SOIL_TOP} width="63" height="2.4" rx="1.2" fill="#a06d49" />
      <circle cx="44" cy="96" r="0.9" fill="#6e4528" />
      <circle cx="58" cy="97" r="0.8" fill="#6e4528" />
      <circle cx="80" cy="95.6" r="1" fill="#6e4528" />
      <circle cx="90" cy="97" r="0.8" fill="#6e4528" />
    </>
  )
}

/** 雨雲: よこに ながい 1つの くも(1画目の ばしょ)。右から ながれてきて、雨が おわると きえる */
function RainCloud({ t }: SceneProps) {
  const arrive = span(t, CLOUD, CLOUD + 0.8, easeOut)
  const leave = span(t, RAIN_END, RAIN_END + 0.7)
  const show = arrive * (1 - leave)
  if (show <= 0) return null
  const dx = (1 - arrive) * 40 + leave * 20
  return (
    <g opacity={show} transform={`translate(${dx} 0)`}>
      <ellipse cx="54" cy="33.2" rx="34" ry="3.4" fill="#8f9fb0" />
      <ellipse cx="36" cy="30.8" rx="11" ry="5" fill="#a5b3c3" />
      <ellipse cx="58" cy="29.4" rx="14" ry="6" fill="#a5b3c3" />
      <ellipse cx="74" cy="31.4" rx="10" ry="4.6" fill="#a5b3c3" />
    </g>
  )
}

/** たね: てから おちて、つち の 中へ。うまると 見えなくなる */
function Seed({ t }: SceneProps) {
  const fall = span(t, SEED, SEED + 0.4)
  if (fall <= 0 || t >= COVER) return null
  const x = mix(t, SEED, SEED + 0.4, 59, SEED_AT[0])
  const y = mix(t, SEED, SEED + 0.4, 84, SEED_AT[1], easeOut)
  return <ellipse cx={x} cy={y} rx="1.6" ry="1.1" fill="#6b4a2b" />
}

/** うめた あとの ふくらみ(芽が 出る ばしょ) */
function Mound({ t }: SceneProps) {
  const grow = span(t, COVER - 0.3, COVER + 0.3, backOut)
  if (grow <= 0) return null
  return <ellipse cx="65" cy={SOIL_TOP + 0.6} rx={7 * Math.min(grow, 1.1)} ry={2.6 * Math.min(grow, 1.1)} fill="#9a6a46" />
}

/** 芽: くき が のびて、ふた葉 が ひらき、てっぺんに 小さな 葉 */
function Sprout({ t }: SceneProps) {
  const stem = span(t, POP, POP + 0.8, easeOut)
  if (stem <= 0) return null
  const leaves = Math.max(0, span(t, POP + 0.5, POP + 1.2, backOut))
  const bud = Math.max(0, span(t, POP + 0.7, POP + 1.3, backOut))
  const sway = wave(t, 2.2) * 2 * span(t, POP + 1.2, POP + 1.8)
  return (
    <Layer rotate={sway} origin={[SPROUT_X, SOIL_TOP]}>
      <Bone char={CHAR} n={5} color={PALETTE.leafDark} width={2.6} from={0} to={Math.min(1, stem)} />
      {/* 4画目の ばしょ: ふた葉。くき の まんなかから ひらく */}
      <Layer scale={leaves} origin={[SPROUT_X, 66]}>
        <ellipse cx="54.2" cy="65.6" rx="11.4" ry="3.7" fill={PALETTE.leaf} transform="rotate(-5 54.2 65.6)" />
        <ellipse cx="77.4" cy="65" rx="11.4" ry="3.7" fill={PALETTE.leaf} transform="rotate(5 77.4 65)" />
        <path d="M46 65.8 H63" stroke={PALETTE.leafDark} strokeWidth="0.5" opacity="0.6" />
        <path d="M68.6 65.2 H86" stroke={PALETTE.leafDark} strokeWidth="0.5" opacity="0.6" />
      </Layer>
      <Layer scale={bud} origin={[SPROUT_X, 47]}>
        <ellipse cx="64.4" cy="44.6" rx="2.6" ry="4" fill={PALETTE.leafLight} transform="rotate(-18 64.4 44.6)" />
      </Layer>
    </Layer>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'normal' | 'smile' | 'worried' | 'surprised' | 'joy' } {
  const squatPose = posture('squat', 'right')
  const standPose: PersonPose = {}
  const walkIn = walk(t, { from: -14, to: KID_X, start: COME, end: SQUAT, build: 'child', height: KID_HEIGHT })
  const walkBack = walk(t, { from: KID_X, to: KID_FINAL_X, start: BACK, end: TURN - 0.1, build: 'child', height: KID_HEIGHT })

  if (t < SQUAT) return { ...walkIn, y: GROUND, face: 'normal' }

  // しゃがむ → つち に たねを うめる → まつ → 芽に おどろく → 立つ
  const down = span(t, SQUAT, SQUAT + 0.4, easeInOut)
  const up = span(t, POP + 0.9, STAND, easeInOut)
  const crouch = down * (1 - up)
  const patting = wave(t, 0.5) * span(t, SEED + 0.5, COVER + 0.4) * (1 - span(t, COVER + 0.4, COVER + 0.6))
  // 手: たねを おとす → つち を ぽんぽん
  const reach: readonly [number, number] = [59 + patting * 1.2, SEED_AT[1] - 2 - Math.abs(patting) * 1.6]
  const hand = mixLimb(squatPose.leftArm ?? { swing: 8, bend: 80 }, { to: [reach[0], reach[1] - 2] }, span(t, SQUAT + 0.3, SEED - 0.1) * (1 - span(t, COVER + 0.6, COVER + 1.0)))
  const base = mixPose(standPose, { ...squatPose, leftArm: hand }, crouch)

  if (t < STAND) {
    const look = during(t, RAIN - 0.1, RAIN_END, 0.3)
    const lookUp = base.head !== undefined ? base.head - look * 12 : -look * 12
    const face = t < POP ? (t >= WAIT ? 'worried' : 'smile') : t < POP + 0.9 ? 'surprised' : 'joy'
    return { x: KID_X, y: GROUND, facing: 'right', pose: { ...base, head: lookUp }, face }
  }
  if (t < BACK) return { x: KID_X, y: GROUND, facing: 'right', pose: base, face: 'joy' }
  if (t < TURN) return { ...walkBack, y: GROUND, face: 'joy' }
  // 字の 場所で まわって、芽の ほうを むく。うれしくて ぴょん
  const hop = Math.abs(Math.sin(span(t, TURN + 0.3, TURN + 1.5) * Math.PI * 2)) * 2.4 * (1 - span(t, TURN + 1.5, TURN + 1.6))
  return {
    ...walkBack,
    ...turnAround(t, TURN, 'left', 'right'),
    y: GROUND,
    lift: hop,
    pose: { leftArm: { swing: -70, bend: 10 }, rightArm: { swing: 70, bend: 10 }, head: -6 },
    face: 'joy',
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Soil />
        <Mound t={t} />
        <Seed t={t} />
        <RainCloud t={t} />
        <Rain t={t} amount={during(t, RAIN, RAIN_END, 0.3) * 0.7} ground={SOIL_TOP + 1} top={36} left={56} right={80} />
        <Sprout t={t} />
        <Dust x={SPROUT_X} y={SOIL_TOP + 0.5} p={span(t, POP - 0.05, POP + 0.6)} reach={9} />
        <Person {...kid} look={LOOKS.girl} />
        <Question x={SPROUT_X + 1} y={74} show={during(t, WAIT, POP, 0.2)} t={t} size={9} />
        <Notice x={head[0]} y={head[1] - 2} r={headR} show={during(t, POP + 0.15, POP + 0.8, 0.15)} dir={1} />
        <Hearts t={t} x={head[0] + 6} y={head[1] - 6} show={during(t, POP + 1.2, BACK + 0.8, 0.3)} />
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
    { at: 0, label: '子どもが つち に たねを うめる', sound: 'pop' },
    { at: CLOUD, label: '雨雲が きて 雨が ふる' },
    { at: WAIT, label: 'まだ 芽は 出ない…' },
    { at: POP, label: 'つち から 芽が ひょっこり!', sound: 'pop' },
    { at: BACK, label: '「ここに いるよ」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '在 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
