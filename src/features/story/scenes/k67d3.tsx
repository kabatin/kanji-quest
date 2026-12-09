/*
 * 染(そめる): 木の みを つぶした しるに、白い 布を なんども ひたして、青く 染める。
 *
 * ほね(画と絵の対応)
 *   1〜5画目 … 染め物の 水まわり(氿)。5画目は 青い しるの たまった おけ、
 *               1〜4画目は その おけに ひたして 布を つかう あたり(しずく と 布)
 *   6画目(一)  … 木の よこに のびた えだ
 *   7画目(丨)  … 木の みき
 *   8・9画目   … 左右に たれた えだ
 *   (絵は 本当の 形を まもって 描く。字と だいたい 同じ 場所 に そろう だけ)
 *
 * ながれ
 *   木が そだち 青い みが なる → 染めやの 人が かごに みを つんで あるいてくる
 *   → 白い 布を 見て 「どうしよう」 → かごから みを おけに あける。しるが 青くなる
 *   → 布を ひたす(1回め: うすい青 → 2回め → 3回め: こい青)。顔も にっこり に かわる
 *   → こい青に 染まった 布を 高く かかげて 大よろこび
 *   → ほね が ひかり、絵が うすくなって 字「染」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Canopy, holdPose, LOOKS, mixColor, mixLimb, PALETTE, Person, shade, walk, type Expression, type Limb } from '../sceneFigures'

const CHAR = '染'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.7
/** かごを かたむけて、みを おけに あける */
const POUR = 3.0
/** かごを じめんに おく */
const DROP = 4.1
/** 布を てに とる */
const PICK = 4.4
/** 布を ひろげて もちあげる */
const UNFOLD = 4.9
/** ひたす 1回 の 長さ と、はじまり */
const DIP_AT = 5.5
const DIP_LEN = 0.8
/** こい青に 染まった 布を かかげる */
const RAISE = DIP_AT + DIP_LEN * 3
const INK = 8.4
const DONE = 11.0
const DURATION = 11.6

const GROUND = 96
const PERSON_X = 80
const PERSON_H = 58

/** おけ(ひたす 染め液) */
const TUB_X = 99
const TUB_HALF = 9
const RIM_Y = 76
const TUB_BOTTOM = 86
/** 布: 手の x、はば、たれる 長さ */
const CLOTH_X = 95.5
const CLOTH_W = 8
const CLOTH_LEN = 12
/** 布を もつ 手の たかさ: ひたす とき / もちあげた とき / おけの ふちに おいた とき */
const HAND_UP = 62
const HAND_DIP = 70
const HAND_HIGH = 46
const HAND_REST = RIM_Y - 3

const BERRY = '#3b4fb8'
const BERRY_LIGHT = '#6f86e0'
const DYE_CLEAR = '#cfe9f5'
const DYE_DEEP = '#2d56c0'
const CLOTH_WHITE = '#fbfaf3'
const CLOTH_DEEP = '#2a4fb5'

/** 木に なる みの 場所 */
const BERRIES: readonly (readonly [number, number])[] = [
  [36, 30],
  [46, 20],
  [60, 24],
  [70, 33],
  [30, 38],
  [54, 34],
]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉と みが ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="53.5" cy="97.6" rx={22 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[53.5, 96]}>
        <path d="M44.5 97 Q50.5 91 49.6 83 L58.4 83 Q58 91 64 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={9.5} />
        <path d="M51 60 q1.6 5 0 11 M55.6 76 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[53.5, 60]}>
        {[6, 8, 9].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 6 ? 6 : 5.4} />
        ))}
      </Layer>
      <Canopy x={53} y={22} r={31} grow={span(t, 0.5, 1)} sway={sway} />
      {/* 青い み。葉の あいだに ぽん と なる */}
      <Layer scale={span(t, 0.8, 1.3, backOut)} origin={[50, 30]} rotate={sway * 0.4}>
        {BERRIES.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="2.7" fill={BERRY} />
            <circle cx={x - 0.8} cy={y - 0.9} r="0.9" fill={BERRY_LIGHT} />
          </g>
        ))}
      </Layer>
    </>
  )
}

/** 染め液 の こさ(0 = すきとおる 〜 1 = こい青)。みが おちて 広がる */
function dyeAmount(t: number): number {
  return span(t, POUR + 0.7, POUR + 1.6, easeInOut)
}

/** 布が 染まった 度合い(0 = 白 〜 1 = こい青)。ひたす たびに こく なる */
function stainAmount(t: number): number {
  const dips = [0, 1, 2].map((i) => span(t, DIP_AT + DIP_LEN * i + 0.15, DIP_AT + DIP_LEN * i + 0.5, easeOut))
  return (dips[0] + dips[1] + dips[2]) / 3
}

/** 布を もつ 手の たかさ。ひろげる → 3回 ひたす → かかげる */
function handY(t: number): number {
  if (t < UNFOLD) return mix(t, PICK + 0.2, UNFOLD, HAND_REST, HAND_UP, easeInOut)
  if (t < RAISE) {
    const local = (t - DIP_AT) / DIP_LEN
    if (local < 0) return HAND_UP
    const k = local % 1
    const down = span(k, 0, 0.4, easeInOut)
    const up = span(k, 0.55, 1, easeInOut)
    return HAND_UP + (HAND_DIP - HAND_UP) * (down - up)
  }
  return mix(t, RAISE, RAISE + 0.6, HAND_UP, HAND_HIGH, backOut)
}

/** 布の たれる 長さ。ふちに おいた とき は ちいさく たたんで ある */
function clothLength(t: number): number {
  return mix(t, PICK + 0.3, UNFOLD + 0.1, 3, CLOTH_LEN, easeOut)
}

/** 布 ぜんたい。てが もつ ところ から たれる。おけの ふち より 下は おけに かくれる */
function Cloth({ t }: SceneProps) {
  const hy = t < PICK ? HAND_REST : handY(t)
  const len = t < PICK ? 3 : clothLength(t)
  const sway = wave(t, 0.9) * 0.5
  const color = mixColor(CLOTH_WHITE, CLOTH_DEEP, stainAmount(t))
  const x0 = CLOTH_X - CLOTH_W / 2
  const x1 = CLOTH_X + CLOTH_W / 2
  const bottom = hy + len
  return (
    <g>
      <path
        d={`M${x0} ${hy} H${x1} L${x1 + sway * 0.6} ${bottom - 1} Q${CLOTH_X + CLOTH_W / 4} ${bottom + 1} ${CLOTH_X} ${bottom - 0.4} Q${CLOTH_X - CLOTH_W / 4} ${bottom - 1.6} ${x0 + sway * 0.6} ${bottom} Z`}
        fill={color}
      />
      <path d={`M${x0 + 2} ${hy + 1.4} V${bottom - 2} M${x1 - 2} ${hy + 1.4} V${bottom - 2.4}`} stroke={shade(color, 0.12)} strokeWidth="0.5" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** おけ: 台の 上。うしろの かべ・染め液・(布)・まえの かべ の じゅんに 描く */
function Tub({ t }: SceneProps) {
  const dye = dyeAmount(t)
  const water = mixColor(DYE_CLEAR, DYE_DEEP, dye)
  const left = TUB_X - TUB_HALF
  const right = TUB_X + TUB_HALF
  const wood = '#b9824f'
  const ripple = during(t, POUR + 0.5, POUR + 1.6, 0.2)
  const dipSplash = [0, 1, 2].reduce((acc, i) => Math.max(acc, during(t, DIP_AT + DIP_LEN * i + 0.25, DIP_AT + DIP_LEN * i + 0.7, 0.15)), 0)
  return (
    <g>
      {/* 台 */}
      <rect x={left + 1.5} y={TUB_BOTTOM} width="2.6" height={GROUND - TUB_BOTTOM} fill={shade(wood, 0.3)} />
      <rect x={right - 4.1} y={TUB_BOTTOM} width="2.6" height={GROUND - TUB_BOTTOM} fill={shade(wood, 0.3)} />
      <ellipse cx={TUB_X} cy={GROUND + 1.2} rx="11" ry="1.6" fill="#000000" opacity="0.1" />
      {/* うしろの かべ と 染め液 */}
      <ellipse cx={TUB_X} cy={RIM_Y} rx={TUB_HALF} ry="2.6" fill={shade(wood, 0.35)} />
      <ellipse cx={TUB_X} cy={RIM_Y + 0.6} rx={TUB_HALF - 1.2} ry="2" fill={water} />
      <ellipse cx={TUB_X} cy={RIM_Y + 0.6} rx={(TUB_HALF - 2) * ripple} ry={1.3 * ripple} fill="none" stroke="#ffffff" strokeWidth="0.5" opacity={0.7 * ripple} />
      <ellipse cx={CLOTH_X} cy={RIM_Y + 0.8} rx={5 * dipSplash} ry={1.2 * dipSplash} fill="none" stroke="#ffffff" strokeWidth="0.5" opacity={0.7 * dipSplash} />
    </g>
  )
}

/** おけの まえの かべ。布の ひたった 下の ほうを かくす */
function TubFront() {
  const left = TUB_X - TUB_HALF
  const right = TUB_X + TUB_HALF
  const wood = '#b9824f'
  return (
    <g>
      <path d={`M${left} ${RIM_Y} Q${TUB_X} ${RIM_Y + 5.4} ${right} ${RIM_Y} L${right - 1.2} ${TUB_BOTTOM} H${left + 1.2} Z`} fill={wood} />
      <path d={`M${left + 0.6} ${RIM_Y + 4.2} H${right - 0.6} M${left + 1} ${TUB_BOTTOM - 2.6} H${right - 1}`} stroke={shade(wood, 0.3)} strokeWidth="0.9" fill="none" />
      <path d={`M${left} ${RIM_Y} Q${TUB_X} ${RIM_Y + 5.4} ${right} ${RIM_Y}`} fill="none" stroke={shade(wood, 0.18)} strokeWidth="1" />
    </g>
  )
}

/** かご から おちる 青い み。おけの 水面に ぽちゃん と はいって きえる */
function FallingBerries({ t, from }: SceneProps & { readonly from: readonly [number, number] }) {
  const surface = RIM_Y + 0.5
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const start = POUR + 0.35 + i * 0.1
        const p = span(t, start, start + 0.38)
        if (p <= 0 || p >= 1) return null
        const x = from[0] + 4 + i * 1.1 + p * 1.2
        const y = from[1] + 2 + (surface - from[1] - 2) * p * p
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="1.9" fill={BERRY} />
            <circle cx={x - 0.5} cy={y - 0.6} r="0.6" fill={BERRY_LIGHT} />
          </g>
        )
      })}
    </>
  )
}

/** 布を かかげた とき、ぽたぽた おちる 青い しずく */
function Drips({ t }: SceneProps) {
  const base = RAISE + 0.5
  return (
    <>
      {[0, 1, 2].map((i) => {
        const p = ((t - base - i * 0.22) % 0.66) / 0.66
        if (t < base || t > INK - 0.3 || p < 0) return null
        return <ellipse key={i} cx={CLOTH_X - 2.2 + i * 2.2} cy={HAND_HIGH + CLOTH_LEN + 1 + p * 14} rx="0.8" ry="1.2" fill={CLOTH_DEEP} opacity={1 - p * 0.6} />
      })}
    </>
  )
}

/** 気もち: 白い布を 見て こまる → ひたすたびに うれしく */
function faceAt(t: number): Expression {
  if (t < ARRIVE - 0.2) return 'normal'
  if (t < POUR + 1.4) return 'worried'
  if (t < DIP_AT + DIP_LEN) return 'normal'
  if (t < DIP_AT + DIP_LEN * 2) return 'smile'
  if (t < RAISE) return 'smile'
  return 'joy'
}

/** 染めやの 人 と、持ちもの(かご・布)。人は 1か所 で 描く */
function Dyer({ t }: SceneProps) {
  const walking = walk(t, { from: -26, to: PERSON_X, start: WALK, end: ARRIVE, build: 'adult', height: PERSON_H, armSwing: 14 })
  const place = { ...walking, y: GROUND }
  const hold = holdPose(place, 'chest', 12)
  const hang: Limb = { swing: 3, bend: 8 }
  const release = span(t, DROP, DROP + 0.3)
  const take = span(t, PICK, PICK + 0.4)
  const hy = t < PICK ? HAND_REST : handY(t)
  const holdLeft = hold.pose.leftArm ?? hang
  const holdRight = hold.pose.rightArm ?? hang
  const leftArm = mixLimb(mixLimb(holdLeft, hang, release), { to: [CLOTH_X - 1.6, hy] }, take)
  const rightArm = mixLimb(mixLimb(holdRight, hang, release), { to: [CLOTH_X + 1.6, hy] }, take)
  // かごを あける とき は かたむけ、ひたす とき は 少し まえかがみ
  const bow = 5 * span(t, POUR - 0.2, POUR + 0.4) * (1 - span(t, DROP, DROP + 0.4)) + 10 * span(t, PICK, UNFOLD)
  const pose = t < ARRIVE ? { ...walking.pose, ...hold.pose, torso: 4 } : { leftArm, rightArm, torso: bow, head: 6 * span(t, PICK, UNFOLD) }
  const tilt = 72 * span(t, POUR, POUR + 0.7, easeInOut) * (1 - span(t, POUR + 1.0, POUR + 1.5, easeInOut))
  const basketW = 12
  const basketHeld = t < DROP && (
    <Layer rotate={tilt} origin={hold.at}>
      <Basket x={hold.at[0]} y={hold.at[1]} width={basketW} items={tilt < 25 ? [BERRY, BERRY_LIGHT, BERRY, BERRY_LIGHT] : []} />
    </Layer>
  )
  // かごを おく: てから すとん と おちて、じめんに ちょこん
  const fall = span(t, DROP, DROP + 0.28)
  const basketRest = GROUND - basketW * 0.31
  const basketY = hold.at[1] + (basketRest - hold.at[1]) * fall * fall
  return (
    <>
      <Person {...place} look={LOOKS.woman} pose={pose} face={faceAt(t)} held={basketHeld || undefined} />
      {t >= DROP && <Basket x={hold.at[0] - 9 * fall} y={basketY} width={basketW} />}
      {t >= POUR && t < DROP && <FallingBerries t={t} from={hold.at} />}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const birdP = span(t, 5.2, 9.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Tub t={t} />
        <Dyer t={t} />
        <Cloth t={t} />
        <TubFront />
        <Drips t={t} />
        <Bird x={-6 + birdP * 120} y={14 + Math.sin(birdP * 6) * 2} t={t} flying facing="right" />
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
    { at: 0, label: '木が そだち、青い みが なる', sound: 'pop' },
    { at: WALK, label: '染めやの 人が かごを もって あるいてくる' },
    { at: POUR, label: 'みを おけに あける。しるが 青くなる', sound: 'pop' },
    { at: PICK, label: '白い 布を てに とる' },
    { at: DIP_AT, label: '布を なんども ひたす。だんだん こい青に' },
    { at: RAISE, label: '染まった 布を かかげて 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '染 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
