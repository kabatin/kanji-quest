/*
 * 法(ほう): まほうの つえを ふると、水たまりの 水が すうっと きえさる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵)  … 水たまり と、そこから とびちる 水の つぶ(左がわ)
 *   4画目(一)     … つえの さきから ひろがる まほうの ひかり
 *   5画目(丨)     … とんがりぼうし の まほうつかい(たてに ながい すがた)
 *   6画目(一)     … つえを ふる うで の たかさ
 *   7・8画目      … ながい ローブ の すそ(絵の 点は とくに 作らない。字は <Ink> が書く)
 *
 * ながれ
 *   雨が ふって 水たまり が できる → まほうつかい が あるいてきて、道が 水で とおれず こまる
 *   → 「はっ」と ひらめいて つえを ふりあげる → ひとふり ふたふり で 水が ちいさく なって きえる
 *   → 大よろこび → ほね が ひかって、絵が うすくなり、字「法」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Notice, PALETTE, Person, Pond, Question, Rain, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '法'

/** くぎり の時間(秒) */
const RAIN_END = 1.5
const WALK = 1.2
const STOP = 3.0
/** 「はっ」と ひらめく */
const IDEA = 4.1
const SWING = 4.7
const GONE = 6.3
const INK = 6.9
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** まほうつかい(おとな)の こし の x。5画目の たて線 の あたり */
const WIZ_X = 69
/** 水たまり の まんなか(1〜3画目の あたり) */
const POND_X = 25
const POND_Y = 88
const POND_RX = 21
const POND_RY = 6.4

/** つえ を ふる しゅんかん の つえの さき(ふり あげ → ひとふり → ふたふり) */
function wandTip(t: number): readonly [number, number] {
  const raise = span(t, IDEA, SWING, easeOut)
  const swing = wave(t - SWING, 0.9) * during(t, SWING, GONE, 0.2)
  const down = 1 - span(t, GONE, GONE + 0.7, easeInOut)
  const x = mix(t, IDEA, SWING, 54, 44, easeOut) + swing * 6
  const y = 90 + (30 - 90) * raise * down - swing * 2
  return [x, t < IDEA ? 94 : y]
}

/** まほうつかい の ぼうし(あたまの まんなか が 0,0、半径 1)。とんがって、つばが ある */
function WizardHat() {
  return (
    <g>
      <ellipse cx="0.05" cy="-0.72" rx="1.45" ry="0.3" fill="#3c3d86" />
      <path d="M-1.02 -0.74 Q-0.7 -1.5 -0.1 -2.5 Q0.2 -2.7 0.5 -2.3 Q0.9 -1.5 1.04 -0.74 Z" fill="#4a4cab" />
      <path d="M-0.98 -0.9 L1.02 -0.9 L0.98 -1.1 L-0.92 -1.1 Z" fill="#ffd24a" />
    </g>
  )
}

/** 主役の まほうつかい。左むき。あるく → こまる → ひらめく → つえを ふる → よろこぶ */
function Wizard({ t }: SceneProps) {
  const walking = walk(t, { from: 128, to: WIZ_X, start: WALK, end: STOP, build: 'adult', height: 58, armSwing: 14 })
  const arrived = t >= STOP
  const face: Expression = t < STOP ? 'normal' : t < IDEA ? 'worried' : t < GONE - 0.3 ? 'surprised' : 'joy'
  const tip = wandTip(t)
  const raise = span(t, IDEA, SWING, easeOut) * (1 - span(t, GONE, GONE + 0.7, easeInOut))
  const hop = Math.abs(wave(t - (GONE + 0.2), 0.55)) * 2.2 * during(t, GONE + 0.2, INK, 0.1)
  // まごまご する とき の 小さな ゆれ
  const fidget = arrived && t < IDEA ? wave(t, 1.1) * 3 : 0
  const holdHand: readonly [number, number] = [mix(t, IDEA, SWING, 61, 57, easeOut), mix(t, IDEA, SWING, 76, 54, easeOut)]
  const pose: PersonPose = arrived
    ? {
        rightArm: raise > 0 ? { to: holdHand } : { swing: 14 + fidget, bend: 20 },
        leftArm: t < IDEA ? { swing: 10, bend: 60 + fidget * 4 } : { swing: 12, bend: 10 },
        head: t < IDEA ? 6 : -4,
      }
    : { ...walking.pose, rightArm: { swing: 6, bend: 10 } }
  return (
    <Person
      {...walking}
      y={GROUND}
      lift={hop}
      face={face}
      look={{ hair: PALETTE.hair, top: '#6b57c9', bottom: '#4b3f9c', hairStyle: 'short' }}
      pose={pose}
      headwear={<WizardHat />}
      tools={{ right: raise > 0 ? { kind: 'stick', tip } : { kind: 'stick', angle: 95, length: 44 } }}
    />
  )
}

/** つえの さきから ふりまかれる ほしの つぶ(水を きえさせる まほう) */
function MagicStars({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SWING, GONE + 0.3, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.25, 0.5, 0.75].map((offset, i) => {
        const p = ((t - SWING + offset) % 1) / 1
        const sx = x - p * (14 + i * 3)
        const sy = y + p * (30 - i * 3) + Math.sin(p * 6 + i) * 2
        return <path key={offset} d="M0 -2.4 L0.7 -0.7 L2.4 0 L0.7 0.7 L0 2.4 L-0.7 0.7 L-2.4 0 L-0.7 -0.7 Z" fill="#ffe27a" opacity={1 - p} transform={`translate(${sx} ${sy}) scale(${1.1 + 0.7 * (1 - p)})`} />
      })}
    </g>
  )
}

/** 水が きえる とき、たちのぼる 水の つぶ(下から 上へ) */
function Bubbles({ t }: SceneProps) {
  const show = during(t, SWING + 0.3, GONE + 0.4, 0.2)
  if (show <= 0) return null
  const fill = mix(t, SWING + 0.2, GONE, 1, 0, easeInOut)
  return (
    <g opacity={show}>
      {[0, 0.2, 0.4, 0.6, 0.8].map((offset, i) => {
        const p = ((t - SWING + offset * 1.2) % 1.2) / 1.2
        return <circle key={offset} cx={POND_X - 12 + i * 6 + Math.sin(p * 6 + i) * 1.5} cy={POND_Y - 2 - p * 26} r={Math.max(0, 1 + (i % 2) * 0.7) * fill + 0.2} fill={PALETTE.waterLight} opacity={(1 - p) * 0.9} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const rain = during(t, 0, RAIN_END + 0.4, 0.4)
  // 雨で 水たまり が たまり、まほうで ちいさく なって きえる
  const fill = t < GONE ? Math.min(span(t, 0.2, RAIN_END), 1) * (1 - span(t, SWING + 0.2, GONE, easeInOut)) : 0
  const tip = wandTip(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={0} overcast={rain} />
        <Rain t={t} amount={rain * 0.8} ground={GROUND} />
        <Pond t={t} x={POND_X} y={POND_Y} rx={POND_RX} ry={POND_RY} fill={fill} ripple={rain} />
        <Bubbles t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.1)}>
          <Wizard t={t} />
          <Sweat t={t} x={WIZ_X - 8} y={42} show={during(t, STOP + 0.2, IDEA - 0.1, 0.2)} dir={1} />
          <Question x={WIZ_X - 10} y={32} show={during(t, STOP + 0.3, IDEA - 0.1, 0.2)} t={t} />
          <Notice x={WIZ_X - 11} y={36} r={4} show={during(t, IDEA - 0.05, SWING, 0.15)} dir={-1} />
        </Layer>
        <MagicStars t={t} x={tip[0]} y={tip[1]} />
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
    { at: 0, label: '雨で 水たまり が できる', sound: 'pop' },
    { at: WALK, label: 'まほうつかい が あるいてくる' },
    { at: STOP, label: '水で とおれず こまる' },
    { at: IDEA, label: '「はっ」と つえを ふりあげる', sound: 'pop' },
    { at: SWING, label: 'つえを ひとふり。水が すうっと きえさる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '法 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
