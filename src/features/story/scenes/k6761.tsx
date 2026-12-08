/*
 * 条(じょう): 「木の てっぺんまで あしで のぼれたら、かきを とって いいよ」という やくそく(じょうけん)。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(夂 = あし) … 木の てっぺんの しげみ の あたり。子が あしで のぼって、かきに てを のばす ところ
 *   4画目(一)  … 木の よこに のびた 大きな えだ
 *   5画目(丨)  … 木の みき(子が よじのぼる)
 *   6・7画目   … 左右に たれた えだ
 *
 * ながれ
 *   木が そだち、てっぺんに かきが みのる → 子が あるいてきて、かきを 見あげて ほしそう
 *   → おじいさんが「てっぺんまで のぼれたら、とって いいよ」と 上を ゆびさす
 *   → 子が うでと あしで 木を よじのぼる(ぐっと 力を いれる)
 *   → てっぺんの かきに てが とどき、もぎとって にっこり
 *   → ほね が ひかって、絵が うすくなり、字「条」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, LOOKS, mixLimb, PALETTE, Notice, Person, personRig, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '条'

/** くぎり の時間(秒) */
const WALK = 0.9
/** 子が かきを 見あげる */
const LOOK = 2.5
/** おじいさんが ゆびさす */
const POINT = 3.0
/** のぼりはじめる・のぼりおわる */
const CLIMB = 4.3
const TOP = 6.6
/** かきを もぎとる */
const PICK = 7.2
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
/** 子の こし の x(みき の すぐ ひだり)と 背 */
const KID_X = 44
const KID_H = 44
/** みき の ひだりがわ の 面(手と あしを かける ところ) */
const TRUNK_FACE = 50.5
/** のぼる 高さ(足もと の y): 地面 → てっぺん ちかく */
const TOP_FEET = 70
/** てっぺんの かき(子が とる 1つ) */
const GOAL: readonly [number, number] = [57, 42]

/** おじいさん の 場所 */
const GRANDPA_X = 86

function Persimmon({ x, y, r = 2.7, show = 1 }: { readonly x: number; readonly y: number; readonly r?: number; readonly show?: number }) {
  if (show <= 0) return null
  return (
    <Layer x={x} y={y} scale={show}>
      <path d={`M0 ${-r - 1.6} v1.6`} stroke={PALETTE.leafDark} strokeWidth="0.7" strokeLinecap="round" />
      <ellipse cx="0" cy="0" rx={r * 1.08} ry={r} fill="#f0872a" />
      <ellipse cx={-r * 0.35} cy={-r * 0.3} rx={r * 0.35} ry={r * 0.25} fill="#f8b058" />
      <path d={`M${-r * 0.9} ${-r * 0.8} q${r * 0.9} ${-r * 0.5} ${r * 1.8} 0 q${-r * 0.3} ${r * 0.5} ${-r * 0.9} ${r * 0.3} q${-r * 0.6} ${r * 0.1} ${-r * 0.9} ${-r * 0.3} Z`} fill={PALETTE.leafDark} />
    </Layer>
  )
}

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="54.5" cy="97.6" rx={20 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54.5, 96]}>
        <path d="M45 97 Q51 91 50.2 83 L59 83 Q58.6 91 64.5 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={9.5} />
        <path d="M52.4 56 q1.6 5 0 11 M56.6 72 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[54.5, 50]}>
        {[4, 6, 7].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 4 ? 6 : 5.4} />
        ))}
      </Layer>
      {/* えだの先の 小さな しげみ */}
      <Layer scale={leaves} origin={[54.5, 50]} rotate={sway * 0.6}>
        <circle cx="17" cy="66" r="5.2" fill={PALETTE.leafDark} />
        <circle cx="19" cy="63.4" r="3.8" fill={PALETTE.leaf} />
        <circle cx="88" cy="64" r="5.2" fill={PALETTE.leafDark} />
        <circle cx="86" cy="61.4" r="3.8" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={55} y={17} r={33} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** しげみ に みのる かき。てっぺんの 1つ(GOAL)は 子が とる */
function Persimmons({ t }: SceneProps) {
  const ripe = span(t, 0.75, 1.3, backOut)
  const taken = t >= PICK
  const sway = wave(t, 3.4) * 0.5
  return (
    <>
      <Persimmon x={41 + sway} y={44} show={ripe} />
      <Persimmon x={72 + sway} y={43} show={ripe} />
      <Persimmon x={30 + sway} y={51} r={2.5} show={ripe} />
      <Persimmon x={82 + sway} y={50} r={2.5} show={ripe} />
      <Persimmon x={GOAL[0] + sway} y={GOAL[1]} r={3} show={taken ? 0 : ripe} />
    </>
  )
}

/** 子の 場所と かっこう。あるく → 見あげる → よじのぼる → かきを とる */
function kidAt(t: number) {
  const walking = walk(t, { from: -16, to: 28, start: WALK, end: LOOK, build: 'child', height: KID_H, armSwing: 20 })
  if (t < CLIMB - 0.5) {
    const up = span(t, LOOK, LOOK + 0.3, easeOut)
    const pose: PersonPose = t < LOOK ? walking.pose : { leftArm: { swing: 4, bend: 8 }, rightArm: { swing: 4, bend: 8 }, head: -14 * up, torso: -2 * up }
    const face: Expression = t < LOOK ? 'normal' : t < POINT + 0.4 ? 'surprised' : 'smile'
    return { ...walking, y: GROUND, pose, face }
  }
  // みき に よりそう: 木のほうへ 2歩 あるく
  const toTrunk = walk(t, { from: 28, to: KID_X, start: CLIMB - 0.5, end: CLIMB, build: 'child', height: KID_H, armSwing: 14 })
  if (t < CLIMB) return { ...toTrunk, y: GROUND, pose: { ...toTrunk.pose, head: -10 }, face: 'smile' as Expression }
  // よじのぼる: 手と あしを こうごに かけて、体が すこしずつ 上へ
  const c = span(t, CLIMB, TOP, easeInOut)
  const y = mix(t, CLIMB, TOP, GROUND, TOP_FEET, easeInOut)
  const phase = c * 5 * Math.PI
  const a = Math.sin(phase)
  const b = -a
  const handBase = y - 41
  const footBase = y - 3
  // どうの うごき(のぼる ほど 手の いちが 上へ)
  const reach = span(t, TOP, PICK - 0.2, easeInOut)
  const grabbed = span(t, PICK + 0.1, PICK + 0.6, easeInOut)
  const climbingArm = { to: [TRUNK_FACE, handBase + b * 4 * (1 - reach)] as const }
  // かきに とどく うで(てまえの ひだりうで)
  const climbingLeft = { to: [TRUNK_FACE, handBase + a * 4] as const }
  const reachLeft = { to: [GOAL[0] - 1, GOAL[1] + 2] as const }
  const holdFruit = { swing: 70, bend: 90 }
  const leftArm = t < TOP ? climbingLeft : t < PICK + 0.1 ? mixLimb(climbingLeft, reachLeft, reach) : mixLimb(reachLeft, holdFruit, grabbed)
  const pose: PersonPose = {
    leftArm,
    rightArm: climbingArm,
    leftLeg: { to: [TRUNK_FACE + 1, footBase + b * 3] },
    rightLeg: { to: [TRUNK_FACE + 1, footBase + a * 3] },
    torso: 6 * (1 - reach),
    head: -12,
  }
  const face: Expression = t < PICK ? 'strain' : 'joy'
  return { x: KID_X, y, facing: 'right' as const, build: 'child' as const, height: KID_H, pose, face }
}

/** おじいさん: ゆびさして「のぼれたら とって いいよ」。子が とると にっこり */
function Grandpa({ t }: SceneProps) {
  const point = span(t, POINT, POINT + 0.5, easeOut)
  const wave2 = t >= PICK ? wave(t, 0.7) * 6 : 0
  const arm = point < 1 ? mixLimb({ swing: 4, bend: 10 }, { swing: -125, bend: 8 }, point) : { swing: -125, bend: 8 }
  const cheer = t >= PICK ? { swing: -150 + wave2, bend: 20 } : arm
  const face: Expression = t < POINT ? 'normal' : t < PICK ? 'smile' : 'joy'
  const fade = span(t, 0.7, 1.0)
  if (fade <= 0) return null
  return (
    <Layer opacity={fade}>
      <Person x={GRANDPA_X} y={GROUND} build="elder" height={54} facing="left" look={LOOKS.elder} face={face} pose={{ rightArm: cheer, leftArm: { swing: 4, bend: 8 }, head: -8 * point }} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const swayBird = wave(t, 1.2)
  // もぎとった かきは、ひだりての 先に にぎる
  const hand = personRig(kid).world.arms.left.end
  const hasFruit = t >= PICK + 0.1
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Persimmons t={t} />
        <Grandpa t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} look={LOOKS.boy} />
          <Sweat t={t} x={KID_X - 8} y={kid.y - 40} show={during(t, CLIMB + 0.8, TOP, 0.3)} />
          <Notice x={24} y={kid.y - 48} r={3.5} show={during(t, LOOK, LOOK + 0.9, 0.2)} dir={1} />
        </Layer>
        {hasFruit && <Persimmon x={hand[0] + 0.5} y={hand[1] - 1} r={2.4} />}
        <Bird x={20 + swayBird * 2} y={14} t={t} flying facing="right" size={0.9} />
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
    { at: 0, label: '木が そだち、かきが みのる', sound: 'pop' },
    { at: WALK, label: '子が あるいてきて、かきを 見あげる' },
    { at: POINT, label: '「てっぺんまで のぼれたら とって いいよ」', sound: 'pop' },
    { at: CLIMB, label: 'あしで よじのぼる' },
    { at: PICK, label: 'かきを もぎとって にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '条 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
