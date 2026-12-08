/*
 * 肥(こえる・ひりょう): ひりょうを もらった かぼちゃが、まるまる ふとって、つるも くるくる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(月) … ひりょうを まく 農家の人の からだ(あたま から あし)と、まえに のばした うで
 *                    (「月」は からだ・にくの しるし。字の 画とは だいたい 同じ 場所)
 *   5画目(囗)   … かぼちゃの つるが くるっと まいた 先の わっか(うえの ほう)
 *   6画目(丨)   … かぼちゃの へた と、のびる つる
 *   7画目(一)   … かぼちゃの てっぺん(つる が おりてくる ところ)
 *   8画目(乚)   … まるく ふとった かぼちゃの ひだりがわ と した(まるい おなか)
 *
 * ながれ
 *   畑に 小さな かぼちゃ。農家の人が こまった かお で ながめる
 *   → バケツの ひりょう を すくって、かぼちゃの もとへ ぱらぱら
 *   → かぼちゃが ぐんぐん ふくらみ、つるが くるくる のびる → 農家の人 は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「肥」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Bucket, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, type Expression, type Placement } from '../sceneFigures'

const CHAR = '肥'

/** くぎり の時間(秒) */
const APPEAR = 0.9
/** バケツ の ひりょう を すくう */
const DIP = 2.6
/** かぼちゃの もとへ ぱらぱら まく */
const POUR = 3.7
const POUR_END = 6.0
/** かぼちゃが ふくらむ */
const GROW = 4.4
const GROW_END = 7.0
const INK = 7.8
const DONE = 10.6
const DURATION = 11.3

const GROUND = 95
/** 農家の人の こし の x。からだ が 1〜4画目の あたりに 立つ */
const FARMER_X = 33
const FARMER_HEIGHT = 58

/** かぼちゃ(8画目の まるい おなか): まんなか と 半径 */
const PUMPKIN_X = 74.5
const PUMPKIN_BOTTOM = 91
const PUMPKIN_RX = 20.5
const PUMPKIN_RY = 20
/** へた の x(6画目)と、へた の 付け根 の y(7画目) */
const STEM_X = 71.6
const STEM_Y = 51.4

const BUCKET_X = 47.5
const BUCKET_Y = 91.5
/** バケツ の ふち(ひりょう に 手を 入れる ところ) */
const BUCKET_MOUTH: readonly [number, number] = [BUCKET_X, 84]
/** ひりょう を まく 手 の 場所(かぼちゃの もと の 少し 上) */
const SPRINKLE: readonly [number, number] = [58, 75]

const FERTILIZER = '#7a5436'
const FERTILIZER_LIGHT = '#a07048'
const PUMPKIN = '#f08a24'
const PUMPKIN_LIGHT = '#f7a94a'
const PUMPKIN_DARK = '#d9701a'

/** 農家の人の 場所と かっこう。ひりょうを まく うで は てまえ(左うで) */
function farmerAt(t: number): Placement & { readonly face: Expression } {
  const dip = span(t, DIP, DIP + 0.7, easeInOut)
  const lift = span(t, DIP + 0.7, POUR, easeInOut)
  const wiggle = wave(t, 0.42)
  const sprinkle = { to: [SPRINKLE[0] + wiggle * 1.5, SPRINKLE[1] + wiggle * 1.2] as const }
  const toBucket = mixLimb({ swing: 6, bend: 10 }, { to: BUCKET_MOUTH }, dip)
  const arm = t < DIP + 0.7 ? toBucket : mixLimb({ to: BUCKET_MOUTH }, sprinkle, lift)
  const back = span(t, POUR_END, POUR_END + 0.6, easeInOut)
  const leftArm = back > 0 ? mixLimb(sprinkle, { swing: 8, bend: 12 }, back) : arm
  // こまって いる ときは うつむいて 首を ふる。うれしい ときは 顔を あげる
  const worry = 1 - span(t, DIP - 0.3, DIP + 0.2)
  const joy = span(t, GROW_END - 1.2, GROW_END - 0.6)
  const head = worry * (6 + wave(t, 1.3) * 5) - joy * 6
  const bend = dip * (1 - lift) * 16 + lift * 6 * (1 - back)
  const face: Expression = t < DIP ? 'worried' : t < GROW + 1.2 ? 'normal' : t < GROW_END - 0.9 ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - GROW_END, 0.5)) * 2.2 * during(t, GROW_END - 0.9, INK + 0.4, 0.15)
  return {
    x: FARMER_X,
    y: GROUND,
    facing: 'right',
    lift: hop,
    pose: { leftArm, rightArm: { swing: 6, bend: 10 }, torso: bend, head },
    face,
  }
}

/** バケツ の ひりょう(土色の つぶ)。バケツは 手の とどく ところ に 置く */
function FertilizerBucket({ t }: SceneProps) {
  const pop = span(t, 0.3, 0.8, backOut)
  return (
    <Layer scale={pop} origin={[BUCKET_X, GROUND]}>
      <Bucket x={BUCKET_X} y={BUCKET_Y} width={9} />
      <ellipse cx={BUCKET_X} cy={BUCKET_MOUTH[1] + 0.7} rx="4" ry="1.2" fill={FERTILIZER} />
      <circle cx={BUCKET_X - 1.2} cy={BUCKET_MOUTH[1]} r="0.9" fill={FERTILIZER_LIGHT} />
      <circle cx={BUCKET_X + 1.4} cy={BUCKET_MOUTH[1] - 0.2} r="0.8" fill={FERTILIZER_LIGHT} />
    </Layer>
  )
}

/** ぱらぱら おちる ひりょう。手から じめん へ。おちたら 土の やま に なる */
function Granules({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const falling = during(t, POUR, POUR_END, 0.15)
  const heap = span(t, POUR + 0.5, POUR_END + 0.3, easeOut)
  const floor = GROUND - 2.4
  return (
    <>
      {heap > 0 && <ellipse cx={SPRINKLE[0] + 6} cy={floor + 0.4} rx={9 * heap} ry={1.9 * heap} fill={FERTILIZER} />}
      {falling > 0 &&
        [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const p = (((t - POUR) * 1.7 + i / 8) % 1 + 1) % 1
          const x = hand[0] + 1.5 + (i % 4) * 1.6 + p * (3 + (i % 3) * 2.4)
          const y = hand[1] + (floor - hand[1]) * p * p
          return <circle key={i} cx={x} cy={y} r={0.9 + (i % 2) * 0.35} fill={i % 2 ? FERTILIZER : FERTILIZER_LIGHT} opacity={falling} />
        })}
    </>
  )
}

/** かぼちゃ。ひりょうで ぐんぐん まるまる ふくらむ(からだ が まるまる) */
function Pumpkin({ t }: SceneProps) {
  const grow = span(t, GROW, GROW_END, backOut)
  const size = 0.4 + 0.6 * Math.min(1.04, Math.max(0, grow))
  const round = Math.max(0, size)
  const quiver = Math.sin(span(t, GROW, GROW_END) * Math.PI) * wave(t, 0.28) * 0.02
  return (
    <>
      <ellipse cx={PUMPKIN_X} cy={PUMPKIN_BOTTOM + 0.5} rx={PUMPKIN_RX * (0.4 + 0.6 * Math.min(1, grow)) * 1.05} ry="2.8" fill="#000000" opacity="0.12" />
      <Layer scaleX={round + quiver} scaleY={round - quiver} origin={[PUMPKIN_X, PUMPKIN_BOTTOM]}>
        <ellipse cx={PUMPKIN_X} cy={PUMPKIN_BOTTOM - PUMPKIN_RY} rx={PUMPKIN_RX} ry={PUMPKIN_RY - 0.5} fill={PUMPKIN_DARK} />
        <ellipse cx={PUMPKIN_X - 11} cy={PUMPKIN_BOTTOM - PUMPKIN_RY} rx="9.6" ry={PUMPKIN_RY - 1} fill={PUMPKIN} />
        <ellipse cx={PUMPKIN_X + 11} cy={PUMPKIN_BOTTOM - PUMPKIN_RY} rx="9.6" ry={PUMPKIN_RY - 1} fill={PUMPKIN} />
        <ellipse cx={PUMPKIN_X} cy={PUMPKIN_BOTTOM - PUMPKIN_RY} rx="10" ry={PUMPKIN_RY} fill={PUMPKIN_LIGHT} />
        <path d={`M${PUMPKIN_X - 5.5} ${PUMPKIN_BOTTOM - 36} Q${PUMPKIN_X - 8.5} ${PUMPKIN_BOTTOM - 20} ${PUMPKIN_X - 5.5} ${PUMPKIN_BOTTOM - 4}`} fill="none" stroke={PUMPKIN} strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
        <path d={`M${PUMPKIN_X + 5.8} ${PUMPKIN_BOTTOM - 36} Q${PUMPKIN_X + 8.8} ${PUMPKIN_BOTTOM - 20} ${PUMPKIN_X + 5.8} ${PUMPKIN_BOTTOM - 4}`} fill="none" stroke={PUMPKIN} strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
        <ellipse cx={PUMPKIN_X - 7} cy={PUMPKIN_BOTTOM - 29} rx="3.2" ry="5" fill="#ffffff" opacity="0.28" transform={`rotate(24 ${PUMPKIN_X - 7} ${PUMPKIN_BOTTOM - 29})`} />
        {/* へた(6画目の すぐ 下) */}
        <path d={`M${STEM_X - 2.2} ${STEM_Y + 1.6} Q${STEM_X} ${STEM_Y - 1.8} ${STEM_X + 2.4} ${STEM_Y + 1.6} Z`} fill={PALETTE.leafDark} />
      </Layer>
    </>
  )
}

/** つる。かぼちゃの へた から のびて、くるくる まく。先ほど おそく のびる */
function Vine({ t }: SceneProps) {
  const reach = span(t, GROW + 0.3, GROW_END + 0.2, easeOut)
  const grow = 0.16 + 0.84 * reach
  const sway = wave(t, 3.2) * 0.8
  // 小さい とき は ぐったり、のびる と ぴん
  const perk = 0.55 + 0.45 * span(t, GROW + 0.2, GROW_END - 0.4, easeOut)
  // へた は かぼちゃの てっぺん に ついて あがる(ちいさい ときは ひくい)
  const size = 0.4 + 0.6 * Math.min(1.04, Math.max(0, span(t, GROW, GROW_END, backOut)))
  const lower = (1 - size) * 2 * PUMPKIN_RY
  const leaves = Math.max(0, span(t, GROW + 1, GROW_END - 0.3, backOut))
  const leaf = 'M0 0 Q5.5 -7.5 13 -1.5 Q7.5 6 0 0 Z'
  return (
    <Layer y={lower}>
      <path
        d={`M${STEM_X} ${STEM_Y + 1} C${STEM_X} 40 ${STEM_X - 2.6} 30 ${STEM_X + 4.4} 26.2 C${STEM_X + 12} 22 ${STEM_X + 20.4} 26.6 ${STEM_X + 18.4} 33.6 C${STEM_X + 16.4} 39.6 ${STEM_X + 9.6} 37.6 ${STEM_X + 11} 33`}
        pathLength={1}
        strokeDasharray={`${grow} 2`}
        fill="none"
        stroke={PALETTE.leafDark}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Layer x={STEM_X - 1} y={41} scale={perk * leaves} rotate={-150 + sway * 4} origin={[0, 0]}>
        <path d={leaf} fill={PALETTE.leaf} />
        <path d="M0.8 -0.4 Q6 -2.4 11 -1.2" fill="none" stroke={PALETTE.leafDark} strokeWidth="0.7" strokeLinecap="round" />
      </Layer>
      <Layer x={STEM_X + 1} y={44} scale={perk * Math.max(0, span(t, GROW + 1.4, GROW_END, backOut))} rotate={-20 + sway * 3} origin={[0, 0]}>
        <path d={leaf} fill={PALETTE.leafLight} />
        <path d="M0.8 -0.4 Q6 -2.4 11 -1.2" fill="none" stroke={PALETTE.leafDark} strokeWidth="0.7" strokeLinecap="round" />
      </Layer>
    </Layer>
  )
}

/** 小さな かぼちゃ の おともに、ちょうちょ…の かわりに 小鳥が よこぎる */
function Songbird({ t }: SceneProps) {
  const p = span(t, GROW_END - 0.4, INK + 0.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 58} y={14 + Math.sin(p * Math.PI * 2) * 2.4} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const farmer = farmerAt(t)
  const rig = personRig(farmer)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const pop = span(t, 0.3, APPEAR, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <FertilizerBucket t={t} />
        <Granules t={t} hand={hand} />
        <Pumpkin t={t} />
        <Vine t={t} />
        <Layer scale={Math.max(0, pop)} origin={[FARMER_X, GROUND]}>
          <Person {...farmer} build="adult" height={FARMER_HEIGHT} look={{ ...LOOKS.man, hat: 'straw' }} gaze={0} />
          <Sigh x={head[0] + 4} y={head[1] + 4} p={span(t, 1.2, 2.3, easeOut)} show={during(t, 1.2, 2.3, 0.2)} dir={1} />
        </Layer>
        <Songbird t={t} />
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
    { at: 0, label: '畑に 小さな かぼちゃ', sound: 'pop' },
    { at: APPEAR, label: '農家の人は ちょっと しんぱい' },
    { at: DIP, label: 'バケツの ひりょう を すくう', sound: 'pop' },
    { at: POUR, label: 'ひりょう を ぱらぱら' },
    { at: GROW, label: 'かぼちゃが まるまる、つるも くるくる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '肥 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
