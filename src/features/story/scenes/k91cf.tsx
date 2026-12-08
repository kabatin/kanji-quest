/*
 * 量(はかる): 朝日の のぼる 里で、おじさんが とれた お米を はかりに のせて、おもさを はかる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目  … 地平線から のぼってきた 朝日(まるい お日さまの わく と 光)
 *   5画目(一) … 朝日が のぼる 地平線(旦の ひので)
 *   6〜9画目  … はかりの 目もりばん(田の わく。7画目が まわり、8・9画目が 目もりの おびと した)
 *   10画目(丨) … はかりの はしら(ばんの 中心 から 下の だいざ まで)
 *   11画目(一) … お米の ふくろを のせる おさら
 *   12画目(一) … はかりを おく ゆかの いた(里の じめん)
 *
 * ながれ
 *   朝日が のぼって、田んぼが きんいろに かがやく → おじさんが お米の ふくろを かかえて
 *   「よいしょ」と はこんでくる(おもくて あせ) → おさらに ふくろを ぽん と のせる
 *   → はりが ぐらぐら ゆれる「どれだけ あるかな?」 → ぴたっと とまって 目もりを よむ、
 *   大よろこび → ほね が ひかって、絵が うすくなり、字「量」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, holdPose, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '量'

/** くぎり の時間(秒) */
const COME = 1.0
/** はかりの そばに ついて、ふくろを おろしはじめる */
const ARRIVE = 3.1
/** ふくろが おさらに つく */
const LAND = 3.9
/** 手を はなす */
const LET_GO = 4.15
/** 目もりを よみおわる(はりが とまる) */
const SETTLE = 6.2
const INK = 7.4
const DONE = 10.4
const DURATION = 11

/** 地平線(5画目)の y と、はかりの 場所 */
const HORIZON = 43
const POST_X = 55
const TRAY_Y = 82.5
/** はりの くるくる の じく(目もりばんの 下の ほう) */
const PIVOT: readonly [number, number] = [POST_X, 69.5]
const NEEDLE_REST = -52
const NEEDLE_GOAL = 16
/** ゆかの いた の うえの 面 */
const DECK_Y = 94.5
const STAND_X = 27
/** ふくろ(おじさんが はこぶ お米) */
const SACK_W = 17
const SACK_REST: readonly [number, number] = [43, TRAY_Y - 7.6]

/** ふくろが のった あとの はりの うごき。ばね みたいに ゆれて とまる */
function settle(t: number): number {
  const u = t - LAND
  if (u <= 0) return 0
  return 1 - Math.exp(-2.2 * u) * Math.cos(8 * u)
}

/** お米の ふくろ。x, y は まんなか。うえを ひもで しばってある */
function Sack({ x, y, w = SACK_W }: { readonly x: number; readonly y: number; readonly w?: number }) {
  // 14 の はば で 描いて、はば に あわせて 大きさを かえる
  const s = w / 14
  return (
    <g data-part="sack" transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-7 5 Q-7.8 -1 -3 -4 L-2 -5.8 L2 -5.8 L3 -4 Q7.8 -1 7 5 Q0 6.8 -7 5 Z" fill="#ead3a0" />
      <path d="M2 -3 Q6.5 0 6.2 4.6 Q3 6 1 5.6 Q3 1 2 -3 Z" fill="#d9b97a" />
      {/* しばった ひも */}
      <rect x="-3.4" y="-4.6" width="6.8" height="1.5" rx="0.7" fill="#a9742f" />
      {/* お米の ほ の しるし */}
      <path d="M-1.6 4 Q-1.2 0.5 -0.6 -1.6 M-1.2 1.2 l-2 -1 M-0.9 -0.3 l2 -1 M-0.6 -1.4 l-1.6 -1.1" fill="none" stroke="#b58a46" strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** 朝の 空・のぼる お日さま・きんいろの 田んぼ・ゆかの いた */
function Morning({ t }: SceneProps) {
  const rise = span(t, 0.1, 2.8, easeOut)
  const sunY = 54 - rise * 30
  const glow = 0.25 + 0.2 * wave(t, 3)
  const sway = wave(t, 2.6) * 0.7
  return (
    <>
      <defs>
        <linearGradient id="k91cf-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fd6f3" />
          <stop offset="1" stopColor="#ffe9bd" />
        </linearGradient>
        <clipPath id="k91cf-sky-clip">
          <rect x="0" y="0" width="109" height={HORIZON} />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="109" height={HORIZON + 0.5} fill="url(#k91cf-sky)" />
      <g clipPath="url(#k91cf-sky-clip)">
        <circle cx={POST_X} cy={sunY} r="15.5" fill="#fff0a8" opacity={glow} />
        <circle cx={POST_X} cy={sunY} r="10.4" fill={PALETTE.sun} />
        <circle cx={POST_X - 3} cy={sunY - 3} r="4" fill="#ffe78a" opacity="0.7" />
      </g>
      {/* 地平線から むこうの 田んぼ(実った 金色)→ てまえの のはら */}
      <rect x="0" y={HORIZON} width="109" height="30" fill="#ecd98c" />
      <path d={`M0 66 Q30 61 56 65 Q86 69 109 62 V109 H0 Z`} fill="#bfe3a0" />
      <ellipse cx="54.5" cy="99" rx="62" ry="9" fill={PALETTE.grass} />
      {[6, 14, 22, 89, 97, 104].map((x, i) => (
        <g key={x} transform={`rotate(${sway * (i % 2 === 0 ? 1 : -1)} ${x} 60)`}>
          <path d={`M${x} 62 Q${x - 0.6} 56 ${x + 1.4} 51`} fill="none" stroke="#c99a2e" strokeWidth="0.8" strokeLinecap="round" />
          <ellipse cx={x + 1.6} cy="50.4" rx="0.9" ry="2" fill="#e0b13f" transform={`rotate(24 ${x + 1.6} 50.4)`} />
        </g>
      ))}
      {/* ゆかの いた(12画目) */}
      <rect x="15" y={DECK_Y} width="80" height="3.6" rx="1.4" fill="#a97849" />
      <rect x="15" y={DECK_Y} width="80" height="1.2" rx="0.6" fill="#c59560" />
    </>
  )
}

/** はかり。はしら・おさら・目もりばん・はり。さいしょに ぽん と たつ */
function Scale({ t }: SceneProps) {
  const pop = span(t, 0.2, 1.0, backOut)
  const k = settle(t)
  const sink = 1.5 * k
  const angle = NEEDLE_REST + (NEEDLE_GOAL - NEEDLE_REST) * k
  const ticks = Array.from({ length: 11 }, (_, i) => -50 + i * 10)
  return (
    <Layer scale={pop} origin={[POST_X, DECK_Y]}>
      {/* はしら(10画目) */}
      <rect x={POST_X - 2.2} y="70" width="4.4" height={DECK_Y - 70} fill="#8c8f98" />
      <rect x={POST_X - 2.2} y="70" width="1.5" height={DECK_Y - 70} fill="#aeb1b9" />
      <rect x={POST_X - 8} y={DECK_Y - 3} width="16" height="3.4" rx="1.2" fill="#6f727b" />
      {/* おさら(11画目) */}
      <g transform={`translate(0 ${sink})`}>
        <rect x={POST_X - 3} y={TRAY_Y + 2.4} width="6" height="3" fill="#6f727b" />
        <rect x="34" y={TRAY_Y} width="43" height="3.2" rx="1.4" fill="#9ca0a9" />
        <rect x="34" y={TRAY_Y} width="43" height="1.1" rx="0.6" fill="#c4c7ce" />
      </g>
      {/* 目もりばん(6〜9画目) */}
      <rect x="31" y="49.5" width="49" height="23" rx="3" fill="#bb8650" />
      <rect x="33.2" y="51.7" width="44.6" height="18.8" rx="1.8" fill="#fff4d8" />
      {ticks.map((a, i) => {
        const rad = (a * Math.PI) / 180
        const major = i % 5 === 0
        const r1 = major ? 11 : 12.4
        const r2 = 14.6
        return <line key={a} x1={PIVOT[0] + Math.sin(rad) * r1} y1={PIVOT[1] - Math.cos(rad) * r1} x2={PIVOT[0] + Math.sin(rad) * r2} y2={PIVOT[1] - Math.cos(rad) * r2} stroke="#8a6a40" strokeWidth={major ? 0.9 : 0.6} strokeLinecap="round" />
      })}
      {/* はり */}
      <Layer rotate={angle} origin={PIVOT}>
        <path d={`M${PIVOT[0] - 1.1} ${PIVOT[1]} L${PIVOT[0]} ${PIVOT[1] - 15} L${PIVOT[0] + 1.1} ${PIVOT[1]} Z`} fill="#e0523d" />
      </Layer>
      <circle cx={PIVOT[0]} cy={PIVOT[1]} r="2" fill="#5a3b2a" />
    </Layer>
  )
}

/** あたまの うえ の きもち と はしる 足 */
function sackAt(t: number, hold: readonly [number, number]): readonly [number, number] {
  const k = span(t, ARRIVE, LAND, easeInOut)
  return [mix(k, 0, 1, hold[0], SACK_REST[0]), mix(k, 0, 1, hold[1], SACK_REST[1])]
}

function Uncle({ t }: SceneProps) {
  const walking = walk(t, { from: -16, to: STAND_X, start: COME, end: ARRIVE, build: 'adult', height: 58, armSwing: 12 })
  const place = { ...walking, y: DECK_Y }
  const hold = holdPose(place, 'waist', SACK_W)
  const carry = t < ARRIVE
  const sack = sackAt(t, hold.at)
  const put = span(t, ARRIVE, ARRIVE + 0.25)
  const letGo = span(t, LET_GO, LET_GO + 0.5, easeInOut)
  const joy = span(t, SETTLE - 0.1, SETTLE + 0.3, easeOut)
  const bendIn = Math.sin(span(t, ARRIVE, LET_GO + 0.5) * Math.PI) * 24
  const hand: readonly [number, number] = [sack[0] - 1.5, sack[1] + 0.5]
  const holdingArm = mixLimb(hold.pose.rightArm ?? { swing: 20, bend: 20 }, { to: hand }, put)
  const hang = { swing: 5, bend: 10 }
  // 手を はなしたら ぶらさげ、よろこぶと うでを あげる
  const free = mixLimb(holdingArm, hang, letGo)
  const cheer = mixLimb(free, { swing: 165, bend: 8 + wave(t, 0.4) * 8 }, joy)
  const farFree = mixLimb(mixLimb(hold.pose.leftArm ?? { swing: 20, bend: 20 }, { to: hand }, put), hang, letGo)
  const farCheer = mixLimb(farFree, { swing: 160, bend: 8 - wave(t, 0.4) * 8 }, joy)
  const standing: PersonPose = { rightArm: cheer, leftArm: farCheer, torso: bendIn * (1 - letGo) - 3 * (1 - put) + (t < ARRIVE ? 0 : 0), head: 4 }
  const pose: PersonPose = carry ? { ...walking.pose, ...hold.pose, torso: -4, head: 4 } : { ...walking.pose, ...standing }
  const face = t < ARRIVE ? 'strain' : t < LET_GO ? 'strain' : t < SETTLE ? 'worried' : 'joy'
  const hop = Math.abs(wave(t - SETTLE, 0.5)) * 2.2 * during(t, SETTLE, DONE - 1.2, 0.1)
  const held = t < LET_GO ? <Sack x={sack[0]} y={sack[1]} /> : undefined
  const head = personRig({ ...place, pose }).world.head
  return (
    <>
      <Person {...place} pose={pose} face={face} look={{ ...LOOKS.man }} gaze={0} gazeY={t >= ARRIVE ? 0.4 : 0} lift={hop} held={held} />
      {t >= LET_GO && <Sack x={SACK_REST[0]} y={SACK_REST[1] + 1.5 * settle(t)} />}
      <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, COME + 0.6, LAND, 0.25)} />
      <Question x={head[0] + 5} y={head[1] - 11} show={during(t, LET_GO + 0.4, SETTLE - 0.2, 0.25)} t={t} />
    </>
  )
}

/** ゆかの そばに つんである お米の ふくろ(とれた お米) */
function SackPile({ t }: SceneProps) {
  const pop = span(t, 0.5, 1.1, backOut)
  return (
    <Layer scale={pop} origin={[93, DECK_Y]}>
      <Sack x={86} y={DECK_Y - 6.4} />
      <Sack x={101} y={DECK_Y - 6.4} />
      <Sack x={94} y={DECK_Y - 18} />
    </Layer>
  )
}

/** 朝の すずめが よこぎる */
function Morningbird({ t }: SceneProps) {
  const p = span(t, 0.8, 6.5)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 132} y={9 + Math.sin(p * 9) * 2} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Morning t={t} />
        <Morningbird t={t} />
        <SackPile t={t} />
        <Scale t={t} />
        <Uncle t={t} />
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
    { at: 0, label: '朝日が のぼる', sound: 'pop' },
    { at: COME, label: 'おじさんが お米の ふくろを はこんでくる' },
    { at: ARRIVE, label: 'はかりの おさらに のせる', sound: 'pop' },
    { at: LET_GO + 0.4, label: 'どれだけ あるかな?' },
    { at: SETTLE, label: 'はりが とまった。よめた!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '量 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
