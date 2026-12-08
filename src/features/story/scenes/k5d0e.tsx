/*
 * 崎(さき): ふねから みると、けわしい 山が 海へ ぐっと つき出ている。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(山) … 左の 高い 山(まんなかの みね と、りょうがわの すそ)
 *   4〜7画目     … 海へ つき出した 岩の がけ(うえの へり と、たいらな 草の てっぺん)
 *   8〜11画目    … がけの したの 岩はだ と、なみに あらわれる ふち
 *   (絵が うすくなる とき、字の 画が それぞれ だいたい 同じ 場所に 書かれる)
 *
 * ながれ
 *   山と がけが 海から ぐっと せり出す → 麦わらぼうしの 子が 小さな ふねで やってくる
 *   → 「はっ」と 山を 見あげて びっくり → 手で ゆびさして、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「崎」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, LOOKS, Mountain, mixLimb, Notice, PALETTE, Person, Rock, Sun, type Expression, type MountainShape } from '../sceneFigures'

const CHAR = '崎'

/** くぎり の時間(秒) */
const SAIL = 0.9
const ARRIVE = 3.5
/** 山に 気づく */
const SEE = 3.7
/** ゆびさす */
const POINT = 4.9
const INK = 7.0
const DONE = 10.6
const DURATION = 11.4

/** 海面(空と 海の さかい) */
const SEA_TOP = 61
/** 岩の がけ の ねもと(なみうちぎわ) */
const CLIFF_FOOT = 63
/** ふねの ゆか(子の 足もと)の y と、ふねの とまる x */
const DECK = 94
const BOAT_STOP = 80
const BOAT_FROM = 150
/** 子の 背(体格 child の 背 44 より 少し ひくい) */
const KID_HEIGHT = 44
/** ゆびさす さき(山の みね の ほう) */
const POINT_GOAL: readonly [number, number] = [58, 52]

const PEAK: MountainShape = { top: [27, 19], foot: CLIFF_FOOT + 1, half: 24, straight: 0.7 }

/** 左の 山と、すそ の 小さな おか */
function Land({ t }: SceneProps) {
  const rise = span(t, 0, 0.9, backOut)
  return (
    <>
      <Mountain shape={PEAK} rise={rise} snow={30} />
      <Layer scaleY={Math.max(0, span(t, 0.2, 0.8, easeOut))} origin={[20, 66]}>
        <path d={`M-2 60 Q16 55 44 ${CLIFF_FOOT} L44 67 L-2 67 Z`} fill={PALETTE.leafDark} />
        <path d={`M-2 62 Q16 58 40 ${CLIFF_FOOT} L-2 ${CLIFF_FOOT} Z`} fill={PALETTE.leaf} />
      </Layer>
    </>
  )
}

/** 海へ つき出した 岩の がけ。山の ねもと から 右へ ぐっと のびる */
function Cliff({ t }: SceneProps) {
  const out = span(t, 0.35, 1.3, backOut)
  if (out <= 0) return null
  return (
    <Layer scaleX={out} origin={[34, 52]}>
      {/* がけの 岩はだ(日が あたる 面 と、したの かげ) */}
      <path d={`M34 ${CLIFF_FOOT} L34 48 Q36 43.5 44 43.8 L90 42.8 Q99 42.4 99.5 47 L99 59 Q98.5 ${CLIFF_FOOT} 94 ${CLIFF_FOOT} Z`} fill={PALETTE.rock} />
      <path d={`M34 58 Q62 60.5 99 56 L99 59 Q98.5 ${CLIFF_FOOT} 94 ${CLIFF_FOOT} L34 ${CLIFF_FOOT} Z`} fill={PALETTE.rockDark} />
      {/* てっぺん の 草 */}
      <path d="M34 48 Q36 43.5 44 43.8 L90 42.8 Q99 42.4 99.5 47 L99.4 49 Q80 51.8 60 50.2 Q42 49 34 52 Z" fill={PALETTE.leaf} />
      <path d="M36 46 Q40 44 46 44.2 L60 44 Q50 46 36 48.5 Z" fill={PALETTE.leafLight} />
      <Rock x={31} y={CLIFF_FOOT + 0.5} size={3.4} />
      <Rock x={101.5} y={CLIFF_FOOT + 0.8} size={3} />
    </Layer>
  )
}

/** 空 と 海。海の なみの すじ は ゆっくり ながれる */
function Sea({ t }: SceneProps) {
  return (
    <>
      <rect x="-2" y={SEA_TOP} width="113" height={113 - SEA_TOP} fill={PALETTE.water} />
      <rect x="-2" y={SEA_TOP} width="113" height="3.2" fill={PALETTE.waterDark} />
      <g fill="none" stroke={PALETTE.waterLight} strokeWidth="1.1" strokeLinecap="round" opacity="0.85">
        {[
          [0, 72],
          [37, 78],
          [71, 74],
          [18, 101],
          [58, 105],
          [92, 99],
        ].map(([x0, y]) => {
          const x = ((x0 + t * 3.2) % 124) - 8
          return <path key={`${x0}-${y}`} d={`M${x.toFixed(2)} ${y} q3 -1.7 6 0 q3 1.7 6 0`} />
        })}
      </g>
      {/* がけの ねもと に よせる なみ */}
      <ellipse cx="66" cy={CLIFF_FOOT + 0.6} rx={34 + wave(t, 2.4) * 1.5} ry="1.5" fill={PALETTE.waterLight} opacity="0.9" />
      <ellipse cx="14" cy={CLIFF_FOOT + 3.4} rx={18 + wave(t, 2.6) * 1.2} ry="1.3" fill={PALETTE.waterLight} opacity="0.85" />
    </>
  )
}

/** ふね の 船体。人の まえ に 重ねて、足もとを かくす。へさき(左)が 少し 高い */
function Hull({ bx, by }: { readonly bx: number; readonly by: number }) {
  const d = `M${bx - 25} ${by - 6} Q${bx - 12} ${by - 2.4} ${bx} ${by - 2.4} Q${bx + 12} ${by - 2.4} ${bx + 24} ${by - 4} Q${bx + 21} ${by + 8} ${bx + 12} ${by + 9} L${bx - 12} ${by + 9} Q${bx - 19} ${by + 8} ${bx - 25} ${by - 6} Z`
  return (
    <>
      <path d={d} fill="#d9604c" />
      <path d={`M${bx - 23} ${by - 3} Q${bx - 12} ${by + 0.4} ${bx} ${by + 0.4} Q${bx + 12} ${by + 0.4} ${bx + 22.6} ${by - 1.4} L${bx + 22} ${by + 1.8} Q${bx + 12} ${by + 3} ${bx} ${by + 3} Q${bx - 12} ${by + 3} ${bx - 21.6} ${by + 0.4} Z`} fill="#fff4e4" />
      <path d={`M${bx - 17} ${by + 7} Q${bx - 10} ${by + 8.6} ${bx} ${by + 8.6} Q${bx + 10} ${by + 8.6} ${bx + 14} ${by + 7.6} L${bx + 12} ${by + 9} L${bx - 12} ${by + 9} Z`} fill="#b04a3a" />
    </>
  )
}

/** 主役の 子と ふね。ふねは 右から 来て、とまって ゆらゆら */
function Voyage({ t }: SceneProps) {
  const bx = mix(t, SAIL, ARRIVE, BOAT_FROM, BOAT_STOP, easeOut)
  const moving = span(t, SAIL, ARRIVE)
  const bob = wave(t, 2.2) * 0.7
  const by = DECK + bob
  const rock = wave(t, 2.6, 0.3) * 1.3
  const face: Expression = t < SEE ? 'normal' : t < POINT + 0.5 ? 'surprised' : 'joy'
  const aim = span(t, POINT, POINT + 0.6, easeInOut)
  const rightArm = mixLimb({ swing: 5, bend: 10 }, { to: POINT_GOAL }, aim)
  const look = span(t, SEE, SEE + 0.3, easeOut)
  const head = -12 * look
  return (
    <>
      {/* ふね の うしろ に ながれる あわ(うごいて いる あいだ だけ) */}
      <g fill={PALETTE.waterLight} opacity={0.9 * (moving > 0 && moving < 1 ? 1 : 0)}>
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={bx + 27 + i * 7 + wave(t, 0.5, i * 0.3) * 1.2} cy={DECK + 8 + (i % 2) * 1.6} rx={4.4 - i * 0.9} ry="1.2" />
        ))}
      </g>
      <Layer rotate={rock} origin={[bx, by + 6]}>
        <Person x={bx + 1} y={by} build="child" height={KID_HEIGHT} facing="left" look={{ ...LOOKS.boy, hat: 'straw' }} face={face} pose={{ rightArm, leftArm: { swing: 6, bend: 12 }, head }} />
        <Hull bx={bx} by={by} />
        {/* ふなばたで くだける 小さな なみ */}
        <ellipse cx={bx} cy={by + 9} rx="21" ry="1.6" fill={PALETTE.waterLight} opacity="0.95" />
      </Layer>
    </>
  )
}

/** 空を とぶ かもめ(小鳥)。じゃまに ならない よう 右上を よこぎる */
function Gull({ t }: SceneProps) {
  const p = span(t, 1.0, 6.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 9) * 3} t={t} flying size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={96} y={13} r={5.4} />
        <Clouds t={t} at={[[58, 8, 0.8]]} speed={1} />
        <Gull t={t} />
        <Sea t={t} />
        <Land t={t} />
        <Cliff t={t} />
        <Voyage t={t} />
        <Notice x={BOAT_STOP - 8} y={51} r={4.6} show={during(t, SEE, POINT, 0.15)} dir={-1} />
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
    { at: 0, label: '山と がけが 海から せり出す', sound: 'pop' },
    { at: SAIL, label: '子が ふねで やってくる' },
    { at: SEE, label: '「はっ」と けわしい 山を 見あげる', sound: 'pop' },
    { at: POINT, label: 'ゆびさして にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '崎 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
