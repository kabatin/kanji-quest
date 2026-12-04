/*
 * 豆(まめ): あしの ついた 高い おさらに、おそなえの 豆を のせる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … おさらの 上に こんもり つもった 豆の てっぺん(つもった 豆の ならび)
 *   2画目(ノ)  … おさらの 左がわの ふち
 *   3画目(冂)  … おさら の ふち と 右がわ
 *   4画目(一)  … おさらの 中の おび(おさらの 底)
 *   5・6画目   … おさらの 左右に ひらいた あし
 *   7画目(一)  … あしの 下の 台(だい)
 *
 * ながれ
 *   足の ついた 高い おさらが ぽん と あらわれる(からっぽ)
 *   → 豆の かごを もった 子が あるいてきて、からっぽの おさらを 見て「あれ?」
 *   → 「そうだ、おそなえしよう」と ひとにぎり ずつ 豆を なげ入れる。豆が つもっていく
 *   → こんもり のった おさらを 見て にっこり → ほね が ひかって、絵が うすくなり、字「豆」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Hearts, holdPose, LOOKS, mixLimb, Notice, Person, personRig, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '豆'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
/** 「あれ?」→「そうだ!」 */
const IDEA = 3.1
const POUR = 3.5
const INK = 7.2
const DONE = 9.8
const DURATION = 10.6

/** 子の 足もと。おさら より てまえ に 立つ(おさら の 台は y=90) */
const GROUND = 98
const KID_X = 91
const KID_HEIGHT = 44

/** 豆を ひとにぎり ずつ なげる(1回 5つ、あいだ 0.44秒) */
const HANDFUL = 5
const HANDFUL_GAP = 0.44
const BEAN_GAP = 0.05
/** 豆が とんでいる 時間 */
const FLIGHT = 0.5

const DISH_RED = '#c8443a'
const DISH_DARK = '#9c2f27'
const DISH_LIGHT = '#e8776a'
const BEAN_A = '#d9a441'
const BEAN_B = '#c28a2e'

type Bean = { readonly x: number; readonly y: number; readonly tilt: number; readonly color: string; readonly launch: number }

/** つもった 豆。下の だん から じゅんに ならべる(てっぺん は 1画目の 高さ) */
const ROWS = [
  { y: 32.4, n: 8, x0: 36.4 },
  { y: 28, n: 7, x0: 39.2 },
  { y: 23.8, n: 7, x0: 39.4 },
  { y: 19.8, n: 6, x0: 42.4 },
] as const
const BEAN_STEP = 5.4

const BEANS: readonly Bean[] = ROWS.flatMap((row) => Array.from({ length: row.n }, (_, k) => ({ x: row.x0 + k * BEAN_STEP, y: row.y }))).map((b, i) => {
  const handful = Math.floor(i / HANDFUL)
  return {
    x: b.x + (((i * 7) % 5) - 2) * 0.25,
    y: b.y + (((i * 3) % 4) - 1.5) * 0.25,
    tilt: ((i * 37) % 11) * 16 - 80,
    color: i % 2 === 0 ? BEAN_A : BEAN_B,
    launch: POUR + handful * HANDFUL_GAP + (i % HANDFUL) * BEAN_GAP,
  }
})

/** 子の 場所と かっこう。あるいてきて とまり、うでで 豆を なげる */
function kidAt(t: number) {
  const w = walk(t, { from: 130, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const place: Placement = { ...w, y: GROUND }
  const hold = holdPose(place, 'waist', 12)
  const pouring = span(t, POUR - 0.2, POUR, easeOut) * (1 - span(t, POUR + 3.2, POUR + 3.5))
  // 豆を とる(かご のほう)→ おさら に むけて のばす、を くり返す
  const cycle = 0.5 + 0.5 * Math.cos(((t - POUR) / HANDFUL_GAP) * Math.PI * 2)
  const dip = { swing: 25, bend: 40 }
  const reach = { to: [80, 52] as const }
  const throwArm = mixLimb(dip, reach, cycle)
  const rightArm = t < POUR - 0.2 ? hold.pose.rightArm : mixLimb(hold.pose.rightArm ?? dip, throwArm, pouring)
  const look = t < ARRIVE ? 0 : 1
  // はじめ は 下を むいて あるく。おさら を 見あげて「あれ?」
  const head = t < ARRIVE ? 5 : -10 * look
  const pose = { ...w.pose, ...hold.pose, rightArm, head }
  return { place, hold, pose }
}

function kidFace(t: number): Expression {
  if (t < ARRIVE + 0.2) return 'normal'
  if (t < IDEA) return 'worried'
  if (t < POUR) return 'surprised'
  if (t < POUR + 3.3) return 'smile'
  return 'joy'
}

/** 足の ついた 高い おさら(ぬりの おぼん) */
function Dish({ t }: SceneProps) {
  const pop = span(t, 0, 0.8, backOut)
  return (
    <Layer scale={pop} origin={[54, 90]} opacity={span(t, 0, 0.2)}>
      <ellipse cx="54" cy="92" rx={39} ry="2.6" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={7} color={DISH_DARK} width={3.6} />
      <Bone char={CHAR} n={5} color={DISH_RED} width={4.6} />
      <Bone char={CHAR} n={6} color={DISH_RED} width={4.6} />
      {/* あしの つけね(くびれ) */}
      <path d="M45 56 L63 56 L66 64 L42 66 Z" fill={DISH_DARK} />
      {/* おさら ほんたい */}
      <path d="M31.4 37 Q52 34.4 76.8 35.4 Q79.4 46.6 71.6 56.2 Q55 57.6 37 58.4 Q33 48 31.4 37 Z" fill={DISH_RED} />
      <path d="M33 52.5 Q54 52 74.8 50.4 Q73.4 53.2 71.6 56.2 Q55 57.6 37 58.4 Q34.6 56 33 52.5 Z" fill={DISH_DARK} opacity="0.55" />
      <Bone char={CHAR} n={2} color={DISH_DARK} width={2.2} />
      <Bone char={CHAR} n={3} color={DISH_LIGHT} width={1.7} />
      <Bone char={CHAR} n={4} color={DISH_DARK} width={1.6} />
    </Layer>
  )
}

/** 豆 1つ(よこに ながい まるい つぶ と、ひかり) */
function BeanShape({ x, y, tilt, color }: { readonly x: number; readonly y: number; readonly tilt: number; readonly color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <ellipse rx="3.3" ry="2.7" fill={color} />
      <ellipse cx="-0.9" cy="-0.9" rx="1.2" ry="0.7" fill="#ffffff" opacity="0.4" />
    </g>
  )
}

/** なげた 豆: 手から とびだして、ふわっと 弧を えがいて、つもる ばしょ へ */
function Beans({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  return (
    <>
      {BEANS.map((b) => {
        const u = span(t, b.launch, b.launch + FLIGHT)
        if (t < b.launch) return null
        if (u >= 1) return <BeanShape key={`${b.x}-${b.y}`} x={b.x} y={b.y} tilt={b.tilt} color={b.color} />
        const x = mix(u, 0, 1, hand[0], b.x)
        const y = mix(u, 0, 1, hand[1], b.y) - Math.sin(u * Math.PI) * 10
        return <BeanShape key={`${b.x}-${b.y}`} x={x} y={y} tilt={b.tilt + u * 240} color={b.color} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const face = kidFace(t)
  // 豆を なげる 手の 場所(のばした ときの 手先)
  const hand = personRig({ ...kid.place, build: 'child', height: KID_HEIGHT, pose: { ...kid.pose, rightArm: { to: [80, 52] } } }).world.arms.right.end
  const head = personRig({ ...kid.place, build: 'child', height: KID_HEIGHT, pose: kid.pose }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Dish t={t} />
        <Beans t={t} hand={hand} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid.place} build="child" height={KID_HEIGHT} look={LOOKS.boy} face={face} pose={kid.pose} held={<Basket x={kid.hold.at[0]} y={kid.hold.at[1]} width={12} items={[BEAN_A, BEAN_B, BEAN_A]} />} />
          <Notice x={head[0] - 1} y={head[1] - 11} r={3.2} show={during(t, IDEA, POUR + 0.2, 0.15)} />
          <Hearts t={t} x={head[0] - 2} y={head[1] - 9} show={during(t, POUR + 3.5, DONE - 0.5, 0.3)} />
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
    { at: 0, label: '足の ついた 高い おさらが あらわれる', sound: 'pop' },
    { at: WALK, label: '豆の かごを もった 子が あるいてくる' },
    { at: IDEA, label: 'からっぽ! そうだ、おそなえしよう', sound: 'pop' },
    { at: POUR, label: '豆を ひとにぎり ずつ のせていく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '豆 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
