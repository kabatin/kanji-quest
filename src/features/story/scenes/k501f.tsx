/*
 * 借(かりる): としょかんで、子どもが むかしばなしの ほんを えらんで かりる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)    … おくに のばした うで(さいごに カードを 高く かかげた うで の むき)
 *   2画目(丨)    … 子どもの どう と あし
 *   3画目(一)    … ほんだな の 上のほうの たな
 *   4・5画目(丨) … 上の たなを しきる 2本の しきり
 *   6画目(一)    … ほんだな の まんなかの、いちばん ひろい たな
 *   7画目(丨)    … 下の ほんだな の 左の しきり
 *   8画目(┐)    … 下の ほんだな の ふた と 右の しきり
 *   9・10画目(一) … 下の ほんだな の 2だんの たな(ほん が ならぶ)
 *
 * ながれ
 *   としょかん の ほんだな が できる → 子どもが あるいてくる
 *   → ほんだな を 見上げて さがす(「?」)→ 「あった!」 むかしばなしの ほんを 見つける
 *   → 手を のばして ぬきとり、むねに だく → カードを 高く かかげると、ぽん と しるし が つく(かりられた!)
 *   → ほね が ひかって、絵が うすくなり、字「借」が のこる
 *
 * 人は Person。あるきは walk、ほんを だく うでは holdPose。ほんだな・ほん・カード は ここで 描く。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, holdPose, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Question, Room, walk, type Limb, type PersonProps, type Placement } from '../sceneFigures'

const CHAR = '借'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.5
const SEARCH = 2.6
const FOUND = 3.5
const REACH = 3.7
const GRAB = 4.3
const HUG = 5.1
const CARD = 5.8
const STAMP = 6.5
const INK = 7.3
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const KID_X = 27
const KID_HEIGHT = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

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

/* ───── ほんだな ───── */
const CASE_FRAME = PALETTE.furnitureDark
const CASE_BACK = '#c99a66'
const BOARD = PALETTE.furniture
const BOOK_COLORS = ['#e8776b', '#5f9fd8', '#f2b632', '#7cc88a', '#b78ad8', '#4fb3b0', '#f29a5c', '#8fa0e0'] as const

/** ほんだな の たな の 高さ(字の 3・6・9・10画目 の y) */
const SHELF_UPPER = 32
const SHELF_MIDDLE = 50
const SHELF_LOW1 = 75
const SHELF_LOW2 = 91

/** むかしばなし の ほん(ほんだな の 左はし。せなか を こちらへ むけて たっている) */
const TALE_X = 40.5
const TALE_W = 10
const TALE_H = 14
const TALE_CY = SHELF_LOW1 - TALE_H / 2
const TALE_COLOR = '#f08fa5'

/** たな の 上に ほん を ならべる(はば・高さ・いろ は 番号から きめる。乱数は つかわない) */
function Books({ x0, x1, base, tall }: { readonly x0: number; readonly x1: number; readonly base: number; readonly tall: number }) {
  const items: { readonly x: number; readonly w: number; readonly h: number; readonly color: string }[] = []
  let x = x0
  for (let i = 0; x < x1 - 2; i += 1) {
    const w = 2.6 + ((i * 7) % 3) * 0.7
    if (x + w > x1) break
    items.push({ x, w, h: tall - ((i * 5) % 4) * 1.6, color: BOOK_COLORS[(i * 3 + Math.round(base)) % BOOK_COLORS.length] })
    x += w + 0.25
  }
  return (
    <>
      {items.map((b) => (
        <g key={b.x}>
          <rect x={b.x} y={base - b.h} width={b.w} height={b.h} rx="0.6" fill={b.color} />
          <rect x={b.x} y={base - b.h + 2} width={b.w} height="0.9" fill="#ffffff" opacity="0.55" />
        </g>
      ))}
    </>
  )
}

function Bookcase({ t, taken }: { readonly t: number; readonly taken: boolean }) {
  // 下から たちあがり、ほんが ぽん ぽん と ならぶ
  const grow = span(t, 0.05, 0.6, backOut)
  const books = span(t, 0.45, 0.95, backOut)
  return (
    <Layer scaleY={grow} origin={[66, GROUND]}>
      {/* 上の ほんだな(字の 3・4・5画目) */}
      <rect x="45" y="17" width="44" height="34" fill={CASE_BACK} />
      <rect x="44" y="15.4" width="46" height="2.6" rx="1" fill={CASE_FRAME} />
      <rect x="45" y="17" width="1.6" height="34" fill={CASE_FRAME} />
      <rect x="87.4" y="17" width="1.6" height="34" fill={CASE_FRAME} />
      <rect x="54.3" y="20" width="1.5" height="30.5" rx="0.6" fill={BOARD} />
      <rect x="76.3" y="14.5" width="1.5" height="35" rx="0.6" fill="none" />
      <rect x="76.3" y="20" width="1.5" height="30.5" rx="0.6" fill={BOARD} />
      {/* 下の ほんだな(字の 日) */}
      <rect x="37" y="51" width="59" height="45" fill={CASE_BACK} />
      <rect x="37" y="51" width="1.8" height="45" fill={CASE_FRAME} />
      <rect x="94.2" y="51" width="1.8" height="45" fill={CASE_FRAME} />
      <rect x="51.6" y="52" width="1.5" height="43" rx="0.6" fill={BOARD} />
      <rect x="80.6" y="52" width="1.5" height="43" rx="0.6" fill={BOARD} />
      <rect x="37" y="93" width="59" height="3.4" fill={CASE_FRAME} />
      <Layer opacity={books} scale={0.6 + 0.4 * books} origin={[66, 70]}>
        <Books x0={46.2} x1={54} base={SHELF_UPPER} tall={13} />
        <Books x0={56.2} x1={76} base={SHELF_UPPER} tall={13} />
        <Books x0={78.2} x1={87} base={SHELF_UPPER} tall={12} />
        <Books x0={46.2} x1={54} base={SHELF_MIDDLE} tall={16} />
        <Books x0={56.2} x1={76} base={SHELF_MIDDLE} tall={16} />
        <Books x0={78.2} x1={87} base={SHELF_MIDDLE} tall={15} />
        <Books x0={TALE_X + TALE_W / 4 + 1.2} x1={51.2} base={SHELF_LOW1} tall={17} />
        <Books x0={53.6} x1={80.2} base={SHELF_LOW1} tall={17} />
        <Books x0={82.6} x1={93.6} base={SHELF_LOW1} tall={17} />
        <Books x0={39.6} x1={51.2} base={SHELF_LOW2} tall={12} />
        <Books x0={53.6} x1={80.2} base={SHELF_LOW2} tall={12} />
        <Books x0={82.6} x1={93.6} base={SHELF_LOW2} tall={12} />
        {!taken && <TaleBook cx={TALE_X} cy={TALE_CY} face={0} />}
      </Layer>
      {/* たな の 板(ほん の まえ に すこし 出る) */}
      <rect x="45.4" y={SHELF_UPPER} width="43.2" height="1.8" rx="0.5" fill={BOARD} />
      <rect x="37" y={SHELF_MIDDLE} width="59" height="1.8" rx="0.5" fill={BOARD} />
      <rect x="38" y={SHELF_LOW1} width="57" height="1.8" rx="0.5" fill={BOARD} />
      <rect x="38" y={SHELF_LOW2} width="57" height="1.8" rx="0.5" fill={BOARD} />
    </Layer>
  )
}

/** むかしばなし の ほん。face 0 = せなか(ほそい) → 1 = おもて(ももたろう の もも が 見える) */
function TaleBook({ cx, cy, face }: { readonly cx: number; readonly cy: number; readonly face: number }) {
  return (
    <Layer scaleX={0.5 + 0.5 * face} origin={[cx, cy]}>
      <rect x={cx - TALE_W / 2} y={cy - TALE_H / 2} width={TALE_W} height={TALE_H} rx="0.9" fill={TALE_COLOR} />
      <rect x={cx + TALE_W / 2 - 1.4} y={cy - TALE_H / 2 + 0.7} width="1.1" height={TALE_H - 1.4} fill="#fff6e6" />
      <rect x={cx - TALE_W / 2} y={cy - TALE_H / 2 + 1.8} width={TALE_W} height="1.1" fill="#ffd96a" />
      <rect x={cx - TALE_W / 2} y={cy + TALE_H / 2 - 2.9} width={TALE_W} height="1.1" fill="#ffd96a" />
      <g opacity={face}>
        <circle cx={cx - 0.5} cy={cy + 0.6} r="2.6" fill="#ffb7a6" />
        <path d={`M${cx - 0.5} ${cy - 1.8} q1.8 -1.6 3.2 -0.8 q-1 1.6 -3.2 0.8 Z`} fill={PALETTE.leaf} />
      </g>
    </Layer>
  )
}

/** としょかんの カード。かりられると 赤い しるし(まる と ✓)が ぽん と つく */
function LibraryCard({ x, y, check, pop }: { readonly x: number; readonly y: number; readonly check: number; readonly pop: number }) {
  return (
    <Layer scale={pop} origin={[x, y]}>
      <rect x={x - 5.5} y={y - 3.8} width="11" height="7.6" rx="1" fill="#ffffff" />
      <rect x={x - 5.5} y={y - 3.8} width="11" height="2.2" rx="1" fill="#5f9fd8" />
      <rect x={x - 4} y={y - 0.2} width="4.2" height="0.9" rx="0.4" fill="#c9d6e6" />
      <rect x={x - 4} y={y + 1.6} width="3" height="0.9" rx="0.4" fill="#c9d6e6" />
      <g opacity={Math.min(1, check * 2)}>
        <circle cx={x + 2.6} cy={y + 1} r="2.7" fill="none" stroke="#e5463b" strokeWidth="0.8" />
        <path d={`M${x + 1.2} ${y + 1} L${x + 2.3} ${y + 2.1} L${x + 4} ${y - 0.2}`} fill="none" stroke="#e5463b" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - Math.max(0, check * 2 - 1)} />
      </g>
    </Layer>
  )
}

/* ───── 子ども ───── */

const STAND: Placement = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'right', pose: {} }
const HUG_AT = holdPose(STAND, 'chest', TALE_W)
const BOOK_SPOT: Pt = [TALE_X - TALE_W / 4, TALE_CY]
/** カードを かかげた 手の 場所(1画目の はじまりの ほうへ) */
const CARD_HAND: Pt = [37.5, 50]
const HANG: Limb = { swing: 3, bend: 8 }

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const hugLeft: Limb = HUG_AT.pose.leftArm ?? HANG
  const hugRight: Limb = HUG_AT.pose.rightArm ?? HANG
  // てまえ の うで(左)は ほん に のばして、だき、さいごに カードを かかげる
  const leftArm = keyed<Limb>(t, [[REACH, HANG], [GRAB, { to: BOOK_SPOT }], [HUG, hugLeft], [CARD, hugLeft], [CARD + 0.6, { to: CARD_HAND }]], mixLimb)
  const rightArm = keyed<Limb>(t, [[GRAB, HANG], [HUG, hugRight]], mixLimb)
  const lookUp = during(t, SEARCH, FOUND + 0.2, 0.25)
  const reachLean = during(t, REACH, HUG, 0.3)
  const hop = Math.sin(span(t, STAMP + 0.1, STAMP + 0.5) * Math.PI)
  const face = t >= STAMP ? 'joy' : t >= GRAB ? 'smile' : t >= FOUND ? 'surprised' : t >= SEARCH ? 'worried' : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: hop * 2.2,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + hop * wave(t, 0.36) * 8,
    pose: t < WALK_TO ? walking.pose : { leftArm, rightArm, torso: reachLean * 7, head: -11 * lookUp - hop * 3 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const taken = t >= GRAB
  // ぬきとった ほんは、ほんだな から むねの まえ へ、せなか から おもて へ かわりながら はこばれる
  const pull = span(t, GRAB, HUG, easeInOut)
  const bookAt: Pt = [lerp(BOOK_SPOT[0], HUG_AT.at[0], pull), lerp(BOOK_SPOT[1], HUG_AT.at[1], pull)]
  const cardPop = span(t, CARD + 0.25, CARD + 0.65, backOut)
  const cardCheck = span(t, STAMP - 0.1, STAMP + 0.4)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const held = (
    <>
      {taken && <TaleBook cx={bookAt[0]} cy={bookAt[1]} face={pull} />}
      {cardPop > 0 && <LibraryCard x={hand[0] + 1.5} y={hand[1] - 3.2} check={cardCheck} pop={Math.max(0, cardPop)} />}
    </>
  )
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={88} window={[4, 18, 17, 20]} />
        <Bookcase t={t} taken={taken} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...kid} held={held} />
        </Layer>
        <Question x={head[0] + 7} y={head[1] - 9} show={during(t, SEARCH + 0.1, FOUND, 0.2)} t={t} size={7} />
        <Notice x={head[0] + 1} y={head[1] - 2} r={7} show={during(t, FOUND, FOUND + 0.5, 0.15)} dir={1} />
        <Hearts t={t} x={head[0] - 2} y={head[1] - 8} show={during(t, STAMP + 0.1, INK + 0.3, 0.3)} />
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
    { at: 0, label: 'としょかんの ほんだな が できる', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが あるいてくる' },
    { at: SEARCH, label: 'ほんだな を 見上げて さがす' },
    { at: FOUND, label: 'あった! むかしばなしの ほん', sound: 'pop' },
    { at: GRAB, label: 'ほん を ぬきとって むねに だく' },
    { at: CARD, label: 'カードを かかげる' },
    { at: STAMP, label: 'ぽん と しるし。かりられた!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '借 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
