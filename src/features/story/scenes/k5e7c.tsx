/*
 * 幼(おさない): ちいさな おとうとが、ちからいっぱい たこの いとを ひっぱる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(幺) … たこと 手を むすぶ いと(ちいさな いとの よじれ)
 *                       たこが 空たかく あがって、いとが ぴんと はったとき、左がわの いとの すじに かさなる
 *   4・5画目(力)   … ぐっと ひっぱる ちいさな おとうとの うで と からだ
 *                       (ちからは まだ ちいさい ので、まだ「力」の 形に なりきらない)
 *
 * ながれ
 *   のはらに たこが ねている → ちいさな おとうとが いとを もって あるいてくる
 *   → ぐいっ と ひっぱる けど、たこは すこし はねて おちる(ちからが まだ ちいさい。あせ・ふう)
 *   → もういちど ぐいっ。やっぱり おちる
 *   → 風が ぴゅーっ と ふく。たこが ふわっと あがり、おとうとは びっくり → 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「幼」が のこる
 *
 * 人は Person(あるきは walk)。たこ・いと・風の あと は ここで 描く。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Person, personRig, Sigh, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '幼'

const KITE_RED = '#ee6b5b'
const KITE_RED_DARK = '#d1493d'
const KITE_YELLOW = '#ffd24a'
const STRING = '#7a6a5a'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const ARRIVE = 2.0
const TUG1 = 2.3
const TUG2 = 3.3
const GUST = 4.1
const UP = 4.7
const INK = 6.6
const DONE = 9.4
const DURATION = 10.2

const GROUND = 96
const KID_X = 82
const KID_HEIGHT = 40
/** たこが ねている ばしょ と、空に あがった ばしょ */
const KITE_REST: readonly [number, number] = [32, 91]
const KITE_HIGH: readonly [number, number] = [36, 30]
/** 両手で いとを もつ ばしょ(体の まえ) */
const HANDS: readonly [number, number] = [71, 71]

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const bounce = (t: number, from: number, to: number): number => Math.sin(span(t, from, to) * Math.PI)

/** たこの たかさ(0 = ねている、1 = 空たかく)。2かい はねて おち、風で あがる */
function altitude(t: number): number {
  const hop1 = 0.16 * bounce(t, TUG1 + 0.05, TUG1 + 0.75)
  const hop2 = 0.3 * bounce(t, TUG2 + 0.05, TUG2 + 0.8)
  const rise = easeOut(span(t, GUST, UP + 0.5))
  return Math.min(1, hop1 + hop2 + rise)
}

/** おとうとが からだを うしろへ たおして ひっぱる つよさ(度) */
function pullLean(t: number): number {
  const tug = 7 * bounce(t, TUG1, TUG1 + 0.7) + 8 * bounce(t, TUG2, TUG2 + 0.8)
  const hold = 8 * span(t, GUST, UP, easeInOut)
  return tug + hold
}

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 132, to: KID_X, start: WALK_FROM, end: ARRIVE - 0.1, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const reach = span(t, ARRIVE - 0.4, ARRIVE + 0.1, easeInOut)
  const grip: Limb = { to: HANDS }
  const walkRight: Limb = walking.pose.rightArm ?? { swing: 10, bend: 10 }
  const walkLeft: Limb = walking.pose.leftArm ?? { swing: -10, bend: 10 }
  const strain = t >= ARRIVE + 0.2 && t < GUST
  const face = t < ARRIVE ? 'normal' : strain ? 'strain' : t < GUST + 0.7 ? 'surprised' : t < UP + 1.4 ? 'joy' : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    lean: pullLean(t),
    face,
    gaze: 0,
    gazeY: -0.6 * span(t, TUG1 - 0.2, UP, easeInOut),
    pose: { ...walking.pose, rightArm: mixLimb(walkRight, grip, reach), leftArm: mixLimb(walkLeft, grip, reach), torso: 0, head: -10 * span(t, TUG1 - 0.2, UP) },
  }
}

/** たこ: ひしがた に しっぽ。ねている ときは よこだおし */
function Kite({ t, alt }: { readonly t: number; readonly alt: number }) {
  const fly = easeInOut(Math.min(1, alt * 3))
  const x = lerp(KITE_REST[0], KITE_HIGH[0], easeOut(alt)) + wave(t, 1.3) * 1.6 * alt
  const y = lerp(KITE_REST[1], KITE_HIGH[1], alt)
  const tilt = lerp(78, -16 + wave(t, 1.1) * 6, fly)
  const tailWave = wave(t, 0.9) * 1.8
  return (
    <Layer x={x} y={y} rotate={tilt} origin={[0, 0]}>
      {/* しっぽ(下へ たれて ゆれる) */}
      <path d={`M0 6 q${3 + tailWave} 3 0 6 q${-3 - tailWave} 3 0 6 q${3 + tailWave} 3 0 6`} fill="none" stroke={KITE_RED_DARK} strokeWidth="0.9" strokeLinecap="round" />
      <circle cx={tailWave * 0.4} cy="12" r="1.5" fill={KITE_YELLOW} />
      <circle cx={-tailWave * 0.4} cy="21" r="1.5" fill={KITE_YELLOW} />
      <path d="M0 -8 L6 0 L0 6.5 L-6 0 Z" fill={KITE_RED} />
      <path d="M0 -8 L6 0 L0 0 Z M0 6.5 L-6 0 L0 0 Z" fill={KITE_RED_DARK} />
      <path d="M0 -8 V6.5 M-6 0 H6" stroke="#ffffff" strokeWidth="0.6" opacity="0.8" strokeLinecap="round" />
    </Layer>
  )
}

/** いと: てから たこまで。たこが おちている ときは たるんで、ひっぱると ぴんと はる */
function Line({ hand, kite, slack }: { readonly hand: readonly [number, number]; readonly kite: readonly [number, number]; readonly slack: number }) {
  const mx = (hand[0] + kite[0]) / 2
  const my = (hand[1] + kite[1]) / 2 + slack
  return <path d={`M${hand[0].toFixed(2)} ${hand[1].toFixed(2)} Q${mx.toFixed(2)} ${my.toFixed(2)} ${kite[0].toFixed(2)} ${kite[1].toFixed(2)}`} fill="none" stroke={STRING} strokeWidth="0.7" strokeLinecap="round" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const hand = rig.world.arms.right.end
  const alt = altitude(t)
  const kiteX = lerp(KITE_REST[0], KITE_HIGH[0], easeOut(alt)) + wave(t, 1.3) * 1.6 * alt
  const kiteY = lerp(KITE_REST[1], KITE_HIGH[1], alt)
  // ぴんと はる のは 風で あがった あと と ひっぱった しゅんかん
  const taut = Math.max(span(t, GUST, UP + 0.3), bounce(t, TUG1, TUG1 + 0.6), bounce(t, TUG2, TUG2 + 0.7))
  const slack = lerp(9, 0.6, taut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const bird = span(t, UP + 0.8, UP + 3.6)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[8, 30, 56, 100]} />
        <Layer opacity={span(t, WALK_FROM + 0.3, WALK_FROM + 0.9)}>
          <Line hand={hand} kite={[kiteX, kiteY + 1]} slack={slack} />
        </Layer>
        <Kite t={t} alt={alt} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...kid} />
        </Layer>
        <Sweat t={t} x={head[0] + 3} y={head[1] - 5} show={during(t, TUG1 + 0.3, GUST - 0.2, 0.2)} dir={1} />
        <Sigh x={head[0] - 4} y={head[1] + 4} p={span(t, TUG1 + 0.8, TUG2, easeOut)} show={during(t, TUG1 + 0.8, TUG2, 0.15)} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - 8} show={during(t, UP + 0.5, UP + 2.4, 0.3)} />
        {/* 風: 右の 空から ひだりへ ふく */}
        <Wind t={t} show={during(t, GUST - 0.2, UP, 0.25)} />
        {bird > 0 && bird < 1 && <Bird x={lerp(122, 62, bird)} y={14 + Math.sin(bird * 6) * 2} t={t} flying facing="left" size={0.9} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** 風 の すじ(ぴゅーっ)。すじ は 右から ひだりへ ながれる */
function Wind({ t, show }: { readonly t: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#b8cde0" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.4, 0.75].map((offset, i) => {
        const p = (((t * 1.2 + offset) % 1) + 1) % 1
        const x = 108 - p * 70
        const y = 22 + i * 9
        return <path key={offset} d={`M${x.toFixed(2)} ${y} h-11 q-3 0 -3 2.4 q0 1.8 1.8 1.8`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'のはらに たこが ねている', sound: 'pop' },
    { at: WALK_FROM, label: 'ちいさな おとうとが いとを もって くる' },
    { at: TUG1, label: 'ぐいっ。でも ちからが ちいさい', sound: 'pop' },
    { at: TUG2, label: 'もういちど ぐいっ' },
    { at: GUST, label: '風が ぴゅーっ。たこが あがる', sound: 'pop' },
    { at: UP + 0.5, label: 'やった! と にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '幼 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
