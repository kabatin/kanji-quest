/*
 * 非(ひ・あらず): ふたりが せなかを むけあって、ぷいっ。(おなじ ほうは むかない)
 *
 * ほね(画と絵の対応)
 *   1〜4画目 … 左の子(右がわの せなか を むけた 子)。1画目の たて線 が せなか、
 *               のこりの 3本が 左へ むいた かお・うで の ほう(だいたい 同じ 場所・同じ 向き)
 *   5〜8画目 … 右の子。5画目の たて線 が せなか、のこりの 3本が 右へ むいた ほう
 *   ふたりの あいだが あいている のが「そうじゃない」(むきあわない)
 *
 * ながれ
 *   ボールが ぽーんと おちて くる → ふたりの子が とんで きて、同時に 手を のばす
 *   → 「ぼくの!」「わたしの!」と にらみあい(おこった かお)
 *   → ぷいっ と 反対を むき、うでを くんで せなか あわせ。「ふん」
 *   → ほね が ひかって、絵が うすくなり、字「非」が のこる
 */
import { backOut, during, easeIn, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Crate, LOOKS, mixLimb, Person, personRig, Sigh, turnAround, walk, type Limb, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '非'

/** くぎり の時間(秒) */
const DROP = 0.5
const WALK_FROM = 1.0
const ARRIVE = 2.3
const REACH = 2.5
const TUG = 3.0
const TURN = 3.9
const FOLD = 4.3
const INK = 6.4
const DONE = 9.2
const DURATION = 10

const GROUND = 96
const HEIGHT = 44
/** 2人の こし の x(せなか が 1画目・5画目の たて線 のあたり) */
const LEFT_X = 41
const RIGHT_X = 68
const BALL_X = 54.5
const BALL_R = 3.4
/** ボールを のせる はこ(うでが とどく たかさ) */
const CRATE_W = 16
const BALL_REST = 82.4

/** 手を のばす さき(ボールの よこ) */
const REACH_Y = BALL_REST + 0.5
const ANGER = '#e5463b'
const BALL_RED = '#ef5b4f'

/** ボールの たかさ。上から おちて、2どほど はずんで とまる */
function ballY(t: number): number {
  const fall = span(t, DROP, DROP + 0.5, easeIn)
  if (t < DROP + 0.5) return mix(t, DROP, DROP + 0.5, -10, BALL_REST, easeIn)
  const b1 = span(t, DROP + 0.5, DROP + 0.9)
  const b2 = span(t, DROP + 0.9, DROP + 1.15)
  return BALL_REST - Math.sin(b1 * Math.PI) * 6 * (1 - b2) - Math.sin(b2 * Math.PI) * 2.5 * (fall >= 1 ? 1 : 0)
}

/** ボール: 赤い まるに 白い すじ。とりあいの あいだ ふるえる */
function Ball({ t }: SceneProps) {
  const y = ballY(t)
  const shake = during(t, TUG, TURN, 0.1) * wave(t, 0.12) * 1.6
  const roll = (ballY(t) < BALL_REST ? t * 300 : 0) + shake * 8
  return (
    <>
      <g transform={`translate(${BALL_X + shake} ${y}) rotate(${roll})`}>
        <circle r={BALL_R} fill={BALL_RED} />
        <path d={`M${-BALL_R} 0 Q0 ${BALL_R * 0.55} ${BALL_R} 0`} fill="none" stroke="#ffffff" strokeWidth="0.9" />
        <circle cx={-1.1} cy={-1.2} r="0.8" fill="#ffffff" opacity="0.7" />
      </g>
    </>
  )
}

type Side = -1 | 1

/**
 * 子どもの 場所と かっこう。side = -1 が 左の子、1 が 右の子。
 * とんできて、ボールに 手を のばし、にらみあい、ぷいっ と 反対を むいて うでを くむ。
 */
function kidAt(t: number, side: Side): Placement & { readonly face: 'smile' | 'surprised' | 'angry' | 'normal' } {
  const standX = side < 0 ? LEFT_X : RIGHT_X
  const walking = walk(t, { from: side < 0 ? -14 : 123, to: standX, start: WALK_FROM + (side < 0 ? 0 : 0.1), end: ARRIVE, build: 'child', height: HEIGHT, step: HEIGHT * 0.4 })
  const turn = turnAround(t, TURN, side < 0 ? 'right' : 'left', side < 0 ? 'left' : 'right')
  const near = side < 0 ? 'leftArm' : 'rightArm'
  const far = side < 0 ? 'rightArm' : 'leftArm'
  const hang: Limb = { swing: 3, bend: 8 }
  const reach: Limb = { to: [BALL_X - side * (BALL_R + 0.4), REACH_Y] }
  // うでを くむ: ひじ を まげて、手が むね の まえ
  const foldNear: Limb = { swing: 22, bend: 108 }
  const foldFar: Limb = { swing: 34, bend: 112 }
  const kReach = span(t, REACH + (side < 0 ? 0 : 0.08), REACH + 0.5, easeOut)
  const kFold = span(t, FOLD, FOLD + 0.35, easeOut)
  const tug = during(t, TUG, TURN, 0.1) * wave(t, 0.12)
  const nearArm = t < TURN ? mixLimb(hang, reach, kReach) : mixLimb(reach, foldNear, kFold)
  const farArm = t < TURN ? mixLimb(hang, { swing: -12, bend: 14 }, kReach) : mixLimb({ swing: -12, bend: 14 }, foldFar, kFold)
  const reaching = kReach * (1 - span(t, TURN - 0.1, TURN + 0.2))
  const huffing = span(t, TURN + 0.25, TURN + 0.6, easeOut)
  const torso = t < TURN ? 7 * reaching + tug * 1.5 : -3 * huffing
  const head = t < TURN ? 4 * reaching : -9 * huffing
  const pose: PersonPose = t < ARRIVE ? { ...walking.pose } : { ...walking.pose, [near]: nearArm, [far]: farArm, torso, head }
  const face = t < ARRIVE - 0.2 ? 'smile' : t < TUG ? 'surprised' : 'angry'
  return { ...walking, ...(t < TURN ? {} : turn), y: GROUND, pose, face }
}

/** おこった しるし(十字の すじ)。ぽん と出て ふるえる */
function AngerMark({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  const s = 0.6 + 0.4 * backOut(Math.min(1, show * 2))
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, show * 3)} fill="none" stroke={ANGER} strokeWidth="0.9" strokeLinecap="round">
      <path d="M-3.2 -1 Q-1 0 -1 -3 M3.2 -1 Q1 0 1 -3 M-3.2 1 Q-1 0 -1 3 M3.2 1 Q1 0 1 3" />
    </g>
  )
}

/** ふたりの 絵 ぜんぶ と 字 */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const left = kidAt(t, -1)
  const right = kidAt(t, 1)
  const leftHead = personRig(left).world.head
  const rightHead = personRig(right).world.head
  const anger = during(t, TUG + 0.2, TURN + 0.5, 0.15)
  const huff = during(t, FOLD + 0.2, FOLD + 1.6, 0.2)
  const sighP = span(t, FOLD + 0.2, FOLD + 1.6, easeOut)
  // 2人は ボールが おちて きて から とんでくる(ボールを 見つけて)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scale={span(t, 0.1, 0.45, backOut)} origin={[BALL_X, GROUND]}>
          <Crate x={BALL_X} y={GROUND - CRATE_W * 0.35} width={CRATE_W} />
        </Layer>
        <Ball t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...left} look={LOOKS.boy} />
          <Person {...right} look={LOOKS.girl} />
        </Layer>
        <AngerMark x={leftHead[0] - 2} y={leftHead[1] - 10} show={anger} />
        <AngerMark x={rightHead[0] + 2} y={rightHead[1] - 10} show={anger} />
        <Sigh x={leftHead[0] - 7} y={leftHead[1] + 1} p={sighP} show={huff} dir={-1} />
        <Sigh x={rightHead[0] + 7} y={rightHead[1] + 1} p={sighP} show={huff} dir={1} />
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
    { at: 0, label: 'ボールが ぽーんと おちてくる', sound: 'pop' },
    { at: WALK_FROM, label: 'ふたりの子が とんでくる' },
    { at: REACH, label: '同時に ボールへ 手を のばす' },
    { at: TUG, label: '「ぼくの!」「わたしの!」 にらみあい' },
    { at: TURN, label: 'ぷいっ! せなかを むけあう', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '非 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
