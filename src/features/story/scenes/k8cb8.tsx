/*
 * 貸(かす): たからものの かいがらを ともだちに かして あげる。もちぬしが かわる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(代) … 「かわる」。かいがらを わたす 2人の あいだで、もちぬしが 人から 人へ かわる
 *   6〜12画目(貝) … 2人の まんなかで わたされる かいがら(貝)。ふたりの 手の あいだに ある
 *   (字の 画は <Ink> が 書く。絵の 人 と ぴったり 重ならなくても よい)
 *
 * ながれ
 *   うみべで 男の子が たからものの かいがらを じまんする(きらきら)
 *   → 女の子が あるいてきて「いいなあ」と じっと 見る → 男の子は ちょっと まよう
 *   → にっこり して かいがらを さしだす → 女の子が うけとって 大よろこび(ハート)
 *   → 男の子は 手を ふって「あとで かえしてね」 → ほね が ひかって、絵が うすくなり、字「貸」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Seashore, walk, type Expression, type LimbAngles, type Point } from '../sceneFigures'

const CHAR = '貸'

/** くぎり の時間(秒) */
const SHOW = 0.5
const COME = 0.7
const ARRIVE = 2.2
/** かいがらを さしだす */
const OFFER = 3.4
/** 女の子が うけとる */
const TAKE = 4.2
const PASSED = 4.9
const INK = 6.4
const DONE = 9.4
const DURATION = 10.2

const GROUND = 92
const HEIGHT = 44
const GIVER_X = 40
const FRIEND_X = 68
/** かいがらの 場所: 男の子の 手(さいしょ)→ ふたりの まんなか → 女の子の 手 */
const MINE: Point = [47, 68]
const MIDDLE: Point = [54, 68]
const HERS: Point = [59, 65]

const HANG: LimbAngles = { swing: 3, bend: 8 }
const lerpPoint = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** かいがらの いま の 場所(手の 目あて) */
function shellGoal(t: number): Point {
  const out = lerpPoint(MINE, MIDDLE, span(t, OFFER, OFFER + 0.7, easeInOut))
  return lerpPoint(out, HERS, span(t, TAKE, TAKE + 0.7, easeInOut))
}

/** ほたてがい。(x, y) は まんなか。ちょうつがい が 下 */
function Shell({ x, y, size = 1, glint = 0 }: { readonly x: number; readonly y: number; readonly size?: number; readonly glint?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M0 4 L-5.4 -0.6 Q-5.8 -5.6 0 -6 Q5.8 -5.6 5.4 -0.6 Z" fill="#ffd9cf" />
      <path d="M0 4 L-5.4 -0.6 Q-5.8 -5.6 0 -6 Z" fill="#f6bdb0" opacity="0.7" />
      <path d="M0 3.4 L-3.6 -4.9 M0 3.4 L0 -5.7 M0 3.4 L3.6 -4.9 M0 3.4 L-5 -1.8 M0 3.4 L5 -1.8" fill="none" stroke="#e79a96" strokeWidth="0.5" strokeLinecap="round" />
      <path d="M-2.2 4.8 Q0 3.2 2.2 4.8 L1.6 6 L-1.6 6 Z" fill="#e79a96" />
      {glint > 0 && (
        <g opacity={glint} stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round">
          <path d="M7.4 -7.6 v3.4 M5.7 -5.9 h3.4" />
        </g>
      )}
    </g>
  )
}

/** おちている 小さな かいがら(にぎやかし) */
function SandShell({ x, y, size }: { readonly x: number; readonly y: number; readonly size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M0 2 Q-3.4 1.6 -3.2 -1 Q0 -3.4 3.2 -1 Q3.4 1.6 0 2 Z" fill="#fff3ea" stroke="#e8c9b8" strokeWidth="0.5" />
    </g>
  )
}

/** 男の子(もちぬし)。かいがらを じまん → まよう → さしだす → 手を ふる */
function giverOf(t: number) {
  const raise = span(t, SHOW, SHOW + 0.6, easeOut)
  const handing = t < TAKE
  const arm = t < SHOW + 0.6 ? mixLimb(HANG, { to: MINE }, raise) : handing ? { to: shellGoal(t) } : mixLimb({ to: MIDDLE }, HANG, span(t, TAKE, TAKE + 0.7, easeInOut))
  // ぜんぶ わたした あと、むこうがわ の 手を ふる「あとで かえしてね」
  const bye = span(t, PASSED, PASSED + 0.4, easeOut)
  const wavingArm: LimbAngles = { swing: 8 + 130 * bye, bend: 10 + wave(t, 0.5) * 14 * bye }
  const face: Expression = t < 2.1 ? 'smile' : t < OFFER ? 'worried' : 'smile'
  return {
    x: GIVER_X,
    y: GROUND,
    height: HEIGHT,
    facing: 'right' as const,
    face,
    pose: { leftArm: arm, rightArm: wavingArm, head: t >= 2.1 && t < OFFER ? 4 : 0 },
  }
}

/** 女の子(かりる子)。あるいてくる → ほしそうに 見る → うけとって よろこぶ */
function friendOf(t: number) {
  const w = walk(t, { from: 128, to: FRIEND_X, start: COME, end: ARRIVE, build: 'child', height: HEIGHT })
  const reach = span(t, OFFER + 0.1, OFFER + 0.7, easeInOut)
  const arm = t < OFFER + 0.1 ? w.pose.rightArm : t < TAKE ? mixLimb(HANG, { to: MIDDLE }, reach) : { to: shellGoal(t) }
  const joy = span(t, TAKE + 0.5, TAKE + 0.8)
  const face: Expression = t < ARRIVE + 0.1 ? 'normal' : t < TAKE ? 'worried' : 'joy'
  return {
    ...w,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: Math.abs(wave(t - TAKE, 0.5)) * 2 * joy * during(t, TAKE + 0.5, INK - 0.3, 0.2),
    pose: { ...w.pose, rightArm: arm },
  }
}

/** うみの 上を とぶ かもめ(にぎやかし) */
function Gull({ t }: SceneProps) {
  const p = span(t, 0.3, 7)
  return <Bird x={-6 + p * 124} y={22 + Math.sin(p * 9) * 3} t={t} flying facing="right" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const giver = giverOf(t)
  const friend = friendOf(t)
  const giverHand = personRig(giver).world.arms.left.end
  const friendHand = personRig(friend).world.arms.right.end
  const friendHead = personRig(friend).world.head
  // かいがらは、そのとき もっている 人の 手の 中。わたす あいだは 2人の まんなか
  const shell = t < OFFER ? giverHand : t < TAKE ? shellGoal(t) : friendHand
  const glint = during(t, SHOW + 0.3, OFFER - 0.3, 0.3) * (0.5 + 0.5 * wave(t, 0.7))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Seashore t={t} horizon={36} shore={56} />
        <SandShell x={14} y={98} size={1.2} />
        <SandShell x={96} y={101} size={1} />
        <SandShell x={84} y={95} size={0.8} />
        <Gull t={t} />
        <Person {...giver} look={LOOKS.boy} />
        <Person {...friend} />
        <Layer scale={backOut(span(t, SHOW - 0.1, SHOW + 0.3))} origin={[shell[0], shell[1]]}>
          <Shell x={shell[0]} y={shell[1] - 1.5} size={0.85} glint={glint} />
        </Layer>
        <Notice x={friendHead[0]} y={friendHead[1]} r={6} show={during(t, ARRIVE, ARRIVE + 0.6, 0.15)} dir={1} />
        <Hearts t={t} x={friendHead[0] - 4} y={friendHead[1] - 8} show={during(t, TAKE + 0.6, INK - 0.2, 0.3)} />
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
    { at: 0, label: 'うみべ。たからものの かいがら', sound: 'pop' },
    { at: COME, label: 'ともだちが あるいてくる' },
    { at: ARRIVE, label: '「いいなあ」と じっと 見る' },
    { at: OFFER, label: 'にっこり かいがらを さしだす', sound: 'pop' },
    { at: TAKE, label: 'うけとって 大よろこび。もちぬしが かわる', sound: 'pop' },
    { at: PASSED, label: '「あとで かえしてね」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '貸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
