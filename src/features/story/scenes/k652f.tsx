/*
 * 支(ささえる): ふらふらの おじいさんが、えだを ひろって つえにして、からだを ささえる。
 *
 * ほね(分けない字。絵ぜんたいが 1つの 字)
 *   1画目(一)  … つえの 上の ほうに ついた、よこに のびた 小えだ
 *   2画目(丨)  … つえに した 長い えだ(まっすぐ)
 *   3・4画目   … つえを にぎった 手と、ささえられた からだ(「又」の かたち)
 *   (字の 画に ぴったり 重ならなくて よい。つえは 人の 手の たかさ に 合わせて 描く)
 *
 * ながれ
 *   やまみち を おじいさんが つかれて あるく → つまずいて ふらっと よろける
 *   → 道ばたの えだに 気づく → こしを かがめて ひろう
 *   → つえに して ぐっと つくと、からだが しゃんと する → にっこり
 *   → ほね が ひかって、絵が うすくなり、字「支」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, Notice, PALETTE, PineTree, Person, personRig, Rock, Sweat, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '支'

/** くぎり の時間(秒) */
const WALK1 = 0.6
const STUMBLE = 2.7
const NOTICE = 3.5
const WALK2 = 3.9
const BEND = 5.1
const GRAB = 5.8
const RISE = 6.0
const STAND = 6.9
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
/** えだ が 岩に もたれかかって ななめに おいて ある かたむき */
const LIE_ANGLE = 75
const HEIGHT = 54
/** おじいさんが ひろいに くる ところ(こし の x) */
const STOP_X = 40
/** えだ が ころがって いる 場所(つえの にぎる ところ) */
const GRIP_FLOOR: readonly [number, number] = [50, 88]
/** つえを ついた ときの 手の 場所 */
const GRIP_CANE: readonly [number, number] = [63, 71]

/** ひろう えだ。にぎる ところ が 原点。下の はし が (0, 26)、上の はし が (0, -18) */
function Branch({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M-0.2 26 L0 -18" fill="none" stroke={PALETTE.bark} strokeWidth="3.2" strokeLinecap="round" />
      {/* 上の ほうの 小えだ(1画目の もと) */}
      <path d="M0 -8 Q5 -10 10 -12" fill="none" stroke={PALETTE.bark} strokeWidth="2.1" strokeLinecap="round" />
      <path d="M0 -13 Q-3 -15 -5 -18" fill="none" stroke={PALETTE.bark} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M-1 6 q1 4 0 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** おじいさんの 場所・かっこう・手の 場所 */
function elderAt(t: number) {
  const first = walk(t, { from: -22, to: 30, start: WALK1, end: STUMBLE, build: 'elder', height: HEIGHT, armSwing: 14 })
  const second = walk(t, { from: 30, to: STOP_X, start: WALK2, end: BEND, build: 'elder', height: HEIGHT, armSwing: 12 })
  const walking = t < NOTICE ? first : second

  // つまずき: よろけて、たおれそうに なる
  const stumble = during(t, STUMBLE, NOTICE + 0.2, 0.15)
  const wobble = wave(t - STUMBLE, 0.7) * 9 * stumble
  const up = span(t, RISE, STAND, easeInOut)

  // つえを ついて からだが しゃんと する(ささえられて まっすぐ)
  const tired = (1 - up) * 8
  const torso = t < BEND ? tired + wobble * 0.6 : mix(t, BEND, GRAB, tired, 48, easeInOut) * (1 - up) + up * -2
  const lean = t < BEND ? wobble : 0

  const reachDown = { to: GRIP_FLOOR } as const
  const holding = { to: GRIP_CANE } as const
  const rightArm = t < BEND ? mixLimb({ swing: 8, bend: 10 }, { swing: -12, bend: 30 }, stumble) : { swing: 6, bend: 14 }
  const leftArm = t < BEND ? mixLimb(walking.pose.leftArm ?? { swing: 4, bend: 10 }, { swing: 60, bend: 40 }, stumble) : mixLimb(reachDown, holding, up)
  const pose: PersonPose = {
    ...(t < BEND ? walking.pose : {}),
    torso,
    head: t < BEND ? 6 : mix(t, BEND, GRAB, 6, 10) * (1 - up),
    rightArm: t < BEND ? rightArm : { swing: 6 + up * 5, bend: 14 + up * 10 },
    leftArm,
  }
  const face: Expression = t < STUMBLE ? 'worried' : t < NOTICE ? 'surprised' : t < RISE ? 'normal' : t < STAND ? 'strain' : 'smile'
  const place: Placement & { readonly face: Expression } = { ...walking, y: GROUND, lean, pose, face }
  return place
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const elder = elderAt(t)
  const rig = personRig(elder)
  const hand = rig.world.arms.left.end
  // 手に にぎる ところ: ひろう まえは 地面、ひろった あとは 手の 上
  const hold = span(t, GRAB, GRAB + 0.15)
  const grip: readonly [number, number] = [GRIP_FLOOR[0] + (hand[0] - GRIP_FLOOR[0]) * hold, GRIP_FLOOR[1] + (hand[1] - GRIP_FLOOR[1]) * hold]
  const angle = mix(t, RISE, STAND, LIE_ANGLE, 6, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const head = rig.world.head
  const sweatShow = during(t, WALK1 + 0.4, STUMBLE + 0.6, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <PineTree x={14} y={92} height={30} grow={span(t, 0, 0.6, backOut)} />
        <PineTree x={100} y={92} height={36} grow={span(t, 0.1, 0.7, backOut)} />
        <Rock x={70} y={96} size={12} />
        <Layer opacity={span(t, WALK1 - 0.3, WALK1)}>
          {/* ひろう まえ の えだ(地面) / ひろったあと は 手の 中 */}
          {hold < 1 ? <Branch x={grip[0]} y={grip[1]} angle={angle} /> : null}
          <Person {...elder} look={LOOKS.elder} />
          {hold >= 1 ? <Branch x={grip[0]} y={grip[1]} angle={angle} /> : null}
          {hold > 0 ? (
            <circle cx={hand[0]} cy={hand[1]} r="1.9" fill={PALETTE.skin} />
          ) : null}
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={sweatShow} />
          <Notice x={head[0] + 3} y={head[1] - 9} r={3} show={during(t, NOTICE, WALK2 + 0.6, 0.15)} />
          <Dust x={hand[0]} y={GROUND} p={span(t, STAND - 0.1, STAND + 0.5)} reach={5} />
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
    { at: 0, label: 'やまみち', sound: 'pop' },
    { at: WALK1, label: 'おじいさんが つかれて あるく' },
    { at: STUMBLE, label: 'つまずいて ふらっと よろける', sound: 'pop' },
    { at: NOTICE, label: 'えだに 気づく' },
    { at: BEND, label: 'こしを かがめて ひろう' },
    { at: RISE, label: 'つえに して からだを ささえる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '支 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
