/*
 * 招(まねく): たんじょうびの子が、手を ふって「おいで」と よんで、ともだちを まねく。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(扌) … たんじょうびの子 の からだ(2画目 = あたま から あし)と、
 *                  よぶ ときに あげて ふる 手(だいたい 同じ 場所・同じ 向き)
 *   4・5画目(刀) … 子の くち から ひろがる「おいで」の ふきだし(まるい わく と、とがった しっぽ)
 *   6〜8画目(口) … たんじょうびの プレゼントの はこ(四角い 口の形)
 *
 * ながれ
 *   かざり が ぽん ぽん と かざられ、プレゼントが おかれる → たんじょうびの子が まっているのに、
 *   ともだちは とおくで たちどまって、はいって こられない(さびしい)
 *   → 子が 手を ふって「おいで!」と よぶ(ふきだし) → ともだちが はっと 気づいて、あるいてくる
 *   → 2人とも 大よろこび → ほね が ひかって、絵が うすくなり、字「招」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Crate, Hearts, LOOKS, mixLimb, Notice, Person, personRig, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '招'

/** くぎり の時間(秒) */
const PRESENT = 0.5
const HOST = 0.9
/** ともだちが とおくで たちどまる */
const STOP = 2.0
/** 子が 手を ふって「おいで」と よぶ */
const CALL = 2.6
/** ともだちが 気づいて あるきだす */
const COME = 3.4
const ARRIVE = 5.3
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const HOST_X = 32
const FRIEND_STOP_X = 100
const FRIEND_GOAL_X = 52
const HEIGHT = 44

/** たんじょうびの ぼうし(あたまの まんなか が 0,0、半径 1) */
const PARTY_HAT = (
  <g>
    <path d="M-0.55 -0.78 L-0.02 -1.95 L0.55 -0.78 Z" fill="#f0a43c" />
    <path d="M-0.34 -1.2 L0.3 -1.2" stroke="#ffffff" strokeWidth="0.14" strokeLinecap="round" />
    <circle cx="-0.02" cy="-1.98" r="0.17" fill="#e9799b" />
  </g>
)

/** かべ に かざる はた(ガーランド)。ぽん ぽん と じゅんに ひらく */
const FLAG_COLORS = ['#e9799b', '#ffd24a', '#7cc4f2', '#8bd69a', '#f0a43c']
function Garland({ t }: SceneProps) {
  const flags = Array.from({ length: 11 }, (_, i) => i)
  return (
    <g>
      <path d="M0 5 Q54 15 109 5" fill="none" stroke="#a88f6c" strokeWidth="0.6" />
      {flags.map((i) => {
        const x = 5 + i * 9.8
        const p = (x / 109)
        const y = 5 + 2 * 10 * p * (1 - p) * 1.0 + 0.2
        const k = span(t, 0.1 + i * 0.04, 0.45 + i * 0.04, backOut)
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${Math.max(0, k)})`}>
            <path d="M-2.2 0 L2.2 0 L0 4.6 Z" fill={FLAG_COLORS[i % FLAG_COLORS.length]} />
          </g>
        )
      })}
    </g>
  )
}

/** プレゼント。6〜8画目(口)の 四角い はこ。ぽん と おかれる */
function Present({ t }: SceneProps) {
  const k = span(t, PRESENT, PRESENT + 0.5, backOut)
  return (
    <Layer scale={Math.max(0, k)} origin={[72, 91]}>
      <Crate x={72} y={80.5} width={30} color="#e9799b" />
      <path d="M72 64.6 q-6 -6 -8 -1.6 q2 3 8 1.6 q6 1.4 8 -1.6 q-2 -4.4 -8 1.6 Z" fill="#ffd24a" />
    </Layer>
  )
}

/** 「おいで!」の ふきだし。子の くち の ほう へ しっぽ が のびる */
function Bubble({ t }: SceneProps) {
  const show = during(t, CALL + 0.1, COME + 1.6, 0.25)
  if (show <= 0) return null
  const pop = Math.max(0, span(t, CALL + 0.1, CALL + 0.5, backOut))
  const wob = wave(t, 0.45)
  return (
    <Layer scale={pop} origin={[48, 46]} opacity={show}>
      <path d="M52 22 Q52 17 58 17 L86 17 Q93 17 93 24 L93 38 Q93 45 86 45 L62 45 L47 54 L53 44 Q52 43 52 38 Z" fill="#ffffff" stroke="#f0a43c" strokeWidth="1.2" strokeLinejoin="round" />
      {/* こえ の すじ。ともだちの ほうへ ひろがる */}
      <g fill="none" stroke="#f0a43c" strokeWidth="1.5" strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${64 + i * 8 + wob * 0.8} ${25 - i * 0.6} Q${68 + i * 8 + wob * 0.8} 31 ${64 + i * 8 + wob * 0.8} ${37 + i * 0.6}`} />
        ))}
      </g>
    </Layer>
  )
}

/** たんじょうびの子(主役)。まっている → 手を ふって よぶ → 大よろこび */
function Host({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0.3, HOST, backOut))
  if (pop <= 0) return null
  const face: Expression = t < CALL ? 'sad' : t < ARRIVE ? 'joy' : 'joy'
  const raise = span(t, CALL, CALL + 0.4, easeOut)
  const cheer = span(t, ARRIVE, ARRIVE + 0.4, easeOut)
  // 画面の 右の うで(この子の 左うで)を あげて ふる。ともだちの ほうへ
  const wave1 = { swing: 8 + 140 * raise, bend: -4 + 20 * raise + wave(t, 0.5) * 14 * raise * (1 - cheer) }
  const left = mixLimb(wave1, { swing: 150, bend: 12 }, cheer)
  const right = mixLimb({ swing: 8, bend: -5 }, { swing: 150, bend: 12 }, cheer)
  const hop = Math.abs(wave(t - ARRIVE, 0.55)) * 2.4 * during(t, ARRIVE, INK, 0.15)
  return (
    <Layer scale={pop} origin={[HOST_X, GROUND]}>
      <Person x={HOST_X} y={GROUND} facing="front" build="child" height={HEIGHT} look={LOOKS.girl} face={face} gaze={t < CALL ? 0.9 : 0.7} lift={hop} headwear={PARTY_HAT} pose={{ rightArm: right, leftArm: left }} />
    </Layer>
  )
}

/** ともだち。とおくで たちどまる → 気づく → あるいてくる → 大よろこび */
function Friend({ t }: SceneProps) {
  const come = walk(t, { from: FRIEND_STOP_X, to: FRIEND_GOAL_X, start: COME, end: ARRIVE, build: 'child', height: HEIGHT, step: HEIGHT * 0.34 })
  const enter = walk(t, { from: 128, to: FRIEND_STOP_X, start: 0.9, end: STOP, build: 'child', height: HEIGHT, step: HEIGHT * 0.34 })
  const plan = t < COME - 0.05 ? enter : come
  const cheer = span(t, ARRIVE, ARRIVE + 0.4, easeOut)
  const face: Expression = t < CALL + 0.3 ? 'worried' : t < COME ? 'surprised' : t < ARRIVE ? 'smile' : 'joy'
  const hop = Math.abs(wave(t - ARRIVE - 0.2, 0.55)) * 2.2 * during(t, ARRIVE + 0.2, INK, 0.15)
  // ついたら 子の ほうへ むきなおり、りょうてを あげて よろこぶ(よこむき の まま だと 手が 顔に かさなる)
  const up = { swing: 150, bend: 12 }
  const pose = t < ARRIVE ? plan.pose : { rightArm: mixLimb({ swing: 8, bend: -5 }, up, cheer), leftArm: mixLimb({ swing: 8, bend: -5 }, up, cheer) }
  const turn = turnAround(t, ARRIVE, 'left', 'front')
  return <Person {...plan} {...(t < ARRIVE ? {} : turn)} y={GROUND} look={{ ...LOOKS.boy }} face={face} lift={hop} pose={pose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const hostRig = personRig({ x: HOST_X, y: GROUND, facing: 'front', build: 'child', height: HEIGHT })
  const head = hostRig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Garland t={t} />
        <Present t={t} />
        <Host t={t} />
        <Friend t={t} />
        <Notice x={FRIEND_STOP_X} y={GROUND - HEIGHT - 4} r={7} show={during(t, CALL + 0.4, COME, 0.1)} dir={1} />
        <Bubble t={t} />
        <Hearts t={t} x={head[0] + 12} y={GROUND - HEIGHT - 6} show={during(t, ARRIVE + 0.1, INK, 0.25)} />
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
    { at: 0, label: 'かざり と プレゼント', sound: 'pop' },
    { at: HOST, label: 'たんじょうびの子が ともだちを まっている' },
    { at: CALL, label: '手を ふって「おいで」と よぶ', sound: 'pop' },
    { at: COME, label: 'ともだちが あるいてくる' },
    { at: ARRIVE, label: 'みんな 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '招 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
