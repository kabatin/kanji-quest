/*
 * 全(まったく・ぜんぶ): 人が りょううでを ひろげて、たからの 玉を まるごと まもる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … あたまの てっぺんから、画面の ひだりへ ひろげた うで(人の 右うで)
 *   2画目(乀)   … あたまの てっぺんから、画面の みぎへ ひろげた うで(人の 左うで)
 *                   (人 = 1・2画目。うでを 手の さきへ いっぱいに ひろげた しゅんかん だけ 重なる)
 *   3画目(一)   … 玉の いちばん上の たいらな 面
 *   4画目(丨)   … 玉の まんなかの すじ(下の とがった ところまで)
 *   5画目(一)   … 玉の いちばん ひろい ところ(ふち)
 *   6画目(一)   … 玉を のせた 石の だい
 *                   (王 = 3〜6画目。たからの 玉 と その だい)
 *
 * ながれ
 *   石の だい の上に、大きな 玉が ぽん と あらわれて ひかる
 *   → 男の人が にこにこ あるいてきて、玉の うしろに 立ち、うれしそうに 見つめる
 *   → ひかる ものが すきな カラスが とんできて、玉を ねらう(人は「はっ」)
 *   → 人は とっさに りょううでを いっぱいに ひろげて、玉を まもる(カラスは にげていく)
 *   → ほっと する → ほね が ひかって、絵が うすくなり、字「全」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Notice, LOOKS, mixLimb, Person, personRig, Sigh, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '全'

/** くぎり の時間(秒) */
const WALK = 0.9
const TURN = 2.4
/** カラスが あらわれる・玉に ちかづく */
const CROW = 3.3
const NOTICE = 3.7
/** うでを ひろげはじめる・ひろげきる */
const GUARD = 4.1
const WIDE = 4.7
const FLEE = 4.7
const RELIEF = 5.9
const INK = 6.6
const DONE = 9.8
const DURATION = 10.4

const CX = 52
/** 人の 足もと。石の だい の うしろ(だい の 下の ほうが 足を かくす) */
const BEHIND = 90
const HEIGHT = 78

/** 玉の かたち(3画目 = 上の面、5画目 = ふち、4画目 = まんなかの すじ) */
const GEM_TOP = 52
const GEM_EDGE = 71
const GEM_TIP = 89
const GEM_COLOR = '#79d3e8'
const GEM_DARK = '#4aa9cf'
const GEM_LIGHT = '#c9f3fb'
const STONE = '#b9b3a6'
const STONE_DARK = '#9a9488'
const CROW_BODY = '#2f3340'
const CROW_DARK = '#1c1f28'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** ひろげた うでの 手さき(1・2画目の おわり) */
const HAND_RIGHT: Pt = [14, 59]
const HAND_LEFT: Pt = [93, 54]
/** にこにこ みている ときの うで(ぶらんと さげて、すこし 外へ) */
const IDLE: Limb = { swing: 10, bend: 12 }
/** 玉を みて「わあ」と ひらく うで */
const AWE: Limb = { swing: 28, bend: 40 }

function Gem({ t }: SceneProps) {
  // ぽん と あらわれて、ゆっくり いきを するように 光る
  const pop = span(t, 0.1, 0.75, backOut)
  return (
    <Layer scale={pop} origin={[CX, 90]}>
      <ellipse cx={CX} cy="96.2" rx={32 * pop} ry="2.4" fill="#000000" opacity="0.1" />
      {/* 下がわ(とがった ところ) → 上がわ(ひろい 面) */}
      <path d={`M26 ${GEM_EDGE} H78 L${CX} ${GEM_TIP} Z`} fill={GEM_DARK} />
      <path d={`M34 ${GEM_TOP} H70 L78 ${GEM_EDGE} H26 Z`} fill={GEM_COLOR} />
      <path d={`M34 ${GEM_TOP} H44 L38 ${GEM_EDGE} H26 Z`} fill={GEM_LIGHT} opacity="0.55" />
      <path d={`M60 ${GEM_TOP} H70 L78 ${GEM_EDGE} H66 Z`} fill={GEM_DARK} opacity="0.25" />
      <rect x="34" y={GEM_TOP - 1} width="36" height="2" rx="1" fill={GEM_LIGHT} />
    </Layer>
  )
}

/** 玉の まわりの ひかり(人の うしろ。ゆっくり いきを するように 光る) */
function GemGlow({ t }: SceneProps) {
  const shine = 0.5 + 0.5 * wave(t, 2.2)
  const pop = span(t, 0.1, 0.75, backOut)
  return <circle cx={CX} cy="70" r={Math.max(0, (24 + shine * 3) * pop)} fill={GEM_LIGHT} opacity={0.3 + shine * 0.15} />
}

/** 玉を のせた 石の だい(6画目) */
function Stone({ t }: SceneProps) {
  const rise = span(t, 0, 0.5, backOut)
  return (
    <Layer scaleX={0.7 + 0.3 * rise} scaleY={rise} origin={[CX, 96]} opacity={span(t, 0, 0.15)}>
      <rect x="21" y="89" width="62" height="7" rx="2.4" fill={STONE} />
      <rect x="21" y="93.2" width="62" height="2.8" rx="1.4" fill={STONE_DARK} />
    </Layer>
  )
}

/** 玉の きらり。ちいさな 十字の ひかりが かわるがわる ひかる */
function Glints({ t }: SceneProps) {
  const spots: readonly (readonly [number, number, number])[] = [[40, 60, 0], [64, 66, 0.7], [50, 78, 1.4]]
  return (
    <>
      {spots.map(([x, y, phase]) => {
        const s = Math.max(0, wave(t - phase, 1.9)) * span(t, 0.8, 1.1)
        if (s <= 0.02) return null
        const r = 3.4 * s
        return <path key={x} d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} fill="#ffffff" opacity={0.9} />
      })}
    </>
  )
}

/** カラス: ひかる ものが すき。玉を ねらって とんできて、人に おどされて にげる */
function Crow({ t }: SceneProps) {
  const come = span(t, CROW, GUARD + 0.1, easeOut)
  const leave = span(t, FLEE, RELIEF - 0.3, easeInOut)
  if (come <= 0 || leave >= 1) return null
  const flying = true
  // とんでくる: 右うえ → 玉の うえ。にげる: 右うえへ
  const x = leave > 0 ? lerp(80, 128, leave) : lerp(122, 80, come)
  const y = leave > 0 ? lerp(38, -8, leave) : lerp(6, 38, come) - Math.sin(come * Math.PI) * 6
  // ねらっている あいだ(ちかづいた あと)は その場で ぱたぱた
  const hover = leave > 0 ? 0 : Math.sin(Math.max(0, come - 0.7) * 8) * 1.2
  return <Bird x={x} y={y + hover} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} size={1.45} color={CROW_BODY} dark={CROW_DARK} />
}

/** 人の 場所と かっこう */
function manAt(t: number): PersonProps {
  const walking = walk(t, { from: -26, to: CX, start: WALK, end: TURN - 0.05, build: 'adult', height: HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'front')
  // うでを ひろげる: ぶらんと → わあ → はっ → ばっと ひろげる
  const awe = span(t, TURN + 0.2, TURN + 0.6, easeOut)
  const spread = span(t, GUARD, WIDE, easeOut)
  const rest = mixLimb(IDLE, AWE, awe)
  const wide = (to: Pt): Limb => ({ to })
  const rightArm = mixLimb(rest, wide(HAND_RIGHT), spread)
  const leftArm = mixLimb(rest, wide(HAND_LEFT), spread)
  const startled = t >= NOTICE && t < GUARD
  const face = t >= RELIEF ? 'joy' : t >= GUARD ? 'angry' : startled ? 'surprised' : 'joy'
  const jump = Math.sin(span(t, NOTICE, NOTICE + 0.3) * Math.PI) * 2.2
  return {
    ...walking,
    ...(t < TURN ? {} : turn),
    y: BEHIND,
    face: t < WALK + 0.9 ? 'smile' : face,
    // はじめは 玉を 見る。カラスが 来たら そちら(画面の 右)、ひろげたら 玉の ほうへ もどる
    gaze: mix(t, NOTICE - 0.1, NOTICE + 0.15, 0, 0.8) * (1 - span(t, RELIEF - 0.2, RELIEF + 0.2)),
    gazeY: t < NOTICE ? 0.8 : t < FLEE + 0.8 ? -0.3 : 0.6,
    lift: jump,
    opacity: span(t, WALK - 0.1, WALK + 0.1),
    look: { ...LOOKS.man },
    pose: t < TURN ? { ...walking.pose, head: 3 } : { torso: 0, head: t < NOTICE ? 6 : -2, rightArm, leftArm },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const man = manAt(t)
  const head = personRig(man).world.head
  const headR = personRig(man).body.headR * personRig(man).scale
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <GemGlow t={t} />
        <Person {...man} />
        {/* 人は 玉と だい の うしろ(足もとは だい で かくれる) */}
        <Stone t={t} />
        <Gem t={t} />
        <Glints t={t} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, GUARD + 0.1, 0.12)} dir={1} />
        <Crow t={t} />
        <Sigh x={head[0] - headR - 1} y={head[1] + 3} p={span(t, RELIEF, RELIEF + 0.8, easeOut)} show={during(t, RELIEF, RELIEF + 0.8, 0.2)} />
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
    { at: 0, label: '石の だい の 上に、たからの 玉が あらわれる', sound: 'pop' },
    { at: WALK, label: '人が にこにこ あるいてくる' },
    { at: CROW, label: 'ひかる ものが すきな カラスが 玉を ねらう', sound: 'pop' },
    { at: GUARD, label: '人は りょううでを ひろげて 玉を まもる' },
    { at: RELIEF, label: 'ほっと する。ぜんぶ まもれた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '全 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
