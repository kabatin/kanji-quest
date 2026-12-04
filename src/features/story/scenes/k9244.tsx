/*
 * 鉄(てつ): きんいろに ぴかぴか ひかっていた かたまりが、雨で ひかりを なくして、黒くて かたい かね(てつ)に なる。
 *
 * ほね(画と絵の対応)
 *   1〜8画目(金) … 左がわの かね の かたまり(てっぺんの やね・よこの すじ・まんなかの たて・ふもとの あし)
 *   9〜13画目(失) … 右がわで かたまりを 見つめる 子(からだ が たて の 画のあたり)と、
 *                    かたまりを たたく ぼう(よこの 画)
 *
 * ながれ
 *   ぴかぴかの 金いろの かたまりが ぽん と でき、子が あるいてきて 大よろこび
 *   → 雲が きて 雨。ひかりが すうっと きえて、かたまりが 黒く なっていく。子は びっくり → しょんぼり
 *   → 雨が やんで、子が ぼうで こんこん たたく。「かん!」と かたい 音 → 黒くて かたい かね「てつ」と わかって にっこり
 *   → ほね が ひかって、絵が うすくなり、字「鉄」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixColor, mixLimb, Person, Rain, Sweat, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '鉄'

/** くぎり の時間(秒) */
const COME = 0.9
const CHEER = 2.6
const CLOUD = 3.4
const FADE_FROM = 4.0
const FADE_TO = 5.8
const RAIN_END = 6.2
const TAP = 6.4
const INK = 8.0
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const GOLD = '#f4c22c'
const GOLD_LIGHT = '#fff0a0'
const IRON = '#3b3d46'
const IRON_LIGHT = '#6a6e7c'

/** 子の 場所(こし の x)。向きは ひだり(かたまり の ほう) */
const KID_X = 70
const KID_HEIGHT = 44
/** かたまり の てっぺん(ぼう で たたく ところ) */
const LUMP_TOP: readonly [number, number] = [40, 52]

/** どのくらい 黒く なったか(0 = 金いろ、1 = 黒い かね) */
function darkness(t: number): number {
  return span(t, FADE_FROM, FADE_TO, easeInOut)
}

/** 金いろ から 黒へ かわる かたまり。金の 字の かたち(やね・はば・あし)に ざっくり そろえる */
function Lump({ t }: SceneProps) {
  const pop = span(t, 0, 0.7, backOut)
  const d = darkness(t)
  const main = mixColor(GOLD, IRON, d)
  const light = mixColor(GOLD_LIGHT, IRON_LIGHT, d)
  const shade = mixColor('#c98f14', '#26272e', d)
  // たたかれた とき、ぷるっと ゆれる(かたいので ほんの少し)
  const hit = Math.max(0, Math.sin(tapPhase(t) * Math.PI * 2)) * during(t, TAP + 0.2, INK - 0.2, 0.2)
  return (
    <Layer scale={Math.max(0, pop)} origin={[28, GROUND]}>
      <ellipse cx="28" cy="97.6" rx="26" ry="2.8" fill="#000000" opacity="0.12" />
      <Layer scaleY={1 - hit * 0.015} origin={[28, GROUND]}>
        {/* ごろっとした かね の かたまり(げんせき)。まるい 山 の かたち */}
        <path d="M6 96 Q4 76 14 62 Q18 48 30 46 Q44 46 48 62 Q54 78 50 96 Z" fill={main} />
        {/* ひかげ(ひだり したがわ) */}
        <path d="M6 96 Q4 76 14 62 Q18 52 24 49 Q18 66 20 80 Q22 90 24 96 Z" fill={shade} />
        {/* めん の きりかえ(かどばった ところ) */}
        <path d="M30 46 Q34 62 32 80 M44 60 Q38 64 32 66" fill="none" stroke={shade} strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
        {/* ひかりの つや。くろく なると きえる */}
        <path d="M36 50 Q43 52 46 60" fill="none" stroke={light} strokeWidth="2.4" strokeLinecap="round" opacity={1 - d * 0.75} />
        <ellipse cx="40" cy="74" rx="2.2" ry="5.5" fill={light} opacity={0.75 * (1 - d * 0.8)} />
      </Layer>
    </Layer>
  )
}

/** たたく 1回ぶんの 位相(0〜1 をくり返す) */
function tapPhase(t: number): number {
  return Math.max(0, (t - TAP) / 0.9) % 1
}

/** 金いろの ぴかぴか。ぽん と できたあと きらきら、雨で きえる */
function Glitter({ t }: SceneProps) {
  const show = during(t, 0.6, FADE_TO - 0.4, 0.3) * (1 - span(t, FADE_FROM, FADE_TO - 0.5))
  if (show <= 0) return null
  const spots: readonly (readonly [number, number, number])[] = [
    [16, 66, 0],
    [38, 46, 0.7],
    [46, 64, 1.3],
    [22, 86, 0.4],
  ]
  return (
    <g opacity={show}>
      {spots.map(([x, y, phase]) => {
        const s = Math.max(0, wave(t + phase, 0.9)) * 3.4
        return <path key={`${x}-${y}`} d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`} fill="#fff6c0" />
      })}
    </g>
  )
}

/** たたく ぼう。子の てまえの うで(右手)に にぎる */
function kidState(t: number) {
  const walking = walk(t, { from: 130, to: KID_X, start: COME, end: CHEER - 0.3, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  const face: Expression = t < CHEER - 0.3 ? 'smile' : t < CLOUD + 1.0 ? 'joy' : t < FADE_FROM + 1.0 ? 'surprised' : t < RAIN_END - 0.2 ? 'sad' : t < TAP + 1.0 ? 'strain' : 'smile'
  return { walking, face }
}

function Kid({ t }: SceneProps) {
  if (t < COME) return null
  const { walking, face } = kidState(t)
  // 2.3 で とまったら、かたまり の ほう(ひだり)を むいたまま
  const walkingNow = t < CHEER - 0.3
  const hitP = tapPhase(t)
  // たたく: ぼうを ふりあげて(0〜0.45)、ふりおろす(0.45〜0.6)、もどる
  const swing = t < TAP ? 0 : hitP < 0.45 ? easeOut(hitP / 0.45) : hitP < 0.6 ? 1 - easeOut((hitP - 0.45) / 0.15) : 0
  const raise = span(t, TAP - 0.5, TAP, easeInOut)
  const tipUp: readonly [number, number] = [LUMP_TOP[0] + 8, LUMP_TOP[1] - 16]
  const tip: readonly [number, number] = [LUMP_TOP[0] + 2 + (1 - swing) * 6, LUMP_TOP[1] - 4 - (1 - swing) * 14]
  const hand: readonly [number, number] = [tip[0] + 14, tip[1] + 10]
  const handUp: readonly [number, number] = [tipUp[0] + 14, tipUp[1] + 10]
  const armOut = mixLimb({ swing: 6, bend: 10 }, { to: swing > 0 || t >= TAP ? hand : handUp }, raise)
  const cheer = during(t, CHEER, CLOUD + 0.6, 0.2)
  const banzai = mixLimb({ swing: 6, bend: 10 }, { swing: 150, bend: 20 }, cheer)
  const sad = span(t, FADE_FROM + 1.0, FADE_FROM + 1.6)
  const pose = walkingNow ? { ...walking.pose, torso: 2 } : { rightArm: t >= TAP - 0.5 ? armOut : banzai, leftArm: mixLimb(banzai, { swing: 4, bend: 10 }, 1 - cheer), torso: sad * (1 - span(t, TAP - 0.3, TAP)) * 8, head: sad * 8 * (1 - span(t, TAP - 0.3, TAP)) }
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 2.2 * cheer
  const turn = turnAround(t, CHEER - 0.3, 'left', 'left')
  const place = walkingNow ? walking : { ...walking, ...turn }
  return (
    <Person
      {...place}
      y={GROUND}
      look={LOOKS.boy}
      face={face}
      lift={hop}
      pose={pose}
      tools={t >= TAP - 0.5 ? { right: { kind: 'stick', tip: [tip[0], tip[1]] } } : undefined}
    />
  )
}

/** かん! と かたい 音 の すじ。たたいた しゅんかん に ぱっと ひろがる */
function Clang({ t }: SceneProps) {
  if (t < TAP) return null
  const p = tapPhase(t)
  const flash = p >= 0.5 && p < 0.9 ? (p - 0.5) / 0.4 : -1
  if (flash < 0) return null
  const [x, y] = LUMP_TOP
  return (
    <g opacity={1 - flash} stroke="#fff6c0" strokeWidth="1.2" strokeLinecap="round">
      {[-60, -20, 20, 60].map((deg) => {
        const rad = ((deg - 90) * Math.PI) / 180
        return <line key={deg} x1={x + Math.cos(rad) * (4 + flash * 3)} y1={y + Math.sin(rad) * (4 + flash * 3)} x2={x + Math.cos(rad) * (8 + flash * 6)} y2={y + Math.sin(rad) * (8 + flash * 6)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const rain = during(t, CLOUD, RAIN_END, 0.5)
  const overcast = rain
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const head = 96 - KID_HEIGHT
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={overcast} sun={[96, 14]} />
        <Lump t={t} />
        <Glitter t={t} />
        <Kid t={t} />
        <Sweat t={t} x={KID_X + 6} y={head + 2} show={during(t, FADE_FROM + 0.8, RAIN_END, 0.2)} />
        <Rain t={t} amount={rain} />
        <Clang t={t} />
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
    { at: 0, label: 'ぴかぴかの 金いろの かたまり', sound: 'pop' },
    { at: COME, label: '子が みつけて 大よろこび' },
    { at: CLOUD, label: '雨で ひかりが きえて いく', sound: 'pop' },
    { at: FADE_TO, label: '黒い かたまりに なって しまった' },
    { at: TAP, label: 'こんこん! 黒くて かたい かね「てつ」', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '鉄 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
