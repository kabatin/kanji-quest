/*
 * 波(なみ): 海の みずの 皮が めくれあがって、ざぶん と くだける。浜の 子が びっくりして、よろこぶ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … ざぶん と はねた みずの しぶき(2つぶ と、下から はねあがる しぶき)
 *   4〜8画目(皮)    … めくれあがった 波の かたまり(せなか の うねり、てっぺん、まく れた 先)
 *   (くだけた 波の かたち は ぴったり ではなく、だいたい 同じ場所・同じ 向き)
 *
 * ながれ
 *   浜で 子が 海を ながめている → 水平線の ほうで 海の みずが むくむくと もりあがる
 *   → 子が 「えっ」と 見上げる → 皮が めくれる ように 波が 前へ くるりと まくれて、ざぶん
 *   → しぶき が とんで、子は びっくり → 足もと まで あわが きて、うれしくて ぴょんぴょん
 *   → ほね が ひかって、絵が うすくなり、字「波」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, byTime, LOOKS, mixLimb, PALETTE, Person, Seashore, shade } from '../sceneFigures'

const CHAR = '波'

/** くぎり の時間(秒) */
const SWELL = 1.3
const LOOK_UP = 2.6
const CURL = 3.0
const CRASH = 3.9
const RUSH = 4.3
const JOY = 5.1
const INK = 6.3
const DONE = 9.0
const DURATION = 9.8

const HORIZON = 34
/** なみうちぎわ(これより 下が 砂はま) */
const SHORE = 62
/** 子の 足もと */
const GIRL_X = 90
const GIRL_FEET = 95
const FOAM = '#ffffff'
const WAVE_BODY = '#58b4ea'
const WAVE_SHADE = '#2f86c8'

const r2 = (n: number) => Math.round(n * 100) / 100

/**
 * めくれる 波。k = 高さ(0〜1)、curl = 先が まえ(右)へ まくれる 度合い(0〜1)、
 * 左がわ は ゆるい うねり、右がわ は 切りたった 面。
 */
function Wave({ k, curl, crashed }: { readonly k: number; readonly curl: number; readonly crashed: number }) {
  if (k <= 0.01 || crashed >= 1) return null
  const baseY = SHORE - 2
  const topY = baseY - 44 * k
  // くだけながら 少し まえ へ すすむ
  const topX = 34 + 12 * curl + 8 * crashed
  const lipX = topX + 6 + 16 * curl
  const lipY = topY + 4 + 14 * curl
  const faceX = topX + 4 + 4 * curl
  const hollowY = topY + 14 + 6 * curl
  const outline = [
    `M-4 ${baseY}`,
    `L-4 ${r2(baseY - 8 * k)}`,
    `C ${r2(topX * 0.35)} ${r2(baseY - 10 * k)} ${r2(topX - 16)} ${r2(topY + 10 * k)} ${r2(topX)} ${r2(topY)}`,
    `Q ${r2(topX + 9 + 7 * curl)} ${r2(topY - 3 * k)} ${r2(lipX)} ${r2(lipY)}`,
    `Q ${r2(lipX - 6)} ${r2(lipY - 1 - 3 * curl)} ${r2(faceX + 1)} ${r2(hollowY)}`,
    `C ${r2(faceX - 1)} ${r2(topY + 26 * k)} ${r2(faceX + 1)} ${r2(baseY - 8 * k)} ${r2(faceX + 4)} ${r2(baseY)}`,
    'Z',
  ].join(' ')
  const lipFoam = `M${r2(topX - 4)} ${r2(topY + 2)} Q ${r2(topX + 9 + 7 * curl)} ${r2(topY - 3 * k)} ${r2(lipX)} ${r2(lipY)}`
  return (
    <g>
      <path d={outline} fill={WAVE_BODY} />
      {/* うねり の 下がわ の かげ */}
      <path d={`M-4 ${baseY} L-4 ${r2(baseY - 8 * k)} C 6 ${r2(baseY - 8 * k)} ${r2(topX * 0.5)} ${r2(baseY - 14 * k)} ${r2(topX - 4)} ${r2(baseY - 22 * k)} L${r2(faceX + 4)} ${baseY} Z`} fill={WAVE_SHADE} />
      {/* まくれた 内がわ(くぼみ) */}
      {curl > 0.15 && <path d={`M${r2(lipX)} ${r2(lipY)} Q ${r2(lipX - 6)} ${r2(lipY - 1 - 3 * curl)} ${r2(faceX + 1)} ${r2(hollowY)} Q ${r2(lipX - 4)} ${r2(lipY + 7)} ${r2(lipX)} ${r2(lipY)} Z`} fill={WAVE_SHADE} />}
      <path d={lipFoam} fill="none" stroke={FOAM} strokeWidth={r2(1.8 + 1.4 * curl)} strokeLinecap="round" />
      {/* くだけた あわ の もりあがり(波の 足もと) */}
      <g fill={FOAM} opacity={(0.55 + 0.45 * crashed) * (1 - crashed)}>
        <circle cx={r2(faceX + 2)} cy={baseY - 1} r={r2(3 + 1.5 * crashed)} />
        <circle cx={r2(faceX - 5 - 6 * crashed)} cy={baseY} r={r2(2.5 + 1.5 * crashed)} />
        <circle cx={r2(faceX + 9 + 8 * crashed)} cy={baseY + 0.5} r={r2(2.2 + 1.2 * crashed)} />
      </g>
    </g>
  )
}

/** 砂の 上を はいあがる あわ(波が くだけた あと) */
function RushFoam({ p }: { readonly p: number }) {
  if (p <= 0) return null
  const edge = 18 + 56 * p
  const ret = mix(p, 0.75, 1, 1, 0.5)
  return (
    <g opacity={Math.min(1, p * 4) * ret}>
      <path d={`M-4 ${SHORE} L-4 ${SHORE + 15} Q ${r2(edge * 0.4)} ${SHORE + 17} ${r2(edge)} ${SHORE + 11} Q ${r2(edge + 3)} ${SHORE + 5} ${r2(edge - 3)} ${SHORE} Z`} fill={shade(PALETTE.sea, 0.05)} />
      <path d={`M${r2(edge + 1)} ${SHORE + 6} Q ${r2(edge + 2)} ${SHORE + 9} ${r2(edge)} ${SHORE + 11} Q ${r2(edge * 0.4)} ${SHORE + 17} -4 ${SHORE + 15}`} fill="none" stroke={FOAM} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  )
}

/** しぶき: くだけた ところから ほうぶつせんで とぶ つぶ(氵) */
const DROPS: readonly { readonly vx: number; readonly vy: number; readonly r: number }[] = [
  { vx: 12, vy: -30, r: 1.9 },
  { vx: 22, vy: -24, r: 1.5 },
  { vx: 6, vy: -36, r: 1.7 },
  { vx: 30, vy: -18, r: 1.3 },
  { vx: -4, vy: -28, r: 1.4 },
  { vx: 17, vy: -34, r: 1.2 },
]

function Spray({ t }: SceneProps) {
  const p = t - CRASH
  if (p <= 0 || p > 1.5) return null
  return (
    <g fill={FOAM} stroke={PALETTE.sea} strokeWidth="0.4">
      {DROPS.map((d, i) => {
        const x = 60 + d.vx * p
        const y = 40 + d.vy * p + 36 * p * p
        return <circle key={i} cx={r2(x)} cy={r2(y)} r={r2(Math.max(0, d.r * (1 - p / 1.6)))} opacity={Math.min(1, (1.5 - p) * 2)} />
      })}
    </g>
  )
}

/** 子。浜に たって 海を ながめ、波に びっくりして、よろこぶ */
function Girl({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.7, backOut)
  if (pop <= 0) return null
  const face = t < SWELL + 0.6 ? 'smile' : t < JOY ? 'surprised' : 'joy'
  const look = span(t, SWELL + 0.3, LOOK_UP, easeOut) * (1 - span(t, CRASH + 0.4, CRASH + 1.0))
  // びっくり: りょうてを ひらいて うしろ へ 少し のけぞる。よろこび: 手を あげて ぴょんぴょん
  const startle = span(t, CRASH, CRASH + 0.3, easeOut)
  const cheer = span(t, JOY, JOY + 0.4, easeOut)
  const hop = Math.abs(wave(t - JOY, 0.6)) * 3.2 * during(t, JOY, INK + 0.1, 0.1)
  const arm = mixLimb(mixLimb({ swing: 4, bend: 6 }, { swing: 60, bend: 20 }, startle), { swing: 140, bend: 15 + wave(t, 0.5) * 10 }, cheer)
  return (
    <Layer scale={pop} origin={[GIRL_X, GIRL_FEET]}>
      <Person x={GIRL_X} y={GIRL_FEET} facing="left" height={44} build="child" look={LOOKS.girl} face={face} lift={hop} lean={-5 * startle * (1 - cheer)} pose={{ rightArm: arm, leftArm: arm, head: -10 * look }} />
    </Layer>
  )
}

/** にぎやかし: かもめ が 水平線 の うえ を ゆっくり とぶ */
function Gull({ t }: SceneProps) {
  const x = 112 - span(t, 0.6, INK, (v) => v) * 70
  return <Bird x={r2(x)} y={r2(14 + Math.sin(t * 1.8) * 2)} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const rise = span(t, SWELL, CURL, easeInOut)
  const curl = span(t, CURL, CRASH, easeIn)
  // くだけて ひくく なる
  const collapse = span(t, CRASH, CRASH + 0.7, easeOut)
  const k = rise * (1 - collapse * 0.95)
  const rush = span(t, RUSH, RUSH + 1.6, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Seashore t={t} horizon={HORIZON} shore={SHORE} tide={1 - rise * 0.7} sky={byTime(0, '#bfe6fb', '#f8c9a6', '#27395f')} />
        <Gull t={t} />
        <Wave k={k} curl={curl * (1 - collapse)} crashed={collapse} />
        <RushFoam p={rush} />
        <Spray t={t} />
        <Girl t={t} />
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
    { at: 0, label: '浜で 子が 海を ながめる', sound: 'pop' },
    { at: SWELL, label: '海の みずが むくむく もりあがる' },
    { at: CURL, label: '皮が めくれる ように 波が まくれる', sound: 'pop' },
    { at: CRASH, label: 'ざぶん! しぶき が とぶ', sound: 'pop' },
    { at: JOY, label: '子は うれしくて ぴょんぴょん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '波 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
