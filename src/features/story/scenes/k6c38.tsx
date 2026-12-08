/*
 * 永(ながい): えだわかれした 川を、さかなが ずっと およぐ。(空から 見た 川の 絵)
 *
 * ほね(画と絵の対応)
 *   1画目(てん)  … わきみずの 小さな ながれ(さかなが ここから ながされてくる)
 *   2画目        … 川の ほんりゅう(よこに のびて、まっすぐ 下へ、さいごに 左へ まがる)
 *   3画目        … 左へ わかれる えだ川
 *   4画目        … 右の うえから あわさる えだ川
 *   5画目        … 右の 下へ わかれる えだ川
 *
 * ながれ
 *   わきみずが ぷくぷく → 川が ながれだして えだわかれする
 *   → 小さな さかなが わきみずから ながされて、川に ぽちゃん。えだ川の わかれ目で「どっち?」と まよう
 *   → ほんりゅうを えいっと すすむと、どこまでも およげて うれしい
 *   → ほね が ひかって、絵が うすくなり、字「永」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flower, Hearts, PALETTE, Question, Rock, Tuft } from '../sceneFigures'

const CHAR = '永'

/** くぎり の時間(秒) */
const SPRING = 0.2
const RIVER = 1.0
const FISH_IN = 2.3
const SWIM = 3.2
const SWIM_END = 7.5
const INK = 8.4
const DONE = 10.8
const DURATION = 11.6

/** かわの はば(水)と きし(すな)の はば */
const MAIN_W = 8
const BRANCH_W = 6.2
const BANK_EXTRA = 3

/** さかなが すすむ みち(1画目の ながれ → ぽちゃん → 2画目の まっすぐ → さいごの まがり) */
const ROUTE: readonly (readonly [number, number])[] = [
  [45.5, 13.3], [49, 15.2], [52.3, 17.7], [55.1, 20.6], [56.3, 22.3],
  [56.2, 29], [55.9, 37.4],
  [56, 50.6], [55.9, 63.8], [55.8, 77], [55.7, 88.2], [52, 90.2], [47.2, 90.2],
]
/** ROUTE の 先頭から ぽちゃん(川に はいる 点)までの きょり・ぜんぶの きょり */
const SEGMENTS = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]))
const CUMULATIVE = SEGMENTS.reduce<number[]>((acc, len) => [...acc, acc[acc.length - 1] + len], [0])
const STREAM_END = CUMULATIVE[4]
const SPLASH_AT = CUMULATIVE[6]
const TOTAL = CUMULATIVE[CUMULATIVE.length - 1]

/** みち の上の 点(きょり d) */
function routePoint(d: number): readonly [number, number] {
  const dd = Math.min(Math.max(d, 0), TOTAL)
  let i = 0
  while (i < SEGMENTS.length - 1 && CUMULATIVE[i + 1] < dd) i += 1
  const k = SEGMENTS[i] === 0 ? 0 : (dd - CUMULATIVE[i]) / SEGMENTS[i]
  return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * k, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * k]
}

/** さかなの むき(度)。すこし 先と 後ろ の 点を 結んで なめらかに */
function routeAngle(d: number): number {
  const a = routePoint(d - 2.5)
  const b = routePoint(d + 2.5)
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
}

/** さかなが いる ときの 場所・むき・大きさ(1 = ふつう) */
function fishState(t: number) {
  const run = span(t, SWIM, SWIM_END, easeInOut)
  const d = run * TOTAL
  const [x, y] = routePoint(d)
  // ながれの 上から ぽちゃん まで は ぴょんと はねる
  const hop = d > STREAM_END && d < SPLASH_AT ? Math.sin(((d - STREAM_END) / (SPLASH_AT - STREAM_END)) * Math.PI) : 0
  // ついたら うれしくて ぴょん
  const cheer = Math.sin(span(t, SWIM_END, SWIM_END + 0.7) * Math.PI)
  const appear = Math.max(0, backOut(span(t, FISH_IN, FISH_IN + 0.5)))
  return { x, y, angle: routeAngle(d), scale: appear * (1 + hop * 0.35 + cheer * 0.3), d, run }
}

/** 空から 見た さかな。+x が あたま(口)。おびれを ふる */
function Fish({ t, x, y, angle, scale, speed }: { readonly t: number; readonly x: number; readonly y: number; readonly angle: number; readonly scale: number; readonly speed: number }) {
  if (scale <= 0) return null
  const swing = wave(t, 0.45) * (14 + speed * 14)
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale * 1.35})`}>
      {/* おびれ: つけねを じくに ふる */}
      <g transform={`translate(-3.6 0) rotate(${swing})`}>
        <path d="M0 0 L-4.4 -2.6 Q-3.4 0 -4.4 2.6 Z" fill={FISH.dark} />
      </g>
      {/* むなびれ(左右) */}
      <ellipse cx="1.2" cy="-2.1" rx="1.5" ry="0.8" transform="rotate(-30 1.2 -2.1)" fill={FISH.dark} />
      <ellipse cx="1.2" cy="2.1" rx="1.5" ry="0.8" transform="rotate(30 1.2 2.1)" fill={FISH.dark} />
      <ellipse cx="0" cy="0" rx="4.6" ry="2.3" fill={FISH.body} />
      <path d="M-3.2 0 L1.6 0" stroke={FISH.light} strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="2.7" cy="-1.1" r="0.62" fill="#3a2a22" />
      <circle cx="2.7" cy="1.1" r="0.62" fill="#3a2a22" />
    </g>
  )
}

const FISH = { body: '#ff9a4a', dark: '#e8742a', light: '#ffc98a' } as const

/** わきみず の 池: ぷくぷく あわが わく */
function SpringPool({ t }: { readonly t: number }) {
  const pop = Math.max(0, backOut(span(t, 0, 0.5)))
  const ring = (offset: number) => {
    const p = ((t + offset) % 1.4) / 1.4
    return <circle key={offset} cx="43.5" cy="12.5" r={1 + p * 4.2} fill="none" stroke="#ffffff" strokeWidth="0.6" opacity={(1 - p) * 0.8 * pop} />
  }
  return (
    <g>
      <circle cx="43.5" cy="12.5" r={6.2 * pop} fill={PALETTE.sand} />
      <circle cx="43.5" cy="12.5" r={4.9 * pop} fill={PALETTE.water} />
      {ring(0)}
      {ring(0.7)}
    </g>
  )
}

/** さかなの うしろに 出る あわ */
function Bubbles({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g fill="#ffffff" opacity={show * 0.85}>
      {[0, 1, 2].map((k) => {
        const p = ((t * 1.3 + k / 3) % 1)
        return <circle key={k} cx={x - 3 + Math.sin(k * 5 + t * 3) * 1.6} cy={y - 3 - p * 5} r={0.5 + (k % 2) * 0.35} opacity={1 - p} />
      })}
    </g>
  )
}

/** ぽちゃん の みずしぶき(ひろがる わ) */
function Splash({ t, at, x, y }: { readonly t: number; readonly at: number; readonly x: number; readonly y: number }) {
  const p = span(t, at, at + 0.7, easeOut)
  if (p <= 0 || p >= 1) return null
  return <circle cx={x} cy={y} r={1.5 + p * 4.5} fill="none" stroke="#ffffff" strokeWidth="0.9" opacity={1 - p} />
}

/** 川の ひとすじ: きし(すな)の 上に 水。0〜1 で 上流から ながれて ひろがる */
function Stream({ n, width, grow }: { readonly n: number; readonly width: number; readonly grow: number }) {
  return (
    <>
      <Bone char={CHAR} n={n} color={PALETTE.sand} width={width + BANK_EXTRA} to={grow} />
      <Bone char={CHAR} n={n} color={PALETTE.water} width={width} to={grow} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const fish = fishState(t)
  const wander = during(t, SWIM + 1.9, SWIM + 3.1, 0.25)
  const swimming = fish.run > 0 && fish.run < 1 ? 1 : 0
  const splashAt = SWIM + landingTime()
  return (
    <>
      <Layer opacity={ink.picture}>
        <rect x="0" y="0" width="109" height="109" fill={PALETTE.grass} />
        <Tuft x={10} y={16} />
        <Tuft x={92} y={26} />
        <Tuft x={30} y={100} />
        <Tuft x={96} y={98} />
        <Tuft x={72} y={14} />
        <Rock x={20} y={21} size={5} grow={span(t, 0, 0.5, easeOut)} />
        <Rock x={78} y={96} size={5.5} grow={span(t, 0, 0.5, easeOut)} />
        <Flower x={69} y={22} grow={span(t, 0.2, 0.7, easeOut)} />
        <Flower x={9} y={42} color="#ffd24a" grow={span(t, 0.3, 0.8, easeOut)} />
        <Flower x={98} y={50} grow={span(t, 0.4, 0.9, easeOut)} />
        <Flower x={7} y={96} color="#ffd24a" grow={span(t, 0.5, 1, easeOut)} />

        <SpringPool t={t} />
        <Stream n={1} width={4.4} grow={span(t, SPRING + 0.3, SPRING + 0.9)} />
        <Stream n={2} width={MAIN_W} grow={span(t, RIVER, RIVER + 1.6)} />
        <Stream n={3} width={BRANCH_W} grow={span(t, RIVER + 0.9, RIVER + 1.7)} />
        <Stream n={4} width={BRANCH_W} grow={span(t, RIVER + 0.9, RIVER + 1.6)} />
        <Stream n={5} width={BRANCH_W} grow={span(t, RIVER + 1.2, RIVER + 2)} />

        <Bubbles t={t} x={fish.x} y={fish.y} show={swimming} />
        <Splash t={t} at={splashAt} x={ROUTE[6][0]} y={ROUTE[6][1]} />
        <Fish t={t} x={fish.x} y={fish.y} angle={fish.angle} scale={fish.scale} speed={swimming > 0 ? 1 : 0} />
        <Question x={fish.x + 5} y={fish.y - 5} show={wander} t={t} size={7} />
        <Hearts t={t} x={fish.x + 4} y={fish.y - 4} show={during(t, SWIM_END - 0.3, INK - 0.2, 0.25)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** ぽちゃん の 時刻(さかなが 川に はいる しゅんかん) */
function landingTime(): number {
  // easeInOut を さかのぼって、きょり SPLASH_AT に とどく 時刻 を さがす
  const goal = SPLASH_AT / TOTAL
  let lo = 0
  let hi = 1
  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2
    if (easeInOut(mid) < goal) lo = mid
    else hi = mid
  }
  return lo * (SWIM_END - SWIM)
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'わきみずが ぷくぷく', sound: 'pop' },
    { at: RIVER, label: '川が ながれて えだわかれ' },
    { at: SWIM, label: 'さかなが ながされて、川に ぽちゃん', sound: 'pop' },
    { at: SWIM + 1.9, label: 'どっちへ いこう?' },
    { at: SWIM_END - 0.3, label: 'どこまでも およげて うれしい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '永 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
