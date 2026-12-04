/*
 * 悲(かなしい): だいじな ふうせんを とばされて、むねが さけそうに なって なく子。
 *
 * ほね(画と絵の対応)
 *   1〜8画目(非) … 左右に わかれていく もの。ふうせんが とおくへ はなれていく(うえ)ところ、
 *                    こころが 左と右の ふたつに さける ところ
 *   9〜12画目(心) … 子どもの むねの ハート。ひび が入って、ふたつに さけそうに なる(した)
 *
 * ながれ
 *   子どもが 赤い ふうせんを にぎって にこにこ → かぜが ふいて、手から ふうせんが ぬける
 *   → あわてて 手を のばすが、ふうせんは そらの むこうへ → しょんぼり、むねの ハートに ひび
 *   → なみだ ぽろり。ハートが ふたつに さけそう → ほね が ひかって、絵が うすくなり、字「悲」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Person, personRig, Sigh, Wind, type Expression } from '../sceneFigures'

const CHAR = '悲'

/** くぎり の時間(秒) */
const GUST = 1.3
const RELEASE = 1.7
const LOSE = 3.0
const CRY = 3.6
const CRACK = 4.3
const SPLIT = 5.4
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 54
const KID_HEIGHT = 44
const BALLOON_RED = '#e8514f'
const BALLOON_LIGHT = '#f58b86'
const HEART_PINK = '#f06a8a'
const HEART_DARK = '#c94468'
const TEAR = '#8fd0f5'

/** ふうせん: x,y は ふうせんの まんなか。ひもの さきは したに たれる */
function Balloon({ x, y, tilt }: { readonly x: number; readonly y: number; readonly tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <ellipse cx="0" cy="0" rx="6.4" ry="7.8" fill={BALLOON_RED} />
      <ellipse cx="-2.2" cy="-3" rx="1.6" ry="2.4" fill={BALLOON_LIGHT} transform="rotate(25 -2.2 -3)" />
      <path d="M0 7.6 l-1.6 2.2 h3.2 Z" fill={BALLOON_RED} />
    </g>
  )
}

/** ひも: ふうせんの した(結び目)から、てもと(または したに たれた さき)まで */
function BalloonString({ from, to, sag }: { readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly sag: number }) {
  const mx = (from[0] + to[0]) / 2 + sag
  const my = (from[1] + to[1]) / 2
  return <path d={`M${from[0]} ${from[1]} Q${mx} ${my} ${to[0]} ${to[1]}`} fill="none" stroke="#7a6a5d" strokeWidth="0.55" strokeLinecap="round" />
}

/** むねの ハート。crack で ひびが 入り、split で ひだりと みぎに はなれる */
function BrokenHeart({ x, y, crack, split, beat }: { readonly x: number; readonly y: number; readonly crack: number; readonly split: number; readonly beat: number }) {
  const size = 1 + beat * 0.08
  const gap = split * 3.4
  // ハートを たてに ふたつに わった かたち(左 と 右)
  const left = 'M0 6 C-8 0 -6.6 -6 -3 -6 C-1.2 -6 -0.2 -5 0 -3.6 L-0.8 -1.5 L0.6 0.6 L-0.6 2.6 Z'
  const right = 'M0 6 C8 0 6.6 -6 3 -6 C1.2 -6 0.2 -5 0 -3.6 L-0.8 -1.5 L0.6 0.6 L-0.6 2.6 Z'
  return (
    <g transform={`translate(${x} ${y}) scale(${size * 1.0})`}>
      <g transform={`translate(${-gap} ${split * 0.8}) rotate(${-split * 12} 0 6)`}>
        <path d={left} fill={HEART_PINK} />
        <path d="M-5.4 -4 q1.6 -1.6 3 -0.6" fill="none" stroke="#ffd2dc" strokeWidth="0.9" strokeLinecap="round" />
      </g>
      <g transform={`translate(${gap} ${split * 0.8}) rotate(${split * 12} 0 6)`}>
        <path d={right} fill={HEART_DARK} />
      </g>
      {split < 0.05 && crack > 0 && (
        <path d="M0 -3.6 L-0.8 -1.5 L0.6 0.6 L-0.6 2.6" fill="none" stroke="#ffffff" strokeWidth={0.7 + crack * 0.3} strokeLinecap="round" strokeLinejoin="round" opacity={crack} />
      )}
    </g>
  )
}

/** なみだ の しずく(あごから ぽろり と おちる) */
function TearDrop({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={Math.min(1, show * 1.6) * (1 - Math.max(0, show - 0.85) * 6)} transform={`translate(${x} ${y})`}>
      <path d="M0 -2.2 Q2 0.6 0 1.6 Q-2 0.6 0 -2.2 Z" fill={TEAR} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)

  // --- 子ども ---
  const released = t >= RELEASE
  const reach = span(t, RELEASE, RELEASE + 0.35, easeOut) * (1 - span(t, LOSE - 0.3, LOSE + 0.5, easeInOut))
  const hold = { to: [64, 66] as [number, number] }
  const up = { to: [68, 50] as [number, number] }
  const down = { swing: 4, bend: 10 }
  const gustSway = during(t, GUST, RELEASE + 0.2, 0.2)
  const handUp = mixLimb(hold, up, reach)
  const leftArm = released ? mixLimb(down, handUp, reach > 0 ? Math.max(reach, 0) : 0) : hold
  const droop = span(t, LOSE, CRY + 0.4, easeInOut)
  const sobbing = t >= CRY ? wave(t, 0.5) : 0
  const face: Expression = t < GUST ? 'smile' : t < LOSE ? 'surprised' : t < CRY ? 'sad' : 'cry'
  const kid = {
    x: KID_X,
    y: GROUND,
    build: 'child' as const,
    height: KID_HEIGHT,
    facing: 'front' as const,
    look: LOOKS.girl,
    face,
    gazeY: t >= LOSE ? 0.8 : -0.6,
    gaze: 0,
    pose: {
      leftArm,
      rightArm: { swing: 4, bend: 10 },
      torso: droop * 3 + sobbing * 0.8 - gustSway * 2,
      head: droop * 9 + sobbing * 1.2,
    },
  }
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const hand = rig.world.arms.left.end
  const chestX = KID_X
  const chestY = head[1] + headR * 2.3

  // --- ふうせん ---
  // にぎっている あいだは 手の うえで ゆれる。はなれたら かぜに のって うえへ
  const flyP = span(t, RELEASE, RELEASE + 4.2, easeIn)
  const holdX = hand[0] + 3 + wave(t, 1.6) * 1.2 + gustSway * 4
  const holdY = hand[1] - 15 + wave(t, 2.2) * 0.6
  const balloonX = released ? holdX + flyP * 34 + Math.sin(flyP * 7) * 2.6 : holdX
  const balloonY = released ? holdY - flyP * 74 : holdY
  const tilt = released ? 10 + Math.sin(flyP * 7) * 10 : wave(t, 1.6) * 5 + gustSway * 8
  const knot: [number, number] = [balloonX - Math.sin((tilt * Math.PI) / 180) * 9, balloonY + Math.cos((tilt * Math.PI) / 180) * 9.8]
  const stringEnd: [number, number] = released ? [knot[0] - 2 - flyP * 3, knot[1] + 13] : [hand[0], hand[1]]
  const stringSag = released ? wave(t, 0.9) * 2.4 : 1

  // --- ハートと なみだ ---
  const heartShow = span(t, LOSE, LOSE + 0.4, backOut)
  const crack = span(t, CRACK, CRACK + 0.5)
  const split = span(t, SPLIT - 0.4, SPLIT + 0.9, easeInOut) * (0.55 + 0.45 * span(t, SPLIT + 0.9, SPLIT + 1.2))
  const beat = crack > 0 && split < 0.05 ? Math.max(0, wave(t, 0.5)) : 0
  const tearCycle = ((t - CRY - 0.2) % 1.5 + 1.5) % 1.5
  const tearShow = t >= CRY + 0.2 ? Math.min(1, tearCycle / 1.0) * (tearCycle < 1.0 ? 1 : 0) : 0
  const tearY = head[1] + headR * 0.55 + tearShow * (GROUND - 6 - head[1] - headR * 0.55)
  // ためいき
  const sigh = span(t, LOSE + 0.1, LOSE + 1.2, easeOut)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={span(t, RELEASE, LOSE + 1)} />
        <Wind t={t} x={6} y={36} dir={1} reach={50} show={during(t, GUST, RELEASE + 0.5, 0.2)} />
        <BalloonString from={knot} to={stringEnd} sag={stringSag} />
        <Balloon x={balloonX} y={balloonY} tilt={tilt} />
        <Person {...kid} />
        <Sigh x={head[0] - 4} y={head[1] + headR * 1.2} p={sigh} show={during(t, LOSE + 0.1, CRY + 0.6, 0.25)} dir={-1} />
        <TearDrop x={head[0] - headR * 0.45} y={tearY} show={tearShow} />
        <g opacity={heartShow}>
          <BrokenHeart x={chestX} y={chestY} crack={crack} split={split} beat={beat} />
        </g>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '赤い ふうせんを にぎって にこにこ', sound: 'pop' },
    { at: GUST, label: 'かぜが ふいて、ふうせんが とんでいく' },
    { at: LOSE, label: 'だいじな ふうせんを なくした', sound: 'pop' },
    { at: CRY, label: 'なみだ ぽろり。こころに ひび' },
    { at: SPLIT, label: 'こころが ふたつに さけそう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '悲 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
