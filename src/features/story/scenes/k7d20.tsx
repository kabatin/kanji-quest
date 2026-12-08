/*
 * 素(もとの まま): そめる まえの まっしろな 糸を、さおに たらして ほす。
 *
 * ほね(画と絵の対応)
 *   龶(1〜4画目) … 糸を かける 木の ほしざお
 *     1画目(一) … いちばん 上の よこ木        2画目(丨) … ほしざお の はしら
 *     3画目(一) … まん中の よこ木             4画目(一) … いちばん 長い、糸を かける よこ木
 *   糸(5〜10画目) … よこ木から たれさがる まっしろな 糸
 *     5・6画目 … ななめに たれる 糸の たば    7画目 … 右に のびた 糸の はし
 *     8画目 … まっすぐ 下まで おちる 糸       9・10画目 … 左右に ひろがった 糸の すそ
 *
 * ながれ
 *   木の ほしざお が できる(そばに そめ液の バケツ)
 *   → 子どもが 白い 糸の たばを かかえて あるいてくる → せのびして よこ木に かける
 *   → 糸の たば が よこ木を すべって、くるくる ほどけながら すとんと たれる(しずくが ぽたぽた)
 *   → 子どもは「そめないで このまま ほそう」と にっこり。かわいて しずくが きえる
 *   → ほね が ひかって、絵が うすくなり、字「素」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bucket, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '素'

/** くぎり の時間(秒) */
const WALK_START = 1.0
const WALK_END = 2.3
/** 手を のばして、糸の たばを よこ木に かける */
const REACH = 2.3
const HOOK = 3.2
/** たばが よこ木を すべる → 糸が たれる */
const SLIDE_END = 4.0
const DROP = 3.9
const DRY_END = 6.3
const INK = 6.6
const DONE = 9.8
const DURATION = 10.5

const GROUND = 96
/** 子の こし の x。糸の 左はし(9画目)より 左に 立つ */
const KID_X = 14
const KID_HEIGHT = 44
/** かける ばしょ(4画目の 左のほう の 上) */
const HOOK_POINT: readonly [number, number] = [22, 46.2]
/** たばが とまる ばしょ(4画目の まん中ごろ。糸の はじまり) */
const REST_POINT: readonly [number, number] = [47.4, 44.6]

const WOOD = PALETTE.bark
const WOOD_DARK = PALETTE.barkDark
const THREAD = '#fdfdf8'
const THREAD_EDGE = '#a9aca0'

/** 糸の 画番号(書き順)。ほどける じゅんも これ */
const THREAD_STROKES = [5, 6, 7, 8, 9, 10] as const

/** 木の ほしざお。はしら が 下から のび、よこ木が じゅんに わたされる */
function Rack({ t }: SceneProps) {
  const post = span(t, 0.1, 0.7, backOut)
  const bars = [
    { n: 4, w: 3.4, at: 0.4 },
    { n: 3, w: 3, at: 0.55 },
    { n: 1, w: 3, at: 0.7 },
  ]
  return (
    <>
      <ellipse cx="54" cy="97.6" rx={9 * post} ry="2.2" fill="#000000" opacity="0.1" />
      {/* はしら(2画目)の 下は、地面まで つづく ふとい 木 */}
      <Layer scaleY={post} origin={[54, 97]}>
        <path d="M51.6 98 L51.8 42 L56 42 L56.2 98 Z" fill={WOOD} />
        <path d="M54.2 46 L54.4 97" stroke={WOOD_DARK} strokeWidth="0.8" strokeLinecap="round" opacity="0.5" />
        <Bone char={CHAR} n={2} color={WOOD} width={4.2} />
      </Layer>
      {bars.map((bar) => (
        <Layer key={bar.n} scaleX={span(t, bar.at, bar.at + 0.4, backOut)} origin={[54, 30]}>
          <Bone char={CHAR} n={bar.n} color={WOOD} width={bar.w} />
        </Layer>
      ))}
    </>
  )
}

/** 糸の 1本。ふちを うすい はいいろ で 取って、白が うきでる ように */
function Thread({ t }: SceneProps) {
  return (
    <>
      {[THREAD_EDGE, THREAD].map((color, layer) =>
        THREAD_STROKES.map((n, i) => {
          const from = DROP + i * 0.26
          const p = span(t, from, from + 0.5, easeOut)
          return <Bone key={`${layer}-${n}`} char={CHAR} n={n} color={color} width={layer === 0 ? 4.2 : 2.8} to={p} />
        }),
      )}
    </>
  )
}

/** 糸の たば。手に かかえる → よこ木に かかる → すべって、ほどけて きえる */
function Skein({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const slide = span(t, HOOK, SLIDE_END, easeInOut)
  const onBar = t >= HOOK
  const x = onBar ? mix(t, HOOK, SLIDE_END, HOOK_POINT[0], REST_POINT[0], easeInOut) : hand[0] + 1.6
  const y = onBar ? mix(t, HOOK, SLIDE_END, HOOK_POINT[1] + 2.4, REST_POINT[1] + 2.4, easeInOut) : hand[1] - 0.4
  const size = 1 - Math.max(0, span(t, DROP, DROP + 1.6))
  if (size <= 0.02) return null
  const spin = slide * 300
  return (
    <g transform={`translate(${x} ${y}) rotate(${spin}) scale(${size})`}>
      <ellipse cx="0" cy="0" rx="4.6" ry="3.6" fill={THREAD} stroke={THREAD_EDGE} strokeWidth="0.7" />
      <path d="M-3.4 -1.2 Q0 -3 3.4 -1.2 M-3.8 0.6 Q0 -1.4 3.8 0.6 M-3 2.2 Q0 0.4 3 2.2" fill="none" stroke={THREAD_EDGE} strokeWidth="0.55" strokeLinecap="round" />
    </g>
  )
}

/** そめる えき の バケツ。まだ つかわない(糸は 白い まま) */
function DyeBucket({ t }: SceneProps) {
  const pop = span(t, 0.5, 1.0, backOut)
  if (pop <= 0) return null
  return (
    <Layer scale={pop} origin={[100, 97]}>
      <Bucket x={100} y={93} width={11} water />
      <ellipse cx="100" cy="87.8" rx="4.6" ry="1.1" fill="#e07ab0" />
    </Layer>
  )
}

/** 子の ばしょ と かっこう。1か所 だけで 描く */
function kidAt(t: number): Placement & { readonly face: Expression } {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  // たばを かかえる(てまえ の 左うで を まえへ まげる)
  const carry = { swing: 40, bend: 70 }
  const reach = span(t, REACH, HOOK, easeInOut)
  const lower = span(t, HOOK + 0.1, HOOK + 0.8, easeInOut)
  const up = mixLimb(mixLimb(carry, { to: HOOK_POINT }, reach), { swing: 4, bend: 8 }, lower)
  const happy = span(t, DRY_END - 0.8, DRY_END, easeOut)
  const pose = t < WALK_END ? { ...w.pose, leftArm: carry } : { ...w.pose, leftArm: up, rightArm: mixLimb({ swing: 4, bend: 8 }, { swing: -20, bend: 30 }, happy), head: -10 * reach * (1 - lower) }
  const face: Expression = t < REACH ? 'normal' : t < HOOK + 0.1 ? 'strain' : t < DRY_END - 0.8 ? 'smile' : 'joy'
  return { ...w, y: GROUND, pose, face }
}

/** ぬれた 糸から しずくが ぽたぽた(かわくと とまる) */
function Drips({ t }: SceneProps) {
  const show = during(t, DROP + 0.8, DRY_END, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.water}>
      {[
        { x: 25, top: 88, off: 0 },
        { x: 82, top: 88, off: 0.45 },
        { x: 54.5, top: 92, off: 0.8 },
      ].map((d) => {
        const p = (((t + d.off) % 0.9) + 0.9) % 0.9 / 0.9
        return <path key={d.x} d="M0 -2 Q1.6 0.6 0 1.6 Q-1.6 0.6 0 -2 Z" transform={`translate(${d.x} ${d.top + p * (GROUND + 1 - d.top)})`} opacity={1 - p * 0.6} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <DyeBucket t={t} />
        <Rack t={t} />
        <Thread t={t} />
        <Layer opacity={span(t, WALK_START - 0.6, WALK_START - 0.3)}>
          <Person {...kid} look={LOOKS.girl} />
          <Skein t={t} hand={hand} />
          <Sweat t={t} x={kid.x - 5} y={GROUND - KID_HEIGHT - 2} show={during(t, REACH + 0.2, HOOK + 0.1, 0.15)} />
        </Layer>
        <Drips t={t} />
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
    { at: 0, label: '木の ほしざお が できる', sound: 'pop' },
    { at: WALK_START, label: '白い 糸を かかえた 子が くる' },
    { at: HOOK, label: 'よこ木に かける', sound: 'pop' },
    { at: DROP, label: '糸が すとんと たれる' },
    { at: DRY_END - 0.8, label: 'そめないで ほして、にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '素 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
