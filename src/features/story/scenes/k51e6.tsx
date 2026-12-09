/*
 * 処(しょりする): つくえに むかって、たまった しごとを てきぱき かたづける。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(夂 あし) … あるいてきた 人の 足あと(あしの 部分)。つくえへ むかって あるく あし
 *   4・5画目(几 つくえ)  … つくえ。たまった 紙の やま と かたづけた 紙の やま が のる つくえ
 *   (絵は 現実の かたち を 守って、字の 画とは だいたい 同じ 場所・同じ むきに おく)
 *
 * ながれ
 *   へや に つくえ。紙の やま が どさっと たまっている
 *   → つかれた 顔の 人が あるいてきて、やまを 見て こまる(あせ)
 *   → いすに すわって、1まい ずつ 紙を とって、かたづけの 山へ おいていく(顔が ぐっと 力 から にっこり へ)
 *   → のこらず かたづいた! 「ふぅ」と のびを して 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「処」が のこる
 *
 * 人は Person。あるきは walk、すわるのは posture('sitChair')、いす は Chair。
 * 紙・つくえの 上の もの は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Chair, Desk, deskHeight, LOOKS, mixLimb, mixPose, Person, posture, Room, Sigh, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '処'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const SIT_FROM = 2.4
const WORK = 3.0
/** 紙 1まい を かたづける 時間 */
const CYCLE = 0.5
const SHEETS = 7
const WORK_END = WORK + CYCLE * SHEETS
const STRETCH = WORK_END + 0.15
const INK = 7.9
const DONE = 10.4
const DURATION = 11

const GROUND = 94
const BUILD = 'adult'
const HEIGHT = 54
/** いすに すわる 人(こし)の x */
const SEAT_X = 30
const DESK_X = 66
const DESK_W = 36
const DESK_TOP = GROUND - deskHeight(BUILD, HEIGHT)
/** 紙の やま(つくえの 右) と、かたづけた 紙を おく ところ(人に 近い がわ) */
const PILE_X = 75
const TRAY_X = 58
const SHEET_H = 1.3
const SHEET_W = 11

const PAPER = '#fffdf6'
const PAPER_EDGE = '#d7d0be'
const TRAY = '#7fb2d9'

const SIT = posture('sitChair', 'right')

const pileTop = (n: number): number => DESK_TOP - n * SHEET_H
const trayTop = (n: number): number => DESK_TOP - 1.5 - n * SHEET_H

/** 作業の 進み(紙 何まい目 の どの あたりか) */
function workState(t: number) {
  const k = Math.max(0, (t - WORK) / CYCLE)
  const c = Math.min(Math.floor(k), SHEETS)
  const p = k >= SHEETS ? 1 : k - Math.floor(k)
  const grabbed = k < 0.45 ? 0 : Math.min(SHEETS, Math.floor(k - 0.45) + 1)
  const placed = Math.min(SHEETS, Math.floor(k))
  return { c, p, grabbed, placed, working: k > 0 && k < SHEETS }
}

/** 作業 中の 手の 場所(紙を とる → はこぶ → おく の くりかえし) */
function handTarget(t: number): readonly [number, number] {
  const { c, p } = workState(t)
  const cc = Math.min(c, SHEETS - 1)
  const home: readonly [number, number] = [TRAY_X + 1, trayTop(cc) - 1]
  const pick: readonly [number, number] = [PILE_X - 1, pileTop(SHEETS - cc) - 1]
  const put: readonly [number, number] = [TRAY_X + 1, trayTop(cc + 1) - 1]
  if (p < 0.4) {
    const k = easeInOut(p / 0.4)
    return [home[0] + (pick[0] - home[0]) * k, home[1] + (pick[1] - home[1]) * k - Math.sin(k * Math.PI) * 3]
  }
  if (p < 0.5) return pick
  const k = easeInOut((p - 0.5) / 0.5)
  return [pick[0] + (put[0] - pick[0]) * k, pick[1] + (put[1] - pick[1]) * k - Math.sin(k * Math.PI) * 5]
}

/** あるいて → すわり → しごと → のびを する、までの 人の かっこう */
function personAt(t: number) {
  const w = walk(t, { from: -16, to: SEAT_X, start: WALK_FROM, end: SIT_FROM, build: BUILD, height: HEIGHT, armSwing: 12 })
  const sit = span(t, SIT_FROM, SIT_FROM + 0.5, easeInOut)
  const toWork = span(t, WORK - 0.35, WORK + 0.1, easeInOut)
  const stretch = span(t, STRETCH, STRETCH + 0.55, easeInOut)
  const work = workState(t)
  const hand = handTarget(t)
  // すわって、てまえの うで で しごと。のこりの うで は ひざの 上
  const writing: PersonPose = { ...SIT, leftArm: mixLimb(SIT.leftArm ?? { swing: 34, bend: 40 }, { to: hand }, toWork), torso: 8 * toWork, head: 12 * toWork }
  const up: PersonPose = { ...SIT, leftArm: { swing: 120, bend: 40 }, rightArm: { swing: 164, bend: 16 }, torso: -8, head: -10 }
  const seated = mixPose(writing, up, stretch)
  const pose = t < SIT_FROM ? { ...w.pose, torso: 6, head: 8 } : mixPose(w.pose, seated, sit)
  const face: Expression =
    t < SIT_FROM ? 'worried' : t < STRETCH - 0.3 ? (work.grabbed < 4 ? 'strain' : 'smile') : 'joy'
  return { ...w, y: GROUND, pose, face }
}

/** 紙 1まい(すこし ななめ) */
function Sheet({ x, y, tilt = 0, w = SHEET_W }: { readonly x: number; readonly y: number; readonly tilt?: number; readonly w?: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(1)})`}>
      <rect x={-w / 2} y={-SHEET_H} width={w} height={SHEET_H} rx="0.35" fill={PAPER} stroke={PAPER_EDGE} strokeWidth="0.25" />
    </g>
  )
}

/** たまった 紙の やま: まっすぐ では なく、ばらばら に ずれて ななめ */
function Pile({ t }: SceneProps) {
  const { grabbed } = workState(t)
  const rise = span(t, 0.25, 1.0, backOut)
  const left = Math.max(0, SHEETS - grabbed)
  const OFFSET = [0.5, -1.1, 1.4, -0.6, 1.0, -1.3, 0.7]
  const TILT = [1, -3, 4, -2, 3, -4, 2]
  return (
    <Layer scaleY={Math.max(0.01, rise)} origin={[PILE_X, DESK_TOP]}>
      {OFFSET.slice(0, left).map((dx, i) => (
        <Sheet key={i} x={PILE_X + dx} y={pileTop(i)} tilt={TILT[i]} />
      ))}
    </Layer>
  )
}

/** かたづけた 紙を おく はこ と、そろった 紙 */
function Tray({ t }: SceneProps) {
  const { placed } = workState(t)
  const show = span(t, 0.4, 0.9, backOut)
  return (
    <Layer scale={Math.max(0.01, show)} origin={[TRAY_X, DESK_TOP]}>
      <rect x={TRAY_X - 6} y={DESK_TOP - 1.6} width="12" height="1.6" rx="0.6" fill={TRAY} />
      {Array.from({ length: placed }, (_, i) => (
        <Sheet key={i} x={TRAY_X} y={trayTop(i)} w={SHEET_W - 1} />
      ))}
    </Layer>
  )
}

/** てに もった 紙(はこんでいる とちゅう) */
function Carried({ t }: SceneProps) {
  const { grabbed, placed } = workState(t)
  if (grabbed <= placed) return null
  const hand = handTarget(t)
  return <Sheet x={hand[0] - 0.5} y={hand[1] + 1.8} tilt={-6} w={SHEET_W - 1} />
}

/** つくえの 上の えんぴつ立て(にぎやかし) */
function PencilCup() {
  return (
    <g>
      <path d={`M${DESK_X + 10} ${DESK_TOP - 7} l1.2 -4.6 M${DESK_X + 12.5} ${DESK_TOP - 7} l0.4 -5.2`} stroke="#e5463b" strokeWidth="0.9" strokeLinecap="round" />
      <rect x={DESK_X + 9.2} y={DESK_TOP - 7} width="5" height="7" rx="1" fill="#f2b632" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const person = personAt(t)
  const seatedPlacement = { x: SEAT_X, y: GROUND, facing: 'right', build: BUILD, height: HEIGHT, pose: SIT } as const
  const headX = person.x + 3
  const roomShow = span(t, 0, 0.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={roomShow}>
          <Room floor={78} />
        </Layer>
        <Chair {...seatedPlacement} />
        <Desk x={DESK_X} y={GROUND} width={DESK_W} height={GROUND - DESK_TOP} />
        <PencilCup />
        <Pile t={t} />
        <Tray t={t} />
        <Person {...person} look={LOOKS.man} gazeY={t > SIT_FROM && t < STRETCH ? 1 : 0} />
        <Carried t={t} />
        <Sweat t={t} x={headX} y={GROUND - HEIGHT + 4} show={during(t, 1.3, 3.2, 0.25)} />
        <Sigh x={headX + 8} y={GROUND - HEIGHT + 8} p={span(t, STRETCH + 0.2, STRETCH + 1.0, easeOut)} show={during(t, STRETCH + 0.2, STRETCH + 1.2, 0.2)} dir={1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06} origin={[54.5, 54.5]}>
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
    { at: 0, label: 'つくえに 紙の やまが たまっている', sound: 'pop' },
    { at: WALK_FROM, label: 'つかれた 人が あるいてくる' },
    { at: SIT_FROM, label: 'いすに すわって、しごとに とりかかる', sound: 'pop' },
    { at: WORK, label: '1まい ずつ てきぱき かたづける' },
    { at: STRETCH, label: 'ぜんぶ かたづいた! ふぅ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '処 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
