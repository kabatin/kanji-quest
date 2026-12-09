/*
 * 乳(ちち・にゅう): お母さんが 赤ちゃんを だいて、お乳を のませる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … 赤ちゃんの うえ、お母さんの 手(つめの ような かたち)が かこむ あたり
 *   5〜7画目   … だっこされた 赤ちゃんの からだ(7画目 は ななめに ねている せなか)
 *   8画目(乚)  … お母さんの からだ(まっすぐ 立つ)と、赤ちゃんを うける うで
 *
 * ながれ
 *   おなかが すいた 赤ちゃんが 泣きながら、お母さんに だっこされて くる
 *   → お母さんは こまった 顔で あやす → むねの そばへ だきよせて お乳を のませる
 *   → 赤ちゃんは なきやんで うとうと、お母さんも にっこり(ハートが ふわり)
 *   → ほね が ひかって、絵が うすくなり、字「乳」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, holdPose, LOOKS, lieDown, mixLimb, Person, Room, Sigh, Sweat, walk, type Expression } from '../sceneFigures'

const CHAR = '乳'

/** くぎり の時間(秒) */
const WALK = 0.5
const STOP = 2.6
/** むねへ だきよせる */
const CUDDLE = 3.4
const CALM = 4.4
const INK = 6.3
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
/** お母さんの こし の x。からだ が 8画目(たて)に のる */
const MOM_X = 64
const MOM_HEIGHT = 58
const BABY_HEIGHT = 30

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const room = span(t, 0, 0.5)
  // お母さんは 右から あるいてくる(左むき)
  const w = { ...walk(t, { from: 128, to: MOM_X, start: WALK, end: STOP, build: 'adult', height: MOM_HEIGHT, armSwing: 8 }), y: GROUND }
  const cuddle = span(t, STOP + 0.2, CUDDLE + 0.6, easeInOut)
  const calm = span(t, CUDDLE + 0.4, CALM, easeOut)
  const rock = wave(t, 1.1) * 1.2 * during(t, STOP, CALM + 0.6, 0.3)
  // だっこ: あるいている あいだは こし の まえ、そのあと むね の まえへ
  const low = holdPose(w, 'waist', 20)
  const high = holdPose(w, 'chest', 20)
  const at: readonly [number, number] = [low.at[0] + (high.at[0] - low.at[0]) * cuddle, low.at[1] + (high.at[1] - low.at[1]) * cuddle + rock]
  const pose = { ...w.pose, leftArm: mixLimb(low.pose.leftArm ?? { swing: 20, bend: 40 }, high.pose.leftArm ?? { swing: 20, bend: 40 }, cuddle), rightArm: mixLimb(low.pose.rightArm ?? { swing: 20, bend: 40 }, high.pose.rightArm ?? { swing: 20, bend: 40 }, cuddle) }
  const momFace: Expression = t < STOP + 0.4 ? 'worried' : t < CALM ? 'normal' : 'smile'
  const babyFace: Expression = t < CUDDLE + 0.3 ? 'cry' : t < CALM ? 'sad' : 'closed'
  const baby = lieDown({ x: at[0] - 6, y: at[1] + 2, build: 'toddler', height: BABY_HEIGHT, headTo: 'right' })
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const bounce = (1 - calm) * Math.abs(wave(t, 0.3)) * 0.8
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={room}>
          <Room floor={74} window={[68, 14, 24, 22]} />
        </Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
        <Person
          {...w}
          y={GROUND}
          face={momFace}
          gaze={0}
          pose={pose}
          held={<Person {...baby} y={baby.y - bounce} face={babyFace} look={LOOKS.baby} />}
        />
        </Layer>
        <Sweat t={t} x={MOM_X + 4} y={36} show={during(t, WALK + 0.8, CUDDLE, 0.25)} dir={1} />
        <Sigh x={MOM_X - 6} y={48} p={span(t, CALM, CALM + 0.8, easeOut)} show={during(t, CALM, CALM + 0.8, 0.2)} />
        <Hearts t={t} x={MOM_X - 14} y={50} show={during(t, CALM + 0.4, INK, 0.3)} />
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
    { at: 0, label: '赤ちゃんが 泣いている', sound: 'pop' },
    { at: WALK, label: 'お母さんが だっこして くる' },
    { at: CUDDLE, label: 'だきよせて、お乳を のませる', sound: 'pop' },
    { at: CALM, label: '赤ちゃんは なきやんで にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '乳 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
