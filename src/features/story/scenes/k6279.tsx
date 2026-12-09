/*
 * 批(ひ・くらべる): ずこうの じかん。ふたつの えを 手に もって、ならべて くらべる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(扌) … 左がわ。子どもの 左がわ(画面の 左)の 手 と えを もつ うで
 *   4画目           … 右の えの おひさま(の よこ)
 *   5画目(丨)       … 左の え の たて
 *   6・7画目        … 右の え と、それを もつ 子どもの 手
 *   (ならべた ふたつの え が、字の 左右 の かたまり 「扌」と「比」 に だいたい 重なる)
 *
 * ながれ
 *   教室。子どもが えを 2まい もって あるいてくる → 正面を むく
 *   → 左の えを かかげて じっと 見る → 右の えを かかげて じっと 見る(「?」)
 *   → 2まいを ならべて 見くらべる → 右の えにだけ おひさま が ある ことに 気づく(「はっ」)
 *   → にっこり。ひとつ ひとつ の よさ が わかって うれしい
 *   → ほね が ひかって、絵が うすくなり、字「批」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。えは 手に もつので、held に わたす
 * (どう と うで の あいだ に 描かれ、手が えの ふち を つかむ)。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Blackboard, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Question, Room, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '批'

/** くぎり の時間(秒) */
const WALK = 0.9
const FACE = 2.4
const LOOK_LEFT = 3.0
const LOOK_RIGHT = 4.1
const COMPARE = 5.0
const NOTICE = 5.6
const INK = 6.7
const DONE = 9.5
const DURATION = 10.4

const FLOOR = 96
const KID_X = 54.5
const KID_HEIGHT = 46
/** えの おおきさ(よこ・たて) */
const SHEET_W = 17
const SHEET_H = 13
/** 手が えの した の ふち を つかむ: 手 から えの まんなか まで */
const HAND_TO_SHEET: readonly [number, number] = [0, -SHEET_H / 2 + 0.6]
/** 手 の おくゆき(体 の まえ へ) */
const REACH = 7

type Pt = readonly [number, number]

const SKY_PAPER = '#d9efff'
const HILL_PAPER = '#a5d98a'
const ROOF_RED = '#e5603f'
const WALL_PAPER = '#fff3c9'
const SUN_PAPER = '#ffcf3f'
const SHEET_BASE = '#fffdf4'
const SHEET_EDGE = '#e2dcc4'

/** 左の え(おうち)と 右の え(おうち と おひさま)。ふたつは よくにている けど、右には おひさま が ある */
function Sheet({ x, y, sun, tilt = 0 }: { readonly x: number; readonly y: number; readonly sun: boolean; readonly tilt?: number }) {
  const w = SHEET_W
  const h = SHEET_H
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(2)})`}>
      <rect x={-w / 2 + 0.5} y={-h / 2 + 0.7} width={w} height={h} rx="1" fill="#000000" opacity="0.12" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="1" fill={SHEET_BASE} stroke={SHEET_EDGE} strokeWidth="0.4" />
      <rect x={-w / 2 + 1} y={-h / 2 + 1} width={w - 2} height={h - 2} rx="0.6" fill={SKY_PAPER} />
      <path d={`M${-w / 2 + 1} ${h / 2 - 1} V${h / 2 - 4} Q0 ${h / 2 - 6.4} ${w / 2 - 1} ${h / 2 - 3.6} V${h / 2 - 1} Z`} fill={HILL_PAPER} />
      <rect x="-3.6" y="-0.2" width="6.2" height="4.6" fill={WALL_PAPER} />
      <path d="M-4.6 -0.1 L-0.5 -3.6 L3.6 -0.1 Z" fill={ROOF_RED} />
      <rect x="-1.1" y="1.8" width="1.8" height="2.6" fill="#8c5b3c" />
      {sun && (
        <>
          <circle cx={w / 2 - 3.6} cy={-h / 2 + 3.2} r="2.5" fill={SUN_PAPER} />
          <circle cx={w / 2 - 3.6} cy={-h / 2 + 3.2} r="1.5" fill="#fff0a0" />
        </>
      )}
    </g>
  )
}

/** 子どもの 場所と かっこう。あるいてきて、正面を むき、2まいの えを かかげて くらべる */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 70, to: KID_X, start: WALK, end: FACE - 0.05, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, FACE, 'left', 'front')
  // うでを あげる 高さ と よこはば。ひだり(画面の 左 = 子どもの 右手)・みぎ(画面の 右 = 左手)
  const lowL: Limb = { to: [40, 82], depth: REACH }
  const lowR: Limb = { to: [69, 82], depth: REACH }
  const holdL: Limb = { to: [31, 62], depth: REACH }
  const holdR: Limb = { to: [78, 62], depth: REACH }
  const nearL: Limb = { to: [43, 77], depth: REACH }
  const nearR: Limb = { to: [66, 77], depth: REACH }
  const hang: Limb = { swing: 5, bend: 8 }
  // 手の うごき: たらす → 低く もつ → 左の え かかげる → 右の え かかげる → ならべる
  const raiseL = span(t, FACE + 0.1, FACE + 0.55, easeInOut)
  const raiseR = span(t, LOOK_RIGHT - 0.5, LOOK_RIGHT, easeInOut)
  const side = span(t, COMPARE, COMPARE + 0.5, easeInOut)
  const rightArm = mixLimb(mixLimb(mixLimb(hang, lowL, span(t, FACE - 0.1, FACE + 0.1)), holdL, raiseL), nearL, side)
  const leftArm = mixLimb(mixLimb(mixLimb(hang, lowR, span(t, FACE - 0.1, FACE + 0.1)), holdR, raiseR), nearR, side)
  const thinking = t >= LOOK_LEFT && t < NOTICE
  const face = t >= NOTICE + 0.5 ? 'joy' : t >= NOTICE ? 'surprised' : thinking ? 'worried' : 'normal'
  // 見くらべる 目線: 左の え → 右の え → まんなか
  const gaze = t < LOOK_LEFT ? 0 : t < LOOK_RIGHT ? -0.9 : t < COMPARE ? 0.9 : t < NOTICE ? -0.9 * Math.sin(mix(t, COMPARE, NOTICE, 0, Math.PI * 1.2)) : 0
  const nod = t >= NOTICE + 0.5 ? Math.max(0, wave(t - NOTICE, 0.9)) * 4 : 0
  return {
    ...walking,
    ...(t < FACE ? {} : turn),
    y: FLOOR,
    look: LOOKS.boy,
    face,
    gaze,
    gazeY: 0.4,
    hairSway: wave(t, 0.4) * (walking.moving ? 4 : 0),
    pose: t < FACE ? { ...walking.pose } : { leftArm, rightArm, head: (thinking ? -6 : 0) + nod },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const handL = rig.world.arms.right.end // 画面の 左 の 手
  const handR = rig.world.arms.left.end // 画面の 右 の 手
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // えは 立ったあと (FACE のあと)から 手の 上 に ある
  const sheetsOn = span(t, FACE - 0.1, FACE + 0.2, backOut)
  const sheetL: Pt = [handL[0] - HAND_TO_SHEET[0], handL[1] - SHEET_H / 2 + 0.6]
  const sheetR: Pt = [handR[0] - HAND_TO_SHEET[0], handR[1] - SHEET_H / 2 + 0.6]
  const sheetsNode = (
    <Layer opacity={sheetsOn}>
      <Sheet x={sheetL[0]} y={sheetL[1]} sun={false} tilt={-2} />
      <Sheet x={sheetR[0]} y={sheetR[1]} sun tilt={2} />
    </Layer>
  )
  const room = span(t, 0, 0.6, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={room}>
          <Room floor={78} window={[10, 14, 24, 22]} />
          <Blackboard x={64} y={24} width={36} height={22} />
        </Layer>
        <Person {...kid} held={sheetsNode} opacity={t < WALK ? span(t, WALK - 0.05, WALK + 0.1) : 1} />
        <Question x={head[0] + headR + 4} y={head[1] - headR - 4} show={during(t, LOOK_RIGHT + 0.3, COMPARE + 0.5, 0.2)} t={t} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} />
        <Hearts t={t} x={head[0] + headR + 2} y={head[1] - 2} show={during(t, NOTICE + 0.7, INK, 0.2)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '教室。ずこうの じかん', sound: 'pop' },
    { at: WALK, label: '子どもが ふたつの えを もって あるいてくる' },
    { at: LOOK_LEFT, label: 'ひだりの えを じっと 見る' },
    { at: LOOK_RIGHT, label: 'みぎの えも 見る。どっちが いいかな' },
    { at: COMPARE, label: '2まいを ならべて 見くらべる' },
    { at: NOTICE, label: 'はっ! ちがいに 気づいて にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '批 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
