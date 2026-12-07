/*
 * 共(ともに): ふたりで いっしょに 大きな にもつを もちあげる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)   … にもつの ふた(上の いた)
 *   2・3画目(丨) … にもつから つきでた 2本の ぼう(はこびぼう)
 *   4画目(一)   … にもつの 下の ながい いた。ふたりが 左右の はしを 下から もつ
 *   5・6画目(八) … にもつを のせていた 台の 2本の あし(ハの字)。もちあげたあと、台だけ のこる
 *
 * ながれ
 *   台の 上に 大きな にもつ が のる → 女の子が あるいてきて、はしを もちあげようと する
 *   → びくとも しない(あせ・ためいき) → 男の子が かけつけて 反対の はしを もつ
 *   → 「せーの」で ふたりそろって ぐいっと もちあげる → にっこり
 *   → ほね が ひかって、絵が うすくなり、字「共」が のこる
 *
 * 人は Person。あるきは walk。体の かたむき・うでの のばしは pose で、手先は { to } で にもつの はしへ。
 * にもつ・台・ぼう は この場面で 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '共'

/** くぎり の時間(秒) */
const GIRL_IN = 0.4
const GIRL_AT = 1.4
const TRY_FROM = 1.9
const TRY_TO = 3.0
const BOY_IN = 3.1
const BOY_AT = 4.2
/** 「せーの」で すこし しずんでから もちあげる */
const READY = 4.65
const LIFT_FROM = 5.0
const LIFT_TO = 5.9
const INK = 6.5
const DONE = 9.5
const DURATION = 10.2

const GROUND = 96
const CHILD_HEIGHT = 44
const GIRL_X = 8
const BOY_X = 101
/** にもつを もちあげる たかさ(台から はなれる ぶん) */
const LIFT = 9
/** ひとりで もつと、はしが ほんの少し うく だけ */
const WOBBLE = 1.7
/** 手を かける ところ(もちあげきった ときの 場所。いたの 下がわ の 左はし・右はし) */
const GRIP_LEFT: readonly [number, number] = [16, 67]
const GRIP_RIGHT: readonly [number, number] = [93.5, 64.2]

const BOARD = '#b97f45'
const BODY = '#d9a566'
const SLAT = '#c28a50'
const LEG = '#a5764b'

/** にもつの うごき。lift = 台から どれだけ うえに あがったか(0〜LIFT)、wobble = 左はしが うく ぶん */
function carryAt(t: number): { readonly lift: number; readonly wobble: number } {
  const lift = LIFT * span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const p = span(t, TRY_FROM, TRY_TO)
  const wobble = p > 0 && p < 1 ? WOBBLE * Math.sin(p * Math.PI * 2) ** 2 : 0
  return { lift, wobble }
}

/** 手を かける 場所(いま の にもつ に あわせる) */
function grips(t: number): { readonly left: readonly [number, number]; readonly right: readonly [number, number] } {
  const { lift, wobble } = carryAt(t)
  const drop = LIFT - lift
  return { left: [GRIP_LEFT[0], GRIP_LEFT[1] + drop - wobble], right: [GRIP_RIGHT[0], GRIP_RIGHT[1] + drop] }
}

/** 台: 2本の あしが ハの字に ひらく(5・6画目)。上に よこぎの いた */
function Stand({ t }: SceneProps) {
  const pop = span(t, 0, 0.5, backOut)
  return (
    <Layer scaleY={pop} origin={[55, GROUND + 1]}>
      <ellipse cx="55" cy="97.6" rx="36" ry="2.6" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={5} color={LEG} width={3.8} />
      <Bone char={CHAR} n={6} color={LEG} width={3.8} />
      <rect x="36" y="71.6" width="38" height="3.4" rx="1.2" fill={PALETTE.bark} />
    </Layer>
  )
}

/** 大きな にもつ。ふた(1画目)・2本の ぼう(2・3画目)・下の いた(4画目) */
function Crate({ t }: SceneProps) {
  const { lift, wobble } = carryAt(t)
  const pop = span(t, 0.1, 0.55, backOut)
  // 左はしが うく ぶん だけ、右はしを じくに かたむける
  const tilt = (-Math.atan2(wobble, 78) * 180) / Math.PI
  return (
    <Layer y={LIFT - lift} scale={pop} origin={[55, 70]}>
      <Layer rotate={tilt} origin={[93, 64]}>
        <rect x="20" y="37" width="70" height="22" rx="1.6" fill={BODY} />
        <path d="M31 40 V57 M54 40 V57 M78 40 V57" stroke={SLAT} strokeWidth="1" strokeLinecap="round" />
        <Bone char={CHAR} n={1} color={BOARD} width={5.4} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.4} />
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.4} />
        <circle cx="39.4" cy="17.6" r="2.3" fill={PALETTE.bark} />
        <circle cx="66.8" cy="12" r="2.3" fill={PALETTE.bark} />
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={5} />
      </Layer>
    </Layer>
  )
}

/** ふたりの うで・体。手は にもつの はしへ { to }(うで の 長さ は かえない) */
function girlAt(t: number): PersonProps {
  const walking = walk(t, { from: -26, to: GIRL_X, start: GIRL_IN, end: GIRL_AT, build: 'child', height: CHILD_HEIGHT })
  const hold = span(t, GIRL_AT, GIRL_AT + 0.4, easeInOut)
  const { left } = grips(t)
  const hang: Limb = { swing: 3, bend: 8 }
  const lifted = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const dip = Math.sin(span(t, READY - 0.1, READY + 0.3) * Math.PI) * 7
  const bend = 16 * hold * (1 - lifted) + dip - 4 * lifted
  const strain = t >= TRY_FROM && t < TRY_TO
  const face = t >= LIFT_TO ? 'joy' : t >= LIFT_FROM ? 'strain' : t >= BOY_AT ? 'smile' : t >= TRY_TO ? 'sad' : strain ? 'strain' : 'normal'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0),
    pose: t < GIRL_AT ? walking.pose : { leftArm: mixLimb(hang, { to: left }, hold), rightArm: mixLimb(hang, { to: [left[0] + 1.5, left[1] - 0.6] }, hold), torso: bend, head: 5 * hold },
  }
}

function boyAt(t: number): PersonProps {
  const walking = walk(t, { from: BOY_X + 40, to: BOY_X, start: BOY_IN, end: BOY_AT, build: 'child', height: CHILD_HEIGHT })
  const hold = span(t, BOY_AT, BOY_AT + 0.4, easeInOut)
  const { right } = grips(t)
  const hang: Limb = { swing: 3, bend: 8 }
  const lifted = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const dip = Math.sin(span(t, READY - 0.1, READY + 0.3) * Math.PI) * 7
  const bend = 16 * hold * (1 - lifted) + dip - 4 * lifted
  const face = t >= LIFT_TO ? 'joy' : t >= LIFT_FROM ? 'strain' : t >= BOY_AT ? 'smile' : 'normal'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    pose: t < BOY_AT ? walking.pose : { leftArm: mixLimb(hang, { to: right }, hold), rightArm: mixLimb(hang, { to: [right[0] - 1.5, right[1] - 0.6] }, hold), torso: bend, head: 5 * hold },
  }
}

/** 空を とおる 小鳥 */
function Songbird({ t }: SceneProps) {
  const p = span(t, 0.6, 3.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={116 - p * 130} y={7 + Math.sin(p * 6) * 2.4} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const girl = girlAt(t)
  const boy = boyAt(t)
  const girlHead = personRig(girl).world.head
  const boyHead = personRig(boy).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Songbird t={t} />
        <Stand t={t} />
        <Crate t={t} />
        <Layer opacity={span(t, GIRL_IN - 0.05, GIRL_IN + 0.1)}>
          <Person {...girl} />
        </Layer>
        <Layer opacity={span(t, BOY_IN - 0.05, BOY_IN + 0.1)}>
          <Person {...boy} />
        </Layer>
        <Sweat t={t} x={girlHead[0] - 7} y={girlHead[1] - 6} show={during(t, TRY_FROM + 0.1, TRY_TO, 0.2)} />
        <Sigh x={girlHead[0] - 5} y={girlHead[1] + 4} p={span(t, TRY_TO, TRY_TO + 0.5, easeOut)} show={during(t, TRY_TO, TRY_TO + 0.6, 0.2)} />
        <Sweat t={t} x={boyHead[0] + 7} y={boyHead[1] - 6} dir={1} show={during(t, LIFT_FROM + 0.1, LIFT_TO, 0.15)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '台の 上に 大きな にもつ', sound: 'pop' },
    { at: GIRL_IN, label: '女の子が あるいてくる' },
    { at: TRY_FROM, label: 'ひとりで もちあげようと する。でも びくとも しない', sound: 'pop' },
    { at: BOY_IN, label: '男の子が かけつける' },
    { at: READY, label: 'せーの!', sound: 'pop' },
    { at: LIFT_FROM, label: 'ふたりで いっしょに もちあげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '共 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
