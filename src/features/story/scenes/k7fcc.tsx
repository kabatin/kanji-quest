/*
 * 翌(よく): ひなどりが はねを ひろげて 立つ。つぎの 日、とびたつ。
 *
 * ほね(画と絵の対応)
 *   1〜3画目  … 左の はね(1画目 = はね の ふち、2・3画目 = 羽の すじ)
 *   4〜6画目  … 右の はね(左と おなじ かたち)
 *   7画目(丶) … ひなの くび(あたまの したの ところ)
 *   8画目(一) … ひなの かた の あたり(はね の つけね を 通る よこ)
 *   9・10画目 … ひなの おなか と あし
 *   11画目(一) … 地面(ひなが 立っている ところ)
 *   (絵は 字に ぴったり 重ならなくても よい。はね が ひろがった ひなが 立って いて、
 *    はね が 上の 羽、からだ と 地面 が 下の 立 に あたる)
 *
 * ながれ
 *   ひなが ぽん と 出てくる → 空を 親どりが とんでいく。ひなは うらやましそうに 見上げる
 *   → しょんぼり → 「ぼくも!」と ぐっと 力を入れて はねを ひろげる(うれしい)
 *   → 日が くれて、はねを たたんで ぐうぐう ねる(つぎの 日)
 *   → 朝日が のぼり、目を さまして はねを ひろげ、ばさばさ …… ふわっと とびたつ
 *   → ほね が ひかって、絵が うすくなり、字「翌」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, PALETTE, Sweat } from '../sceneFigures'

const CHAR = '翌'

/** くぎり の時間(秒) */
const MOTHER = 0.9
const SAD = 2.7
const TRY = 3.1
const PROUD = 4.1
const HOP_END = 4.8
/** 日が くれる → ねる → 朝 */
const DUSK = 5.0
const SLEEP = 5.8
const MORNING = 6.9
const WAKE = 7.3
const FLY = 7.7
const INK = 8.9
const DONE = 11.4
const DURATION = 12

/** ひなの まんなか の x と、地面(足の うら) */
const CX = 52
const FEET = 92.5
/** はね の つけね(かた)の 場所 */
const SHOULDER_Y = 70
const SHOULDER_DX = 10
/** はねを ひろげた とき の かたむき(ま上 から 外へ 何度) */
const SPREAD_DEG = 13

const CHICK = '#ffd84a'
const CHICK_LIGHT = '#ffec99'
const WING = '#f7bd33'
const WING_LINE = '#e0971f'
const FOOT = '#f08a2c'
const BLUSH = '#ffb089'

type Face = 'normal' | 'sad' | 'strain' | 'joy' | 'closed'

/** ひなの 顔。look は 目線(x は -1〜1、y は -1 = 上) */
function ChickFace({ face, lookX, lookY }: { readonly face: Face; readonly lookX: number; readonly lookY: number }) {
  const ex = lookX * 1.1
  const ey = lookY * 1.9
  const eyes = (() => {
    if (face === 'closed') return <path d="M46 57.8 q1.6 1.6 3.2 0 M54.8 57.8 q1.6 1.6 3.2 0" fill="none" stroke={PALETTE.eye} strokeWidth="0.9" strokeLinecap="round" />
    if (face === 'joy') return <path d="M46 58.2 q1.6 -2.2 3.2 0 M54.8 58.2 q1.6 -2.2 3.2 0" fill="none" stroke={PALETTE.eye} strokeWidth="0.9" strokeLinecap="round" />
    if (face === 'strain') return <path d="M46 55.8 l3 1.6 l-3 1.6 M58 55.8 l-3 1.6 l3 1.6" fill="none" stroke={PALETTE.eye} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
    return (
      <>
        <circle cx={47.6 + ex} cy={57.4 + ey + (face === 'sad' ? 0.7 : 0)} r="1.35" fill={PALETTE.eye} />
        <circle cx={56.4 + ex} cy={57.4 + ey + (face === 'sad' ? 0.7 : 0)} r="1.35" fill={PALETTE.eye} />
        <circle cx={48.1 + ex} cy={56.9 + ey + (face === 'sad' ? 0.7 : 0)} r="0.4" fill="#ffffff" />
        <circle cx={56.9 + ex} cy={56.9 + ey + (face === 'sad' ? 0.7 : 0)} r="0.4" fill="#ffffff" />
      </>
    )
  })()
  // しょんぼり: まゆ が ハの字(うちがわ が 上)
  const brows = face === 'sad' ? <path d="M45.4 55.4 L49.2 53.8 M54.8 53.8 L58.6 55.4" fill="none" stroke={PALETTE.eye} strokeWidth="0.7" strokeLinecap="round" /> : null
  const by = lookY * 0.9
  const beakOpen = face === 'joy'
  return (
    <>
      {brows}
      {eyes}
      <circle cx="45" cy="62.2" r="1.9" fill={BLUSH} opacity="0.7" />
      <circle cx="59" cy="62.2" r="1.9" fill={BLUSH} opacity="0.7" />
      <path d={`M49.6 ${60.6 + by} L54.4 ${60.6 + by} L52 ${64 + by} Z`} fill={FOOT} />
      {beakOpen && <ellipse cx="52" cy={64.6 + by} rx="1.6" ry="0.9" fill="#c0522a" />}
    </>
  )
}

/** はね 1まい。つけね が 原点、上むき(上へ のびる)の かたち。right は 左右を はんてん */
function WingShape({ x, y, angle, k, right }: { readonly x: number; readonly y: number; readonly angle: number; readonly k: number; readonly right: boolean }) {
  const sx = right ? -k : k
  const rot = right ? angle : -angle
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} ${k})`}>
      <path d="M4 0 L-4 0 Q-15 -12 -14.5 -30 Q-15 -42 -10 -47 Q-4 -50 1 -46 Q6 -50 12 -46 Q16 -38 12 -22 Q9 -8 4 0 Z" fill={WING} />
      <path d="M-8 -43 Q-9.5 -30 -4.5 -13 M1 -44 Q1.5 -29 0.5 -11 M8.5 -42 Q8 -29 3.5 -12" fill="none" stroke={WING_LINE} strokeWidth="1.1" strokeLinecap="round" />
    </g>
  )
}

type ChickState = {
  /** はね の ひろがり(0 = たたむ、1 = ひろげる) */
  readonly spread: number
  /** ばさばさ の つよさ(0〜1) */
  readonly flap: number
  /** 地面から うく 高さ */
  readonly lift: number
  readonly face: Face
  readonly lookX: number
  readonly lookY: number
  /** ぽん と 出る(0〜1) */
  readonly pop: number
  /** ねている とき の 息 */
  readonly breath: number
  /** ぶるぶる ふるえ(力を 入れて いる とき) */
  readonly shake: number
}

function Chick({ t, s }: { readonly t: number; readonly s: ChickState }) {
  if (s.pop <= 0) return null
  const shadow = 1 - Math.min(0.5, s.lift * 0.12)
  const angle = SPREAD_DEG + (1 - s.spread) * (168 - SPREAD_DEG) * (1 - 0) + s.flap * (1 + wave(t, 0.24)) * 22
  const k = 0.42 + 0.58 * s.spread
  const wob = s.shake * wave(t, 0.12) * 1.1
  const behind = s.spread >= 0.45
  const wings = (
    <>
      <WingShape x={CX - SHOULDER_DX} y={SHOULDER_Y} angle={angle} k={k} right={false} />
      <WingShape x={CX + SHOULDER_DX} y={SHOULDER_Y} angle={angle} k={k} right />
    </>
  )
  return (
    <>
      <ellipse cx={CX} cy={FEET + 0.8} rx={15 * s.pop * shadow} ry="2.4" fill="#000000" opacity={0.12 * shadow} />
      <Layer scale={s.pop} origin={[CX, FEET]} y={-s.lift} x={wob}>
        {behind && wings}
        {/* あし */}
        <path d="M47 89.5 v3.4 M43.6 93.2 h3.8 M57 89.5 v3.4 M53.6 93.2 h3.8" fill="none" stroke={FOOT} strokeWidth="1.5" strokeLinecap="round" />
        <Layer scaleY={1 + s.breath * 0.025} origin={[CX, FEET]}>
          <ellipse cx={CX} cy="79" rx="14" ry="13" fill={CHICK} />
          <ellipse cx={CX} cy="82" rx="9" ry="8" fill={CHICK_LIGHT} />
          <circle cx={CX} cy="59" r="9.5" fill={CHICK} />
          <path d="M50 50 q-1 -4 -3 -4 M52 49.6 q0 -5 0 -6 M54 50 q1 -4 3 -3" fill="none" stroke={FOOT} strokeWidth="1.2" strokeLinecap="round" />
          <ChickFace face={s.face} lookX={s.lookX} lookY={s.lookY} />
        </Layer>
        {!behind && wings}
      </Layer>
    </>
  )
}

/** ひなの その ときの すがた */
function chickAt(t: number): ChickState {
  const pop = Math.max(0, backOut(span(t, 0.15, 0.75)))
  const sleeping = t >= SLEEP + 0.2 && t < WAKE
  // はね: ひろげる → たたむ(ねる)→ ひろげる(あさ)
  const first = span(t, TRY, PROUD - 0.2, easeOut)
  const fold = span(t, DUSK + 0.2, SLEEP, easeInOut)
  const second = span(t, WAKE, FLY, easeOut)
  const spread = Math.max(0, Math.min(1, first - fold + second))
  const hop = Math.sin(span(t, PROUD, HOP_END) * Math.PI) * 3
  const lift = hop + mix(t, FLY + 0.2, FLY + 1.0, 0, 6, backOut)
  const flap = Math.max(0, during(t, PROUD, HOP_END, 0.1) * 0.35 + span(t, FLY - 0.3, FLY + 0.2) * (1 - span(t, INK - 0.9, INK - 0.1)))
  // 目線: 親どりを おう → しょんぼり
  const mx = -12 + span(t, MOTHER, MOTHER + 1.8) * 130
  const watching = during(t, MOTHER - 0.1, SAD, 0.3)
  const lookX = Math.max(-1, Math.min(1, (mx - CX) / 50)) * watching
  const lookY = -1 * watching
  const face: Face = t < MOTHER ? 'normal' : t < SAD ? 'normal' : t < TRY ? 'sad' : t < PROUD ? 'strain' : t < DUSK + 0.5 ? 'joy' : sleeping || (t >= DUSK + 0.5 && t < WAKE) ? 'closed' : t < FLY ? 'normal' : 'joy'
  return {
    spread,
    flap,
    lift,
    face,
    lookX,
    lookY,
    pop,
    breath: sleeping ? wave(t - SLEEP, 1.8) : 0,
    shake: during(t, TRY + 0.2, PROUD, 0.15),
  }
}

/** 空を とおる 親どり。ひなは これを 見上げる */
function MotherBird({ t }: SceneProps) {
  const p = span(t, MOTHER, MOTHER + 1.8)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-12 + p * 130} y={17 - Math.sin(p * Math.PI) * 4} t={t} flying facing="right" size={1.8} />
}

/** ねている あいだの「ぐうぐう」。あたまの よこ から のぼる */
function Snore({ t }: SceneProps) {
  const show = during(t, SLEEP + 0.2, WAKE, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#cfe0ff" fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t - SLEEP + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={64 + p * 8 + Math.sin(p * 7) * 1.2} y={50 - p * 14} fontSize={4 + i * 1.3 + p * 2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

/** とびたつ とき、ふわっと おちる 羽毛 */
function Feathers({ t }: SceneProps) {
  const p = span(t, FLY + 0.1, INK - 0.2)
  if (p <= 0) return null
  return (
    <>
      {[0, 1].map((i) => {
        const x = (i === 0 ? 30 : 76) + Math.sin(p * 6 + i * 2) * 4
        const y = 62 + p * 26 + i * 4
        return <ellipse key={i} cx={x} cy={y} rx="2.4" ry="0.9" fill={CHICK_LIGHT} opacity={1 - p * 0.8} transform={`rotate(${Math.sin(p * 6 + i) * 40} ${x} ${y})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const chick = chickAt(t)
  // 日が くれて、つぎの 朝に なる
  const time = mix(t, DUSK, SLEEP, 0, 2) - mix(t, MORNING, WAKE + 0.4, 0, 2)
  const sunY = 13 + mix(t, DUSK, SLEEP, 0, 62) - mix(t, MORNING, WAKE + 0.4, 0, 62)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={time} sun={[88, sunY]} moon={[86, 16]} />
        <MotherBird t={t} />
        <Chick t={t} s={chick} />
        <Sweat t={t} x={61} y={50} show={during(t, TRY + 0.2, PROUD, 0.2)} />
        <Dust x={CX} y={FEET} p={span(t, FLY + 0.15, FLY + 0.9)} reach={16} />
        <Snore t={t} />
        <Feathers t={t} />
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
    { at: 0, label: 'ひなどりが ぽん と 出てくる', sound: 'pop' },
    { at: MOTHER, label: '空を 親どりが とんでいく' },
    { at: TRY, label: '「ぼくも!」と はねを ひろげる', sound: 'pop' },
    { at: DUSK, label: '日が くれて、ぐうぐう ねる' },
    { at: WAKE, label: 'つぎの 日。はねを ひろげて とびたつ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '翌 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
