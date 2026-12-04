/*
 * 役(やく): おにいさんが ぼうを もって、村の みちを みまわる。まいごの子を みつけて、みんなを まもる だいじな やく。
 *
 * ほね(画と絵の対応)
 *   1・2画目(彳 の ノ)… みちの そばの 大きな木の、左に のびた 2本の えだ
 *   3画目(丨)        … その木の みき
 *   4画目(ノ)        … とおくの 丘に たつ、むらの かんばんの はしら
 *   5画目(コ)        … はしらから さがる かんばん
 *   6画目(ノ)        … おにいさんが 地面に ついて もつ ぼう(5画目の したから 左下へ)
 *   7画目(㇏)        … 手前へ のびてくる むらの みち
 *
 * ながれ
 *   木の下で 小さな子が まいごになって 泣いている → ぼうを もった おにいさんが みちを みまわって あるいてくる
 *   → 子を みつけて「はっ」→ ぼうを つえに ついて「もう だいじょうぶ」と 手を あげる
 *   → 子は 泣きやんで、よろこんで かけよる → ほね が ひかって、絵が うすくなり、字「役」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, walk, type Expression } from '../sceneFigures'

const CHAR = '役'

/** くぎり の時間(秒) */
const COME = 1.5
/** おにいさんが 子を みつけて 立ちどまる */
const STOP = 4.0
/** 「もう だいじょうぶ」と 手を あげる */
const CALM = 4.9
/** 子が かけよる */
const RUN = 5.2
const INK = 7.4
const DONE = 10.6
const DURATION = 11.4

const GROUND = 97
/** おにいさんが 立つ x。ぼう(6画目)の 右がわ */
const BROTHER_X = 84
const BROTHER_H = 54
/** ぼうの 先(地面に ついた ところ)。6画目の おわり */
const STAFF_FOOT: readonly [number, number] = [39, 95]
/** 手が ぼうを にぎる 高さ と、おにいさん から の よこの きょり */
const GRIP_Y = 57
const GRIP_DX = 15.5

const CHILD_X0 = 9
const CHILD_X1 = 21
const CHILD_H = 32

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="28.6" cy="98" rx={17 * trunk} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[28.6, 97]}>
        <path d="M21 98 Q26 92 25.4 84 L32.2 84 Q31.6 92 37 98 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={8} />
        <path d="M27 60 q1.4 5 0 10 M30.4 74 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[28, 52]}>
        {[1, 2].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={4.8} />
        ))}
      </Layer>
      <Canopy x={30} y={14} r={26} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** とおくの 丘の かんばん。はしら(4画目)と、さがる 板(5画目) */
function Signboard({ t }: SceneProps) {
  const p = span(t, 0.4, 1.0, backOut)
  if (p <= 0) return null
  return (
    <Layer scale={p} origin={[44, 49]}>
      <ellipse cx="43" cy="49.6" rx="6" ry="1.6" fill="#000000" opacity="0.12" />
      <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.4} />
      <rect x="58" y="16" width="33" height="23" rx="3" fill="#f1d9a4" />
      <circle cx="68" cy="27.5" r="2.4" fill="#c98f4a" />
      <circle cx="75.5" cy="27.5" r="2.4" fill="#c98f4a" />
      <circle cx="83" cy="27.5" r="2.4" fill="#c98f4a" />
      <Bone char={CHAR} n={5} color={PALETTE.barkDark} width={3} />
    </Layer>
  )
}

/** むらの みち(7画目)。とおくから てまえへ のびて くる */
function Road({ t }: SceneProps) {
  const p = span(t, 0.2, 0.9, easeOut)
  if (p <= 0) return null
  return (
    <Layer opacity={p}>
      <Bone char={CHAR} n={7} color="#b8d98f" width={11} />
      <Bone char={CHAR} n={7} color="#d9bb83" width={8} />
      <Bone char={CHAR} n={7} color="#ead3a0" width={5.2} />
      {/* みちの いし。ただの 坂に 見えない ように */}
      {[[58, 69.5], [72, 80.6], [84, 89], [66, 72.4]].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.5" ry="0.9" fill="#b99a66" />
      ))}
    </Layer>
  )
}

/** 主役の おにいさん。ぼうを もって、みちを みまわる */
function Brother({ t }: SceneProps) {
  const w = walk(t, { from: 138, to: BROTHER_X, start: COME, end: STOP, build: 'teen', height: BROTHER_H, step: BROTHER_H * 0.32, armSwing: 14 })
  const planted = span(t, STOP + 0.1, STOP + 0.6, easeOut)
  const x = w.x
  const gripY = mix(t, STOP, STOP + 0.6, 63, GRIP_Y, easeOut)
  const grip: readonly [number, number] = [x - GRIP_DX, gripY]
  // ぼう の 先: あるく あいだは 地面から うかせて もち、とまると 地面に つく
  const tip: readonly [number, number] = [grip[0] + mix(planted, 0, 1, -24, STAFF_FOOT[0] - (BROTHER_X - GRIP_DX)), grip[1] + mix(planted, 0, 1, 26, STAFF_FOOT[1] - GRIP_Y)]
  const face: Expression = t < STOP - 0.5 ? 'normal' : t < CALM ? 'surprised' : 'smile'
  const greet = during(t, CALM, RUN + 1.4, 0.3)
  const leftBase = w.pose.leftArm ?? { swing: 4, bend: 8 }
  const left = mixLimb(leftBase, { swing: 128, bend: 18 + wave(t, 0.5) * 10 }, greet)
  // むねを はって、あんしんさせる
  const proud = span(t, CALM, CALM + 0.6) * 3
  return (
    <>
      <Person {...w} y={GROUND} look={LOOKS.student} face={face} pose={{ ...w.pose, rightArm: { to: grip }, leftArm: left, torso: t < STOP ? (w.pose.torso ?? 0) : -proud }} tools={{ right: { kind: 'stick', tip, length: 75 } }} />
      <Notice x={x - 6} y={GROUND - BROTHER_H - 3} r={5} show={during(t, STOP - 0.55, STOP + 0.3, 0.12)} />
    </>
  )
}

/** もうひとりの 主役 ... まいごの子。泣く → びっくり → よろこんで かけよる */
function Child({ t }: SceneProps) {
  const pop = span(t, 0.3, 0.9, backOut)
  if (pop <= 0) return null
  const w = walk(t, { from: CHILD_X0, to: CHILD_X1, start: RUN, end: RUN + 1.5, build: 'toddler', height: CHILD_H, step: CHILD_H * 0.34 })
  const crying = t < STOP - 0.4
  const face: Expression = crying ? 'cry' : t < RUN - 0.3 ? 'surprised' : 'joy'
  const base = { x: w.x, y: GROUND, facing: 'right' as const, build: 'toddler' as const, height: CHILD_H }
  const head = personRig(base).world.head
  const sob = crying ? wave(t, 0.5) : 0
  // 泣いている あいだは 手で 目を こする。かけよる ときは 手を あげて はしゃぐ
  const rub = crying ? { to: [head[0] + 2.5, head[1] + 1.5 + sob * 0.8] as const } : w.pose.leftArm
  const cheer = span(t, RUN - 0.2, RUN + 0.3)
  const left = crying ? rub : mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 140, bend: 15 }, cheer)
  const hop = crying ? 0 : Math.abs(wave(t - RUN, 0.5)) * 1.8 * during(t, RUN, RUN + 1.6, 0.1)
  return (
    <>
      <Person {...w} y={GROUND} look={LOOKS.little} face={face} lift={hop} pose={{ ...w.pose, leftArm: left, torso: sob * 1.5, head: crying ? 6 : 0 }} />
      <Sigh x={head[0] + 3} y={head[1] + 5} p={span(t, 1.4, 2.4, easeOut)} show={crying ? during(t, 1.2, 2.8, 0.2) : 0} dir={1} />
      <Hearts t={t} x={w.x + 3} y={head[1] - 4} show={during(t, RUN + 0.3, RUN + 2.2, 0.25)} />
    </>
  )
}

/** 空を とぶ 小鳥(にぎやかし) */
function SkyBird({ t }: SceneProps) {
  const p = span(t, 5.6, 7.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={125 - p * 110} y={10 + Math.sin(p * 5) * 2} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Signboard t={t} />
        <Road t={t} />
        <Tree t={t} />
        <SkyBird t={t} />
        <Child t={t} />
        <Brother t={t} />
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
    { at: 0, label: '木と みちと かんばん', sound: 'pop' },
    { at: 0.9, label: '木の下で 子が まいご。泣いている' },
    { at: COME, label: 'ぼうを もった おにいさんが みちを みまわる' },
    { at: STOP, label: '子を みつけた!', sound: 'pop' },
    { at: CALM, label: '「もう だいじょうぶ」' },
    { at: RUN, label: '子は よろこんで かけよる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '役 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
