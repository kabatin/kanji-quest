/*
 * 札(ふだ): うすい 木の 板に 名前を 書いて、つるす ふだ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 木の よこに のびた えだ
 *   2画目(丨)  … 木の みき
 *   3・4画目   … 左右に たれた えだ(木の ぶぶん)
 *   5画目(乙)  … ふだを つるす 木の はしら(まっすぐ たって、すそが まがって のびている)
 *                 子が 名前を 書いた うすい 板を、この はしらに かける
 *
 * ながれ
 *   木と はしらが そだつ → 子が 木の 板を かかえて あるいてくる(どこに かけよう?)
 *   → ふでで 板に 名前を 書く → できた! と 板を かかげる
 *   → はしらに ひもで かける → よろこぶ → ほね が ひかって、絵が うすくなり、字「札」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, LOOKS, mixLimb, PALETTE, Person, personRig, Hearts, walk, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '札'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
/** 名前を 書く */
const WRITE = 2.9
const WRITE_END = 5.0
/** かかげて、かける */
const HOLD_UP = 5.2
const HANG = 6.0
const HUNG = 6.9
const INK = 7.6
const DONE = 10.4
const DURATION = 11

const GROUND = 96
/** 子の こし の x(はしらの すぐ みぎ) */
const KID_X = 73
const KID_H = 44
/** 板の 大きさ(うすくて 小さな 札) */
const BOARD_W = 7
const BOARD_H = 20
/** 子が かかえる 板の まんなか と、はしらに かけた ときの まんなか */
const CARRY: readonly [number, number] = [66.5, 67]
const RAISED: readonly [number, number] = [66.5, 60]
const HUNG_AT: readonly [number, number] = [64.4, 46]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="35.4" cy="97.4" rx={16 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[35.4, 96]}>
        <path d="M28 97 Q33 91 32.4 83 L38.6 83 Q38 91 43 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7.5} />
        <path d="M34 58 q1.4 5 0 10 M37 72 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[35.4, 40]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5.4 : 4.8} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[35.4, 40]} rotate={sway * 0.6}>
        <circle cx="15" cy="73" r="4.6" fill={PALETTE.leafDark} />
        <circle cx="16.6" cy="70.6" r="3.3" fill={PALETTE.leaf} />
        <circle cx="50" cy="61" r="4" fill={PALETTE.leafDark} />
        <circle cx="48.8" cy="59" r="2.9" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={35.4} y={14} r={26} grow={span(t, 0.5, 1)} sway={sway} fruit />
    </>
  )
}

/** ふだを かける はしら。木の はしら が 地面から のびて、すそが まがる */
function Post({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.9, backOut)
  return (
    <Layer scaleY={grow} origin={[64, 96]}>
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.6} />
      {/* はしらの てっぺん の ふた と、ひも を かける くぎ */}
      <rect x="60.4" y="17.6" width="7.6" height="3" rx="1.2" fill={PALETTE.barkDark} />
      <circle cx="64.4" cy="30" r="1.1" fill="#6e6a64" />
    </Layer>
  )
}

/** 板の 場所: かかえる → 名前を 書く → かかげる → はしらに かける */
function boardAt(t: number, kidX: number): readonly [number, number] {
  const lift = span(t, HOLD_UP, HOLD_UP + 0.5, easeInOut)
  const hang = span(t, HANG, HUNG, easeInOut)
  const x = mix(t, HOLD_UP, HOLD_UP + 0.5, kidX - 6.5, RAISED[0])
  const y = mix(t, HOLD_UP, HOLD_UP + 0.5, CARRY[1], RAISED[1])
  const bob = t < ARRIVE ? Math.abs(wave(t, 0.5)) * 0.5 : 0
  const hx = lift >= 1 ? x + (HUNG_AT[0] - x) * hang : x
  const hy = lift >= 1 ? y + (HUNG_AT[1] - y) * hang : y
  return [hx - (t < WALK ? 0 : 0), hy - bob]
}

/** うすい 木の 板。かかったら ひもで つるす。名前の 書きあとは 3ぎょう */
function Board({ t, at }: { readonly t: number; readonly at: readonly [number, number] }) {
  const [x, y] = at
  const hung = span(t, HANG + 0.5, HUNG)
  const swing = hung > 0 ? Math.sin(Math.max(0, t - HUNG) * 5) * 3 * Math.max(0, 1 - (t - HUNG) * 0.8) : 0
  const lines = [0, 1, 2].map((i) => span(t, WRITE + 0.15 + i * 0.6, WRITE + 0.65 + i * 0.6))
  return (
    <Layer rotate={swing} origin={[x, y - BOARD_H / 2]}>
      {hung > 0 && <path d={`M${x} ${y - BOARD_H / 2} L${HUNG_AT[0]} 30`} stroke="#8a6a44" strokeWidth="0.7" fill="none" />}
      <rect x={x - BOARD_W / 2} y={y - BOARD_H / 2} width={BOARD_W} height={BOARD_H} rx="1.2" fill="#e8c88c" />
      <rect x={x - BOARD_W / 2} y={y + BOARD_H / 2 - 2.2} width={BOARD_W} height="2.2" rx="1" fill="#c9a266" />
      <circle cx={x} cy={y - BOARD_H / 2 + 2.2} r="0.9" fill="#8a6a44" />
      {lines.map((p, i) => {
        const ly = y - 5 + i * 5
        const w = 4.4 * p
        return p > 0 ? <path key={i} d={`M${x - 2.2} ${ly} q${w * 0.3} -1.4 ${w * 0.5} 0 t${w * 0.5} 0`} stroke="#3a2a22" strokeWidth="0.9" strokeLinecap="round" fill="none" /> : null
      })}
    </Layer>
  )
}

function Kid({ t, board }: { readonly t: number; readonly board: readonly [number, number] }) {
  const w = walk(t, { from: 122, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_H, armSwing: 6 })
  const writing = during(t, WRITE, WRITE_END, 0.15)
  const stage = t < ARRIVE ? 0 : t < WRITE_END ? 1 : t < HANG ? 2 : t < HUNG ? 3 : 4
  const face: Expression = stage === 0 ? 'worried' : stage === 1 ? 'normal' : stage === 2 ? 'joy' : stage === 3 ? 'strain' : 'joy'
  const [bx, by] = board
  const gripNear: LimbAngles | { readonly to: readonly [number, number] } = { to: [bx + BOARD_W / 2 + 0.5, by + 3] }
  const brushHand = mixLimb(gripNear as never, { to: [bx + BOARD_W / 2 + 3, by + 1] } as never, writing)
  const lineIdx = Math.min(2, Math.max(0, Math.floor((t - WRITE - 0.15) / 0.6)))
  const lp = span(t, WRITE + 0.15 + lineIdx * 0.6, WRITE + 0.65 + lineIdx * 0.6)
  const tip: readonly [number, number] = [bx - 2.2 + lp * 4.4, by - 5 + lineIdx * 5]
  const hop = stage === 4 ? Math.abs(wave(t - HUNG, 0.55)) * 2.2 * during(t, HUNG, INK, 0.2) : 0
  const reachRight = { to: [bx + BOARD_W / 2 + 0.5, by + 4] as [number, number] }
  const useBrush = t >= WRITE && t < WRITE_END + 0.3
  const rightArm = stage === 4 ? { swing: 20 + wave(t, 0.5) * 6, bend: 20 } : stage >= 2 ? reachRight : useBrush ? (brushHand as never) : reachRight
  const leftArm = stage === 4 ? { swing: 25, bend: 18 } : { to: [bx + BOARD_W / 2 + 0.5, by - 4] as [number, number] }
  return (
    <Person
      {...w}
      y={GROUND}
      lift={hop}
      look={LOOKS.girl}
      face={face}
      gaze={stage === 0 ? -0.5 : 0}
      pose={{ ...w.pose, rightArm: rightArm as never, leftArm: leftArm as never, head: stage === 1 ? 10 : 0 }}
      tools={useBrush ? { right: { kind: 'brush', tip } } : undefined}
    />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const board = boardAt(t, walk(t, { from: 122, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_H }).x)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const head = personRig({ ...walk(t, { from: 122, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_H }), y: GROUND }).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Post t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Board t={t} at={board} />
          <Kid t={t} board={board} />
          <Hearts t={t} x={head[0] + 3} y={head[1] - 10} show={during(t, HUNG, INK - 0.1, 0.25)} />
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
    { at: 0, label: '木と はしらが そだつ', sound: 'pop' },
    { at: WALK, label: '子が 木の 板を かかえて くる' },
    { at: WRITE, label: 'ふでで 板に 名前を 書く', sound: 'pop' },
    { at: HOLD_UP, label: 'できた! と かかげる' },
    { at: HANG, label: 'はしらに ふだを かける', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '札 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
