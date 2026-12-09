/*
 * 補(おぎなう): やぶれた ふくに、ぬのを あてて ちくちく ぬう。たりない ところを おぎなう。
 *
 * ほね(画と絵の対応)
 *   衤(ふく)  1〜5画目 … ふくを きせた トルソー(ふく かけ)
 *               1画目 = 上の かぎ、2画目 = かた から そで へ ななめの ふく、3画目 = ささえる ぼう
 *               4・5画目 = ふくの まえあわせ(あなと、あてた ぬの の あたり)
 *   甫(ほ)    6〜12画目 … ぬのを しまっておく たな
 *               6画目 = 上の さお(はたが ならぶ)、7・8画目 = たなの わく、9・10画目 = たなの いた
 *               11・12画目 = まんなかの ささえ(たな の 上の かざり)
 *   ※ 字の 画に ぴったり 重ねる より、ふく と たな の 形を ただしく 描く ことを 先にした
 *
 * ながれ
 *   トルソー と たな が できる → 小さな むしが ふくを かじって あなが あく → むしは とんでいく
 *   → 女の子が やってきて「あっ」と こまる → たなから ぬのを とる
 *   → あなに ぬのを あてて、ちくちく ぬう → なおって にっこり
 *   → ほね が ひかり、絵が うすくなって 字「補」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。手は { to } で あなや たなへ のばす。
 * トルソー・たな・むし・ぬの・はり は この場面で 描く(1字だけで 使う もの)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Question, Room, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '補'

/** くぎり の時間(秒) */
const MOTH_IN = 0.8
const HOLE_FROM = 1.4
const HOLE_TO = 2.0
const MOTH_OUT = 2.0
const WALK_FROM = 1.7
const ARRIVE = 3.2
const WORRY_TO = 4.1
const TURN_RIGHT = 4.1
const GRAB = 4.8
const TURN_LEFT = 5.3
const HOLD = 5.9
const SEW_FROM = 6.2
const SEW_TO = 8.0
const JOY = 8.0
const INK = 8.6
const DONE = 11.2
const DURATION = 12

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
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
const JACKET = '#5f9ed8'
const JACKET_SHADE = '#4a86c0'
const WOOD = PALETTE.bark
const WOOD_DARK = '#a5764b'
const SHELF_BACK = '#e9d3b0'
const PATCH = '#f2a03d'
const PATCH_LIGHT = '#f8c273'
const THREAD = '#d9453b'
const NEEDLE = '#c9ced6'

/* ───── ばしょ ───── */
const GROUND = 96
const KID_X = 50
const KID_HEIGHT = 44
/** ふくの あな(あてる ぬのの まんなか) */
const HOLE: Pt = [36.5, 57]
const PATCH_SIZE = 10
/** たなの 中の ぬのを つかむ ところ と、ぬのを 体の まえに もつ ところ */
const SHELF_GRAB: Pt = [63, 67]
const CARRY: Pt = [57, 73]
/** ぬのを おさえる 手(あなの 右下) */
const HOLD_HAND: Pt = [HOLE[0] + 4.5, HOLE[1] + 4]
/** あなを ゆびさす 手 */
const POINT_HAND: Pt = [HOLE[0] + 5, HOLE[1] - 1]

/* ───── ぬい目(ぬのの ふち の 内がわを ぐるっと) ───── */
const STITCH_N = 16
const STITCH_INSET = 3.9
const STITCH_LEN = 0.6

/** ぬい目の まわり の 点(q = 0〜1 で 一周。上 → 右 → 下 → 左) */
function stitchPoint(q: number): Pt {
  const side = Math.min(3, Math.floor(q * 4))
  const f = q * 4 - side
  const w = STITCH_INSET * 2
  const x0 = HOLE[0] - STITCH_INSET
  const y0 = HOLE[1] - STITCH_INSET
  if (side === 0) return [x0 + f * w, y0]
  if (side === 1) return [x0 + w, y0 + f * w]
  if (side === 2) return [x0 + w - f * w, y0 + w]
  return [x0, y0 + w - f * w]
}

const sewProgress = (t: number): number => span(t, SEW_FROM, SEW_TO)

/** はりの いま の 先(ぬい目 ごとに さして ぬく) */
function needleAt(t: number): { readonly tip: Pt; readonly lift: number } {
  const p = sewProgress(t) * STITCH_N
  const i = Math.min(STITCH_N - 1, Math.floor(p))
  const f = Math.min(1, p - i)
  const tip = stitchPoint((i + STITCH_LEN * f) / STITCH_N)
  return { tip, lift: Math.sin(f * Math.PI) * 2.2 }
}

/* ───── トルソー と ふく(衤) ───── */
function Torso({ t }: SceneProps) {
  const pop = span(t, 0, 0.6, backOut)
  const hole = span(t, HOLE_FROM, HOLE_TO)
  return (
    <Layer scale={pop} origin={[30.8, GROUND + 2]}>
      <ellipse cx="30.8" cy="98.4" rx="10" ry="2.4" fill="#000000" opacity="0.1" />
      {/* ささえる ぼう と 足 */}
      <path d="M21 99 Q30.8 95 40.6 99 Z" fill={WOOD_DARK} />
      <rect x="29.6" y="66" width="2.4" height="32" rx="1" fill={WOOD} />
      {/* うしろの そで(奥)と からだ */}
      <path d="M17 38 L9.5 63 L15.6 65.6 L21 48 Z" fill={JACKET_SHADE} />
      <path d="M44 38 L47.6 60 L42.4 62 L39 48 Z" fill={JACKET_SHADE} />
      <path d="M17 38 Q18 33 26 31 Q31 34 36 31 Q43 33 44.2 38 L45 70 Q31 74 17 70 Z" fill={JACKET} />
      <path d="M31 33 L31 71" stroke={JACKET_SHADE} strokeWidth="0.7" />
      <path d="M26 31 Q31 38 36 31" fill="none" stroke={JACKET_SHADE} strokeWidth="1" strokeLinecap="round" />
      <circle cx="33.6" cy="47" r="0.9" fill="#f6f0e0" />
      <circle cx="33.6" cy="63" r="0.9" fill="#f6f0e0" />
      {/* 上の かぎ */}
      <path d="M30.8 31 L30.8 25 Q30.8 20.5 26.6 19.6" fill="none" stroke={WOOD_DARK} strokeWidth="1.6" strokeLinecap="round" />
      {/* むしに かじられた あな */}
      {hole > 0 && (
        <g transform={`translate(${xy(HOLE)}) scale(${hole})`}>
          <path d="M-3.4 -0.4 L-1.8 -3 L0.4 -2.2 L2.2 -3.4 L3.5 -0.6 L2.5 1.8 L0.2 3.2 L-2.3 2.5 Z" fill="#4a3a35" stroke="#8fb8e4" strokeWidth="0.7" strokeLinejoin="round" />
        </g>
      )}
    </Layer>
  )
}

/* ───── たな(甫) ───── */
function Stack({ x, y, w, h, color, light }: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly color: string; readonly light: string }) {
  return (
    <>
      <rect x={x} y={y - h} width={w} height={h} rx="1" fill={color} />
      <path d={`M${x + 1} ${y - h * 0.5} H${x + w - 1}`} stroke={light} strokeWidth="0.7" />
    </>
  )
}

function Cabinet({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.7, backOut)
  const sway = wave(t, 3) * 1.2
  const flags: readonly (readonly [number, string])[] = [[58, '#e5586a'], [68, '#f2c34a'], [78, '#55b86e'], [88, '#6fa8e8']]
  return (
    <Layer scale={pop} origin={[73, GROUND + 2]}>
      {/* 上の さお と はた */}
      <path d="M51 26.5 H97" stroke={WOOD} strokeWidth="1.6" strokeLinecap="round" />
      {flags.map(([x, c], i) => (
        <path key={x} d={`M${x - 4} 27.3 L${x + 4} 27.3 L${x + sway * 0.4} 34.5 Z`} fill={c} opacity="0.95" transform={`rotate(${sway * (i % 2 ? 1 : -1)} ${x} 27.3)`} />
      ))}
      {/* たな の わく */}
      <rect x="53" y="43" width="40" height="50" rx="1.6" fill={SHELF_BACK} stroke={WOOD} strokeWidth="2.4" />
      <path d="M54.2 58.8 H91.8 M54.2 73.8 H91.8" stroke={WOOD} strokeWidth="2.2" />
      <Stack x={57} y={58} w={12} h={6} color="#e5586a" light="#f08a97" />
      <Stack x={73} y={58} w={13} h={5} color="#55b86e" light="#8bd69a" />
      <Stack x={57} y={73} w={12} h={6} color={PATCH} light={PATCH_LIGHT} />
      <Stack x={73} y={73} w={14} h={7} color="#6fa8e8" light="#a6c9f2" />
      <Stack x={58} y={91.6} w={14} h={8} color="#b68ad8" light="#d3b6ea" />
      <Stack x={76} y={91.6} w={12} h={6} color="#f4efe2" light="#d9d2c0" />
      <rect x="53" y="91.6" width="40" height="1.6" fill={WOOD_DARK} />
    </Layer>
  )
}

/* ───── むし(あなを あける) ───── */
function Moth({ t }: SceneProps) {
  const arrive = span(t, MOTH_IN, HOLE_FROM, easeOut)
  const leave = span(t, MOTH_OUT, MOTH_OUT + 0.9, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const hover: Pt = [HOLE[0] + 4, HOLE[1] - 6]
  const jitter = arrive >= 1 && leave <= 0 ? wave(t, 0.5) * 1.1 : 0
  const from: Pt = [118, 14]
  const away: Pt = [118, 6]
  const base = leave > 0 ? lerpPt(hover, away, leave) : lerpPt(from, hover, arrive)
  const x = base[0] + jitter
  const y = base[1] - Math.sin(arrive * Math.PI) * 6 + wave(t, 0.34) * 0.8
  const flap = wave(t, 0.16) * 0.5 + 0.5
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <ellipse cx="-2.2" cy="-1" rx="3" ry={0.8 + flap * 2} fill="#c9c3b5" transform="rotate(-20 -2.2 -1)" />
      <ellipse cx="-0.6" cy="-1.4" rx="2.6" ry={0.7 + flap * 1.8} fill="#e0dbcf" transform="rotate(10 -0.6 -1.4)" />
      <ellipse cx="0" cy="0.6" rx="0.9" ry="2.4" fill="#6b5f55" />
      <path d="M0 -1.4 Q-1 -3.2 -2.2 -3.6 M0 -1.4 Q1 -3.2 2.2 -3.6" fill="none" stroke="#6b5f55" strokeWidth="0.4" strokeLinecap="round" />
    </g>
  )
}

/* ───── あてぬの と ぬい目 と はり ───── */
function PatchCloth({ center }: { readonly center: Pt }) {
  const h = PATCH_SIZE / 2
  return (
    <g transform={`translate(${xy(center)})`}>
      <rect x={-h} y={-h} width={PATCH_SIZE} height={PATCH_SIZE} rx="1" fill={PATCH} />
      <path d={`M${-h + 1} -2 H${h - 1} M${-h + 1} 2 H${h - 1}`} stroke={PATCH_LIGHT} strokeWidth="0.7" />
    </g>
  )
}

function Stitches({ t }: { readonly t: number }) {
  const p = sewProgress(t) * STITCH_N
  if (p <= 0) return null
  const dashes = Array.from({ length: STITCH_N }, (_, i) => {
    const k = Math.min(1, Math.max(0, p - i))
    if (k <= 0) return null
    const a = stitchPoint(i / STITCH_N)
    const b = stitchPoint((i + STITCH_LEN * k) / STITCH_N)
    return <path key={i} d={`M${xy(a)} L${xy(b)}`} stroke={THREAD} strokeWidth="0.8" strokeLinecap="round" />
  })
  return <g>{dashes}</g>
}

function Needle({ t }: { readonly t: number }) {
  const sewing = t >= SEW_FROM - 0.2 && t < SEW_TO + 0.2
  if (!sewing) return null
  const { tip, lift } = needleAt(t)
  const top: Pt = [tip[0], tip[1] - lift]
  const tail: Pt = [top[0] + 3.8, top[1] - 1.2]
  return (
    <g strokeLinecap="round">
      <path d={`M${xy(tail)} q4 3 1 7`} fill="none" stroke={THREAD} strokeWidth="0.4" />
      <path d={`M${xy(top)} L${xy(tail)}`} stroke={NEEDLE} strokeWidth="0.8" />
    </g>
  )
}

/* ───── 女の子 ───── */
const HANG: Limb = { swing: 4, bend: 8 }
const BANZAI: Limb = { swing: 150, bend: 14 }

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 104, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const turn = t < TURN_LEFT - 0.2 ? turnAround(t, TURN_RIGHT, 'left', 'right') : turnAround(t, TURN_LEFT, 'right', 'left')
  const needle = needleAt(t)
  const stitchHand: Pt = [needle.tip[0] + 4.6, needle.tip[1] - needle.lift - 0.8]
  const sewing = t >= SEW_FROM && t < SEW_TO
  // ぬのを もつ 手(左手): たな → 体の まえ → あなの うえ。ぬい おわると はなす
  const left = keyed<Limb>(t, [
    [ARRIVE, HANG], [GRAB - 0.5, HANG], [GRAB, { to: SHELF_GRAB }], [GRAB + 0.2, { to: SHELF_GRAB }], [GRAB + 0.5, { to: CARRY }], [TURN_LEFT + 0.3, { to: CARRY }],
    [HOLD, { to: HOLD_HAND }], [SEW_TO, { to: HOLD_HAND }], [SEW_TO + 0.3, HANG], [JOY + 0.5, BANZAI],
  ], mixLimb)
  // ぬう 手(右手): あなを さす → ぬい目 ごとに はりを うごかす
  const right: Limb = sewing
    ? { to: stitchHand }
    : keyed<Limb>(t, [
        [ARRIVE + 0.2, HANG], [ARRIVE + 0.5, { to: POINT_HAND }], [WORRY_TO - 0.2, { to: POINT_HAND }], [WORRY_TO + 0.1, HANG],
        [HOLD, HANG], [SEW_FROM, { to: stitchHand }], [SEW_TO + 0.1, { to: stitchHand }], [SEW_TO + 0.4, HANG], [JOY + 0.5, BANZAI],
      ], mixLimb)
  const face = t >= JOY ? 'joy' : t >= SEW_FROM ? 'normal' : t >= GRAB ? 'smile' : t >= ARRIVE ? 'worried' : 'normal'
  const looking = t >= SEW_FROM - 0.3 && t < SEW_TO
  const lean = mix(t, HOLD, SEW_FROM, 0, 5) * (1 - span(t, SEW_TO, SEW_TO + 0.4))
  const hop = Math.sin(span(t, JOY + 0.1, JOY + 0.55) * Math.PI) * 2.5
  return {
    ...walking,
    ...turn,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: hop,
    gazeY: looking ? 1 : 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + Math.sin(span(t, JOY + 0.1, JOY + 0.55) * Math.PI) * wave(t, 0.36) * 12,
    pose: t < ARRIVE ? walking.pose : { ...posture('stand', 'right'), leftArm: left, rightArm: right, torso: lean },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const leftHand = rig.world.arms.left.end
  // ぬのを とる(うでが たなに とどいた しゅんかん)から ぬい おわる まで ぬのが 見える
  const patchOn = t >= GRAB + 0.2
  const attach = span(t, TURN_LEFT + 0.3, HOLD, easeInOut)
  const carried = lerpPt([leftHand[0] - 1, leftHand[1] - 2], HOLE, attach)
  const patchCenter: Pt = t >= HOLD ? HOLE : carried
  const patchAttached = t >= HOLD
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const patch = patchOn && <PatchCloth center={patchCenter} />
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={88} window={null} />
        <Cabinet t={t} />
        <Torso t={t} />
        <Moth t={t} />
        {patchAttached && patch}
        {patchAttached && <Stitches t={t} />}
        <Layer opacity={span(t, WALK_FROM - 0.05, WALK_FROM + 0.1)}>
          <Person {...kid} />
        </Layer>
        {!patchAttached && patch}
        <Needle t={t} />
        <Question x={head[0] - 8} y={head[1] - 9} show={during(t, ARRIVE + 0.05, TURN_RIGHT, 0.2)} t={t} />
        <Sweat t={t} x={head[0] + 4} y={head[1] - 6} show={during(t, ARRIVE + 0.3, TURN_RIGHT, 0.2)} dir={1} />
        <Hearts t={t} x={head[0] - 6} y={head[1] - 8} show={during(t, JOY + 0.1, INK + 0.3, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ふく かけと たなが できる', sound: 'pop' },
    { at: MOTH_IN, label: 'むしが ふくを かじって、あなが あく' },
    { at: ARRIVE, label: '女の子が きて「あっ」と こまる', sound: 'pop' },
    { at: GRAB, label: 'たなから ぬのを とる' },
    { at: HOLD, label: 'あなに ぬのを あてる' },
    { at: SEW_FROM, label: 'ちくちく ぬう' },
    { at: JOY, label: 'なおって にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '補 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
