/*
 * 賛(さん): かいがら ひろいに いこうよ。ふたり そろって「さんせい!」
 *
 * ほね(画と絵の対応)
 *   1〜8画目   … うえの 「夫」が ふたつ ならんだ ところ = 海べに 立つ ふたりの 子ども
 *                  (左が さそう子、右が うなずく子。手を あげた ばんざい が 字の 横線と はらいに かさなる)
 *   9〜15画目  … 下の 「貝」= まんなかに 見つけた 大きな かいがら
 *                  (たてに ならんだ すじ が 横線、すこし ひらいた 下のはし が 2つの はらい)
 *
 * ながれ
 *   海べの すなはまに かいがらが 顔を 出している → 左から 女の子、右から 男の子が あるいてくる
 *   → 女の子が かいがらを 見つけて 指さし、「いこうよ」と はずむ
 *   → 男の子は 「え?」と 首を かしげ、2かい うなずいて にっこり
 *   → ふたり そろって ばんざい(さんせい)→ ほね が ひかって、絵が うすくなり、字「賛」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Ink, BoneGlow, Layer, Sparkles } from '../sceneParts'
import { Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Seashore, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '賛'

/** くぎり の時間(秒) */
const GIRL_WALK_START = 0.8
const GIRL_WALK_END = 2.6
const BOY_WALK_START = 1.2
const BOY_WALK_END = 2.9
/** 女の子が かいがらを 見つける */
const FIND = 3.0
/** 男の子が 「え?」と 首を かしげる */
const WONDER = 3.9
/** 男の子の うなずき(2かい) */
const NOD = 4.5
const NOD_END = 5.4
/** ふたり ばんざい */
const CHEER = 5.5
const INK = 6.5
const DONE = 9.5
const DURATION = 10.4

const GROUND = 97
const HEIGHT = 44
const SHELL_X = 55
const GIRL_X = 27
const BOY_X = 83

/** かいがらを さす うで(まえへ すこし 下) */
const POINT_ARM = { swing: 78, bend: 6 } as const
const HANG = { swing: 3, bend: 8 } as const
const CHEER_ARM = { swing: 118, bend: 4 } as const

/** 女の子(左): あるいて きて、かいがらを 指さして、ばんざい */
function girlAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'smile' | 'joy' } {
  const w = walk(t, { from: -20, to: GIRL_X, start: GIRL_WALK_START, end: GIRL_WALK_END, build: 'child', height: HEIGHT })
  if (t < GIRL_WALK_END) return { ...w, y: GROUND, face: 'normal' }
  const point = span(t, FIND + 0.2, FIND + 0.7, backOut)
  const cheer = span(t, CHEER, CHEER + 0.45, easeOut)
  // てまえ(左)の うで で かいがらを さす。とちゅうで 手を おろす のは 不自然なので さしたまま ばんざいへ
  const pointing = mixLimb(HANG, POINT_ARM, Math.min(1, point))
  const leftArm = mixLimb(pointing, CHEER_ARM, cheer)
  const rightArm = mixLimb(HANG, CHEER_ARM, cheer)
  // 「いこうよ」と ちいさく はずむ
  const hop = during(t, FIND + 0.9, WONDER + 0.6, 0.1) * Math.abs(wave(t, 0.5)) * 2.2
  const joyHop = cheer * Math.abs(wave(t - CHEER, 0.7)) * 3.2
  const pose: PersonPose = { leftArm, rightArm, torso: point * 3 * (1 - cheer), head: -2 * (1 - cheer) }
  const face = t < FIND ? 'normal' : t < FIND + 0.5 ? 'surprised' : t < CHEER ? 'smile' : 'joy'
  return { ...w, y: GROUND, lift: hop + joyHop, pose, face }
}

/** 男の子(右): あるいて きて、「え?」→ うなずく → ばんざい */
function boyAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'smile' | 'joy' } {
  const w = walk(t, { from: 130, to: BOY_X, start: BOY_WALK_START, end: BOY_WALK_END, build: 'child', height: HEIGHT })
  if (t < BOY_WALK_END) return { ...w, y: GROUND, face: 'normal' }
  const cheer = span(t, CHEER + 0.1, CHEER + 0.55, easeOut)
  // 首を かしげて、そのあと 2かい うなずく
  const tilt = during(t, WONDER, NOD, 0.2)
  const nodK = span(t, NOD, NOD_END)
  const nod = nodK > 0 && nodK < 1 ? Math.abs(Math.sin(nodK * Math.PI * 2)) : 0
  const leftArm = mixLimb(HANG, CHEER_ARM, cheer)
  const rightArm = mixLimb(HANG, CHEER_ARM, cheer)
  const joyHop = cheer * Math.abs(wave(t - CHEER - 0.1, 0.7)) * 3.2
  const pose: PersonPose = { leftArm, rightArm, torso: nod * 5 * (1 - cheer), head: (-4 * tilt + nod * 12) * (1 - cheer) }
  const face = t < WONDER ? 'normal' : t < NOD ? 'surprised' : t < CHEER + 0.1 ? 'smile' : 'joy'
  return { ...w, y: GROUND, lift: joyHop, pose, face }
}

/** かいがら: すなから 半分 顔を 出した、すじの ある 大きな かいがら */
function Shell({ t }: SceneProps) {
  const pop = span(t, 0.3, 0.9, backOut)
  const rays = [-9, -4.5, 0, 4.5, 9]
  // 見つけた とき と できあがり前 に きらっと ひかる
  const twinkle = Math.max(during(t, FIND - 0.4, FIND + 0.6, 0.2), during(t, 1.6, 2.4, 0.3) * 0.7)
  return (
    <>
      <Layer scale={Math.max(0, pop)} origin={[SHELL_X, GROUND]}>
        <ellipse cx={SHELL_X} cy={GROUND + 1} rx="17" ry="3.2" fill="#000000" opacity="0.1" />
        {/* かいがら の かげがわ → ひなた → すじ */}
        <path d={`M${SHELL_X - 14} ${GROUND} Q${SHELL_X - 17} ${GROUND - 15} ${SHELL_X} ${GROUND - 19} Q${SHELL_X + 17} ${GROUND - 15} ${SHELL_X + 14} ${GROUND} Z`} fill="#e9a9a3" />
        <path d={`M${SHELL_X - 12} ${GROUND} Q${SHELL_X - 14} ${GROUND - 13} ${SHELL_X} ${GROUND - 17} Q${SHELL_X + 14} ${GROUND - 13} ${SHELL_X + 12} ${GROUND} Z`} fill="#f7cfc9" />
        {rays.map((dx) => (
          <path key={dx} d={`M${SHELL_X + dx * 0.25} ${GROUND - 1} Q${SHELL_X + dx * 0.8} ${GROUND - 9} ${SHELL_X + dx} ${GROUND - 15 + Math.abs(dx) * 0.45}`} fill="none" stroke="#e0928c" strokeWidth="0.9" strokeLinecap="round" />
        ))}
        {/* すなに うまった ところ */}
        <path d={`M${SHELL_X - 17} ${GROUND + 1} Q${SHELL_X - 8} ${GROUND - 3.4} ${SHELL_X} ${GROUND - 2.4} Q${SHELL_X + 8} ${GROUND - 3.4} ${SHELL_X + 17} ${GROUND + 1} Z`} fill={PALETTE.sand} />
      </Layer>
      <Layer opacity={twinkle} scale={0.6 + twinkle * 0.5} origin={[SHELL_X + 8, GROUND - 17]} rotate={wave(t, 1.6) * 15}>
        <path d={`M${SHELL_X + 8} ${GROUND - 22} L${SHELL_X + 9} ${GROUND - 18} L${SHELL_X + 13} ${GROUND - 17} L${SHELL_X + 9} ${GROUND - 16} L${SHELL_X + 8} ${GROUND - 12} L${SHELL_X + 7} ${GROUND - 16} L${SHELL_X + 3} ${GROUND - 17} L${SHELL_X + 7} ${GROUND - 18} Z`} fill="#fff8d6" />
      </Layer>
    </>
  )
}

/** とおくを とぶ 小鳥(にぎやかし) */
function Gull({ t }: SceneProps) {
  const p = span(t, 0.2, 5.5)
  return <Bird x={-6 + p * 124} y={20 + Math.sin(p * 9) * 3} t={t} flying facing="right" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const girl = girlAt(t)
  const boy = boyAt(t)
  const girlHead = personRig({ ...girl, build: 'child', height: HEIGHT, facing: girl.facing }).world.head
  const boyHead = personRig({ ...boy, build: 'child', height: HEIGHT, facing: boy.facing }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Seashore t={t} horizon={30} shore={40} />
        <Gull t={t} />
        <Shell t={t} />
        <Layer opacity={span(t, GIRL_WALK_START - 0.1, GIRL_WALK_START + 0.15)}>
          <Person {...girl} build="child" height={HEIGHT} look={LOOKS.girl} />
          <Notice x={girlHead[0]} y={girlHead[1] - 3} r={5} dir={1} show={during(t, FIND, FIND + 0.6, 0.15)} />
          <Hearts t={t} x={girlHead[0] - 2} y={girlHead[1] - 9} show={during(t, CHEER + 0.2, INK, 0.25)} />
        </Layer>
        <Layer opacity={span(t, BOY_WALK_START - 0.1, BOY_WALK_START + 0.15)}>
          <Person {...boy} build="child" height={HEIGHT} look={LOOKS.boy} />
          <Question x={boyHead[0] + 5} y={boyHead[1] - 8} show={during(t, WONDER, NOD, 0.15)} t={t} />
          <Hearts t={t + 0.3} x={boyHead[0] - 2} y={boyHead[1] - 9} show={during(t, CHEER + 0.3, INK, 0.25)} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '海べに かいがらが 顔を 出す', sound: 'pop' },
    { at: GIRL_WALK_START, label: 'ふたりの 子が あるいてくる' },
    { at: FIND, label: 'かいがらを 見つけて「いこうよ」', sound: 'pop' },
    { at: WONDER, label: '男の子は 「え?」と 首を かしげる' },
    { at: NOD, label: 'うんうん と うなずく' },
    { at: CHEER, label: 'ふたり そろって さんせい!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '賛 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
