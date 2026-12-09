/*
 * 恩(おん): ねむる こどもに、ふとんを かけて くれた、やさしい こころ。ありがとう。
 *
 * ほね(画と絵の対応)
 *   1・2・6画目(囗) … よるの まど の わく(まど の そと は 月の よぞら)
 *   3画目(一)        … まど の よこの さん あたり
 *   4画目(ノ)        … まど の そとを ながれる ながれぼし(おかあさんの ねがい)
 *   5画目(、)        … ながれぼし の みじかい ひかり
 *   8画目(心の そこ) … ゆりかご の かたちを つくる、たかい まくら がわ から そこ・あし まで の よこいた
 *   7・10画目(ちょん) … ゆりかご の りょうはし の かざり
 *   9画目(ちょん)    … ゆりかご の うえに ぶらさがる おもちゃ の たま
 *
 * ながれ
 *   よる。ゆりかご が できる。ふとん を はいだ あかちゃん が、さむくて ぶるぶる ふるえている
 *   → おかあさん が ふとん を かかえて そっと やってくる
 *   → こしを かがめて ふとん を かけて あげる。ふるえが とまり、あかちゃん は あんしん して ねむる
 *   → ハートが ふわり。ながれぼし が とび、あかちゃん は 目を さまして にっこり「ありがとう」
 *   → ほね が ひかって、絵が うすくなり、字「恩」が のこる
 *
 * 人は Person。おかあさんの あるきは walk。ふとん を かかえる・かける うで は { to } で ふとん の はし へ。
 * ゆりかご・ふとん・おもちゃ・ふるえの しるし は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, lieDown, mixLimb, PALETTE, Person, Room, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '恩'

const WOOD = PALETTE.furniture
const WOOD_DARK = PALETTE.furnitureDark
const WOOD_LIGHT = PALETTE.furnitureLight
const BLANKET = '#f58aa5'
const BLANKET_STRIPE = '#ffd1dc'
const STAR = '#fff3a8'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const STOP = 2.7
const COVER = 3.0
const COVERED = 4.1
const SMILE = 5.0
const INK = 6.0
const DONE = 9.5
const DURATION = 10.3

const FLOOR = 90
const MOTHER_X = 99
const MOTHER_Y = 98
const MOTHER_HEIGHT = 56
/** ゆりかご の なか の あかちゃん(こし の x と、ねている ゆか の y) */
const BABY = { x: 57, y: 80, height: 34 } as const

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** ふとん の 四すみ(L・R = 左右、T・B = 上下) */
type Rect = { readonly l: number; readonly r: number; readonly top: number; readonly bottom: number }

/** おかあさん が かかえている ふとん(体の まえ)。あるく ままで ついてくる */
const carried = (mx: number): Rect => ({ l: mx - 21, r: mx - 6, top: 61, bottom: 68 })
/** あかちゃん に かけた ふとん(むね から あし まで) */
const COVERING: Rect = { l: 46, r: 78, top: 75, bottom: 82 }

function blanketRect(t: number, mx: number): Rect {
  const k = span(t, COVER, COVERED - 0.4, easeInOut)
  const from = carried(mx)
  return { l: lerp(from.l, COVERING.l, k), r: lerp(from.r, COVERING.r, k), top: lerp(from.top, COVERING.top, k) - Math.sin(k * Math.PI) * 5, bottom: lerp(from.bottom, COVERING.bottom, k) - Math.sin(k * Math.PI) * 5 }
}

/* ───── ゆりかご ───── */

/** ゆりかご の うしろがわ(あかちゃん の うしろ): ふとん の ベッド と まくら */
function CradleBack() {
  return (
    <>
      <path d="M25 80 L88 80 Q87 97.5 57 97.5 Q27 97.5 25 80 Z" fill={WOOD_LIGHT} />
      <rect x="31" y="78.2" width="52" height="2.6" rx="1.2" fill="#fff6e0" />
      <ellipse cx="37.5" cy="78.6" rx="6.4" ry="2.6" fill="#ffffff" />
    </>
  )
}

/** ゆりかご の てまえがわ と ほね(8画目 = かたい まくら がわ から そこ、7・10画目 = かざり) */
function CradleFront({ t }: SceneProps) {
  // 目に つく まえの いた(ふとん より てまえ)
  const sway = wave(t, 2.4) * 0.4
  return (
    <Layer rotate={sway} origin={[56, 96]}>
      <path d="M25 82.5 L88 82.5 Q87 97.5 57 97.5 Q27 97.5 25 82.5 Z" fill={WOOD} />
      <path d="M29 87 Q57 90.5 85 87" fill="none" stroke={WOOD_LIGHT} strokeWidth="1" strokeLinecap="round" />
      <Bone char={CHAR} n={8} color={WOOD_DARK} width={3.4} />
      <Bone char={CHAR} n={7} color={WOOD_DARK} width={2.6} />
      <Bone char={CHAR} n={10} color={WOOD_DARK} width={2.6} />
    </Layer>
  )
}

/** ゆりかご の うえの おもちゃ(うで から ぶらさがる 黄色い たま = 9画目) */
function Mobile({ t }: SceneProps) {
  const swing = wave(t, 1.6) * 0.8
  return (
    <>
      <path d="M33.5 72 Q44 60 58 64.4" fill="none" stroke={WOOD_DARK} strokeWidth="1.2" strokeLinecap="round" />
      <path d={`M58 64.4 L${(58 + swing * 0.4).toFixed(2)} 69.6`} stroke="#8c5b3c" strokeWidth="0.5" />
      <g transform={`translate(${swing.toFixed(2)} 0)`}>
        <Bone char={CHAR} n={9} color="#ffd24a" width={4.6} />
      </g>
    </>
  )
}

/* ───── ふとん ───── */

function Blanket({ rect, show }: { readonly rect: Rect; readonly show: number }) {
  if (show <= 0) return null
  const w = rect.r - rect.l
  const h = rect.bottom - rect.top
  // ふとん の ふち は ゆるく たわむ
  const d = `M${rect.l} ${rect.top + 1.2} Q${rect.l + w / 2} ${rect.top - 1.2} ${rect.r} ${rect.top + 1.2} L${rect.r - 0.6} ${rect.bottom - 1} Q${rect.l + w / 2} ${rect.bottom + 1.2} ${rect.l + 0.6} ${rect.bottom - 1} Z`
  return (
    <g opacity={show}>
      <path d={d} fill={BLANKET} />
      <path d={`M${rect.l + 1.4} ${rect.top + h * 0.45} Q${rect.l + w / 2} ${rect.top + h * 0.45 + 1.2} ${rect.r - 1.4} ${rect.top + h * 0.45}`} fill="none" stroke={BLANKET_STRIPE} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

/* ───── あかちゃん ───── */

function babyAt(t: number): PersonProps {
  const cold = 1 - span(t, COVER + 0.4, COVERED, easeOut)
  const shake = wave(t, 0.14) * 0.45 * cold
  const lying = lieDown({ x: BABY.x, y: BABY.y, build: 'toddler', height: BABY.height, headTo: 'left' })
  const face = t >= SMILE + 0.7 ? 'joy' : t >= SMILE ? 'smile' : t >= COVER + 0.7 ? 'closed' : 'worried'
  return { ...lying, x: lying.x + shake, look: LOOKS.baby, face, opacity: span(t, 0.45, 0.65) }
}

/** さむくて「ぶるぶる」: あかちゃん の 上に 小さな ふるえ の 線 */
function Shiver({ t }: SceneProps) {
  const show = during(t, 0.9, COVER + 0.6, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#6fa8dc" strokeWidth="0.8" strokeLinecap="round">
      {[40, 47, 54].map((x, i) => (
        <path key={x} d={`M${x + wave(t, 0.14, i) * 0.5} 66 q-1.2 1.6 0 3.2 q1.2 1.6 0 3.2`} />
      ))}
    </g>
  )
}

/* ───── おかあさん ───── */

function motherAt(t: number): PersonProps & { readonly rect: Rect } {
  const walking = walk(t, { from: MOTHER_X + 46, to: MOTHER_X, start: ARRIVE, end: STOP, build: 'adult', height: MOTHER_HEIGHT, armSwing: 12 })
  const rect = blanketRect(t, walking.x)
  const mid = (rect.top + rect.bottom) / 2
  // 両手 で ふとん の はし(あかちゃん の ほうの へり)を もつ
  const near: Limb = { to: [rect.l + 1.5, rect.bottom - 0.5] }
  const far: Limb = { to: [rect.l + 3, mid - 2] }
  const bow = span(t, STOP, COVER + 0.4, easeInOut) * (1 - span(t, COVERED + 0.3, COVERED + 1.1, easeInOut))
  const grip = span(t, ARRIVE - 0.1, ARRIVE + 0.25)
  const free: Limb = { swing: 4, bend: 10 }
  const arm = (hold: Limb): Limb => mixLimb(free, hold, grip)
  const talk = t >= SMILE
  const pose = { ...walking.pose, rightArm: arm(near), leftArm: arm(far), torso: 4 + 26 * bow, head: -2 + 10 * bow - (talk ? 4 : 0) }
  return {
    ...walking,
    y: MOTHER_Y,
    look: { ...LOOKS.woman, hairStyle: 'bun' },
    face: t >= COVERED ? 'joy' : 'smile',
    gazeY: 0.5 * bow,
    pose,
    opacity: span(t, ARRIVE - 0.3, ARRIVE + 0.1),
    rect,
  }
}

/** ながれぼし: まど の そとを、4画目 の むき(右上 から 左下)に ながれる */
function ShootingStar({ t }: SceneProps) {
  const p = span(t, COVERED + 0.3, COVERED + 1.1, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={Math.sin(p * Math.PI)}>
      <Bone char={CHAR} n={4} color={STAR} width={1.4} from={Math.max(0, p - 0.4)} to={p} />
      <Bone char={CHAR} n={5} color={STAR} width={1.1} from={Math.max(0, p - 0.4)} to={p} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const mother = motherAt(t)
  const { rect, ...motherProps } = mother
  const blanketOnBaby = t >= COVERED
  const carry = span(t, ARRIVE - 0.1, ARRIVE + 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const build = span(t, 0, 0.7, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} time={2} window={[34, 17.5, 44, 41]} />
        <ShootingStar t={t} />
        <Layer scale={build} origin={[56, 96]}>
          <CradleBack />
          <Person {...babyAt(t)} />
          <Shiver t={t} />
          {blanketOnBaby && <Blanket rect={rect} show={1} />}
          <CradleFront t={t} />
          <Mobile t={t} />
        </Layer>
        {!blanketOnBaby && <Blanket rect={rect} show={carry} />}
        <Person {...motherProps} />
        <Hearts t={t} x={66} y={67} show={during(t, COVERED + 0.1, INK - 0.3, 0.4)} />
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
    { at: 0, label: 'よる。ゆりかご が できる', sound: 'pop' },
    { at: ARRIVE, label: 'ふとん を はいだ あかちゃん が さむそう。おかあさん が ふとん を もって くる' },
    { at: COVER, label: 'そっと ふとん を かけて あげる', sound: 'pop' },
    { at: COVERED, label: 'あったかい。ハートが ふわり' },
    { at: SMILE, label: 'あかちゃん が にっこり「ありがとう」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '恩 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
