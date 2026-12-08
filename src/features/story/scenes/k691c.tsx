/*
 * 検(しらべる): 荷物の 木の 札を、ひとつずつ よく しらべる。
 *
 * ほね(画と絵の対応)
 *   木(1〜4画目)   … ひだりの 大きな 木。1画目=えだ、2画目=みき、3・4画目=ななめの えだ
 *   㑒(5〜12画目)  … みぎの 荷物の やま。5・6画目=やまの 上の ひろがり、
 *                    7〜10画目=上の はこ、11・12画目=したの はこ と よこの はこ の ならび
 *                    (木の 札 を つけた はこ を ひとつずつ しらべる)
 *
 * ながれ
 *   木が そだち、荷物の はこ が つまれる(札は 木の 板)→ かかりの人が あるいてくる
 *   → 「だいじょうぶかな?」と こまった顔 → 札を ひとつずつ ゆびさして しらべ、
 *   しらべた はこに ○が つく → ぜんぶ OK で にっこり
 *   → ほね が ひかって、絵が うすくなり、字「検」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, Crate, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '検'

/** くぎり の時間(秒) */
const WALK = 1.3
const ARRIVE = 2.7
const CHECK_START = 3.4
/** 1つの 札を しらべる 時間 */
const CHECK_STEP = 1.0
const INK = 7.0
const DONE = 9.9
const DURATION = 10.8

const GROUND = 96
const INSPECTOR_X = 50
const HEIGHT = 58
const REST_ARM = { swing: 3, bend: 8 } as const

/** はこ(ならび)。札は はこの まえに つける */
interface Box {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly color: string
  /** 札の 場所 */
  readonly tag: readonly [number, number]
  readonly appear: number
}
const BOXES: readonly Box[] = [
  { x: 72, y: 88, width: 22, color: '#d9a76a', tag: [66, 90], appear: 0.5 },
  { x: 72.5, y: 73.5, width: 16, color: '#e0b27a', tag: [69, 75.5], appear: 0.7 },
  { x: 92, y: 90.5, width: 14, color: '#cf9a5c', tag: [89, 92], appear: 0.9 },
]

function Tag({ x, y, lit }: { readonly x: number; readonly y: number; readonly lit: number }) {
  return (
    <g>
      <path d={`M${x} ${y - 2.6} q-1.2 -2 -2.4 -1.4`} fill="none" stroke="#7a5a3a" strokeWidth="0.5" strokeLinecap="round" />
      <rect x={x - 3} y={y - 2.4} width="6" height="4.8" rx="0.9" fill={PALETTE.bark} />
      <rect x={x - 2.2} y={y - 1.6} width="4.4" height="3.2" rx="0.5" fill="#f2dcae" />
      <circle cx={x} cy={y - 2.2} r="0.5" fill="#7a5a3a" />
      <path d={`M${x - 1.2} ${y} h2.4 M${x - 1.2} ${y + 1} h1.6`} stroke="#8c5b3c" strokeWidth="0.35" strokeLinecap="round" opacity="0.7" />
      {lit > 0 && <circle cx={x} cy={y} r={Math.max(0, 5 * lit)} fill="none" stroke="#ffd24a" strokeWidth="0.7" opacity={1 - lit * 0.6} />}
    </g>
  )
}

/** しらべた しるし(みどりの ○) */
function Mark({ x, y, p }: { readonly x: number; readonly y: number; readonly p: number }) {
  if (p <= 0) return null
  const pop = backOut(Math.min(1, p))
  return (
    <g transform={`translate(${x} ${y}) scale(${0.3 + 0.7 * Math.min(1, pop)})`} opacity={Math.min(1, p * 3)}>
      <circle cx="0" cy="0" r="3.4" fill="#ffffff" opacity="0.9" />
      <circle cx="0" cy="0" r="3.4" fill="none" stroke="#3f9c59" strokeWidth="1" />
      <path d="M-1.6 0.1 L-0.4 1.4 L1.8 -1.5" fill="none" stroke="#3f9c59" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

function BoxPile({ t }: SceneProps) {
  return (
    <>
      <ellipse cx="80" cy="97.5" rx="26" ry="2.4" fill="#000000" opacity="0.1" />
      {BOXES.map((b, i) => {
        // うえ から ぽん と おかれる
        const drop = 1 - span(t, b.appear, b.appear + 0.45, backOut)
        const dy = -Math.max(0, drop) * 14
        const shown = span(t, b.appear, b.appear + 0.15)
        const checked = span(t, CHECK_START + i * CHECK_STEP + 0.5, CHECK_START + i * CHECK_STEP + 0.85)
        return (
          <g key={i} opacity={shown} transform={`translate(0 ${dy})`}>
            <Crate x={b.x} y={b.y} width={b.width} color={b.color} tape={false} />
            <Tag x={b.tag[0]} y={b.tag[1]} lit={span(t, CHECK_START + i * CHECK_STEP + 0.3, CHECK_START + i * CHECK_STEP + 0.7)} />
            <Mark x={b.tag[0] + 6.5} y={b.tag[1] - 4.5} p={checked} />
          </g>
        )
      })}
    </>
  )
}

function TreePart({ t }: SceneProps) {
  const trunk = span(t, 0, 0.6, backOut)
  const boughs = span(t, 0.3, 0.8, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="29.5" cy="97.6" rx={14 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[29.5, 96]}>
        <path d="M22 97 Q27 92 26.6 85 L32.6 85 Q32.2 92 37.5 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7.5} />
      </Layer>
      <Layer scale={boughs} origin={[29.5, 40]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5 : 4.6} />
        ))}
      </Layer>
      <Canopy x={27} y={12} r={22} grow={span(t, 0.5, 1.1)} sway={sway} />
    </>
  )
}

/** 札へ 手を のばす。ひとつ しらべるごとに、つぎの 札へ うつる */
function reachingArm(t: number) {
  const targets = BOXES.map((b) => ({ to: [b.tag[0] - 4.5, b.tag[1] - 1.5] as [number, number] }))
  let arm: PersonPose['leftArm'] = REST_ARM
  let from: NonNullable<PersonPose['leftArm']> = REST_ARM
  targets.forEach((target, i) => {
    const start = CHECK_START + i * CHECK_STEP - 0.4
    const k = span(t, start, start + 0.45, easeInOut)
    if (k > 0) arm = mixLimb(from, target, k)
    from = target
  })
  const back = span(t, CHECK_START + BOXES.length * CHECK_STEP - 0.3, CHECK_START + BOXES.length * CHECK_STEP + 0.3, easeInOut)
  return back > 0 ? mixLimb(from, REST_ARM, back) : arm
}

function inspectorAt(t: number) {
  const walking = walk(t, { from: INSPECTOR_X - 48, to: INSPECTOR_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT })
  const checking = t >= CHECK_START - 0.4
  const lookDown = checking ? 7 : 0
  const pose: PersonPose = t < ARRIVE ? { ...walking.pose, head: 3 } : { leftArm: reachingArm(t), rightArm: REST_ARM, torso: checking ? 4 : 0, head: lookDown }
  const allDone = t >= CHECK_START + BOXES.length * CHECK_STEP - 0.5
  const face = allDone ? 'joy' : checking ? 'normal' : t >= ARRIVE - 0.4 ? 'worried' : 'normal'
  return { ...walking, y: GROUND, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const person = inspectorAt(t)
  const head = personRig(person).world.head
  const doneAt = CHECK_START + BOXES.length * CHECK_STEP
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <TreePart t={t} />
        <BoxPile t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={LOOKS.man} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, ARRIVE - 0.2, CHECK_START - 0.1, 0.2) * 0.9} />
          <Question x={head[0] + 5} y={head[1] - 9} show={during(t, ARRIVE - 0.3, CHECK_START, 0.2)} t={t} size={4.5} />
        </Layer>
        {/* ぜんぶ OK の きらり */}
        <g opacity={during(t, doneAt, doneAt + 1.4, 0.3) * 0.9}>
          <path d="M80 62 l1 -3 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 z" fill="#ffd24a" />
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
    { at: 0, label: '木が そだち、荷物が つまれる', sound: 'pop' },
    { at: WALK, label: 'かかりの人が あるいてくる' },
    { at: ARRIVE, label: '「だいじょうぶかな?」' },
    { at: CHECK_START, label: '木の 札を ひとつずつ しらべる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '検 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
