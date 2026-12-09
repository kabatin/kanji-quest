/*
 * 潮(しお): あさ、はまべで 子が 見ていると、うみの 水が ざざーっと みちて くる。みちしおの「しお」。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵)   … 左がわ。うちよせる 水の しずく(絵では 水の いきおい として 字に そろう)
 *   4〜11画目       … まんなか。のぼる 朝日(日)と、水平線 の 上の ひかり
 *   12〜15画目(月)  … 右がわ。まだ そらに のこっている 朝の 月
 *   (人と 水が 字の 形に ぴったり 重ならなくても、だいたい 同じ 場所・同じ 向き で よい)
 *
 * ながれ
 *   朝日が のぼる → 子が はまべを あるいてきて 立ちどまり、うみを 見る(足あと が のこる)
 *   → 水が ざざーっと すこしずつ みちて きて、子は「はっ」→ うれしくて ぴょんぴょん
 *   → ふりむいて、りょうてを 上げて にっこり → ほね が ひかって、絵が うすくなり、字「潮」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Footprint, LOOKS, mixColor, mixLimb, Notice, PALETTE, Person, Seashore, shade, turnAround, walk, walkPrints } from '../sceneFigures'

const CHAR = '潮'

/** くぎり の時間(秒) */
const WALK_START = 0.6
const STOP = 2.3
/** 水が みちはじめる/みちきる */
const TIDE_FROM = 2.9
const TIDE_TO = 6.0
/** 子が ふりむいて よろこぶ */
const TURN = 6.1
const INK = 7.2
const DONE = 10.2
const DURATION = 10.8

const HORIZON = 44
const SHORE = 60
/** 子の 足もと(すなはま) */
const FEET = 90
const STAND_X = 30
/** 水の ふちが とどく いちばん 上と下(足もとの すこし てまえ で とまる) */
const TIDE_LOW = SHORE + 1
const TIDE_HIGH = 85

const WALK_PLAN = { from: -12, to: STAND_X, start: WALK_START, end: STOP, build: 'child', height: 44 } as const

/** 水の ふち の たかさ(x のばしょ ごと に ゆれる)。みちる とき は ざざーっと 波が おしよせる */
function tideLevel(t: number): number {
  const rise = easeInOut(span(t, TIDE_FROM, TIDE_TO))
  // 波は おしては すこし ひく をくりかえしながら 上がってくる
  const surge = Math.sin(((t - TIDE_FROM) / 0.9) * Math.PI * 2) * 1.6 * during(t, TIDE_FROM, TIDE_TO + 0.4, 0.3)
  return mix(rise, 0, 1, TIDE_LOW, TIDE_HIGH) + surge
}

function edgeY(t: number, x: number): number {
  return tideLevel(t) + Math.sin(x * 0.2 + t * 2.4) * 1.1
}

/** 水が すなはま へ みちて くる。ぬれた すなが 水の 下に のこる */
function RisingTide({ t }: SceneProps) {
  const xs = Array.from({ length: 29 }, (_, i) => -2 + i * 4)
  const edge = xs.map((x) => `L${x} ${edgeY(t, x).toFixed(2)}`).join(' ')
  const back = [...xs].reverse().map((x) => `L${x} ${(edgeY(t, x) + 3).toFixed(2)}`).join(' ')
  const top = SHORE - 3
  return (
    <g>
      {/* ぬれた すな(水が ひいた あと のように こい) */}
      <path d={`M-2 ${top} L111 ${top} ${back} Z`} fill={shade(PALETTE.sand, 0.12)} />
      <path d={`M-2 ${top} L111 ${top} ${[...xs].reverse().map((x) => `L${x} ${edgeY(t, x).toFixed(2)}`).join(' ')} Z`} fill={PALETTE.sea} />
      <path d={`M-2 ${edgeY(t, -2).toFixed(2)} ${edge}`} fill="none" stroke={PALETTE.foam} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/** のぼる 朝日。水平線の 下から ぽっかり 出てくる(うみ が 朝日を かくす よう、うみ より 先に 描く) */
function Sunrise({ t }: SceneProps) {
  const k = span(t, 0, 5, easeOut)
  const y = mix(k, 0, 1, HORIZON + 8, 29)
  return (
    <g>
      <circle cx="56" cy={y} r={mix(k, 0, 1, 15, 21)} fill="#fff6c9" opacity={0.55} />
      <circle cx="56" cy={y} r="9" fill={PALETTE.sun} />
      <circle cx="53.5" cy={y - 2.5} r="3.6" fill="#fff0b3" opacity="0.7" />
    </g>
  )
}

/** 朝の 月。日が のぼる ほど うすくなる(右がわ の 12〜15画目 の あたり) */
function MorningMoon({ t }: SceneProps) {
  const fade = 0.95 - 0.6 * span(t, 0, 6)
  return (
    <g opacity={fade}>
      <circle cx="87" cy="22" r="7" fill="#fdf6d8" />
      <circle cx="84.6" cy="20.4" r="1.6" fill="#efe5bd" />
      <circle cx="89" cy="25" r="1.1" fill="#efe5bd" />
    </g>
  )
}

/** かもめ が 1わ、うみの 上を とおりすぎる(にぎやかし) */
function Gull({ t }: SceneProps) {
  const p = span(t, 1.0, 5.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={116 - p * 130} y={16 + Math.sin(p * 6) * 2.4} t={t} flying facing="left" />
}

/** 子の 場所と かっこう。あるく → うみを 見る(うしろすがた)→ びっくり → ふりむいて よろこぶ */
function kidAt(t: number) {
  const walking = walk(t, WALK_PLAN)
  const hop = Math.abs(wave(t - TURN, 0.5)) * 2.6 * during(t, TURN + 0.5, INK - 0.4, 0.15)
  const watching = t >= STOP
  const startled = span(t, TIDE_FROM + 0.4, TIDE_FROM + 0.7, easeOut) * (1 - span(t, TIDE_FROM + 1.4, TIDE_FROM + 1.8))
  const cheer = span(t, TURN + 0.3, TURN + 0.9, easeOut)
  // うみを 見ている とき は あたまを すこし 上げ、びっくり で りょうてが ぱっと ひらく
  const down = { swing: 6, bend: 6 }
  const open = { swing: 38, bend: 8 }
  const up = { swing: 150, bend: 16 + wave(t, 0.5) * 8 }
  const arm = mixLimb(mixLimb(down, open, startled), up, cheer)
  const turn = t < TURN ? turnAround(t, STOP + 0.05, 'right', 'back') : turnAround(t, TURN, 'back', 'front', 0.25, 'right')
  const face = t < STOP ? 'smile' : t < TIDE_FROM + 0.4 ? 'normal' : t < TURN ? 'surprised' : 'joy'
  const base = t < STOP ? { ...walking } : { ...walking, pose: undefined }
  return {
    ...base,
    ...(watching ? turn : {}),
    x: watching ? STAND_X : walking.x,
    y: FEET,
    lift: hop,
    face,
    pose: watching ? { leftArm: arm, rightArm: arm, head: t < TURN ? -4 : 0 } : walking.pose,
  } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const prints = walkPrints(WALK_PLAN)
  const morning = mixColor('#c9bdee', '#bfe6f7', span(t, 0, 5))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <rect x="-2" y="-2" width="113" height={HORIZON + 4} fill={morning} />
        <MorningMoon t={t} />
        <Sunrise t={t} />
        <Seashore t={t} horizon={HORIZON} shore={SHORE} />
        <Gull t={t} />
        <RisingTide t={t} />
        {/* あるいてきた 足あと */}
        {prints.map((p) => (
          <Footprint key={p.at} x={p.x} y={FEET} facing={p.facing} kind="shoe" grow={span(t, p.at, p.at + 0.25)} />
        ))}
        <Layer opacity={span(t, WALK_START - 0.3, WALK_START)}>
          <Person {...kid} look={LOOKS.girl} />
          <Notice x={STAND_X + 7} y={FEET - 48} r={4} show={during(t, TIDE_FROM + 0.4, TIDE_FROM + 1.6, 0.12)} />
        </Layer>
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
    { at: 0, label: '朝日が のぼる', sound: 'pop' },
    { at: WALK_START, label: 'はまべを あるく' },
    { at: TIDE_FROM, label: '水が ざざーっと みちて くる', sound: 'pop' },
    { at: TURN, label: 'みちしお! 子は にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '潮 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
