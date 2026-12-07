/*
 * 井(いど): 木を 組んだ いどの わく。上から 見た 形。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … いどの わくの、おくがわの 木(上から 見ると 上の よこ棒)
 *   2画目(一)  … いどの わくの、てまえがわの 木(よこ棒)
 *   3画目(ノ)  … 左がわの 木(下の だんの 木。上から 見ると たて棒)
 *   4画目(丨)  … 右がわの 木(たて棒)
 *   まんなかの 四角 … 水の はいった あな
 *
 * ながれ
 *   のどが かわいた 子が あるいてくる → いどを みつけて ロープを つかむ
 *   → つるべを おろして 水を くみあげる → ごくごく、うれしい
 *   → 「上から 見ると?」 わくの 木が ひらいて 井の 形になる → ほね が ひかり、絵が うすくなって 字「井」が のこる
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '井'

/** くぎり の時間(秒) */
const ARRIVE = 1.9
const GRAB = 2.5
const LOWER = 2.9
const BOTTOM = 3.8
const LIFT = 4.0
const UP = 5.0
const MORPH0 = 5.6
const MORPH1 = 7.0
const INK = 7.0
const DONE = 10.0
const DURATION = 10.9

const GROUND = 96
const HEIGHT = 44
/** 子が とまる x(こし) */
const KID_X = 52
/** ロープを にぎる 手の 場所 */
const HAND: readonly [number, number] = [72, 64]
/** つるべ の x と、あたまが 見える 高さ(ふち の 上) */
const BUCKET_X = 81
const BUCKET_REST = 66
const BUCKET_DEEP = 73

type Pt = readonly [number, number]
interface Log {
  readonly from: readonly [Pt, Pt]
  readonly to: readonly [Pt, Pt]
}
/** 横から 見た わく → 上から 見た 字の 画。てまえ と おく の 木 は 同じ 場所 に かさなって いた */
const LOGS: Record<'back' | 'front' | 'left' | 'right', Log> = {
  back: { from: [[70, 76], [96, 76]], to: [[23.5, 36.9], [87.3, 32.6]] },
  front: { from: [[70, 76], [96, 76]], to: [[14.3, 63], [96, 59]] },
  left: { from: [[71, 84], [71, 84]], to: [[40.5, 17], [26, 94]] },
  right: { from: [[95, 84], [95, 84]], to: [[66.8, 11.3], [67.8, 100.7]] },
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/** 木 1本。横から 見ると みじかい(はじ の 輪 が 見える)、上から 見ると 長い */
function Timber({ log, k, grain }: { readonly log: Log; readonly k: number; readonly grain?: boolean }) {
  const [a0, a1] = log.from
  const [b0, b1] = log.to
  const x0 = lerp(a0[0], b0[0], k)
  const y0 = lerp(a0[1], b0[1], k)
  const x1 = lerp(a1[0], b1[0], k)
  const y1 = lerp(a1[1], b1[1], k)
  const w = lerp(8, 6.4, k)
  return (
    <>
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={PALETTE.barkDark} strokeWidth={w} strokeLinecap="round" />
      <line x1={x0} y1={y0 - 0.7} x2={x1} y2={y1 - 0.7} stroke={PALETTE.bark} strokeWidth={Math.max(0.1, w - 2.2)} strokeLinecap="round" />
      {grain && (
        <g opacity={1 - span(k, 0, 0.25)}>
          <circle cx={x0} cy={y0} r="2.6" fill="#d9b48a" />
          <circle cx={x0} cy={y0} r="1.3" fill="none" stroke="#b98a5c" strokeWidth="0.5" />
        </g>
      )}
    </>
  )
}

/** 子の 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'sad' | 'worried' | 'surprised' | 'smile' | 'joy' } {
  const walking = walk(t, { from: -22, to: KID_X, start: 0.5, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 14 })
  const grab = span(t, ARRIVE + 0.1, GRAB, easeInOut)
  // ロープを おろす ときは すこし のりだし、ひきあげる ときは うしろへ ひく
  const pull = Math.sin(span(t, LIFT, UP) * Math.PI)
  const lowering = Math.sin(span(t, LOWER, BOTTOM) * Math.PI)
  const hand: Pt = [HAND[0] - pull * 3 + lowering * 1, HAND[1] + pull * 2]
  const idle: PersonPose = { leftArm: mixLimb({ swing: 6, bend: 10 }, { to: hand }, grab), rightArm: { swing: 8 + grab * 8, bend: 14 }, torso: 4 + lowering * 5 - pull * 4, head: t > ARRIVE ? 4 : 8 }
  const pose = t < ARRIVE ? { ...walking.pose, torso: 5, head: 8 } : idle
  const face = t < ARRIVE ? 'sad' : t < GRAB ? 'surprised' : t < UP - 0.2 ? 'worried' : t < UP + 0.4 ? 'smile' : 'joy'
  return { ...walking, y: GROUND, pose, face }
}

/** つるべ(木の おけ)と ロープ。ふち の うしろ に 沈むと 見えなくなる */
function Bucket({ y, water, wob }: { readonly y: number; readonly water: number; readonly wob: number }) {
  return (
    <g transform={`translate(${BUCKET_X + wob} ${y})`}>
      <path d="M-3.6 0 L3.6 0 L3 6.4 Q0 7.2 -3 6.4 Z" fill={PALETTE.bark} />
      <rect x="-3.6" y="1.6" width="7.2" height="0.9" fill={PALETTE.barkDark} />
      <rect x="-3.4" y="4.2" width="6.8" height="0.9" fill={PALETTE.barkDark} />
      <ellipse cx="0" cy="0.2" rx="3.4" ry="0.9" fill={water > 0 ? PALETTE.water : PALETTE.barkDark} />
      <path d="M-3.4 0 Q0 -4.4 3.4 0" fill="none" stroke="#5b4a3a" strokeWidth="0.5" />
    </g>
  )
}

/** くみあげた とき、つるべ から こぼれる しずく */
function Drops({ t }: { readonly t: number }) {
  const show = during(t, UP - 0.5, UP + 0.6, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.water}>
      {[0, 0.4].map((offset, i) => {
        const p = (((t + offset) % 0.8) + 0.8) % 0.8 / 0.8
        return <ellipse key={offset} cx={BUCKET_X - 1.6 + i * 3.2} cy={77 + p * 6} rx="0.7" ry="1" opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const k = span(t, MORPH0, MORPH1, easeInOut)
  // 絵の ほか(背景・子・つるべ)は、わくが ひらく ころに きえる
  const scenery = 1 - span(t, MORPH0, MORPH0 + 0.7)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: HEIGHT })
  const head = rig.world.head
  const handEnd = rig.world.arms.left.end

  // つるべ: ふちの 上 → おりる → みずを くんで あがる
  const drop = span(t, LOWER, BOTTOM, easeIn)
  const rise = span(t, LIFT, UP, easeOut)
  const bucketY = lerp(BUCKET_REST, BUCKET_DEEP, drop) - rise * (BUCKET_DEEP - 62)
  const water = rise > 0.2 ? 1 : 0
  const wob = Math.sin(span(t, BOTTOM, LIFT) * Math.PI) * 0.8 + wave(t, 0.6) * 0.15 * rise
  const grabbed = span(t, ARRIVE + 0.1, GRAB)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06

  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={scenery}>
          <Backdrop t={t} />
          <ellipse cx="83" cy="97.4" rx="21" ry="2.4" fill="#000000" opacity="0.1" />
          {/* いどの 土台の 石 */}
          <rect x="66" y="88" width="34" height="8.6" rx="2.2" fill="#a8a39a" />
          <path d="M66 91 h34 M76 88 v3 M88 91 v5.6" stroke="#8d887f" strokeWidth="0.6" fill="none" />
        </Layer>
        {/* 上から 見た とき の 水の あな */}
        <rect x="41.5" y="37" width="25" height="23" rx="2.5" fill={PALETTE.water} opacity={span(k, 0.55, 1)} />
        <Timber log={LOGS.back} k={k} />
        <Timber log={LOGS.left} k={k} grain />
        <Timber log={LOGS.right} k={k} grain />
        {/* つるべ と ロープ は てまえの 木の うしろ */}
        <Layer opacity={scenery}>
          {grabbed > 0 && <line x1={handEnd[0]} y1={handEnd[1]} x2={BUCKET_X + wob} y2={bucketY} stroke="#c9a36a" strokeWidth="0.8" strokeLinecap="round" />}
          <Bucket y={bucketY} water={water} wob={wob} />
          <Drops t={t} />
        </Layer>
        <Timber log={LOGS.front} k={k} />
        <Layer opacity={scenery}>
          <Person {...kid} build="child" height={HEIGHT} look={LOOKS.girl} />
          <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, 0.7, ARRIVE, 0.2)} />
          <Notice x={head[0]} y={head[1]} r={5} show={during(t, ARRIVE, GRAB + 0.2, 0.15)} dir={1} />
          <Hearts t={t} x={head[0] + 6} y={head[1] - 5} show={during(t, UP + 0.2, MORPH0 + 0.2, 0.2)} />
        </Layer>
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
    { at: 0, label: 'のどが かわいた 子が あるいてくる', sound: 'pop' },
    { at: ARRIVE, label: 'いどを みつけた' },
    { at: LOWER, label: 'つるべを おろして 水を くむ', sound: 'pop' },
    { at: UP, label: '水が くめた。ごくごく' },
    { at: MORPH0, label: '上から 見ると、木の わくが 井の 形' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '井 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
