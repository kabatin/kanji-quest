/*
 * 解(とく): 牛の つのに からまった ひもを、子どもが はさみで ちょきん と きって とく。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(角) … 左がわ。牛の あたまと つの、からまった ひもの あたり
 *   8〜13画目    … 右がわ。はさみを もって ひもを きる 子どもと、きれて ひらく ひも
 *   (絵の どこが どの画かは だいたい。人や 牛の 形は 字に 合わせず、正しい形を 守る)
 *
 * ながれ
 *   牛が あるいてきて、くいの そばの 草を たべに あたまを さげる
 *   → くいに むすばれた ひもが つのに ひっかかって、からまる
 *   → 牛は うしろへ さがるけれど、ひもが ぴんと はって うごけない(こまった)
 *   → 子どもが とおりかかり、「はっ」と 気づいて はさみを とりだす
 *   → ちょきん ちょきん と ひもを きる。つのに からまった ほうは おちて、牛は じゆうに
 *   → 牛と子どもが よろこぶ → ほね が ひかって、絵が うすくなり、字「解」が のこる
 *
 * 人は Person。あるきは walk。牛・くい・ひも・はさみは 部品が ないので ここで 描く(ほしい部品: 牛)。
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '解'

/** くぎり の時間(秒) */
const ENTER_FROM = 0.2
const ENTER_TO = 1.5
const GRAZE_FROM = 1.5
const GRAZE_TO = 2.1
const CATCH = 2.1
const LIFT_FROM = 2.4
const LIFT_TO = 3.0
const TUG_FROM = 3.0
const TUG_TO = 3.6
const STRUGGLE_FROM = 3.5
const STRUGGLE_TO = 4.7
const KID_FROM = 2.8
const KID_TO = 4.4
const REACH_FROM = 4.45
const REACH_TO = 5.0
/** はさみで ちょきん ちょきん(1回 0.34秒)。さいごの 1回で きれる */
const SNIP_FROM = 5.0
const SNIP_PERIOD = 0.34
const CUT = SNIP_FROM + SNIP_PERIOD * 2.5
const CHEER_FROM = CUT + 0.45
const INK = 7.2
const DONE = 10.5
const DURATION = 11.2

const GROUND = 96
const KID_X = 76
const KID_HEIGHT = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const rad = (deg: number): number => (deg * Math.PI) / 180
const xy = (p: Pt): string => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`

/* ───── 牛の 色 ───── */
const OX_BODY = '#b57a47'
const OX_DARK = '#8e5b32'
const OX_PATCH = '#f1e2c8'
const OX_HORN = '#f3e8c6'
const OX_SNOUT = '#f0b8a0'
const ROPE = '#d2ad6c'
const ROPE_TWIST = '#8a6a3a'

/* ───── くい と ひも ───── */
/** くい の 上(ひもを むすぶ ところ) */
const POST: Pt = [63, 79]
/** ひも の ながさ(これより 近いと たるむ) */
const ROPE_LENGTH = 33
/** さいしょ、ひもが たれて ころがっている さき */
const ROPE_REST_END: Pt = [52, 94]

/* ───── 牛 の すがた ───── */
interface OxState {
  readonly bx: number
  /** あたまの さげかた(度)。+ で さがる */
  readonly dip: number
  /** あたまの ふりかた(度) */
  readonly shake: number
  readonly mood: 'calm' | 'worried' | 'joy'
  readonly gait: number
  readonly tail: number
}

function oxBx(t: number): number {
  return lerp(4, 30, span(t, ENTER_FROM, ENTER_TO, easeInOut)) - 6 * span(t, TUG_FROM, TUG_TO, easeOut) + 6 * span(t, CUT + 0.5, CUT + 1.2, easeInOut)
}

function oxAt(t: number): OxState {
  const bx = oxBx(t)
  const speed = Math.abs(oxBx(t + 0.03) - oxBx(t - 0.03))
  const gait = Math.sin(bx * 0.5) * Math.min(1, speed / 0.3) * 13
  const graze = 85 * span(t, GRAZE_FROM, GRAZE_TO, easeInOut) * (1 - span(t, LIFT_FROM, LIFT_TO, easeInOut))
  const droop = 10 * span(t, 3.9, 4.8) * (1 - span(t, CUT, CUT + 0.4))
  const up = -9 * span(t, CUT, CUT + 0.5, easeOut)
  const struggle = during(t, STRUGGLE_FROM, STRUGGLE_TO, 0.2) * 7 * wave(t, 0.55)
  const nod = span(t, CUT + 0.5, INK) * 3 * wave(t, 0.7)
  const mood = t < TUG_FROM ? 'calm' : t < CUT + 0.15 ? 'worried' : 'joy'
  const tail = (t < CUT ? 6 : 16) * wave(t, t < CUT ? 1.4 : 0.5)
  return { bx, dip: graze + droop + up, shake: struggle + nod, mood, gait, tail }
}

/** くび の つけね(あたまが ここを じくに まわる)。さげると、まえあしも ぐっと さがる */
function neck(s: OxState): Pt {
  return [s.bx + 14, 62 + 5 * Math.max(0, Math.min(1, s.dip / 85))]
}

/** あたま の 中の 点(右むき の 形で 書いた 場所)を 画面の 場所へ */
function headPoint(s: OxState, dx: number, dy: number): Pt {
  const [nx, ny] = neck(s)
  const a = rad(s.dip + s.shake)
  return [nx + dx * Math.cos(a) - dy * Math.sin(a), ny + dx * Math.sin(a) + dy * Math.cos(a)]
}

/** つの の まんなかへん(ひもが からまる ところ) */
const HORN_WRAP: Pt = [12, -7.4]

function headTransform(s: OxState): string {
  const [nx, ny] = neck(s)
  return `rotate(${(s.dip + s.shake).toFixed(2)} ${nx.toFixed(2)} ${ny.toFixed(2)})`
}

function OxLeg({ x, swing, dark }: { readonly x: number; readonly swing: number; readonly dark?: boolean }) {
  return (
    <g transform={`rotate(${swing.toFixed(2)} ${x} 72)`}>
      <rect x={x - 2.4} y="72" width="4.8" height="22.5" rx="2.2" fill={dark ? OX_DARK : OX_BODY} />
      <rect x={x - 2.6} y="92.6" width="5.2" height="3.4" rx="1.4" fill="#4a3426" />
    </g>
  )
}

function OxFace({ s, nx, ny }: { readonly s: OxState; readonly nx: number; readonly ny: number }) {
  const at = (dx: number, dy: number): string => `${(nx + dx).toFixed(2)} ${(ny + dy).toFixed(2)}`
  return (
    <>
      {/* め */}
      {s.mood === 'joy' ? (
        <path d={`M${at(12.8, 4.6)} q1.6 -2.2 3.2 0`} fill="none" stroke={PALETTE.eye} strokeWidth="0.9" strokeLinecap="round" />
      ) : (
        <circle cx={nx + 14.3} cy={ny + 4} r="1" fill={PALETTE.eye} />
      )}
      {s.mood === 'worried' && <path d={`M${at(12.6, 1.4)} l3.4 1.2`} stroke={OX_DARK} strokeWidth="0.9" strokeLinecap="round" />}
      {/* はな と くち */}
      <ellipse cx={nx + 19.6} cy={ny + 9.2} rx="4.6" ry="3.7" fill={OX_SNOUT} />
      <circle cx={nx + 21.4} cy={ny + 8.4} r="0.65" fill={OX_DARK} />
      <path d={s.mood === 'joy' ? `M${at(17, 10.6)} q2.3 2.2 4.6 0` : s.mood === 'worried' ? `M${at(17.2, 11.6)} q2.2 -1.4 4.4 0` : `M${at(17.4, 10.9)} q2 1 4 0`} fill="none" stroke={OX_DARK} strokeWidth="0.7" strokeLinecap="round" />
    </>
  )
}

/** ひもが つのに くるくる まきついた ところ(あたまと いっしょに うごく) */
function Coils({ s, amount }: { readonly s: OxState; readonly amount: number }) {
  if (amount <= 0) return null
  return (
    <g transform={headTransform(s)}>
      {[
        [10.8, -2.8, 3.4],
        [11.2, -5, 3],
        [12, -7.2, 2.5],
      ].map(([cx, cy, half], i) => (
        <g key={i} opacity={Math.min(1, Math.max(0, amount * 3 - i))}>
          <path d={`M${neck(s)[0] + cx - half} ${neck(s)[1] + cy + 0.5} L${neck(s)[0] + cx + half} ${neck(s)[1] + cy - 0.5}`} stroke={ROPE} strokeWidth="1.5" strokeLinecap="round" />
          <path d={`M${neck(s)[0] + cx - half} ${neck(s)[1] + cy + 0.5} L${neck(s)[0] + cx + half} ${neck(s)[1] + cy - 0.5}`} stroke={ROPE_TWIST} strokeWidth="1.5" strokeLinecap="round" strokeDasharray="0.7 1" opacity="0.6" />
        </g>
      ))}
    </g>
  )
}

function Ox({ s, wrap }: { readonly s: OxState; readonly wrap: number }) {
  const { bx } = s
  const [nx, ny] = neck(s)
  return (
    <>
      <ellipse cx={bx} cy="97.4" rx="23" ry="2.6" fill="#000000" opacity="0.1" />
      <OxLeg x={bx + 4.5} swing={-s.gait} dark />
      <OxLeg x={bx - 16} swing={s.gait} dark />
      {/* しっぽ */}
      <g transform={`rotate(${s.tail.toFixed(2)} ${bx - 16} 58)`}>
        <path d={`M${bx - 16} 58 q-6 2 -6.4 12`} fill="none" stroke={OX_DARK} strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx={bx - 22.4} cy="72" rx="2" ry="3.4" fill={OX_DARK} />
      </g>
      <ellipse cx={bx} cy="66" rx="17.5" ry="11.5" fill={OX_BODY} />
      <path d={`M${bx - 16} 68 Q${bx} 80 ${bx + 16.5} 68 Q${bx} 76 ${bx - 16} 68 Z`} fill={OX_DARK} opacity="0.35" />
      <ellipse cx={bx - 4} cy="62" rx="5.2" ry="3.8" fill={OX_PATCH} />
      <ellipse cx={bx + 6} cy="70" rx="3.2" ry="2.4" fill={OX_PATCH} />
      <OxLeg x={bx + 12.5} swing={s.gait} />
      <OxLeg x={bx - 9} swing={-s.gait} />
      {/* くび */}
      <ellipse cx={nx - 1} cy={ny + 2} rx="8" ry="9.5" fill={OX_BODY} />
      {/* あたま(つけねを じくに まわる) */}
      <g transform={headTransform(s)}>
        <ellipse cx={nx + 6.6} cy={ny - 0.8} rx="3.2" ry="1.7" fill={OX_DARK} transform={`rotate(-28 ${nx + 6.6} ${ny - 0.8})`} />
        <path d={`M${nx + 8.4} ${ny + 0.8} Q${nx + 7.4} ${ny - 7} ${nx + 14.6} ${ny - 11.5} Q${nx + 12.6} ${ny - 5} ${nx + 13.4} ${ny + 0.8} Z`} fill={OX_HORN} />
        <ellipse cx={nx + 12} cy={ny + 6} rx="8.6" ry="6.9" fill={OX_BODY} />
        <OxFace s={s} nx={nx} ny={ny} />
      </g>
      <Coils s={s} amount={wrap} />
    </>
  )
}

/* ───── ひも ───── */
type Bezier = readonly [Pt, Pt, Pt]

/** くい から 牛の つの まで、ながさ に 合わせて たるむ ひも */
function ropeBezier(t: number): Bezier {
  const s = oxAt(t)
  const horn = headPoint(s, HORN_WRAP[0], HORN_WRAP[1])
  const end = lerpPt(ROPE_REST_END, horn, span(t, CATCH, CATCH + 0.4, easeOut))
  const dist = Math.hypot(end[0] - POST[0], end[1] - POST[1])
  const sag = Math.max(0, Math.min(14, (ROPE_LENGTH - dist) * 0.7))
  const mid = lerpPt(end, POST, 0.5)
  return [end, [mid[0], Math.min(98, mid[1] + sag)], POST]
}

const quadAt = ([a, c, b]: Bezier, k: number): Pt => {
  const p = lerpPt(a, c, k)
  const q = lerpPt(c, b, k)
  return lerpPt(p, q, k)
}

/** ひも を k の ところで 2つに わる */
function splitRope([a, c, b]: Bezier, k: number): { readonly upper: Bezier; readonly lower: Bezier } {
  const p = lerpPt(a, c, k)
  const q = lerpPt(c, b, k)
  const r = lerpPt(p, q, k)
  return { upper: [a, p, r], lower: [r, q, b] }
}

const quadPath = ([a, c, b]: Bezier): string => `M${xy(a)} Q${xy(c)} ${xy(b)}`

function RopePiece({ path, opacity = 1 }: { readonly path: string; readonly opacity?: number }) {
  return (
    <g opacity={opacity} fill="none" strokeLinecap="round">
      <path d={path} stroke={ROPE} strokeWidth="1.7" />
      <path d={path} stroke={ROPE_TWIST} strokeWidth="1.7" strokeDasharray="0.8 1.1" opacity="0.55" />
    </g>
  )
}

/** ひもを きる ところ(ひもの まんなか) */
const cutPoint = (t: number): Pt => quadAt(ropeBezier(Math.min(t, CUT)), 0.5)

function Rope({ t }: SceneProps) {
  if (t < CUT) return <RopePiece path={quadPath(ropeBezier(t))} />
  const cutAt = ropeBezier(CUT)
  const { upper } = splitRope(cutAt, 0.5)
  const fall = easeIn(span(t, CUT, CUT + 0.75))
  const settle = easeIn(span(t, CUT, CUT + 0.6))
  const end = lerpPt(upper[2], [56, 94], settle)
  const mid = lerpPt(end, POST, 0.5)
  const lower: Bezier = [end, [mid[0] - 1, Math.min(98, mid[1] + 5 * settle)], POST]
  const dropped = oxAt(CUT)
  return (
    <>
      <RopePiece path={quadPath(lower)} />
      {/* つのに からまっていた ほうは、はなれて ころんと おちる */}
      <g transform={`translate(${(-3 * fall).toFixed(2)} ${(30 * fall).toFixed(2)}) rotate(${(-40 * fall).toFixed(2)} ${xy(upper[2])})`}>
        <RopePiece path={quadPath(upper)} />
        <Coils s={dropped} amount={1} />
      </g>
    </>
  )
}

/* ───── くい ───── */
function Post() {
  return (
    <>
      <rect x="60.4" y="78" width="5.2" height="19" rx="1.6" fill={PALETTE.bark} />
      <rect x="60.4" y="78" width="1.8" height="19" fill={PALETTE.barkDark} opacity="0.5" />
      <circle cx="63" cy="79.2" r="1.7" fill={ROPE} />
    </>
  )
}

/* ───── はさみ ───── */
/** はさみの むき(ひもの ほうへ すこし 上むき) */
const SCISSOR_DIR: Pt = [-0.99, -0.14]
const SCISSOR_ANGLE = (Math.atan2(SCISSOR_DIR[1], SCISSOR_DIR[0]) * 180) / Math.PI
/** にぎる 手 から、あわせめ(じく)まで */
const PIVOT_FROM_HAND = 3.2
/** あわせめ から、ひもを はさむ ところ まで */
const JAW = 5

function handFor(cut: Pt): Pt {
  const d = PIVOT_FROM_HAND + JAW
  return [cut[0] - SCISSOR_DIR[0] * d, cut[1] - SCISSOR_DIR[1] * d]
}

function snipOpen(t: number): number {
  if (t < SNIP_FROM) return 0.7
  if (t >= CUT) return 0
  return 0.5 + 0.5 * Math.cos(((t - SNIP_FROM) / SNIP_PERIOD) * Math.PI * 2)
}

function Scissors({ hand, open, show }: { readonly hand: Pt; readonly open: number; readonly show: number }) {
  if (show <= 0) return null
  const pivot: Pt = [hand[0] + SCISSOR_DIR[0] * PIVOT_FROM_HAND, hand[1] + SCISSOR_DIR[1] * PIVOT_FROM_HAND]
  const spread = 3 + 15 * open
  const blade = (sign: number) => (
    <g transform={`rotate(${sign * spread})`}>
      <path d="M-1 -0.7 L7 0 L-1 0.7 Z" fill="#cfd6dd" stroke="#8b96a0" strokeWidth="0.3" />
      <circle cx="-3.3" cy="0" r="1.7" fill="none" stroke="#e5463b" strokeWidth="0.9" />
    </g>
  )
  return (
    <g opacity={show} transform={`translate(${xy(pivot)}) rotate(${SCISSOR_ANGLE.toFixed(2)})`}>
      {blade(1)}
      {blade(-1)}
      <circle r="0.7" fill="#6b7580" />
    </g>
  )
}

/* ───── 子ども ───── */
function kidProps(t: number): PersonProps {
  const w = walk(t, { from: 132, to: KID_X, start: KID_FROM, end: KID_TO, build: 'child', height: KID_HEIGHT })
  const hang = { swing: 3, bend: 8 }
  const reach = span(t, REACH_FROM, REACH_TO, easeInOut)
  const cheer = span(t, CHEER_FROM, CHEER_FROM + 0.45, easeInOut)
  const out = mixLimb(hang, { to: handFor(cutPoint(t)) }, reach)
  const arm = { swing: 135, bend: 14 }
  const settled = t >= KID_TO
  const rightArm = settled ? mixLimb(out, arm, cheer) : w.pose.rightArm
  const leftArm = settled ? mixLimb(hang, arm, cheer) : w.pose.leftArm
  const face = t < 4.2 ? 'normal' : t < REACH_FROM + 0.3 ? 'surprised' : t < CUT + 0.2 ? 'worried' : 'joy'
  const hop = t > CHEER_FROM + 0.3 && t < INK ? Math.max(0, Math.sin((t - CHEER_FROM - 0.3) * 8)) * 3 : 0
  return { ...w, y: GROUND, look: LOOKS.girl, face, lift: hop, pose: { ...w.pose, rightArm, leftArm } }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const ox = oxAt(t)
  const kid = kidProps(t)
  const kidHead = personRig(kid).world.head
  const oxHead = headPoint(ox, 12, 6)
  const scissorsShow = span(t, REACH_FROM + 0.1, REACH_FROM + 0.3) * (1 - span(t, CUT + 0.4, CUT + 0.7))
  const wrap = span(t, CATCH, CATCH + 0.4) * (t < CUT ? 1 : 0)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bird x={128 - span(t, 0, 4.5) * 150} y={14 + Math.sin(t * 1.3) * 2} t={t} flying size={0.8} />
        <Post />
        <Ox s={ox} wrap={wrap} />
        <Rope t={t} />
        <Sweat t={t} x={oxHead[0] - 6} y={oxHead[1] - 8} show={during(t, TUG_TO, CUT, 0.2)} dir={-1} />
        <Hearts t={t} x={oxHead[0] - 2} y={oxHead[1] - 9} show={during(t, CUT + 0.5, INK - 0.1, 0.2)} />
        <Person {...kid} />
        <Scissors hand={personRig(kid).world.arms.right.end} open={snipOpen(t)} show={scissorsShow} />
        <Notice x={kidHead[0]} y={kidHead[1]} r={personRig(kid).body.headR * personRig(kid).scale} show={during(t, KID_TO - 0.1, REACH_FROM + 0.1, 0.1)} />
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
    { at: 0, label: '牛が あるいてくる', sound: 'pop' },
    { at: CATCH, label: 'ひもが つのに ひっかかる', sound: 'pop' },
    { at: TUG_FROM, label: 'うごけなくて こまる' },
    { at: KID_TO, label: '子どもが 気づく' },
    { at: SNIP_FROM, label: 'はさみで ちょきん ちょきん' },
    { at: CUT, label: 'ひもが きれて とける', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '解 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
