/*
 * 境(さかい): ぼくの はたけは ここで おわり。ロープを はって、となりとの さかい。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … さかいの ふだ(さかいに たてた ぼうに わたした よこ木)
 *   2画目(丨)    … さかいの ぼう(はたけの はしに たてる)
 *   3画目        … ぼうを ささえる ななめの 木
 *   4〜14画目   … となりの 人(竟)。あたま から あし まで の あたり(だいたい の 場所)
 *
 * ながれ
 *   ぼくが 自分の はたけに きて「どこまでが ぼくの?」と こまる
 *   → さかいの ぼうを どん と たてる → となりの 人が きて「?」
 *   → ぼくが ロープを ぼうに むすび、ロープが となりの くいまで ぴんと はられる
 *   → 2人とも にっこり。ここが さかい → ほね が ひかって、絵が うすくなり、字「境」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Field, House, LOOKS, mixLimb, PALETTE, Person, Question, walk } from '../sceneFigures'

const CHAR = '境'

/** くぎり の時間(秒) */
const BOY = 0.5
const BOY_STOP = 2.0
/** ぼうが おちてくる */
const DROP = 2.2
const LAND = 2.7
const NEIGHBOR = 2.8
const NEIGHBOR_STOP = 4.1
/** ロープを むすぶ */
const TIE = 4.5
const TAUT = 5.5
const INK = 6.4
const DONE = 9.7
const DURATION = 10.4

const GROUND = 96
/** ぼくの 立つ ところ(こし の x) と、ぼうの x(2画目) */
const BOY_X = 12.5
const POLE_X = 27.9
/** ロープを むすぶ ところ(ぼうの 上のほう、ぼくの 手が とどく たかさ) */
const KNOT: readonly [number, number] = [POLE_X, 63]
/** ロープの もう一方を とめる、となりの くい */
const PEG: readonly [number, number] = [86, 88]
const NEIGHBOR_X = 62

const WOOD = '#c98f55'
const ROPE = '#d9b15f'
const ROPE_DARK = '#a98139'

/** さかいの ぼう。うえから どん と おちて、ふだ と ささえ が ついている */
function Pole({ t }: SceneProps) {
  const fall = span(t, DROP, LAND, easeIn)
  if (fall <= 0) return null
  return (
    <Layer y={-(1 - fall) * 90}>
      {/* ささえ(3画目) */}
      <Bone char={CHAR} n={3} color={PALETTE.barkDark} width={3.4} />
      {/* ぼう(2画目)。下は 地面まで のびる */}
      <path d={`M${POLE_X} 66 L${POLE_X} ${GROUND + 0.5}`} stroke={PALETTE.bark} strokeWidth="5" strokeLinecap="round" fill="none" />
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={5} />
      {/* ふだ(1画目) */}
      <Bone char={CHAR} n={1} color={WOOD} width={4.4} />
      <circle cx={POLE_X} cy={16.5} r="3" fill={PALETTE.bark} />
    </Layer>
  )
}

/** ロープ。ぼうの ふしめ から となりの くい へ、はじめは たるんで、ぴんと はられる */
function RopeLine({ t }: SceneProps) {
  const grow = span(t, TIE + 0.2, TAUT - 0.3, easeOut)
  if (grow <= 0) return null
  const sag = 9 * (1 - span(t, TAUT - 0.3, TAUT + 0.2, easeOut)) + 0.6
  const ex = KNOT[0] + (PEG[0] - KNOT[0]) * grow
  const ey = KNOT[1] + (PEG[1] - KNOT[1]) * grow
  const d = `M${KNOT[0]} ${KNOT[1]} Q${(KNOT[0] + ex) / 2} ${(KNOT[1] + ey) / 2 + sag * grow} ${ex} ${ey}`
  return (
    <>
      <path d={d} fill="none" stroke={ROPE} strokeWidth="1.5" strokeLinecap="round" />
      <path d={d} fill="none" stroke={ROPE_DARK} strokeWidth="1.5" strokeDasharray="0.8 1.6" strokeLinecap="round" />
      <circle cx={KNOT[0]} cy={KNOT[1]} r="1.8" fill={ROPE_DARK} />
    </>
  )
}

/** ロープを とめる くい(となりの 地面) */
function Peg({ t }: SceneProps) {
  const pop = span(t, TIE + 0.3, TIE + 0.8, backOut)
  if (pop <= 0) return null
  return (
    <Layer scale={Math.max(0, pop)} origin={[PEG[0], GROUND]}>
      <rect x={PEG[0] - 1.6} y={PEG[1] - 2} width="3.2" height={GROUND + 1 - PEG[1] + 2} rx="1" fill={PALETTE.bark} />
    </Layer>
  )
}

/** ぼく(主役)。こまった → ぼうを たてる → ロープを むすぶ → よろこぶ */
function Boy({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: BOY_X, start: BOY, end: BOY_STOP, build: 'child', height: 44 })
  const tie = span(t, TIE - 0.3, TIE + 0.2, easeInOut) * (1 - span(t, TAUT + 0.2, TAUT + 0.7, easeInOut))
  const hang = w.pose.leftArm ?? { swing: 4, bend: 8 }
  const joy = t > TAUT
  const hop = joy ? Math.abs(wave(t - TAUT, 0.55)) * 2.2 * during(t, TAUT, INK, 0.2) : 0
  const face = t < DROP ? 'worried' : t < TIE ? 'surprised' : joy ? 'joy' : 'normal'
  return (
    <Person
      {...w}
      y={GROUND}
      look={LOOKS.boy}
      face={face}
      lift={hop}
      pose={{ ...w.pose, leftArm: mixLimb(hang, { to: KNOT }, tie), head: t < DROP ? 4 : 0 }}
    />
  )
}

/** となりの 人。ふしぎそうに きて、ロープを みて にっこり */
function Neighbor({ t }: SceneProps) {
  if (t < NEIGHBOR) return null
  const w = walk(t, { from: 125, to: NEIGHBOR_X, start: NEIGHBOR, end: NEIGHBOR_STOP, build: 'adult', height: 58 })
  const smile = t > TAUT
  const face = smile ? 'smile' : t > NEIGHBOR_STOP ? 'worried' : 'normal'
  const nod = smile ? Math.max(0, wave(t - TAUT, 0.7)) * 6 * during(t, TAUT, INK, 0.2) : 0
  return <Person {...w} y={GROUND} look={LOOKS.man} face={face} pose={{ ...w.pose, head: nod }} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const fields = span(t, 0.1, 0.8, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* ぼくの はたけ(ひだり)と、となりの はたけ(みぎ) */}
        <Field x={17} y={95} width={30} depth={9} grow={fields} />
        <Field x={74} y={95} width={50} depth={9} grow={fields} />
        <House x={103} y={88} width={15} grow={span(t, 0.2, 0.9, backOut)} />
        <Pole t={t} />
        <Dust x={POLE_X} y={GROUND} p={span(t, LAND, LAND + 0.5)} />
        <Peg t={t} />
        <RopeLine t={t} />
        <Boy t={t} />
        <Neighbor t={t} />
        <Question x={NEIGHBOR_X + 6} y={32} show={during(t, NEIGHBOR_STOP, TIE + 0.4, 0.2)} t={t} />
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
    { at: 0, label: 'はたけが ひろがる', sound: 'pop' },
    { at: BOY, label: 'ぼくが きて「どこまで?」と こまる' },
    { at: DROP, label: 'さかいの ぼうを どん と たてる', sound: 'pop' },
    { at: NEIGHBOR, label: 'となりの 人が くる' },
    { at: TIE, label: 'ロープを むすんで はる' },
    { at: TAUT, label: 'ぴんと はれた。ここが さかい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '境 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
