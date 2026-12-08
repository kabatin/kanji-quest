/*
 * 菜(さい): はたけで、おなかを すかせた 子どもが、やわらかい 葉っぱを 手で つみとる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(艹) … 草の てっぺんに 出た、やわらかい わかば 3まい
 *   4・5・6・7画目(爪) … 葉を つまむ 手(うで と ゆび)。子どもの 手が 草へ のびる
 *   8画目(一)        … 草の 下の ほうで よこに ひらいた 葉
 *   9画目(丨)        … 草の くき
 *   10・11画目       … くきの 左右に おおきく ひろがった 葉
 *   (子どもは 左がわに 立つので、手の 線は だいたい 同じ むき、で そろえる)
 *
 * ながれ
 *   はたけに 草が そだち、てっぺんに やわらかい 葉が ひらく
 *   → おなかを すかせた 子どもが かごを もって あるいてくる
 *   → 葉に 気づいて「はっ」。手を のばして、そっと つみとる
 *   → 葉を かごに 入れて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「菜」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Butterfly, Field, holdPose, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '菜'

/** くぎり の時間(秒) */
const WALK = 1.3
const ARRIVE = 3.0
const NOTICE = 3.1
const REACH = 3.5
const PLUCK = 4.3
const CARRY = 4.9
const DROP = 5.6
const INK = 6.3
const DONE = 9.0
const DURATION = 9.9

const GROUND = 97
/** 子どもの こし の x(立つ 場所) */
const STAND_X = 33
const HEIGHT = 44

/** つみとる 葉の 場所(くき の とちゅう に ついた わかば) */
const LEAF_AT: readonly [number, number] = [47.5, 49]
/** 手を ひいて 葉を ちぎる ところ */
const LEAF_PULLED: readonly [number, number] = [43, 52]

const LEAF = PALETTE.leaf
const LEAF_DARK = PALETTE.leafDark
const LEAF_SOFT = PALETTE.leafLight
const STEM = '#6fb85f'

/** 葉っぱ 1まい(つけね が 0,0。のびる むき が rot 度、0 = 右) */
function LeafBlade({ x, y, rot, size, color = LEAF_SOFT }: { readonly x: number; readonly y: number; readonly rot: number; readonly size: number; readonly color?: string }) {
  return (
    <Layer x={x} y={y} rotate={rot} scale={size}>
      <path d="M0 0 Q4 -4.2 10 0 Q4 4.2 0 0 Z" fill={color} />
      <path d="M0.8 0 H8" stroke={LEAF_DARK} strokeWidth="0.45" strokeLinecap="round" fill="none" opacity="0.6" />
    </Layer>
  )
}

/** 草 ぜんたい。くき が のび、大きな 葉 が ひらき、てっぺんに わかば が 出る */
function Plant({ t, picked }: { readonly t: number; readonly picked: boolean }) {
  const stem = span(t, 0, 0.7, backOut)
  const wide = span(t, 0.35, 1.0, backOut)
  const buds = span(t, 0.9, 1.5, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <>
      <ellipse cx="54.5" cy="99.6" rx={14 * stem} ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.7 + 0.3 * stem} scaleY={stem} origin={[54.5, 100]}>
        <Bone char={CHAR} n={9} color={STEM} width={4.4} />
        {/* くき の つづき: てっぺん の わかば まで */}
        <path d="M54.2 56 Q53 42 56.2 30" fill="none" stroke={STEM} strokeWidth="2.6" strokeLinecap="round" />
      </Layer>
      <Layer scale={wide} origin={[54.5, 66]}>
        {[8, 10, 11].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={LEAF} width={n === 8 ? 5 : 6.2} />
        ))}
        {[10, 11].map((n) => (
          <Bone key={`v${n}`} char={CHAR} n={n} color={LEAF_SOFT} width={1.6} />
        ))}
      </Layer>
      <Layer scale={buds} origin={[56, 30]} rotate={sway}>
        {[1, 2, 3].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={LEAF_SOFT} width={4.2} />
        ))}
      </Layer>
      {/* つみとる 葉: 細い 小えだ の 先 に ついている */}
      {!picked && stem >= 1 && (
        <>
          <path d="M54 54 Q51 52 48.5 49.6" fill="none" stroke={STEM} strokeWidth="1.6" strokeLinecap="round" />
          <LeafBlade x={LEAF_AT[0] + 0.8} y={LEAF_AT[1] + 0.6} rot={200 + wave(t, 2.4) * 3} size={0.95} />
        </>
      )}
    </>
  )
}

/** 子どもの 場所と かっこう。かごは 遠い がわ(右)の うで で 下げる */
function kidAt(t: number) {
  const walking = walk(t, { from: STAND_X - 52, to: STAND_X, start: WALK, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 14 })
  const place: Placement = { ...walking, y: GROUND }
  const hold = holdPose(place, 'waist', 10)
  const reach = span(t, REACH, PLUCK - 0.3, easeInOut)
  const pull = span(t, PLUCK - 0.3, PLUCK + 0.15, easeOut)
  const carry = span(t, CARRY - 0.3, DROP, easeInOut)
  const rest = { swing: 4, bend: 10 }
  // 手の 道すじ: たらす → 葉に のばす → ひいて ちぎる → かごの 上 へ
  const toLeaf = mixLimb(rest, { to: LEAF_AT }, reach)
  const toPull = pull > 0 && carry <= 0 ? mixLimb({ to: LEAF_AT }, { to: LEAF_PULLED }, pull) : toLeaf
  const toBasket = carry > 0 ? mixLimb({ to: LEAF_PULLED }, { to: [hold.at[0] + 1, hold.at[1] - 3] }, carry) : toPull
  const done = span(t, DROP + 0.2, DROP + 0.8, easeOut)
  const hand = done > 0 ? mixLimb({ to: [hold.at[0] + 1, hold.at[1] - 3] }, rest, done) : toBasket
  const arrived = t >= ARRIVE
  const pose: PersonPose = arrived
    ? { ...walking.pose, leftArm: hand, rightArm: hold.pose.rightArm, torso: 2 + reach * 3, head: t < NOTICE + 0.2 ? 0 : -6 * (1 - carry) }
    : { ...walking.pose, rightArm: hold.pose.rightArm, torso: 4, head: 6 }
  const face = t < NOTICE ? 'sad' : t < CARRY ? 'surprised' : t < DROP ? 'normal' : 'joy'
  return { place: { ...place, pose }, hold, face: face === 'surprised' && t > REACH ? 'smile' : face } as const
}

/** かご の 中の 葉(入れた あと) */
function BasketLeaf({ show }: { readonly show: number }) {
  if (show <= 0) return null
  return <LeafBlade x={-3} y={0.4} rot={-25} size={0.7} color={LEAF_SOFT} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig({ ...kid.place, build: 'child', height: HEIGHT })
  const handEnd = rig.world.arms.left.end
  const head = rig.world.head
  const picked = t >= PLUCK
  const inBasket = t >= DROP
  // 葉: つまんだ あと は 手に ついて ついていく
  const leafBlend = span(t, PLUCK - 0.3, PLUCK)
  const tumble = Math.sin(span(t, PLUCK, PLUCK + 0.4) * Math.PI) * 8
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const bf = span(t, 1.5, 9)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Field x={2} y={92} width={105} depth={15} grow={span(t, 0, 0.8)} />
        <Plant t={t} picked={picked} />
        <Layer opacity={span(t, WALK - 0.15, WALK + 0.1)}>
          <Person
            {...kid.place}
            build="child"
            height={HEIGHT}
            look={LOOKS.girl}
            face={kid.face}
            held={
              <>
                <Basket x={kid.hold.at[0]} y={kid.hold.at[1]} width={10} />
                <Layer x={kid.hold.at[0]} y={kid.hold.at[1] - 1}>
                  <BasketLeaf show={inBasket ? 1 : 0} />
                </Layer>
              </>
            }
          />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, WALK + 0.2, ARRIVE, 0.2) * 0.8} />
          <Notice x={head[0] + 1} y={head[1] - 8} r={4} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
        </Layer>
        {picked && !inBasket && leafBlend >= 1 && <LeafBlade x={handEnd[0]} y={handEnd[1]} rot={190 + tumble + carryRot(t)} size={0.95} />}
        <Butterfly x={20 + bf * 80 + Math.sin(t * 2) * 4} y={34 + Math.sin(t * 1.3) * 6} t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** はこぶ とちゅう で 葉が かごの ほうへ かたむく */
function carryRot(t: number): number {
  return mix(t, CARRY - 0.3, DROP, 0, 55, easeInOut)
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'はたけに 草が そだつ', sound: 'pop' },
    { at: WALK, label: 'おなかを すかせた 子が あるいてくる' },
    { at: NOTICE, label: 'やわらかい 葉に 気づく', sound: 'pop' },
    { at: REACH, label: '手を のばして' },
    { at: PLUCK, label: 'そっと つみとる', sound: 'pop' },
    { at: DROP, label: 'かごに 入れて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '菜 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
