/*
 * 去(さる): たびびとが 手を ふって、つちの みちを とおくへ あるいて いく。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … みちしるべの よこ板(「あっちへ いくと とおくの まち」)
 *   2画目(丨)  … みちしるべの はしら
 *   3画目(一)  … とおくの ちへいせん(土の おか の ライン)
 *   4・5画目(厶) … てまえから とおくへ ほそくなる 土の みち(左右の へり)
 *                  (4画目の さいごの はね は 絵には 作らない。字の 画は <Ink> が書く)
 *
 * ながれ
 *   みちしるべが たつ → たびびとが 立ちどまって 板を 見上げる(「はっ」)
 *   → こっちを むいて にっこり、手を ふって「さよなら」 → くるっと うしろを むいて
 *   → 手を ふりながら、土の みちを とおくへ あるいて いく(だんだん 小さく)
 *   → ほね が ひかって、絵が うすくなり、字「去」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Hills, LOOKS, mixLimb, Notice, PALETTE, Person, Sun, Tuft, turnAround, walkDepth, type LimbAngles } from '../sceneFigures'

const CHAR = '去'

/** くぎり の時間(秒) */
const LOOK = 1.0
const NOTICE = 1.7
const FACE = 2.3
const TURN = 3.7
const GO = 4.3
const ARRIVE = 7.0
const INK = 7.2
const DONE = 10.2
const DURATION = 10.8

/** ちへいせん(3画目) の y。ここから したが のはら */
const HORIZON = 57.5
/** たびびとの はじまり と おわり の 足もと [x, y] */
const START: readonly [number, number] = [42, 104]
const FAR: readonly [number, number] = [55.5, 63]

/** てを ふる うで(正面・うしろ では + が 外がわ)。ひじ を まげて 手首 を ふる */
function waveArm(t: number, raise: number): LimbAngles {
  return { swing: 150 * raise + wave(t, 0.55) * 14 * raise, bend: 25 + wave(t, 0.55, 0.25) * 18 * raise }
}

/** みちしるべ: はしら(2画目) と よこ板(1画目)。みちの ずっと むこう に たつ */
function Signpost({ t }: SceneProps) {
  const post = span(t, 0.1, 0.65, backOut)
  const board = span(t, 0.5, 0.95, backOut)
  return (
    <>
      <Layer scaleY={post} origin={[54.5, HORIZON]}>
        <Bone char={CHAR} n={2} color={PALETTE.wood} width={4.6} />
      </Layer>
      <Layer scale={board} origin={[54.5, 36.5]}>
        {/* 板の かげ → 板(1画目の 線の まわり) → さきの とがり */}
        <Bone char={CHAR} n={1} color={PALETTE.barkDark} width={9.4} />
        <Bone char={CHAR} n={1} color={PALETTE.wood} width={8} />
        <path d="M80.7 31 L88 36.2 L80.7 41.2 Z" fill={PALETTE.wood} />
        {/* 板の きずあと */}
        <path d="M36 35.6 h9 M50 36.4 h8" stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.7" />
      </Layer>
    </>
  )
}

/** のはら・とおくの おか・つちの みち */
function Land({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, easeOut)
  return (
    <>
      <Hills y={-31} />
      {/* のはら(ちへいせん = 3画目) */}
      <Layer scaleY={grow} origin={[54.5, 110]}>
        <rect x="-2" y={HORIZON} width="113" height={112 - HORIZON} fill={PALETTE.grass} />
        <Bone char={CHAR} n={3} color={PALETTE.leaf} width={2.4} />
        {[8, 26, 90, 100].map((x, i) => (
          <Tuft key={x} x={x} y={HORIZON + 12 + i * 8} />
        ))}
        {/* つちの みち: てまえが ひろく、むこうが ほそい(4・5画目 が 左右の へり) */}
        <path d="M53.6 57.5 L57.4 57.5 L98 110 L11 110 Z" fill={PALETTE.path} stroke={PALETTE.pathEdge} strokeWidth="1" strokeLinejoin="round" />
        {[[44, 78], [66, 74], [40, 95], [72, 92], [55, 103], [58, 84]].map(([x, y]) => (
          <ellipse key={`${x}:${y}`} cx={x} cy={y} rx={0.9 + (y - 70) * 0.03} ry={0.45 + (y - 70) * 0.015} fill={PALETTE.pathEdge} />
        ))}
      </Layer>
    </>
  )
}

/** たびびと(1人だけ を 1か所で 描く) */
function Traveler({ t }: SceneProps) {
  const walk = walkDepth(t, { from: START, to: FAR, start: GO, end: ARRIVE, build: 'adult', height: 52, toHeight: 13, armSwing: 20 })
  const turn = turnAround(t, TURN, 'front', 'back', 0.3, 'right')
  const facing = t < TURN ? 'front' : t < TURN + 0.6 ? turn.facing : 'back'
  const squash = t >= TURN && t < TURN + 0.6 ? turn.squash : 1
  // 見上げる → こっちを 見て にっこり → 手を ふる(ふりながら あるく。さいごは おろす)
  const up = during(t, LOOK, FACE - 0.1, 0.2)
  const bye = span(t, FACE, FACE + 0.35, easeOut) * (1 - span(t, ARRIVE - 0.8, ARRIVE - 0.2))
  const rest: LimbAngles = { swing: 4, bend: 8 }
  const walking = t >= GO && t < ARRIVE
  const rightArm = mixLimb((walking ? walk.pose.rightArm : undefined) ?? rest, waveArm(t, bye), bye)
  const pose = { ...(walking ? walk.pose : {}), rightArm, torso: 0, head: -12 * up }
  const face = t < NOTICE ? 'normal' : t < FACE ? 'surprised' : 'smile'
  return <Person {...walk} facing={facing} squash={squash} look={LOOKS.man} face={face} gazeY={-up} pack="rucksack" pose={pose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={14} y={14} />
        <Clouds t={t} at={[[8, 30, 0.9], [92, 22, 0.8]]} speed={1.2} />
        <Land t={t} />
        <Signpost t={t} />
        <Layer opacity={span(t, 0.6, 0.9)}>
          <Traveler t={t} />
          <Notice x={50} y={56} r={3.2} show={during(t, NOTICE, FACE - 0.2, 0.15)} dir={1} />
        </Layer>
        <Bird x={118 - span(t, 2, 9) * 130} y={20 + Math.sin(t * 1.4) * 3} t={t} flying facing="left" size={0.8} />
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
    { at: 0, label: 'みちしるべが たつ', sound: 'pop' },
    { at: LOOK, label: 'たびびとが 板を 見上げる' },
    { at: FACE, label: 'にっこり 手を ふって「さよなら」', sound: 'pop' },
    { at: GO, label: '手を ふりながら 土の みちを とおくへ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '去 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
