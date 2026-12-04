/*
 * 軽(かるい): こどもが おもい 荷車を ひくと うごかない。石を おとすと かるくなって すいすい すすむ。
 *
 * ほね(画と絵の対応)
 *   1〜7画目 (車) … 小さな 荷車(はこ・車輪・じく)。字の 車は 車を 上から 見た形
 *   8〜12画目 (圣) … 荷車を ひいて かけて いく 子の からだ(だいたい 同じ 場所)
 *   ※ 絵の 荷車と 子は 字と ぴったり 重ならなくて よい。ほね が ひかって 字になる
 *
 * ながれ
 *   子が 石を のせた 荷車を ぐいっ と ひく → うごかない(ぐいっ ごとに 石が 1つ ぽろり と おちる)
 *   → 3つ おちたら ふいに かるく! 「あれ?」→ にっこり
 *   → すいすい 荷車が ついてくる(子は うれしそうに はしる) → ほね が ひかって 字「軽」が のこる
 */
import { during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, Notice, Person, personRig, shade, Sigh, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '軽'

/** くぎり の時間(秒)。ぐいっ と ひく 3回 */
const YANKS = [0.9, 1.9, 2.9] as const
const YANK_LEN = 0.55
/** かるく なった! と きづく */
const NOTICE = 3.7
/** すいすい あるきだす */
const GO = 4.2
const GO_END = 7.0
const INK = 7.4
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const KID_HEIGHT = 44
/** 子 と 荷車の まんなか の きょり(ロープ が ぴんと はる) */
const GAP = 37
/** 子の はじめの 場所 と、ぐいっ ごとに すすむ きょり */
const KID_X0 = 64.5
const CREEP = 1.2
/** 荷車の こうさん(はこ の 上の へり) */
const BOX_TOP = 72
const BOX_HALF = 13
const WHEEL_R = 5
const STONE_COLOR = '#9a9aa6'

/** i 回目の ぐいっ の とちゅう(0〜1) */
const yankAt = (t: number, i: number): number => span(t, YANKS[i], YANKS[i] + YANK_LEN)

/** 子の 場所 と ポーズ */
function kidAt(t: number) {
  const creep = CREEP * [0, 1, 2].reduce((sum, i) => sum + easeOut(yankAt(t, i)), 0)
  const w = walk(t, { from: KID_X0 + CREEP * 3, to: 90, start: GO, end: GO_END, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.38, armSwing: 26 })
  const going = t >= GO
  const x = going ? w.x : KID_X0 + creep
  // ぐいっ: 足もと を じく に まえ へ かたむく(ひく とき は 体 を たおして 力を かける)
  const yank = [0, 1, 2].reduce((m, i) => Math.max(m, Math.sin(yankAt(t, i) * Math.PI)), 0)
  const lean = going ? 4 : 12 * yank
  const hand: readonly [number, number] = [x + 11, 73]
  const basePose: PersonPose = going ? w.pose : { torso: 6 * yank, head: -4 }
  const pose: PersonPose = { ...basePose, leftArm: { to: hand } }
  const stuck = t < NOTICE
  const face: Expression = t < YANKS[0] ? 'worried' : stuck ? (yank > 0.1 ? 'strain' : 'worried') : t < GO ? 'surprised' : 'joy'
  return { ...(going ? w : {}), x, y: GROUND, build: 'child' as const, height: KID_HEIGHT, facing: 'right' as const, look: LOOKS.boy, lean, pose, face }
}

/** 車輪。まわった ぶん(角度) だけ スポーク が まわる */
function Wheel({ x, angle }: { readonly x: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x} ${GROUND - WHEEL_R})`}>
      <circle r={WHEEL_R} fill="#5b4636" />
      <circle r={WHEEL_R - 1.4} fill="#d9a35f" />
      <g transform={`rotate(${angle})`} stroke="#5b4636" strokeWidth="0.8" strokeLinecap="round">
        <path d="M-3.4 0 H3.4 M0 -3.4 V3.4" />
      </g>
      <circle r="1.1" fill="#5b4636" />
    </g>
  )
}

/** 石が 1つ、はこ の 上から ぽろり と ぐいっ の ひょうしに とびだして、手前の 地面へ おちる */
function stonePlace(t: number, i: number, cx: number): { readonly x: number; readonly y: number; readonly r: number; readonly inBox: boolean } {
  const p = span(t, YANKS[i] + 0.2, YANKS[i] + 0.2 + 0.7)
  // とびだす ときの 荷車の 場所で きめる(おちた あと 荷車が すすんでも 石は そこに のこる)
  const baseCx = KID_X0 + CREEP * (i + 0.5) - GAP
  const fromX = (p > 0 ? baseCx : cx) - 7 + i * 7
  const fromY = BOX_TOP - 3.6
  const landX = baseCx - 12 + i * 8
  const landY = GROUND + 3.6 + i * 0.4
  if (p <= 0) return { x: fromX, y: fromY, r: 3.6, inBox: true }
  // 放物線: よこ は 一定、たて は とびあがって おちる
  const arc = -Math.sin(p * Math.PI) * 9
  return { x: fromX + (landX - fromX) * easeOut(p), y: fromY + (landY - fromY) * p * p + arc, r: 3.6, inBox: p < 0.3 }
}

/** 石の かたち(ごつごつ した まるっこい いし) */
function Stone({ x, y, r, spin }: { readonly x: number; readonly y: number; readonly r: number; readonly spin: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${spin})`}>
      <path d={`M${-r} ${r * 0.5} Q${-r} ${-r * 0.9} ${-r * 0.1} ${-r} Q${r} ${-r * 0.8} ${r} ${r * 0.4} Q${r * 0.8} ${r} 0 ${r} Q${-r * 0.9} ${r} ${-r} ${r * 0.5} Z`} fill={STONE_COLOR} />
      <path d={`M${-r * 0.5} ${-r * 0.4} Q0 ${-r * 0.9} ${r * 0.5} ${-r * 0.3}`} fill="none" stroke={shade(STONE_COLOR, 0.35)} strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

/** 荷車。ぐいっ で ガタッ と ゆれ、かるく なったら すいすい はしる */
function Cart({ t, cx, hand }: { readonly t: number; readonly cx: number; readonly hand: readonly [number, number] }) {
  const angle = ((cx - 28) / WHEEL_R) * (180 / Math.PI)
  const bounce = t >= GO ? Math.abs(wave(t, 0.5)) * 0.5 : 0
  const handle: readonly [number, number] = [cx + BOX_HALF + 1.4, BOX_TOP + 8]
  const taut = t >= YANKS[0] ? 1 : span(t, 0.3, 0.8)
  const sag = (1 - taut) * 5
  const midX = (handle[0] + hand[0]) / 2
  const midY = (handle[1] + hand[1]) / 2 + sag
  return (
    <>
      <ellipse cx={cx} cy={GROUND + 1.6} rx="17" ry="2.2" fill="#000000" opacity="0.1" />
      <g transform={`translate(0 ${-bounce})`}>
        <Wheel x={cx - 8} angle={angle} />
        <Wheel x={cx + 8} angle={angle} />
        {/* はこ: 下の ほうが すこし せまい */}
        <path d={`M${cx - BOX_HALF} ${BOX_TOP} L${cx + BOX_HALF} ${BOX_TOP} L${cx + BOX_HALF - 2} ${BOX_TOP + 14} L${cx - BOX_HALF + 2} ${BOX_TOP + 14} Z`} fill="#d7774a" />
        <path d={`M${cx - BOX_HALF + 1} ${BOX_TOP + 5} H${cx + BOX_HALF - 1}`} stroke="#b85b33" strokeWidth="1.2" strokeLinecap="round" />
        <path d={`M${cx - BOX_HALF} ${BOX_TOP} L${cx + BOX_HALF} ${BOX_TOP}`} stroke="#a64a29" strokeWidth="1.6" strokeLinecap="round" />
        {/* ひっぱる ひも が ついている 取っ手 */}
        <circle cx={handle[0]} cy={handle[1]} r="1.1" fill="#6d4a2e" />
        {/* 石: はこ の 中の もの は はこ の まえの へり より 奥 */}
        {[0, 1, 2].map((i) => {
          const s = stonePlace(t, i, cx)
          return s.inBox ? <Stone key={i} x={s.x} y={s.y + bounce * -1} r={s.r} spin={i * 40} /> : null
        })}
      </g>
      {/* ひも: ぐいっ の ときは ぴん と はる */}
      <path d={`M${handle[0]} ${handle[1]} Q${midX} ${midY} ${hand[0]} ${hand[1]}`} fill="none" stroke="#6d4a2e" strokeWidth="1" strokeLinecap="round" />
      {/* 外に でた 石: 手前の 地面 に のこる */}
      {[0, 1, 2].map((i) => {
        const s = stonePlace(t, i, cx)
        return s.inBox ? null : <Stone key={i} x={s.x} y={s.y} r={s.r} spin={i * 40 + span(t, YANKS[i] + 0.2, YANKS[i] + 0.9) * 160} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const cx = kid.x - GAP
  const rig = personRig({ ...kid })
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const yank = Math.max(...[0, 1, 2].map((i) => Math.sin(yankAt(t, i) * Math.PI)))
  // 3回目 が おわって かるく なった しゅんかん
  const wow = during(t, NOTICE, GO + 0.2, 0.15)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Cart t={t} cx={cx} hand={hand} />
        <Person {...kid} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, YANKS[0], YANKS[2] + 0.9, 0.2) * (0.4 + 0.6 * yank)} />
        <Sigh x={head[0] - 5} y={head[1] + 2} p={span(t, YANKS[2] + 0.5, NOTICE, easeOut)} show={during(t, YANKS[2] + 0.5, NOTICE, 0.15)} />
        <Notice x={head[0] + 2} y={head[1] - 9} r={4} show={wow} dir={1} />
        <Hearts t={t} x={head[0] + 6} y={head[1] - 8} show={during(t, GO + 1.2, GO_END + 0.4, 0.3)} />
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
    { at: 0, label: '石を のせた 荷車を ひく', sound: 'pop' },
    { at: YANKS[0], label: 'ぐいっ。おもくて うごかない' },
    { at: YANKS[2], label: '石が おちて…', sound: 'pop' },
    { at: NOTICE, label: 'あれ? かるい!' },
    { at: GO, label: 'すいすい すすむ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '軽 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
