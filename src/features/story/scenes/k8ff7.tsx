/*
 * 迷(まよう): えんそくの かえりみち、道が いくつにも わかれて、どっちへ いこうか まよう。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(米) … おくで あっちこっちへ わかれて ひろがる 道(まんなかで 十字に まじわり、ななめにも のびる)
 *   7〜9画目(⻌)  … 子が いま あるいてきた 道(ひだり から 来て、したを とおる)
 *
 * ながれ
 *   道が ひろがる → えんそくの かえり、ランドセルの 子が にこにこ あるいてくる
 *   → 先で 道が いくつにも わかれて いるのに 気づく(はっ)
 *   → あっちかな、こっちかな と ゆびさす → 「?」 あたまを かいて あせ
 *   → ほね が ひかって、絵が うすくなり、字「迷」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Sigh, Sweat, walk } from '../sceneFigures'

const CHAR = '迷'

/** くぎり の時間(秒) */
const WALK = 0.9
const STOP = 3.1
const POINT_A = 3.7
const POINT_B = 4.9
const SCRATCH = 6.0
const INK = 7.4
const DONE = 10.0
const DURATION = 10.8

/** 子の 足もと(⻌ の 道の うえ)と 立ちどまる x */
const FEET_Y = 88
const STAND_X = 34
const HEIGHT = 44

/** 道の 色 と ふち の色 */
const ROAD = '#e9cf9c'
const ROAD_EDGE = '#d4b57e'

/** 道 1本: ふち の 上に 道を かさねる */
function Road({ n, width }: { readonly n: number; readonly width: number }) {
  return (
    <>
      <Bone char={CHAR} n={n} color={ROAD_EDGE} width={width + 1.6} />
      <Bone char={CHAR} n={n} color={ROAD} width={width} />
    </>
  )
}

function Roads({ t }: SceneProps) {
  // 道が まんなか から ぽん と ひろがる。子が くる 道(⻌)は ひだり から
  const spread = span(t, 0.1, 1.0, backOut)
  const here = span(t, 0, 0.6, easeOut)
  return (
    <>
      <Layer opacity={here}>
        {/* 画面の 左はし の 外から つづく 道 */}
        <rect x="-4" y="82" width="20" height="6.4" rx="3" fill={ROAD_EDGE} />
        <rect x="-4" y="82.8" width="20" height="4.8" rx="2.4" fill={ROAD} />
        {[7, 8, 9].map((n) => (
          <Road key={n} n={n} width={n === 7 ? 4.4 : 5} />
        ))}
      </Layer>
      <Layer scale={spread} origin={[66, 47]} opacity={Math.min(1, spread * 1.6)}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Road key={n} n={n} width={n === 3 || n === 4 ? 5.6 : 4.8} />
        ))}
      </Layer>
    </>
  )
}

/** 草むら と 小さな 花(道の よこ。字の 画から はなす) */
function Plain({ t }: SceneProps) {
  const sway = wave(t, 2.6) * 6
  return (
    <>
      {[
        [8, 40],
        [100, 14],
        [102, 60],
        [50, 100],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${sway})`}>
          <path d="M-2.4 0 Q-2.6 -3.6 -3.6 -4.6 M0 0 Q0 -4.6 0.6 -5.8 M2.4 0 Q2.8 -3.6 3.8 -4.4" fill="none" stroke={PALETTE.leafDark} strokeWidth="1" strokeLinecap="round" />
        </g>
      ))}
      <circle cx="90" cy="88" r="1.5" fill="#ffffff" />
      <circle cx="90" cy="88" r="0.6" fill={PALETTE.sun} />
      <circle cx="6" cy="68" r="1.5" fill="#ffffff" />
      <circle cx="6" cy="68" r="0.6" fill={PALETTE.sun} />
    </>
  )
}

/** 主役の 子。えんそくの かえり(ランドセル)。にこにこ → はっ → ゆびさし → こまる */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -16, to: STAND_X, start: WALK, end: STOP, build: 'child', height: HEIGHT, armSwing: 16 })
  const hang = { swing: 4, bend: 8 }
  // てまえ(左)の うで で 2本の 道を ゆびさし、さいごに あたまを かく
  const towardEast = { to: [58, 50] as const }
  const towardNorth = { to: [62, 26] as const }
  const base = { x: w.x, y: FEET_Y, build: 'child', height: HEIGHT, facing: w.facing } as const
  const head = personRig({ ...base, pose: {} }).world.head
  const scratch = { to: [head[0] + 1.5, head[1] - 2] as const }
  const a = mixLimb(hang, towardEast, span(t, POINT_A, POINT_A + 0.5, easeInOut))
  const b = mixLimb(a, towardNorth, span(t, POINT_B, POINT_B + 0.5, easeInOut))
  const c = mixLimb(b, scratch, span(t, SCRATCH, SCRATCH + 0.5, easeInOut))
  const scratching = span(t, SCRATCH + 0.5, DONE) > 0 ? wave(t, 0.4) * 5 : 0
  const looksUp = span(t, STOP + 0.1, STOP + 0.5) * -8
  const still = t >= STOP
  const pose = still
    ? { leftArm: c, rightArm: hang, head: looksUp + scratching * 0.3 + (t >= POINT_B ? 6 : 0) }
    : { ...w.pose, head: 4 }
  const face = t < STOP ? 'smile' : t < POINT_A ? 'surprised' : 'worried'
  return (
    <>
      <Person {...w} y={FEET_Y} height={HEIGHT} build="child" look={{ ...LOOKS.boy, hat: 'cap' }} pack="randoseru" face={face} pose={pose} />
      <Notice x={head[0] + 3} y={head[1] - 6} r={7} show={during(t, STOP, POINT_A, 0.15)} dir={1} />
      <Question x={head[0] + 8} y={head[1] - 12} show={during(t, POINT_B + 0.5, DONE - 0.8, 0.3)} t={t} />
      <Sweat t={t} x={head[0] - 4} y={head[1] - 5} show={during(t, SCRATCH, DONE - 1, 0.3)} />
      <Sigh x={head[0] - 4} y={head[1] + 3} p={span(t, SCRATCH + 1, SCRATCH + 2, easeOut)} show={during(t, SCRATCH + 1, SCRATCH + 2, 0.2)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  return (
    <>
      <Layer opacity={ink.picture}>
        {/* 道を うえから 見わたす のはら。ぜんぶ 草の 色 */}
        <rect x="-2" y="-2" width="113" height="113" fill={PALETTE.grass} />
        <rect x="-2" y="-2" width="113" height="113" fill={PALETTE.hill} opacity="0.45" />
        <Plain t={t} />
        <Roads t={t} />
        <Kid t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '道が ひろがる', sound: 'pop' },
    { at: WALK, label: 'えんそくの かえり、子が あるいてくる' },
    { at: STOP, label: '道が わかれて いる', sound: 'pop' },
    { at: POINT_A, label: 'あっちかな、こっちかな' },
    { at: SCRATCH, label: 'どっちか まよう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '迷 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
