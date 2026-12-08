/*
 * 限(かぎる): おかの つちの かべ まで。あそんで いいのは ここまで。
 *
 * ほね(画と絵の対応)
 *   1・2画目(阝の うえ)  … つちの かべの てっぺんの まるい もりあがり
 *   3画目(丨)          … つちの かべ(たてに のびた かべの おもて)
 *   4画目(目の わく)     … 「ここまで」の ふだの わく
 *   5・6画目            … ふだに ぬった 赤い 2本せん
 *   7画目(丨)          … ふだを ささえる はしら(さいごは ねもとが ひだりへ まがる)
 *   8・9画目            … はしらを おさえる ななめの つっかえぼう
 *
 * ながれ
 *   かべ と ふだが たつ → 子が ボールを おいかけて はしってくる
 *   → ボールが かべに あたって とまり、子も はっと とまる(びっくり)
 *   → かべを ぽんぽん さわって たしかめる → ふだを ゆびさして「ここまで なんだね」と にっこり
 *   → うれしくて ぴょんぴょん → ほね が ひかって、絵が うすくなり、字「限」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, posture, run, turnAround, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '限'

/** くぎり の時間(秒) */
const RUN_START = 0.9
const HIT = 3.0
const PAT = 3.7
const TURN = 4.9
const POINT = 5.5
const INK = 6.7
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** 子が かべの まえで とまる ところ */
const STOP_X = 34
const WALL_X = 25
const EARTH = '#d3a06c'
const EARTH_DARK = '#b07f4e'
const BALL_R = 3.6

/** つちの かべ。したから せりあがる */
function Wall({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  return (
    <>
      <ellipse cx="20" cy="97.4" rx={14 * rise} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} origin={[20, GROUND]}>
        <path d="M13 96 L13 26 Q18 20 25 26 L25 96 Z" fill={EARTH} />
        <path d="M21.5 30 L25 28 L25 96 L21.5 96 Z" fill={EARTH_DARK} />
        <Bone char={CHAR} n={3} color={EARTH} width={11} />
        {[1, 2].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={EARTH} width={7} />
        ))}
        <path d="M14.5 50 q3 1 6 0 M15 72 q3 1 5 0" fill="none" stroke={EARTH_DARK} strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="16" cy="38" r="1.2" fill={EARTH_DARK} />
        <circle cx="21" cy="84" r="1.5" fill={EARTH_DARK} />
        <circle cx="16.5" cy="90" r="1.1" fill={EARTH_DARK} />
        {/* てっぺんの 草 */}
        <Bone char={CHAR} n={1} color={PALETTE.leaf} width={2.6} from={0} to={0.55} />
      </Layer>
    </>
  )
}

/** 「ここまで」の ふだ。はしら・わく・赤い せん・つっかえぼう */
function Sign({ t }: SceneProps) {
  const grow = span(t, 0.25, 0.95, backOut)
  return (
    <>
      <ellipse cx="62" cy="97.4" rx={17 * grow} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} origin={[52, GROUND]}>
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={3.6} />
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={3.2} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={5} />
        <rect x="48.5" y="14" width="34" height="33" rx="3.5" fill="#ecc98f" />
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={2.6} />
        {[5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color="#e0584a" width={2.8} />
        ))}
      </Layer>
    </>
  )
}

/** ボール。みぎから ころがって かべに あたり、ちょっと はねかえって とまる */
function ballAt(t: number): { readonly x: number; readonly spin: number } {
  const roll = span(t, RUN_START, HIT - 0.2)
  const back = Math.sin(span(t, HIT - 0.2, HIT + 0.55) * Math.PI) * 4
  const x = mix(t, RUN_START, HIT - 0.2, 104, WALL_X + BALL_R + 0.5) + back
  return { x, spin: (1 - roll) * -720 - back * 20 }
}

function Ball({ t }: SceneProps) {
  const { x, spin } = ballAt(t)
  if (t < RUN_START - 0.2) return null
  return (
    <g transform={`translate(${x} ${GROUND - BALL_R + 0.4}) rotate(${spin})`}>
      <circle r={BALL_R} fill="#ee6a5b" />
      <path d={`M${-BALL_R} 0 H${BALL_R}`} stroke="#ffffff" strokeWidth="1.1" />
      <circle cx={-1} cy={-1.2} r="0.8" fill="#ffffff" opacity="0.6" />
    </g>
  )
}

/** 主役の 子。はしる → とまる → かべを さわる → ふりむいて ふだを さす → ぴょんぴょん */
function childAt(t: number): Placement & { readonly face: Expression } {
  const running = run(t, { from: 128, to: STOP_X, start: RUN_START, end: HIT, build: 'child', height: 44 })
  if (t < HIT) return { ...running, y: GROUND, face: 'joy' }
  const standing = { ...posture('stand', 'left'), torso: 0 }
  const stopLean = -Math.sin(span(t, HIT, HIT + 0.45) * Math.PI) * 8
  // かべを ぽんぽん: 手を かべの おもてへ とどかせて、2かい さわる
  const pat = span(t, PAT - 0.2, PAT + 0.3, easeInOut) * (1 - span(t, TURN - 0.3, TURN))
  const tap = Math.abs(wave(t - PAT, 0.7)) * 2.2 * pat
  const wallHand = { to: [WALL_X + 0.8 + tap * 0.2, 72 - tap * 0.8] as const }
  const rest = { swing: 4, bend: 8 }
  const leftArm = mixLimb(rest, wallHand, pat)
  const pose: PersonPose = { ...standing, rightArm: leftArm, leftArm: rest, torso: stopLean, head: 0 }
  if (t < TURN) {
    return { ...running, facing: 'left', y: GROUND, pose, face: t < PAT ? 'surprised' : 'smile' }
  }
  // ふりむいて ふだを ゆびさす。さいごは うれしくて ぴょんぴょん
  const turn = turnAround(t, TURN, 'left', 'right')
  const aim = span(t, POINT - 0.4, POINT + 0.2, easeInOut)
  const pointArm = mixLimb(rest, { to: [47, 56] }, aim)
  const hop = Math.max(0, Math.sin(span(t, POINT + 0.9, INK - 0.1) * Math.PI * 3)) * 4 * (1 - span(t, INK - 0.4, INK))
  const pose2: PersonPose = { ...standing, leftArm: pointArm, rightArm: rest, head: -2 }
  return { ...running, ...turn, y: GROUND, lift: hop, pose: pose2, face: t < POINT ? 'normal' : 'joy' }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const child = childAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Wall t={t} />
        <Sign t={t} />
        <Ball t={t} />
        <Layer opacity={span(t, RUN_START - 0.5, RUN_START - 0.2)}>
          <Person {...child} build="child" height={44} look={LOOKS.boy} />
          <Notice x={child.x + 2} y={GROUND - 54} r={4.5} show={during(t, HIT, PAT, 0.15)} dir={-1} />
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
    { at: 0, label: 'かべ と ふだが たつ', sound: 'pop' },
    { at: RUN_START, label: '子が ボールを おいかけて はしる' },
    { at: HIT, label: 'かべに あたって とまる', sound: 'pop' },
    { at: PAT, label: 'かべを さわって たしかめる' },
    { at: POINT, label: 'ふだを さして「ここまで」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '限 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
