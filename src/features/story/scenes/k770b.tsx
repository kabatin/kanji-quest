/*
 * 看(みる): まぶしい 日ざしの中、手を 目の 上に かざして、とおくの 立て看板を じっと 見る。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(手) … 目の 上に かざす 手(子の てのひら が ひたいの 上で ひさしに なる)
 *                    ※ 字では 手が 上に 大きく あるが、絵では 子の 背を かえずに 手を ひたいに かざす
 *   5〜9画目(目) … 立て看板(わく・2本の よこ板・下の ふち)。目 の 形と 同じ
 *
 * ながれ
 *   まぶしい 日ざしの中、子が あるいてくる(看板は ひかりで しろく かすんで 見えない)
 *   → 目を ほそめて「?」 → 手を ひたいに かざすと 日ざしが さえぎられて、看板が くっきり
 *   → 「はっ」として にっこり → ほね が ひかって、絵が うすくなり、字「看」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Sun, walk, type Expression, type PersonProps } from '../sceneFigures'

const CHAR = '看'

/** くぎり の時間(秒) */
const WALK = 0.7
const STOP = 2.3
/** 目を ほそめて「?」 */
const SQUINT = 2.5
/** 手を ひたいに かざしはじめる */
const SHADE = 3.9
/** 看板が くっきり 見える */
const CLEAR = 4.6
const GLAD = 5.4
const INK = 6.4
const DONE = 9.4
const DURATION = 10

const GROUND = 100
const KID_FROM = -12
const KID_X = 19
const KID_HEIGHT = 44
/** ひたいに かざした うで: ひじを まえへ ひろげ、てのひらを ひたいの 上に(ひさし) */
const SHADE_ARM = { swing: 112, bend: 128 }

/** 立て看板の うす い 色(木の わく と 白っぽい 板) */
const BOARD_FACE = '#fbf1da'

/** 立て看板。目の 5〜9画目が わく・よこ板。字は 描かない(しるし だけ) */
function Signboard({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.8, backOut)
  const haze = 1 - span(t, SHADE + 0.3, CLEAR, easeInOut)
  return (
    <Layer scaleY={pop} scaleX={0.7 + 0.3 * Math.min(1, pop)} origin={[58, GROUND]} opacity={Math.min(1, pop)}>
      <ellipse cx="58.5" cy="100.6" rx="19" ry="2.2" fill="#000000" opacity="0.1" />
      <rect x="42" y="56" width="32" height="44" rx="1.6" fill={BOARD_FACE} />
      {/* 板に かいた しるし(字ではなく、絵) */}
      <circle cx="49" cy="63" r="3" fill="#e8584f" />
      <rect x="55" y="61.4" width="14" height="3.2" rx="1.4" fill="#4f9be0" />
      <path d="M46 75.6 h14 m-3 -3 l3 3 l-3 3" fill="none" stroke="#3f9c59" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="64" y="73.6" width="5" height="4" rx="1.2" fill="#f0a43c" />
      <rect x="46" y="88" width="16" height="3.2" rx="1.4" fill="#8e6ad6" />
      <circle cx="68" cy="89.6" r="2.4" fill="#55b86e" />
      {[5, 6, 7, 8, 9].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 5 || n === 6 ? 3.6 : 3} />
      ))}
      {/* ひかりで しろく かすんで 見える(手を かざすと はれる) */}
      <rect x="39" y="52" width="38" height="50" rx="3" fill="#ffffff" opacity={haze * 0.78} />
    </Layer>
  )
}

/** 子の 場所・かっこう・顔。まず あるき、ほそめ目、手を かざし、にっこり */
function kidAt(t: number): PersonProps & { readonly face: Expression } {
  const w = walk(t, { from: KID_FROM, to: KID_X, start: WALK, end: STOP, build: 'child', height: KID_HEIGHT })
  const base: PersonProps = { ...w, y: GROUND, build: 'child', height: KID_HEIGHT, look: LOOKS.boy }
  const raise = span(t, SHADE, SHADE + 0.7, easeInOut)
  const rest = t < STOP ? w.pose : { leftArm: { swing: 4, bend: 8 } }
  const pose = { ...rest, leftArm: mixLimb(rest.leftArm ?? { swing: 4, bend: 8 }, SHADE_ARM, raise), head: mix(t, SQUINT, SHADE, 0, 6) - 4 * span(t, GLAD, GLAD + 0.5) }
  const face: Expression = t < SQUINT ? 'normal' : t < SHADE + 0.5 ? 'strain' : t < GLAD ? 'worried' : 'joy'
  return { ...base, pose: t < STOP ? { ...w.pose, leftArm: w.pose.leftArm } : pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // まぶしさ: 子が とまると つよくなり、手で さえぎると やわらぐ
  const glare = span(t, 1.0, STOP + 0.4) * (1 - 0.85 * span(t, SHADE + 0.2, SHADE + 0.8))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} />
        <Sun t={t} x={14} y={13} r={6.6 + glare * 1.8} rays={1} />
        <Signboard t={t} />
        <Person {...kid} />
        <Question x={head[0] + 4} y={head[1] - headR - 5} show={during(t, SQUINT + 0.1, SHADE + 0.3, 0.2)} t={t} size={8} />
        <Notice x={head[0] + 1} y={head[1] - headR - 3} r={headR * 0.9} show={during(t, CLEAR, GLAD, 0.2)} dir={1} />
        {/* まぶしい ひかり: 日ざしの すじ が 子の 顔の ほうへ ゆれる */}
        <g opacity={glare * 0.55} stroke="#fff6c8" strokeWidth="1.4" strokeLinecap="round" fill="none">
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${22 + i * 5} ${20 + i * 4 + wave(t, 1.4, i) * 1.2} L${head[0] - 3} ${head[1] - headR - 2 + i * 3}`} />
          ))}
        </g>
        <rect x="0" y="0" width="109" height="109" fill="#fffbe0" opacity={glare * 0.22} />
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
    { at: 0, label: 'まぶしい 日ざしの中', sound: 'pop' },
    { at: WALK, label: '子が あるいてくる' },
    { at: SQUINT, label: 'まぶしくて 見えない', sound: 'pop' },
    { at: SHADE, label: '手を ひたいに かざす' },
    { at: CLEAR, label: '看板が くっきり 見えた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '看 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
