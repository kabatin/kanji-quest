/*
 * 保(まもる): おかあさんが、あかちゃんを せなかに おんぶして、だいじに まもる。
 *
 * ほね(画と絵の対応)
 *   亻(1・2画目) … おんぶする 人。1画目は あたま から せなか を ふくむ 体の ながれ、2画目は どう と あし
 *   呆(3〜9画目) … おんぶ された あかちゃん
 *     3・4・5画目(口) … あかちゃんの あたま(まるい ほっぺ)
 *     6画目(よこ)     … 人の かた に まわした 小さな うで
 *     7・8・9画目      … からだ と、ひらいた 足(せなか に だっこ された ひざ)
 *   (あかちゃんは 人の うしろ = 字では 右がわ に のる。大きさは 本物の まま にして、だいたい の 場所 に 重ねる)
 *
 * ながれ
 *   はらっぱで あかちゃんが ひとりで ないている → おかあさんが あるいてきて「はっ」と 気づく
 *   → せなかを むけて しゃがむ → あかちゃんが 手を のばして よじのぼる → おんぶ
 *   → あかちゃんは にっこり、やがて ねむる。おかあさんは だいじに あるいていく
 *   → ほね が ひかって、絵が うすくなり、字「保」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Ink, BoneGlow, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Hearts, Notice, PALETTE, Person, personRig, mixPose, posture, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '保'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 2.3
const NOTICE = 2.35
const TURN = 2.9
const SQUAT = 3.25
const CLIMB = 4.0
const CLIMBED = 4.9
const GO = 5.3
const GO_END = 6.5
const INK = 6.8
const DONE = 9.9
const DURATION = 10.5

const GROUND = 96
const ADULT_HEIGHT = 58
const BABY_HEIGHT = 32
/** おかあさんが とまる ところ */
const MOM_STOP = 48
/** おかあさんが あるいていく さき */
const MOM_END = 30
/** あかちゃんが すわっている ところ(おかあさんの せなかがわ) */
const BABY_SIT = 64
/** おんぶ した ときの あかちゃんの 位置(おかあさんの こし から) */
const RIDE_DX = 9.5
const RIDE_Y = 84

/** あかちゃんの おんぶの うで・あし。うでは おかあさんの かた に まわし、あしは ぶらん と たらす */
const RIDE_POSE: PersonPose = {
  rightArm: { swing: 60, bend: 40 },
  leftArm: { swing: 75, bend: 35 },
  rightLeg: { swing: 28, bend: 40 },
  leftLeg: { swing: 20, bend: 35 },
  torso: -6,
  head: 0,
}

/** おんぶの とちゅう で だっこ を ねだる あかちゃんの うで(まえへ のばす) */
const REACH_POSE: PersonPose = { ...posture('sitFloor', 'left'), rightArm: { swing: 130, bend: 8 }, leftArm: { swing: 120, bend: 10 } }
const SIT_POSE: PersonPose = { ...posture('sitFloor', 'left'), rightArm: { swing: 10, bend: 30 }, leftArm: { swing: 5, bend: 40 }, head: 6 }

/** おかあさん の 手: せなかの あかちゃん を うしろから ささえる */
const CARRY_ARMS = { rightArm: { swing: -34, bend: 14 }, leftArm: { swing: -30, bend: 16 } } as const

const MOM_LOOK = { ...{ skin: PALETTE.skin }, hairStyle: 'bun' as const }

function momAt(t: number) {
  const come = walk(t, { from: -22, to: MOM_STOP, start: WALK_FROM, end: WALK_TO, build: 'adult', height: ADULT_HEIGHT, armSwing: 20 })
  const turn = turnAround(t, TURN, 'right', 'left')
  const go = walk(t, { from: MOM_STOP, to: MOM_END, start: GO, end: GO_END, build: 'adult', height: ADULT_HEIGHT, armSwing: 5 })
  const squat = posture('squat', 'left')
  const stand: PersonPose = { ...CARRY_ARMS, torso: 5 }
  // しゃがむ → せなかに のせて たちあがる
  const down = span(t, SQUAT, SQUAT + 0.5, easeInOut)
  const up = span(t, CLIMB + 0.2, CLIMBED, easeInOut)
  const crouch = mixPose({ ...squat, ...CARRY_ARMS }, stand, up)
  const bobbing = t >= GO && t < GO_END ? go.pose : {}
  if (t < TURN) {
    return { ...come, y: GROUND, face: t < WALK_TO ? ('worried' as const) : ('surprised' as const), pose: { ...come.pose, head: 4 } }
  }
  const pose = mixPose({ ...stand, torso: 0 }, crouch, down)
  const walking = t >= GO ? { ...go, pose: { ...pose, ...bobbing, ...CARRY_ARMS, torso: 5 } } : { ...go, pose }
  return { ...walking, ...turn, x: t >= GO ? go.x : MOM_STOP, y: GROUND, face: t < CLIMBED ? ('worried' as const) : ('smile' as const) }
}

/** あかちゃん: ひとりで なく → 手を のばす → よじのぼる → にっこり → ねむる */
function babyAt(t: number, momX: number) {
  const k = span(t, CLIMB, CLIMBED, easeInOut)
  const sitting = t < CLIMB
  const reachP = span(t, TURN + 0.2, TURN + 0.6)
  const base = mixPose(SIT_POSE, REACH_POSE, reachP)
  const ride = { x: momX + RIDE_DX, y: RIDE_Y }
  const hop = Math.sin(k * Math.PI) * 9
  const x = BABY_SIT + (ride.x - BABY_SIT) * k
  const y = GROUND + (ride.y - GROUND) * k - hop
  const pose = mixPose(base, RIDE_POSE, k)
  const face = t < CLIMB - 0.3 ? ('cry' as const) : t < CLIMBED + 0.6 ? ('surprised' as const) : t < GO_END + 0.2 ? ('joy' as const) : ('closed' as const)
  return { x: sitting ? BABY_SIT : x, y: sitting ? GROUND : y, pose, face, facing: 'left' as const }
}

/** あかちゃんが すわって いた ところに のこる ブランケット */
function Blanket({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0, 0.5, backOut))
  return (
    <g opacity={Math.min(1, pop)}>
      <ellipse cx={BABY_SIT + 1} cy={GROUND + 0.6} rx={15 * pop} ry={3.6 * pop} fill="#f6a5b8" />
      <ellipse cx={BABY_SIT + 1} cy={GROUND + 0.1} rx={12 * pop} ry={2.6 * pop} fill="#fbc9d6" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const mom = momAt(t)
  const baby = babyAt(t, mom.x)
  const head = personRig({ ...mom, build: 'adult', height: ADULT_HEIGHT }).world.head
  const babyHead = personRig({ ...baby, build: 'toddler', height: BABY_HEIGHT }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // おんぶの あいだ、あるく ゆれに あわせて あかちゃんも ゆらゆら
  const babyDrop = t >= GO && t < GO_END ? Math.abs(wave(t, 0.5)) * 0.8 : 0
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Blanket t={t} />
        <Butterfly x={20 + wave(t, 5) * 6} y={30 + wave(t, 3.1) * 4} t={t} />
        <Person {...mom} build="adult" height={ADULT_HEIGHT} look={{ ...MOM_LOOK }} />
        <Notice x={head[0] - 2} y={head[1] - 10} r={4} show={during(t, NOTICE, TURN + 0.2, 0.15)} />
        <Person {...baby} y={baby.y - babyDrop} build="toddler" height={BABY_HEIGHT} look={{ ...MOM_LOOK, hairStyle: 'short' }} />
        <Hearts t={t} x={babyHead[0] - 6} y={babyHead[1] - 8} show={during(t, CLIMBED + 0.3, GO_END, 0.3)} />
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
    { at: 0, label: 'あかちゃんが ひとりで ないている', sound: 'pop' },
    { at: WALK_FROM, label: 'おかあさんが あるいてくる' },
    { at: SQUAT, label: 'せなかを むけて しゃがむ', sound: 'pop' },
    { at: CLIMB, label: 'あかちゃんが せなかに おぶさる', sound: 'pop' },
    { at: GO, label: 'だいじに おんぶして あるく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '保 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
