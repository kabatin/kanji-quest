/*
 * 佐(たすける): おもい にもつを はこぶ おばあさんを、左から そっと 手を そえて たすける。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 手つだう 人の せなか から うで(亻の ノ)
 *   2画目(丨)  … 手つだう 人の どう と あし(亻の たて)
 *   3・4画目(ナ) … 左から そっと さし出した 手(3画目)と、にもつを ささえる うで(4画目)
 *   5画目(一)  … にもつ(はこ)の うえ
 *   6画目(丨)  … にもつ と おばあさん の あいだ
 *   7画目(一)  … にもつ の した(てを そえて ささえる ところ)
 *   (にもつ・おばあさんは だいたい 左 と 工 の 場所。ぴったり 重ならなくて よい)
 *
 * ながれ
 *   おばあさんが おもい はこを かかえて、ふうふう あるいてくる(あせ)
 *   → あしが ふらつき、はこが ずるっと さがる
 *   → 左から 男の子が とおりかかり、「はっ」と 気づいて かけよる
 *   → はこの 下に そっと 手を そえて もちあげる → おばあさん ほっと にっこり(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「佐」が のこる
 *
 * 人は Person。あるきは walk。はこは Person の held に わたす(holdPose)。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Crate, Hearts, holdPose, LOOKS, mixLimb, Notice, Person, personRig, Sigh, Sweat, walk, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '佐'

/** くぎり の時間(秒) */
const GRANNY_WALK = 0.3
const GRANNY_STOP = 2.9
/** はこが ずるっと さがる */
const SLIP = 3.0
const HELPER_WALK = 1.8
const HELPER_STOP = 3.5
const NOTICE = 3.5
/** 手を そえる → もちあげる */
const REACH = 3.7
const LIFT = 4.3
const RELIEF = 5.1
const INK = 6.2
const DONE = 9.0
const DURATION = 10

const GROUND = 96
const GRANNY_X = 70
const HELPER_X = 29
const HELPER_HEIGHT = 52
const GRANNY_HEIGHT = 54
const CRATE_WIDTH = 20
const CRATE_HEIGHT = CRATE_WIDTH * 0.7

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const HANG: Limb = { swing: 0, bend: 0 }

/** おばあさん の 場所・かっこう と、はこ の 場所 */
function grannyAt(t: number) {
  const w = walk(t, { from: 135, to: GRANNY_X, start: GRANNY_WALK, end: GRANNY_STOP, build: 'elder', height: GRANNY_HEIGHT, armSwing: 6, step: 9 })
  const base = { ...w, y: GROUND }
  const sag = span(t, SLIP, SLIP + 0.45, easeOut) * (1 - span(t, LIFT, LIFT + 0.7, easeInOut))
  const chest = holdPose(base, 'chest', CRATE_WIDTH)
  const waist = holdPose(base, 'waist', CRATE_WIDTH)
  // ふつうに かかえる(むね)→ ずるっと さがる(こし)→ もちあげられて むね へ もどる
  const down = sag
  const at: Pt = [lerp(chest.at[0], waist.at[0], down), lerp(chest.at[1], waist.at[1], down)]
  const heavy = 1 - span(t, LIFT, RELIEF, easeInOut)
  // ふらつき(はこが さがった あと すこし ゆれる)
  const wobble = wave(t, 0.5) * during(t, GRANNY_STOP - 0.2, LIFT, 0.2) * 2.4
  const pose: PersonPose = {
    ...w.pose,
    rightArm: mixLimb(chest.pose.rightArm ?? HANG, waist.pose.rightArm ?? HANG, down),
    leftArm: mixLimb(chest.pose.leftArm ?? HANG, waist.pose.leftArm ?? HANG, down),
    torso: (w.moving ? 6 : 4) * heavy + 5 * down,
    head: 4 * heavy,
  }
  const face = t < RELIEF - 0.3 ? (t < SLIP ? 'strain' : 'worried') : 'smile'
  return { placement: { ...base, pose, lean: wobble, face } as const, at }
}

/** 男の子: ひだり から かけてきて、はこの 下に 手を そえる */
function helperAt(t: number, crateAt: Pt) {
  const w = walk(t, { from: -22, to: HELPER_X, start: HELPER_WALK, end: HELPER_STOP, build: 'teen', height: HELPER_HEIGHT, step: 12, armSwing: 28 })
  const reach = span(t, REACH, REACH + 0.5, easeInOut)
  // はこの ひだり がわの した の かど に、両手 を そえる
  const edge = crateAt[0] - CRATE_WIDTH / 2 + 1.2
  const under = crateAt[1] + CRATE_HEIGHT / 2 + 0.6
  const near: Limb = { to: [edge + 1.5, under] }
  const far: Limb = { to: [edge + 4, under + 0.4] }
  const pose: PersonPose = {
    ...w.pose,
    leftArm: mixLimb(w.pose.leftArm ?? HANG, near, reach),
    rightArm: mixLimb(w.pose.rightArm ?? HANG, far, reach),
    torso: 5 * reach,
  }
  const face = t < NOTICE ? 'normal' : t < REACH + 0.2 ? 'surprised' : t < RELIEF ? 'strain' : 'smile'
  return { ...w, y: GROUND, pose, face } as const
}

/** おばあさん の あし もと に おいた 小さな にもつ の かげ など、地面の ようす */
function Ground({ t }: SceneProps) {
  const dust = during(t, SLIP, SLIP + 0.6, 0.2)
  return <ellipse cx={GRANNY_X - 10} cy="97.4" rx={9 * dust} ry="1.6" fill="#000000" opacity={0.12} />
}

/** あるく とちゅう、とおくを 小鳥が とんでいく */
function Passing({ t }: SceneProps) {
  const p = span(t, 0.2, 3.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 5) * 3} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const granny = grannyAt(t)
  const helper = helperAt(t, granny.at)
  const gHead = personRig(granny.placement).world.head
  const hHead = personRig(helper).world.head
  const lifted = span(t, LIFT, RELIEF, easeInOut)
  // はこ を もちあげる とき、男の子 も すこし せのび
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0, 0.5)}>
          <Ground t={t} />
          <Passing t={t} />
          <Person
            {...granny.placement}
            look={LOOKS.grandma}
            held={<Crate x={granny.at[0]} y={granny.at[1] - lifted * 1.2} width={CRATE_WIDTH} />}
          />
          <Person {...helper} look={LOOKS.student} />
          <Sweat t={t} x={gHead[0] - 7} y={gHead[1] - 5} show={during(t, GRANNY_WALK + 0.8, LIFT, 0.3)} dir={-1} />
          <Notice x={hHead[0]} y={hHead[1]} r={5} show={during(t, NOTICE, NOTICE + 0.7, 0.1)} dir={-1} />
          <Sigh x={gHead[0] - 4} y={gHead[1] + 4} p={span(t, RELIEF - 0.3, RELIEF + 0.9, easeOut)} show={during(t, RELIEF - 0.3, RELIEF + 0.9, 0.2)} />
          <Hearts t={t} x={(gHead[0] + hHead[0]) / 2 + 2} y={gHead[1] - 12} show={during(t, RELIEF + 0.2, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'おばあさんが おもい はこを はこぶ', sound: 'pop' },
    { at: SLIP, label: 'はこが ずるっと さがる' },
    { at: NOTICE, label: '左から 男の子が 気づいて かけよる', sound: 'pop' },
    { at: LIFT, label: 'そっと 手を そえて もちあげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '佐 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
