/*
 * 革(かわ): どうぶつの かわを、わくに ぴんと ひろげて ほす。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … ほしだいの 上の よこぼう(かわ の あたまが かかる ところ)
 *   2・3画目   … かわの あたまに ついている 2本の つの
 *   4画目(一)  … あたま と からだ の さかいの くびの ぬいめ
 *   5画目      … かわの 左の まえあし(ひろげた ひれ)に とおす ひも
 *   6・7画目   … かわを わくに ひっぱる ひも(からだの まわりを ぐるっと)
 *   8画目(一)  … ほしだいの 下の よこぼう
 *   9画目(丨)  … ほしだいの まんなかの はしら(かわの せぼね の 上)
 *
 * ながれ
 *   ほしだいが たつ → 職人が かわを もってきて かける。かわは だらんと しわしわ
 *   → 職人が ひもを「よいしょ」と ひっぱる。かわが すこしずつ ぴんと のびる
 *   → ぴんと ひろがって にっこり。おひさまで かわいて 色が うすくなる
 *   → ほね が ひかって、絵が うすくなり、字「革」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Expression } from '../sceneFigures'

const CHAR = '革'

/** くぎり の時間(秒) */
const WALK = 0.9
const HANG = 1.5
const PULL = 2.7
const TIGHT = 5.0
const DRY = 5.4
const INK = 7.1
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** 職人 の こし の x(ほしだいの 左) */
const WORKER_X = 13
const WORKER_HEIGHT = 56
/** かわの まんなか の x(9画目 の はしら) */
const MID_X = 54.5

const HIDE_WET = '#8a5a3a'
const HIDE_DRY = '#dcae72'
const ROPE = '#d9c9a0'
const HORN = '#f1e6cc'

/** ほしだい。よこぼう・はしら が じゅんに 立つ */
function Rack({ t, front }: SceneProps & { readonly front: boolean }) {
  const grow = span(t, 0, 0.7, backOut)
  const bars = span(t, 0.25, 0.8, easeOut)
  if (!front) {
    return (
      <>
        <ellipse cx="55" cy="98" rx={40 * grow} ry="2.4" fill="#000000" opacity="0.1" />
        {/* かわの うしろの 左右の はしら */}
        <Layer scaleY={grow} origin={[55, 97]}>
          <rect x="18" y="20" width="4" height="78" rx="1.6" fill={PALETTE.barkDark} />
          <rect x="88" y="20" width="4" height="78" rx="1.6" fill={PALETTE.barkDark} />
        </Layer>
        <Layer scaleX={bars} origin={[55, 22]}>
          <Bone char={CHAR} n={1} color={PALETTE.bark} width={4.6} />
        </Layer>
        <Layer scaleX={bars} origin={[55, 76]}>
          <Bone char={CHAR} n={8} color={PALETTE.bark} width={4.6} />
        </Layer>
      </>
    )
  }
  // かわの てまえ に ある まんなかの はしら
  return (
    <Layer scaleY={grow} origin={[55, 97]}>
      <Bone char={CHAR} n={9} color={PALETTE.bark} width={4.6} />
    </Layer>
  )
}

/** かわの ふち(ぴんと した ときの 形)。[x, y] を まんなか の 右がわ だけ 書き、左は ひっくりかえす */
const RIGHT_EDGE: readonly (readonly [number, number])[] = [
  [66, 23],
  [64, 35],
  [76, 40],
  [91, 46],
  [90, 58],
  [82, 63],
  [92, 76],
  [90, 88],
  [76, 87],
  [64, 90],
  [57, 94],
]

/**
 * かわの 形。tight = 0 で だらんと しわしわ、1 で ぴんと ひろがる。
 * よこは ひっぱると のび、たては 少し ちぢむ(のびる ぶん)。
 */
function hidePoints(tight: number, t: number): readonly (readonly [number, number])[] {
  const widen = 0.58 + 0.42 * tight
  const slack = 1 - tight
  const right = RIGHT_EDGE.map(([x, y], i) => {
    const wob = Math.sin(i * 1.9 + t * 2.2) * 2.4 * slack
    const sag = slack * (y - 22) * 0.1
    return [MID_X + (x - MID_X) * widen + wob * 0.6, y - sag + wob * 0.5] as const
  })
  const left = [...RIGHT_EDGE].reverse().map(([x, y], i) => {
    const wob = Math.sin(i * 2.3 + 1 + t * 2) * 2.4 * slack
    const sag = slack * (y - 22) * 0.1
    return [MID_X - (x - MID_X) * widen - wob * 0.6, y - sag + wob * 0.5] as const
  })
  return [[43, 23], ...right, ...left].map(([x, y]) => [x, y] as const)
}

function pathOf(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ') + ' Z'
}

/** かわ。ぴんと すると 色が かわき、つの や ぬいめ が 見える */
function Hide({ t, tight }: { readonly t: number; readonly tight: number }) {
  const drop = span(t, WALK + 0.1, HANG, easeOut)
  if (drop <= 0) return null
  const dry = span(t, DRY, INK, easeInOut)
  const color = mixColor(HIDE_WET, HIDE_DRY, dry)
  const pts = hidePoints(tight, t)
  const d = pathOf(pts)
  return (
    <Layer scaleY={0.5 + 0.5 * drop} origin={[55, 22]} opacity={Math.min(1, drop * 3)}>
      <path d={d} fill={color} stroke={color} strokeWidth="3" strokeLinejoin="round" />
      {/* かわの つや(おなか の ほう の 明るい 面) */}
      <path d={d} fill="#ffffff" opacity={0.12 + 0.12 * dry} transform="translate(0.8 -1)" clipPath="none" style={{ mixBlendMode: 'normal' }} />
      {/* つの と くびの ぬいめ */}
      <Bone char={CHAR} n={2} color={HORN} width={2.6} />
      <Bone char={CHAR} n={3} color={HORN} width={2.6} />
      <Bone char={CHAR} n={4} color={mixColor(HIDE_WET, '#a9763f', dry)} width={1.6} />
    </Layer>
  )
}

/** ひっぱる ひも。かわの 左はし から 職人の 手 まで と、かわを とめる ひも */
function Ropes({ t, hand, cornerX }: { readonly t: number; readonly hand: readonly [number, number]; readonly cornerX: number }) {
  const tie = span(t, PULL + 0.9, TIGHT - 0.2, easeOut)
  return (
    <>
      <g opacity={span(t, HANG, HANG + 0.3)}>
        <path d={`M${cornerX} 60 L${hand[0]} ${hand[1]}`} stroke={ROPE} strokeWidth="1.4" strokeLinecap="round" />
      </g>
      <g opacity={tie}>
        {[5, 6, 7].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={ROPE} width={n === 5 ? 1.5 : 1.8} />
        ))}
      </g>
    </>
  )
}

/** 職人。かわを ひっぱる(気もち: こまる → ぐっと → にっこり) */
function workerAt(t: number, tight: number) {
  const come = walk(t, { from: -18, to: WORKER_X, start: WALK - 0.4, end: HANG, build: 'adult', height: WORKER_HEIGHT, armSwing: 16 })
  const pulling = t >= PULL && t < TIGHT
  const settled = span(t, TIGHT, TIGHT + 0.6, easeOut)
  // からだを うしろへ たおして ひっぱる。ぴんと したら もどる
  const lean = -mix(t, PULL, TIGHT - 0.3, 0, 5, easeInOut) * (1 - settled) - (pulling ? Math.abs(wave(t, 0.7)) * 1.8 : 0)
  const cornerX = MID_X - (MID_X - 22) * (0.58 + 0.42 * tight) + 0.6
  const hand: readonly [number, number] = [Math.max(cornerX - 4, 9), 60]
  const reach = span(t, HANG - 0.1, PULL, easeOut)
  const arm = mixLimb({ swing: 4, bend: 8 }, { to: [hand[0], hand[1]] }, reach)
  const face: Expression = t < HANG ? 'normal' : t < PULL ? 'worried' : t < TIGHT ? 'strain' : 'joy'
  const pose = t < HANG ? { ...come.pose, torso: 4 } : { leftArm: arm, rightArm: arm, torso: 0, head: t < PULL ? 6 : 0 }
  return { place: { ...come, y: GROUND, lean: t < HANG ? 0 : lean, pose, face }, hand, cornerX }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const tight = mix(t, PULL, TIGHT, 0.08, 1, easeInOut)
  const { place, hand, cornerX } = workerAt(t, tight)
  const head = personRig(place).world.head
  const handNow = personRig(place).world.arms.left.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const settle = span(t, TIGHT - 0.3, TIGHT + 0.1, easeOut)
  // ぴんと した しゅんかんの 小さな ゆれ
  const twang = Math.sin(span(t, TIGHT - 0.2, TIGHT + 0.5) * Math.PI * 3) * (1 - span(t, TIGHT - 0.2, TIGHT + 0.5)) * 0.6
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 16]} />
        <Rack t={t} front={false} />
        <Layer rotate={twang * settle} origin={[55, 22]}>
          <Hide t={t} tight={tight} />
        </Layer>
        <Rack t={t} front />
        <Ropes t={t} hand={t >= HANG ? handNow : hand} cornerX={cornerX} />
        <Layer opacity={span(t, WALK - 0.5, WALK - 0.3)}>
          <Person {...place} look={{ ...LOOKS.man, hairStyle: 'short' }} />
        </Layer>
        <Sweat t={t} x={head[0] + 6} y={head[1] - 6} show={during(t, PULL + 0.4, TIGHT, 0.2)} />
        {t >= TIGHT + 0.3 && (
          <Bird x={118 - span(t, TIGHT + 0.3, TIGHT + 1.2, easeOut) * 38} y={8 + span(t, TIGHT + 0.3, TIGHT + 1.2, easeOut) * 8.4} t={t} flying={span(t, TIGHT + 0.3, TIGHT + 1.2) < 1} />
        )}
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
    { at: 0, label: 'ほしだいが たつ', sound: 'pop' },
    { at: WALK, label: '職人が どうぶつの かわを かける' },
    { at: PULL, label: 'ひもを ひっぱって、かわを ぴんと のばす', sound: 'pop' },
    { at: TIGHT, label: 'ぴんと ひろがって、おひさまで かわく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '革 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
