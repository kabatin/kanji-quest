/*
 * 以(もって): 人が 荷物を しっかり 持って はこぶ。
 *
 * ほね(画と絵の対応)  ※ 分けない字。絵は だいたい の 場所・むき で 重なれば よい
 *   1画目(丿)  … はこぶ 人の からだ(あたま から あし へ)
 *   2・3画目   … 人が もつ 荷物(はこ)と それを ささえる うで
 *   4・5画目   … はこんだ さきの いえ の やね の かたむき と 地面
 *
 * ながれ
 *   おもい はこ を もった 人が、あせを かきながら あるいてくる
 *   → いえ の まえ に ついて、そっと はこ を おろす
 *   → ふうっと ひと息、にっこり → ほね が ひかって、絵が うすくなり、字「以」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Crate, House, LOOKS, mixLimb, Person, personRig, Sigh, Sweat, walk, holdPose, type LimbAngles } from '../sceneFigures'

const CHAR = '以'

/** くぎり の時間(秒) */
const WALK = 0.8
/** 家の まえ に ついて、はこを おろす */
const ARRIVE = 4.6
const PUT = 5.5
const INK = 6.8
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** 人(こし)の とまる x。からだ が 1画目の あたりに のる */
const STAND_X = 30
const HEIGHT = 58
const BOX = 13
/** おろした はこ の 場所(足もと の まえ) */
const BOX_DOWN: readonly [number, number] = [STAND_X + 14, GROUND - BOX * 0.35]
const HANG: LimbAngles = { swing: 4, bend: 8 }

/** 人の 場所 と かっこう。うで は「はこを かかえる → おろす → たらす → 汗を ぬぐう」 */
function carrier(t: number) {
  const w = walk(t, { from: -16, to: STAND_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 4, step: HEIGHT * 0.3 })
  const hold = holdPose({ ...w, y: GROUND }, 'chest', BOX)
  const put = span(t, ARRIVE + 0.2, PUT, easeInOut)
  const wipe = span(t, PUT + 0.3, PUT + 0.8, easeOut)
  const down: LimbAngles = { swing: 48, bend: 14 }
  const left = mixLimb(mixLimb(hold.pose.leftArm ?? HANG, down, put), HANG, span(t, PUT, PUT + 0.4))
  // みぎうで で ひたい の あせ を ぬぐう
  const right = mixLimb(mixLimb(hold.pose.rightArm ?? HANG, down, put), { swing: 150, bend: 120 + wave(t, 0.5) * 12 }, wipe)
  const face = t < ARRIVE ? 'strain' : t < PUT + 0.3 ? 'worried' : 'smile'
  return { w, hold, put, face, pose: { ...w.pose, leftArm: left, rightArm: right, torso: t < ARRIVE ? 5 : 0 } } as const
}

function Parcel({ t }: SceneProps) {
  // はこ は 人の 手の なか → おろされて 地面 の 上
  const c = carrier(t)
  const at: readonly [number, number] = [mix(t, ARRIVE + 0.2, PUT, c.hold.at[0], BOX_DOWN[0], easeInOut), mix(t, ARRIVE + 0.2, PUT, c.hold.at[1], BOX_DOWN[1], easeInOut)]
  if (t < ARRIVE + 0.2) return null
  return <Crate x={at[0]} y={at[1]} width={BOX} />
}

function Carrier({ t }: SceneProps) {
  const c = carrier(t)
  const holding = t < ARRIVE + 0.2
  const bob = holding ? 0 : 0
  return <Person {...c.w} y={GROUND + bob} look={LOOKS.man} face={c.face} pose={c.pose} held={holding ? <Crate x={c.hold.at[0]} y={c.hold.at[1]} width={BOX} /> : undefined} />
}

/** とおくの 小鳥 が よこぎる */
function Songbird({ t }: SceneProps) {
  const p = span(t, 2.2, 5.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={12 + Math.sin(p * 6) * 2} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const c = carrier(t)
  const head = personRig({ ...c.w, y: GROUND, pose: c.pose }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <House x={74} y={94} width={20} grow={span(t, 0, 0.7, backOut)} light={t > PUT ? 1 : 0} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Carrier t={t} />
          <Parcel t={t} />
          <Sweat t={t} x={head[0] - 5} y={head[1] - 6} show={during(t, WALK + 0.4, ARRIVE + 0.2, 0.3)} />
          <Sigh dir={1} x={head[0] + 6} y={head[1] + 3} p={span(t, PUT, PUT + 0.8, easeOut)} show={during(t, PUT + 0.1, PUT + 0.9, 0.2)} />
        </Layer>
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
    { at: 0, label: 'いえ が たつ', sound: 'pop' },
    { at: WALK, label: 'おもい はこ を もって あるいてくる' },
    { at: ARRIVE, label: 'いえ の まえ に ついて、はこ を おろす', sound: 'pop' },
    { at: PUT + 0.3, label: 'ふうっと ひと息。にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '以 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
