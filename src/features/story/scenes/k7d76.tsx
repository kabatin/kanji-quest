/*
 * 絶(たつ・とぎれる): おばあちゃんが、いろとりどりの いとを はさみで ちょきん。ぷっつり たちきる。
 *
 * ほね(画と絵の対応)
 *   糸 = 1〜6画目 … 左の ぬいものだいの 上に ならんだ いとまき と、そこから のびる 3本の いと
 *                    (1〜3画目は いとの たば、4画目は 下へ たれる いと、5・6画目は ひろがった すそ)
 *   色 = 7〜12画目 … おばあちゃんの あたま・うで と、いとを きる はさみ の まわり
 *                    (7・8画目は しろい かみ と えり、9〜12画目は はこ の ような ぬいもの かご)
 *   ※ 字の 画は 「だいたい おなじ 場所・おなじ むき」。形を 合わせる ために 人や 物は ゆがめない。
 *
 * ながれ
 *   おへやが できる → おばあちゃんが にこにこ あるいてきて、ぬいものだいの まえに たつ
 *   → 3色の いとを ぴんと はる → じっと みつめて、はさみを チョキ チョキ…… ちょきん!
 *   → いとが ぷっつり とぎれて、さきが ふわっと たれる(おどろく)→ ほっと して にっこり
 *   → ほね が ひかって、絵が うすくなり、字「絶」が のこる
 *
 * 人は Person(おばあちゃん = build elder・LOOKS.grandma)。あるきは walk。うで は { to } で 手先を わたす。
 * はさみ・いとまき・いと・ぬいものだい は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeIn, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, PALETTE, Person, personRig, Room, Hearts, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '絶'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.4
/** いとを つまんで、ぴんと はる */
const GRAB = 2.6
const TAUT = 3.2
/** チョキ(はんぶん)→ ちょきん(きれる) */
const SNIP1 = 3.9
const CUT = 4.5
const RELAX = 5.4
const INK = 6.4
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const HEIGHT = 56
const GRANNY_X = 70

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const f = (n: number): string => n.toFixed(2)

/* ───── ぬいものだい と いとまき ───── */
const TABLE_TOP = 77
const TABLE_X1 = 9
const TABLE_X2 = 40
/** いとまき の 場所(x)・いとの 色。いとは まきの てっぺん から のびる */
const SPOOLS: readonly { readonly x: number; readonly color: string; readonly dark: string }[] = [
  { x: 16, color: '#e5463b', dark: '#b8322a' },
  { x: 25, color: '#4f9be0', dark: '#3a78b4' },
  { x: 34, color: '#f2c230', dark: '#c79a1c' },
]
const SPOOL_H = 8
const SPOOL_TOP = TABLE_TOP - SPOOL_H
/** いとを つまんだ 手(ぴんと はったとき) */
const HAND_UP: Pt = [53, 62]
/** はじめ いとの さきは 台の はし に ねている */
const HAND_REST: Pt = [43, TABLE_TOP - 0.8]
/** きれる ところ(x)。ここに はさみ の さき が くる */
const CUT_X = 41

/** いとの さき(つまんでいる 手)の 場所 */
function threadEnd(t: number): Pt {
  return lerpPt(HAND_REST, HAND_UP, span(t, GRAB, TAUT, easeInOut))
}

/** 1本の いと の 上の点。k = 0 で いとまき、1 で 手。たるみ(sag)は ぴんと はる ほど 小さい */
function strandPoint(i: number, end: Pt, k: number, sag: number): Pt {
  const s = SPOOLS[i]
  const a: Pt = [s.x, SPOOL_TOP]
  const b: Pt = [end[0], end[1] + (i - 1) * 0.7]
  const c: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag]
  const u = 1 - k
  return [u * u * a[0] + 2 * u * k * c[0] + k * k * b[0], u * u * a[1] + 2 * u * k * c[1] + k * k * b[1]]
}

function curvePath(points: readonly Pt[]): string {
  return points.map((p, j) => `${j === 0 ? 'M' : 'L'}${f(p[0])} ${f(p[1])}`).join(' ')
}

/** 3本の いと。きれる まえは ひとつながり、きれた あとは 左(いとまき がわ)と 右(手 がわ)に わかれる */
function Threads({ t }: SceneProps) {
  const end = threadEnd(t)
  const taut = span(t, GRAB, TAUT)
  const sag = lerp(5, 0.5, easeOut(taut)) + wave(t, 0.9) * 0.1
  const cut = span(t, CUT, CUT + 0.14)
  const fall = span(t, CUT, CUT + 0.8, easeIn)
  const curl = span(t, CUT + 0.2, CUT + 1.3, easeOut)
  const sway = wave(t, 0.8)
  return (
    <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {SPOOLS.map((s, i) => {
        // きれる ところ が 手 から どれだけ 離れた 位置か(k)。x で さがす
        const kCut = Math.min(0.98, Math.max(0.02, (CUT_X - s.x) / (end[0] - s.x)))
        if (cut <= 0) {
          const pts = Array.from({ length: 21 }, (_, j) => strandPoint(i, end, j / 20, sag))
          return <path key={s.x} d={curvePath(pts)} stroke={s.color} />
        }
        const cutAt = strandPoint(i, HAND_UP, kCut, 0.5)
        // 左: いとまき から、きれた さき が ぱさっと 台の 上へ おちる
        const landing: Pt = [s.x + 6 + i * 1.2, TABLE_TOP - 1 + (i - 1) * 0.5]
        const leftEnd = lerpPt(cutAt, landing, fall)
        const left = Array.from({ length: 13 }, (_, j) => {
          const k = j / 12
          const base = strandPoint(i, leftEnd, k, lerp(0.5, 3.5 * fall, k))
          return [base[0], base[1]] as Pt
        })
        // 右: 手に のこった いとが したへ たれて、すこし ゆれる
        const hang = lerp(0, 11 - i * 1.4, fall)
        const rightEnd: Pt = lerpPt(cutAt, [HAND_UP[0] - 2 + i * 1.1 + sway * 0.8 * curl, HAND_UP[1] + hang], easeOut(fall))
        const right = Array.from({ length: 9 }, (_, j) => {
          const k = j / 8
          const x = lerp(HAND_UP[0], rightEnd[0], k) + Math.sin(k * Math.PI) * sway * 1.0 * curl
          const y = lerp(HAND_UP[1] + (i - 1) * 0.7, rightEnd[1], k)
          return [x, y] as Pt
        })
        return (
          <g key={s.x}>
            <path d={curvePath(left)} stroke={s.color} />
            <path d={curvePath(right)} stroke={s.color} />
          </g>
        )
      })}
    </g>
  )
}

/** ぬいものだい(つくえ)と 3つの いとまき */
function SewingTable({ t }: SceneProps) {
  const pop = span(t, 0.3, 0.8, backOut)
  return (
    <Layer scale={pop} origin={[(TABLE_X1 + TABLE_X2) / 2, GROUND]}>
      <rect x={TABLE_X1 + 2} y={TABLE_TOP + 3} width="3" height={GROUND - TABLE_TOP - 3} fill={PALETTE.bark} />
      <rect x={TABLE_X2 - 5} y={TABLE_TOP + 3} width="3" height={GROUND - TABLE_TOP - 3} fill={PALETTE.bark} />
      <rect x={TABLE_X1} y={TABLE_TOP} width={TABLE_X2 - TABLE_X1} height="3.4" rx="1" fill="#c9915c" />
      <rect x={TABLE_X1} y={TABLE_TOP + 2.2} width={TABLE_X2 - TABLE_X1} height="1.2" rx="0.6" fill="#a5764b" />
      {SPOOLS.map((s) => (
        <g key={s.x}>
          <rect x={s.x - 3.4} y={SPOOL_TOP} width="6.8" height={SPOOL_H} rx="0.8" fill={s.color} />
          <rect x={s.x - 3.4} y={SPOOL_TOP + 2.2} width="6.8" height="0.9" fill={s.dark} opacity="0.6" />
          <rect x={s.x - 3.4} y={SPOOL_TOP + 4.8} width="6.8" height="0.9" fill={s.dark} opacity="0.6" />
          <rect x={s.x - 4.4} y={SPOOL_TOP - 0.4} width="8.8" height="1.4" rx="0.5" fill="#e9d5b0" />
          <rect x={s.x - 4.4} y={TABLE_TOP - 1} width="8.8" height="1.4" rx="0.5" fill="#e9d5b0" />
        </g>
      ))}
    </Layer>
  )
}

/** はさみ。pivot は 2まいの はの まじわる 点。先は 左 むき。open は ひらき(度) */
function Scissors({ x, y, open }: { readonly x: number; readonly y: number; readonly open: number }) {
  const len = 8.5
  const a = (open * Math.PI) / 180
  const dir = Math.PI + 0.12 // 左 すこし 下
  const tip = (sign: number): Pt => [x + Math.cos(dir + sign * a) * len, y + Math.sin(dir + sign * a) * len]
  const up = tip(1)
  const down = tip(-1)
  // 手で にぎる わっか は はの 反対がわ(右)に 出る
  const loopA: Pt = [x + Math.cos(-a - 0.2) * 3.2, y + Math.sin(-a - 0.2) * 3.2 - 0.6]
  const loopB: Pt = [x + Math.cos(a + 0.2) * 3.2, y + Math.sin(a + 0.2) * 3.2 + 0.6]
  return (
    <g strokeLinecap="round">
      <path d={`M${f(x)} ${f(y)} L${f(up[0])} ${f(up[1])}`} stroke="#c9ced6" strokeWidth="1.3" />
      <path d={`M${f(x)} ${f(y)} L${f(down[0])} ${f(down[1])}`} stroke="#9aa3b0" strokeWidth="1.3" />
      <circle cx={f(loopA[0] + 1.2)} cy={f(loopA[1])} r="1.7" fill="none" stroke="#e5463b" strokeWidth="1" />
      <circle cx={f(loopB[0] + 1.2)} cy={f(loopB[1])} r="1.7" fill="none" stroke="#c43a31" strokeWidth="1" />
      <circle cx={f(x)} cy={f(y)} r="0.8" fill="#6b7280" />
    </g>
  )
}

/** ちょきん の しるし(きれた ところ から 細い線が ぱっと ひろがる) */
function SnipMarks({ t }: SceneProps) {
  const show = during(t, CUT, CUT + 0.4, 0.1)
  if (show <= 0) return null
  const p = span(t, CUT, CUT + 0.35, easeOut)
  const cy = 64.3
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
      {[-70, -20, 25, 75].map((deg) => {
        const r = (deg * Math.PI) / 180
        const r1 = 3 + p * 2
        const r2 = 5 + p * 3.5
        return <path key={deg} d={`M${f(CUT_X + Math.sin(r) * r1)} ${f(cy - Math.cos(r) * r1)} L${f(CUT_X + Math.sin(r) * r2)} ${f(cy - Math.cos(r) * r2)}`} />
      })}
    </g>
  )
}

/** おばあちゃん の 場所と かっこう */
function grannyAt(t: number): PersonProps {
  const walking = walk(t, { from: GRANNY_X + 52, to: GRANNY_X, start: WALK_FROM, end: WALK_TO, build: 'elder', height: HEIGHT, armSwing: 16 })
  const reach = span(t, GRAB - 0.2, TAUT, easeInOut)
  const relax = span(t, RELAX, RELAX + 0.8, easeInOut)
  const rest: Limb = { swing: 3, bend: 8 }
  const walkR = walking.pose.rightArm ?? rest
  const walkL = walking.pose.leftArm ?? rest
  // 左手(むこう がわ)が いとを つまみ、右手(てまえ)が はさみを もつ
  const thread = threadEnd(t)
  const snipHand: Pt = [CUT_X + 6.2, 64.4]
  const threadArm: Limb = { to: [thread[0] + 0.5, thread[1] + 0.4] }
  const scissorArm: Limb = { to: snipHand }
  const afterL: Limb = { to: [HAND_UP[0] + 3, HAND_UP[1] + 4] }
  const afterR: Limb = { to: [GRANNY_X - 12, 66] }
  const leftArm = mixLimb(mixLimb(walkL, threadArm, reach), afterL, relax)
  const rightArm = mixLimb(mixLimb(walkR, scissorArm, reach), afterR, relax)
  const surprised = t >= CUT && t < CUT + 0.8
  const face = t < GRAB ? 'smile' : t < CUT ? 'normal' : surprised ? 'surprised' : 'joy'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.grandma,
    face,
    // つまんだ いとを じっと 見る(下がわ)。きれたら 手もとから ちらっと はなれる
    gazeY: 0.7 * span(t, GRAB, TAUT) * (1 - span(t, CUT + 0.3, CUT + 0.8)),
    pose: { ...walking.pose, leftArm, rightArm, torso: lerp(0, 6, reach) * (1 - relax), head: lerp(0, 8, reach) * (1 - relax) - 3 * relax },
  } as PersonProps
}

/** まどの そと の ちいさな 鳥 は つかわない。かわりに カーテンの かげ の 日ざし */
function Sunbeam({ t }: SceneProps) {
  return <path d="M62 40 L98 40 L108 96 L50 96 Z" fill="#fff6c9" opacity={0.18 + wave(t, 5) * 0.02} />
}

/** きれた ところから ちぎれた 小さな いと くず が ひらひら おちる */
function Snippets({ t }: SceneProps) {
  const cols = SPOOLS.map((s) => s.color)
  return (
    <>
      {cols.map((c, i) => {
        const p = span(t, CUT + 0.05 + i * 0.05, CUT + 1.0 + i * 0.1)
        if (p <= 0 || p >= 1) return null
        const x = CUT_X - 1 + i * 2.5 + Math.sin(p * 6 + i) * 2.2
        const y = 65 + p * (TABLE_TOP - 66)
        return <rect key={c} x="-1.4" y="-0.3" width="2.8" height="0.7" rx="0.3" fill={c} transform={`translate(${f(x)} ${f(y)}) rotate(${f(Math.sin(p * 9 + i) * 60 + 30)})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const granny = grannyAt(t)
  const rig = personRig(granny)
  const head = rig.world.head
  const scissorsHand = rig.world.arms.right.end
  // はさみ の ひらき: 3.0 から ゆっくり ひらいて、チョキ(とじる)→ ひらく → ちょきん(とじる)
  const open = t < SNIP1 - 0.5 ? mix(t, GRAB + 0.2, TAUT, 6, 26) : 26 - 24 * span(t, SNIP1 - 0.25, SNIP1) * (1 - span(t, SNIP1 + 0.05, SNIP1 + 0.3)) * 0.9 - 24 * span(t, CUT - 0.3, CUT) * (1 - span(t, CUT + 0.05, CUT + 0.25))
  const scissorsOpen = t < GRAB ? 8 : Math.max(2, open)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={82} window={[66, 14, 30, 26]} curtain="#e8a0a0" />
        <Sunbeam t={t} />
        <SewingTable t={t} />
        <Layer opacity={span(t, 0.55, 0.8)}>
          <Threads t={t} />
        </Layer>
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...granny} />
        </Layer>
        {t >= WALK_TO && <Scissors x={scissorsHand[0]} y={scissorsHand[1]} open={scissorsOpen} />}
        <SnipMarks t={t} />
        <Snippets t={t} />
        <Hearts t={t} x={head[0] - 2} y={head[1] - 12} show={during(t, CUT + 1.6, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'おへやと ぬいものだい が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'おばあちゃんが やってくる' },
    { at: GRAB, label: '3色の いとを ぴんと はる' },
    { at: CUT, label: 'ちょきん! いとが ぷっつり きれる', sound: 'pop' },
    { at: RELAX, label: 'ほっと して にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '絶 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
