/*
 * 静(しずか): ボールを とりあって けんか していた ふたりが、夜空の 月に 気づいて、なかなおり。
 *
 * ほね(画と絵の対応)
 *   青(あお)= 1〜8画目 … 左がわ。左の 子 と、青く くれた 夜空 に のぼる 月の ひかり
 *     5画目 … 左の 子の どう と あし
 *     1〜4・6〜8画目 … 左の 子の 上の 夜空 と、ふたりの あいだ に 下りる 月あかり
 *   争(あらそう)= 9〜14画目 … 右がわ。ボールを ひっぱりあう 争い
 *     14画目 … 右の 子の どう と あし
 *   (字と ぴったり は 重ならない。だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   夕ぐれ。左と右から 男の子が あるいてきて、まんなかの ボールを つかむ
 *   → 「ぼくのだ!」と ひっぱりあう(あせ・いかり)
 *   → 空が くれて 月と 星が 出る。「はっ」と 見あげて、ボールを はなす(ころん と おちる)
 *   → しんと しずか。ふたりは わらって あくしゅ(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「静」が のこる
 *
 * 人は Person、あるきは walk。ボールは ここで 描く。
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Sigh, Sweat, walk, type Expression, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '静'

/** くぎり の時間(秒) */
const MEET = 1.5
/** ボールを もちあげて、ひっぱりあう */
const LIFT = 2.0
const TUG = 2.5
/** 空が くれて、月が 出る */
const NIGHT_FROM = 3.4
const NOTICE = 4.0
const DROP = 4.3
const SHAKE = 5.4
const INK = 6.8
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const LEFT_X = 33
const RIGHT_X = 65
const KID_HEIGHT = 46
const BIG_HEIGHT = 50
/** ボールの まんなかの x(ふたりの まんなか)と 高さ */
const BALL_X = 49
const BALL_R = 3.6
const BALL_ON_GROUND = GROUND - BALL_R
const BALL_HELD = 74
/** あくしゅ の 手の 場所 */
const SHAKE_AT: readonly [number, number] = [BALL_X, 70]

const HANG: Limb = { swing: 3, bend: 8 }

/** ボールの ばしょ。ひろう → もちあげて ひっぱりあう → ころん と おちて はねる */
function ballAt(t: number): { readonly x: number; readonly y: number } {
  const lift = span(t, MEET + 0.2, LIFT, easeInOut)
  const tug = t >= TUG && t < DROP ? Math.sin((t - TUG) * 7.5) * 1.8 * span(t, TUG, TUG + 0.2) : 0
  const held = BALL_ON_GROUND + (BALL_HELD - BALL_ON_GROUND) * lift
  const fall = span(t, DROP, DROP + 0.4)
  // おちて、1回 はねて とまる
  const bounce = Math.abs(Math.sin(span(t, DROP + 0.4, DROP + 0.8) * Math.PI)) * 3.5 * (1 - span(t, DROP + 0.4, DROP + 0.8))
  const y = t < DROP ? held : BALL_HELD + (BALL_ON_GROUND - BALL_HELD) * fall * fall - bounce
  return { x: BALL_X + tug, y }
}

function Ball({ x, y, spin }: { readonly x: number; readonly y: number; readonly spin: number }) {
  return (
    <>
      <ellipse cx={x} cy={GROUND + 0.6} rx={BALL_R * 0.95} ry="1" fill="#000000" opacity="0.14" />
      <g transform={`translate(${x} ${y}) rotate(${spin})`}>
        <circle r={BALL_R} fill="#ef5b4d" />
        <path d={`M${-BALL_R} 0 Q0 ${BALL_R * 0.5} ${BALL_R} 0`} fill="none" stroke="#ffffff" strokeWidth="0.8" />
        <circle cx="-1.2" cy="-1.5" r="0.9" fill="#ffffff" opacity="0.5" />
      </g>
    </>
  )
}

/** ふたりの うで。つかむ → ひっぱる → はなす → あくしゅ の じゅんに つなぐ */
function armsFor(t: number, side: 'left' | 'right', ball: { readonly x: number; readonly y: number }): { readonly near: Limb; readonly far: Limb } {
  const dir = side === 'left' ? 1 : -1
  // 手は ボールの わき(ふたりの がわ)に あてる
  const gripA: Limb = { to: [ball.x - dir * (BALL_R - 0.6), ball.y - 1.2] }
  const gripB: Limb = { to: [ball.x - dir * (BALL_R - 0.6), ball.y + 1.8] }
  const shake: Limb = { to: [SHAKE_AT[0] - dir * 0.5, SHAKE_AT[1]] }
  const reach = span(t, MEET, MEET + 0.4, easeInOut)
  const release = span(t, DROP - 0.1, DROP + 0.35, easeInOut)
  const offer = span(t, SHAKE, SHAKE + 0.5, easeInOut)
  const mixed = (grip: Limb, hand: Limb): Limb => {
    const a = mixLimb(HANG, grip, reach)
    const b = mixLimb(a, HANG, release)
    return mixLimb(b, hand, offer)
  }
  return { near: mixed(gripA, shake), far: mixed(gripB, { swing: 12, bend: 24 }) }
}

/** ひとりの 子。side='left' は 右むき、'right' は 左むき */
function kidAt(t: number, side: 'left' | 'right', ball: { readonly x: number; readonly y: number }): PersonProps {
  const left = side === 'left'
  const x = left ? LEFT_X : RIGHT_X
  const walking = walk(t, { from: left ? -18 : 128, to: x, start: 0.3, end: MEET, build: left ? 'child' : 'teen', height: left ? KID_HEIGHT : BIG_HEIGHT })
  const dir = left ? 1 : -1
  const arms = armsFor(t, side, ball)
  // ひっぱる あいだは、足を ふんばって うしろへ のけぞる。ボールが ゆれる たびに ゆれる
  const tugging = span(t, TUG, TUG + 0.2) * (1 - span(t, DROP - 0.1, DROP + 0.2))
  const pull = tugging * (-9 + Math.sin((t - TUG) * 7.5) * 2.5)
  const bend = (1 - span(t, MEET + 0.3, LIFT + 0.2)) * span(t, MEET, MEET + 0.3) * 16
  const looking = during(t, NOTICE + 0.2, SHAKE, 0.25)
  const face: Expression = t < MEET ? 'angry' : t < NOTICE ? (t < TUG ? 'angry' : 'strain') : t < DROP ? 'surprised' : t < SHAKE ? 'normal' : 'smile'
  const base = { ...walking, y: GROUND, look: left ? LOOKS.boy : LOOKS.student, face, lean: pull * dir }
  if (t < MEET) return { ...base, pose: walking.pose }
  return {
    ...base,
    // 空を 見あげる ときは あたまを 上へ、あくしゅ では あいて を 見る
    gazeY: -0.9 * looking,
    pose: { rightArm: left ? arms.far : arms.near, leftArm: left ? arms.near : arms.far, torso: bend * dir * 0.6, head: -14 * looking },
  }
}

/** 夜に なる 空。月は Backdrop の moon、星は Backdrop が 出す。まんなかの 上に ひかりの おび */
function MoonBeam({ t }: SceneProps) {
  const show = span(t, NIGHT_FROM + 0.3, NIGHT_FROM + 1.2) * 0.22
  if (show <= 0) return null
  return <path d={`M44 24 L54 24 L64 ${GROUND - 2} L34 ${GROUND - 2} Z`} fill="#fff6c8" opacity={show + wave(t, 2.4) * 0.02} />
}

/** けんかの いかり: あたまの うえに マーク(ひっぱる あいだ だけ) */
function Fumes({ x, y, show, dir }: { readonly x: number; readonly y: number; readonly show: number; readonly dir: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#e5463b" strokeWidth="1" strokeLinecap="round" fill="none">
      <path d={`M${x + dir * 4} ${y - 3} l${dir * 2} -2 M${x + dir * 6} ${y} l${dir * 3} 0 M${x + dir * 4} ${y + 3} l${dir * 2} 2`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const ball = ballAt(t)
  const night = span(t, NIGHT_FROM, NIGHT_FROM + 1.0, easeInOut)
  const leftKid = kidAt(t, 'left', ball)
  const rightKid = kidAt(t, 'right', ball)
  const leftHead = personRig(leftKid).world.head
  const rightHead = personRig(rightKid).world.head
  const leftHeadR = personRig(leftKid).body.headR * personRig(leftKid).scale
  const rightHeadR = personRig(rightKid).body.headR * personRig(rightKid).scale
  const fight = during(t, MEET + 0.5, NOTICE - 0.1, 0.2)
  const spin = (ball.x - BALL_X) * 8
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[]} time={mix(t, 0, NIGHT_FROM, 0.75, 1) + night} ground={98} moon={[49, 17]} tufts={[8, 24, 78, 100]} />
        <MoonBeam t={t} />
        <Ball x={ball.x} y={ball.y} spin={spin} />
        <Person {...leftKid} />
        <Person {...rightKid} />
        <Sweat t={t} x={leftHead[0] - 7} y={leftHead[1] - 3} show={fight} dir={-1} />
        <Sweat t={t} x={rightHead[0] + 7} y={rightHead[1] - 3} show={fight} dir={1} />
        <Fumes x={leftHead[0] + leftHeadR} y={leftHead[1] - leftHeadR - 3} show={fight * 0.9} dir={-1} />
        <Fumes x={rightHead[0] - rightHeadR} y={rightHead[1] - rightHeadR - 3} show={fight * 0.9} dir={1} />
        <Notice x={leftHead[0]} y={leftHead[1]} r={leftHeadR} show={during(t, NOTICE, NOTICE + 0.5, 0.1)} dir={-1} />
        <Notice x={rightHead[0]} y={rightHead[1]} r={rightHeadR} show={during(t, NOTICE, NOTICE + 0.5, 0.1)} dir={1} />
        <Sigh x={leftHead[0] - 5} y={leftHead[1] + 4} p={span(t, DROP + 0.4, DROP + 1.4, easeOut)} show={during(t, DROP + 0.4, DROP + 1.4, 0.2)} />
        <Hearts t={t} x={BALL_X} y={60} show={during(t, SHAKE + 0.5, INK - 0.1, 0.3)} />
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
    { at: 0, label: '夕ぐれ。ふたりが ボールの ところへ くる', sound: 'pop' },
    { at: TUG, label: '「ぼくのだ!」と ひっぱりあう' },
    { at: NIGHT_FROM, label: '空が くれて、月が 出る' },
    { at: DROP, label: 'はっと 見あげて、ボールを はなす', sound: 'pop' },
    { at: SHAKE, label: 'しんと しずか。あくしゅ して なかなおり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '静 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
