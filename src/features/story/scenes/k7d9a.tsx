/*
 * 続(つづく): たこの 糸を のばすと、たこは 空まで たかく、糸は どこまでも つづく。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(糸の うえ)… (絵では とくに 作らない。字は <Ink> が書く)
 *   4画目(丨)         … たこあげを する 子の からだ
 *   5・6画目           … (子の あしもと。字は <Ink> が書く)
 *   7画目(一)         … たこの よこぼね
 *   8画目(丨)         … たこの たてぼね
 *   9〜13画目          … (たこの すぐ下から 空。字は <Ink> が書く)
 *
 * ながれ
 *   子が たこを あげて いるけれど、糸が みじかくて たこは ひくい ところで ふらふら
 *   → 風が ふいて、子が 糸を するする のばす(いとまきが くるくる まわる)
 *   → たこは ぐんぐん 空へ のぼり、子は 見上げて 大よろこび
 *   → 糸は どこまでも つづく → ほね が ひかって、絵が うすくなり、字「続」が のこる
 */
import { backOut, during, easeInOut,inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, Wind, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '続'

/** くぎり の時間(秒) */
const POP = 0.9
/** 風が ふいて、糸を のばしはじめる */
const GUST = 2.0
const RISE = 2.4
/** たこが いちばん 高い ところに ついた */
const UP = 5.2
const INK = 6.4
const DONE = 9.5
const DURATION = 10.2

const GROUND = 96
/** 子(こし)の x。からだ が 4画目に のる */
const KID_X = 30
const KID_HEIGHT = 44
/** たこの まんなか。たて・よこぼね が 7・8画目に のる */
const KITE_END: readonly [number, number] = [68.4, 25.3]
const KITE_START: readonly [number, number] = [60, 58]

/** たこ(まんなか を 0,0 に した 形)。よこぼね・たてぼね の はし */
const TOP: readonly [number, number] = [-1.7, -15]
const BOTTOM: readonly [number, number] = [0.1, 13.6]
const LEFT: readonly [number, number] = [-19, 1.9]
const RIGHT: readonly [number, number] = [20.4, -1.3]

const SPOOL = '#e8a33c'
const STRING = '#8d8a96'
const KITE_RED = '#ee6a6a'
const KITE_YELLOW = '#ffd24a'

const kitePoint = (p: readonly [number, number]) => `${p[0]} ${p[1]}`

/** たこの いま の 場所と かたむき。のぼるほど おちつく */
function kiteAt(t: number) {
  const rise = span(t, RISE, UP, easeInOut)
  const calm = span(t, UP - 0.2, UP + 0.8)
  const flutter = 1 - calm
  return {
    x: mix(t, RISE, UP, KITE_START[0], KITE_END[0], easeInOut) + wave(t, 1.3) * 2.2 * flutter,
    y: mix(t, RISE, UP, KITE_START[1], KITE_END[1], easeInOut) + wave(t, 0.8) * 2.4 * flutter * (1 - rise * 0.5),
    rotate: (wave(t, 0.9) * 13 + wave(t, 0.37) * 5) * flutter,
    rise,
    flutter,
  }
}

/** たこ ほんたい と しっぽ */
function Kite({ t, x, y, rotate, flutter, pop }: { readonly t: number; readonly x: number; readonly y: number; readonly rotate: number; readonly flutter: number; readonly pop: number }) {
  const sway = 1.2 + flutter * 2.4
  const tail = [0, 1, 2, 3, 4, 5, 6].map((i) => [BOTTOM[0] + Math.sin(t * 5 - i * 0.9) * sway * (i / 6) * 1.6, BOTTOM[1] + i * 3.3] as const)
  const tailPath = tail.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ')
  const center = '0 0'
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${Math.max(0, pop)})`}>
      {/* しっぽ(ひらひら)と リボン */}
      <path d={tailPath} fill="none" stroke={KITE_RED} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      {[2, 4, 6].map((i) => (
        <g key={i} transform={`translate(${tail[i][0].toFixed(2)} ${tail[i][1].toFixed(2)})`}>
          <path d="M0 0 L-2.4 -1.5 L-2.4 1.5 Z M0 0 L2.4 -1.5 L2.4 1.5 Z" fill={i === 4 ? KITE_YELLOW : KITE_RED} />
        </g>
      ))}
      {/* 4まいの かみ(2色) */}
      <path d={`M${kitePoint(TOP)} L${center} L${kitePoint(LEFT)} Z`} fill={KITE_RED} />
      <path d={`M${kitePoint(TOP)} L${center} L${kitePoint(RIGHT)} Z`} fill={KITE_YELLOW} />
      <path d={`M${kitePoint(BOTTOM)} L${center} L${kitePoint(LEFT)} Z`} fill={KITE_YELLOW} />
      <path d={`M${kitePoint(BOTTOM)} L${center} L${kitePoint(RIGHT)} Z`} fill={KITE_RED} />
      {/* ほね(たて・よこの ぼう) */}
      <path d={`M${kitePoint(TOP)} L${kitePoint(BOTTOM)} M${kitePoint(LEFT)} L${kitePoint(RIGHT)}`} stroke={PALETTE.bark} strokeWidth="1" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** 子の 場所と かっこう。手の 場所(いとまきの いち)も 返す */
function kidAt(t: number) {
  const gust = span(t, GUST, GUST + 0.5)
  const look = span(t, GUST, GUST + 0.7)
  const raise = span(t, GUST, UP, easeInOut)
  const face: Expression = t < GUST ? 'worried' : t < GUST + 0.8 ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - UP, 0.6)) * 2 * during(t, UP, UP + 1.6, 0.15)
  // いとまきを もつ うで: ひくい ところ → たこの ほうへ 手を のばす。ほんとうに 手が とどく ところまで
  const lowHand: readonly [number, number] = [38, 73]
  const highHand: readonly [number, number] = [41, 58]
  const pose: PersonPose = {
    leftArm: mixLimb({ to: lowHand }, { to: highHand }, raise),
    rightArm: { swing: 8 + gust * 6, bend: 12 },
    head: -2 - look * 10,
  }
  const props = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'right', look: LOOKS.boy, face, gazeY: -0.3 - look * 0.7, lift: hop, pose } as const
  const rig = personRig(props)
  return { props, hand: rig.world.arms.left.end, head: rig.world.head }
}

/** いとまきと 糸。糸は のばすほど たこへ ぴんと はる */
function StringAndSpool({ t, hand, kite }: { readonly t: number; readonly hand: readonly [number, number]; readonly kite: readonly [number, number] }) {
  const taut = span(t, RISE, UP, easeInOut)
  const sag = 7 * (1 - taut) + 1.4
  const mx = (hand[0] + kite[0]) / 2
  const my = (hand[1] + kite[1]) / 2 + sag
  // のばすあいだ、いとまきが くるくる まわる
  const spin = span(t, RISE, UP, easeInOut) * 900
  return (
    <>
      <path d={`M${hand[0]} ${hand[1]} Q${mx} ${my} ${kite[0]} ${kite[1]}`} fill="none" stroke={STRING} strokeWidth="0.55" strokeLinecap="round" />
      <g transform={`translate(${hand[0]} ${hand[1]})`}>
        <circle r="2.5" fill={SPOOL} />
        <g transform={`rotate(${spin})`} stroke="#b97a1c" strokeWidth="0.6" strokeLinecap="round">
          <path d="M-1.7 0 L1.7 0 M0 -1.7 L0 1.7" />
        </g>
        <circle r="0.7" fill="#fff4d6" />
      </g>
    </>
  )
}

/** そらを とぶ 小鳥(たこが たかく あがった ころ) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 4.0, 7.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 52} y={48 + Math.sin(p * 6) * 2} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const kite = kiteAt(t)
  const pop = span(t, 0.3, POP, backOut)
  const kitePop = span(t, 0.2, 0.8, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 11]} clouds={[[-2, 54, 0.8]]} />
        <PassingBird t={t} />
        <Wind t={t} x={2} y={44} show={during(t, GUST - 0.1, GUST + 1.7, 0.25)} reach={34} />
        <Layer opacity={span(t, 0.3, 0.6)}>
          <StringAndSpool t={t} hand={kid.hand} kite={[kite.x, kite.y]} />
        </Layer>
        <Kite t={t} x={kite.x} y={kite.y} rotate={kite.rotate} flutter={kite.flutter} pop={kitePop} />
        <Layer scale={pop} origin={[KID_X, GROUND]}>
          <Person {...kid.props} />
          <Sweat t={t} x={kid.head[0] - 5} y={kid.head[1] - 6} show={during(t, 1.0, GUST, 0.2)} />
          <Hearts t={t} x={kid.head[0] + 4} y={kid.head[1] - 9} show={during(t, UP + 0.3, INK, 0.3)} />
        </Layer>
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
    { at: 0, label: 'たこが ひくい ところで ふらふら', sound: 'pop' },
    { at: GUST, label: '風が ふいて、糸を のばす', sound: 'pop' },
    { at: RISE + 0.6, label: 'たこが ぐんぐん 空へ のぼる' },
    { at: UP, label: '糸は どこまでも つづく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '続 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
