/*
 * 好(すき): お母さんが 赤ちゃんを ぎゅっと だっこ。かわいくて、だいすき。
 *
 * ほね(画と絵の対応)
 *   女(1・2・3画目) … 左の お母さん。1画目 = あたまから せなか・うで、2画目 = こし から あし、
 *                      3画目 = まえへ のばした 手(赤ちゃんを うけとる 高さ)
 *   子(4・5・6画目) … 右の 赤ちゃん。4画目 = あたま、5画目 = どう と あし、6画目 = 手を ひろげた うで
 *   (人の 大きさ は 体格 どおり。字の 画と だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   のはらで 赤ちゃんが ひとり、さびしくて なく
 *   → お母さんが あるいてきて、赤ちゃんは 手を のばす
 *   → お母さんが だっこ。赤ちゃんは にっこり、ハートが ふわふわ(だいすき)
 *   → ほね が ひかって、絵が うすくなり、字「好」が のこる
 *
 * 人は Person(お母さん = adult、赤ちゃん = toddler)。あるきは walk。
 * だっこは holdPose の 'chest' で、赤ちゃんを お母さんの held に わたす(てまえの うで が 赤ちゃんの まえ)。
 */
import { easeInOut, easeOut, during, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, Hearts, holdPose, LOOKS, mixLimb, mixPose, Person, Sigh, Sweat, walk, type Limb } from '../sceneFigures'

const CHAR = '好'

/** くぎり の時間(秒) */
const WALK = 1.2
const ARRIVE = 3.0
const LIFT = 3.3
const HUG = 4.3
const INK = 6.3
const DONE = 9.2
const DURATION = 10

const GROUND = 96
/** 赤ちゃんの 立つ x(右の 4・5画目の あたり) */
const BABY_X = 70
const BABY_HEIGHT = 30
const MOM_STOP = 38
const MOM_HEIGHT = 60

/** 赤ちゃんが 立っている あいだの うで(なきながら 手を ふる / お母さんへ のばす) */
const BABY_FLAIL: Limb = { swing: 40, bend: 20 }
const BABY_REACH: Limb = { swing: 120, bend: 10 }

function Scenery({ t }: SceneProps) {
  const p = span(t, 0, 0.8, easeOut)
  return (
    <>
      <Backdrop t={t} />
      <Layer opacity={p}>
        <Flower x={14} y={100} color="#f7b6c8" />
        <Flower x={96} y={101} color="#ffd24a" />
        <Flower x={84} y={103} color="#ffffff" />
      </Layer>
    </>
  )
}

/** お母さん。あるいてきて、赤ちゃんを だきあげる */
function momAt(t: number) {
  const walking = walk(t, { from: -20, to: MOM_STOP, start: WALK, end: ARRIVE, build: 'adult', height: MOM_HEIGHT, armSwing: 20 })
  const place = { ...walking, y: GROUND }
  const hold = holdPose(place, 'chest', 10)
  const open: Limb = { swing: 70, bend: 15 }
  const reach = span(t, ARRIVE - 0.2, LIFT, easeInOut)
  const embrace = span(t, LIFT, HUG, easeInOut)
  const arms = mixLimb(mixLimb(walking.pose.leftArm ?? open, open, reach), hold.pose.leftArm ?? open, embrace)
  const armsR = mixLimb(mixLimb(walking.pose.rightArm ?? open, open, reach), hold.pose.rightArm ?? open, embrace)
  const face = t < ARRIVE - 0.4 ? 'worried' : t < LIFT ? 'smile' : 'joy'
  return { place: { ...place, pose: { ...walking.pose, leftArm: arms, rightArm: armsR, torso: 4 * (1 - embrace) + embrace * -3 }, face: face as 'worried' | 'smile' | 'joy' }, hold }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const { place: mom, hold } = momAt(t)
  const lift = span(t, LIFT, HUG, easeInOut)
  const cry = t < ARRIVE - 0.6
  const shake = cry ? wave(t, 0.5) * 0.6 : 0
  // だっこ の とき、赤ちゃんの あしもと は お母さんの むね の 高さ から ぶらんと さがる
  const babyX = mix(t, LIFT, HUG, BABY_X, hold.at[0] - 0.5, easeInOut) + shake
  const babyY = mix(t, LIFT, HUG, GROUND, hold.at[1] + 10, easeInOut)
  const reachUp = span(t, ARRIVE - 0.5, ARRIVE, easeOut)
  const pose = mixPose(
    { leftArm: mixLimb(BABY_FLAIL, BABY_REACH, reachUp), rightArm: mixLimb({ swing: -40, bend: 20 }, BABY_REACH, reachUp) },
    { leftArm: { swing: 150, bend: 30 }, rightArm: { swing: 150, bend: 30 }, leftLeg: { swing: 8, bend: 18 }, rightLeg: { swing: 14, bend: 22 } },
    lift,
  )
  const baby = (
    <Person x={babyX} y={babyY} build="toddler" height={BABY_HEIGHT} facing="left" look={LOOKS.baby} face={cry ? 'cry' : t < LIFT ? 'smile' : 'joy'} pose={pose} />
  )
  const heart = during(t, HUG + 0.2, INK + 0.2, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Scenery t={t} />
        <Layer opacity={span(t, 0.2, 0.5)}>
          <Person {...mom} held={baby} />
          <Sweat t={t} x={mom.x + 4} y={GROUND - MOM_HEIGHT - 2} show={during(t, WALK + 0.2, ARRIVE - 0.4, 0.2)} />
          <Sigh x={BABY_X + 4} y={GROUND - BABY_HEIGHT - 4} p={span(t, 0.6, 2.0)} show={cry ? during(t, 0.6, ARRIVE - 0.5, 0.3) : 0} />
          <Hearts t={t} x={hold.at[0] - 2} y={GROUND - MOM_HEIGHT - 6} show={heart} />
        </Layer>
        <Bird x={118 - span(t, 5, 8) * 140} y={14} t={t} flying facing="left" />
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
    { at: 0, label: '赤ちゃんが ひとりで なく', sound: 'pop' },
    { at: WALK, label: 'お母さんが あるいてくる' },
    { at: LIFT, label: 'ぎゅっと だっこ', sound: 'pop' },
    { at: HUG, label: 'にっこり。だいすき', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '好 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
