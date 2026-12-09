/*
 * 己(おのれ・こ): ぼくの なふだに、ひもを くねっと はって、じぶんの しるし。
 *
 * ほね(画と絵の対応)  ※ 絵ぜんたい が「大きな なふだ」。ひも が 1本 の まま くねくね はられて 字の形に なる
 *   1画目  … なふだの 上の あな から、よこに ひもを のばして、右はしで ちょん と 下へ おりる ところ
 *   2画目  … 右から 左へ もどる 2だん目の ひも(1画目の すぐ下)
 *   3画目  … 左はしで 下へ おりて、下を 右へ すすみ、右はしで 少し 上へ そる ひも
 *   (ひもは 1本。まがりかどには がびょう を ひとつ とめて、たるまない ようにする)
 *
 * ながれ
 *   なふだが たつ(小鳥が のぞく) → 男の子が あるいてきて「ぼくの なふだ なのに 何も ない…」と こまる
 *   → 「はっ」と ひもを つまんで、なふだの あなから ひっぱり、右へ あるきながら はる
 *   → がびょうで とめて 左へ もどり、2だん目 → 左を 下へ → 下を 右へ、くねっと はりきる
 *   → 「できた！ ぼくの しるし」と とびはねて、なふだが 大きく ズームして ほね が ひかり、字「己」に なる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, HANG_ARM, Hearts, mixLimb, Notice, PALETTE, Person, personRig, Question, turnAround, walk, type Facing, type Limb, type PersonPose, type Placement, type Point, type WalkPlan } from '../sceneFigures'
import type { Expression } from '../sceneFigures'

const CHAR = '己'

/** くぎり の時間(秒) */
const WALK_IN = 0.3
const WORRY = 1.3
const NOTICE = 2.0
/** ひもを はる 4つの 場面(1画目・2画目・3画目の 下りる 所・3画目の 下から 右へ) */
const PASS1 = [2.3, 3.7] as const
const PASS2 = [4.9, 5.9] as const
const PASS3_DOWN = [5.9, 6.4] as const
const PASS3_ALONG = [7.3, 8.4] as const
const JOY = 8.4
const ZOOM = [8.4, 9.2] as const
const INK = 9.2
const DONE = 11.5
const DURATION = 12

const GROUND = 96
/** なふだ(絵)の 小さい ときの 大きさ と 高さ。字に なる まえ に 大きく(1)なる */
const BOARD_SCALE = 0.58
const BOARD_LIFT = -3
/** 字の 座標(109 x 109)を、いまの 絵の 座標 へ うつす */
const BOARD_ORIGIN: Point = [54.5, 96]

/** ひも の 色 */
const RIBBON = '#e0524f'
const RIBBON_DARK = '#b83a3a'
const TACK = '#5f7fd6'
const BOARD_WOOD = '#c79a63'
const BOARD_PAPER = '#fbefcf'

/** 1画目〜3画目 の 通り道の 点(scene-info の 点。同じ 間かくで ならんでいる) */
const STROKE_POINTS: Readonly<Record<1 | 2 | 3, readonly Point[]>> = {
  1: [[27.8, 19.9], [38.7, 20.3], [49.7, 19.1], [60.7, 18], [71.7, 17], [81.2, 19.4], [78.8, 30.2], [76.5, 41]],
  2: [[23.3, 45.5], [31.1, 47], [39.3, 46.5], [47.4, 45.6], [55.5, 44.7], [63.6, 43.7], [71.6, 42.7], [79.7, 42]],
  3: [[25.2, 47.1], [26.8, 63], [26.9, 79.3], [35.4, 91.3], [51.6, 92.7], [67.9, 92.7], [84.2, 91.6], [92.8, 80.3]],
}
/** 3画目 の かど(下へ おりおわって、右へ むきを かえる 所)までの 長さの わりあい */
const CORNER = 3 / 7

/** 画の 点を つないで、p(0〜1)の 場所を 返す */
function along(points: readonly Point[], p: number): Point {
  const u = Math.min(Math.max(p, 0), 1) * (points.length - 1)
  const k = Math.min(Math.floor(u), points.length - 2)
  const q = u - k
  const [ax, ay] = points[k]
  const [bx, by] = points[k + 1]
  return [ax + (bx - ax) * q, ay + (by - ay) * q]
}

/** 字の 座標 → 画面(なふだが 小さい ままの とき) */
function toScreen([gx, gy]: Point): Point {
  return [BOARD_ORIGIN[0] + (gx - BOARD_ORIGIN[0]) * BOARD_SCALE, GROUND + BOARD_LIFT + (gy - GROUND) * BOARD_SCALE]
}

/** ひもが どこまで はれたか(0〜1)。3画目 は 下りる 所 と 右へ すすむ 所 の 2回 */
function progress(t: number) {
  const p1 = span(t, PASS1[0], PASS1[1])
  const p2 = span(t, PASS2[0], PASS2[1])
  const p3 = CORNER * span(t, PASS3_DOWN[0], PASS3_DOWN[1]) + (1 - CORNER) * span(t, PASS3_ALONG[0], PASS3_ALONG[1])
  return { p1, p2, p3 }
}

/** 手に もっている ひもの 先(字の 座標)。いまの 場面 で どこを はっているか */
function ribbonEnd(t: number): Point {
  const { p1, p2, p3 } = progress(t)
  if (t < 4.4) return along(STROKE_POINTS[1], p1)
  if (t < PASS3_DOWN[0]) return along(STROKE_POINTS[2], 1 - p2)
  return along(STROKE_POINTS[3], p3)
}

/** 手が ひもを もっている 度合い(0 = たらしている / 1 = もって はっている) */
function gripAt(t: number): number {
  const grab = (from: number, to: number, drop: number) => span(t, from, from + 0.25) * (1 - span(t, to, drop))
  return Math.max(
    grab(PASS1[0] - 0.2, PASS1[1], PASS1[1] + 0.3),
    grab(PASS2[0] - 0.2, PASS3_DOWN[1], PASS3_DOWN[1] + 0.2),
    grab(PASS3_ALONG[0] - 0.2, PASS3_ALONG[1], PASS3_ALONG[1] + 0.3),
  )
}

/** 男の子 の あるく 道すじ。向き(左右)は あるく むき で きまる */
const LEGS: readonly WalkPlan[] = [
  { from: -12, to: 26.5, start: WALK_IN, end: 1.2 },
  { from: 26.5, to: 57, start: PASS1[0], end: 3.5 },
  { from: 57, to: 81.6, start: 3.9, end: 4.4 },
  { from: 81.6, to: 47.8, start: PASS2[0], end: 5.8 },
  { from: 47.8, to: 31, start: 6.5, end: 6.85 },
  { from: 31, to: 60, start: PASS3_ALONG[0], end: 8.2 },
  { from: 60, to: -16, start: 9.0, end: 9.9 },
].map((leg) => ({ ...leg, build: 'child' as const, height: 44, armSwing: 14 }))

/** ふりむく ところ(次の あるきが はじまる まで、この むき) */
const TURNS: readonly { readonly at: number; readonly from: Facing; readonly to: Facing; readonly until: number }[] = [
  { at: 4.4, from: 'right', to: 'left', until: PASS2[0] },
  { at: 6.85, from: 'left', to: 'right', until: PASS3_ALONG[0] },
  { at: 8.85, from: 'right', to: 'left', until: 9.0 },
]

function faceAt(t: number): Expression {
  if (t < WORRY) return 'normal'
  if (t < NOTICE) return 'worried'
  if (t < NOTICE + 0.3) return 'surprised'
  if (t < JOY) return 'smile'
  return 'joy'
}

/** 男の子 の 場所・向き・ポーズ。ひもを はる ときは、手先が ひもの 先に とどく */
function boyAt(t: number): Placement & { readonly face: Expression } {
  const index = LEGS.reduce((last, leg, i) => (t >= leg.start ? i : last), 0)
  const w = walk(t, LEGS[index])
  const turn = TURNS.find((x) => t >= x.at && t < x.until)
  const turning = turn ? turnAround(t, turn.at, turn.from, turn.to) : { facing: w.facing as Facing, squash: 1 }
  // ひもを はる 手は、てまえがわ の 手(右むき は 左手、左むき は 右手)
  const hand = turning.facing === 'right' ? 'leftArm' : 'rightArm'
  const grip = gripAt(t)
  const base: Limb = w.pose[hand] ?? HANG_ARM
  const reachArm = mixLimb(base, { to: toScreen(ribbonEnd(t)) }, grip)
  // とびはねる(うれしい)
  const hop = Math.abs(Math.sin(span(t, JOY, JOY + 0.6) * Math.PI * 2)) * 5 * (1 - span(t, JOY + 0.5, JOY + 0.6))
  const pose: PersonPose = { ...w.pose, [hand]: reachArm, torso: (w.pose.torso ?? 0) + grip * 6, head: (w.pose.head ?? 0) - grip * 6 }
  return { x: w.x, y: GROUND, build: 'child', height: 44, facing: turning.facing, squash: turning.squash, pose, lift: hop, face: faceAt(t) }
}

/** 小さな がびょう(ひもを とめる) */
function Tack({ at, show }: { readonly at: Point; readonly show: number }) {
  if (show <= 0) return null
  const pop = 0.6 + 0.4 * Math.min(1, show)
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${pop})`}>
      <circle cx="0.5" cy="0.8" r="2.6" fill="#000000" opacity="0.14" />
      <circle cx="0" cy="0" r="2.6" fill={TACK} />
      <circle cx="-0.7" cy="-0.8" r="0.9" fill="#ffffff" opacity="0.7" />
    </g>
  )
}

/** なふだ(がびょうで とめた 大きな 板)と、ひも。字の 座標で 描く */
function Board({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const { p1, p2, p3 } = progress(t)
  const sway = wave(t, 2.2) * 1.2
  const hole = STROKE_POINTS[1][0]
  // あなから たれている ひもの 先(つまむ まえ だけ)
  const tail = 1 - span(t, PASS1[0] - 0.3, PASS1[0])
  const pins: readonly { readonly at: Point; readonly show: number }[] = [
    { at: STROKE_POINTS[1][7], show: span(t, PASS1[1], PASS1[1] + 0.25, backOut) },
    { at: STROKE_POINTS[3][3], show: span(t, PASS3_DOWN[1], PASS3_DOWN[1] + 0.25, backOut) },
    { at: STROKE_POINTS[3][7], show: span(t, PASS3_ALONG[1], PASS3_ALONG[1] + 0.25, backOut) },
  ]
  return (
    <Layer scaleY={rise} origin={[54.5, 109]}>
      {/* 足(地面に たてた 2本の はしら) */}
      <rect x="22" y="96" width="6" height="14" rx="1.5" fill={PALETTE.barkDark} />
      <rect x="82" y="96" width="6" height="14" rx="1.5" fill={PALETTE.barkDark} />
      {/* 板: 木の ふち と、紙の おもて */}
      <rect x="8" y="2" width="93" height="100" rx="7" fill={BOARD_WOOD} />
      <rect x="12" y="6" width="85" height="92" rx="4" fill={BOARD_PAPER} />
      {/* あな */}
      <circle cx={hole[0]} cy={hole[1]} r="3.4" fill={PALETTE.wood} />
      <circle cx={hole[0]} cy={hole[1]} r="1.8" fill="#4a3426" />
      {tail > 0 && <path d={`M${hole[0]} ${hole[1]} q${-2 + sway} 5 ${-1 + sway} ${9 * tail}`} fill="none" stroke={RIBBON} strokeWidth="3" strokeLinecap="round" />}
      {/* ひも: かげ → ひも本体 */}
      <g transform="translate(0.8 1.2)" opacity="0.18">
        <Bone char={CHAR} n={1} color="#000000" width={4.4} to={p1} />
        <Bone char={CHAR} n={2} color="#000000" width={4.4} from={1 - p2} to={1} />
        <Bone char={CHAR} n={3} color="#000000" width={4.4} to={p3} />
      </g>
      <Bone char={CHAR} n={1} color={RIBBON} width={4} to={p1} />
      <Bone char={CHAR} n={2} color={RIBBON} width={4} from={1 - p2} to={1} />
      <Bone char={CHAR} n={3} color={RIBBON} width={4} to={p3} />
      <g opacity="0.55">
        <Bone char={CHAR} n={1} color={RIBBON_DARK} width={1} to={p1} />
        <Bone char={CHAR} n={2} color={RIBBON_DARK} width={1} from={1 - p2} to={1} />
        <Bone char={CHAR} n={3} color={RIBBON_DARK} width={1} to={p3} />
      </g>
      {pins.map((pin) => (
        <Tack key={pin.at.join(',')} {...pin} />
      ))}
    </Layer>
  )
}

/** なふだの 上から のぞく 小鳥。ひも が はりおわると、よろこんで とんでいく */
function Watcher({ t }: SceneProps) {
  const gone = span(t, JOY, JOY + 0.9, easeOut)
  const hop = Math.abs(wave(t, 1.6)) > 0.9 ? 0.8 : 0
  const arrive = span(t, 0.5, 1.2, easeOut)
  if (arrive <= 0) return null
  const x = mix(t, 0.5, 1.2, 130, 80, easeOut) + gone * 60
  const y = mix(t, 0.5, 1.2, -4, 2, easeOut) - gone * 40 - hop
  return <Bird x={x} y={y} t={t} flying={arrive < 1 || gone > 0} facing={gone > 0 ? 'right' : 'left'} size={1.5} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 3)
  const boy = boyAt(t)
  const rig = personRig(boy)
  const head = rig.world.head
  const zoom = span(t, ZOOM[0], ZOOM[1], easeInOut)
  const scale = mix(t, ZOOM[0], ZOOM[1], BOARD_SCALE, 1, easeInOut)
  const lift = BOARD_LIFT * (1 - zoom)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer x={0} y={lift} scale={scale} origin={BOARD_ORIGIN}>
          <Board t={t} />
          <Watcher t={t} />
        </Layer>
        <Person {...boy} opacity={span(t, WALK_IN, WALK_IN + 0.1)} />
        <Question x={head[0] + 8} y={head[1] - 10} show={during(t, WORRY, NOTICE, 0.2)} t={t} />
        <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, NOTICE, NOTICE + 0.45, 0.15)} dir={boy.facing === 'left' ? -1 : 1} />
        <Hearts t={t} x={head[0]} y={head[1] - 8} show={during(t, JOY, JOY + 0.9, 0.2)} />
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
    { at: 0, label: '大きな なふだが たつ', sound: 'pop' },
    { at: WORRY, label: 'ぼくの なふだ なのに、しるしが ない…' },
    { at: NOTICE, label: 'はっ！ ひもを ひっぱる', sound: 'pop' },
    { at: PASS1[0], label: 'ひもを よこに はる' },
    { at: PASS2[0], label: 'もどって、2だん目' },
    { at: PASS3_ALONG[0], label: '下を 右へ、くねっと はりきる' },
    { at: JOY, label: 'できた！ ぼくの しるし', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '己 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
