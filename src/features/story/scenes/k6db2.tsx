/*
 * 液(えき): 夜のあいだに はっぱに しずく。あさ、てんとうむしが ごくり。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵) … はっぱ(くさの は)に ついた 3つぶの つゆ(しずく)。いちばん下の しずくを のむ
 *   4画目(丨)    … 草の さきの つぼみ
 *   5画目(一)    … 草の くきが よこに しなった ところ(夜の 空の 下)
 *   6・8・9画目  … くきから たれた 葉
 *   7画目(丨)    … 草の まっすぐな ねもとの くき
 *   10画目       … 小さな 葉
 *   11画目       … ななめに のびた 長い 葉
 *
 * ながれ
 *   夜、月の 下で はっぱに しずくが ひとつずつ できる → あさに なって お日さまが のぼる
 *   → のどが かわいた てんとうむしが あるいてくる → はっぱを のぼって しずくに たどりつく
 *   → ごくり と のむ → ぱっと げんきに(ハート) → ほね が ひかって、絵が うすくなり、字「液」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, PALETTE, Sweat } from '../sceneFigures'

const CHAR = '液'

/** くぎり の時間(秒) */
const DAWN = 2.6
const ARRIVE = 3.0
const WALK_END = 5.0
const CLIMB_END = 5.8
const DRINK = 6.1
const GULP_END = 7.2
const INK = 8.0
const DONE = 11.0
const DURATION = 12

const GROUND = 96
/** てんとうむしが のぼる はっぱ(草)の よこがわ の x(地面 ちかく) */
const STOP_X = 23
const CLIMB_Y = 90.5

/** しずく: 画の まんなかの 点・ながれる むき(度)・ながさ。氵の 3画に 重ねる */
const DROPS = [
  { cx: 24.6, cy: 21.9, angle: 38, rx: 6, ry: 3.1, at: 0.7 },
  { cx: 21.1, cy: 44.3, angle: 28, rx: 6, ry: 3.1, at: 1.3 },
  { cx: 18.1, cy: 79.5, angle: -57, rx: 9.2, ry: 3.4, at: 1.9 },
] as const

/** はっぱ(草): 地面から のびて、さきが ゆるく まがる */
const BLADE = 'M14 98 C16 72 21 58 21 44 C21 32 22 25 25 20 C27 17 29 13 33 9'

function Blade() {
  return (
    <>
      <path d={BLADE} fill="none" stroke={PALETTE.leafDark} strokeWidth="3.6" strokeLinecap="round" />
      <path d={BLADE} fill="none" stroke={PALETTE.leaf} strokeWidth="1.6" strokeLinecap="round" transform="translate(0.5 0)" />
    </>
  )
}

/** 夜のあいだに できる つゆ。ぷくっと ふくらんで、きらっと ひかる */
function Dew({ t, drop, eaten }: { readonly t: number; readonly drop: (typeof DROPS)[number]; readonly eaten: number }) {
  const size = Math.max(0, backOut(span(t, drop.at, drop.at + 0.7))) * (1 - eaten)
  if (size <= 0) return null
  const glint = 0.55 + 0.45 * Math.max(0, wave(t, 1.6, drop.at))
  return (
    <Layer origin={[drop.cx, drop.cy]} rotate={drop.angle} scale={size}>
      <ellipse cx={drop.cx} cy={drop.cy} rx={drop.rx} ry={drop.ry} fill={PALETTE.water} />
      <ellipse cx={drop.cx} cy={drop.cy + drop.ry * 0.25} rx={drop.rx * 0.9} ry={drop.ry * 0.6} fill={PALETTE.waterDark} opacity="0.55" />
      <ellipse cx={drop.cx - drop.rx * 0.3} cy={drop.cy - drop.ry * 0.35} rx={drop.rx * 0.28} ry={drop.ry * 0.25} fill="#ffffff" opacity={glint} />
    </Layer>
  )
}

/** 夜に そだった 草: ねもとの くき・しなった くき・たれた 葉・つぼみ */
function Plant({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  const sway = wave(t, 3.2) * 0.8
  return (
    <Layer scaleY={grow} origin={[50, 97]} rotate={sway * 0.4}>
      {/* ねもとの くき(7画目)と、そこから 上へ のびる くき */}
      <Bone char={CHAR} n={7} color={PALETTE.leafDark} width={4} />
      <path d="M43.8 58 C43.6 48 49 43 49.5 36 C50 32 51 30.6 53 30.2" fill="none" stroke={PALETTE.leafDark} strokeWidth="3.4" strokeLinecap="round" />
      {/* しなった くき(5画目) */}
      <Bone char={CHAR} n={5} color={PALETTE.leaf} width={3.2} />
      {/* くきから たれた 葉 */}
      <path d="M49.5 33 C49.5 36 49.5 37 49.5 37.3" fill="none" stroke={PALETTE.leafDark} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M68 28 L68.1 34.5" fill="none" stroke={PALETTE.leafDark} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M81 26 C83 33 82 38 79.5 41.5" fill="none" stroke={PALETTE.leafDark} strokeWidth="2.2" strokeLinecap="round" />
      {[6, 8, 9].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.leafLight} width={n === 9 ? 6.4 : 5.4} />
      ))}
      <Bone char={CHAR} n={10} color={PALETTE.leafLight} width={4.4} />
      {/* ななめの 長い葉(11画目)と、くきとの つなぎ */}
      <path d="M43.8 66 C48 64 52 63.8 56.4 64.1" fill="none" stroke={PALETTE.leafDark} strokeWidth="2.4" strokeLinecap="round" />
      <Bone char={CHAR} n={11} color={PALETTE.leaf} width={5.6} />
      {/* つぼみ(4画目) */}
      <Bone char={CHAR} n={4} color={PALETTE.leafDark} width={2.4} />
      <circle cx="63.4" cy="14.2" r="3.6" fill={PALETTE.heart} />
      <circle cx="62.4" cy="13" r="1.2" fill="#ffffff" opacity="0.55" />
    </Layer>
  )
}

/** てんとうむし(右むきで 描く。小さくても 赤い まるい 体・黒い あたま・ななほし) */
function Ladybug({ t, wiggle, thirst, happy }: { readonly t: number; readonly wiggle: number; readonly thirst: number; readonly happy: number }) {
  const legs = wave(t, 0.34) * wiggle
  return (
    <g>
      {/* あし(3本) */}
      {[-2.4, 0, 2.4].map((x, i) => {
        const swing = (i % 2 === 0 ? legs : -legs) * 1.1
        return <path key={x} d={`M${x} 1 l${swing} 2.2`} stroke="#2b2b2b" strokeWidth="0.8" strokeLinecap="round" fill="none" />
      })}
      {/* あたま と しょっかく */}
      <circle cx="4.4" cy={0.4 + thirst * 0.8} r="2.1" fill="#2b2b2b" />
      <path d={`M5.4 ${-1 + thirst * 0.8} q1.6 -2 3 -1.6 M5.9 ${0 + thirst * 0.8} q1.8 -0.6 3 0.2`} stroke="#2b2b2b" strokeWidth="0.55" fill="none" strokeLinecap="round" />
      <circle cx="5.2" cy={-0.1 + thirst * 0.8} r="0.7" fill="#ffffff" />
      <circle cx="5.4" cy={-0.1 + thirst * 0.8} r="0.32" fill="#2b2b2b" />
      {happy > 0 && <ellipse cx="5.6" cy={1.6} rx="0.9" ry="0.45" fill={PALETTE.cheek} opacity={happy} />}
      {/* せなか(まるい 赤) */}
      <path d="M-4.8 1.2 C-4.8 -4 -1.5 -4.4 0.6 -4.4 C3 -4.4 4 -2 4 1.2 Z" fill="#e8534a" />
      <path d="M0 -4.4 L0 1.2" stroke="#2b2b2b" strokeWidth="0.6" />
      {[[-2.4, -1.4], [2, -1.4], [-2.2, 0.2], [1.8, 0.2]].map(([x, y]) => (
        <circle key={`${x}:${y}`} cx={x} cy={y} r="0.75" fill="#2b2b2b" />
      ))}
      <ellipse cx="-2.6" cy="-3" rx="1.1" ry="0.55" fill="#ffffff" opacity="0.5" />
    </g>
  )
}

/** てんとうむしの 場所・むき(0 = 地面、90 = 上むき)・かっこう */
function bugAt(t: number) {
  const walkP = span(t, ARRIVE, WALK_END, easeInOut)
  const climbP = span(t, WALK_END, CLIMB_END, easeInOut)
  // 地面 → はっぱ の そば まで あるき、そこから のぼる
  const x = mix(t, ARRIVE, WALK_END, 108, STOP_X, easeInOut)
  const y = GROUND - 0.4 + climbP * (CLIMB_Y - GROUND + 0.4)
  const rotate = climbP * 90
  // しずくを のむとき、あたまを ぐっと 近づけて ごくり
  const drinking = during(t, DRINK, GULP_END, 0.15)
  const gulp = Math.max(0, wave(t, 0.55, DRINK)) * drinking
  const hop = Math.sin(span(t, GULP_END, GULP_END + 0.5) * Math.PI) * 2.2
  return { x, y: y - hop, rotate, moving: (walkP > 0 && walkP < 1) || (climbP > 0 && climbP < 1), drinking, gulp }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  // 夜 → あさ
  const time = mix(t, 1.9, DAWN + 1.2, 2, 0, easeInOut)
  const bug = bugAt(t)
  const eaten = span(t, DRINK + 0.2, GULP_END - 0.1, easeOut)
  const happy = span(t, GULP_END, GULP_END + 0.3)
  const thirst = 1 - happy
  const bugOn = span(t, ARRIVE - 0.1, ARRIVE + 0.1)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // あたま の 場所(あせ・ハート の めじるし): むしの 上むき
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={time} sun={[88, 16]} moon={[88, 16]} moonPhase="crescent" tufts={[60, 82, 100]} />
        <Plant t={t} />
        <Blade />
        {DROPS.map((drop, i) => (
          <Dew key={drop.at} t={t} drop={drop} eaten={i === 2 ? eaten : 0} />
        ))}
        <g opacity={bugOn}>
          <g transform={`translate(${bug.x.toFixed(2)} ${bug.y.toFixed(2)}) rotate(${bug.rotate.toFixed(1)}) scale(-1.75 1.75)`}>
            <Ladybug t={t} wiggle={bug.moving ? 1 : 0.15} thirst={thirst * (bug.drinking > 0 ? 0 : 1)} happy={happy} />
          </g>
          {/* ごくり: のどが ふくらむ しるし */}
          {bug.drinking > 0 && (
            <g opacity={bug.gulp} fill="none" stroke={PALETTE.waterDark} strokeWidth="0.7" strokeLinecap="round">
              <path d={`M${(bug.x + 5.6).toFixed(2)} ${(bug.y - 6).toFixed(2)} q1.6 1.4 0 3.2`} />
              <path d={`M${(bug.x + 8).toFixed(2)} ${(bug.y - 7.2).toFixed(2)} q2.2 2 0 4.6`} />
            </g>
          )}
        </g>
        {/* かわいて ふうふう → うれしい */}
        <Sweat t={t} x={bug.x + 7} y={bug.y - 8} show={during(t, WALK_END - 1.4, DRINK - 0.2, 0.2)} dir={1} />
        <Hearts t={t} x={bug.x + 9} y={bug.y - 10} show={during(t, GULP_END, INK - 0.1, 0.25)} />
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
    { at: 0, label: '夜、はっぱに しずくが できる', sound: 'pop' },
    { at: DAWN, label: 'あさに なる' },
    { at: ARRIVE, label: 'てんとうむしが あるいてくる' },
    { at: DRINK, label: 'しずくを ごくり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '液 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
