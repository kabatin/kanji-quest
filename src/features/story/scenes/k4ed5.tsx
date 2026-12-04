/*
 * 仕(つかえる・しごと): 人が、こまっている おばあさん の ために はたらいて、ものほしを たてて あげる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … あたまの てっぺんの はねた かみ から、かた を通って、うしろへ ひいた うで
 *                  (さいごに「やったぞ」と うでを ひいた ときだけ、うで が この線に重なる)
 *   2画目(丨)  … はたらく人の どう と あし
 *   3画目(一)  … ものほしの よこぼう(せんたくもの を かける)
 *   4画目(丨)  … ものほしの たかい はしら
 *   5画目(一)  … はしらの 下の ひくい だい(かごを のせる)
 *   (亻 = はたらく人、士 = ものほし。「士」は しの おと)
 *
 * ながれ
 *   おばあさんが ぬれた せんたくもの を かかえて こまっている(ほす ところが ない)
 *   → はたらく人が あるいてきて、気づく
 *   → はしらを たてて、よこぼう を よいしょと のせ、ひくい だい も おく
 *   → おばあさんが にっこり、せんたくもの が ずらっと ほされて ゆれる
 *   → 人が むねを はって うでを ひく → ほね が ひかって、絵が うすくなり、字「仕」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Dust, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, shade, walk, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '仕'

/** くぎり の時間(秒) */
const GRAN_IN = 0.3
const WALK = 0.9
const NOTICE = 2.45
const POLE = 3.0
const BAR = 3.6
const SHELF = 4.5
const THANKS = 4.9
const PROUD = 5.2
const INK = 6.4
const DONE = 9.4
const DURATION = 10.2

const GROUND = 96
/** はたらく人(こし)の x。どう と あし が 2画目に のる */
const WORKER_X = 25.8
const WORKER_HEIGHT = 80
/** 1画目の 書きおわり(うでを ひいた ときの 手先) */
const HAND_GOAL: readonly [number, number] = [10.5, 58.3]
/** 3画目の はじまり(よこぼうを おろす とき の 手の ばしょ と、まわる じく) */
const BAR_PIVOT: readonly [number, number] = [34.9, 47.5]
/** ものほし の はしら の x と、ねもと */
const POLE_X = 67
const POLE_FOOT = 86
/** よこぼうが のる まえ の かたむき(度。右が 上) */
const BAR_TILT = -34

const CLOTH_COLORS = ['#f2a0b4', '#7cc4f2', '#ffd24a'] as const

/** はたらく人の 場所と かっこう */
function workerAt(t: number): PersonProps {
  const walking = walk(t, { from: WORKER_X - 52, to: WORKER_X, start: WALK, end: NOTICE - 0.1, build: 'adult', height: WORKER_HEIGHT, armSwing: 24 })
  // はしらを たてる: かるく まえかがみ(にもつ を もつように)。よこぼうを おろす とき は 手を あげる
  const lift = span(t, POLE + 0.1, BAR - 0.1, easeInOut) * (1 - span(t, BAR + 0.5, BAR + 0.8))
  const hold = span(t, BAR - 0.15, BAR + 0.1, easeInOut) * (1 - span(t, BAR + 0.55, BAR + 0.95, easeInOut))
  const proud = span(t, PROUD, PROUD + 0.7, easeInOut)
  const hang = { swing: 3, bend: 8 }
  const farPoint = mixLimb(hang, { to: [BAR_PIVOT[0] - 1.5, BAR_PIVOT[1] - 4] }, hold)
  // ひだり(てまえ)の うで は ふつう は たらす。むねを はる とき だけ、1画目の 先へ ひく
  const near = mixLimb(mixLimb(hang, { swing: 40, bend: 30 }, lift), { to: HAND_GOAL }, proud)
  const stand: PersonPose = { rightArm: farPoint, leftArm: near, torso: 6 * lift - 3 * proud, head: 2 - 4 * proud }
  const pose = t < NOTICE ? { ...walking.pose, torso: 4 } : stand
  const face = t < NOTICE ? 'normal' : t < THANKS - 0.1 ? 'strain' : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: { ...LOOKS.boy, top: '#4f9be0' },
    face: face === 'strain' && t < BAR - 0.3 ? 'normal' : face,
    pose,
    opacity: span(t, WALK - 0.1, WALK + 0.15),
  }
}

/** こまっている おばあさん。ぬれた せんたくもの を かこえて、ほす ところ が なくて おろおろ */
function granAt(t: number): PersonProps {
  const happy = t >= THANKS - 0.4
  const bow = span(t, THANKS, THANKS + 0.5, easeInOut) * (1 - span(t, THANKS + 0.5, THANKS + 1.1, easeInOut))
  const fret = wave(t, 0.8) * (1 - span(t, NOTICE, NOTICE + 0.4))
  const hands: PersonPose = {
    rightArm: { swing: 28 + fret * 6, bend: 30 },
    leftArm: { swing: 28 - fret * 6, bend: 30 },
  }
  return {
    x: 90,
    y: GROUND + 1,
    build: 'elder',
    height: 52,
    facing: 'left',
    look: LOOKS.grandma,
    face: happy ? 'joy' : t >= NOTICE ? 'surprised' : 'worried',
    pose: { ...hands, torso: bow * 12, head: bow * 6 },
    opacity: span(t, GRAN_IN, GRAN_IN + 0.2),
  }
}

/** ものほし: はしら が たち、よこぼう が のり、ひくい だい が できる */
function Rack({ t }: SceneProps) {
  const pole = span(t, POLE, POLE + 0.5, backOut)
  const bar = span(t, BAR, BAR + 0.55, easeOut)
  const shelf = span(t, SHELF, SHELF + 0.35, backOut)
  const barTilt = BAR_TILT * (1 - bar)
  return (
    <>
      <ellipse cx={POLE_X} cy="97.4" rx={26 * Math.min(1, shelf + 0.2 * pole)} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={Math.max(0, pole)} origin={[POLE_X, POLE_FOOT]}>
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={4.4} />
      </Layer>
      <Layer rotate={barTilt} origin={BAR_PIVOT} opacity={span(t, BAR - 0.05, BAR + 0.1)}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.6} />
      </Layer>
      <Layer scaleX={Math.max(0, shelf)} scaleY={Math.max(0, shelf)} origin={[POLE_X, 85]}>
        <Bone char={CHAR} n={5} color={shade(PALETTE.bark, 0.1)} width={3.4} />
      </Layer>
      {/* 地面に とどく あし(だい が ぐらつかない ように) */}
      <Layer opacity={shelf}>
        <rect x="40" y="86" width="2.6" height="10.5" rx="1" fill={PALETTE.barkDark} />
        <rect x="92" y="86" width="2.6" height="10.5" rx="1" fill={PALETTE.barkDark} />
      </Layer>
    </>
  )
}

/** ほされた せんたくもの(よこぼう から ぶらさがり、かぜ で ゆれる) */
function Laundry({ t }: SceneProps) {
  return (
    <>
      {[44, 56, 80].map((x, i) => {
        const p = span(t, THANKS + 0.1 + i * 0.22, THANKS + 0.45 + i * 0.22, backOut)
        if (p <= 0) return null
        const sway = wave(t + i * 0.4, 1.6) * 3
        const y = 46.6 - (x - 34.9) * 0.02
        return (
          <Layer key={x} rotate={sway} scale={Math.max(0, p)} origin={[x, y]}>
            <path d={`M${x - 3.2} ${y} H${x + 3.2} L${x + 7} ${y + 3} L${x + 5.2} ${y + 6} L${x + 3.2} ${y + 5} V${y + 15} H${x - 3.2} V${y + 5} L${x - 5.2} ${y + 6} L${x - 7} ${y + 3} Z`} fill={CLOTH_COLORS[i]} />
            <path d={`M${x - 1.2} ${y} L${x} ${y + 1.8} L${x + 1.2} ${y}`} fill="none" stroke="#ffffff" strokeWidth="0.6" opacity="0.7" />
          </Layer>
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const worker = workerAt(t)
  const gran = granAt(t)
  const workerHead = personRig(worker).world.head
  const granHead = personRig(gran).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 16]} clouds={[[26, 12, 0.7]]} />
        <Basket x={101} y={94} width={10} items={['#f2a0b4', '#7cc4f2', '#ffd24a']} />
        <Rack t={t} />
        <Laundry t={t} />
        {/* 1画目の 書きはじめ: あたまの てっぺんの ぴょこんと はねた かみ */}
        <Person {...worker} headwear={<path d="M-0.39 -0.83 Q-0.48 -1.17 -0.67 -0.95 Q-0.8 -1.24 -0.89 -0.9" fill="none" stroke={PALETTE.hair} strokeWidth="0.21" strokeLinecap="round" strokeLinejoin="round" />} />
        <Person {...gran} />
        <Question x={granHead[0] - 5} y={granHead[1] - 10} show={during(t, GRAN_IN + 0.3, NOTICE, 0.25)} t={t} />
        <Notice x={workerHead[0]} y={workerHead[1] - 2} r={7} show={during(t, NOTICE, NOTICE + 0.5, 0.15)} dir={1} />
        <Dust x={POLE_X} y={POLE_FOOT + 10} p={span(t, POLE + 0.3, POLE + 0.9)} />
        <Dust x={POLE_X} y={POLE_FOOT + 10} p={span(t, SHELF + 0.15, SHELF + 0.75)} reach={9} />
        <Hearts t={t} x={granHead[0] - 2} y={granHead[1] - 9} show={during(t, THANKS, PROUD + 0.6, 0.25)} />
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
    { at: 0, label: 'おばあさんが せんたくもの を もって こまっている', sound: 'pop' },
    { at: WALK, label: 'はたらく人が あるいてくる' },
    { at: NOTICE, label: 'こまっているのに 気づく', sound: 'pop' },
    { at: POLE, label: 'ものほし の はしら を たてる' },
    { at: BAR, label: 'よこぼう を よいしょと のせる', sound: 'pop' },
    { at: THANKS, label: 'おばあさんが にっこり。せんたくもの が ずらっと ゆれる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '仕 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
