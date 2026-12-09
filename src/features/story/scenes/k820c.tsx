/*
 * 舌(した): あつい日、こいぬが 口から ぺろっと だした、ながい べろ。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 水道の ななめの くだ(上から 水が ぽたぽた おちる)
 *   2画目(一)  … ひろがった こいぬの せなか・おなか(だいたい よこ の ならび)
 *   3画目(丨)  … 上へ ぴーんと のびた こいぬの べろ(まっすぐ 立つ 線)
 *   4〜6画目(口)… こいぬの からだ(下の 四角い まとまり)
 *   (こいぬは 横むき。べろ は 上を むいた 口 から 出る。字と ぴったり は 重ならないが、だいたい 同じ 場所)
 *
 * ながれ
 *   あつくて はあはあ(べろ を すこし 出す)→ 水道から ぽたっと 頭に おちる → 上を 見る
 *   → 水の しずくが ぽたぽた → 「ぺろっ」と べろ を のばして うけとめる
 *   → うれしくて しっぽ ぶんぶん → ほね が ひかって、絵が うすくなり、字「舌」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, PALETTE, Sweat } from '../sceneFigures'

const CHAR = '舌'

/** くぎり の時間(秒) */
const PIPE = 0.6
/** 水道の さきに しずく が できる */
const FORM = 1.3
/** 1つぶ目 が おちて 頭に あたる */
const DROP1 = 2.3
const HIT = 2.75
/** びっくり して 上を 見る */
const LOOK = 2.9
const LOOK_END = 3.6
/** べろ を ぺろっと のばす */
const LICK = 3.7
const LICK_END = 4.1
/** 2つぶ目 が おちて、べろ で うけとめる */
const DROP2 = 4.0
const CATCH = 4.55
const INK = 6.2
const DONE = 9.5
const DURATION = 10.3

/** くびの つけね(あたま が ここを じくに まわる) */
const NECK: readonly [number, number] = [58, 66]
/** あたま の まんなか(くびの つけね から) */
const HEAD_AT: readonly [number, number] = [-6, -8]
/** 水道の しずくが できる 場所 */
const SPOUT: readonly [number, number] = [56, 15]

const FUR = '#e3b06f'
const FUR_DARK = '#c58d4c'
const FUR_LIGHT = '#f8e4c0'
const EAR = '#a66b3b'
const NOSE = '#3b2b25'
const MOUTH_IN = '#a8404f'
const TONGUE = '#f2708c'
const TONGUE_DARK = '#d95174'
const PIPE_GRAY = '#8e9aa8'
const PIPE_LIGHT = '#bcc6d1'

/** あたま の ローカル(あたま の まんなか が 0,0、むき は 左)の 点 を 画面の 点に する */
function headPoint(tilt: number, lx: number, ly: number): readonly [number, number] {
  const a = (tilt * Math.PI) / 180
  const x = HEAD_AT[0] + lx
  const y = HEAD_AT[1] + ly
  return [NECK[0] + x * Math.cos(a) - y * Math.sin(a), NECK[1] + x * Math.sin(a) + y * Math.cos(a)]
}

type Eyes = 'tired' | 'open' | 'happy'

/** こいぬの あたま(横むき・左むき)。tilt は 上を むく 角度(0 = 正面の よこ、80 = ほぼ 真上) */
function PuppyHead({ tilt, mouth, tongue, droop, eyes, ear }: { readonly tilt: number; readonly mouth: number; readonly tongue: number; readonly droop: number; readonly eyes: Eyes; readonly ear: number }) {
  const jawY = 5.4 + mouth * 3.2
  const tipY = 6.4 + mouth * 1.2
  const eye =
    eyes === 'happy' ? (
      <path d="M-5.6 -2 Q-3.6 -4.6 -1.6 -2" fill="none" stroke={NOSE} strokeWidth="1.1" strokeLinecap="round" />
    ) : eyes === 'tired' ? (
      <path d="M-5.4 -2.6 Q-3.6 -1 -1.6 -2.6" fill="none" stroke={NOSE} strokeWidth="1.1" strokeLinecap="round" />
    ) : (
      <>
        <circle cx="-3.6" cy="-2.6" r="1.9" fill={NOSE} />
        <circle cx="-4.1" cy="-3.2" r="0.6" fill="#ffffff" />
      </>
    )
  return (
    <g transform={`translate(${NECK[0]} ${NECK[1]}) rotate(${tilt}) translate(${HEAD_AT[0]} ${HEAD_AT[1]})`}>
      <circle cx="0" cy="0" r="10" fill={FUR} />
      <ellipse cx="-10" cy="2.6" rx="8.4" ry="5.2" fill={FUR_LIGHT} />
      <ellipse cx="-17.8" cy="0.8" rx="2.4" ry="1.9" fill={NOSE} />
      {/* くち の なか と べろ(べろ は したあご の うしろ から 出る) */}
      <ellipse cx="-10" cy={5.6 + mouth * 1.4} rx="6.6" ry={0.8 + mouth * 2.2} fill={MOUTH_IN} />
      {tongue > 0.2 && (
        <>
          <path d={`M-9 ${tipY} Q${-9 - tongue / 2} ${tipY + droop * 0.3} ${-9 - tongue} ${tipY + droop}`} fill="none" stroke={TONGUE} strokeWidth="4" strokeLinecap="round" />
          <path d={`M-12 ${tipY} Q${-12 - tongue / 2} ${tipY + droop * 0.3} ${-9 - tongue + 1.4} ${tipY + droop}`} fill="none" stroke={TONGUE_DARK} strokeWidth="0.6" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="-9" cy={jawY} rx="6.6" ry="3" fill={FUR_LIGHT} />
      {eye}
      <ellipse cx="-4.6" cy="3.6" rx="2" ry="1.2" fill="#f4a0a0" opacity="0.55" />
      {/* みみ: びっくり で ぴょん と おきる */}
      <g transform={`rotate(${-ear * 26 - tilt * 0.8} 3 -8)`}>
        <ellipse cx="3.6" cy="-2.4" rx="4.2" ry="8" fill={EAR} transform="rotate(12 3 -8)" />
      </g>
    </g>
  )
}

/** こいぬの からだ(すわって いる。横むき・左むき) */
function PuppyBody({ wag, breath }: { readonly wag: number; readonly breath: number }) {
  return (
    <g>
      <ellipse cx="66" cy="97.4" rx="23" ry="2.8" fill="#000000" opacity="0.1" />
      {/* しっぽ(つけね が じく) */}
      <g transform={`rotate(${wag} 79 90)`}>
        <path d="M79 90 Q87 90 88 80" fill="none" stroke={FUR_DARK} strokeWidth="4.2" strokeLinecap="round" />
      </g>
      {/* むこうの 前あし */}
      <rect x="58" y="82" width="6" height="13" rx="3" fill={FUR_DARK} />
      <ellipse cx="58.5" cy="95.4" rx="4.8" ry="2.2" fill={FUR_DARK} />
      {/* うしろあし(ふとももと 足) */}
      <ellipse cx="70" cy="84" rx="13" ry="12" fill={FUR} />
      <ellipse cx="62.4" cy="95.2" rx="6.4" ry="2.5" fill={FUR_LIGHT} />
      {/* どう */}
      <g transform={`translate(0 ${-breath})`}>
        <ellipse cx="61" cy="77" rx="11.6" ry="16" fill={FUR} />
        <ellipse cx="55" cy="81" rx="5.4" ry="9.6" fill={FUR_LIGHT} />
      </g>
      {/* てまえの 前あし */}
      <rect x="49.4" y="80" width="6.4" height="15" rx="3.2" fill={FUR} />
      <ellipse cx="50.4" cy="95.4" rx="5" ry="2.4" fill={FUR_LIGHT} />
    </g>
  )
}

/** 水道の くだ。ななめに のびて、先から しずく が おちる */
function Pipe({ t }: SceneProps) {
  const show = span(t, 0, PIPE, easeOut)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <path d="M112 2 L66 9" fill="none" stroke={PIPE_GRAY} strokeWidth="6" strokeLinecap="round" />
      <path d="M110 0.6 L66 7.4" fill="none" stroke={PIPE_LIGHT} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M62 8 L58 8.6 L58 13 L62 13 Z" fill={PIPE_GRAY} />
      <rect x="56" y="12.4" width="8" height="2.6" rx="1.2" fill={PIPE_LIGHT} />
    </g>
  )
}

const DROP_PATH = 'M0 -3.2 Q2.7 0.8 0 2.8 Q-2.7 0.8 0 -3.2 Z'

/** しずく: できる(ふくらむ)→ おちる(だんだん はやく) */
function Drop({ x, y, size, show = 1 }: { readonly x: number; readonly y: number; readonly size: number; readonly show?: number }) {
  if (size <= 0 || show <= 0) return null
  return <path d={DROP_PATH} fill={PALETTE.water} opacity={show} transform={`translate(${x} ${y}) scale(${size})`} />
}

/** あたま に あたった しずく の はね */
function Splash({ x, y, p }: { readonly x: number; readonly y: number; readonly p: number }) {
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p} fill={PALETTE.water}>
      {[-1, 1].map((d) => (
        <circle key={d} cx={x + d * (2 + p * 6)} cy={y - Math.sin(p * Math.PI) * 5} r={1.3 - p * 0.5} />
      ))}
      <circle cx={x} cy={y - 2 - p * 6} r={1.2 - p * 0.4} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)

  // あたま の むき: はじめ は あつくて うつむき → あたった しずく で 上を 見る
  const look = span(t, LOOK, LOOK_END, easeInOut)
  const happy = span(t, CATCH, CATCH + 0.3)
  const tilt = mix(t, 0, 1.3, -14, -10) + look * (84 + 10) - happy * 4
  const pant = wave(t, 0.5)
  const hot = 1 - look
  // べろ: はじめは すこし(はあはあ)→ ぺろっと ながく(backOut で ぴょん)
  const extend = span(t, LICK, LICK_END, backOut)
  const tongue = hot > 0.5 ? 4.5 + pant * 1.2 : 4.5 + Math.max(0, extend) * 12.5 + (t > CATCH ? wave(t, 0.34) * 0.6 : 0)
  const mouth = Math.max(0.35, hot > 0.5 ? 0.5 + pant * 0.15 : 0.9)
  const droop = (1 - Math.min(1, look)) * 2.6
  const eyes: Eyes = t >= CATCH ? 'happy' : t >= HIT ? 'open' : 'tired'
  const ear = during(t, HIT, HIT + 1.2, 0.15) * 0.9 + (t >= HIT + 1.2 && t < CATCH ? 0.6 : 0)
  const wag = t >= CATCH ? wave(t, 0.3) * 24 : wave(t, 1.4) * 4

  // しずく の うごき
  const formSize = span(t, FORM, DROP1 - 0.1, easeOut) * 0.9
  const fall1 = span(t, DROP1, HIT, (v) => v * v)
  const drop1Y = SPOUT[1] + fall1 * 33
  const showDrop1 = t < HIT ? 1 : 0
  const form2 = span(t, LICK_END - 1.0, DROP2, easeOut) * 0.9
  const tip = headPoint(tilt, -9 - tongue, tipY())
  const fall2 = span(t, DROP2, CATCH, (v) => v * v)
  const drop2Y = SPOUT[1] + fall2 * (tip[1] - 2.5 - SPOUT[1])
  const drop2Size = t < DROP2 ? form2 : 0.9
  const showDrop2 = t < CATCH ? 1 : 0
  const headTop = headPoint(tilt, 0, -10)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Pipe t={t} />
        <PuppyBody wag={wag} breath={hot > 0.5 ? pant * 0.8 : 0} />
        <PuppyHead tilt={tilt} mouth={mouth} tongue={tongue} droop={droop} eyes={eyes} ear={ear} />
        {t < DROP1 ? <Drop x={SPOUT[0]} y={SPOUT[1]} size={formSize} /> : <Drop x={SPOUT[0]} y={drop1Y} size={0.9} show={showDrop1} />}
        <Splash x={SPOUT[0]} y={SPOUT[1] + 33} p={span(t, HIT, HIT + 0.4)} />
        <Drop x={SPOUT[0] - 0.4} y={t < DROP2 ? SPOUT[1] : drop2Y} size={t >= LICK_END - 1.0 ? drop2Size : 0} show={showDrop2} />
        <Splash x={tip[0]} y={tip[1] - 1} p={span(t, CATCH, CATCH + 0.4)} />
        <Sweat t={t} x={headTop[0] + 4} y={headTop[1] + 2} show={during(t, 0.5, HIT, 0.3) * (t < LOOK ? 1 : 0)} dir={1} />
        <Hearts t={t} x={headTop[0] + 14} y={headTop[1] + 4} show={during(t, CATCH + 0.3, INK - 0.1, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** べろ の さきの たかさ(あたま の ローカル) */
function tipY(): number {
  return 7.6
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'あつくて、こいぬが はあはあ', sound: 'pop' },
    { at: FORM, label: '水道から しずくが ぽたり' },
    { at: LOOK, label: '頭に あたって、上を 見る', sound: 'pop' },
    { at: LICK, label: 'ぺろっと べろを のばす', sound: 'pop' },
    { at: CATCH, label: 'しずくを うけとめて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '舌 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
