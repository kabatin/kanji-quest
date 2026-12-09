/*
 * 宙(ちゅう): 空の おおきな やねの むこうへ、ロケットが とんで いく。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … やねの てっぺんで ぴかっと ひかる 小さな 星
 *   2画目      … 空の おおきな やね(くも)の ひだりの はし
 *   3画目(一)  … 空の おおきな やね(くもの 天じょう)
 *   4・5・7・8画目 … ロケットを ささえる 発射台の わく(はしら・うえの よこぼう・よこぼう)
 *   6画目(丨)  … 発射台の まんなかに 立つ ロケット(と、のぼっていく けむりの すじ)
 *
 * ながれ
 *   空に おおきな くもの やねが かかる → 発射台に ロケットが たつ。子どもが あるいてきて見あげる
 *   → ランプが 赤から 緑に かわって、ごおーっと ひを ふく → ロケットが のぼり、やねの むこうへ きえる
 *   → 子どもは ばんざい。まっすぐな けむりの すじが のこる
 *   → ほね が ひかって、絵が うすくなり、字「宙」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, PALETTE, Person, LOOKS, Notice, walk } from '../sceneFigures'

const CHAR = '宙'

/** くぎり の時間(秒) */
const COME = 0.9
const STOP = 2.4
/** ランプが 緑に なって、ひを ふく */
const IGNITE = 3.0
const LIFT = 3.7
/** やねの むこうへ きえる */
const GONE = 5.7
const INK = 6.6
const DONE = 9.7
const DURATION = 10.5

const GROUND = 96
/** ロケットの よこの まんなか(6画目) と そこの y */
const ROCKET_X = 53.6
const ROCKET_BASE = 89
const KID_X = 94
const STEEL = '#8a97a5'

/** 空の おおきな やね(くも)。上から すーっと おりてくる */
function SkyRoof({ t }: SceneProps) {
  const drop = span(t, 0, 0.9, easeOut)
  return (
    <Layer y={-34 * (1 - drop)}>
      {/* したがわ の かげ(あつみ) */}
      <path d="M17 38 Q13 28 22 26 L86 23.6 Q95 24.6 92 31 Q90 38 83 38 Z" fill="#7f98bb" />
      {/* くもの やね(うえ は しろく、した は あおぐらい) */}
      <path d="M18 33.6 Q14 27.6 22 25.6 L86 23.2 Q94 24.2 90.6 29.8 Q88.4 33.6 84 33.6 Z" fill="#ffffff" />
      <circle cx="30" cy="25.2" r="4.6" fill="#ffffff" />
      <circle cx="68" cy="22.4" r="5" fill="#ffffff" />
      <circle cx="78" cy="23.4" r="4" fill="#ffffff" />
    </Layer>
  )
}

/** 1画目: やねの てっぺんで ひかる 小さな 星 */
function TopStar({ t }: SceneProps) {
  const show = span(t, GONE - 1.4, GONE - 0.9, backOut)
  if (show <= 0) return null
  const r = Math.max(0, 2.6 * show + wave(t, 0.5) * 0.4)
  return (
    <g transform={`translate(${ROCKET_X - 0.3} 18)`} fill="#ffd24a">
      <path d={`M0 ${-r * 1.5} Q0.4 -0.4 ${r * 1.5} 0 Q0.4 0.4 0 ${r * 1.5} Q-0.4 0.4 ${-r * 1.5} 0 Q-0.4 -0.4 0 ${-r * 1.5} Z`} />
    </g>
  )
}

/** 発射台の わく。はしら・よこぼう が したから たちあがる */
function Gantry({ t }: SceneProps) {
  const grow = span(t, 0.2, 1.0, backOut)
  return (
    <>
      <rect x="20" y="93.6" width="68" height="4.4" rx="1.6" fill="#a7b0ba" />
      <Layer scaleY={grow} origin={[54, 94]}>
        {[4, 5, 7, 8].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={STEEL} width={3.4} />
        ))}
      </Layer>
      {grow > 0.9 && <Lamp t={t} />}
    </>
  )
}

/** ランプ: 赤く ちかちか → 緑(はっしゃ の あいず) */
function Lamp({ t }: SceneProps) {
  const go = t >= IGNITE
  const blink = go ? 1 : 0.55 + 0.45 * Math.abs(wave(t, 0.8))
  return <circle cx="30" cy="52.6" r="2" fill={go ? '#4ccf6e' : '#e5534b'} opacity={blink} />
}

/** ロケット。base は 一ばん下の y */
function Rocket({ x, base, thrust, t }: { readonly x: number; readonly base: number; readonly thrust: number; readonly t: number }) {
  const flick = wave(t, 0.12) * 0.8
  const len = thrust * (11 + flick)
  return (
    <>
      {thrust > 0 && (
        <>
          <path d={`M${x - 3.8} ${base - 6} Q${x - 4.6} ${base - 6 + len * 0.7} ${x} ${base - 6 + len} Q${x + 4.6} ${base - 6 + len * 0.7} ${x + 3.8} ${base - 6} Z`} fill="#ff8a2b" />
          <path d={`M${x - 2.2} ${base - 6} Q${x - 2.6} ${base - 6 + len * 0.5} ${x} ${base - 6 + len * 0.72} Q${x + 2.6} ${base - 6 + len * 0.5} ${x + 2.2} ${base - 6} Z`} fill="#ffd24a" />
        </>
      )}
      {/* ひれ */}
      <path d={`M${x - 7} ${base - 20} Q${x - 12.5} ${base - 16} ${x - 12.5} ${base - 7} L${x - 12.5} ${base + 1} L${x - 7} ${base - 6} Z`} fill="#e5534b" />
      <path d={`M${x + 7} ${base - 20} Q${x + 12.5} ${base - 16} ${x + 12.5} ${base - 7} L${x + 12.5} ${base + 1} L${x + 7} ${base - 6} Z`} fill="#c8433c" />
      {/* ふきだしぐち */}
      <rect x={x - 4.2} y={base - 7} width="8.4" height="3" rx="1" fill="#6c7683" />
      {/* どう */}
      <path d={`M${x - 7} ${base - 6} L${x - 7} ${base - 38} Q${x - 7} ${base - 47} ${x} ${base - 52} Q${x + 7} ${base - 47} ${x + 7} ${base - 38} L${x + 7} ${base - 6} Z`} fill="#f4f4f6" />
      <path d={`M${x + 2.4} ${base - 6} L${x + 2.4} ${base - 49.6} Q${x + 7} ${base - 46} ${x + 7} ${base - 38} L${x + 7} ${base - 6} Z`} fill="#dcdde3" />
      {/* とんがりぼうし */}
      <path d={`M${x - 6.6} ${base - 38} Q${x - 6} ${base - 46} ${x} ${base - 52} Q${x + 6} ${base - 46} ${x + 6.6} ${base - 38} Z`} fill="#e5534b" />
      {/* まど */}
      <circle cx={x} cy={base - 29} r="3.6" fill="#8a97a5" />
      <circle cx={x} cy={base - 29} r="2.7" fill={PALETTE.water} />
      <rect x={x - 7} y={base - 17} width="14" height="2.2" fill="#e5534b" />
    </>
  )
}

/** 空へ のぼっていく けむりの すじ。したが ふとく、うえは ほそい */
function Contrail({ t, tail }: { readonly t: number; readonly tail: number }) {
  const bottom = ROCKET_BASE - 4
  if (tail >= bottom - 1) return null
  const wob = wave(t, 0.5) * 0.3
  return <path d={`M${ROCKET_X - 1.3 + wob} ${tail} L${ROCKET_X + 1.3 + wob} ${tail} L${ROCKET_X + 3.6} ${bottom} L${ROCKET_X - 3.6} ${bottom} Z`} fill="#ffffff" opacity="0.88" />
}

/** 主役の 子。あるいてきて、見あげて、ばんざい */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: 132, to: KID_X, start: COME, end: STOP, build: 'child', height: 44 })
  const cheer = span(t, LIFT + 0.4, LIFT + 1.1, easeOut)
  const look = span(t, STOP, STOP + 0.5, easeInOut)
  const stand = t < STOP ? w.pose : {}
  const hop = Math.abs(wave(t - LIFT, 0.5)) * 2.2 * during(t, LIFT + 1.2, GONE + 1.4, 0.2)
  const face = t < STOP ? 'normal' : t < IGNITE ? 'worried' : t < LIFT + 0.5 ? 'surprised' : 'joy'
  return (
    <Person
      {...w}
      y={GROUND}
      look={LOOKS.girl}
      face={face}
      lift={hop}
      pose={{
        ...stand,
        leftArm: t < STOP ? w.pose.leftArm : { swing: 4 + 144 * cheer, bend: 8 + 6 * cheer },
        rightArm: t < STOP ? w.pose.rightArm : { swing: 4 + 134 * cheer, bend: 8 + 8 * cheer },
        head: -9 * look - 4 * cheer,
      }}
    />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const pop = span(t, 0.3, 1.1, backOut)
  const rise = easeIn(span(t, LIFT, GONE))
  const off = -112 * rise
  const thrust = mix(t, IGNITE, LIFT, 0, 0.55) + mix(t, LIFT, LIFT + 0.8, 0, 0.45)
  const shake = t > IGNITE && t < LIFT ? wave(t, 0.09) * 0.7 : 0
  const base = ROCKET_BASE + off
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[]} sun={[101, 11]} tufts={[8, 14, 92, 106]} />
        <Gantry t={t} />
        {/* むこうへ とんでいく ロケット(くもの やね の うしろを とおる) */}
        <Layer x={shake} opacity={pop} origin={[ROCKET_X, 94]} scale={0.5 + 0.5 * pop}>
          <Contrail t={t} tail={base - 8} />
          {t < GONE + 0.2 && <Rocket x={ROCKET_X} base={base} thrust={Math.min(1, thrust)} t={t} />}
        </Layer>
        {/* ひを ふく ときの つちけむり */}
        <Dust x={ROCKET_X} y={95.4} p={span(t, IGNITE, IGNITE + 1.2)} reach={13} color="#e8ecf0" />
        <Dust x={ROCKET_X} y={95.4} p={span(t, LIFT, LIFT + 1.3)} reach={17} color="#e8ecf0" />
        <SkyRoof t={t} />
        <TopStar t={t} />
        <Kid t={t} />
        <Notice x={KID_X - 8} y={58} r={4} show={during(t, STOP + 0.5, IGNITE + 0.2, 0.15)} />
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
    { at: 0, label: '空に おおきな くもの やねが かかる', sound: 'pop' },
    { at: COME, label: '子どもが あるいてきて、ロケットを 見あげる' },
    { at: IGNITE, label: 'ランプが 緑に。ごおーっと ひを ふく', sound: 'pop' },
    { at: LIFT, label: 'ロケットが やねの むこうへ とんで いく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '宙 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
