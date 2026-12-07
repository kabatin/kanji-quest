/*
 * 辞(じ): カレーで したが ひりひり。からいって どう かくのかな。じしょ(辞書)で しらべよう。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目  … カレーから のぼる ゆげ(3画目 は まんなかの 長い ゆげ)
 *   4・5・6画目  … カレーの はいった おわん(口 の かたち)
 *   7〜10画目    … ひりひり する ときの 口もとの ほのお と あせ(あたまの まわり)
 *   11・12画目   … 子どもが ひらいて もつ 辞書(本)の 上の へり と 下の へり
 *   13画目       … 子どもの どう と あし
 *   (字の画に ぴったり 重ねる より、人や 物の 形を ただしく 描くことを 先に した)
 *
 * ながれ
 *   台所。つくえ に カレーが ぽん と 出て、ゆげが のぼる
 *   → 子どもが あるいてきて、ひとくち ぱくっ → ひりひり! ほのおが 出て、あせ、
 *     手で あおいで ぴょんぴょん → 「からいって どう かくの?」と ?
 *   → つくえの 辞書を とって ひらき、じっと しらべる → にっこり
 *   → ほね が ひかって、絵が うすくなり、字「辞」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flame, LOOKS, mixLimb, Person, personRig, Question, Room, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '辞'

/** くぎり の時間(秒) */
const ENTER = 0.9
const ARRIVE = 2.3
const SCOOP = 3.0
const BITE = 4.0
const HOT_END = 5.5
const BOOK = 5.9
const OPEN = 6.7
const INK = 7.8
const DONE = 10.7
const DURATION = 11.4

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

const GROUND = 96
const KID_X = 57
const KID_HEIGHT = 44

/* ───── つくえ・カレー・本 ───── */
const TABLE_TOP = 78
const BOWL_X = 25
const BOWL_W = 22
const BOWL_TOP = 64
/** スプーンの さきが カレーに はいる ところ と、手で もつ ところ */
const SPOON_IN_BOWL: Pt = [33, 68]
const SPOON_HAND_IN_BOWL: Pt = [38, 61]
/** 辞書: つくえ の上に たてて おく ところ と、ひらいて もつ ところ */
const BOOK_ON_TABLE: Pt = [45, 73.4]
const BOOK_IN_HANDS: Pt = [46.5, 66.5]
const WOOD = '#c98f5a'
const WOOD_DARK = '#a5764b'
const COVER = '#d9544d'
const PAGE = '#fff8e6'
const CURRY = '#a8601f'
const RICE = '#fffdf4'

function Table({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.55, backOut)
  return (
    <Layer scale={pop} origin={[28, GROUND]}>
      <ellipse cx="28" cy="97.4" rx="26" ry="2.6" fill="#000000" opacity="0.1" />
      <rect x="8.5" y={TABLE_TOP + 3} width="3.2" height={GROUND - TABLE_TOP - 3} rx="0.8" fill={WOOD_DARK} />
      <rect x="44.5" y={TABLE_TOP + 3} width="3.2" height={GROUND - TABLE_TOP - 3} rx="0.8" fill={WOOD_DARK} />
      <rect x="6" y={TABLE_TOP} width="44" height="3.6" rx="1.2" fill={WOOD} />
      <rect x="6" y={TABLE_TOP + 2.4} width="44" height="1.2" rx="0.6" fill={WOOD_DARK} opacity="0.6" />
    </Layer>
  )
}

/** カレーの おわん。ごはん と カレー が もりあがり、ゆげが のぼる */
function CurryBowl({ t }: SceneProps) {
  const pop = span(t, 0.35, 0.8, backOut)
  const half = BOWL_W / 2
  return (
    <Layer scale={pop} origin={[BOWL_X, TABLE_TOP]}>
      <path d={`M${BOWL_X - half} ${BOWL_TOP} H${BOWL_X + half} Q${BOWL_X + half - 1} ${TABLE_TOP - 1} ${BOWL_X + half - 5} ${TABLE_TOP} H${BOWL_X - half + 5} Q${BOWL_X - half + 1} ${TABLE_TOP - 1} ${BOWL_X - half} ${BOWL_TOP} Z`} fill="#f4f1ea" />
      <path d={`M${BOWL_X - half + 1.4} ${BOWL_TOP + 5} H${BOWL_X + half - 1.4}`} stroke="#d94f45" strokeWidth="1.6" />
      {/* ごはん(右) と カレー(左) */}
      <path d={`M${BOWL_X} ${BOWL_TOP} Q${BOWL_X + 2} ${BOWL_TOP - 6} ${BOWL_X + 7} ${BOWL_TOP - 5.4} Q${BOWL_X + half - 0.4} ${BOWL_TOP - 3.6} ${BOWL_X + half - 1} ${BOWL_TOP} Z`} fill={RICE} />
      <path d={`M${BOWL_X - half + 1} ${BOWL_TOP} Q${BOWL_X - half + 2.6} ${BOWL_TOP - 4.6} ${BOWL_X - 4} ${BOWL_TOP - 4.4} Q${BOWL_X + 0.4} ${BOWL_TOP - 4} ${BOWL_X + 1.6} ${BOWL_TOP} Z`} fill={CURRY} />
      <circle cx={BOWL_X - 6.5} cy={BOWL_TOP - 2.6} r="1.2" fill="#e49a45" />
      <circle cx={BOWL_X - 2.4} cy={BOWL_TOP - 2} r="1" fill="#c0422f" />
    </Layer>
  )
}

/** ゆげ: カレーの 上を ゆらゆら のぼる(3本) */
function Steam({ t }: SceneProps) {
  const show = span(t, 0.8, 1.3)
  if (show <= 0) return null
  return (
    <g fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity={0.72 * show}>
      {[0, 1, 2].map((i) => {
        const x = BOWL_X - 6 + i * 6
        const p = ((t * 0.55 + i * 0.34) % 1 + 1) % 1
        const rise = 12 + p * 6
        const sway = wave(t + i, 1.6) * 1.6
        const y0 = BOWL_TOP - 7
        return <path key={i} d={`M${x} ${y0} q${3 + sway} ${-rise * 0.3} 0 ${-rise * 0.55} q${-3 - sway} ${-rise * 0.3} 0 ${-rise * 0.55}`} opacity={Math.sin(p * Math.PI) * 0.9 + 0.1} />
      })}
    </g>
  )
}

/** スプーン: おしり(手) から さき まで。さき が すくう がわ */
function Spoon({ end, tip }: { readonly end: Pt; readonly tip: Pt }) {
  const a = (Math.atan2(tip[1] - end[1], tip[0] - end[0]) * 180) / Math.PI
  return (
    <g transform={`translate(${end[0].toFixed(2)} ${end[1].toFixed(2)}) rotate(${a.toFixed(1)})`}>
      <rect x="-2" y="-0.5" width={Math.hypot(tip[0] - end[0], tip[1] - end[1]) - 1.2} height="1" rx="0.5" fill="#c8ccd4" />
      <ellipse cx={Math.hypot(tip[0] - end[0], tip[1] - end[1]) - 1.2} cy="0" rx="2" ry="1.4" fill="#dde1e8" />
    </g>
  )
}

/** 辞書: たてて おいた とき は 赤い 表紙、ひらくと 白い ページ が 2まい */
function Dictionary({ at, open }: { readonly at: Pt; readonly open: number }) {
  const w = 6 + 7.4 * open
  const h = 9 + 2 * open
  return (
    <g transform={`translate(${at[0].toFixed(2)} ${at[1].toFixed(2)})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="0.9" fill={COVER} opacity={1 - open} />
      <rect x={-w / 2 + 0.9} y={-h / 2 + 1.4} width={w - 1.8} height="1.6" rx="0.4" fill="#f7d98a" opacity={1 - open} />
      <g opacity={open}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="0.9" fill={COVER} />
        <rect x={-w / 2 + 0.7} y={-h / 2 + 0.7} width={w / 2 - 0.7} height={h - 1.4} rx="0.5" fill={PAGE} />
        <rect x="0" y={-h / 2 + 0.7} width={w / 2 - 0.7} height={h - 1.4} rx="0.5" fill={PAGE} />
        <path d={`M0 ${-h / 2 + 0.7} V${h / 2 - 0.7}`} stroke="#d9c9a0" strokeWidth="0.6" />
        <path d="M-5.4 -2.8 H-1.2 M-5.4 -0.6 H-1.2 M-5.4 1.6 H-1.2 M1.2 -2.8 H5.4 M1.2 -0.6 H5.4 M1.2 1.6 H4" stroke="#b9ac8a" strokeWidth="0.7" strokeLinecap="round" fill="none" />
      </g>
    </g>
  )
}

/** 子どもの 場所と かっこう。あるいてきて、ひとくち たべて、ひりひり、辞書を ひらく */
function kidAt(t: number) {
  const walking = walk(t, { from: KID_X + 70, to: KID_X, start: ENTER, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const hot = during(t, BITE + 0.15, HOT_END, 0.15)
  const hop = hot * Math.abs(wave(t, 0.55))
  const torso = keyed<number>(t, [[ARRIVE, 3], [SCOOP + 0.4, 9], [BITE, 8], [BITE + 0.3, -7], [HOT_END, -3], [BOOK, 2], [OPEN, 10]], lerp)
  const head = keyed<number>(t, [[ARRIVE, 0], [BITE, 6], [BITE + 0.3, -8], [HOT_END, -2], [BOOK, 0], [OPEN, 14]], lerp)
  const face = t < BITE ? 'smile' : t < BITE + 0.3 ? 'surprised' : t < HOT_END ? 'cry' : t < OPEN ? 'worried' : t < OPEN + 1.1 ? 'normal' : 'smile'
  const base: PersonProps = {
    x: KID_X,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'left',
    look: LOOKS.boy,
    face,
    gazeY: t >= OPEN && t < OPEN + 1.1 ? 1 : 0,
    lift: hop * 3,
    pose: { torso, head },
  }
  const rig = personRig({ ...base, ...(t < ARRIVE ? walking : {}) })
  const [hx, hy] = rig.world.head
  const r = rig.body.headR * rig.scale
  // くち(あたまの まんなかから まえ・した)
  const mouth: Pt = [hx - r * 0.95, hy + r * 0.45]
  return { walking, base, mouth, head: [hx, hy] as Pt, r }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const { walking, base, mouth, head: headPt, r } = kidAt(t)
  const wave1 = wave(t, 0.45)
  const wave2 = wave(t, 0.3)

  // 右手(てまえ)・左手(むこう) の ばしょ
  const hang: Limb = { swing: 4, bend: 10 }
  const scoop: Limb = { to: SPOON_HAND_IN_BOWL }
  const toMouth: Limb = { to: [mouth[0] + 5.5, mouth[1] + 3.4] }
  const bookRest: Limb = { to: [BOOK_ON_TABLE[0] + 0.5, BOOK_ON_TABLE[1] + 1] }
  const bookHold: Limb = { to: [BOOK_IN_HANDS[0] + 1.5, BOOK_IN_HANDS[1] + 6.4] }
  const rightArm = keyed<Limb>(t, [[ARRIVE, hang], [SCOOP, scoop], [SCOOP + 0.4, scoop], [BITE, toMouth], [BITE + 0.25, toMouth], [HOT_END - 0.7, scoop], [HOT_END - 0.2, scoop], [BOOK, bookRest], [BOOK + 0.2, bookRest], [OPEN, bookHold]], mixLimb)
  // ひりひり の あいだ、左手で くち の まえを ぱたぱた あおぐ
  const fan: Limb = { to: [mouth[0] + 3.4 + wave1 * 3, mouth[1] + 4.6 + wave2 * 2.2] }
  const bookHoldLeft: Limb = { to: [BOOK_IN_HANDS[0] + 5, BOOK_IN_HANDS[1] + 6.4] }
  const leftArm = keyed<Limb>(t, [[BITE + 0.2, hang], [BITE + 0.5, fan], [HOT_END - 0.3, fan], [HOT_END + 0.1, hang], [BOOK + 0.3, hang], [OPEN, bookHoldLeft]], mixLimb)

  const walkingNow = t < ARRIVE
  const pose = walkingNow ? walking.pose : { ...base.pose, rightArm, leftArm }
  const kid: PersonProps = { ...base, ...(walkingNow ? { x: walking.x, facing: walking.facing } : {}), pose }
  // スプーン: 手に もっている あいだ は 手 から、それ いがい は おわんに もたせる
  const rig = personRig(kid)
  const rightHand = rig.world.arms.right.end
  const spoonInHand = t >= SCOOP && t < HOT_END - 0.2
  const eat = keyed<number>(t, [[SCOOP + 0.4, 0], [BITE, 1], [BITE + 0.25, 1], [HOT_END - 0.7, 0]], lerp)
  const spoonEnd: Pt = spoonInHand ? rightHand : SPOON_HAND_IN_BOWL
  const spoonTip: Pt = [lerp(SPOON_IN_BOWL[0], mouth[0], eat), lerp(SPOON_IN_BOWL[1], mouth[1], eat)]
  // 辞書: つくえ → 手 → 目の まえ で ひらく
  const lift = span(t, BOOK + 0.2, OPEN, easeInOut)
  const bookAt: Pt = [lerp(BOOK_ON_TABLE[0], BOOK_IN_HANDS[0], lift), lerp(BOOK_ON_TABLE[1], BOOK_IN_HANDS[1], lift)]
  const bookOpen = span(t, OPEN - 0.1, OPEN + 0.4)
  const held = (
    <Layer opacity={span(t, 0.5, 0.8)}>
      <Spoon end={spoonEnd} tip={spoonTip} />
      <Dictionary at={bookAt} open={bookOpen} />
    </Layer>
  )

  const flame = during(t, BITE + 0.2, HOT_END - 0.2, 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={74} />
        <Table t={t} />
        <CurryBowl t={t} />
        <Steam t={t} />
        <Person {...kid} held={held} />
        {/* くち から 出る ほのお(からい!) */}
        <Layer rotate={-84} origin={mouth}>
          <Flame t={t} x={mouth[0] - 1} y={mouth[1]} size={0.55 * flame} glow={false} />
        </Layer>
        <Sweat t={t} x={headPt[0] + r * 0.6} y={headPt[1] - r * 0.9} show={during(t, BITE + 0.3, HOT_END, 0.2)} dir={1} />
        <Question x={headPt[0] - 3} y={headPt[1] - r - 7} show={during(t, HOT_END - 0.1, BOOK + 0.8, 0.25)} t={t} />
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
    { at: 0, label: '台所に カレーが ぽん と 出る', sound: 'pop' },
    { at: ENTER, label: '子どもが あるいてくる' },
    { at: SCOOP, label: 'スプーンで カレーを すくう' },
    { at: BITE, label: 'ぱくっ! からくて ひりひり', sound: 'pop' },
    { at: BOOK, label: 'じしょを とって しらべる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '辞 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
