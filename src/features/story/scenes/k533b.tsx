/*
 * 医(いしゃ): あぶない 矢を はこに しまって、けがを ふせぐ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … はこの 上の ふち (はこ の ぶぶん「匸」)
 *   7画目(L)     … はこの 左の かべ と 底   (右が あいた はこ)
 *   2〜6画目      … はこの 中に おさまった 矢 (「矢」)
 *                   4画目 = 矢の え(ながい よこ線)、5・6画目 = うしろの はね、2・3画目 = 矢の ねもと の しるし
 *
 * ながれ
 *   地面に とがった 矢が おちている → 子どもが 通りかかって「はっ」。だれかが けがを しちゃう!
 *   → しゃがんで ひろい、はこへ はこぶ → ずずっと はこに おして しまう
 *   → ほっと して にっこり → ほね が ひかって、絵が うすくなり、字「医」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixPose, Notice, PALETTE, Person, personRig, posture, shade, Sigh, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '医'

/** くぎり の時間(秒) */
const WALK = 0.7
const NOTICE = 2.1
const CROUCH = 2.9
const LIFT = 3.6
const PUSH = 5.0
const SLID = 6.4
const INK = 7.6
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
const KID_X = 96
const KID_HEIGHT = 54
/** 矢の ながさ */
const ARROW = 50
/** じめんに おちている 矢の たかさ と しっぽ の x */
const LYING_Y = 94.5
const LYING_TAIL_X = 91
/** はこに おさまった とき の 矢の たかさ(4画目) と しっぽ の x */
const BOXED_Y = 57
const BOXED_TAIL_X = 84
/** もちあげた とき の てもと */
const CARRY: readonly [number, number] = [88, 70]

/** おしこむ まえ の てもと の x */
const PUSH_FROM_X = 90

type Pt = readonly [number, number]

/** 子どもの てもと(矢の しっぽ)の 場所 */
function handAt(t: number): Pt {
  const lift = span(t, LIFT, PUSH - 0.2, easeInOut)
  const raise = span(t, PUSH, PUSH + 0.6, easeInOut)
  const slide = span(t, PUSH + 0.6, SLID, easeInOut)
  const x = LYING_TAIL_X + (CARRY[0] - LYING_TAIL_X) * lift + (PUSH_FROM_X - CARRY[0]) * raise + (BOXED_TAIL_X - PUSH_FROM_X) * slide
  const y = LYING_Y + (CARRY[1] - LYING_Y) * lift + (BOXED_Y - CARRY[1]) * raise
  return [x, y]
}

/** 矢の ひねり: 先が じめんに ついている あいだは 下むき、もちあげて ひらく につれて まっすぐ(よこ)へ */
function tiltAt(t: number): number {
  const down = Math.asin(Math.min(1, Math.max(0, (LYING_Y - CARRY[1]) / ARROW)))
  const fromGround = span(t, LIFT, PUSH - 0.2)
  const level = span(t, PUSH, PUSH + 0.8, easeInOut)
  return down * Math.min(1, fromGround * 3) * (1 - level)
}

/** 矢: しっぽ(tail)から 左へ。先は とがって、しっぽに 羽 */
function Arrow({ tail, tilt }: { readonly tail: Pt; readonly tilt: number }) {
  const tip: Pt = [tail[0] - ARROW * Math.cos(tilt), tail[1] + ARROW * Math.sin(tilt)]
  const deg = (Math.atan2(tail[1] - tip[1], tail[0] - tip[0]) * 180) / Math.PI
  return (
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${deg})`}>
      <path d={`M0 0 L8 -3.2 Q6.6 0 8 3.2 Z`} fill="#9aa4ad" />
      <path d={`M0 0 L8 -3.2 Q6.6 0 8 0 Z`} fill="#c9d1d8" />
      <rect x="6.5" width={ARROW - 6.5} height="1.7" y="-0.85" rx="0.8" fill="#8a5a2b" />
      <path d={`M${ARROW - 9} -0.5 L${ARROW - 3} -3.8 L${ARROW + 0.5} -3.2 L${ARROW - 3.5} 0 Z`} fill="#e86f5c" />
      <path d={`M${ARROW - 9} 0.5 L${ARROW - 3} 3.8 L${ARROW + 0.5} 3.2 L${ARROW - 3.5} 0 Z`} fill="#c9503f" />
    </g>
  )
}

/** はこ: 上の ふち(1画目)と 左の かべ・底(7画目)。右が あいている */
function Case({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const wood = PALETTE.wood
  return (
    <Layer scaleY={Math.max(0.01, grow)} scaleX={0.7 + 0.3 * Math.min(1, grow)} origin={[56, 96]} opacity={span(t, 0, 0.25)}>
      <ellipse cx="57" cy="96.4" rx="38" ry="2.4" fill="#000000" opacity="0.1" />
      {/* あしと 中の おく */}
      <rect x="27" y="88" width="6" height="8" rx="1.6" fill={shade(wood, 0.78)} />
      <rect x="80" y="88" width="6" height="8" rx="1.6" fill={shade(wood, 0.78)} />
      <rect x="22" y="20" width="69" height="70" rx="2" fill="#e2c79d" />
      <rect x="22" y="20" width="69" height="9" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={1} color={wood} width={5.6} />
      <Bone char={CHAR} n={7} color={wood} width={5.6} />
      {/* ふちの ハイライト */}
      <path d="M20 17.8 Q55 15.4 90 16.2" fill="none" stroke={shade(wood, 1.25)} strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
    </Layer>
  )
}

/** 子どもの かっこう */
function kidAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'worried' | 'smile' | 'joy' } {
  const walking = walk(t, { from: 126, to: KID_X, start: WALK, end: NOTICE - 0.2, build: 'child', height: KID_HEIGHT })
  const hand = handAt(t)
  const tilt = tiltAt(t)
  // 左手は、矢の なかほど(しっぽ から 先がわ へ)を ささえる
  const second: Pt = [hand[0] - 10 * Math.cos(tilt), hand[1] + 10 * Math.sin(tilt)]
  const standing: PersonPose = { rightArm: { to: hand }, leftArm: { to: second }, torso: 3, head: 4 }
  const crouch = mixPose(standing, { ...posture('squat', 'left'), rightArm: { to: [LYING_TAIL_X, LYING_Y - 1] }, leftArm: { to: [LYING_TAIL_X - 9, LYING_Y - 1] } }, span(t, CROUCH, CROUCH + 0.4, easeInOut) * (1 - span(t, LIFT - 0.1, LIFT + 0.5, easeInOut)))
  // おしこんだ あとは 手を おろして、ぴょん と よろこぶ
  const relax = span(t, SLID + 0.2, SLID + 0.8, easeInOut)
  const hop = Math.abs(Math.sin(span(t, SLID + 0.7, SLID + 1.5) * Math.PI * 2)) * 4 * (t > SLID + 0.7 && t < SLID + 1.5 ? 1 : 0)
  const pose: PersonPose = mixPose(crouch, { torso: 0, head: -4 }, relax)
  // 力を入れて おすとき は ぐっと まえへ かたむく
  const push = during(t, PUSH + 0.5, SLID, 0.3)
  const face = t < WALK + 0.2 ? 'normal' : t < NOTICE ? 'normal' : t < NOTICE + 0.4 ? 'surprised' : t < SLID - 0.1 ? 'worried' : t < SLID + 0.7 ? 'smile' : 'joy'
  if (t < NOTICE - 0.2) return { ...walking, y: GROUND, face }
  return { ...walking, facing: 'left', y: GROUND, pose, lean: -push * 4 - 0, lift: hop, face }
}

/** 地面の 矢 が はこに しまわれるまで の 矢 の 場所 */
function arrowAt(t: number): { readonly tail: Pt; readonly tilt: number } {
  return { tail: handAt(t), tilt: tiltAt(t) }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const arrow = arrowAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Case t={t} />
        <Layer opacity={span(t, 0.3, 0.6)}>
          <Arrow tail={arrow.tail} tilt={arrow.tilt} />
        </Layer>
        {/* はこの ふち に とまる 小鳥 */}
        <Bird x={38} y={15.4} t={t} flying={false} facing="left" size={0.9} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} look={LOOKS.girl} />
        </Layer>
        <Notice x={head[0] - 4} y={head[1] - 2} r={9} show={during(t, NOTICE, NOTICE + 0.8, 0.15)} dir={-1} />
        <Sweat t={t} x={head[0] - 4} y={head[1] - 4} show={during(t, NOTICE + 0.5, CROUCH + 0.3, 0.2)} dir={-1} />
        <Sigh x={head[0] - 6} y={head[1] + 4} p={span(t, SLID + 0.1, SLID + 0.9, easeOut)} show={during(t, SLID + 0.1, SLID + 0.9, 0.2)} dir={-1} />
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
    { at: 0, label: 'はこ と、地面に とがった 矢', sound: 'pop' },
    { at: WALK, label: '子どもが やってくる' },
    { at: NOTICE, label: 'あぶない! けがを しちゃう', sound: 'pop' },
    { at: CROUCH, label: '矢を ひろう' },
    { at: PUSH, label: 'はこへ はこんで、おして しまう', sound: 'pop' },
    { at: SLID, label: 'ほっと。けがを ふせげた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '医 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
