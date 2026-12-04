/*
 * 他(ほか): ひとりで あそんで いたら、ほかの 子が たこを もって やってきた。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 男の子が ボールを もって、うしろへ ふりかぶった うで(いっしょに あそぼう!)
 *   2画目(丨)  … 男の子の どう と あし
 *   3画目      … たこを あげる 風の すじ(男の子の 手もとから、ほかの子の ほうへ ふく)
 *   4画目(丨)  … ほかの子の たこの 糸(たこ から 手まで)
 *   5画目      … こうえんの かどに ある 生けがき(たてに のびて、下で 右へ まがる)
 *
 * ながれ
 *   こうえんが できる → 男の子が ボールを もって ひとりで やってくる
 *   → ボールを ながめて ためいき(さびしい)
 *   → ほかの子が たこを あげながら はしって くる → 男の子が「はっ」と 気づいて、にっこり
 *   → ボールを ひろって、うでを うしろへ ふりかぶる(いっしょに あそぼう!)
 *   → ほね が ひかって、絵が うすくなり、字「他」が のこる
 *
 * 人は Person。あるきは walk、はしりは run。ふりかぶる うで と たこの 糸の 手は 点で 指定する。
 * ボール・たこ・生けがき は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, run, Sigh, Wind, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '他'

/** くぎり の時間(秒) */
const COME = 0.5
const STOP = 1.7
/** ほかの子が はしって くる */
const RUN_FROM = 3.0
const RUN_TO = 4.3
const NOTICE = 3.9
const PICK = 4.6
const WINDUP = 5.6
const READY = 6.4
const INK = 7.2
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** 男の子(こし)の x。どう と あし が 2画目に のる */
const BOY_X = 24
const BOY_HEIGHT = 72
/** ほかの子 の 場所 と 背 */
const KID_X = 76
const KID_HEIGHT = 46

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** ボールの 置き場所(男の子の 足もと の まえ)と 大きさ */
const BALL_REST: Pt = [34, 92.6]
const BALL_R = 3.4
/** ふりかぶった 手先(1画目の おわり) */
const HAND_BACK: Pt = [11, 58]
/** たこの 糸の 手 と、たこの 場所(4画目) */
const KID_HAND: Pt = [65.3, 70.5]
const KITE_HOME: Pt = [64.5, 19]

/** 生けがき: たてに のびて 下で 右へ まがる(5画目)。下から のびる */
function Hedge({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  return (
    <Layer scaleY={grow} origin={[60, 98]}>
      <Bone char={CHAR} n={5} color={PALETTE.leafDark} width={8} />
      <Bone char={CHAR} n={5} color={PALETTE.leaf} width={5} />
    </Layer>
  )
}

/** ボール: 赤い ボールに 白い すじ */
function Ball({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <ellipse cx="0.4" cy={BALL_R} rx={BALL_R * 0.95} ry="0.9" fill="#000000" opacity="0.12" />
      <circle r={BALL_R} fill="#e5584a" />
      <path d={`M${-BALL_R * 0.85} -0.4 Q0 ${-BALL_R * 0.9} ${BALL_R * 0.85} -0.4`} fill="none" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" />
      <circle cx={-BALL_R * 0.35} cy={-BALL_R * 0.4} r="0.7" fill="#ffffff" opacity="0.7" />
    </g>
  )
}

/** たこ: ひしがた と 尾の リボン。糸 は 下の 先から 手まで */
function Kite({ x, y, tilt, hand }: { readonly x: number; readonly y: number; readonly tilt: number; readonly hand: Pt }) {
  const tailEnd: Pt = [x + 3 + tilt * 0.3, y + 17]
  return (
    <>
      <path d={`M${x} ${y + 6.4} L${hand[0].toFixed(2)} ${hand[1].toFixed(2)}`} stroke="#8a7a68" strokeWidth="0.5" fill="none" strokeLinecap="round" />
      <path d={`M${x} ${y + 6.4} q3 4 0 7 q-3 3 ${tailEnd[0] - x} ${tailEnd[1] - y - 13.4}`} stroke="#f07f9e" strokeWidth="0.9" fill="none" strokeLinecap="round" />
      <g transform={`rotate(${tilt} ${x} ${y})`}>
        <path d={`M${x} ${y - 7} L${x + 5.4} ${y} L${x} ${y + 6.4} L${x - 5.4} ${y} Z`} fill="#ffd24a" />
        <path d={`M${x} ${y - 7} L${x + 5.4} ${y} L${x} ${y} Z M${x} ${y + 6.4} L${x - 5.4} ${y} L${x} ${y} Z`} fill="#e5584a" />
        <path d={`M${x} ${y - 7} V${y + 6.4} M${x - 5.4} ${y} H${x + 5.4}`} stroke="#ffffff" strokeWidth="0.4" opacity="0.7" />
      </g>
    </>
  )
}

/** 男の子: ひとりで やってきて、ボールを ながめる → 気づく → ボールを ひろって ふりかぶる */
function boyAt(t: number): PersonProps {
  const walking = walk(t, { from: -22, to: BOY_X, start: COME, end: STOP, build: 'child', height: BOY_HEIGHT, armSwing: 14 })
  const hang: Limb = { swing: 3, bend: 8 }
  const reachBall: Limb = { to: [BALL_REST[0] - 0.5, BALL_REST[1] - 3.6] }
  const holdBall: Limb = { to: [BALL_REST[0] - 4, 76] }
  const back: Limb = { to: HAND_BACK }
  const arm = t < PICK ? hang : t < WINDUP ? mixLimb(hang, reachBall, span(t, PICK, PICK + 0.6, easeInOut)) : t < WINDUP + 0.25 ? mixLimb(reachBall, holdBall, span(t, WINDUP, WINDUP + 0.25, easeInOut)) : mixLimb(holdBall, back, span(t, WINDUP + 0.25, READY, easeInOut))
  // ボールを とるとき 前へ かがむ。うで を ふりかぶる ときは 少し のけぞる
  const bow = mix(t, PICK, PICK + 0.6, 0, 16, easeInOut) * (1 - span(t, WINDUP, WINDUP + 0.4, easeInOut))
  const arch = -5 * span(t, WINDUP + 0.3, READY, easeInOut)
  const lonely = t < NOTICE
  const down = lonely ? 0.6 * span(t, STOP, STOP + 0.4) * (1 - span(t, RUN_FROM - 0.2, RUN_FROM + 0.2)) : 0
  const face = t < STOP ? 'sad' : t < NOTICE ? 'sad' : t < NOTICE + 0.7 ? 'surprised' : 'joy'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    gazeY: down,
    pose: { ...walking.pose, ...(t < STOP ? {} : { leftArm: arm, rightArm: { swing: -3, bend: 8 } }), torso: (t < STOP ? 4 : lonely ? 5 : 0) + bow + arch, head: lonely ? 7 : -3 },
  }
}

/** ほかの子: たこを あげながら はしって きて、止まって 手を ふる */
function kidAt(t: number): PersonProps {
  const running = run(t, { from: 126, to: KID_X, start: RUN_FROM, end: RUN_TO, build: 'child', height: KID_HEIGHT })
  const settle = span(t, RUN_TO, RUN_TO + 0.6, easeOut)
  const holdRun: Limb = { to: [KID_X - 8, KID_HEIGHT > 0 ? 62 : 62] }
  const string: Limb = { to: KID_HAND }
  const wave2: Limb = { swing: 125, bend: 20 + wave(t, 0.5) * 10 }
  const waving = span(t, NOTICE + 0.3, NOTICE + 0.7)
  return {
    ...running,
    y: GROUND,
    look: LOOKS.girl,
    face: t > RUN_TO ? 'joy' : 'smile',
    hairSway: wave(t, 0.36) * (running.moving ? 14 : 3),
    pose: {
      ...running.pose,
      rightArm: running.moving ? holdRun : mixLimb(holdRun, string, settle),
      leftArm: running.moving ? running.pose.leftArm : mixLimb({ swing: 3, bend: 8 }, wave2, waving),
    },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const boy = boyAt(t)
  const kid = kidAt(t)
  const boyRig = personRig(boy)
  const kidRig = personRig(kid)
  const head = boyRig.world.head
  const headR = boyRig.body.headR * boyRig.scale
  // ボール: 地面 → 手の 中。手の 中の ボールは 手の すこし 上
  const pickedUp = span(t, PICK + 0.65, PICK + 0.8)
  const hand = boyRig.world.arms.left.end
  const ball: Pt = [lerp(BALL_REST[0], hand[0], pickedUp), lerp(BALL_REST[1], hand[1] - BALL_R * 0.6, pickedUp)]
  // たこ: はしって いる あいだは うしろへ なびき、止まると 糸が ぴんと はって まうえへ あがる
  const settle = span(t, RUN_TO, RUN_TO + 0.9, easeOut)
  const kiteShow = span(t, RUN_FROM - 0.4, RUN_FROM - 0.1)
  const kitePos: Pt = [KITE_HOME[0] + (1 - settle) * 30, KITE_HOME[1] + (1 - settle) * 4 + wave(t, 1.6) * 0.5]
  const kiteHand = kidRig.world.arms.right.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 14]} clouds={[[28, 12, 0.7]]} />
        <Hedge t={t} />
        <Wind t={t} x={30} y={47} show={during(t, RUN_FROM, WINDUP, 0.4)} reach={22} />
        <Bird x={118 - span(t, 1.0, 3.0) * 140} y={14 + Math.sin(t * 2) * 2} t={t} flying facing="left" />
        <Person {...boy} />
        <Sigh x={head[0] + 6} y={head[1] + 6} p={span(t, 2.0, 2.7, easeOut)} show={during(t, 2.0, 2.7, 0.2)} dir={1} />
        <Notice x={head[0] + 1} y={head[1] - 1} r={headR} show={during(t, NOTICE, NOTICE + 0.5, 0.15)} />
        <Ball x={ball[0]} y={ball[1]} />
        <Layer opacity={span(t, RUN_FROM - 0.4, RUN_FROM - 0.3)}>
          <Person {...kid} />
        </Layer>
        <Layer opacity={kiteShow}>
          <Kite x={kitePos[0]} y={kitePos[1]} tilt={(1 - settle) * 20 + wave(t, 1.6) * 4} hand={settle < 1 ? kiteHand : KID_HAND} />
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
    { at: 0, label: 'こうえんが できる', sound: 'pop' },
    { at: COME, label: '男の子が ボールを もって ひとりで やってくる' },
    { at: 2.0, label: 'ひとりで さびしい' },
    { at: RUN_FROM, label: 'ほかの子が たこを あげて はしってくる', sound: 'pop' },
    { at: NOTICE, label: 'はっ。にっこり' },
    { at: WINDUP, label: 'ボールを ひろって「いっしょに あそぼう」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '他 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
