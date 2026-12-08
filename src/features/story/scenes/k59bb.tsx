/*
 * 妻(つま): けっこんしきの ひ。はなよめさんが、てで かみを そっと ととのえる。
 *
 * ほね(画と絵の対応)  ※ 部位は 分けない字。1つの絵として 描く
 *   1〜4画目(一)  … かみの 上の 花の かんむり と、かみを ととのえる 手 の あたり
 *   5画目(丨)     … あたまの まん中に さす かんざし
 *   6〜8画目      … はなよめさんの からだ(女)。すそ・うで・ひろがる ドレス
 *   (字の 画に ぴったり 重ならなくても、だいたい 同じ 場所・同じ 向き なら よい)
 *
 * ながれ
 *   はなよめさんが 立つ → 風が ふいて、かみが ほつれて かんざしが ずれる(こまった顔)
 *   → 「はっ」と 気づいて、りょうてで かみを ととのえる(かんざしを さしなおす)
 *   → にっこり。おっとが あるいてきて、となりで にこにこ(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「妻」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flower, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Wind, walk, type Expression } from '../sceneFigures'

const CHAR = '妻'

/** くぎり の時間(秒) */
const WIND = 0.9
const NOTICE = 2.3
const FIX = 2.8
const FIXED = 4.3
const GROOM = 4.5
const ARRIVE = 5.9
const INK = 6.6
const DONE = 9.8
const DURATION = 10.6

const GROUND = 97
const BRIDE_X = 54
const HEIGHT = 58
const GROOM_X = 84
/** 手を とどかせる、あたまの 左右(画面の 点) */
const HAND_L: readonly [number, number] = [46.5, 41]
const HAND_R: readonly [number, number] = [61.5, 41]

const DRESS = '#fffdf8'
const DRESS_SHADE = '#efe6f5'

/** かんむり の 花 と かんざし。あたまの まんなか が 0,0、はんけい 1 */
function hairWear(t: number, loose: number, fixed: number) {
  // ほつれた 一すじ の かみ が 風で ゆれる。ととのえると おさまる
  const flutter = Math.sin(t * 7) * 0.18 * loose
  const strand = `M0.75 -0.55 Q${1.15 + flutter} -0.2 ${1.0 + flutter * 1.6} 0.35 Q${0.95 + flutter * 2} 0.7 ${1.2 + flutter * 2.4} 0.95`
  // かんざし は ずれて ななめ。さしなおすと まっすぐ、ぐっと 入る
  const tilt = 0.55 * (1 - fixed)
  const top = -2.35 + 0.3 * fixed
  const flowers = [-160, -128, -96, -64, -32, -200].map((deg, i) => {
    const a = (deg * Math.PI) / 180
    return <circle key={deg} cx={Math.cos(a) * 1.02} cy={Math.sin(a) * 1.02} r={0.2} fill={i % 2 ? '#ffffff' : '#ffd6e0'} />
  })
  return (
    <>
      {flowers}
      <path d={strand} fill="none" stroke={PALETTE.hair} strokeWidth="0.2" strokeLinecap="round" opacity={loose} />
      <path d={`M0 -0.95 L${tilt} ${top}`} stroke="#d9a441" strokeWidth="0.11" strokeLinecap="round" />
      <circle cx={tilt} cy={top} r={0.3} fill="#ff9db4" />
      <circle cx={tilt} cy={top} r={0.12} fill="#ffe27a" />
    </>
  )
}

/** はなよめさん(主役)。まえむき。うで は「たらす → 上げる → ととのえる → おろす」 */
function bridePlan(t: number) {
  const fuss = during(t, FIX + 0.4, FIXED, 0.15)
  const rest = { swing: 5, bend: 6 }
  const wiggle = Math.sin(t * 9) * 1.1 * fuss
  // おろす ときは 外へ ひろげず、ひじ を まげた まま すっと さげる(とちゅう の 形)
  const lowering = span(t, FIXED, FIXED + 0.6, easeInOut)
  const mid = { swing: 28, bend: 75 }
  const up = span(t, NOTICE + 0.1, FIX + 0.4, easeOut)
  const handR = mixLimb({ to: [HAND_L[0] + wiggle, HAND_L[1] + wiggle * 0.6] as const }, mid, Math.min(1, lowering * 2))
  const handL = mixLimb({ to: [HAND_R[0] - wiggle, HAND_R[1] + wiggle * 0.6] as const }, mid, Math.min(1, lowering * 2))
  const right = mixLimb(mixLimb(rest, handR, up), rest, Math.max(0, lowering * 2 - 1))
  const left = mixLimb(mixLimb(rest, handL, up), rest, Math.max(0, lowering * 2 - 1))
  const face: Expression = t < NOTICE ? 'worried' : t < FIXED ? 'strain' : t < ARRIVE ? 'smile' : 'joy'
  const gaze = t < FIXED ? 0 : mix(t, FIXED, FIXED + 0.5, 0, 0.9)
  const loose = span(t, WIND, WIND + 0.4) * (1 - span(t, FIXED - 0.8, FIXED - 0.3))
  const fixed = span(t, FIX + 0.6, FIXED - 0.4, easeInOut)
  const sway = wave(t, 1.6) * 0.8 * (1 - span(t, FIXED, FIXED + 0.3))
  const hop = Math.abs(wave(t - ARRIVE, 0.6)) * 1.6 * during(t, ARRIVE, INK - 0.3, 0.2)
  return { right, left, face, gaze, loose, fixed, sway, hop }
}

const brideLook = { ...LOOKS.woman, hairStyle: 'bun', top: DRESS, bottom: DRESS_SHADE } as const

function Bride({ t }: SceneProps) {
  const p = bridePlan(t)
  return (
    <Person
      x={BRIDE_X}
      y={GROUND}
      facing="front"
      build="adult"
      height={HEIGHT}
      look={brideLook}
      face={p.face}
      gaze={p.gaze}
      lift={p.hop}
      pose={{ rightArm: p.right, leftArm: p.left, head: p.sway * (t < FIXED ? 1 : 0), torso: p.sway * 0.4 }}
      headwear={hairWear(t, p.loose, p.fixed)}
    />
  )
}

/** おっと。しきの ふくで、おくの みぎ から あるいてきて、となりで にこにこ */
function Groom({ t }: SceneProps) {
  if (t < GROOM - 0.1) return null
  const w = walk(t, { from: 128, to: GROOM_X, start: GROOM, end: ARRIVE, build: 'adult', height: HEIGHT })
  const arrived = t >= ARRIVE
  const look = { ...LOOKS.man, top: '#2f3a5a', bottom: '#2a3250' }
  return <Person {...w} y={GROUND} look={look} face={arrived ? 'joy' : 'smile'} pose={arrived ? { leftArm: { swing: 6, bend: 8 }, rightArm: { swing: 8, bend: 10 } } : w.pose} />
}

/** はなびら が 風で ひらひら ふく。ととのえた あと、おいわい に ふりそそぐ */
function Petals({ t }: SceneProps) {
  const show = span(t, ARRIVE - 0.3, ARRIVE + 0.4)
  if (show <= 0) return null
  return (
    <g opacity={show * (1 - span(t, INK, INK + 0.6))}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = (((t - ARRIVE) * 0.28 + i * 0.17) % 1 + 1) % 1
        const x = 12 + i * 16 + Math.sin(p * 8 + i) * 5
        return <ellipse key={i} cx={x} cy={4 + p * 70} rx="1.5" ry="0.9" fill={i % 2 ? '#ffd6e0' : '#ffffff'} transform={`rotate(${Math.sin(p * 9 + i) * 50} ${x} ${4 + p * 70})`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const head = personRig({ x: BRIDE_X, y: GROUND, facing: 'front', build: 'adult', height: HEIGHT }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {[[10, 96], [24, 99], [100, 97], [92, 100]].map(([x, y], i) => (
          <Flower key={x} x={x} y={y} color={i % 2 ? '#ff9db4' : '#ffd24a'} grow={span(t, 0.1 + i * 0.12, 0.6 + i * 0.12)} sway={wave(t, 2.4, i)} />
        ))}
        {/* うしろの 花の アーチ。白い ドレスが 見えやすい */}
        <g opacity={span(t, 0.2, 0.7)}>
          <path d="M29 98 V62 A25 25 0 0 1 79 62 V98 Z" fill="#f4bccd" />
          <path d="M34 98 V62 A20 20 0 0 1 74 62 V98 Z" fill="#f9d6e1" />
          {[[29, 62], [33, 44], [44, 33], [54, 30], [64, 33], [75, 44], [79, 62]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="3.2" fill="#ffffff" stroke="#8bd69a" strokeWidth="1.2" />
          ))}
        </g>
        <Layer opacity={span(t, 0.3, 0.7)}>
          <Bride t={t} />
        </Layer>
        <Wind t={t} x={14} y={46} show={during(t, WIND, FIX, 0.3)} dir={1} />
        <Notice x={head[0] + 11} y={head[1] - 9} r={4} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} />
        <Groom t={t} />
        <Hearts t={t} x={(BRIDE_X + GROOM_X) / 2} y={head[1] - 12} show={during(t, ARRIVE + 0.1, INK, 0.3)} />
        <Petals t={t} />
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
    { at: 0, label: 'けっこんしきの ひ。はなよめさんが 立つ', sound: 'pop' },
    { at: WIND, label: '風で かみが ほつれて こまった' },
    { at: NOTICE, label: 'はっ。てで かみを ととのえる', sound: 'pop' },
    { at: FIXED, label: 'きれいに なって にっこり' },
    { at: GROOM, label: 'おっとが あるいてくる' },
    { at: ARRIVE, label: 'ふたり にこにこ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '妻 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
