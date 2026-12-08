/*
 * 綿(わた): わたの みから 糸を とって、白い 布を 織る。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(糸の うえ)  … はじけた わたの ふわふわ と、そこから ひきだす 糸 の ねじれ
 *   4画目(丨)              … わたの 木の くき
 *   5・6画目               … くき から わかれた 左右の えだ(さきに わた の み)
 *   7〜11画目(白)          … 上の 白い 布(7 は 干す はり の かど、9 は 布の わく、10・11 は ひだ)
 *   12〜14画目(巾)         … 下の 白い 布 と、それを ささえる まんなかの はしら
 *
 * ながれ
 *   わたの木が そだつ → 女の子が はたけに あるいてきて、まだ かたい み を 見て こまる
 *   → み が ぱん と はじけて ふわふわの わた が 出る(びっくり)
 *   → わた から 糸を ひきだす(うれしい) → 布を 干す わく が たち、白い 布が 2まい さがる
 *   → 女の子は ふりむいて、よろこんで 手を ひろげる
 *   → ほね が ひかって、絵が うすくなり、字「綿」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。糸の はし は 手(personRig)に つなぐ。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '綿'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.8
const ARRIVE_TO = 2.2
const BURST = 2.9
const REACH = 3.4
const PULL = 3.7
const PULL_END = 4.5
/** 干す わく が たつ・布 が さがる */
const FRAME = 4.3
const CLOTH_1 = 4.8
const CLOTH_2 = 5.2
const TURN_1 = 5.0
const TURN_2 = 5.8
const CHEER = 6.1
const INK = 7.4
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const GIRL_X = 49
const GIRL_HEIGHT = 44

type Pt = readonly [number, number]

/** わたの み の いち(上の みが はじける) */
const BOLL: Pt = [31, 58]
/** はじけた わた の まんなか */
const FLUFF: Pt = [31, 49]
/** 手が わた に とどく ところ と、ひきだした ところ */
const AT_FLUFF: Pt = [38, 54]
const PULLED: Pt = [42, 72]

/** 干す わく(はしら 2本 と よこぼう 2本) */
const POST_L = 57
const POST_R = 92
const BAR_TOP = 22
const BAR_LOW = 61
const FABRIC = '#f1f5fb'
const FABRIC_SHADE = '#cdd8e8'
const COTTON = '#ffffff'
const COTTON_SHADE = '#e3eaee'
const THREAD = '#efe9d9'
const THREAD_EDGE = '#c9c1ad'

/** わたの 木。くき と えだ が のびて、先に み が つく */
function CottonPlant({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  const burst = span(t, BURST, BURST + 0.5, backOut)
  const pulled = span(t, PULL, PULL_END)
  const sway = wave(t, 3.2) * 0.8
  const open = burst > 0
  // はじける まえは みどりの み、はじけると から が 4まい に ひらく
  const puff = Math.max(0, burst) * (1 - pulled * 0.25)
  const lumps: readonly (readonly [number, number, number])[] = [
    [0, 0, 8],
    [-6, 2.5, 6],
    [6, 2.5, 6],
    [-3.5, -5.5, 6],
    [4, -5.5, 6.5],
    [0, -3, 7],
  ]
  return (
    <>
      <ellipse cx="31" cy="98" rx={13 * grow} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[31, 98]}>
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.4} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={2.4} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={2.4} />
        {/* 葉 */}
        <ellipse cx="25" cy="72" rx="4.2" ry="2.2" fill={PALETTE.leaf} transform="rotate(-30 25 72)" />
        <ellipse cx="37.5" cy="84" rx="4.2" ry="2.2" fill={PALETTE.leafDark} transform="rotate(25 37.5 84)" />
        <ellipse cx="25.5" cy="90" rx="4" ry="2" fill={PALETTE.leafDark} transform="rotate(-20 25.5 90)" />
        {/* えだ の さきの 小さな わた */}
        <circle cx="10.4" cy="90.4" r="3.4" fill={COTTON_SHADE} />
        <circle cx="10" cy="89.6" r="3" fill={COTTON} />
        <circle cx="44.4" cy="82.2" r="3.2" fill={COTTON_SHADE} />
        <circle cx="44" cy="81.4" r="2.8" fill={COTTON} />
      </Layer>
      {/* 上の み: はじける まえは かたい みどりの み */}
      <Layer scale={grow} origin={[31, 98]} rotate={sway}>
        {!open && (
          <>
            <ellipse cx={BOLL[0]} cy={BOLL[1] - 1.5} rx="3.6" ry="4.6" fill={PALETTE.leafDark} />
            <ellipse cx={BOLL[0] - 1} cy={BOLL[1] - 2.4} rx="1.4" ry="2.4" fill={PALETTE.leaf} />
          </>
        )}
        {open && (
          <>
            {/* ひらいた から */}
            <path d={`M${BOLL[0] - 5} ${BOLL[1] - 5} L${BOLL[0] - 1} ${BOLL[1] + 2} L${BOLL[0] + 1} ${BOLL[1] + 2} L${BOLL[0] + 5} ${BOLL[1] - 5} Q${BOLL[0]} ${BOLL[1] - 1} ${BOLL[0] - 5} ${BOLL[1] - 5} Z`} fill={PALETTE.leafDark} />
            <Layer scale={puff} origin={[FLUFF[0], FLUFF[1] + 8]}>
              {lumps.map(([dx, dy, r]) => (
                <circle key={`s${dx}${dy}`} cx={FLUFF[0] + dx} cy={FLUFF[1] + dy + 1.2} r={r} fill={COTTON_SHADE} />
              ))}
              {lumps.map(([dx, dy, r]) => (
                <circle key={`w${dx}${dy}`} cx={FLUFF[0] + dx} cy={FLUFF[1] + dy} r={r - 0.6} fill={COTTON} />
              ))}
            </Layer>
          </>
        )}
      </Layer>
    </>
  )
}

/** はじけた しゅんかん の ぱん と とぶ 小さな 線 */
function BurstMarks({ t }: SceneProps) {
  const p = span(t, BURST, BURST + 0.5, easeOut)
  if (p <= 0 || p >= 1) return null
  const rays = [-150, -110, -70, -30, 10]
  return (
    <g opacity={1 - p} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
      {rays.map((a) => {
        const r0 = 12 + p * 4
        const r1 = 15 + p * 7
        const c = Math.cos((a * Math.PI) / 180)
        const s = Math.sin((a * Math.PI) / 180)
        return <path key={a} d={`M${FLUFF[0] + c * r0} ${FLUFF[1] + s * r0} L${FLUFF[0] + c * r1} ${FLUFF[1] + s * r1}`} />
      })}
    </g>
  )
}

/** わた から 手へ つづく 糸 */
function Thread({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  const show = during(t, REACH + 0.2, TURN_1 - 0.1, 0.2)
  if (show <= 0) return null
  const sx = FLUFF[0] + 3
  const sy = FLUFF[1] + 5
  const cx = (sx + hand[0]) / 2 + 1.5
  const cy = (sy + hand[1]) / 2 + 9 + wave(t, 0.8) * 1.2
  const d = `M${sx} ${sy} Q${cx} ${cy} ${hand[0]} ${hand[1]}`
  return (
    <g opacity={show} fill="none" strokeLinecap="round">
      <path d={d} stroke={THREAD_EDGE} strokeWidth="0.95" />
      <path d={d} stroke={THREAD} strokeWidth="0.45" />
    </g>
  )
}

/** 布を 干す わく と、白い 布 2まい */
function Frame({ t }: SceneProps) {
  const up = span(t, FRAME, FRAME + 0.5, backOut)
  const bars = span(t, FRAME + 0.2, FRAME + 0.6, easeOut)
  if (up <= 0) return null
  const sway = wave(t, 2.2) * 0.7
  return (
    <>
      <Layer scaleY={up} origin={[POST_L, 98]}>
        <rect x={POST_L - 1.6} y={BAR_TOP - 1} width="3.2" height={98 - BAR_TOP + 1} rx="1" fill={PALETTE.bark} />
      </Layer>
      <Layer scaleY={up} origin={[POST_R, 98]}>
        <rect x={POST_R - 1.6} y={BAR_TOP - 1} width="3.2" height={98 - BAR_TOP + 1} rx="1" fill={PALETTE.bark} />
      </Layer>
      <Layer scaleX={bars} origin={[POST_L, BAR_TOP]}>
        <rect x={POST_L - 3} y={BAR_TOP - 1.5} width={POST_R - POST_L + 6} height="3" rx="1.2" fill={PALETTE.barkDark} />
      </Layer>
      <Layer scaleX={bars} origin={[POST_L, BAR_LOW]}>
        <rect x={POST_L - 3} y={BAR_LOW - 1.5} width={POST_R - POST_L + 6} height="3" rx="1.2" fill={PALETTE.barkDark} />
      </Layer>
      <Cloth t={t} top={BAR_TOP + 1.5} bottom={50} from={CLOTH_1} sway={sway} />
      <Cloth t={t} top={BAR_LOW + 1.5} bottom={86} from={CLOTH_2} sway={-sway} />
    </>
  )
}

/** 干した 布。うえ から すとん と おりて、すそ が ゆれる */
function Cloth({ t, top, bottom, from, sway }: { readonly t: number; readonly top: number; readonly bottom: number; readonly from: number; readonly sway: number }) {
  const drop = span(t, from, from + 0.55, backOut)
  if (drop <= 0) return null
  const x0 = POST_L + 2.5
  const x1 = POST_R - 2.5
  const mid = (x0 + x1) / 2
  return (
    <Layer scaleY={Math.max(0.01, drop)} origin={[mid, top]}>
      <path d={`M${x0} ${top} H${x1} V${bottom - 1} Q${mid + 8} ${bottom + 1.6 + sway} ${mid} ${bottom - 0.4} Q${mid - 8} ${bottom - 2 - sway} ${x0} ${bottom} Z`} fill={FABRIC} />
      <path d={`M${mid - 9} ${top + 2} V${bottom - 3} M${mid + 9} ${top + 2} V${bottom - 3}`} stroke={FABRIC_SHADE} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <rect x={x0} y={top} width={x1 - x0} height="1.6" fill={FABRIC_SHADE} />
    </Layer>
  )
}

/** 女の子。あるいてきて、み を 見て こまり、わた を ひきだして よろこぶ */
function girlAt(t: number): PersonProps {
  const walking = walk(t, { from: GIRL_X + 74, to: GIRL_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: GIRL_HEIGHT })
  const turn = t < TURN_2 ? turnAround(t, TURN_1, 'left', 'right') : turnAround(t, TURN_2, 'right', 'front')
  const hang: Limb = { swing: 3, bend: 8 }
  const reach: Limb = { to: AT_FLUFF }
  const pulled: Limb = { to: PULLED }
  const held: Limb = { to: [43, 66] }
  const spread: Limb = { swing: 150, bend: 10 }
  // 右手(わたを つまむ手): とどかせる → ひきだす → おろす
  let right: Limb = mixLimb(hang, reach, span(t, ARRIVE_TO + 0.6, REACH, easeInOut))
  right = mixLimb(right, pulled, span(t, PULL, PULL_END, easeInOut))
  right = mixLimb(right, hang, span(t, PULL_END + 0.1, TURN_1, easeInOut))
  right = mixLimb(right, spread, span(t, CHEER, CHEER + 0.4, easeInOut))
  // 左手 は 糸を そえる
  let left: Limb = mixLimb(hang, held, span(t, REACH, PULL, easeInOut))
  left = mixLimb(left, hang, span(t, PULL_END + 0.1, TURN_1, easeInOut))
  left = mixLimb(left, spread, span(t, CHEER, CHEER + 0.4, easeInOut))
  const jump = span(t, CHEER + 0.1, CHEER + 0.7)
  const face = t >= CHEER ? 'joy' : t >= TURN_1 ? 'smile' : t >= REACH ? 'joy' : t >= BURST ? 'surprised' : 'worried'
  const looking = t >= ARRIVE_TO && t < TURN_1
  return {
    ...walking,
    ...turn,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: Math.sin(jump * Math.PI) * 3,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + Math.sin(jump * Math.PI) * wave(t, 0.36) * 14,
    pose: t < ARRIVE_TO ? walking.pose : { rightArm: right, leftArm: left, torso: looking ? 4 : 0, head: looking ? 8 - 10 * during(t, BURST, BURST + 0.6, 0.1) : 0 },
  }
}

/** 空を とんでいく 小鳥 */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 0.3, 4.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={122 - p * 140} y={13 + Math.sin(p * 6) * 2.4} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const girl = girlAt(t)
  const hand = personRig(girl).world.arms.right.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <PassingBird t={t} />
        <Frame t={t} />
        <CottonPlant t={t} />
        <BurstMarks t={t} />
        <Layer opacity={span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.15)}>
          <Person {...girl} />
        </Layer>
        <Thread t={t} hand={hand} />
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
    { at: 0, label: 'わたの木が そだつ', sound: 'pop' },
    { at: ARRIVE_FROM, label: '女の子が はたけに やってくる' },
    { at: BURST, label: 'わたの みが ぱん と はじける', sound: 'pop' },
    { at: PULL, label: 'ふわふわの わたから 糸を とる' },
    { at: CLOTH_1, label: '白い 布が できあがる', sound: 'pop' },
    { at: CHEER, label: 'やったあ! 手を ひろげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '綿 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
