/*
 * 製(せい): ぬのを はさみで 切って、ぬいあわせて、服を つくる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目  … 「制」の 左がわ。ぬのを 切る 人(まっすぐ 立つ 体)
 *   7・8画目  … 「制」の 右がわ。はさみ(刀)で 切る ところ
 *   9〜14画目 … 「衣」。できあがった 服(えり・そで・すそ)
 *   (字と ぴったり 重ならなくても、だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   ぬのが 台に ひろがる → 仕立て屋さんが「なにを つくろう?」と かんがえ、ひらめく
 *   → はさみで ぬのを 切る → 服の かたちに なって、はりと いとで ちくちく ぬう
 *   → 服が できて、りょう手で もちあげて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「製」が のこる
 *
 * 人は Person(正面)。つくえは 人の あとに 描いて、こしから 下を かくす。
 * はさみ・はり・ぬの・服 は この 場面の 中で 小さな 関数に して 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, mixPose, Notice, Person, Question, Room, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '製'

/** くぎり の時間(秒) */
const THINK = 0.9
const CUT = 1.7
const CUT_END = 3.4
const SEW = 4.0
const SEW_END = 5.9
const LIFT = 6.0
const LIFT_END = 6.9
const INK = 7.3
const DONE = 10.4
const DURATION = 11.4

type Pt = readonly [number, number]

const GROUND = 96
const PX = 54
const HEIGHT = 58
/** 手の おくゆき(体の まえ。つくえの 上) */
const REACH = 8

/* つくえ: 上の 面 は y = 71〜81、まえの 面 は その 下 */
const TABLE_L = 22
const TABLE_R = 88
const TOP_Y = 71
const TOP_H = 10
const WOOD = '#d9a76a'
const WOOD_DARK = '#b8844c'
const CLOTH = '#5aa9e6'
const CLOTH_DARK = '#3f8ac9'
const THREAD = '#e5463b'
const STEEL = '#c9d3dc'
const STEEL_DARK = '#8b98a5'

/* ぬの(台の 上 に ひろがった 1まい) */
const CLOTH_L = 32
const CLOTH_R = 78
const CLOTH_TOP = 72.5
const CLOTH_BOTTOM = 79.5
const CUT_Y = 76
/** ぬの を 切る はさみ の 手 の いち(x) */
const CUT_FROM = 36
const CUT_TO = 58

/* ふく(台の 上 の すがた) */
const SHIRT_FLAT: Pt = [PX, 76]
const SHIRT_FLAT_W = 10.5
const SHIRT_FLAT_H = 8.5
/** もちあげた とき の いち と 大きさ */
const SHIRT_UP: Pt = [PX, 59]
const SHIRT_UP_W = 15
const SHIRT_UP_H = 18

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 服(Tシャツ)。cx, cy は まんなか。w は からだ の はば の 半分 の 2ばい(そで まで の 半はば)、h は たかさ */
function Shirt({ cx, cy, w, h, opacity = 1 }: { readonly cx: number; readonly cy: number; readonly w: number; readonly h: number; readonly opacity?: number }) {
  // 左うえ から ぐるっと まわる(そで は ななめ 下へ)
  const pts: readonly Pt[] = [
    [-0.2, -0.5],
    [-0.5, -0.42],
    [-1, -0.08],
    [-0.82, 0.16],
    [-0.5, 0.0],
    [-0.5, 0.5],
    [0.5, 0.5],
    [0.5, 0.0],
    [0.82, 0.16],
    [1, -0.08],
    [0.5, -0.42],
    [0.2, -0.5],
  ]
  const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${(cx + x * w).toFixed(2)} ${(cy + y * h).toFixed(2)}`).join(' ')
  const collar = `M${(cx - 0.2 * w).toFixed(2)} ${(cy - 0.5 * h).toFixed(2)} Q${cx.toFixed(2)} ${(cy - 0.22 * h).toFixed(2)} ${(cx + 0.2 * w).toFixed(2)} ${(cy - 0.5 * h).toFixed(2)}`
  const hem = `M${(cx - 0.5 * w).toFixed(2)} ${(cy + 0.4 * h).toFixed(2)} L${(cx + 0.5 * w).toFixed(2)} ${(cy + 0.4 * h).toFixed(2)}`
  return (
    <g opacity={opacity}>
      <path d={d} fill={CLOTH} stroke={CLOTH} strokeWidth="0.8" strokeLinejoin="round" />
      <path d={`M${(cx - 0.5 * w).toFixed(2)} ${(cy + 0.5 * h).toFixed(2)} L${(cx + 0.5 * w).toFixed(2)} ${(cy + 0.5 * h).toFixed(2)} L${(cx + 0.5 * w).toFixed(2)} ${(cy + 0.4 * h).toFixed(2)} L${(cx - 0.5 * w).toFixed(2)} ${(cy + 0.4 * h).toFixed(2)} Z`} fill={CLOTH_DARK} />
      <path d={collar} fill="none" stroke={CLOTH_DARK} strokeWidth={Math.max(0.8, w * 0.07)} strokeLinecap="round" />
      <path d={hem} fill="none" stroke="none" />
    </g>
  )
}

/** ぬった あと(すそ に ならぶ 赤い いと の 点々)。progress 0〜1 */
function Stitches({ cx, cy, w, h, progress }: { readonly cx: number; readonly cy: number; readonly w: number; readonly h: number; readonly progress: number }) {
  const n = 9
  const y = cy + 0.34 * h
  const left = cx - 0.44 * w
  const step = (0.88 * w) / (n - 1)
  return (
    <g stroke={THREAD} strokeWidth="0.7" strokeLinecap="round">
      {Array.from({ length: n }, (_, i) =>
        (i + 0.5) / n <= progress ? <line key={i} x1={left + i * step - 0.5} y1={y} x2={left + i * step + 0.5} y2={y} /> : null,
      )}
    </g>
  )
}

/** はさみ。hand は にぎる ところ、open は 刃の ひらき(0〜1)。刃は 右へ、先は hand の 右 13 */
function Scissors({ hand, open }: { readonly hand: Pt; readonly open: number }) {
  const [hx, hy] = hand
  const px = hx + 3.2
  const py = CUT_Y - 0.4
  const tipX = hx + 14
  const spread = 0.4 + open * 2.4
  return (
    <g>
      {/* にぎり(手の ところ から ななめ 下の ねもと へ) */}
      <path d={`M${hx - 1} ${hy + 0.4} Q${hx - 2} ${hy + 3.4} ${px} ${py + 0.6}`} fill="none" stroke="#e5463b" strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M${hx + 1.6} ${hy - 0.2} Q${hx + 0.2} ${hy + 2.2} ${px} ${py - 0.6}`} fill="none" stroke="#e5463b" strokeWidth="1.6" strokeLinecap="round" />
      {/* 刃 2まい */}
      <path d={`M${px} ${py} L${tipX} ${py - spread}`} stroke={STEEL_DARK} strokeWidth="1.5" strokeLinecap="round" />
      <path d={`M${px} ${py} L${tipX} ${py + spread}`} stroke={STEEL} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={px} cy={py} r="0.8" fill={STEEL_DARK} />
    </g>
  )
}

/** はり と いと。top は 手の ところ、先 が 下。いと は 先から ぬのへ たれる */
function Needle({ x, top, len }: { readonly x: number; readonly top: number; readonly len: number }) {
  return (
    <g>
      <path d={`M${x} ${top} Q${x + 3} ${top - 4} ${x + 6} ${top - 8}`} fill="none" stroke={THREAD} strokeWidth="0.5" strokeLinecap="round" />
      <line x1={x} y1={top} x2={x} y2={top + len} stroke={STEEL} strokeWidth="0.9" strokeLinecap="round" />
      <circle cx={x} cy={top} r="0.7" fill={STEEL_DARK} />
    </g>
  )
}

/** 台の 上 の ぬの(切れる まえ → 切って ひらく) */
function ClothOnTable({ t }: SceneProps) {
  const arrive = span(t, 0, 0.9, easeOut)
  const cutP = span(t, CUT, CUT_END)
  const gone = 1 - span(t, CUT_END, CUT_END + 0.35)
  const tip = lerp(CUT_FROM, CUT_TO, cutP) + 14
  const open = span(t, CUT_END - 0.5, CUT_END) * 1.3
  if (gone <= 0 || arrive <= 0) return null

  return (
    <g opacity={gone * Math.min(1, arrive * 2)} transform={`translate(${(1 - arrive) * 40} 0)`}>
      {/* 上の 半分 と 下の 半分(切ったら すこし ひらく) */}
      <g transform={`translate(0 ${-open})`}>
        <rect x={CLOTH_L} y={CLOTH_TOP} width={CLOTH_R - CLOTH_L} height={CUT_Y - CLOTH_TOP} rx="1.2" fill={CLOTH} />
      </g>
      <g transform={`translate(0 ${open})`}>
        <rect x={CLOTH_L} y={CUT_Y} width={CLOTH_R - CLOTH_L} height={CLOTH_BOTTOM - CUT_Y} rx="1.2" fill={CLOTH_DARK} />
      </g>
      {/* 切れ目 */}
      <line x1={CLOTH_L} y1={CUT_Y} x2={Math.min(tip, CLOTH_R)} y2={CUT_Y} stroke="#2b3a4d" strokeWidth="0.5" opacity={cutP > 0 ? 0.75 : 0} />
      {/* ぬの の もよう(ちいさな 水玉) */}
      {[38, 46, 54, 62, 70].map((x) => (
        <circle key={x} cx={x} cy={CLOTH_TOP + 2} r="0.7" fill="#ffffff" opacity="0.7" />
      ))}
    </g>
  )
}

/** 台の 上 の 服(ぬう あいだ。もちあげる とき は held へ) */
function ShirtOnTable({ t }: SceneProps) {
  const pop = Math.max(0, span(t, CUT_END, CUT_END + 0.5, backOut))
  if (pop <= 0 || t >= LIFT + 0.25) return null
  const raise = span(t, LIFT - 0.1, LIFT + 0.25, easeOut)
  const sewP = span(t, SEW, SEW_END)
  return (
    <g transform={`translate(0 ${-6 * raise}) translate(${SHIRT_FLAT[0]} ${SHIRT_FLAT[1] + SHIRT_FLAT_H / 2}) scale(${pop}) translate(${-SHIRT_FLAT[0]} ${-SHIRT_FLAT[1] - SHIRT_FLAT_H / 2})`}>
      <Shirt cx={SHIRT_FLAT[0]} cy={SHIRT_FLAT[1]} w={SHIRT_FLAT_W} h={SHIRT_FLAT_H} />
      <Stitches cx={SHIRT_FLAT[0]} cy={SHIRT_FLAT[1]} w={SHIRT_FLAT_W} h={SHIRT_FLAT_H} progress={sewP} />
    </g>
  )
}

/** もちあげる ときの 服の いち・大きさ(まず 台の 上で すこし うかせて から、むねの まえ へ) */
function shirtUp(t: number) {
  const lift = span(t, LIFT + 0.25, LIFT_END, easeInOut)
  const raise = span(t, LIFT - 0.1, LIFT + 0.25, easeOut)
  const start: Pt = [SHIRT_FLAT[0], SHIRT_FLAT[1] - 6 * raise]
  const [cx, cy] = lerpPt(start, SHIRT_UP, lift)
  return { cx, cy, w: lerp(SHIRT_FLAT_W, SHIRT_UP_W, lift), h: lerp(SHIRT_FLAT_H, SHIRT_UP_H, lift), lift, raise }
}

/** 人の かっこう(場面の じかんで うで を うごかす) */
function tailorPose(t: number): { readonly pose: PersonPose; readonly hand: Pt; readonly needleX: number; readonly needleTop: number; readonly lift: number } {
  const rest: Limb = { swing: 8, bend: 14 }
  const cutP = span(t, CUT, CUT_END)
  const sewP = span(t, SEW, SEW_END)
  const sh = shirtUp(t)
  const lift = sh.lift

  // はさみ の 手(右手 = 画面の 左)
  const hand: Pt = [lerp(CUT_FROM, CUT_TO, cutP), 70.4 + Math.abs(wave(t, 0.5)) * 0.5]
  const cutArm: Limb = { to: [hand[0] - 0.5, hand[1]], depth: REACH }
  const cloth: Limb = { to: [68, 70.5], depth: REACH }

  // はり の 手
  const needleX = lerp(SHIRT_FLAT[0] - 0.44 * SHIRT_FLAT_W, SHIRT_FLAT[0] + 0.44 * SHIRT_FLAT_W, sewP)
  const stab = Math.abs(Math.sin(t * Math.PI * 3.2))
  const needleTop = lerp(62, 68, stab)
  const sewArm: Limb = { to: [needleX, needleTop - 0.5], depth: REACH }
  const hold: Limb = { to: [SHIRT_FLAT[0] + 7, 71.5], depth: REACH }

  // もちあげ(りょう手で 服の かたを もつ)
  const upLeft: Limb = { to: [sh.cx - 0.5 * sh.w, sh.cy - 0.3 * sh.h], depth: REACH }
  const upRight: Limb = { to: [sh.cx + 0.5 * sh.w, sh.cy - 0.3 * sh.h], depth: REACH }

  const early = t < SEW - 0.3
  const pre: PersonPose = {
    rightArm: t < CUT - 0.3 ? mixLimb(rest, { to: [46, 70], depth: REACH }, span(t, 0.3, THINK, easeInOut)) : cutArm,
    leftArm: t < CUT - 0.3 ? mixLimb(rest, { to: [62, 70], depth: REACH }, span(t, 0.3, THINK, easeInOut)) : cloth,
    head: 0,
  }
  const sewing: PersonPose = { rightArm: sewArm, leftArm: hold, head: 4 }
  const lifting: PersonPose = { rightArm: upLeft, leftArm: upRight, head: -3 * lift }
  const handover = span(t, SEW - 0.3, SEW + 0.2)
  if (early) return { pose: pre, hand, needleX, needleTop, lift }
  if (t < LIFT) return { pose: mixPose(pre, sewing, handover), hand, needleX, needleTop, lift }
  return { pose: lifting, hand, needleX, needleTop, lift }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const a = tailorPose(t)
  const cutting = t >= CUT - 0.2 && t < CUT_END + 0.1
  const sewing = t >= SEW && t < LIFT - 0.1
  const sh = shirtUp(t)
  const lifted = t >= LIFT + 0.25
  const face = t < THINK ? 'worried' : t < CUT ? 'normal' : t < CUT_END ? 'strain' : t < SEW_END ? 'smile' : t < LIFT ? 'normal' : 'joy'
  const place = { x: PX, y: GROUND, build: 'adult', height: HEIGHT, facing: 'front' } as const
  const scissorOpen = (1 + wave(t, 0.5)) / 2
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={84} window={[78, 14, 24, 22]} />
        {/* 壁の 糸の かけ(かざり)と 台の うしろの いと巻き */}
        <g>
          <rect x="12" y="52" width="6" height="8" rx="1.2" fill={THREAD} />
          <rect x="11" y="51" width="8" height="2" rx="0.8" fill={WOOD_DARK} />
          <rect x="11" y="59" width="8" height="2" rx="0.8" fill={WOOD_DARK} />
        </g>
        <Person
          {...place}
          look={LOOKS.woman}
          face={face}
          gazeY={t < LIFT ? 1 : 0}
          pose={a.pose}
          held={lifted ? <Shirt cx={sh.cx} cy={sh.cy} w={sh.w} h={sh.h} /> : undefined}
        />
        {/* つくえ(上の 面 と まえの 面) */}
        <rect x={TABLE_L - 2} y={TOP_Y} width={TABLE_R - TABLE_L + 4} height={TOP_H} rx="2" fill={WOOD} />
        <rect x={TABLE_L} y={TOP_Y + TOP_H - 0.5} width={TABLE_R - TABLE_L} height={GROUND - TOP_Y - TOP_H + 0.5} fill={WOOD_DARK} />
        <rect x={TABLE_L + 3} y={TOP_Y + TOP_H + 3} width={TABLE_R - TABLE_L - 6} height="4" rx="1" fill="#9a6d3d" />
        <ClothOnTable t={t} />
        <ShirtOnTable t={t} />
        {cutting ? <Scissors hand={a.hand} open={scissorOpen} /> : null}
        {sewing ? <Needle x={a.needleX} top={a.needleTop} len={7} /> : null}
        <Question x={PX + 11} y={36} show={during(t, 0.2, THINK + 0.3, 0.2)} t={t} />
        <Notice x={PX + 9} y={38} r={2.4} show={during(t, THINK, THINK + 0.7, 0.15)} dir={1} />
        <Hearts t={t} x={PX + 12} y={34} show={during(t, LIFT + 0.4, INK - 0.1, 0.2)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ぬのが 台に ひろがる', sound: 'pop' },
    { at: THINK, label: '「なにを つくろう?」ひらめいた' },
    { at: CUT, label: 'はさみで ぬのを 切る', sound: 'pop' },
    { at: SEW, label: 'はりと いとで ちくちく ぬう' },
    { at: LIFT, label: '服が できた! もちあげて よろこぶ', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '製 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
