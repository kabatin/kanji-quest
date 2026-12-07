/*
 * 無(ない): つんだ えだが 下の 火で もえて、何も なくなる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … もえる けむり の 下がわ(たきぎの 左上から のぼる けむり)
 *   2画目(一)  … その けむり が 風で 右へ ながれる ところ
 *   3画目(一)  … たきぎだな の 上の よこぼう
 *   4〜7画目   … おじいさん と 子が たてた 4本の えだ(たきぎ)
 *   8画目(一)  … たきぎだな の 下の よこぼう
 *   9〜12画目  … 下で もえる 4つの ひ(ほのお)
 *
 * ながれ
 *   子 と おじいさん が えだを かかえて あるいてくる → 子が 2本、おじいさんが 2本 たきぎだなに たてる
 *   → 2人は はしへ さがる → おじいさんが たいまつで 下の ひを つける → 4つの ひ が もえひろがる
 *   → えだは すみに なって もえつき、けむり が のぼる → 子は「あれ? 何も ない」
 *   → 余りの ほのお が ひかって、絵が うすくなり、字「無」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flame, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Question, turnAround, walk, type Expression, type Limb, type LimbAngles, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '無'

/** くぎり の時間(秒) */
const RACK_UP = 0.6
/** 子 と おじいさん が あるいてくる */
const COME_FROM = 0.2
const COME_TO = 1.9
/** 1本目ずつ(子は 4、おじいさん は 7)を たてる */
const SET1 = 2.0
const SET1_END = 2.4
const LET1 = 2.6
/** あるいて となりの えだへ */
const MOVE2_FROM = 2.8
const MOVE2_TO = 3.4
/** 2本目ずつ(子は 5、おじいさん は 6)を たてる */
const SET2 = 3.5
const SET2_END = 3.9
const LET2 = 4.1
/** はしへ さがる(さがる まえに くるっと むきを かえる) */
const FLIP = 4.4
const BACK_FROM = 4.8
const BACK_TO = 5.9
const TURN = 6.0
/** たいまつを もちあげる・火を つける */
const TORCH = 6.2
const TORCH_LIT = 6.45
const TORCH_DOWN = 6.75
const TORCH_DROP = 7.6
/** 4つの ひ が つく じかん(右から) */
const LIGHT = 7.2
const LIGHT_GAP = 0.2
const BURN = 8.0
const BURN_END = 9.3
/** 子の「あれ?」 */
const WONDER = 8.7
const INK = 9.9
const DONE = 11.4
const DURATION = 12

const GROUND = 96

/** 画の4〜7(たてた えだ)の にぎる ところ と、画の 中の 場所 */
const GRIP = {
  4: [34.8, 57],
  5: [48.2, 56.4],
  6: [62.2, 55.4],
  7: [76.3, 54.5],
} as const
type StickNo = keyof typeof GRIP

/** 画9〜12 の ほのお の 足もと(右の ひ から つく) */
const FIRES = [86, 62.5, 42.6, 19.7] as const

/** 2本ずつ たてる 子 と おじいさん の 足もと */
const CHILD_STAND = [24, 37] as const
const ELDER_STAND = [90, 75] as const
const CHILD_EDGE = 14
const ELDER_EDGE = 100

const REST_ARM: LimbAngles = { swing: 4, bend: 8 }

const HEIGHT = { child: 44, elder: 54 } as const

type Point = readonly [number, number]
const lerpPoint = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** もえぐあい(0 = まだ 〜 1 = もえつきた) */
const burnOf = (t: number, delay: number) => span(t, BURN + delay, BURN_END)

/** もえる きの 色・太さ・こさ。くろく なって、ほそく なって、きえる */
const woodColor = (b: number) => mixColor(PALETTE.bark, '#3a2b26', clamp01(b * 2.2))
const woodWidth = (width: number, b: number) => Math.max(0.1, width * (1 - 0.6 * b))
const woodOpacity = (b: number) => 1 - 0.97 * span(b, 0.55, 0.95)
/** のこった あかい おき火。もえはじめて から うかび、もえつきる ころ よわくなる */
const emberOpacity = (t: number, b: number) => clamp01(b * 3) * (0.6 + 0.25 * wave(t, 0.5)) * (1 - 0.8 * span(b, 0.8, 1))

/** たきぎだな の 2本の はしら。足もとから のびる */
function Posts({ t }: SceneProps) {
  const grow = span(t, 0, RACK_UP * 0.7, backOut)
  const b = burnOf(t, 0.9)
  return (
    <>
      {[13, 95].map((x) => (
        <Layer key={x} scaleY={Math.max(0, grow)} origin={[x, 98]}>
          <line x1={x} y1="98" x2={x} y2="43.5" stroke={woodColor(b)} strokeWidth={woodWidth(3.8, b)} strokeLinecap="round" opacity={woodOpacity(b)} />
          <line x1={x} y1="98" x2={x} y2="43.5" stroke={PALETTE.ember} strokeWidth={woodWidth(1.8, b)} strokeLinecap="round" opacity={emberOpacity(t, b)} />
        </Layer>
      ))}
    </>
  )
}

/** よこぼう(画3・画8)。はしらに わたされる。画8 は はしらと みじかい ぼうで つなぐ */
function Rails({ t }: SceneProps) {
  const top = span(t, 0.15, RACK_UP, easeOut)
  const bottom = span(t, 0.25, RACK_UP + 0.1, easeOut)
  const bTop = burnOf(t, 0.6)
  const bBottom = burnOf(t, 0.3)
  return (
    <>
      <Bone char={CHAR} n={3} color={woodColor(bTop)} width={woodWidth(3.8, bTop)} opacity={woodOpacity(bTop)} to={top} />
      <Bone char={CHAR} n={3} color={PALETTE.ember} width={woodWidth(1.8, bTop)} opacity={emberOpacity(t, bTop)} to={top} />
      <Bone char={CHAR} n={8} color={woodColor(bBottom)} width={woodWidth(3.8, bBottom)} opacity={woodOpacity(bBottom)} to={bottom} />
      <Bone char={CHAR} n={8} color={PALETTE.ember} width={woodWidth(1.8, bBottom)} opacity={emberOpacity(t, bBottom)} to={bottom} />
      {/* 下の よこぼう の 両はしを はしらに つなぐ みじかい ぼう */}
      <g opacity={bottom * woodOpacity(bBottom)} stroke={woodColor(bBottom)} strokeWidth={woodWidth(3.2, bBottom)} strokeLinecap="round">
        <line x1="13" y1="67.4" x2="19" y2="68.3" />
        <line x1="90.1" y1="65.5" x2="95" y2="66.4" />
      </g>
    </>
  )
}


/** えだ 1本。かかえている あいだは 手の いち に ついて、たてたあとは 画の 場所に ある */
function Stick({ t, no, hand }: { readonly t: number; readonly no: StickNo; readonly hand: Point }) {
  const b = burnOf(t, { 4: 0, 5: 0.35, 6: 0.15, 7: 0.5 }[no])
  return (
    <Layer x={hand[0] - GRIP[no][0]} y={hand[1] - GRIP[no][1]}>
      <Bone char={CHAR} n={no} color={woodColor(b)} width={woodWidth(3.4, b)} opacity={woodOpacity(b)} />
      <Bone char={CHAR} n={no} color={PALETTE.ember} width={woodWidth(1.6, b)} opacity={emberOpacity(t, b)} />
    </Layer>
  )
}

/** たてた えだ と よこぼう を むすぶ ひも(たてた あとに 見える) */
function Twine({ t, no, placedAt }: { readonly t: number; readonly no: StickNo; readonly placedAt: number }) {
  if (t < placedAt) return null
  const rows: Record<StickNo, readonly Point[]> = {
    4: [[34.2, 48], [35.4, 66.2]],
    5: [[48, 48], [48.5, 65.8]],
    6: [[62.6, 47.5], [61.9, 64.6]],
    7: [[76.7, 47.5], [75, 63.8]],
  }
  const b = burnOf(t, 0.3)
  return (
    <g opacity={woodOpacity(b) * span(t, placedAt, placedAt + 0.2)}>
      {rows[no].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2.1" ry="1.2" fill="#d8c08a" />
      ))}
    </g>
  )
}

/** ほのお の 足もとの こえだ(火つけ用)。火が つくと もえて はい に なる */
function Kindling({ t }: SceneProps) {
  const show = span(t, 0.9, 1.3)
  const gone = 1 - span(t, 8.6, 9.4)
  if (show <= 0 || gone <= 0) return null
  return (
    <g opacity={show * gone} stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round">
      {FIRES.map((x) => (
        <g key={x}>
          <line x1={x - 5} y1="96.8" x2={x + 3} y2="94.8" />
          <line x1={x + 5} y1="96.8" x2={x - 3} y2="94.8" />
          <line x1={x - 3.5} y1="97.2" x2={x + 4} y2="97" />
        </g>
      ))}
    </g>
  )
}

/** もえて のこった はい。だんだん ふえる */
function Ash({ t }: SceneProps) {
  const p = span(t, 8.6, BURN_END + 0.3)
  if (p <= 0) return null
  return (
    <g opacity={p * 0.85}>
      {FIRES.map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="97.4" rx={5.8 * p + 0.5} ry={1.5 * p + 0.2} fill="#8d8f94" />
          <ellipse cx={x - 1} cy="96.9" rx={3.6 * p + 0.3} ry={0.9 * p + 0.1} fill="#b7b9bd" />
        </g>
      ))}
    </g>
  )
}

/** 4つの ほのお。右の ひ から じゅんに つく。もえつきる ころ ちいさく なる */
function Fires({ t }: SceneProps) {
  const dying = 1 - 0.45 * span(t, 9.0, BURN_END + 0.8)
  return (
    <>
      {FIRES.map((x, k) => {
        const lit = backOut(span(t, LIGHT + LIGHT_GAP * k, LIGHT + LIGHT_GAP * k + 0.6))
        const size = Math.max(0, lit) * 1.25 * dying
        return (
          <g key={x}>
            <Flame t={t + k * 0.13} x={x} y={96.6} size={size} />
            {lit > 0.4 &&
              [0, 0.5].map((offset) => {
                // ひの こ が のぼって きえる
                const p = (((t * 0.7 + k * 0.37 + offset) % 1) + 1) % 1
                return <circle key={offset} cx={x + Math.sin(p * 7 + k) * 2.2} cy={92 - p * 24} r="0.7" fill={PALETTE.ember} opacity={(1 - p) * 0.9 * dying} />
              })}
          </g>
        )
      })}
    </>
  )
}

/** けむり の みち(画1 = 左の えだ から のぼる すじ、画2 = 風で 右へ ながれる すじ)の 点 */
const PLUME_RISE: readonly Point[] = [[21.5, 36.5], [25.1, 33.8], [28.4, 30.8], [31.5, 27.6], [34.3, 24.1], [36.9, 20.4], [39.2, 16.6], [40.8, 12.5]]
const PLUME_DRIFT: readonly Point[] = [[38.5, 25.3], [44.3, 25.1], [50.1, 24.5], [55.8, 23.7], [61.5, 22.8], [67.3, 21.9], [73, 20.9], [78.7, 20.8]]
/** えだの さき から のぼる 細い けむり(はじまりの x, y) */
const WISPS: readonly Point[] = [[33, 36], [46.5, 31], [62.5, 30], [77.5, 30.5]]

function Puff({ x, y, r, grow }: { readonly x: number; readonly y: number; readonly r: number; readonly grow: number }) {
  if (grow <= 0) return null
  const k = backOut(grow)
  return (
    <g opacity={Math.min(1, grow * 2) * 0.92}>
      <circle cx={x} cy={y + r * 0.12} r={Math.max(0, r * k)} fill="#b9bec7" />
      <circle cx={x - r * 0.1} cy={y - r * 0.12} r={Math.max(0, r * 0.82 * k)} fill="#d9dce2" />
      <circle cx={x + r * 0.72} cy={y - r * 0.3} r={Math.max(0, r * 0.6 * k)} fill="#d9dce2" />
    </g>
  )
}

/** 点の れつ に そって ふくらむ けむり。さいしょの 点 から じゅんに あらわれる */
function PuffTrail({ t, points, p, r0, r1 }: { readonly t: number; readonly points: readonly Point[]; readonly p: number; readonly r0: number; readonly r1: number }) {
  return (
    <>
      {points.map(([x, y], i) => (
        <Puff key={i} x={x + Math.sin(t * 1.6 + i) * 0.5} y={y - Math.abs(Math.sin(t * 1.1 + i * 2)) * 0.6} r={r0 + (r1 - r0) * (i / (points.length - 1))} grow={span(p, i / points.length, i / points.length + 0.22)} />
      ))}
    </>
  )
}

/** もえて のぼる けむり。えだの さき から のぼり、左の すじ は 上へ、右の すじ は 風で ながれる */
function Smoke({ t }: SceneProps) {
  const rise = span(t, 8.2, 9.4)
  const drift = span(t, 8.6, 9.8)
  const wisp = span(t, 8.1, 8.9)
  return (
    <>
      <PuffTrail t={t} points={PLUME_RISE} p={rise} r0={2.4} r1={3.8} />
      <PuffTrail t={t} points={PLUME_DRIFT} p={drift} r0={2.4} r1={3.8} />
      {WISPS.map(([x, y], j) => (
        <PuffTrail key={x} t={t + j} points={[[x, y], [x + 0.4, y - 3.4], [x - 0.3, y - 6.4]]} p={wisp} r0={1.7} r1={2.2} />
      ))}
    </>
  )
}

/** あるく とちゅう の くぎり から、その 時刻 の くぎり を えらぶ */
type Seg = { readonly from: number; readonly to: number; readonly start: number; readonly end: number }
const activeSeg = (t: number, segs: readonly Seg[]): Seg => [...segs].reverse().find((s) => t >= s.start) ?? segs[0]

const CHILD_SEGS: readonly Seg[] = [
  { from: -12, to: CHILD_STAND[0], start: COME_FROM, end: COME_TO },
  { from: CHILD_STAND[0], to: CHILD_STAND[1], start: MOVE2_FROM, end: MOVE2_TO },
  { from: CHILD_STAND[1], to: CHILD_EDGE, start: BACK_FROM, end: BACK_TO },
]
const ELDER_SEGS: readonly Seg[] = [
  { from: 118, to: ELDER_STAND[0], start: COME_FROM, end: COME_TO },
  { from: ELDER_STAND[0], to: ELDER_STAND[1], start: MOVE2_FROM, end: MOVE2_TO },
  { from: ELDER_STAND[1], to: ELDER_EDGE, start: BACK_FROM, end: BACK_TO },
]

/** たてる てじゅん: かかえた 手 → えだの にぎる ところ。たてたら 手を はなす */
const handTo = (t: number, carry: Point, no: StickNo, from: number, to: number): Point => lerpPoint(carry, GRIP[no], span(t, from, to, easeInOut))
/** かかえている あいだは 手の いち、たてた あとは のばした うで が ほどけて いく */
const armHolding = (t: number, hand: Point, grip: Point, release: number, free: Limb): Limb =>
  t < release ? { to: hand } : mixLimb({ to: grip }, free, span(t, release, release + 0.4))

/** うしろの 子。主役。えだを はこび、火が つくと はしゃぎ、何も ないのに びっくり */
function childAt(t: number) {
  const w = walk(t, { ...activeSeg(t, CHILD_SEGS), build: 'child', height: HEIGHT.child })
  const cx = w.x
  const hand4 = handTo(t, [cx + 9, 64], 4, SET1, SET1_END)
  const hand5 = handTo(t, [cx + 6, 69], 5, SET2, SET2_END)
  const walkLeft: Limb = w.pose.leftArm ?? REST_ARM
  const walkRight: Limb = w.pose.rightArm ?? REST_ARM
  const carrying = {
    leftArm: armHolding(t, hand4, GRIP[4], LET1, walkLeft),
    rightArm: armHolding(t, hand5, GRIP[5], LET2, walkRight),
  }
  // 火が ついたら りょうてを 上げて よろこび、もえつきたら りょうてを ひろげる
  const up: LimbAngles = { swing: 105 + wave(t, 0.5) * 8, bend: 8 }
  const wide: LimbAngles = { swing: 38, bend: 62 }
  const cheer = mixLimb(mixLimb(REST_ARM, up, span(t, LIGHT + 0.2, LIGHT + 0.5, easeOut)), wide, span(t, WONDER, WONDER + 0.4, easeInOut))
  const pose: PersonPose = t < TURN + 0.6 ? { ...w.pose, ...(t < BACK_FROM ? carrying : {}) } : { leftArm: cheer, rightArm: cheer, head: t < WONDER ? 0 : -4 }
  const flip = t >= FLIP && t < BACK_FROM ? turnAround(t, FLIP, 'right', 'left') : t >= TURN ? turnAround(t, TURN, 'left', 'right') : null
  const hop = Math.abs(wave(t - LIGHT, 0.55)) * 2.4 * during(t, LIGHT + 0.2, WONDER - 0.3, 0.15)
  const face: Expression = t < SET1 ? 'normal' : t < LIGHT ? 'smile' : t < LIGHT + 0.4 ? 'surprised' : t < WONDER ? 'joy' : t < BURN_END + 0.8 ? 'surprised' : 'smile'
  const props: PersonProps = { ...w, ...(flip ?? {}), y: GROUND, lift: hop, pose, face }
  return { props, hand4, hand5 }
}

/** おじいさん。えだを はこび、たいまつで 火を つける */
function elderAt(t: number) {
  const w = walk(t, { ...activeSeg(t, ELDER_SEGS), build: 'elder', height: HEIGHT.elder })
  const ex = w.x
  const hand7 = handTo(t, [ex - 9, 62], 7, SET1, SET1_END)
  const hand6 = handTo(t, [ex - 6, 67], 6, SET2, SET2_END)
  const walkLeft: Limb = w.pose.leftArm ?? REST_ARM
  const walkRight: Limb = w.pose.rightArm ?? REST_ARM
  // たいまつ: ぼう の さき を うえに かかげて 火を つけ、したへ おろして ひを うつす
  const torchHand: Point = [ELDER_EDGE - 10, 66]
  const aim = mix(t, TORCH_DOWN, LIGHT, -75, 100, easeInOut)
  const tip: Point = [torchHand[0] + 26 * Math.cos((aim * Math.PI) / 180), torchHand[1] + 26 * Math.sin((aim * Math.PI) / 180)]
  const torching = t >= TORCH && t < TORCH_DROP
  const torchArm = t < TORCH_DROP ? mixLimb(walkRight, { to: torchHand }, span(t, TORCH, TORCH + 0.4, easeInOut)) : mixLimb({ to: torchHand }, REST_ARM, span(t, TORCH_DROP, TORCH_DROP + 0.5))
  const carrying = {
    rightArm: armHolding(t, hand7, GRIP[7], LET1, walkRight),
    leftArm: armHolding(t, hand6, GRIP[6], LET2, walkLeft),
  }
  const pose: PersonPose = t < BACK_FROM ? { ...w.pose, ...carrying } : t < TORCH ? w.pose : { ...w.pose, leftArm: REST_ARM, rightArm: torchArm }
  const flip = t >= FLIP && t < BACK_FROM ? turnAround(t, FLIP, 'left', 'right') : t >= TURN ? turnAround(t, TURN, 'right', 'left') : null
  const face: Expression = t < SET1 ? 'normal' : 'smile'
  const props: PersonProps = { ...w, ...(flip ?? {}), y: GROUND, pose, face, ...(torching ? { tools: { right: { kind: 'stick', tip } } } : {}) }
  return { props, hand7, hand6, tip }
}

/** ひとやすみ の かわり に、はじめ だけ 空を ゆく 小鳥 */
function Passing({ t }: SceneProps) {
  const p = span(t, 0.8, 3.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={116 - p * 130} y={14 + Math.sin(p * 6) * 2.4} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const child = childAt(t)
  const elder = elderAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const dusk = mix(t, TORCH, LIGHT + 0.6, 0, 0.75)
  const childHead = personRig(child.props).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={dusk} sun={[100, mix(t, 0, LIGHT + 0.6, 16, 42)]} />
        <Passing t={t} />
        <Kindling t={t} />
        <Ash t={t} />
        <Posts t={t} />
        <Rails t={t} />
        {/* 立てた えだ(かかえて いる えだ の うち、人の うしろに なる 手の もの は 先に 描く) */}
        <Stick t={t} no={4} hand={child.hand4} />
        <Stick t={t} no={5} hand={child.hand5} />
        <Stick t={t} no={7} hand={elder.hand7} />
        <Stick t={t} no={6} hand={elder.hand6} />
        <Twine t={t} no={4} placedAt={SET1_END} />
        <Twine t={t} no={5} placedAt={SET2_END} />
        <Twine t={t} no={7} placedAt={SET1_END} />
        <Twine t={t} no={6} placedAt={SET2_END} />
        {/* おじいさん が おとした たいまつ は、火の そばで もえている */}
        {t >= TORCH_DROP && <line x1="95" y1="96.4" x2="86.5" y2="93.6" stroke={woodColor(burnOf(t, 0.2))} strokeWidth="1.8" strokeLinecap="round" opacity={1 - span(t, 8.8, 9.8)} />}
        <Fires t={t} />
        {torchFlame(t, elder.tip)}
        <Person {...child.props} look={LOOKS.girl} />
        <Person {...elder.props} look={LOOKS.elder} />
        <Smoke t={t} />
        <Question x={childHead[0] + 7} y={childHead[1] - 10} show={during(t, WONDER + 0.1, BURN_END + 0.6, 0.2)} t={t} size={1} />
             </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** たいまつ の さきの 火 */
function torchFlame(t: number, tip: Point) {
  if (t < TORCH_LIT || t >= TORCH_DROP) return null
  const size = 0.55 * Math.max(0, backOut(span(t, TORCH_LIT, TORCH_LIT + 0.3)))
  return <Flame t={t} x={tip[0]} y={tip[1] + 1} size={size} glow={false} />
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'たきぎだなが できる', sound: 'pop' },
    { at: COME_FROM + 0.3, label: '子 と おじいさん が えだを かかえて くる' },
    { at: SET1, label: 'えだを たてる', sound: 'pop' },
    { at: TORCH, label: 'たいまつを かかげる' },
    { at: LIGHT, label: '下の 火が つく', sound: 'pop' },
    { at: BURN, label: 'えだが もえて、けむりが のぼる' },
    { at: WONDER, label: '何も なくなった' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '無 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
