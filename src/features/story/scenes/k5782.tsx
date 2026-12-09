/*
 * 垂(たれる): やなぎの 細い えだが、地面まで たらりと たれる。
 *
 * ほね(画と絵の対応)
 *   7画目(丨)  … やなぎの みき(絵の まんなかの たて)
 *   8画目(一)  … 地面(えだ の 先が とどく ところ)
 *   1〜6画目   … 絵の えだ(たれた えだ)と 葉、子どもが つかむ 1本。字の画は <Ink> が書く
 *                  (やなぎの えだ は ほんとうは まっすぐ 下へ たれるので、ほね は 無理に 絵へ 重ねない)
 *
 * ながれ
 *   やなぎが そだつ → えだが のびて、重みで たらーんと 地面まで たれる
 *   → 暑くて あせを かいた 子が あるいてきて、木かげで ほっと する
 *   → たれた えだに 気づいて、つかんで ひっぱる → はなすと ゆらゆら ゆれて、子は大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「垂」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Sigh, Sweat, walk, type LimbAngles } from '../sceneFigures'

const CHAR = '垂'

/** くぎり の時間(秒) */
const DROOP = 0.9
const WALK = 1.2
const SHADE = 2.9
const NOTICE = 3.7
const REACH = 4.2
const GRAB = 4.9
const LET_GO = 6.0
const INK = 7.4
const DONE = 10.4
const DURATION = 11

const GROUND = 94
/** 子の 足もと の x(止まる ところ) */
const KID_X = 27
const KID_HEIGHT = 44
/** えだ の 先が とどく 地面 の y */
const TIP_Y = 93
/** やなぎ の えだ: [つけね x, つけね y, 地面での x, ふくらみ] */
const STRANDS = [
  [33, 31, 31, -1.5],
  [41, 32, 41, 1.2],
  [47, 33, 48, -1],
  [63, 33, 62, 1],
  [71, 32, 72, -1.2],
  [79, 30, 82, 1.5],
] as const
/** 子が つかむ えだ(41 の あたり)と、つかむ 高さ(えだ の 上から 何わり) */
const GRAB_STRAND = 1
const GRAB_AT = 0.62
/** ひっぱった とき の ずれ(左へ) */
const PULL = -5.5

type Pt = readonly [number, number]

/** ひっぱり と ゆれ の 合計(えだ の どこ でも、つかんだ 高さ を ちゅうしんに ゆれる) */
function pullAt(t: number): number {
  if (t < GRAB) return 0
  if (t < LET_GO) return PULL * span(t, GRAB, GRAB + 0.6, easeInOut)
  const since = t - LET_GO
  return PULL * Math.exp(-since * 1.6) * Math.cos(since * 8)
}

/** えだ の 1点(s は つけね 0 〜 先 1)。drop は たれた 度合い、grabbed は つかまれた えだ か */
function strandPoint(t: number, i: number, s: number, drop: number): Pt {
  const [x0, y0, x1, bulge] = STRANDS[i]
  const y = y0 + (TIP_Y - y0) * s * drop
  const sway = wave(t, 3.1, i * 0.7) * 1.5 * s * s * drop
  const pull = i === GRAB_STRAND ? pullAt(t) * Math.exp(-(((s - GRAB_AT) / 0.38) ** 2)) : 0
  const x = x0 + (x1 - x0) * s + bulge * Math.sin(Math.PI * s) + sway + pull
  return [x, y]
}

/** 子の 手が にぎる 場所(つかんでいる 間 は えだ と いっしょ に うごく) */
function gripPoint(t: number): Pt {
  const drop = dropOf(GRAB_STRAND, t)
  return strandPoint(Math.min(t, LET_GO), GRAB_STRAND, GRAB_AT, drop)
}

/** えだ が たれる 度合い(1本ずつ すこし ずらして、重みで ずるっと のびる) */
function dropOf(i: number, t: number): number {
  return 0.08 + 0.92 * span(t, DROOP + i * 0.12, DROOP + 1.5 + i * 0.12, easeInOut)
}

function Strand({ t, i }: { readonly t: number; readonly i: number }) {
  const drop = dropOf(i, t)
  const steps = 14
  const pts = Array.from({ length: steps + 1 }, (_, k) => strandPoint(t, i, k / steps, drop))
  const d = pts.map(([x, y], k) => `${k === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
  return (
    <>
      <path d={d} fill="none" stroke={PALETTE.leafDark} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
      {/* 細い 葉が えだ の 左右に ならぶ */}
      {pts.map(([x, y], k) => {
        if (k < 3 || k % 2 === 0) return null
        const side = k % 4 === 1 ? -1 : 1
        const [px, py] = pts[k - 1]
        const tilt = (Math.atan2(y - py, x - px) * 180) / Math.PI
        return <ellipse key={k} cx={x + side * 1.3} cy={y} rx="0.7" ry="1.9" fill={k % 3 === 0 ? PALETTE.leafLight : PALETTE.leaf} transform={`rotate(${tilt - 90 - side * 28} ${x + side * 1.3} ${y})`} />
      })}
    </>
  )
}

function Willow({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const crown = span(t, 0.35, 0.95)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      {/* 木かげ: えだ が たれて くる ころ、地面に 広がる */}
      <ellipse cx="55" cy="96.4" rx={34 * span(t, DROOP, DROOP + 1.5)} ry="3.2" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[55, 96]}>
        <path d="M46.5 97 Q52.5 92 51.8 84 L58.2 84 Q57.6 92 63.5 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={7} />
        <path d="M53 50 q1.4 5 0 10 M57 66 q-1.2 5 0.2 9" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      {/* えだ は しげみ が できてから あらわれる(うかんで 見えないように) */}
      <Layer opacity={span(t, 0.7, 0.95)}>
        {STRANDS.map((_, i) => (
          <Strand key={i} t={t} i={i} />
        ))}
      </Layer>
      <Canopy x={55} y={22} r={29} grow={crown} sway={sway * 0.4} />
    </>
  )
}

/** ひとり の あいだ、葉が 1まい ひらひら おちる */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 2.4, 5.6)
  if (p <= 0 || p >= 1) return null
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${60 + p * 22 + Math.sin(p * 9) * 4} ${28 + p * 62}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

/** 主役の 子。あつくて あるく → 木かげで ほっと → えだ を ひっぱる → よろこぶ */
function Kid({ t }: SceneProps) {
  if (t < WALK) return null
  const w = walk(t, { from: -14, to: KID_X, start: WALK, end: SHADE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const hang: LimbAngles = { swing: 4, bend: 8 }
  const grip = gripPoint(t)
  const reach = span(t, REACH, REACH + 0.5, easeOut)
  const cheer: LimbAngles = { swing: 150, bend: 25 + wave(t, 0.45) * 12 }
  const armBase = t < REACH ? (w.pose.leftArm ?? hang) : hang
  const holding = mixLimb(armBase, { to: grip }, reach)
  const arm = mixLimb(holding, cheer, span(t, LET_GO + 0.1, LET_GO + 0.5, easeOut))
  const face = t < SHADE ? 'sad' : t < NOTICE ? 'smile' : t < NOTICE + 0.5 ? 'surprised' : t < GRAB + 0.6 ? 'normal' : t < LET_GO ? 'strain' : 'joy'
  const hop = Math.abs(wave(t - LET_GO, 0.55)) * 2.2 * during(t, LET_GO + 0.3, INK - 0.3, 0.15)
  const placed = { ...w, y: GROUND, lift: hop, pose: { ...w.pose, leftArm: arm, torso: t >= REACH && t < LET_GO ? 5 : w.pose.torso, head: t < SHADE ? 6 : 0 } }
  const head = personRig(placed).world.head
  return (
    <>
      <Person {...placed} face={face} look={LOOKS.girl} />
      <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, WALK + 0.2, SHADE, 0.2)} />
      <Sigh x={head[0] - 6} y={head[1] + 4} p={span(t, SHADE + 0.1, NOTICE, easeOut)} show={during(t, SHADE + 0.1, NOTICE, 0.2)} />
      <Notice x={head[0] + 3} y={head[1] - 10} r={4} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Willow t={t} />
        <FallingLeaf t={t} />
        <Kid t={t} />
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
    { at: 0, label: 'やなぎが そだつ', sound: 'pop' },
    { at: DROOP, label: 'えだが のびて、たらーんと たれる' },
    { at: WALK, label: 'あつい日、子が あるいてくる' },
    { at: SHADE, label: '木かげで ほっと' },
    { at: GRAB, label: 'たれた えだを ひっぱる', sound: 'pop' },
    { at: LET_GO, label: 'はなすと ゆらゆら。大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '垂 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
