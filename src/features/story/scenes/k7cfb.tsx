/*
 * 系(けい): てんじょうの フックから 糸で 星を つるす。(太陽系の 「けい」)
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … 天井の ななめの はり(やねうらの はり)
 *   2・3・4画目 … 糸の たるんだ ところ(星を もって いる あいだ、糸が ゆるく まるまって ぶらさがる)
 *   5画目(丨)   … ぴんと はった 糸(フック から まっすぐ 星へ)
 *   6・7画目    … 星が ゆれて おちつく ところ(下に ひろがる はんい)
 *
 * ながれ
 *   はりに フックが ある → 女の人が 星を もって やってくる(糸の はしは 手に もったまま)
 *   → 天井が たかくて とどかない。こまった顔で 見あげる
 *   → ふみ台に のぼり、せのびして 糸の はしを フックに かける(ぐっと 力を 入れる)
 *   → 星を はなす と、ストンと おちて 糸が ぴん と はる。ゆらゆら ゆれて とまる
 *   → よろこぶ。ほね が ひかって、絵が うすくなり、字「系」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Dust, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Room, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '系'

/** くぎり の時間(秒) */
const WALK_FROM = 0.8
const WALK_TO = 2.2
/** ふみ台に のぼる */
const HOP = 2.9
/** 糸の はしを フックへ のばす・かけおわる・星を はなす・星が ぴんと はる */
const REACH = 3.5
const HOOKED = 4.5
const RELEASE = 5.0
const LAND = 5.45
const JOY = 5.9
const INK = 7.0
const DONE = 10.2
const DURATION = 11

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const r2 = (n: number): number => Math.round(n * 100) / 100

/** ゆか(人の あしもと)・ふみ台の 上の 面 */
const FLOOR_Y = 104
const STOOL_TOP = 90
const STOOL_BASE = 100
const PERSON_X = 43
const HEIGHT = 58
/** フック(はりの 下)と、糸の ながさ(フック から 星の 上の はし まで) */
const HOOK: Pt = [56, 24]
const THREAD = 62
const STAR_R = 5.5
/** 星が ぶらさがって とまる ところ(中心) */
const STAR_REST: Pt = [HOOK[0], HOOK[1] + THREAD + STAR_R]

/** はりの ななめ線(1画目 の 線を のばした もの): y = 10.4 + (71.5 - x) * 0.388 */
const beamY = (x: number): number => 10.4 + (71.5 - x) * 0.388

const HANG: Limb = { swing: 8, bend: 12 }
/** 星を てまえの 手で もつ(まえへ 少し あげて、ひじを まげる) */
const HOLD: Limb = { swing: 32, bend: 55 }

/** 天井の はり と フック。はりの 下がわ に フックが ぶらさがる */
function Ceiling({ t }: SceneProps) {
  const drop = mix(t, 0, 0.5, -16, 0, backOut)
  const hook = span(t, 0.3, 0.7, backOut)
  const x0 = -2
  const x1 = 104
  return (
    <>
      <Layer y={drop}>
        {/* やねうらの かべ(はりより 上) */}
        <path d={`M${x0} -2 H${x1} L${x0} ${r2(beamY(x0))} Z`} fill="#d9c4a3" />
        <path d={`M${x0} ${r2(beamY(x0))} L${x1} ${r2(beamY(x1))}`} stroke={PALETTE.bark} strokeWidth="5" strokeLinecap="butt" />
        <path d={`M${x0} ${r2(beamY(x0) + 2.2)} L${x1} ${r2(beamY(x1) + 2.2)}`} stroke="#6f4a2e" strokeWidth="0.8" opacity="0.7" />
      </Layer>
      <Layer scale={hook} origin={[HOOK[0], HOOK[1] - 2]}>
        <path d={`M${HOOK[0]} ${HOOK[1] - 3} V${HOOK[1] - 1}`} stroke="#8d9aa8" strokeWidth="1" strokeLinecap="round" />
        <circle cx={HOOK[0]} cy={HOOK[1]} r="1.5" fill="none" stroke="#8d9aa8" strokeWidth="1" />
      </Layer>
    </>
  )
}

/** ふみ台 */
function Stool({ t }: SceneProps) {
  const pop = span(t, 0.5, 0.9, backOut)
  return (
    <Layer scale={pop} origin={[PERSON_X, STOOL_BASE]}>
      <rect x={PERSON_X - 5.5} y={STOOL_TOP + 3} width="1.8" height={STOOL_BASE - STOOL_TOP - 3} fill="#a5764b" />
      <rect x={PERSON_X + 3.7} y={STOOL_TOP + 3} width="1.8" height={STOOL_BASE - STOOL_TOP - 3} fill="#a5764b" />
      <rect x={PERSON_X - 7} y={STOOL_TOP} width="14" height="3" rx="1" fill="#c99a68" />
      <rect x={PERSON_X - 7} y={STOOL_TOP + 2} width="14" height="1" rx="0.5" fill="#a5764b" />
    </Layer>
  )
}

/** ごこうの 星(5つの とがり)。まるい かどの ベタぬり */
function Star({ x, y, r, rotate }: { readonly x: number; readonly y: number; readonly r: number; readonly rotate: number }) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2
    const rr = i % 2 === 0 ? r : r * 0.48
    return `${r2(Math.cos(a) * rr)} ${r2(Math.sin(a) * rr)}`
  })
  const d = `M${points.join(' L')} Z`
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(rotate)})`}>
      <path d={d} fill="#f2a93b" stroke="#f2a93b" strokeWidth="1.2" strokeLinejoin="round" />
      <path d={d} fill={PALETTE.sun} transform="scale(0.82)" strokeLinejoin="round" />
      <circle cx="-1" cy="-1" r="1" fill="#fff6c4" />
      <circle cx="-1.3" cy="0.4" r="0.5" fill="#5a3b2a" />
      <circle cx="1.3" cy="0.4" r="0.5" fill="#5a3b2a" />
    </g>
  )
}

/** 星の 場所。もっている あいだは てまえの 手の 下。はなすと おちて、ぴんと はり、ゆらゆら とまる */
function starAt(t: number, hand: Pt): { readonly x: number; readonly y: number; readonly rotate: number } {
  const held: Pt = [hand[0] + 0.5, hand[1] + 4]
  if (t < RELEASE) return { x: held[0], y: held[1], rotate: 0 }
  const fall = span(t, RELEASE, LAND, easeIn)
  const tau = Math.max(0, t - LAND)
  // 糸が ぴんと はると、少し のびて はねかえり、よこに ゆれる
  const bounce = Math.exp(-tau * 3.2) * Math.abs(Math.sin(tau * 9)) * 3
  const sway = Math.exp(-tau * 1.3) * Math.sin(tau * 5) * 5
  const x = lerp(held[0], STAR_REST[0], fall) + sway
  const y = lerp(held[1], STAR_REST[1], fall) + bounce
  const rotate = fall < 1 ? fall * 10 : Math.exp(-tau * 1.3) * Math.sin(tau * 5) * 14
  return { x, y, rotate }
}

/** 糸: はしの手(か フック)から 星の 上まで。たるんでいる ぶんだけ ふくらむ */
function Thread({ top, star, hooked }: { readonly top: Pt; readonly star: Pt; readonly hooked: number }) {
  const bottom: Pt = [star[0], star[1] - STAR_R * 0.9]
  const dx = bottom[0] - top[0]
  const dy = bottom[1] - top[1]
  const d = Math.hypot(dx, dy)
  const slack = Math.sqrt(Math.max(0, THREAD * THREAD - d * d))
  const amp = Math.min(slack * 0.5, 17)
  // 手に もっている ときは した へ たれ、フックに かかると よこへ ふくらむ
  const mx = (top[0] + bottom[0]) / 2 + lerp(0, -1, hooked) * amp
  const my = Math.min((top[1] + bottom[1]) / 2 + lerp(1, 0, hooked) * amp, FLOOR_Y - 2)
  return <path d={`M${r2(top[0])} ${r2(top[1])} Q${r2(mx)} ${r2(my)} ${r2(bottom[0])} ${r2(bottom[1])}`} fill="none" stroke="#6b5a4a" strokeWidth="1" strokeLinecap="round" />
}

/** 人の 場所と かっこう */
function personAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: PERSON_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: HEIGHT, armSwing: 10 })
  const climb = span(t, HOP, HOP + 0.5, easeInOut)
  const look = span(t, WALK_TO - 0.25, WALK_TO + 0.2) * (1 - span(t, RELEASE - 0.1, RELEASE + 0.2))
  const reach = span(t, REACH, HOOKED, easeInOut)
  const lower = span(t, RELEASE + 0.5, RELEASE + 1.0, easeInOut)
  const left = mixLimb(HOLD, HANG, span(t, RELEASE, RELEASE + 0.4, easeOut))
  const right = mixLimb(mixLimb(HANG, { to: HOOK }, reach), HANG, lower)
  const strain = t >= REACH + 0.1 && t < HOOKED
  const watching = span(t, RELEASE, RELEASE + 0.25)
  const face = t >= JOY ? 'joy' : t >= LAND ? 'surprised' : t >= HOOKED ? 'smile' : strain ? 'strain' : t >= WALK_TO - 0.25 ? 'worried' : 'normal'
  return {
    ...walking,
    y: lerp(FLOOR_Y, STOOL_TOP, climb),
    lift: Math.sin(climb * Math.PI) * 5,
    look: LOOKS.woman,
    face,
    gazeY: -0.9 * look + 0.5 * watching,
    opacity: span(t, WALK_FROM - 0.1, WALK_FROM + 0.1),
    pose: { ...walking.pose, leftArm: left, rightArm: right, head: -9 * look + 4 * watching, torso: strain ? 5 : 0 },
  }
}

/** 星を もちあげて とどく わけでは ない ので、しんぱい そうな 「?」 */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const person = personAt(t)
  const rig = personRig(person)
  const star = starAt(t, rig.world.arms.left.end)
  const hooked = span(t, HOOKED - 0.25, HOOKED)
  const top: Pt = t < HOOKED ? rig.world.arms.right.end : HOOK
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const glint = during(t, LAND + 0.5, INK, 0.3) * (0.5 + 0.5 * wave(t, 0.8))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={96} window={[82, 36, 20, 22]} />
        <Ceiling t={t} />
        <Stool t={t} />
        <Layer opacity={span(t, 0.7, 1.0)}>
          <Thread top={top} star={[star.x, star.y]} hooked={hooked} />
          <Person {...person} />
          <Star x={star.x} y={star.y} r={STAR_R} rotate={star.rotate} />
        </Layer>
        <Question x={head[0] + 7} y={head[1] - 9} show={during(t, WALK_TO, HOP, 0.2)} t={t} size={7} />
        <Sweat t={t} x={head[0] - 4} y={head[1] - 3} show={during(t, REACH + 0.2, HOOKED, 0.15)} />
        <Dust x={PERSON_X} y={STOOL_BASE} p={span(t, HOP + 0.4, HOP + 0.9)} reach={9} />
        <Hearts t={t} x={head[0] - 2} y={head[1] - 8} show={during(t, JOY, INK - 0.1, 0.25)} />
        <g opacity={glint} stroke="#fff6c4" strokeWidth="0.8" strokeLinecap="round">
          <path d={`M${STAR_REST[0] + 8} ${STAR_REST[1] - 6} v4 M${STAR_REST[0] + 6} ${STAR_REST[1] - 4} h4`} />
        </g>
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
    { at: 0, label: '天井の はり に フックが ある', sound: 'pop' },
    { at: WALK_FROM, label: '星を もった 人が やってくる' },
    { at: WALK_TO, label: 'たかくて とどかない' },
    { at: HOP, label: 'ふみ台に のぼって せのびする', sound: 'pop' },
    { at: HOOKED, label: '糸の はしを フックに かける' },
    { at: RELEASE, label: '星を はなす と、糸が ぴんと はる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '系 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
