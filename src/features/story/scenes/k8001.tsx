/*
 * 老(ろう): かみの ながい おじいさんが、つえを ついて ゆっくり あるく。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(耂の 上)  … ながい かみ・あたま・からだ(おじいさんの 上半身 あたり)
 *   4画目(ノ)          … つえ と、まえへ かたむいた せなか の すじ(だいたい 同じ むき)
 *   5・6画目(匕)       … 出会う 子ども と おじいさんの あし もと(ひと と ひと)
 *   (おじいさん は 現実の 形で 描く。字の 画 とは だいたい 同じ 場所・同じ むき に なれば よい)
 *
 * ながれ
 *   おじいさん が つえを ついて、ゆっくり あるいてくる(ちょっと さびしそう)
 *   → むこうから 子どもが 手を ふって かけよってくる
 *   → おじいさん は にっこり、ながい かみを ゆらして 手を ふりかえす
 *   → ほね が ひかって、絵が うすくなり、字「老」が のこる
 */
import { during, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, LOOKS, mixLimb, PALETTE, Person, personRig, walk, type Expression } from '../sceneFigures'

const CHAR = '老'

/** くぎり の時間(秒) */
const ELDER_IN = 0.15
/** おじいさん が たちどまる */
const STOP = 4.3
/** 子どもが あらわれる・ついて とまる */
const KID_IN = 2.3
const KID_STOP = 4.6
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const ELDER_X = 44
const ELDER_HEIGHT = 54
const KID_X = 76

/** ながい しろい かみ。あたまの うしろ(左がわ)から せなか の まん中 まで たれる。あたまの まんなか が 0,0、はんけい 1 */
function LongHair({ sway }: { readonly sway: number }) {
  const tip = -1.15 - sway * 0.12
  return (
    <g>
      <path d={`M-0.1 -0.98 Q-0.95 -0.95 -1.02 -0.1 Q-1.1 0.9 ${tip - 0.15} 2.9 Q${tip + 0.35} 3.05 ${tip + 0.55} 2.85 Q-0.55 1.2 -0.5 0.1 Z`} fill={PALETTE.hairGray} />
      <path d={`M-0.75 0.3 Q-0.95 1.4 ${tip + 0.1} 2.7`} fill="none" stroke="#ffffff" strokeWidth="0.1" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

/** おじいさんの すがた。つえ を 手前の うで で つく */
function Elder({ t }: SceneProps) {
  const w = walk(t, { from: -10, to: ELDER_X, start: ELDER_IN, end: STOP, build: 'elder', height: ELDER_HEIGHT, step: 9, armSwing: 8 })
  const greet = span(t, KID_STOP - 0.2, KID_STOP + 0.3)
  const face: Expression = greet > 0.5 ? 'joy' : t < KID_IN + 0.8 ? 'worried' : 'smile'
  // 手前の うで(左): つえ を 前に つく。うごいても つえの さきは じめん
  const caneArm = { swing: 22, bend: 10 }
  // むこうの うで(右): 子どもに 手を ふりかえす
  const wave2 = { swing: 122, bend: 12 + wave(t, 0.5) * 14 }
  const rightArm = mixLimb(w.pose.rightArm ?? { swing: 4, bend: 12 }, wave2, greet)
  const base = { ...w, y: GROUND, face, pose: { ...w.pose, leftArm: caneArm, rightArm } }
  const hand = personRig(base).world.arms.left.end
  const tip: readonly [number, number] = [hand[0] + 5, GROUND]
  const sway = wave(t, 0.9) * (0.5 + greet) + (w.moving ? wave(t, 0.8) : 0)
  return (
    <Person
      {...base}
      look={{ ...LOOKS.elder, hairStyle: 'bald' }}
      tools={{ left: { kind: 'stick', tip } }}
      headwear={<LongHair sway={sway} />}
    />
  )
}

/** 子ども。手を ふりながら かけよって、おじいさんの そばで とまる */
function Kid({ t }: SceneProps) {
  if (t < KID_IN) return null
  const w = walk(t, { from: 126, to: KID_X, start: KID_IN, end: KID_STOP, build: 'child', height: 44, step: 17 })
  const cheer = wave(t, 0.5)
  const hello = { swing: 122, bend: 10 + cheer * 14 }
  const rightArm = mixLimb(w.pose.rightArm ?? { swing: 4, bend: 12 }, hello, span(t, KID_IN + 0.1, KID_IN + 0.5))
  const hop = Math.abs(wave(t - KID_STOP, 0.55)) * 1.8 * during(t, KID_STOP, DONE - 1, 0.3)
  return <Person {...w} y={GROUND} look={LOOKS.boy} face="joy" lift={hop} pose={{ ...w.pose, rightArm }} />
}

/** 子どもの 「こんにちは」の こえ */
function Hello({ t }: SceneProps) {
  const show = during(t, KID_IN + 0.5, KID_STOP + 0.6, 0.25)
  if (show <= 0) return null
  const x = mix(t, KID_IN, KID_STOP, 108, KID_X)
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - KID_IN + offset) % 1) / 1
        return <path key={offset} d={`M${x - 8 - p * 7} ${50 - p} Q${x - 10 - p * 7} 52.4 ${x - 8 - p * 7} ${54.8 + p}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** ちょうちょ が ひらひら。のどかな さんぽ */
function Flutter({ t }: SceneProps) {
  const p = span(t, 1.0, DONE - 1)
  if (p <= 0) return null
  return <Butterfly x={20 + p * 70} y={72 + Math.sin(p * 11) * 6} t={t} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flutter t={t} />
        <Elder t={t} />
        <Kid t={t} />
        <Hello t={t} />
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
    { at: 0, label: '…', sound: 'pop' },
    { at: ELDER_IN, label: 'かみの ながい おじいさんが つえを ついて あるく' },
    { at: KID_IN, label: '子どもが 手を ふって かけてくる', sound: 'pop' },
    { at: KID_STOP, label: 'おじいさん は にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '老 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
