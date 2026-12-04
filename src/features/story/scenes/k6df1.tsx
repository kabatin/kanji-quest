/*
 * 深(ふかい): 池に もぐった 子が、どんどん しずんでも そこが 見えない。
 *
 * ほね(画と絵の対応)
 *   1・2画目(てん てん) … 氵: 水めんの 上で はねる しぶき
 *   3画目(はね)        … 氵: 水が ひろがる 岸の すじ(左の 岸と 水の さかい)
 *   4〜7画目           … 罙の 上の ぶぶん: 子が もぐった あとの 水めん の ひろがり
 *   8〜11画目          … 罙の 下(木の かたち): まっすぐ しずむ 子 と、ひろがる 暗い 水の そこ
 *   (字と ぴったり 重ならなくて よい。さいごに 字が 書かれて、絵は うしろに のこる)
 *
 * ながれ
 *   岸に 子が あるいてくる → 池を のぞいて わくわく → ぴょーんと とびこむ(しぶき)
 *   → しずむ。水が だんだん くらくなる → そこが 見えなくて「?」、ちょっと ふあん
 *   → 大きな あわ を のこして 「ふかいなあ」→ ほね が ひかって 字「深」
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Clouds, LOOKS, PALETTE, Person, Question, Sun, turnAround, walk } from '../sceneFigures'

const CHAR = '深'

/** くぎり の時間(秒) */
const WALK_START = 0.8
const WALK_END = 2.0
const JUMP = 2.5
const SPLASH = 3.1
const SINK_END = 6.0
const INK = 7.6
const DONE = 10.7
const DURATION = 11.5

/** 岸の うえ の 地面 = 水めん の たかさ */
const SURFACE = 50
/** 岸の はし(この 右が 池) */
const BANK_EDGE = 30
const HEIGHT = 40
/** しずんだ ときの 足もと(あたま まで 水の 中) */
const DEEPEST = 92
/** しずむ とき の x */
const DIVE_X = 50
/** とびこんだ しゅんかん、足が 水めん より 少し 下に はいる ぶん */
const ENTER = 8

/** 空・雲・太陽 と、岸(つち と 草) */
function Land({ t }: SceneProps) {
  return (
    <>
      <rect x="-2" y="-2" width="113" height={SURFACE + 2} fill="#d9f0ff" />
      <Sun t={t} x={92} y={14} r={6} />
      <Clouds t={t} at={[[24, 14, 1], [64, 24, 0.8]]} speed={1.2} />
      {/* 岸の だんめん */}
      <rect x="-2" y={SURFACE} width={BANK_EDGE + 2} height={112 - SURFACE} fill="#8c6a4a" />
      <rect x="-2" y={SURFACE} width={BANK_EDGE + 2} height="3.4" fill={PALETTE.leaf} />
      <path d={`M-2 ${SURFACE + 1} h${BANK_EDGE + 2.5} q1.6 0 1.6 1.8 v-1.8 z`} fill={PALETTE.leafLight} opacity="0.6" />
      <circle cx="6" cy="68" r="2.4" fill="#76573b" />
      <circle cx="18" cy="82" r="3" fill="#76573b" />
      <circle cx="10" cy="92" r="2" fill="#76573b" />
    </>
  )
}

/** 水の ふかさ ごと の 色(うえ ほど あかるい。グラデーションは 使わず 帯 で 重ねる) */
const BANDS: readonly (readonly [number, number, string])[] = [
  [SURFACE, 60, '#7cc4f2'],
  [60, 70, '#5aaee6'],
  [70, 80, '#3f8fd0'],
  [80, 90, '#2a6bb0'],
  [90, 112, '#1b4a86'],
]

/** 水の そこ ほう(うしろ): そこ に いくほど まっくら */
function WaterBack({ t }: SceneProps) {
  const dark = span(t, SPLASH, SINK_END)
  return (
    <>
      {BANDS.map(([from, to, color]) => (
        <rect key={from} x={BANK_EDGE} y={from} width={112 - BANK_EDGE} height={to - from} fill={color} />
      ))}
      {/* そこ の ほう の 見えない くらやみ: 水に もぐる ほど こく なる */}
      <rect x={BANK_EDGE} y="74" width={112 - BANK_EDGE} height="38" fill="#071a38" opacity={0.7 * dark} />
    </>
  )
}

/** 水めん の ゆれ と、手前の うすい 水(人の 上に かぶせる) */
function WaterFront({ t }: SceneProps) {
  const w = wave(t, 1.6)
  return (
    <>
      <rect x={BANK_EDGE} y={SURFACE} width={112 - BANK_EDGE} height={112 - SURFACE} fill="#6bb9ec" opacity="0.28" />
      <path d={`M${BANK_EDGE} ${SURFACE} q8 ${-1.6 + w * 0.8} 16 0 t16 0 t16 0 t16 0 t16 0`} fill="none" stroke="#e8f7ff" strokeWidth="1.2" strokeLinecap="round" opacity="0.9" />
    </>
  )
}

/** とびこんだ しぶき(ぱっと ひろがって おちる) */
function Splash({ t }: { readonly t: number }) {
  const p = span(t, SPLASH, SPLASH + 0.7)
  if (p <= 0 || p >= 1) return null
  const drops = [-1, -0.5, 0, 0.5, 1]
  return (
    <g fill="#e8f7ff" opacity={1 - p * p}>
      {drops.map((d, i) => {
        const up = (14 - Math.abs(d) * 4) * easeOut(p) - 14 * p * p * 0.9
        return <circle key={d} cx={DIVE_X + d * 9 * easeOut(p)} cy={SURFACE - up} r={Math.max(0, 1.7 - i * 0.05 - p * 0.6)} />
      })}
      <ellipse cx={DIVE_X} cy={SURFACE + 0.5} rx={4 + p * 12} ry={0.9} opacity="0.7" />
    </g>
  )
}

/** あわ: 子の 口から ぶくぶく のぼる */
function Bubbles({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = span(t, SPLASH + 0.5, SPLASH + 0.8) * (1 - span(t, DONE - 1.5, DONE - 0.5))
  if (show <= 0) return null
  return (
    <g fill="none" stroke="#f2fbff" strokeWidth="0.7" opacity={0.85 * show}>
      {[0, 0.33, 0.66].map((o, i) => {
        const p = (((t - SPLASH) * 0.5 + o) % 1 + 1) % 1
        const by = y - p * 30
        if (by < SURFACE + 1) return null
        return <circle key={o} cx={x + Math.sin(p * 9 + i * 2) * 2 + 1.5} cy={by} r={1.1 + i * 0.5 + p * 0.5} />
      })}
    </g>
  )
}

/** 小さな さかな。浅い ところ で ゆうゆう およぐ(そこ は 見えない) */
function Fish({ t }: SceneProps) {
  const p = span(t, SPLASH + 0.2, SINK_END - 0.6)
  if (p <= 0 || p >= 1) return null
  const x = 108 - p * 50
  const y = 62 + Math.sin(p * 6) * 1.5
  const tail = wave(t, 0.4) * 3
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M3 0 L7.4 ${-2.4 + tail * 0.3} L7.4 ${2.4 + tail * 0.3} Z`} fill="#f09a4a" />
      <ellipse cx="0" cy="0" rx="4.6" ry="2.6" fill="#ffb366" />
      <circle cx="-2.4" cy="-0.5" r="0.6" fill="#3a2a20" />
    </g>
  )
}

/** 子の 場所と かっこう(1人 を 1か所 で 描く) */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: 22, start: WALK_START, end: WALK_END, build: 'child', height: HEIGHT })
  if (t < JUMP) {
    // 岸を あるいて きて、池の ふち で 水を のぞく
    const peek = span(t, WALK_END, JUMP - 0.1)
    return { ...w, y: SURFACE, face: 'normal' as const, pose: { ...w.pose, torso: peek * 12, head: peek * 14 }, gazeY: peek }
  }
  if (t < SPLASH) {
    // ぴょーん: ふちから 池の まんなかへ、放物線
    const j = span(t, JUMP, SPLASH)
    const x = 22 + (DIVE_X - 22) * j
    const y = SURFACE - 6 * Math.sin(j * Math.PI) + ENTER * j * j * j
    const crouch = 1 - span(t, JUMP, JUMP + 0.15)
    return {
      ...w,
      x,
      y: y + crouch * 2,
      facing: 'right' as const,
      squash: 1,
      face: 'joy' as const,
      pose: { rightArm: { swing: 150, bend: 10 }, leftArm: { swing: 140, bend: 10 }, leftLeg: { swing: 25, bend: 50 }, rightLeg: { swing: 10, bend: 40 }, torso: -4 },
      gazeY: 0,
    }
  }
  // しずむ: まえを むいて、うでを あげ、ゆっくり おちる
  const sink = span(t, SPLASH, SINK_END, easeOut)
  const turn = turnAround(t, SPLASH + 0.1, 'right', 'front')
  const y = SURFACE + ENTER + (DEEPEST - SURFACE - ENTER) * sink
  const uneasy = span(t, SPLASH + 1.6, SINK_END - 0.4)
  const bob = t > SINK_END ? wave(t, 2.2) * 0.8 : 0
  const arms = mix(t, SPLASH, SINK_END, 150, 125, easeInOut)
  return {
    x: DIVE_X + (turn.facing === 'front' ? 0 : 0),
    y: y + bob,
    facing: turn.facing,
    squash: turn.squash,
    build: 'child' as const,
    height: HEIGHT,
    face: (uneasy > 0.2 ? 'worried' : 'surprised') as 'worried' | 'surprised',
    gazeY: 1,
    pose: { rightArm: { swing: arms, bend: 10 }, leftArm: { swing: arms, bend: 10 }, leftLeg: { swing: 4, bend: 0 }, rightLeg: { swing: -4, bend: 0 } },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const headY = kid.y - HEIGHT * 0.88
  const wonder = span(t, SINK_END - 1.2, SINK_END - 0.8, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Land t={t} />
        <WaterBack t={t} />
        <Fish t={t} />
        <Layer opacity={span(t, WALK_START - 0.4, WALK_START - 0.1)}>
          <Person {...kid} look={LOOKS.boy} />
        </Layer>
        <WaterFront t={t} />
        <Splash t={t} />
        <Bubbles t={t} x={DIVE_X} y={Math.min(headY + 4, 90)} />
        {/* そこが 見えない「?」 と ためいき の あわ */}
        <Question x={DIVE_X + 14} y={headY - 2} show={wonder * (1 - span(t, DONE - 1.4, DONE - 0.6))} t={t} size={9} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '池の きしに 子が あるいてくる', sound: 'pop' },
    { at: JUMP, label: 'ぴょーんと とびこむ' },
    { at: SPLASH, label: 'しずむ。水が くらくなる', sound: 'pop' },
    { at: SINK_END - 1.2, label: 'そこが 見えない。ふかいなあ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '深 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
