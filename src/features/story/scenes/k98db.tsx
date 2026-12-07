/*
 * 飛(とぶ): 地面で ひと休みして いた 大きな とりが、はねを ひろげて、空へ とんで いく。
 *
 * ほね(画と絵の対応)
 *   4画目(丨)  … とりの 体(あたま から おなか・しっぽ まで)
 *   5・6画目   … ひだりの はね(つけね から 外へ)
 *   7画目      … よこに ひろげた はね。みぎの はね は 下へ かたむく(まがって とぶ とり)
 *   1・2・3・8・9画目 … はねの うえの 羽ばたきの すじ・はね の さき(絵の 点は とくに 作らない。字の 画は <Ink> が書く)
 *   (まっすぐ 重なる のではなく、とんで いる とりの 形 と「だいたい 同じ 場所・同じ 向き」)
 *
 * ながれ
 *   子どもが あるいてきて、地面の とりを みつける → とりは はねを たたんで ひと休み
 *   → 子どもが 見ていると、とりが はねを ぐーっと ひろげる(子は びっくり)
 *   → ばさ ばさ と はばたいて、つちけむり を のこして ふわっと うく
 *   → どんどん 空へ のぼっていく。子どもは 大よろこびで 手を ふる(とりの 羽が 1まい ひらひら おちる)
 *   → ほね が ひかって、絵が うすくなり、字「飛」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, PALETTE, Person, walk, type Expression } from '../sceneFigures'

const CHAR = '飛'

/** くぎり の時間(秒) */
const ARRIVE = 1.5
/** とりが はねを ひろげはじめる(子は びっくり) */
const STRETCH = 2.3
/** はばたいて うきはじめる */
const TAKEOFF = 3.3
/** 空に つく(ここから は ゆったり とぶ) */
const SKY = 5.6
const INK = 6.4
const DONE = 9.4
const DURATION = 10

const GROUND = 96
/** 子どもの こし の x(ひだりはし の 近く。字の 画から はなす) */
const KID_X = 13
/** とりの 場所。ちゅうしん は 体の まんなか */
const BIRD_PERCH_X = 40
const BIRD_SKY: readonly [number, number] = [53, 50]
/** とまって いる とりの 大きさ(空に とんだ 大きさ = 1 に たいして) */
const PERCH_SCALE = 0.34
/** 体の まんなか から 足の さき まで(とりの 中の 単位) */
const LEG_BOTTOM = 33

/** とりの 見た目 の 色 */
const BIRD_BELLY = '#ffd9b0'

/** とりの 1まいの はね。つけね が 0,0、さき は -x(ひだり)へ。d は 下への かたむき(度) */
function Wing({ side, len, d, shoulder }: { readonly side: -1 | 1; readonly len: number; readonly d: number; readonly shoulder: readonly [number, number] }) {
  const L = len
  const outline = `M0 -4.5 Q${-L * 0.5} -9 ${-L} -3.6 L${-L * 0.93} -0.4 L${-L * 0.98} 2.4 L${-L * 0.8} 2.6 L${-L * 0.85} 5.4 L${-L * 0.6} 5 L${-L * 0.62} 7.6 L${-L * 0.35} 6.6 Q${-L * 0.15} 6.4 0 5.5 Z`
  const inner = `M${-L * 0.1} -1.4 Q${-L * 0.5} -5 ${-L * 0.9} -1.6 L${-L * 0.8} 2 L${-L * 0.58} 3 L${-L * 0.3} 3.6 Q${-L * 0.15} 3.6 ${-L * 0.1} 3 Z`
  return (
    <g transform={`translate(${shoulder[0] * side} ${shoulder[1]}) scale(${side === 1 ? -1 : 1} 1) rotate(${-d})`}>
      <path d={outline} fill={PALETTE.birdDark} />
      <path d={inner} fill={PALETTE.bird} />
    </g>
  )
}

/**
 * 主役の とり。まえ(見る人の ほう)を むいて、あたまが 上、しっぽが 下。
 * 体の まんなか が (0,0)、大きさ 1 で 上 -31 〜 下 +33。
 * wingD は ひだり・みぎ の はね の かたむき(下へ 度)、wingLen は はね の 長さ。
 */
function BigBird({ x, y, scale, tilt, wingL, wingR, wingLen, legs, beakOpen }: { readonly x: number; readonly y: number; readonly scale: number; readonly tilt: number; readonly wingL: number; readonly wingR: number; readonly wingLen: number; readonly legs: number; readonly beakOpen: number }) {
  return (
    <Layer x={x} y={y} scale={scale} rotate={tilt}>
      {/* しっぽ(おなかの うしろ から 下へ ひろがる) */}
      <path d="M-5.5 18 L-8.5 31 Q0 35 8.5 31 L5.5 18 Z" fill={PALETTE.birdDark} />
      {/* あし(とまって いる とき だけ 見える。とぶと たたむ) */}
      <g opacity={legs} stroke={PALETTE.beak} strokeWidth="1.5" strokeLinecap="round" fill="none">
        <path d="M-3.4 20 v12.5 m0 0 l-2.2 0 m2.2 0 l0 0 m0 0 l2 0" />
        <path d="M3.4 20 v12.5 m0 0 l-2 0 m2 0 l2.2 0" />
      </g>
      {/* はね(体の うしろ がわ から 出る。さきに 描く) */}
      <Wing side={-1} len={wingLen} d={wingL} shoulder={[6.5, -9]} />
      <Wing side={1} len={wingLen} d={wingR} shoulder={[6.5, -9]} />
      {/* 体 → おなか → あたま */}
      <ellipse cx="0" cy="0" rx="9.5" ry="21" fill={PALETTE.bird} />
      <ellipse cx="0" cy="3" rx="6.2" ry="15" fill={BIRD_BELLY} />
      <circle cx="0" cy="-22.6" r="8" fill={PALETTE.bird} />
      {/* かお: 点の 目、小さな くちばし、ほっぺ */}
      <circle cx="-3.3" cy="-24" r="1.15" fill={PALETTE.eye} />
      <circle cx="3.3" cy="-24" r="1.15" fill={PALETTE.eye} />
      <ellipse cx="-5.6" cy="-20.6" rx="1.5" ry="1" fill="#ff7a6a" opacity="0.5" />
      <ellipse cx="5.6" cy="-20.6" rx="1.5" ry="1" fill="#ff7a6a" opacity="0.5" />
      <path d={`M-2 -20.8 L2 -20.8 L0 ${-17.8 + beakOpen * 0.8} Z`} fill={PALETTE.beak} />
      {/* あたまの ぴょこんと した 羽 */}
      <path d="M-1.6 -30 Q0 -34.6 2 -30.4" fill="none" stroke={PALETTE.birdDark} strokeWidth="1.3" strokeLinecap="round" />
    </Layer>
  )
}

/** とりの うごきぜんぶ(場所・大きさ・はね)を 時間から きめる */
function birdAt(t: number) {
  // 地面で ひと休み: すこし ふくらむ いき。ひろげる で はねが のびる
  const breath = wave(t, 1.6) * 0.6 * (1 - span(t, STRETCH - 0.3, STRETCH))
  const open = span(t, STRETCH, STRETCH + 0.9, easeInOut)
  // とび立つ間 の はばたき: ふり幅 → だんだん ゆったり。うえ(上げ)と 下げ を くりかえす
  const flying = span(t, TAKEOFF - 0.3, TAKEOFF)
  const calm = span(t, SKY - 0.8, SKY + 0.4, easeInOut)
  const flap = wave(t, 0.62) * (1 - calm * 0.8)
  const flapD = 8 + 38 * flap
  // 地面では ほぼ たたんで いる(下へ 80度)→ ひろげる(8度)→ はばたき
  const restD = 78
  const spreadD = mix(t, STRETCH, STRETCH + 0.9, restD, 8, easeInOut)
  const stretchWave = wave(t - STRETCH, 0.9) * 6 * during(t, STRETCH + 0.4, TAKEOFF + 0.1, 0.1)
  const baseD = t < TAKEOFF - 0.3 ? spreadD + stretchWave : mixD(spreadD + stretchWave, flapD, flying)
  // さいごは 空で かたむいて ゆっくり とぶ(ひだり の はね は 水平ぎみ、みぎ は 下へ)
  const bank = span(t, SKY - 0.6, SKY + 0.5, easeInOut)
  const wingL = mixD(baseD, 10 + flap * 6, bank)
  const wingR = mixD(baseD, 38 + flap * 6, bank)
  const wingLen = mix(t, STRETCH, STRETCH + 0.9, 13, 31, easeInOut)
  // 場所: ちいさく ぴょんと はねて から、のぼる
  const hopP = during(t, STRETCH + 0.5, TAKEOFF + 0.1, 0.1)
  const hop = Math.abs(wave(t - STRETCH, 0.8)) * 3 * hopP * (1 - span(t, TAKEOFF - 0.3, TAKEOFF))
  const rise = span(t, TAKEOFF, SKY, easeInOut)
  const scale = PERCH_SCALE + (1 - PERCH_SCALE) * rise
  const groundY = GROUND - LEG_BOTTOM * PERCH_SCALE
  const y = groundY + (BIRD_SKY[1] - groundY) * rise - hop - (rise > 0 ? Math.sin(rise * Math.PI) * 3 : 0)
  const x = BIRD_PERCH_X + (BIRD_SKY[0] - BIRD_PERCH_X) * rise
  const tilt = (-9 * bank + wave(t, 2.4) * 1.2 * span(t, SKY, SKY + 0.5)) * (rise > 0 ? 1 : 0)
  return {
    x,
    y: y + breath * 0.2 * (1 - open),
    scale: scale * (1 + breath * 0.012),
    tilt,
    wingL,
    wingR,
    wingLen,
    legs: 1 - span(t, TAKEOFF - 0.1, TAKEOFF + 0.5),
    beakOpen: during(t, STRETCH, STRETCH + 0.7, 0.1),
  }
}

/** 角度を まぜる */
function mixD(a: number, b: number, k: number) {
  return a + (b - a) * k
}

/** とりの 下に おちる かげ: 空へ のぼるほど 小さく うすく */
function Shadow({ t, x, scale }: { readonly t: number; readonly x: number; readonly scale: number }) {
  const rise = span(t, TAKEOFF, SKY, easeInOut)
  const w = (7 + (12 - 7) * span(t, STRETCH, STRETCH + 0.9)) * (1 - rise * 0.6) * (scale > 0 ? 1 : 0)
  return <ellipse cx={x} cy={GROUND + 1.4} rx={w} ry="2.2" fill="#000000" opacity={0.14 * (1 - rise * 0.8)} />
}

/** 主役の 子ども。あるいてきて、とりを みつけ、びっくり → 大よろこび */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -9, to: KID_X, start: 0.3, end: ARRIVE, build: 'child', height: 44, armSwing: 14 })
  const arrived = t >= ARRIVE
  const face: Expression = t < ARRIVE ? 'normal' : t < STRETCH ? 'smile' : t < TAKEOFF + 0.4 ? 'surprised' : 'joy'
  // 見あげる: とりが のぼるほど、あたまを うしろへ
  const look = span(t, TAKEOFF - 0.3, SKY - 0.5, easeOut)
  const head = arrived ? 2 - 14 * look : 4
  // よろこぶ: てまえの うで を たかく あげて ふる(ふってから の ほうが 気もちが 伝わる)
  const cheer = span(t, TAKEOFF + 0.6, TAKEOFF + 1.4, backOut)
  const down = { swing: 4, bend: 8 }
  const wave2 = wave(t, 0.5) * 16 * cheer
  const leftArm = mixLimb(down, { swing: 118 + wave2, bend: 30 + wave2 * 0.4 }, cheer)
  const lean = -4 * look
  const pose = arrived ? { ...w.pose, leftArm, rightArm: down, leftLeg: { swing: 0, bend: 0 }, rightLeg: { swing: 0, bend: 0 }, head, torso: -3 * look } : { ...w.pose, head: 4 }
  const hop = Math.abs(wave(t - TAKEOFF - 0.8, 0.7)) * 1.8 * during(t, TAKEOFF + 0.8, SKY + 1.6, 0.15)
  return <Person {...w} y={GROUND} lean={lean} lift={hop} face={face} look={LOOKS.boy} pose={pose} />
}

/** はばたきで ちった 羽が 1まい、ひらひら おちる */
function Feather({ t }: SceneProps) {
  const p = span(t, TAKEOFF + 0.7, SKY + 1.4)
  if (p <= 0 || p >= 1) return null
  const x = 62 - p * 12 + Math.sin(p * 8) * 5
  const y = 64 + p * 32
  return <path d="M0 -3.4 Q2.2 0 0 3.4 Q-2.2 0 0 -3.4 Z" fill={PALETTE.bird} stroke={PALETTE.birdDark} strokeWidth="0.5" transform={`translate(${x} ${y}) rotate(${Math.sin(p * 8) * 55 + 25})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const bird = birdAt(t)
  const appear = span(t, 0, 0.5)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 13]} clouds={[[10, 20, 0.8]]} tufts={[4, 70, 100]} />
        <Shadow t={t} x={bird.x} scale={appear} />
        <Layer opacity={appear}>
          <BigBird {...bird} />
        </Layer>
        <Dust x={BIRD_PERCH_X + 1} y={GROUND + 1} p={span(t, TAKEOFF, TAKEOFF + 0.9)} reach={11} />
        <Feather t={t} />
        <Kid t={t} />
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
    { at: 0, label: '地面で とりが ひと休み', sound: 'pop' },
    { at: ARRIVE, label: '子どもが とりを みつける' },
    { at: STRETCH, label: 'とりが はねを ぐーっと ひろげる', sound: 'pop' },
    { at: TAKEOFF, label: 'ばさ ばさ と はばたいて とびたつ' },
    { at: SKY - 0.6, label: '空へ どんどん のぼっていく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '飛 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
