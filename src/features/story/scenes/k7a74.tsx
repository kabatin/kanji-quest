/*
 * 穴(あな): 冬ごもりの くまが、山の どうくつの 穴に のそのそ はいる。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … 山の てっぺんに たつ 小さな もみの木の みき
 *   2画目(ノ)  … 山の 左がわの ふち
 *   3画目(乙)  … 山の 上の ふち(やね の ように ひろがる いわ)
 *   4・5画目   … どうくつの 口の 左右の ふち(下へ むかって ハの字に ひらく)。くまは この あいだに はいる
 *
 * ながれ
 *   山と もみの木が あらわれる → ゆきが ちらつく中、さむくて おなかの すいた くまが とぼとぼ あるいてくる
 *   → 白い いきを ついて、あたたかそうな 穴を みつける(はっ)→ のそのそ 穴の 中へ はいる
 *   → まるく なって ぐうぐう とうみん → ほね が ひかって、絵が うすくなり、字「穴」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixColor, Notice, PALETTE, PineTree, Sigh, Snowfall } from '../sceneFigures'

const CHAR = '穴'

/** くぎり の時間(秒) */
const ENTER = 1.0
const ARRIVE = 4.8
const LIE = 5.0
const INK = 8.0
const DONE = 10.4
const DURATION = 11.2

const GROUND = 95
/** くまが あるく はじまり と とまる ところ(こし の x) */
const START_X = 108
const STOP_X = 54
/** 穴の 口 に はいる(うす暗く なる)x の はんい */
const MOUTH_OUT = 92
const MOUTH_IN = 74

/** くま の 色 */
const FUR = '#a8734a'
const FUR_DARK = '#82552f'
const FUR_LIGHT = '#e0bb8e'
const NOSE = '#3a2a24'
/** どうくつの 中の 色 */
const ROCK = '#b3a79a'
const ROCK_SHADE = '#968a7d'
const CAVE = '#3d3030'
const CAVE_DEEP = '#2a2022'
const CAVE_FLOOR = '#5f4a3b'
/** くらがり で くまの 色が しずむ 色 */
const SHADOW = '#2b2230'

/** 山(いわ)と どうくつ。ここが 字の 1〜5画目 の 「からだ」 */
function Mountain({ t }: SceneProps) {
  const rise = Math.max(0, backOut(span(t, 0, 0.8)))
  const open = span(t, 0.6, 1.3)
  return (
    <Layer scaleY={rise} origin={[55, 98]}>
      {/* 山の かたまり。上の ふち が 3画目、左の ふち が 2画目 */}
      <path d="M6 98 L14 70 Q17 52 19.5 38 Q20 31 27 31 C44 29 66 27 82 26.5 Q89 26.5 89 33 Q90 50 96 70 L103 98 Z" fill={ROCK} />
      {/* かげ(右がわ だけ ひとだん くらく) */}
      <path d="M89 33 Q90 50 96 70 L103 98 L93 98 Q90 70 86 52 Q85 40 89 33 Z" fill={ROCK_SHADE} />
      <ellipse cx="31" cy="44" rx="4.2" ry="2.4" fill={ROCK_SHADE} opacity="0.55" />
      <ellipse cx="72" cy="40" rx="5" ry="2.6" fill={ROCK_SHADE} opacity="0.55" />
      <ellipse cx="98" cy="88" rx="2.6" ry="1.8" fill={ROCK_SHADE} />
      {/* どうくつの 口: 4画目 と 5画目 が ふち */}
      <g opacity={open}>
        <path d="M39.7 56.2 C42 50 46 45 52 44.5 C64 48 80 74 92 96 L14 96 L16 89.5 C22 82 34 68 39.7 56.2 Z" fill={CAVE} />
        <path d="M45 62 C48 55 51 52 54 52 C62 56 72 74 78 96 L26 96 C32 84 40 72 45 62 Z" fill={CAVE_DEEP} />
        <path d="M14 96 L92 96 L94 98 L12 98 Z" fill={CAVE_FLOOR} />
      </g>
    </Layer>
  )
}

/** 山の てっぺんの もみの木。みき が 1画目 */
function Fir({ t }: SceneProps) {
  const grow = span(t, 0.3, 1.0)
  const sway = wave(t, 3.2) * 1.2
  const snow = span(t, 1.2, 4.5)
  return (
    <>
      <Layer scaleY={grow} origin={[52, 28.6]}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={3.4} />
      </Layer>
      <PineTree x={52} y={24} height={24} grow={grow} sway={sway} />
      {/* つもった ゆき */}
      <g opacity={snow * grow} fill="#ffffff">
        <path d="M52 1.5 Q49.6 5 47.2 6.8 Q52 5.6 56.8 6.8 Q54.4 5 52 1.5 Z" />
        <path d="M52 8 Q47 11.4 43.6 13.4 Q52 11.8 60.4 13.4 Q57 11.4 52 8 Z" />
      </g>
    </>
  )
}

/** くまの 一歩ごとの 足どり と 体 の かっこう */
interface BearPose {
  /** こし(体の まんなか)の x と 地面の y */
  readonly x: number
  readonly y: number
  /** あるきの 位相(ラジアン) と 足の ふり の 大きさ(0〜1) */
  readonly phase: number
  readonly amp: number
  /** まるく ふせる 度合い(0〜1) */
  readonly lie: number
  /** あたまを さげる 度合い(0〜1) */
  readonly droop: number
  readonly face: 'sad' | 'normal' | 'smile' | 'closed'
  /** くらがりで しずむ 度合い(0〜1) */
  readonly dark: number
}

/** 横むき(左むき)の くま。4本足で あるき、まるく なって ねむる */
function Bear({ x, y, phase, amp, lie, droop, face, dark }: BearPose) {
  const tone = (c: string) => mixColor(c, SHADOW, dark * 0.5)
  const bodyY = mix(lie, 0, 1, -12, -6.6)
  const hipY = bodyY + 2
  // 足: てまえ(左がわ)の ぜんそく と、むこうの 足 は 逆の 位相
  const leg = (hx: number, ph: number, color: string) => {
    const swing = Math.sin(ph) * 4.5 * amp * (1 - lie)
    const lift = Math.max(0, Math.cos(ph)) * 2.4 * amp * (1 - lie)
    return <line x1={hx} y1={hipY} x2={hx + swing} y2={-2.2 - lift} stroke={color} strokeWidth="4.4" strokeLinecap="round" />
  }
  const headX = -12.5 + lie * 1.5
  const headY = -15.5 + droop * 3.2 + lie * 8
  const eyeX = headX - 3.3
  const eyeY = headY - 1.2
  return (
    <g transform={`translate(${x} ${y}) scale(1.2)`}>
      <ellipse cx="0" cy="0.3" rx={15 - lie * 1} ry="1.8" fill="#000000" opacity="0.12" />
      {/* むこうがわ の 足 */}
      {leg(-5, phase + Math.PI, tone(FUR_DARK))}
      {leg(9, phase, tone(FUR_DARK))}
      {/* しっぽ・からだ */}
      <circle cx="12.6" cy={bodyY - 1.6} r="2.6" fill={tone(FUR)} />
      <ellipse cx="0" cy={bodyY} rx={12.5 + lie} ry={mix(lie, 0, 1, 8.3, 7.2)} fill={tone(FUR)} />
      {/* てまえがわ の 足 */}
      {leg(-7.5, phase, tone(FUR))}
      {leg(7, phase + Math.PI, tone(FUR))}
      {/* あたま */}
      <circle cx={headX + 2.4} cy={headY - 4.8} r="2.4" fill={tone(FUR_DARK)} />
      <circle cx={headX} cy={headY} r="6.2" fill={tone(FUR)} />
      <ellipse cx={headX - 5.2} cy={headY + 2.3} rx="3.7" ry="2.8" fill={tone(FUR_LIGHT)} />
      <ellipse cx={headX - 8} cy={headY + 1.3} rx="1.4" ry="1.05" fill={NOSE} />
      {face === 'closed' ? (
        <path d={`M${eyeX - 1.2} ${eyeY} q1.2 1.3 2.4 0`} fill="none" stroke={NOSE} strokeWidth="0.8" strokeLinecap="round" />
      ) : (
        <circle cx={eyeX} cy={eyeY} r="0.95" fill={NOSE} />
      )}
      {face === 'sad' && <path d={`M${eyeX - 1.6} ${eyeY - 2.2} L${eyeX + 1.4} ${eyeY - 1.2}`} stroke={NOSE} strokeWidth="0.7" strokeLinecap="round" />}
      {(face === 'smile' || face === 'closed') && <path d={`M${headX - 7.4} ${headY + 3.6} q1.6 1.4 3.2 0`} fill="none" stroke={NOSE} strokeWidth="0.7" strokeLinecap="round" />}
      {face === 'sad' && <path d={`M${headX - 7.2} ${headY + 4.4} q1.5 -1.2 3 0`} fill="none" stroke={NOSE} strokeWidth="0.7" strokeLinecap="round" />}
      {/* ふせた とき、あごを のせる 前足 */}
      <ellipse cx={headX - 4.4} cy="-2.6" rx="4.4" ry="2.4" fill={tone(FUR)} opacity={lie} />
    </g>
  )
}

/** くまの うごき。ENTER〜ARRIVE で 右から 穴へ あるき、LIE で まるく なる */
function bearAt(t: number): BearPose {
  const prog = span(t, ENTER, ARRIVE, easeOut)
  const x = mix(prog, 0, 1, START_X, STOP_X)
  const amp = span(t, ENTER, ENTER + 0.4) * (1 - span(t, ARRIVE - 0.5, ARRIVE))
  const relief = span(t, 2.9, 3.5, easeOut)
  const lie = span(t, LIE, LIE + 0.8, easeInOut)
  const asleep = t >= LIE + 0.6
  return {
    x: x + (t < 2.9 ? wave(t, 0.14) * 0.3 : 0),
    y: GROUND,
    // 8 しゅうき で ちょうど 止まる
    phase: prog * 8 * Math.PI * 2,
    amp,
    lie,
    droop: 1 - relief,
    face: asleep ? 'closed' : t < 2.9 ? 'sad' : t < ARRIVE ? 'normal' : 'smile',
    dark: 1 - span(x, MOUTH_IN, MOUTH_OUT),
  }
}

/** ぐうぐう の「z」。あたまの 上から 左上へ のぼる */
function Snore({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, LIE + 0.9, INK + 0.1, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#c9d6ff" fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t - LIE + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={x - p * 12 + Math.sin(p * 7) * 1.3} y={y - p * 14} fontSize={4.2 + i * 1.3 + p * 2.2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const bear = bearAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // ゆき は はじめに ちらつき、くまが 穴に つくと やむ
  const snowShow = span(t, 0.3, 1.2) * (1 - span(t, ARRIVE, ARRIVE + 1))
  const mouthX = bear.x - 18
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={mix(t, 0.3, 1.8, 0, 0.7)} />
        <Mountain t={t} />
        <Fir t={t} />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.2)}>
          <Bear {...bear} />
          <Sigh x={mouthX} y={bear.y - 12} p={span(t, 1.8, 2.6, easeOut)} show={during(t, 1.8, 2.6, 0.2)} />
          <Notice x={bear.x - 12} y={bear.y - 27} r={5} show={during(t, 3.0, 3.8, 0.15)} />
          <Snore t={t} x={bear.x - 12} y={bear.y - 17} />
        </Layer>
        <g opacity={snowShow}>
          <Snowfall t={t} amount={0.5} />
        </g>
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
    { at: 0, label: '山と もみの木が あらわれる', sound: 'pop' },
    { at: ENTER, label: 'さむい ゆきの 中、くまが とぼとぼ あるいてくる' },
    { at: 3.0, label: 'あたたかそうな 穴を みつける', sound: 'pop' },
    { at: ARRIVE - 0.8, label: 'のそのそ 穴に はいる' },
    { at: LIE, label: 'まるく なって ぐうぐう とうみん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '穴 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
