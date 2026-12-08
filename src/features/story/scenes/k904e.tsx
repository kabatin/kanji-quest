/*
 * 過(すぎる): とっきゅう列車が、ちいさな駅を とまらずに びゅうんと 通りすぎる。
 *
 * ほね(画と絵の対応)
 *   咼(1〜9画目)  … 通りすぎる 電車の 車体(6画目の 大きな わく が 車体、7〜9画目の 小さな わく が まど)
 *   ⻌(10〜12画目) … 線路と ホーム(12画目の ながい よこ線 が ホームの ふち。10・11画目は 絵に 作らず、字が 書く)
 *   (電車は はやく 走りぬけるので、字に なる ときは 車体が だいたい 6画目の あたりを 通る)
 *
 * ながれ
 *   子が ホームへ あるいてくる → 線路の ほうを むいて 待つ → ごごご…と 音が して「はっ」
 *   → とっきゅうが びゅうんと はしりぬけ、かみが ふわっと なびく(子は びっくり)
 *   → 行ってしまった 電車に 手を ふる(うれしい)→ ほね が ひかって、絵が うすくなり、字「過」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, House, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '過'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
/** ホームに ついて、線路の ほうを むく */
const ARRIVE = 1.8
/** 音が して「はっ」 */
const HEAR = 2.2
/** とっきゅうが 走りぬける(とちゅう まで) */
const TRAIN = 2.6
const GONE = 4.1
/** 行ってしまった 電車に 手を ふる */
const WAVE = 4.5
const INK = 6.2
const DONE = 9.0
const DURATION = 9.7

/** ホームの 上の 子の 足もと(奥行きの 高さ) */
const FEET = 96
const CHILD_X = 48
/** 線路(とおい がわ)の レールの 高さ。車体の 下 */
const RAIL = 78.6
/** 車体の 上と 下(6画目の わく に 近い 高さ) */
const CAR_TOP = 47
const CAR_BOTTOM = 77
/** 1りょうの 長さ と すきま。先頭が 右 */
const CAR_LEN = 34
const CAR_GAP = 2
const CARS = 3

const TRAIN_WHITE = '#f4f6f8'
const TRAIN_BLUE = '#3b82d6'
const TRAIN_GLASS = '#a9d8f5'
const BALLAST = '#a89f92'
const PLATFORM_TOP = '#ddd6c8'
const PLATFORM_FRONT = '#b9b0a0'
const EDGE_YELLOW = '#f5c542'

/** 先頭の 位置(x)。とちゅうで 止まらず、同じ はやさ で 走りぬける */
function trainHead(t: number): number {
  return mix(t, TRAIN, GONE, -10, 225)
}

/** 先頭(右はし)を x に おいた 1りょう。まど と 青い すじ */
function Car({ x, nose }: { readonly x: number; readonly nose: boolean }) {
  const left = x - CAR_LEN
  const w = CAR_LEN
  const h = CAR_BOTTOM - CAR_TOP
  const bodyPath = nose
    ? `M${left} ${CAR_BOTTOM} L${left} ${CAR_TOP + 4} Q${left} ${CAR_TOP} ${left + 4} ${CAR_TOP} L${x - 12} ${CAR_TOP} Q${x - 4} ${CAR_TOP + 1} ${x + 3} ${CAR_TOP + 12} Q${x + 6} ${CAR_TOP + 18} ${x + 6} ${CAR_BOTTOM} Z`
    : `M${left} ${CAR_BOTTOM} L${left} ${CAR_TOP + 4} Q${left} ${CAR_TOP} ${left + 4} ${CAR_TOP} L${x - 4} ${CAR_TOP} Q${x} ${CAR_TOP} ${x} ${CAR_TOP + 4} L${x} ${CAR_BOTTOM} Z`
  const windows = nose ? [0.07, 0.3, 0.53] : [0.07, 0.3, 0.53, 0.76]
  return (
    <g>
      <path d={bodyPath} fill={TRAIN_WHITE} />
      <rect x={left} y={CAR_TOP + h * 0.62} width={nose ? w + 6 : w} height={h * 0.12} fill={TRAIN_BLUE} />
      <rect x={left} y={CAR_BOTTOM - 3} width={nose ? w + 6 : w} height="3" fill="#6b7686" />
      {windows.map((k) => (
        <rect key={k} x={left + w * k} y={CAR_TOP + 5} width={w * 0.17} height={h * 0.3} rx="1.2" fill={TRAIN_GLASS} />
      ))}
      {nose && <path d={`M${x - 8} ${CAR_TOP + 5} Q${x - 1} ${CAR_TOP + 6} ${x + 2} ${CAR_TOP + 14} L${x - 8} ${CAR_TOP + 14} Z`} fill={TRAIN_GLASS} />}
      {nose && <circle cx={x + 3.6} cy={CAR_BOTTOM - 7} r="1.3" fill="#ffe27a" />}
      <g fill="#4a4f5a">
        <circle cx={left + 7} cy={CAR_BOTTOM + 0.6} r="2" />
        <circle cx={x - 7} cy={CAR_BOTTOM + 0.6} r="2" />
      </g>
    </g>
  )
}

/** とっきゅう列車。うしろに はやさ を しめす すじ */
function Train({ t }: SceneProps) {
  const head = trainHead(t)
  if (t < TRAIN - 0.05 || t > GONE + 0.1) return null
  const cars = Array.from({ length: CARS }, (_, i) => head - i * (CAR_LEN + CAR_GAP))
  const tail = cars[CARS - 1] - CAR_LEN
  return (
    <>
      {cars.map((x, i) => (
        <Car key={i} x={x} nose={i === 0} />
      ))}
      {/* はやさ の すじ */}
      <g stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.8">
        {[54, 62, 70].map((y, i) => (
          <path key={y} d={`M${tail - 4 - i * 3} ${y} h${-14 - i * 4}`} />
        ))}
      </g>
    </>
  )
}

/** 線路(とおい がわ)と ホーム(てまえ)。12画目は ホームの ふち の よこ線 */
function Station({ t }: SceneProps) {
  const rise = span(t, 0, 0.5, backOut)
  return (
    <>
      <rect x="-2" y="74" width="113" height="17" fill={BALLAST} />
      <rect x="-2" y={RAIL - 1} width="113" height="1.6" fill="#6b7686" />
      <g fill="#7b6a58">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <rect key={i} x={i * 10 - 2} y={RAIL + 0.6} width="5" height="2.2" rx="0.6" />
        ))}
      </g>
      <rect x="-2" y="88" width="113" height="12" fill={PLATFORM_TOP} />
      <rect x="-2" y="88" width="113" height="2" fill={EDGE_YELLOW} />
      <rect x="-2" y="98" width="113" height="3" fill={PLATFORM_FRONT} />
      <House x={96} y={94} width={13} grow={rise} wall="#fde7c8" roof="#c7524a" light={0} />
    </>
  )
}

/** 子の 場所と かっこう。あるいてくる → 線路を 見る → びっくり → 見おくる */
function childAt(t: number) {
  const walking = walk(t, { from: -14, to: CHILD_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: 44, step: 13 })
  const toTrack = turnAround(t, ARRIVE, 'right', 'left')
  const toGoodbye = turnAround(t, GONE + 0.15, 'left', 'right')
  const turn = t < GONE + 0.15 ? toTrack : toGoodbye
  const moving = t < ARRIVE
  // かぜ の ちから:電車が 通る あいだ、かみ と からだ が ゆれる
  const wind = during(t, TRAIN + 0.3, GONE + 0.2, 0.25)
  const lookWave = span(t, WAVE, WAVE + 0.35, easeOut) * (1 - span(t, WAVE + 1.4, WAVE + 1.8))
  const waving = { swing: 118 * lookWave + 6 * (1 - lookWave), bend: 12 + wave(t, 0.42) * 14 * lookWave }
  const guard = mixLimb({ swing: 4, bend: 8 }, { swing: -25, bend: 25 }, wind)
  const pose = moving
    ? { ...walking.pose }
    : { leftArm: t >= WAVE ? waving : { swing: 6 + wind * 6, bend: 8 }, rightArm: guard, torso: -wind * 5 + 0, head: wind * -4 }
  const face: Expression = t < HEAR ? 'normal' : t < GONE ? 'surprised' : t < WAVE ? 'normal' : 'joy'
  return { ...walking, ...(moving ? {} : turn), y: FEET, pose, face, hairSway: wave(t, 0.18) * 18 * wind }
}

/** 電車の かぜで、ちいさな 葉が 1まい ふきとばされる */
function BlownLeaf({ t }: SceneProps) {
  const p = span(t, TRAIN + 0.5, GONE + 0.3)
  if (p <= 0 || p >= 1) return null
  const x = 20 + p * 95
  const y = 84 - Math.sin(p * Math.PI) * 22 + Math.sin(p * 14) * 2
  return <path d="M0 -2.6 Q2.4 0 0 2.6 Q-2.4 0 0 -2.6 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${y}) rotate(${p * 540})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const child = childAt(t)
  const head = personRig({ x: CHILD_X, y: FEET, build: 'child', height: 44, facing: 'left' }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[]} />
        <Station t={t} />
        <Train t={t} />
        <BlownLeaf t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...child} build="child" height={44} look={LOOKS.girl} />
        </Layer>
        <Notice x={head[0]} y={head[1] - 2} r={5} show={during(t, HEAR, TRAIN + 0.4, 0.15)} dir={-1} />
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
    { at: 0, label: 'ちいさな 駅', sound: 'pop' },
    { at: WALK_FROM, label: '子が ホームへ あるいてくる' },
    { at: HEAR, label: 'ごごご…と 音が する', sound: 'pop' },
    { at: TRAIN, label: 'とっきゅうが びゅうんと 通りすぎる', sound: 'stroke' },
    { at: WAVE, label: '行ってしまった 電車に 手を ふる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '過 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
