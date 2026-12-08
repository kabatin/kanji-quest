/*
 * 刷(する・さつ): こがたなで 木の いたを ほって、ぬので こすって、かみに うつす。はんが の いんさつ。
 *
 * ほね(画と絵の対応。だいたい の 場所・向き で よい)
 *   1〜3画目   … 子どもの あたまの 上から まえに ひろげた ぬのの ぬし(かみを おさえる 手)と、左がわ
 *   4・5・6画目 … 子ども の からだ と、まえに ある いた(はんぎ)と かみ の わく
 *   7画目      … ほしてある かみ の 左はし(かみ が たれる ところ)
 *   8画目      … かみを ほす 竿(さお)の ながい はしら と、その 足もと
 *   部位: 刂(かたな) = 7・8画目 … ほしてある 一まい と、はしら。𡰯(こする) = 1〜6画目 … こする 子ども
 *
 * ながれ
 *   ほしてある 刷りたての 絵を 見て、女の子が あるいてくる → ひくい つくえに すわる
 *   → こがたなで いたに 魚の 絵を ほる(けずった くずが とぶ)
 *   → ふでで すみを ぬる → かみを のせて、ぬので ごしごし こする(あせ)
 *   → そっと かみを めくる → 魚の 絵が うつって「できた!」(小鳥も とびたつ)
 *   → ほね が ひかって、絵が うすくなり、字「刷」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、すわるのは posture('kneel')。
 * 正面の 子の うで は { to, depth } で つくえの 上へ のばす(手は いた の 上、うで は まえへ むく)。
 * つくえ・いた・かみ・こがたな・ぬの は 子の held に わたす(うで が その 上に かさなる)。
 * こがたな と ぬの と 魚の 絵 と ほしがみ・さお は ここで 描く(ふで は Person の tools)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, LowTable, mixColor, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sweat, Tool, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '刷'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const SIT = 2.1
const KNEELED = 2.7
/** こがたなを とる → ほる → おく */
const KNIFE_GRAB = 2.7
const CARVE_FROM = 3.0
const CARVE_TO = 4.1
const KNIFE_AWAY = 4.3
/** ふで を とる → すみ を ぬる → おく */
const BRUSH_GRAB = 4.75
const COAT_FROM = 4.95
const COAT_TO = 5.6
const BRUSH_AWAY = 5.7
/** かみ を のせる → ぬの で こする → めくる */
const LAY = 6.1
const RUB_FROM = 6.6
const RUB_TO = 7.5
const LIFT = 7.6
const JOY = 8.2
const INK = 8.7
const DONE = 11.4
const DURATION = 12

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]
const xy = (p: Pt): string => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── 色 ───── */
const WOOD_TOP = '#e3b983'
const WOOD_FRONT = '#b98a52'
const GROOVE = '#8a5a30'
const SUMI = '#2f3b57'
const PAPER = '#fffdf6'
const PAPER_EDGE = '#e6dcc8'
const STEEL = '#cfd6df'
const CLOTH = '#8fb3d9'
const CLOTH_DARK = '#6f94c2'

/* ───── 場所 ───── */
const FLOOR = 96
const KID_X = 44
const KID_HEIGHT = 44
/** つくえ の 上の 面 は y = 83.5〜91.5 */
const TABLE_TOP = 91.5
const TABLE_DEPTH = 8
const TABLE_WIDTH = 40
/** うで を まえ へ のばす きょり(体 の まえ の つくえ の 上) */
const REACH = 10
/** ふで・こがたな を たてて もつ 手 は、先 の 少し 上 */
const HAND_ABOVE_TIP: Pt = [-0.8, -4.8]
/** 手に もった こがたな の さき から おしり まで */
const KNIFE_IN_HAND: Pt = [-1.6, -9.2]

/* ───── いた(はんぎ)・かみ の わく ───── */
/** いた・かみ の 上の 面 を ひらたく 見た わく。局所 の 大きさ は 20 x 6.2 */
const LOCAL_W = 20
const LOCAL_H = 6.2
interface Frame {
  readonly tl: Pt
  readonly tr: Pt
  readonly bl: Pt
}
const BLOCK: Frame = { tl: [KID_X - 10, 83.8], tr: [KID_X + 10, 83.8], bl: [KID_X - 10, 90] }
/** かみ を いた に のせた かたち(いた より 少し 大きい) */
const FLAT: Frame = { tl: [KID_X - 11, 83], tr: [KID_X + 11, 83], bl: [KID_X - 11, 90.8] }
/** かみ を 立てて 見せる かたち(手 が したの すみ を もつ) */
const UP: Frame = { tl: [KID_X - 11, 73.2], tr: [KID_X + 11, 73.2], bl: [KID_X - 11, 83.2] }

const frameBr = (f: Frame): Pt => [f.tr[0] + f.bl[0] - f.tl[0], f.tr[1] + f.bl[1] - f.tl[1]]
const lerpFrame = (a: Frame, b: Frame, k: number): Frame => ({ tl: lerpPt(a.tl, b.tl, k), tr: lerpPt(a.tr, b.tr, k), bl: lerpPt(a.bl, b.bl, k) })
/** わく の 中の 点 (u, v) の 画面の 場所 */
const frameAt = (f: Frame, p: Pt): Pt => [f.tl[0] + ((f.tr[0] - f.tl[0]) * p[0]) / LOCAL_W + ((f.bl[0] - f.tl[0]) * p[1]) / LOCAL_H, f.tl[1] + ((f.tr[1] - f.tl[1]) * p[0]) / LOCAL_W + ((f.bl[1] - f.tl[1]) * p[1]) / LOCAL_H]
const frameMatrix = (f: Frame): string => `matrix(${(f.tr[0] - f.tl[0]) / LOCAL_W} ${(f.tr[1] - f.tl[1]) / LOCAL_W} ${(f.bl[0] - f.tl[0]) / LOCAL_H} ${(f.bl[1] - f.tl[1]) / LOCAL_H} ${f.tl[0]} ${f.tl[1]})`
const framePolygon = (f: Frame): string => [f.tl, f.tr, frameBr(f), f.bl].map(xy).join(' ')

/* ───── 魚の 絵(わく の 中の 線。ほる じゅんに 点を ならべる) ───── */
const FISH: readonly Pt[] = (() => {
  // しっぽ(ひとまわり)→ 体(うえへ むかって ひとまわり。とちゅうで せびれ)
  const tail: Pt[] = [[14.4, 3.1], [17.8, 0.9], [16.8, 3.1], [17.8, 5.3], [14.4, 3.1]]
  const body: Pt[] = []
  for (let i = 1; i <= 24; i += 1) {
    const a = (-Math.PI * 2 * i) / 24
    body.push(i === 6 ? [9, 0.1] : [9.2 + 5.2 * Math.cos(a), 3.1 + 2 * Math.sin(a)])
  }
  return [...tail, ...body]
})()
const FISH_EYE: Pt = [5.9, 2.5]
const FISH_LENGTHS: readonly number[] = FISH.reduce<number[]>((acc, p, i) => (i === 0 ? [0] : [...acc, acc[i - 1] + Math.hypot(p[0] - FISH[i - 1][0], p[1] - FISH[i - 1][1])]), [])
const FISH_TOTAL = FISH_LENGTHS[FISH_LENGTHS.length - 1]

/** 魚を p(0〜1)まで ほった ところ。線(d)と 刃の 先 */
function fishUpTo(p: number): { readonly d: string; readonly tip: Pt } {
  const target = Math.max(0, Math.min(1, p)) * FISH_TOTAL
  const pts: Pt[] = [FISH[0]]
  for (let i = 1; i < FISH.length; i += 1) {
    if (FISH_LENGTHS[i] <= target) {
      pts.push(FISH[i])
    } else {
      pts.push(lerpPt(FISH[i - 1], FISH[i], (target - FISH_LENGTHS[i - 1]) / (FISH_LENGTHS[i] - FISH_LENGTHS[i - 1])))
      break
    }
  }
  return { d: pts.map((q, i) => `${i === 0 ? 'M' : 'L'}${xy(q)}`).join(' '), tip: pts[pts.length - 1] }
}

const carveProgress = (t: number): number => span(t, CARVE_FROM, CARVE_TO)
const coatProgress = (t: number): number => span(t, COAT_FROM, COAT_TO)

/** 魚の 線(いた・かみ の どちらにも 使う)。わく の 局所 座標 で 描く */
function FishLines({ draw, color, width = 0.55 }: { readonly draw: number; readonly color: string; readonly width?: number }) {
  if (draw <= 0) return null
  const eye = span(draw, 0.96, 1)
  return (
    <>
      <path d={fishUpTo(draw).d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      {eye > 0 && <circle cx={FISH_EYE[0]} cy={FISH_EYE[1]} r={0.5 * eye} fill={color} />}
    </>
  )
}

/* ───── 手に もつ もの の 場所 ───── */
const KNIFE_REST_TIP: Pt = [KID_X - 19, 87.6]
const KNIFE_REST_END: Pt = [KID_X - 12.6, 86.6]
const BRUSH_REST_TIP: Pt = [KID_X - 19, 91]
const BRUSH_REST_END: Pt = [KID_X - 12.5, 89.8]

const knifeHold = (t: number): number => span(t, KNIFE_GRAB, KNIFE_GRAB + 0.3) * (1 - span(t, KNIFE_AWAY, KNIFE_AWAY + 0.3))
const brushHold = (t: number): number => span(t, BRUSH_GRAB, BRUSH_GRAB + 0.25) * (1 - span(t, BRUSH_AWAY, BRUSH_AWAY + 0.3))

const knifeTip = (t: number): Pt => lerpPt(KNIFE_REST_TIP, frameAt(BLOCK, fishUpTo(carveProgress(t)).tip), knifeHold(t))
const knifeEnd = (t: number): Pt => lerpPt(KNIFE_REST_END, add(knifeTip(t), KNIFE_IN_HAND), knifeHold(t))

/** ふで は いた の 上 を 左右に 1.5 しゅう はき、少し ずつ 下へ ずれる */
function brushTipOnBlock(t: number): Pt {
  const p = coatProgress(t)
  const u = 10 + 8.5 * Math.cos(p * Math.PI * 3)
  const v = 1.2 + 3.8 * p
  return frameAt(BLOCK, [u, v])
}
const brushTip = (t: number): Pt => lerpPt(BRUSH_REST_TIP, brushTipOnBlock(t), brushHold(t))

/* ───── かみ と ぬの ───── */
function paperFrame(t: number): Frame {
  const down = span(t, LAY, LAY + 0.5, easeInOut)
  const up = span(t, LIFT, LIFT + 0.65, easeInOut)
  return lerpFrame(UP, FLAT, down * (1 - up))
}
/** ぬの の ぬし: かみ の 上を 左右に 小きざみ に こする */
function padSpot(t: number): Pt {
  const u = 10 + 6.5 * Math.sin((t - RUB_FROM) * Math.PI * 2 * 1.7)
  return frameAt(FLAT, [u, 3.6])
}
const rubbing = (t: number): boolean => t >= RUB_FROM && t < RUB_TO
const printed = (t: number): number => span(t, RUB_FROM + 0.1, RUB_TO)

/** こがたな(さき から おしり。さきが 刃) */
function Knife({ tip, end }: { readonly tip: Pt; readonly end: Pt }) {
  const bladeEnd = lerpPt(tip, end, 0.42)
  return (
    <g data-part="knife" strokeLinecap="round">
      <path d={`M${xy(bladeEnd)} L${xy(end)}`} stroke={PALETTE.bark} strokeWidth="1.9" />
      <path d={`M${xy(tip)} L${xy(bladeEnd)}`} stroke={STEEL} strokeWidth="1.5" strokeLinecap="butt" />
      <path d={`M${xy(bladeEnd)} L${xy(lerpPt(bladeEnd, end, 0.12))}`} stroke="#9aa5b3" strokeWidth="1.9" strokeLinecap="butt" />
    </g>
  )
}

/** ほった ときに とぶ 木の くず */
function Chips({ t, tip }: { readonly t: number; readonly tip: Pt }) {
  const show = during(t, CARVE_FROM + 0.1, CARVE_TO, 0.12)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 1, 2].map((i) => {
        const p = (t * 2.7 + i / 3) % 1
        return <rect key={i} x={tip[0] + (i - 1) * 2.4 + p * 2.6 - 0.5} y={tip[1] - Math.sin(p * Math.PI) * 5.4 + p * 3 - 0.4} width="1.1" height="0.8" rx="0.3" fill={WOOD_TOP} opacity={1 - p * 0.6} transform={`rotate(${p * 200 + i * 60} ${tip[0] + (i - 1) * 2.4 + p * 2.6} ${tip[1] - Math.sin(p * Math.PI) * 5.4 + p * 3})`} />
      })}
    </g>
  )
}

/** かみ: のせると いた が かくれ、めくると 魚の 絵が うつっている */
function PaperSheet({ t }: { readonly t: number }) {
  const frame = paperFrame(t)
  const show = span(t, LAY - 0.1, LAY + 0.1)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <polygon points={framePolygon(frame)} fill="#000000" opacity="0.1" transform="translate(0.6 0.8)" />
      <polygon points={framePolygon(frame)} fill={PAPER} stroke={PAPER_EDGE} strokeWidth="0.35" strokeLinejoin="round" />
      <g transform={frameMatrix(frame)} opacity={printed(t)}>
        <FishLines draw={1} color={SUMI} width={0.7} />
      </g>
    </g>
  )
}
/** 高く もち上げた かみ は、からだ の まえ(うで の 手前)に 見せる */
const paperOver = (t: number): boolean => t >= LIFT + 0.3

/** つくえ の 上: いた・ほった 線・おいてある こがたな と ふで・かみ・ぬの。子の held に わたす */
function TableTop({ t }: { readonly t: number }) {
  const ink = coatProgress(t)
  const grooveColor = mixColor(GROOVE, SUMI, ink)
  const pad = padSpot(t)
  const padShow = rubbing(t) ? 1 : 0
  return (
    <>
      <LowTable x={KID_X} y={FLOOR} width={TABLE_WIDTH} height={FLOOR - TABLE_TOP} top={TABLE_DEPTH} />
      <ellipse cx={KID_X} cy="91.9" rx="11.5" ry="0.8" fill="#000000" opacity="0.1" />
      {/* いた: 上の 面 と まえの あつみ */}
      <polygon points={framePolygon(BLOCK)} fill={WOOD_TOP} />
      <polygon points={`${xy(BLOCK.bl)} ${xy(frameBr(BLOCK))} ${xy([KID_X + 10, 91.6])} ${xy([KID_X - 10, 91.6])}`} fill={WOOD_FRONT} />
      <g transform={frameMatrix(BLOCK)}>
        <FishLines draw={carveProgress(t)} color={grooveColor} />
      </g>
      <Chips t={t} tip={knifeTip(t)} />
      {/* おいてある もの(手に もって いる あいだは 手の 先に) */}
      <Knife tip={knifeTip(t)} end={knifeEnd(t)} />
      {brushHold(t) <= 0 && <Tool kind="brush" end={BRUSH_REST_END} tip={BRUSH_REST_TIP} ink={SUMI} />}
      {!paperOver(t) && <PaperSheet t={t} />}
      {padShow > 0 && <Cloth spot={pad} t={t} />}
    </>
  )
}

/** ぬの の かたまり(こする とき に かみ の 上を すべる)。うごく むき に 小さな すじ */
function Cloth({ spot, t }: { readonly spot: Pt; readonly t: number }) {
  const dir = Math.cos((t - RUB_FROM) * Math.PI * 2 * 1.7) >= 0 ? -1 : 1
  return (
    <g data-part="cloth">
      <ellipse cx={spot[0]} cy={spot[1] + 0.3} rx="4.2" ry="0.9" fill="#000000" opacity="0.12" />
      <rect x={spot[0] - 3.4} y={spot[1] - 2.9} width="6.8" height="3.2" rx="1.5" fill={CLOTH} />
      <path d={`M${xy([spot[0] - 2.4, spot[1] - 1.8])} Q${xy([spot[0], spot[1] - 2.4])} ${xy([spot[0] + 2.4, spot[1] - 1.8])}`} fill="none" stroke={CLOTH_DARK} strokeWidth="0.6" strokeLinecap="round" />
      <g stroke="#9a8f7d" strokeWidth="0.45" strokeLinecap="round" opacity="0.8">
        <path d={`M${xy([spot[0] + dir * 5.4, spot[1] - 2])} h${dir * 1.8}`} />
        <path d={`M${xy([spot[0] + dir * 5, spot[1] - 0.6])} h${dir * 1.4}`} />
      </g>
    </g>
  )
}

/* ───── 子ども ───── */
const KNEEL = posture('kneel', 'front')
const KID_FACE = (t: number): 'smile' | 'normal' | 'strain' | 'surprised' | 'joy' => {
  if (t >= JOY) return 'joy'
  if (t >= LIFT + 0.2) return 'surprised'
  if (t >= RUB_FROM - 0.1) return 'strain'
  if (t >= SIT + 0.5) return 'normal'
  return 'smile'
}

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X - 66, to: KID_X, start: ARRIVE, end: SIT - 0.05, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, SIT, 'right', 'front')
  const kneel = span(t, SIT + 0.25, KNEELED, easeInOut)
  const sit = mixPose(posture('stand', 'front'), KNEEL, kneel)
  const lapRight: Limb = sit.rightArm ?? KNEEL.rightArm ?? { swing: 4, bend: 8 }
  const lapLeft: Limb = sit.leftArm ?? KNEEL.leftArm ?? { swing: 4, bend: 8 }
  const frame = paperFrame(t)
  const reach = (p: Pt): Limb => ({ to: p, depth: REACH })
  const knifeHand = reach(add(knifeTip(t), HAND_ABOVE_TIP))
  const brushHand = reach(add(brushTip(t), HAND_ABOVE_TIP))
  const paperRight = reach(frame.bl)
  const paperLeft = reach(frameBr(frame))
  const padHand = reach(add(padSpot(t), [0, -2.8]))
  const blockLeft = reach([KID_X + 10.6, 88.6])
  const right = keyed<Limb>(
    t,
    [
      [KNEELED, lapRight],
      [KNIFE_GRAB, knifeHand],
      [KNIFE_AWAY + 0.3, knifeHand],
      [BRUSH_GRAB, brushHand],
      [BRUSH_AWAY + 0.3, brushHand],
      [LAY, paperRight],
      [RUB_FROM - 0.12, paperRight],
      [RUB_FROM, padHand],
      [RUB_TO, padHand],
      [RUB_TO + 0.2, paperRight],
    ],
    mixLimb,
  )
  const left = keyed<Limb>(t, [[KNEELED, lapLeft], [KNIFE_GRAB, lapLeft], [KNIFE_GRAB + 0.3, blockLeft], [LAY - 0.35, blockLeft], [LAY - 0.05, paperLeft]], mixLimb)
  const working = t >= KNIFE_GRAB && t < LIFT
  const lookingAtPrint = t >= LIFT + 0.25
  const hop = Math.abs(wave(t, 0.5)) * span(t, JOY, JOY + 0.4) * (t < INK ? 1 : 0)
  return {
    ...walking,
    ...turn,
    y: FLOOR,
    look: LOOKS.girl,
    face: KID_FACE(t),
    // さいしょ は ほしてある 絵(画面の 右)を 見る。しごと の あいだ は 手もと、できた 絵 は まっすぐ 見る
    gaze: mix(t, SIT + 0.1, SIT + 0.5, 0.8, 0) * (working ? 0 : 1),
    gazeY: working && !lookingAtPrint ? 1 : 0,
    lift: hop * 0.6,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0),
    pose: t < SIT ? walking.pose : { ...sit, rightArm: right, leftArm: left, torso: 0 },
  }
}

/* ───── ほしてある 刷りたての 一まい(さお) ───── */
const POLE_X = 93
const ROPE_Y = 34
const POST_X = 72
function DryingRack({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.65, backOut)
  const sway = wave(t, 2.6) * 1.4
  return (
    <Layer scaleY={grow} origin={[POLE_X, 96]}>
      {/* さお の はしら(8画目): ながい はしら と 足もと の いた */}
      <rect x={POLE_X - 1.6} y="14" width="3.2" height="79" rx="1.4" fill={PALETTE.bark} />
      <circle cx={POLE_X} cy="13.4" r="2.5" fill={PALETTE.barkDark} />
      <rect x={POLE_X - 10} y="91.6" width="14" height="3" rx="1.2" fill={PALETTE.barkDark} />
      <rect x={POST_X - 1.2} y="32" width="2.4" height="64" rx="1.1" fill={PALETTE.barkDark} />
      <path d={`M${POST_X} ${ROPE_Y} Q${(POST_X + POLE_X) / 2} ${ROPE_Y + 2.2} ${POLE_X} ${ROPE_Y}`} fill="none" stroke="#d9c9a8" strokeWidth="0.7" />
      {/* ほしてある 一まい(7画目 が その 左はし) */}
      <Layer rotate={sway} origin={[(POST_X + POLE_X) / 2 + 1, ROPE_Y + 1]}>
        <rect x={POST_X + 1.4} y={ROPE_Y + 0.6} width="18" height="12.6" fill="#000000" opacity="0.08" transform="translate(0.6 0.7)" />
        <rect x={POST_X + 1.4} y={ROPE_Y + 0.6} width="18" height="12.6" fill={PAPER} stroke={PAPER_EDGE} strokeWidth="0.35" />
        <g transform={`translate(${POST_X + 1.8} ${ROPE_Y + 3.4}) scale(0.85 0.85)`}>
          <FishLines draw={1} color={SUMI} width={0.65} />
        </g>
        <rect x={POST_X + 4.6} y={ROPE_Y - 0.4} width="1.6" height="2.4" rx="0.5" fill="#e5463b" />
        <rect x={POST_X + 15.6} y={ROPE_Y - 0.4} width="1.6" height="2.4" rx="0.5" fill="#e5463b" />
      </Layer>
    </Layer>
  )
}

/** さおの 先に とまった 小鳥。できた! の こえに おどろいて とびたつ */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.0, 1.7, easeOut)
  const leave = span(t, JOY, JOY + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Pt = [POLE_X, 9.4]
  const x = arrive < 1 ? lerp(124, perch[0], arrive) : lerp(perch[0], 124, leave)
  const y = arrive < 1 ? lerp(2, perch[1], arrive) - Math.sin(arrive * Math.PI) * 4 : lerp(perch[1], -8, leave)
  const flying = arrive < 1 || leave > 0
  return <Bird x={x} y={y - (flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.8)} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} />
}

/** できた!の まわりに ひろがる 小さな ひかり(かみ の まわり) */
function Shine({ t }: SceneProps) {
  const show = during(t, LIFT + 0.5, INK - 0.1, 0.25)
  if (show <= 0) return null
  const cx = KID_X
  const cy = 78.4
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
      {[-150, -110, -70, -30, 150, 30].map((deg) => {
        const a = (deg * Math.PI) / 180
        const p = (t * 1.6) % 1
        return <path key={deg} d={`M${xy([cx + Math.cos(a) * (14 + p * 1.6), cy + Math.sin(a) * (10 + p * 1.2)])} L${xy([cx + Math.cos(a) * (17 + p * 1.6), cy + Math.sin(a) * (12.6 + p * 1.2)])}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const tablePop = span(t, SIT, SIT + 0.35, backOut)
  const seated = t >= SIT
  const brushInHand = brushHold(t) > 0
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const table = (
    <Layer scale={tablePop} origin={[KID_X, FLOOR]}>
      <TableTop t={t} />
    </Layer>
  )
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <DryingRack t={t} />
        <Songbird t={t} />
        <Person {...kid} held={seated ? table : undefined} tools={brushInHand ? { right: { kind: 'brush', tip: brushTip(t), ink: SUMI } } : undefined} />
        {paperOver(t) && <PaperSheet t={t} />}
        <Sweat t={t} x={head[0] - 8} y={head[1] - 4} show={during(t, RUB_FROM + 0.2, RUB_TO, 0.2)} />
        <Shine t={t} />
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
    { at: 0, label: 'ほしてある 刷りたての 絵', sound: 'pop' },
    { at: ARRIVE, label: '女の子が あるいてきて、つくえに すわる' },
    { at: KNIFE_GRAB, label: 'こがたなで いたに 魚を ほる', sound: 'pop' },
    { at: BRUSH_GRAB, label: 'ふでで すみを ぬる' },
    { at: LAY, label: 'かみを のせて、ぬので ごしごし こする' },
    { at: LIFT, label: 'そっと めくると、魚の 絵が うつった!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '刷 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
