/*
 * 態(たい・ようす): くまの 気もちは、すぐ ようすに 出る。うれしいと おどる、おこると ぷんぷん。
 *
 * ほね(画と絵の対応)
 *   1・2画目(厶)   … くまの あたま(みみ・ひたい)の あたり
 *   3〜6画目(月)   … くまの からだ(はらの まわり)
 *   7〜10画目(ヒヒ) … くまの うで(おどる とき に あがる うで)
 *   11〜14画目(心) … 気もち の いれもの。はちみつの つぼ と、あふれた はちみつ の しずく
 *                     (つぼ は くまの まえ、下のほう。「心」は 気もち の しるし)
 *   ※ 字と ぴったり は 重ならない。くまと つぼの 正しい形を 先に 守っている。
 *
 * ながれ
 *   はちみつの つぼが 出る → くまが つぼの うしろから そっと のぞく → なめて にっこり
 *   → うれしくて おどる(からだを ゆらし、うでを ふる)
 *   → はちが きて はちみつを すう → くまは おこって ぷんぷん(けむり・足ぶみ)
 *   → ほね が ひかって、絵が うすくなり、字「態」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, Notice, PALETTE } from '../sceneFigures'

const CHAR = '態'

/** くぎり の時間(秒) */
const POT = 0.6
const PEEK = 0.8
const SNIFF = 1.7
const LICK = 2.5
const DANCE = 3.0
const DANCE_END = 5.4
const BEE = 5.3
const ANGRY = 6.3
const ANGRY_END = 8.3
const INK = 8.2
const DONE = 11.2
const DURATION = 12

const GROUND = 98
/** くま の まんなか の x */
const BX = 55
/** つぼ の くち の 高さ(くま は これより 下 が かくれる) */
const RIM = 78

/** くまの 毛の 色 */
const FUR = '#8a5a3b'
const FUR_DARK = '#6e4630'
const FUR_LIGHT = '#c99a6e'
const HONEY = '#f2b632'
const JAR = '#d98c52'
const JAR_DARK = '#b86f3b'

type Mood = 'peek' | 'happy' | 'angry'

/** 角度(ま下 から 何度か)と 長さ から、つぎの 関節の 場所。side: 左(-1)・右(+1) */
function reach(from: readonly [number, number], side: number, deg: number, len: number): [number, number] {
  const a = (deg * Math.PI) / 180
  return [from[0] + side * Math.sin(a) * len, from[1] + Math.cos(a) * len]
}

/** くまの うで: かた → ひじ → て(ひじ は まえ=上 へ まがる) */
function BearArm({ side, upper, fore }: { readonly side: -1 | 1; readonly upper: number; readonly fore: number }) {
  const shoulder: [number, number] = [BX + side * 14.5, 47]
  const elbow = reach(shoulder, side, upper, 10)
  const paw = reach(elbow, side, fore, 10)
  return (
    <g>
      <path d={`M${shoulder[0]} ${shoulder[1]} L${elbow[0]} ${elbow[1]} L${paw[0]} ${paw[1]}`} fill="none" stroke={FUR} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={paw[0]} cy={paw[1]} r="4.1" fill={FUR} />
      <circle cx={paw[0]} cy={paw[1]} r="1.8" fill={FUR_LIGHT} />
    </g>
  )
}

/** くまの 顔。mood で 目・まゆ・口 が かわる */
function BearFace({ mood, t }: { readonly mood: Mood; readonly t: number }) {
  const twitch = mood === 'peek' ? wave(t, 0.28) * 0.35 : 0
  return (
    <g>
      <ellipse cx={BX} cy="34.6" rx="7" ry="5.3" fill={FUR_LIGHT} />
      <ellipse cx={BX} cy={31.6 + twitch} rx="2.5" ry="1.8" fill="#3b2a22" />
      {mood === 'happy' ? (
        <>
          <path d={`M${BX - 8} 28 Q${BX - 6} 24.2 ${BX - 4} 28 M${BX + 4} 28 Q${BX + 6} 24.2 ${BX + 8} 28`} fill="none" stroke={PALETTE.eye} strokeWidth="1.3" strokeLinecap="round" />
          <path d={`M${BX - 3.6} 35.4 Q${BX} 42 ${BX + 3.6} 35.4 Z`} fill={PALETTE.mouth} stroke={PALETTE.mouth} strokeWidth="0.6" strokeLinejoin="round" />
          <ellipse cx={BX - 9.5} cy="33" rx="2.4" ry="1.6" fill={PALETTE.cheek} opacity="0.7" />
          <ellipse cx={BX + 9.5} cy="33" rx="2.4" ry="1.6" fill={PALETTE.cheek} opacity="0.7" />
        </>
      ) : mood === 'angry' ? (
        <>
          <circle cx={BX - 6} cy="28" r="1.5" fill={PALETTE.eye} />
          <circle cx={BX + 6} cy="28" r="1.5" fill={PALETTE.eye} />
          <path d={`M${BX - 10} 23.2 L${BX - 3.6} 26 M${BX + 10} 23.2 L${BX + 3.6} 26`} stroke={PALETTE.eye} strokeWidth="1.4" strokeLinecap="round" />
          <path d={`M${BX - 3.6} 38.2 Q${BX} 34.8 ${BX + 3.6} 38.2`} fill="none" stroke={PALETTE.eye} strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={BX - 6} cy="28" r="1.5" fill={PALETTE.eye} />
          <circle cx={BX + 6} cy="28" r="1.5" fill={PALETTE.eye} />
          <path d={`M${BX} 33.4 v1.2 M${BX - 2.4} 36 Q${BX - 1.2} 37.2 ${BX} 35.6 Q${BX + 1.2} 37.2 ${BX + 2.4} 36`} fill="none" stroke={PALETTE.eye} strokeWidth="0.9" strokeLinecap="round" />
        </>
      )}
    </g>
  )
}

/** くま ぜんたい。からだ の した は つぼ が かくす */
function Bear({ t }: SceneProps) {
  const rise = span(t, PEEK, PEEK + 0.8, easeOut)
  if (rise <= 0) return null
  // 気もち の 重み
  const happy = span(t, LICK + 0.3, LICK + 0.6) * (1 - span(t, BEE + 0.7, BEE + 0.9))
  const angry = span(t, ANGRY - 0.1, ANGRY + 0.15)
  const dancing = span(t, DANCE, DANCE + 0.3) * (1 - span(t, DANCE_END - 0.3, DANCE_END))
  const stomp = angry * span(t, ANGRY, ANGRY + 0.2) * (1 - span(t, ANGRY_END - 0.3, ANGRY_END))
  const mood: Mood = angry > 0.5 ? 'angry' : happy > 0.5 ? 'happy' : 'peek'

  // おどる: ぴょんぴょん はずんで、からだ を ゆらす
  const beat = wave(t - DANCE, 0.9)
  const hop = -Math.abs(Math.sin(((t - DANCE) * Math.PI) / 0.45)) * 3.4 * dancing
  const sway = beat * 7 * dancing
  // おこる: 小きざみ に ふるえ、足ぶみ で ゆれる
  const shake = wave(t, 0.14) * 2.2 * stomp
  const stampHop = -Math.max(0, Math.sin(((t - ANGRY) * Math.PI) / 0.5)) * 1.8 * stomp

  // うで(ま下 から の 角度): かた→ひじ=upper、ひじ→て=fore
  const toMouth = span(t, LICK - 0.3, LICK + 0.1, easeInOut)
  const idleR = { upper: 10, fore: 6 }
  const potR = { upper: mix(t, SNIFF, SNIFF + 0.5, 10, 24, easeInOut), fore: mix(t, SNIFF, SNIFF + 0.5, 6, -6, easeInOut) }
  const mouthR = { upper: 38, fore: 235 }
  const rightPeek = toMouth > 0 ? { upper: mix(t, LICK - 0.3, LICK + 0.1, potR.upper, mouthR.upper), fore: mix(t, LICK - 0.3, LICK + 0.1, potR.fore, mouthR.fore) } : t >= SNIFF ? potR : idleR
  // おどる うで: 左右 たがいちがい に ばんざい
  const danceUp = (phase: number) => ({ upper: 95 + wave(t - DANCE, 0.9, phase) * 30, fore: 140 + wave(t - DANCE, 0.9, phase) * 30 })
  // おこる うで: こぶし を ふりあげて ふる
  const angryUp = (phase: number) => ({ upper: 80 + wave(t, 0.2, phase) * 8, fore: 150 + wave(t, 0.2, phase) * 10 })
  const blend = (a: { upper: number; fore: number }, b: { upper: number; fore: number }, k: number) => ({ upper: a.upper + (b.upper - a.upper) * k, fore: a.fore + (b.fore - a.fore) * k })
  const baseL = { upper: 10, fore: 6 }
  const armR = blend(blend(rightPeek, danceUp(0), dancing), angryUp(0), angry)
  const armL = blend(blend(baseL, danceUp(0.5), dancing), angryUp(0.25), angry)

  const dy = (1 - rise) * 62 + hop + stampHop
  return (
    <Layer x={shake} y={dy} rotate={sway} origin={[BX, 92]}>
      {/* あし(つぼ の うしろ で ほとんど かくれる) */}
      <ellipse cx={BX - 10} cy="84" rx="7" ry="6.5" fill={FUR_DARK} />
      <ellipse cx={BX + 10} cy="84" rx="7" ry="6.5" fill={FUR_DARK} />
      {/* どう */}
      <ellipse cx={BX} cy="60" rx="18.5" ry="21" fill={FUR} />
      <ellipse cx={BX} cy="62" rx="11" ry="14" fill={FUR_LIGHT} />
      <BearArm side={-1} {...armL} />
      <BearArm side={1} {...armR} />
      {/* あたま(みみ → あたま → 顔) */}
      <circle cx={BX - 11} cy="20" r="5.2" fill={FUR} />
      <circle cx={BX + 11} cy="20" r="5.2" fill={FUR} />
      <circle cx={BX - 11} cy="20.6" r="2.6" fill={FUR_LIGHT} />
      <circle cx={BX + 11} cy="20.6" r="2.6" fill={FUR_LIGHT} />
      <circle cx={BX} cy="30" r="13.5" fill={FUR} />
      <BearFace mood={mood} t={t} />
    </Layer>
  )
}

/** はちみつ の つぼ。くち の まわり に あふれた しずく が たれる */
function Jar({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0, POT, backOut))
  // はちが すう と、はちみつ が すこし へる
  const level = mix(t, BEE + 0.6, BEE + 1.6, 0, 1.4)
  const drip = span(t, POT, POT + 1.2, easeOut)
  const glint = Math.max(0, wave(t, 1.1)) * pop
  return (
    <Layer scale={pop} origin={[57, GROUND - 1]}>
      <ellipse cx="57" cy="98" rx="28" ry="2.4" fill="#000000" opacity="0.1" />
      {/* つぼ の どう */}
      <path d="M32.5 79 Q29 93 41 97.4 L73 97.4 Q85 93 81.5 79 Z" fill={JAR} />
      <path d="M36 82 Q34.5 91 40 95" fill="none" stroke="#f0b27c" strokeWidth="2" strokeLinecap="round" />
      <path d="M76 84 Q77 91 73 95.4" fill="none" stroke={JAR_DARK} strokeWidth="2" strokeLinecap="round" />
      {/* くち と はちみつ */}
      <ellipse cx="57" cy={RIM} rx="25" ry="4.6" fill={JAR_DARK} />
      <ellipse cx="57" cy={RIM + 0.4 + level} rx="22" ry="3.4" fill={HONEY} />
      <ellipse cx="52" cy={RIM - 0.4 + level} rx="7" ry="1.2" fill="#ffe08a" />
      {/* あふれて たれる はちみつ */}
      <path d={`M42 80 q-1 ${5 + drip * 6} 2.2 ${5 + drip * 6} q3 0 1.6 -${5 + drip * 6} Z`} fill={HONEY} />
      <path d={`M70 80 q0 ${4 + drip * 4} 2.2 ${4 + drip * 4} q2.6 0 1.4 -${4 + drip * 4} Z`} fill={HONEY} />
      {/* きらり */}
      <g opacity={glint} fill="#ffffff">
        <path d="M63 76.4 l0.8 1.8 l1.8 0.8 l-1.8 0.8 l-0.8 1.8 l-0.8 -1.8 l-1.8 -0.8 l1.8 -0.8 Z" />
      </g>
    </Layer>
  )
}

/** はち: つぼ の はちみつ を すいに くる。すう と ぷいっと にげる */
function Bee({ t }: SceneProps) {
  const come = span(t, BEE, BEE + 0.9, easeInOut)
  const leave = span(t, ANGRY + 0.4, ANGRY + 1.6, easeInOut)
  if (come <= 0 || leave >= 1) return null
  // とんでくる: 右上 から くち の はちみつ の 上 へ。ぐるっと ふくらむ 道すじ
  const bx = 112 - come * 44 + leave * 56 + wave(t, 0.5) * 1.2
  const by = 6 + come * 66 - leave * 56 - Math.sin(come * Math.PI) * 6 + wave(t, 0.3) * 0.6
  const flap = wave(t, 0.07) * 0.5
  return (
    <g transform={`translate(${bx} ${by})`}>
      <ellipse cx="-2.5" cy="-3.6" rx="3" ry={2 + flap} fill="#e8f6ff" opacity="0.85" transform="rotate(-25 -2.5 -3.6)" />
      <ellipse cx="1.5" cy="-3.8" rx="3" ry={2 - flap} fill="#e8f6ff" opacity="0.85" transform="rotate(15 1.5 -3.8)" />
      <ellipse cx="0" cy="0" rx="4.6" ry="3.2" fill="#ffd24a" />
      <path d="M-1.4 -2.9 v5.8 M1.6 -2.9 v5.8" stroke="#3b2a22" strokeWidth="1.3" />
      <circle cx="-3.8" cy="-0.4" r="0.7" fill="#3b2a22" />
      <path d="M4.4 0.6 l1.6 0.4" stroke="#3b2a22" strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/** おこった けむり: あたまの 左右 から ぷんぷん と 立ちのぼる */
function Steam({ t }: SceneProps) {
  const show = during(t, ANGRY, ANGRY_END, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#ffffff" stroke="#d9dee6" strokeWidth="0.5">
      {[-1, 1].map((side) =>
        [0, 0.5].map((offset) => {
          const p = (((t + offset + (side > 0 ? 0.25 : 0)) % 1) + 1) % 1
          return <circle key={`${side}-${offset}`} cx={BX + side * (17 + p * 5)} cy={12 - p * 12} r={Math.max(0, 1.6 + p * 2.6)} opacity={Math.sin(p * Math.PI)} />
        }),
      )}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bear t={t} />
        <Jar t={t} />
        <Hearts t={t} x={BX - 22} y={20} show={during(t, DANCE, DANCE_END, 0.3)} />
        <Notice x={BX + 4} y={20} r={13} show={during(t, ANGRY - 0.15, ANGRY + 0.5, 0.1)} dir={1} />
        <Steam t={t} />
        <Bee t={t} />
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
    { at: 0, label: 'はちみつの つぼが 出る', sound: 'pop' },
    { at: PEEK, label: 'くまが そっと のぞく' },
    { at: LICK, label: 'なめて にっこり', sound: 'pop' },
    { at: DANCE, label: 'うれしくて おどる' },
    { at: BEE, label: 'はちが はちみつを すう' },
    { at: ANGRY, label: 'おこって ぷんぷん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '態 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
