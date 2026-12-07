/*
 * 博(はく・ひろい): はくぶつかん。係の人が ぬのを ばっと とって、うでを 大きく ひろげ、たくさんの ものを 見せる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 係の人が 左右へ ひろげた りょううで(「ひろげて 見せる」しぐさ)
 *   2画目(丨)    … 係の人の どう と あし(うしろの 旗ざおも おなじ 場所)
 *   3画目(一)    … かべに かかった 赤い 大きな 旗(はくぶつかんの しるし)
 *   4画目(丨)    … ガラスケースの 左の はしら
 *   5画目(コ)    … ガラスケースの わく(うえ と みぎ)
 *   6・7画目     … ケースの 中の 2だんの たな(かせき・どうぐ)
 *   8画目(丨)    … ケースの まんなかの はしら(うえへ のびて 旗を ささえる)
 *   9画目(丶)    … 旗の はしの かざりひも
 *   10画目(一)   … ものを ならべる 長い つくえの てんばん
 *   11・12画目   … つくえの あし(きょうりゅうの ほね・どき・どうぐ は この 上に ひろがる)
 *
 * ながれ
 *   はくぶつかんの へやが できる → 男の子が おそるおそる はいってくる(ぬのを かけた つくえ が 気になる)
 *   → 係の人が ぬのを ばっと とって、りょううでを ひろげる → きょうりゅうの ほね・ずがいこつ・つぼが ならぶ
 *   → 男の子は びっくり → 目を かがやかせて ゆびさし、ぴょんぴょん とびはねて よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「博」が のこる
 *
 * 人は Person(あるきは walk)。ぬのを とる うで と ひろげる うで は { to } で 手先を 指定。
 * きょうりゅうの ほね・つぼ・ケース・旗・つくえ は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Room, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '博'

const BONE_WHITE = '#f3ead2'
const BONE_SHADE = '#ddd0ae'
const FLAG_RED = '#d9654b'
const FLAG_RED_DARK = '#b84a33'
const GOLD = '#f2b632'
const WOOD = '#a5764b'
const WOOD_LIGHT = '#c28d5c'
const CLAY = '#d98b5a'
const CLAY_DARK = '#b66a3f'
const GLASS = '#cfe9f7'
const CLOTH = '#fbf7ee'
const CLOTH_SHADE = '#e6dfcf'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const ARRIVE_END = 2.6
const GRAB = 2.35
const PULL = 3.0
const SPREAD = 3.7
const WOW = 4.0
const JOY = 4.9
const CHEER = 6.0
const INK = 7.3
const DONE = 10.4
const DURATION = 11.3

const FLOOR = 96
const TABLE_TOP = 69
const SHELF_UP = 45.5
const SHELF_LOW = 57.5

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const pop = (t: number, at: number): number => Math.max(0, span(t, at, at + 0.35, backOut))

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── 係の人 ───── */

const CURATOR_X = 26
const CURATOR_HEIGHT = 58
const REST: Limb = { swing: 4, bend: 8 }
/** ぬのの すみ を つかむ ところ(つくえの 左はし) */
const GRAB_AT: Pt = [38, 66]
/** 1画目の はし(右が わ の 手先 と 左が わ の 手先) */
const SPREAD_RIGHT: Limb = { swing: 98, bend: 6 }
const SPREAD_LEFT: Limb = { swing: 98, bend: 6 }

function curatorAt(t: number): PersonProps {
  // 画面の 右 は 人の 左手(正面)。左手で ぬのを つかんで ひく
  const leftArm = keyed<Limb>(t, [[GRAB - 0.5, REST], [GRAB + 0.2, { to: GRAB_AT }], [PULL, { to: GRAB_AT }], [SPREAD, SPREAD_RIGHT]], mixLimb)
  const rightArm = keyed<Limb>(t, [[PULL + 0.1, REST], [SPREAD + 0.15, SPREAD_LEFT]], mixLimb)
  const open = span(t, PULL, SPREAD)
  return {
    x: CURATOR_X,
    y: FLOOR,
    build: 'adult',
    height: CURATOR_HEIGHT,
    facing: 'front',
    look: { ...LOOKS.woman, glasses: true },
    face: t >= SPREAD ? 'joy' : 'smile',
    gaze: mix(t, ARRIVE, ARRIVE + 0.5, 0, 0.7) * (1 - open),
    opacity: span(t, 0.4, 0.6),
    pose: { leftArm, rightArm, torso: 0, head: -4 * open },
  }
}

/* ───── 男の子 ───── */

const KID_X = 101
const KID_HEIGHT = 44
const KID_REST: Limb = { swing: 3, bend: 8 }
const POINT: Limb = { to: [82, 63] }
const CHEER_ARM: Limb = { swing: 150, bend: 12 }

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 28, to: KID_X, start: ARRIVE, end: ARRIVE_END, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  // ぬのが とれる と びっくり → ゆびさし → ばんざい で ぴょんぴょん
  const nearArm = keyed<Limb>(t, [[JOY - 0.3, KID_REST], [JOY + 0.1, POINT], [CHEER - 0.1, POINT], [CHEER + 0.25, CHEER_ARM]], mixLimb)
  const farArm = keyed<Limb>(t, [[CHEER - 0.1, KID_REST], [CHEER + 0.25, CHEER_ARM]], mixLimb)
  // つくえの ほうへ のりだす
  const lean = mix(t, WOW, WOW + 0.5, 0, 9, easeOut) * (1 - span(t, CHEER - 0.1, CHEER + 0.15))
  const jump = Math.max(0, Math.sin(((t - CHEER - 0.25) / 0.42) * Math.PI)) * (t > CHEER + 0.25 && t < CHEER + 1.5 ? 3.2 : 0)
  return {
    ...walking,
    // はしゃぐ ときは 正面を むく(よこむき だと ばんざい の うで が 顔に かさなる)
    ...(t < CHEER - 0.35 ? {} : turnAround(t, CHEER - 0.35, 'left', 'front')),
    y: FLOOR,
    look: LOOKS.boy,
    lift: jump,
    face: t >= JOY ? 'joy' : t >= WOW ? 'surprised' : 'normal',
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.12),
    pose: t < ARRIVE_END ? walking.pose : { ...walking.pose, rightArm: nearArm, leftArm: farArm, torso: lean },
  }
}

/* ───── へや・かざり ───── */

/** 旗ざお と 旗(2画目の うしろ)。旗は かぜに ゆれる */
function Flag({ t }: SceneProps) {
  const rise = span(t, 0, 0.5, easeOut)
  const flap = wave(t, 1.1) * 1.4
  return (
    <>
      <Layer scaleY={rise} origin={[26, 96]}>
        <Bone char={CHAR} n={2} color="#b8b2a6" width={1.5} />
      </Layer>
      <Layer scale={span(t, 0.4, 0.8, backOut)} origin={[26.5, 18]}>
        <path d={`M26.8 18.2 Q${32 + flap} ${17.4 + flap * 0.4} ${38.5 + flap} ${19.6} Q${33 + flap} ${23.4} ${38.5 + flap} ${25.6} Q${32 - flap * 0.3} ${25.6 + flap * 0.4} 26.8 27.4 Z`} fill={FLAG_RED} />
        <circle cx={31.6 + flap * 0.4} cy="22.6" r="2.2" fill={GOLD} />
      </Layer>
    </>
  )
}

/** かべの 赤い 大きな 旗(3画目)と、まんなかの はしら(8画目)・かざりひも(9画目) */
function Banner({ t }: SceneProps) {
  const grow = span(t, 0.45, 0.95, backOut)
  const sway = wave(t, 2.6) * 0.8
  return (
    <Layer scaleX={grow} scaleY={span(t, 0.45, 0.8)} origin={[64.5, 24]}>
      <rect x="42.5" y="21.2" width="44" height="5.6" rx="1.4" fill={FLAG_RED} />
      <rect x="42.5" y="25" width="44" height="1.8" rx="0.9" fill={FLAG_RED_DARK} />
      {[48, 56, 73, 81].map((x) => <circle key={x} cx={x} cy="23.8" r="1.1" fill={GOLD} />)}
      <Bone char={CHAR} n={9} color={GOLD} width={1.6} />
      <circle cx={94.7 + sway * 0.3} cy="23.4" r="1.9" fill={GOLD} />
    </Layer>
  )
}

/** ガラスケース(4・5・6・7・8画目)。中に かせき と どうぐ が ならぶ */
function Case({ t }: SceneProps) {
  const frame = span(t, 0.25, 0.8, backOut)
  const things = pop(t, 0.95)
  return (
    <>
      <Layer scaleY={frame} origin={[65, 59]}>
        <rect x="47" y="35" width="37.5" height="24" rx="1.2" fill={GLASS} opacity="0.5" />
        <rect x="48" y={SHELF_UP} width="35.5" height="2" rx="0.8" fill={WOOD} />
        <rect x="48" y={SHELF_LOW} width="35.5" height="2" rx="0.8" fill={WOOD} />
        <rect x="47" y="35" width="37.5" height="24" rx="1.2" fill="none" stroke={WOOD} strokeWidth="2" />
        <Bone char={CHAR} n={4} color={WOOD} width={2.6} to={0.88} />
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={2.8} />
        <circle cx="65.3" cy="11.6" r="2.1" fill={GOLD} />
      </Layer>
      <Layer scale={things} origin={[65, SHELF_LOW]}>
        {/* 上の たな: アンモナイト と やじり */}
        <circle cx="55.5" cy={SHELF_UP - 4.2} r="4.2" fill="#e2c79a" />
        <path d={`M55.5 ${SHELF_UP - 4.2} m0 0 q2 -1 2 -2.4 q0 -2.2 -2.6 -2.2 q-3 0 -3 3.2 q0 3.4 3.6 3.4`} fill="none" stroke="#b99a67" strokeWidth="0.8" strokeLinecap="round" />
        <path d={`M74 ${SHELF_UP} L71.6 ${SHELF_UP - 3} L74 ${SHELF_UP - 8} L76.4 ${SHELF_UP - 3} Z`} fill="#9aa0a6" />
        {/* 下の たな: きょうりゅうの たまご と はの かせき */}
        <ellipse cx="55" cy={SHELF_LOW - 4.2} rx="3.3" ry="4.2" fill="#efe7d4" />
        <circle cx="54" cy={SHELF_LOW - 5.4} r="0.6" fill="#cdbf9e" />
        <circle cx="56.2" cy={SHELF_LOW - 3.2} r="0.7" fill="#cdbf9e" />
        <path d={`M72.6 ${SHELF_LOW} Q73 ${SHELF_LOW - 5} 75.2 ${SHELF_LOW - 7} Q77.4 ${SHELF_LOW - 5} 77.8 ${SHELF_LOW} Z`} fill={BONE_WHITE} />
      </Layer>
    </>
  )
}

/** ながい つくえ(10画目 が てんばん、11・12画目 が あし) */
function Table({ t }: SceneProps) {
  const rise = span(t, 0.35, 0.9, backOut)
  return (
    <Layer scaleY={rise} origin={[67, 92]}>
      <path d="M49 72 L52.1 79.4 L58 89.6" fill="none" stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <Bone char={CHAR} n={12} color={PALETTE.bark} width={2.4} />
      <Bone char={CHAR} n={11} color={PALETTE.bark} width={2.8} from={0.27} />
      <rect x="36" y={TABLE_TOP} width="62" height="3.8" rx="1.3" fill={WOOD} />
      <rect x="36" y={TABLE_TOP} width="62" height="1.3" rx="0.6" fill={WOOD_LIGHT} />
    </Layer>
  )
}

/** きらっ(ものが あらわれた しゅんかん の ひかり) */
function Glint({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  const s = 1.6 + show * 1.8
  return <path d={`M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z`} fill="#fff6c4" opacity={show} />
}

/** つくえの 上の もの: きょうりゅうの ほね・ずがいこつ・つぼ。ぬのが とれると、ひとつずつ ぽん と ならぶ */
function Exhibits({ t }: SceneProps) {
  const at = [PULL + 0.35, PULL + 0.6, PULL + 0.85]
  return (
    <>
      <Layer scale={pop(t, at[0])} origin={[47, TABLE_TOP]}>
        {/* ほね: ぼうの りょうはしに こぶ */}
        <g transform="rotate(-6 47 67.4)">
          <line x1="40" y1="66.6" x2="54" y2="66.6" stroke={BONE_WHITE} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="39.4" cy="65.3" r="1.7" fill={BONE_WHITE} />
          <circle cx="39.4" cy="67.9" r="1.7" fill={BONE_WHITE} />
          <circle cx="54.6" cy="65.3" r="1.7" fill={BONE_WHITE} />
          <circle cx="54.6" cy="67.9" r="1.7" fill={BONE_WHITE} />
          <line x1="40.5" y1="67.4" x2="53.5" y2="67.4" stroke={BONE_SHADE} strokeWidth="0.9" strokeLinecap="round" />
        </g>
      </Layer>
      <Layer scale={pop(t, at[1])} origin={[67, TABLE_TOP]}>
        {/* ずがいこつ(よこむき。右へ むけて とがった あご) */}
        <path d={`M59 ${TABLE_TOP} Q57 64 60 61 Q63 58.4 68 58.8 Q74 59 77 62 L77.6 64.6 L75 65.2 L75 67.2 L69 67.6 L68.2 ${TABLE_TOP} Z`} fill={BONE_WHITE} />
        <path d={`M59 ${TABLE_TOP} Q58 66 59 64.6 L68.2 ${TABLE_TOP} Z`} fill={BONE_SHADE} />
        <ellipse cx="65.4" cy="62.2" rx="1.7" ry="1.9" fill="#4a3a2a" />
        {[70.6, 72.4, 74.2].map((x) => <path key={x} d={`M${x - 0.7} 65.3 L${x} 67.2 L${x + 0.7} 65.3 Z`} fill="#ffffff" />)}
      </Layer>
      <Layer scale={pop(t, at[2])} origin={[88, TABLE_TOP]}>
        {/* つぼ(むかしの どうぐ) */}
        <path d={`M83.6 ${TABLE_TOP} Q81.6 63.6 84.6 61.2 L85.2 59 H89.8 L90.4 61.2 Q93.6 63.6 91.6 ${TABLE_TOP} Z`} fill={CLAY} />
        <path d="M83 65.2 Q87.6 66.6 92.2 65.2 L92.4 66.8 Q87.6 68.2 82.8 66.8 Z" fill={CLAY_DARK} />
        <rect x="84.6" y="58.2" width="5.8" height="1.4" rx="0.7" fill={CLAY_DARK} />
      </Layer>
      <Glint x={42} y={63.5} show={during(t, at[0] + 0.15, at[0] + 0.7, 0.2)} />
      <Glint x={75} y={58} show={during(t, at[1] + 0.15, at[1] + 0.7, 0.2)} />
      <Glint x={91} y={59} show={during(t, at[2] + 0.15, at[2] + 0.7, 0.2)} />
    </>
  )
}

/** つくえに かけた 白い ぬの。係の人が すみを つかんで ばっと ひきあげる */
function Cloth({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  const gone = span(t, PULL + 0.3, PULL + 0.7)
  if (gone >= 1) return null
  const grabbed = span(t, GRAB, GRAB + 0.45)
  const corner = lerpPt([37.5, TABLE_TOP - 1], hand, grabbed)
  const pull = span(t, PULL, PULL + 0.4, easeIn)
  const endX = lerp(97, corner[0] + 2, pull)
  const endTop = lerp(TABLE_TOP - 1.5, corner[1] + 1, pull)
  const endBottom = lerp(TABLE_TOP + 5.2, corner[1] + 3, pull)
  const mid = [(corner[0] + endX) / 2, Math.min(corner[1], endTop) - 3.4 - pull * 3]
  return (
    <g opacity={1 - gone}>
      <path d={`M${corner[0]} ${corner[1]} Q${mid[0]} ${mid[1]} ${endX} ${endTop} L${endX} ${endBottom} Q${(corner[0] + endX) / 2} ${endBottom + 2} ${corner[0] + 1.5} ${Math.max(corner[1] + 1, endBottom - 0.5)} Z`} fill={CLOTH} />
      <path d={`M${corner[0] + 3} ${corner[1] + 2.4} Q${mid[0]} ${mid[1] + 3} ${endX - 2} ${endTop + 2}`} fill="none" stroke={CLOTH_SHADE} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/** ひかり の なかで ふわふわ ういている ほこり(ぬのを とった ときの ほこり も) */
function Motes({ t }: SceneProps) {
  const show = during(t, PULL + 0.2, INK - 0.2, 0.4)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.7} fill="#ffffff">
      {[0, 1, 2, 3, 4].map((i) => {
        const p = (((t * 0.22 + i * 0.2) % 1) + 1) % 1
        return <circle key={i} cx={38 + i * 12 + Math.sin(p * 9 + i) * 3} cy={64 - p * 22} r={0.5 + (i % 2) * 0.3} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const curator = curatorAt(t)
  const kid = kidAt(t)
  const curatorHand = personRig(curator).world.arms.left.end
  const kidRig = personRig(kid)
  const kidHead = kidRig.world.head
  const kidR = kidRig.body.headR * kidRig.scale
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={84} window={null} />
        <Flag t={t} />
        <Banner t={t} />
        <Case t={t} />
        <Table t={t} />
        <Exhibits t={t} />
        <Cloth t={t} hand={curatorHand} />
        <Person {...curator} />
        <Person {...kid} />
        <Notice x={kidHead[0]} y={kidHead[1]} r={kidR} show={during(t, WOW, JOY, 0.15)} dir={1} />
        <Hearts t={t} x={kidHead[0] + 3} y={kidHead[1] - kidR - 2} show={during(t, JOY + 0.3, INK - 0.1, 0.3)} />
        <Motes t={t} />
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
    { at: 0, label: 'はくぶつかんの へやが できる', sound: 'pop' },
    { at: ARRIVE, label: '男の子が はいってくる' },
    { at: PULL, label: '係の人が ぬのを とって、うでを ひろげる', sound: 'pop' },
    { at: WOW, label: 'ほね や どうぐ が ならぶ。びっくり!' },
    { at: CHEER, label: 'よろこんで ぴょんぴょん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '博 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
