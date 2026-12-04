/*
 * 練(ねる): はたおりの ひとが、かたい いとを なべで にて、なんども ねって やわらかく する。
 *
 * ほね(画と絵の対応)
 *   糸(1〜6画目)  … はたおりの ひと(4画目 = どう と あし、1・2画目 = あたま から うで の あたり)
 *   12画目(丨)    … なべ の まんなか(さいごに ぼうを もちあげた とき、ぼう と いとが 立つ ところ)
 *   9〜11画目      … なべ(まわりを かこむ 四角い ところ)と その なか
 *   13・14画目     … なべ の下の たき火(まき の ×)
 *
 * ながれ
 *   たき火 と なべ が できる → かたい いとの たばを もって こまった ひとが あるいてくる
 *   → ぼうで ぐるぐる(なんども)かきまぜる。ぐつぐつ、湯気 → いとが だんだん やわらかく
 *   → ぼうを もちあげると、やわらかい いとが するっと たれる。にっこり
 *   → ほね が ひかって、絵が うすくなり、字「練」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Campfire, LOOKS, mixLimb, Person, Sweat, walk } from '../sceneFigures'

const CHAR = '練'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
/** かきまぜ はじめ と おわり */
const STIR = 2.9
const LIFT = 6.2
const INK = 7.7
const DONE = 10.5
const DURATION = 11.2

const GROUND = 96
/** はたおりの ひとの こし の x(4画目 の あたり) */
const STAND_X = 30
const HEIGHT = 58
/** なべ の まんなか(12画目) */
const POT_X = 67.4
const RIM_Y = 72
const BOTTOM_Y = 87
const THREAD = '#f4b9c8'
const THREAD_DARK = '#e08fa6'
const POT = '#4a4f5c'
const POT_LIGHT = '#6b7183'

type Pt = readonly [number, number]
const lerp = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** ぼう の 先(なべ の なか)の 場所 と、てもと */
function stickAt(t: number): { readonly tip: Pt; readonly hand: Pt; readonly stirring: number } {
  const amp = span(t, STIR, STIR + 0.4) * (1 - span(t, LIFT - 0.3, LIFT + 0.2))
  const phase = (t - STIR) * ((Math.PI * 2) / 0.95)
  const stirTip: Pt = [POT_X - 2 + Math.cos(phase) * 5 * amp, 83 + Math.sin(phase) * 1.6 * amp]
  const lift = span(t, LIFT - 0.1, LIFT + 1, easeInOut)
  const tip = lerp(stirTip, [POT_X + 1, 56], lift)
  return { tip, hand: [tip[0] - 15, tip[1] - 21], stirring: amp }
}

function Fire({ t }: SceneProps) {
  const lit = span(t, 0.1, 0.8, backOut)
  return <Campfire t={t} x={POT_X} y={GROUND} size={1.25 * Math.max(0, lit)} lit={1} />
}

/** なべ の うしろ がわ(ふちの うちがわ)。いとの たばも ここ に 立つ */
function PotBack({ t }: SceneProps) {
  const grow = Math.max(0, span(t, 0.2, 0.9, backOut))
  return (
    <Layer scale={grow} origin={[POT_X, BOTTOM_Y]}>
      <ellipse cx={POT_X} cy={RIM_Y} rx="15.5" ry="3.6" fill={POT} />
      <ellipse cx={POT_X} cy={RIM_Y + 0.6} rx="13" ry="2.6" fill="#8a5a3c" />
    </Layer>
  )
}

/** いとの たば。stiff 1 = かたくて ぴんと はねる、0 = やわらかい ゆるい わ */
function ThreadBundle({ t }: SceneProps) {
  const appear = span(t, 0.7, 1.1)
  if (appear <= 0) return null
  const stiff = 1 - span(t, STIR + 0.3, LIFT - 0.4, easeInOut)
  const strands = [-9, -4.5, 0, 4.5, 9]
  return (
    <g opacity={appear} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {strands.map((dx, i) => {
        const bx = POT_X + dx * 0.8
        const side = i % 2 === 0 ? 1 : -1
        // かたい とき: ぴん と 立って ぎざぎざ。やわらかい とき: まるい ゆるい わ
        const peakY = RIM_Y - 3 - (i % 3) * 3 - stiff * 12
        const tipX = bx + dx * 0.5 + side * stiff * 3
        const stiffD = `M${bx} ${RIM_Y + 1} L${bx + side * 2.2} ${peakY + 5} L${bx - side * 1.6} ${peakY + 2} L${tipX} ${peakY}`
        const softD = `M${bx} ${RIM_Y + 1} Q${bx + dx * 0.4} ${peakY - 2} ${bx + dx * 0.8 + 2} ${RIM_Y - 1}`
        const wob = wave(t + i, 0.9) * (1 - stiff) * 0.8
        return (
          <g key={dx}>
            <path d={stiff > 0.5 ? stiffD : softD} stroke={stiff > 0.5 ? THREAD_DARK : THREAD} strokeWidth="1.5" transform={`translate(${wob} 0)`} />
            {stiff > 0.5 && <path d={softD} stroke={THREAD} strokeWidth="0" />}
          </g>
        )
      })}
    </g>
  )
}

/** なべ の てまえ がわ(ぼう の 先 を かくす) */
function PotFront({ t }: SceneProps) {
  const grow = Math.max(0, span(t, 0.2, 0.9, backOut))
  const heat = span(t, STIR, STIR + 2, easeOut)
  return (
    <Layer scale={grow} origin={[POT_X, BOTTOM_Y]}>
      <path d={`M${POT_X - 15.5} ${RIM_Y} Q${POT_X - 17} ${BOTTOM_Y - 2} ${POT_X - 9} ${BOTTOM_Y} L${POT_X + 9} ${BOTTOM_Y} Q${POT_X + 17} ${BOTTOM_Y - 2} ${POT_X + 15.5} ${RIM_Y} Q${POT_X} ${RIM_Y + 5.5} ${POT_X - 15.5} ${RIM_Y} Z`} fill={POT} />
      <path d={`M${POT_X - 12} ${RIM_Y + 4} Q${POT_X - 13.5} ${RIM_Y + 9} ${POT_X - 10.5} ${RIM_Y + 12}`} fill="none" stroke={POT_LIGHT} strokeWidth="1.6" strokeLinecap="round" />
      {/* もち手 */}
      <circle cx={POT_X - 17} cy={RIM_Y + 4} r="1.7" fill={POT_LIGHT} />
      <circle cx={POT_X + 17} cy={RIM_Y + 4} r="1.7" fill={POT_LIGHT} />
      {/* あつい: ふち が ほんのり あかく */}
      <path d={`M${POT_X - 14.5} ${RIM_Y + 1} Q${POT_X} ${RIM_Y + 6} ${POT_X + 14.5} ${RIM_Y + 1}`} fill="none" stroke="#e8744a" strokeWidth="1" opacity={0.5 * heat} strokeLinecap="round" />
    </Layer>
  )
}

/** ぐつぐつ の あわ と 湯気 */
function Boil({ t }: SceneProps) {
  const show = during(t, STIR - 0.3, LIFT + 0.8, 0.5)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.31, 0.63].map((offset, i) => {
        const p = (((t * 0.9 + offset) % 1) + 1) % 1
        return <circle key={offset} cx={POT_X - 8 + i * 8 + Math.sin(t * 3 + i) * 1.3} cy={RIM_Y - 1 - p * 5} r={0.8 + p * 1.1} fill="#ffffff" opacity={0.85 * (1 - p)} />
      })}
      {[-6, 2, 9].map((dx, i) => {
        const p = (((t * 0.55 + i * 0.33) % 1) + 1) % 1
        const y = RIM_Y - 6 - p * 20
        const x = POT_X + dx + Math.sin(p * 6 + i) * 2.4
        return <path key={dx} d={`M${x} ${y} q2 -2.4 0 -4.8 q-2 -2.4 0 -4.8`} fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity={0.7 * Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** ぼう を もちあげた とき、先 から するっと たれる やわらかい いと */
function HangingThread({ t, tip }: SceneProps & { readonly tip: Pt }) {
  const k = span(t, LIFT + 0.4, LIFT + 1.3, easeOut)
  if (k <= 0) return null
  const len = 25 * k
  const sway = wave(t, 1.6) * 1.2
  return (
    <>
      <path d={`M${tip[0]} ${tip[1] + 0.5} C${tip[0] + 3.5} ${tip[1] + len * 0.3} ${tip[0] - 3 + sway} ${tip[1] + len * 0.7} ${tip[0] + sway} ${tip[1] + len}`} fill="none" stroke={THREAD} strokeWidth="2" strokeLinecap="round" />
      <circle cx={tip[0] + sway} cy={tip[1] + len + 1.4} r={1 * k} fill="#bfe3f7" />
    </>
  )
}

function weaverFace(t: number): 'worried' | 'strain' | 'smile' | 'joy' {
  if (t < STIR + 0.2) return 'worried'
  if (t < LIFT - 0.4) return 'strain'
  if (t < LIFT + 0.9) return 'smile'
  return 'joy'
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const w = walk(t, { from: -18, to: STAND_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 14 })
  const stick = stickAt(t)
  const reach = span(t, ARRIVE - 0.1, ARRIVE + 0.5, easeInOut)
  const stirArm = mixLimb({ swing: 4, bend: 10 }, { to: stick.hand }, reach)
  const walking = t < ARRIVE
  const pose = walking ? { ...w.pose, torso: 4 } : { leftArm: stirArm, torso: 5 + stick.stirring * wave(t - STIR, 0.95) * 2, head: 4 }
  // ぼう: あるく あいだ は 先 を ななめ前へ。あとは なべ の なか へ
  const tools = walking ? { left: { kind: 'stick' as const, angle: -60, length: 26 } } : { left: { kind: 'stick' as const, tip: stick.tip } }
  const sweat = during(t, STIR + 0.6, LIFT - 0.5, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={0} />
        <Fire t={t} />
        <PotBack t={t} />
        <ThreadBundle t={t} />
        <Person {...w} y={GROUND} pose={pose} tools={tools} face={weaverFace(t)} look={{ ...LOOKS.girl, hairStyle: 'bun' }} />
        <PotFront t={t} />
        <Boil t={t} />
        <HangingThread t={t} tip={stick.tip} />
        <Sweat t={t} x={STAND_X + 6} y={GROUND - 54} show={sweat} />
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
    { at: 0, label: 'たき火 と なべ が できる', sound: 'pop' },
    { at: WALK, label: 'かたい いとを もって、こまった ひとが くる' },
    { at: STIR, label: 'ぼうで なんども ぐるぐる ねる', sound: 'pop' },
    { at: LIFT, label: 'やわらかく なった いと が するっと たれる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '練 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
