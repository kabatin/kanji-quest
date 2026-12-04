/*
 * 族(ぞく): はたの 下に、矢を もった なかまが あつまる。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)
 *   1画目(丨)      … はたざおの てっぺん
 *   2画目(一)      … はたを つるす よこぼう
 *   3・4画目       … よこぼうから たれさがる はた(ぬの)の 右がわ と 左がわ
 *   5〜11画目(矢)  … はたの 下に あつまった なかま が かかげる 矢
 *                     (人 と 矢は ならんで 立つので、字の 矢 と だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   はたが ひらひらと 立つ → 矢を もった 子が ひとり、きょろきょろ ふあんそうに あるいてくる
 *   → はたを 見つけて「はっ」(うれしい) → 矢を もった なかまが 1人ずつ あるいて あつまる
 *   → みんなで 矢を 空へ かかげて「おーっ」 → ほね が ひかって、絵が うすくなり、字「族」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, toolEnds, walk, type Look, type Point } from '../sceneFigures'

const CHAR = '族'

/** くぎり の時間(秒) */
const BOY = 0.7
const FLAG = 2.9
const CHEER = 5.5
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96
const HEIGHT = 44
/** はたざお の x。てっぺんが 1画目、よこぼうが 2画目 */
const POLE_X = 30
const BAR_Y = 34
/** 矢の 長さ(手から 先まで の ぜんたい) */
const ARROW_LENGTH = 30

const FLAG_RED = '#e0574f'
const FLAG_STRIPE = '#fff3d6'
const STEEL = '#aeb7c2'
const FEATHER = '#f4c04d'

/** はた。よこぼう に つるした ぬのが ひらひら ゆれる(「はっ」の ときは 大きく) */
function Flag({ t }: SceneProps) {
  const rise = span(t, 0, 0.6, backOut)
  const flutter = 1 + 1.6 * during(t, FLAG - 0.1, FLAG + 1.3, 0.3)
  const w = (phase: number) => wave(t, 1.3, phase) * 1.6 * flutter
  // ぬのの したの ふち は 左右に ゆれる。うえの ふち は よこぼうに ついている
  const left = 13.5 + w(0)
  const right = 44.5 + w(0.3)
  const bottomL = 12 + w(0.15) * 1.4
  const bottomR = 41 + w(0.45) * 1.4
  const hem = 86 + wave(t, 0.9) * 0.6
  return (
    <Layer scale={rise} origin={[POLE_X, 97]}>
      <ellipse cx={POLE_X} cy="97.4" rx="6" ry="1.8" fill="#000000" opacity="0.1" />
      {/* さお: よこぼうより 上は 見える。てっぺんに 金の たま */}
      <rect x={POLE_X - 1.3} y="15" width="2.6" height="82" rx="1.3" fill={PALETTE.bark} />
      <circle cx={POLE_X} cy="14.4" r="2.1" fill="#f1c24b" />
      {/* よこぼう */}
      <rect x="11.5" y={BAR_Y - 1.4} width="36" height="2.8" rx="1.4" fill={PALETTE.barkDark} />
      <circle cx="11.5" cy={BAR_Y} r="1.9" fill="#f1c24b" />
      <circle cx="47.5" cy={BAR_Y} r="1.9" fill="#f1c24b" />
      {/* ぬの */}
      <path d={`M${left} ${BAR_Y + 1} L${right} ${BAR_Y + 1} Q${right + 1.5} 60 ${bottomR} ${hem} Q${(bottomL + bottomR) / 2} ${hem + 3 + w(0.2)} ${bottomL} ${hem} Q${left - 1.5} 60 ${left} ${BAR_Y + 1} Z`} fill={FLAG_RED} />
      <path d={`M${left + 1} ${BAR_Y + 1} L${(left + right) / 2 - 3} ${BAR_Y + 1} Q${(bottomL + bottomR) / 2 - 4} 60 ${bottomL + 3} ${hem - 1} Q${left - 1} 60 ${left + 1} ${BAR_Y + 1} Z`} fill="#c9433c" opacity="0.55" />
      <circle cx={(left + right) / 2 - 1} cy="58" r="6" fill={FLAG_STRIPE} />
      <circle cx={(left + right) / 2 - 1} cy="58" r="3.2" fill={FLAG_RED} />
    </Layer>
  )
}

/** 矢 の 先と おしり。むき は おしり → 先 */
function ArrowHeads({ tip, end }: { readonly tip: Point; readonly end: Point }) {
  const dx = tip[0] - end[0]
  const dy = tip[1] - end[1]
  const d = Math.hypot(dx, dy) || 1
  const ux = dx / d
  const uy = dy / d
  const nx = -uy
  const ny = ux
  const head = `M${tip[0] + ux * 3.4} ${tip[1] + uy * 3.4} L${tip[0] + nx * 1.7} ${tip[1] + ny * 1.7} L${tip[0] - nx * 1.7} ${tip[1] - ny * 1.7} Z`
  // はね: おしり の すこし 手がわ から ひろがる 2まい
  const f = (side: number) => `M${end[0] + ux * 4.6} ${end[1] + uy * 4.6} L${end[0] + ux * 1.2 + nx * 1.9 * side} ${end[1] + uy * 1.2 + ny * 1.9 * side} L${end[0] - ux * 0.6 + nx * 1.9 * side} ${end[1] - uy * 0.6 + ny * 1.9 * side} L${end[0] + ux * 2.6} ${end[1] + uy * 2.6} Z`
  return (
    <>
      <path d={head} fill={STEEL} stroke="#8b95a3" strokeWidth="0.3" strokeLinejoin="round" />
      <path d={f(1)} fill={FEATHER} />
      <path d={f(-1)} fill={FEATHER} />
    </>
  )
}

type Member = {
  readonly key: string
  readonly start: number
  readonly arrive: number
  readonly target: number
  readonly build: 'child' | 'adult'
  readonly height: number
  readonly look: Look
}

/** 矢を もった なかま。ちかい 人から じゅんに あるいてくる(おいこさない ように) */
const MEMBERS: readonly Member[] = [
  { key: 'man', start: FLAG + 0.3, arrive: FLAG + 1.9, target: 67, build: 'adult', height: 52, look: { ...LOOKS.man, top: CLOTHES.yellow.top } },
  { key: 'woman', start: FLAG + 0.7, arrive: FLAG + 2.3, target: 81, build: 'adult', height: 48, look: { ...LOOKS.woman, top: CLOTHES.green.top } },
  { key: 'girl', start: FLAG + 1.1, arrive: FLAG + 2.7, target: 94, build: 'child', height: 42, look: { ...LOOKS.girl, top: CLOTHES.purple.top } },
] as const

/** 矢を もつ 人。うで は「かまえる → 空へ かかげる」。矢は 手から まっすぐ 上へ */
function Holder({ t, person, look, face, cheer, lift = 0 }: { readonly t: number; readonly person: ReturnType<typeof walk>; readonly look: Look; readonly face: 'normal' | 'smile' | 'joy' | 'worried' | 'surprised'; readonly cheer: number; readonly lift?: number }) {
  const hold = { swing: 48, bend: 84 }
  const up = { swing: 160, bend: 14 }
  const rightArm = mixLimb(hold, up, cheer)
  const pose = { ...person.pose, rightArm, ...(cheer > 0 ? { leftArm: mixLimb(person.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 150, bend: 20 + wave(t, 0.4) * 8 }, cheer) } : {}) }
  const spec = { kind: 'stick', angle: -90, length: ARROW_LENGTH } as const
  const args = { ...person, y: GROUND, pose, look, face, lift }
  const hand = personRig(args).world.arms.right.end
  const rig = personRig(args)
  const ends = toolEnds(spec, hand, rig.scale)
  return (
    <>
      <Person {...args} tools={{ right: spec }} />
      <ArrowHeads tip={ends.tip} end={ends.end} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // 主役の 男の子: ふあんそう → はたを 見つけて うれしい
  const boy = walk(t, { from: 126, to: 53, start: BOY, end: FLAG - 0.2, build: 'child', height: HEIGHT, armSwing: 14 })
  const found = span(t, FLAG, FLAG + 0.3, easeOut)
  const boyFace = t < FLAG ? 'worried' : t < CHEER ? 'surprised' : 'joy'
  const boyCheer = span(t, CHEER, CHEER + 0.6, easeOut)
  const boyHead = personRig({ ...boy, y: GROUND }).world.head
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 2.2 * during(t, CHEER + 0.5, INK - 0.2, 0.2)
  const boyPerson = { ...boy, pose: { ...boy.pose, head: t < FLAG ? 4 : -8 * found, torso: 0 } }
  const showMembers = t > FLAG
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 14]} />
        <Flag t={t} />
        <Layer opacity={span(t, BOY - 0.1, BOY + 0.15)}>
          <Holder t={t} person={boyPerson} lift={hop} look={LOOKS.boy} face={boyFace} cheer={boyCheer} />
          <Question x={boyHead[0] - 2} y={boyHead[1] - 11} show={during(t, BOY + 0.8, FLAG, 0.2)} t={t} />
          <Notice x={boyHead[0] + 8} y={boyHead[1] - 8} r={4} show={during(t, FLAG, FLAG + 0.9, 0.15)} dir={1} />
          <Hearts t={t} x={boyHead[0]} y={boyHead[1] - 8} show={during(t, FLAG + 2.2, CHEER, 0.3)} />
        </Layer>
        {showMembers &&
          MEMBERS.map((m) => {
            if (t < m.start) return null
            const step = walk(t, { from: 126, to: m.target, start: m.start, end: m.arrive, build: m.build, height: m.height, armSwing: 14 })
            const greet = span(t, m.arrive, m.arrive + 0.4)
            const cheer = span(t, CHEER + 0.1, CHEER + 0.7, easeOut)
            const lift = Math.abs(wave(t - CHEER, 0.5)) * 1.8 * during(t, CHEER + 0.6, INK - 0.2, 0.2)
            return <Holder key={m.key} t={t} person={step} lift={lift} look={m.look} face={cheer > 0 ? 'joy' : greet > 0 ? 'smile' : 'normal'} cheer={cheer} />
          })}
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
    { at: 0, label: 'はたが ひらひら 立つ', sound: 'pop' },
    { at: BOY, label: '矢を もった 子が ふあんそうに あるいてくる' },
    { at: FLAG, label: 'はたを 見つけて うれしい', sound: 'pop' },
    { at: FLAG + 0.3, label: '矢を もった なかまが あつまる' },
    { at: CHEER, label: 'みんなで 矢を かかげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '族 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
