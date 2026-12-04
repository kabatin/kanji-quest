/*
 * 安(やすい): やねの 下で、女の人が すわって ほっと ひといき。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … やねの てっぺんの えんとつ(けむりが のぼる)
 *   2画目(ノ)  … やねの 左がわの ななめの へり
 *   3画目(一)  … やねの むね(いちばん 上の よこ線)と、右の へり
 *   4・5画目   … 女の人の すわった どう と ひざ(ななめに おりて 足もとへ)
 *   6画目(一)  … ほっとして 左右に ひろげた 女の人の りょううで
 *               (かた の たかさ で よこ むき。すこし 字より ひくいが、同じ むき)
 *
 * ながれ
 *   やねの ある 家が たつ(お日さまが かんかん)
 *   → 女の人が あつくて ふらふら、あせを かきながら あるいてくる
 *   → やねの 下の かげに 入って、くるっと こちらを むき、せいざ する
 *   → 目を とじて「ふう」と ためいき。かげで すずしくて、気持ちが ゆるむ
 *   → にっこりして りょううでを ひろげ、のびを する(小鳥が やねに とまる)
 *   → ほね が ひかって、絵が うすくなり、字「安」が のこる
 *
 * 人は Person。あるきは walk、すわるのは posture('seiza')、ふりむきは turnAround。
 * 広間は Hall、やねは TiledRoof。えんとつ・けむり は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hall, LOOKS, mixLimb, mixPose, Person, personRig, posture, Sigh, Sweat, TiledRoof, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '安'

/** くぎり の時間(秒) */
const WALK = 0.9
const SIT = 3.2
const SIGH = 4.3
/** りょううで を ひろげて のびを する */
const STRETCH = 5.5
const INK = 7.2
const DONE = 10.2
const DURATION = 11

/** 人(こし)の x と 足もと、背の高さ */
const HOME_X = 54.5
const FLOOR = 98
const HEIGHT = 70

/** やね: のき(下の はし)と、むね(上の はし) */
const ROOF_X = 54.5
const ROOF_WIDTH = 66
const EAVE_Y = 44.8
const RIDGE_Y = 27.4
/** えんとつ(1画目の 線の まわり) */
const CHIMNEY = { x: 51.6, top: 13.8, width: 6, bottom: 29 }

const BRICK = '#c9704f'
const BRICK_DARK = '#a8553a'
const SMOKE = '#c3ccd8'

const SEIZA = posture('seiza', 'front')
/** ほっとして ひろげた うで(かた の たかさ で よこ) */
const SPREAD: Limb = { swing: 92, bend: 4 }

/** 家: ゆか・はしら が 下から たち、やねが 上から おりて、えんとつ が ぽん と のる */
function House({ t }: SceneProps) {
  const posts = span(t, 0, 0.45, backOut)
  const roofDrop = mix(t, 0.3, 0.75, -26, 0, backOut)
  const roofShow = span(t, 0.3, 0.45)
  return (
    <>
      <Layer scaleY={posts} origin={[ROOF_X, 107]}>
        <Hall x={ROOF_X} width={ROOF_WIDTH} top={EAVE_Y - 1} floor={88} front={101} roof={false} />
      </Layer>
      <Layer y={roofDrop} opacity={roofShow}>
        <rect x={CHIMNEY.x} y={CHIMNEY.top} width={CHIMNEY.width} height={CHIMNEY.bottom - CHIMNEY.top} rx="0.8" fill={BRICK} />
        <rect x={CHIMNEY.x - 0.8} y={CHIMNEY.top - 1.2} width={CHIMNEY.width + 1.6} height="2.6" rx="1" fill={BRICK_DARK} />
        <path d={`M${CHIMNEY.x} ${CHIMNEY.top + 5} h${CHIMNEY.width} M${CHIMNEY.x} ${CHIMNEY.top + 10} h${CHIMNEY.width}`} stroke={BRICK_DARK} strokeWidth="0.6" />
        <TiledRoof x={ROOF_X} y={EAVE_Y} width={ROOF_WIDTH} height={EAVE_Y - RIDGE_Y} />
      </Layer>
    </>
  )
}

/** えんとつ の けむり: 3つ が ゆっくり のぼって うすれる。すこし 風で ゆれる */
function Smoke({ t }: SceneProps) {
  const start = span(t, 0.8, 1.2)
  if (start <= 0) return null
  return (
    <>
      {[0, 0.9, 1.8].map((offset, i) => {
        const p = ((t + offset) % 2.7) / 2.7
        const x = CHIMNEY.x + CHIMNEY.width / 2 + 3 + p * 8 + Math.sin(p * 6 + i) * 1.4
        const y = 11 - p * 11
        return <circle key={offset} cx={x} cy={y} r={Math.max(0, 1.6 + p * 2.8)} fill={SMOKE} opacity={Math.sin(p * Math.PI) * 0.85 * start} />
      })}
    </>
  )
}

/** 女の人の 場所と かっこう。あるいてきて、こちらを むき、せいざ → のび */
function womanAt(t: number): PersonProps {
  const walking = walk(t, { from: -16, to: HOME_X, start: WALK, end: SIT - 0.05, build: 'adult', height: HEIGHT, armSwing: 12 })
  const turn = turnAround(t, SIT, 'right', 'front')
  const kneel = span(t, SIT + 0.35, SIT + 0.8, easeInOut)
  const sit = mixPose(posture('stand', 'front'), SEIZA, kneel)
  const lap = SEIZA.rightArm ?? { swing: 6, bend: -10 }
  const stretch = span(t, STRETCH, STRETCH + 0.55, easeInOut)
  const sighing = during(t, SIGH, SIGH + 0.9, 0.25)
  // ためいき の ときは、かたが すとんと おちて 頭が すこし さがる
  const torso = -sighing * 2
  const head = sighing * 7 - stretch * 6
  const face = t < SIT + 0.35 ? 'worried' : t < STRETCH ? 'closed' : 'joy'
  const walkingPose = { ...walking.pose, torso: 6, head: 8 }
  return {
    ...walking,
    ...turn,
    y: FLOOR,
    look: LOOKS.woman,
    face,
    gazeY: t < SIT ? 0.6 : 0,
    pose: t < SIT ? walkingPose : { ...sit, rightArm: mixLimb(sit.rightArm ?? lap, SPREAD, stretch), leftArm: mixLimb(sit.leftArm ?? lap, SPREAD, stretch), torso, head },
  }
}

/** 小鳥: のびを している ころ、やねの むねに とまって うたう */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, STRETCH - 0.2, STRETCH + 0.8, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const perch = { x: 76, y: RIDGE_Y - 1.2 }
  const x = 118 - arrive * (118 - perch.x)
  const y = 6 + arrive * (perch.y - 6) - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)
  return <Bird x={x} y={y} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const woman = womanAt(t)
  const head = personRig(woman).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={104} />
        <House t={t} />
        <Smoke t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...woman} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, WALK + 0.3, SIT + 0.2, 0.25)} />
          <Sigh x={head[0] - 7} y={head[1] + 4} p={span(t, SIGH, SIGH + 0.8, easeOut)} show={during(t, SIGH, SIGH + 0.8, 0.2)} />
        </Layer>
        <Songbird t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={56} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'やねの ある 家が できる', sound: 'pop' },
    { at: WALK, label: 'あつくて ふらふら、女の人が あるいてくる' },
    { at: SIT, label: 'やねの 下の かげに 入って すわる', sound: 'pop' },
    { at: SIGH, label: '「ふう」 ほっと ひといき' },
    { at: STRETCH, label: 'にっこり、りょううでを ひろげて のびを する' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '安 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
