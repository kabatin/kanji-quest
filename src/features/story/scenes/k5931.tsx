/*
 * 失(しつ): うんどうかいの かけっこで、石に つまずいて ころんでしまう。しっぱい。
 *
 * ほね(画と絵の対応)  ※ 分けない字なので、絵ぜんたいで 字の 形に だいたい そろう
 *   1・2・3画目 … (字の うえの ほう)ころぶ 子の あたまと かた の あたり
 *   4画目(ノ)  … 前へ たおれていく 子の からだ(あたま から あし へ ななめに ながれる)
 *   5画目(ヽ)  … ころんだ あと の ほこり と、つまずいた 石の あたり
 *
 * ながれ
 *   はれた 校庭。子が かけっこで ぐんぐん はしる(たのしそう)
 *   → 道の 石に つまさきが ひっかかる(「はっ」)→ つんのめって ころぶ
 *   → じめんに すわって「あっ…」と ひざを おさえて しょんぼり(しっぱい)
 *   → ほね が ひかって、絵が うすくなり、字「失」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixPose, Notice, PALETTE, Person, posture, run, Sweat, type PersonPose } from '../sceneFigures'

const CHAR = '失'

/** くぎり の時間(秒) */
const RUN = 0.5
/** 石に つまさきが ひっかかる */
const TRIP = 1.9
/** じめんに ついて、ほこりが たつ */
const FALL = 2.4
/** おきあがって すわる */
const SIT = 3.1
const INK = 6.4
const DONE = 9.4
const DURATION = 10

const GROUND = 96
const HEIGHT = 44
/** 石 の 場所(つまずく 足もとの すこし まえ) */
const ROCK_X = 47
/** ころんだ とき に まえへ すべる きょり */
const SLIDE = 9

/** はしる 子。ひっかかる しゅんかん の かっこう で とめて、そこから ころぶ */
function runnerAt(t: number) {
  const plan = { from: 12, to: 110, start: 0.5, end: 4.6, build: 'child', height: HEIGHT } as const
  const live = run(Math.min(t, TRIP), plan)
  if (t <= TRIP) return { ...live, y: GROUND, face: 'smile' as const, lean: 0, lift: live.lift, pose: live.pose }

  // つんのめる: 足もとを じくに まえへ たおれ、うでは まえへ ふりだす
  const pitch = span(t, TRIP, FALL, easeIn)
  const getUp = span(t, FALL + 0.35, SIT, easeInOut)
  const lean = 78 * pitch * (1 - getUp)
  const arms: PersonPose = { leftArm: { swing: 125, bend: 10 }, rightArm: { swing: 135, bend: 8 } }
  const flung: PersonPose = { ...live.pose, ...arms }
  const sitting = posture('sitFloor', 'right')
  const pose = mixPose(mixPose(live.pose, flung, span(t, TRIP, TRIP + 0.3)), sitting, getUp)
  const slide = SLIDE * span(t, TRIP, SIT, easeOut)
  const hop = Math.sin(span(t, TRIP, FALL) * Math.PI) * 3
  const face = t < TRIP + 0.15 ? 'smile' : t < SIT + 0.3 ? 'surprised' : 'cry'
  return { ...live, x: live.x + slide, y: GROUND, lean, lift: hop, pose, face: face as 'smile' | 'surprised' | 'cry' }
}

/** つまずいた 石。じめんに ちょこんと ある */
function Stone({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.7, backOut)
  const wobble = during(t, TRIP, TRIP + 0.5, 0.1) * wave(t, 0.2) * 4
  return (
    <Layer scale={Math.max(0, pop)} origin={[ROCK_X, GROUND + 1]} rotate={wobble}>
      <ellipse cx={ROCK_X} cy={GROUND + 1.4} rx="6.5" ry="1.6" fill="#000000" opacity="0.1" />
      <path d={`M${ROCK_X - 5} ${GROUND + 1} Q${ROCK_X - 5.4} ${GROUND - 4.4} ${ROCK_X - 1.6} ${GROUND - 5.2} Q${ROCK_X + 3.4} ${GROUND - 5.6} ${ROCK_X + 5} ${GROUND + 1} Z`} fill={PALETTE.rock} />
      <path d={`M${ROCK_X - 3.4} ${GROUND - 2} Q${ROCK_X - 2.6} ${GROUND - 4} ${ROCK_X - 0.6} ${GROUND - 4.2}`} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
    </Layer>
  )
}

/** ゴールの はた。かけっこの ばしょ だと わかる */
function FinishFlag({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0.3, 0.8, backOut))
  const flap = wave(t, 0.9) * 1.2
  return (
    <Layer scale={pop} origin={[103, GROUND + 1]}>
      <rect x="102.4" y="66" width="1.4" height="31" rx="0.7" fill="#9a8a78" />
      <path d={`M103.8 67 Q${110 + flap} ${68.5 - flap} 111 ${71} Q${109 - flap} ${73.5} 103.8 75 Z`} fill="#e85a4f" />
    </Layer>
  )
}

/** ころんだ あと、あたまの うえで ひよこ(小鳥)が ちゅんと とんでいく */
function Songbird({ t }: SceneProps) {
  const p = span(t, SIT, INK - 0.2)
  if (p <= 0) return null
  return <Bird x={118 - p * 70} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = runnerAt(t)
  const hx = kid.x
  const fallen = span(t, FALL, FALL + 0.4)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // 「しょんぼり」: ころんだ あとの ひざを おさえる しぐさ
  const sulk = span(t, SIT, SIT + 0.6)
  const kneeHold: PersonPose = { rightArm: { to: [hx + 6, GROUND - 7] }, leftArm: { to: [hx + 4, GROUND - 8] } }
  const pose: PersonPose = t > SIT ? { ...kid.pose, ...(sulk > 0 ? kneeHold : {}) } : kid.pose
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <FinishFlag t={t} />
        <Stone t={t} />
        <Person x={kid.x} y={kid.y} facing={kid.facing} build="child" height={HEIGHT} look={LOOKS.boy} face={kid.face} lean={kid.lean} lift={kid.lift} pose={pose} />
        <Notice x={ROCK_X - 4} y={GROUND - 24} r={5} show={during(t, TRIP - 0.1, TRIP + 0.4, 0.1)} dir={-1} />
        <Dust x={ROCK_X + 4} y={GROUND + 1} p={span(t, FALL, FALL + 0.7)} reach={10} />
        <Sweat t={t} x={hx - 6} y={GROUND - 22} show={during(t, SIT + 0.5, INK - 0.3, 0.3) * fallen} />
        <Songbird t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'うんどうかいの かけっこ', sound: 'pop' },
    { at: RUN, label: '子が ぐんぐん はしる' },
    { at: TRIP, label: '石に つまずく!', sound: 'pop' },
    { at: FALL, label: 'ころんでしまう' },
    { at: SIT, label: 'あっ…しっぱい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '失 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
