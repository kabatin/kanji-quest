/*
 * 質(しつ): 池に おのを おとした きこりに、めがみが 金と 銀の おのを 見せて「おとしたのは どっち?」と しつもん。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … 左がわ(金)の おの。1・2画目 が はの ふち、3画目 が おの の せ(あたま の うえ)、4画目 が え(にぎる ところ)
 *   5〜8画目   … 右がわ(銀)の おの。おなじ つくり
 *   9〜13画目  … めがみが もってきた たからばこ。9・10画目 が はこの わく、11〜13画目 が 3だんの 板の すじ
 *   14・15画目 … たからばこの 左右に ひらいた あし(水の なかに たつ)
 *
 * ながれ
 *   きこりが 池に あるいてくる → 水を のぞきこんだとき 手から おのが すべって ぽちゃん
 *   → こまって おろおろ → 池が ひかり、たからばこと いっしょに めがみが うかびあがる
 *   → 金と 銀の おのを りょうてに かかげて「おとしたのは どっち?」
 *   → きこりは なやんで、「どちらでも ありません」と 手を ふる → めがみが にっこり、きこりも えがお
 *   → ほね が ひかって、絵が うすくなり、字「質」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sweat, walk, type Expression, type LimbAngles, type Placement } from '../sceneFigures'

const CHAR = '質'

/** くぎり の時間(秒) */
const WALK_START = 0.3
const WALK_END = 1.8
/** おのが 手から はなれる */
const FALL = 2.7
/** おのが 水に おちる */
const SPLASH = 3.25
/** めがみが うかびあがる */
const RISE_START = 4.4
const RISE_END = 5.7
/** めがみが たずねる */
const ASK = 5.7
/** きこりが 手を ふって こたえる */
const ANSWER = 6.6
const SMILE = 7.4
const INK = 8.1
const DONE = 11.2
const DURATION = 12

/** きこりの 足もと(左の きし) */
const BANK_Y = 96
const WOODCUTTER_X = 9
const WOODCUTTER_HEIGHT = 56
/** めがみ の こし の x と 背 。りょうてが 金・銀の おの の え に とどく */
const GODDESS_X = 59
const GODDESS_Y = 86
const GODDESS_HEIGHT = 52
/** おの の え を にぎる ところ(4画目・8画目 の とちゅう) */
const GOLD_GRIP: readonly [number, number] = [40.6, 46]
const SILVER_GRIP: readonly [number, number] = [77.4, 44.4]
/** 池に はいって うかびあがる とき、下から のぼってくる きょり */
const RISE_DEPTH = 46
/** おのが おちる 場所(池の 左はし) */
const SPLASH_X = 27

const GOLD = { blade: '#ffd24a', shade: '#e8a91c', edge: '#fff2b0' }
const SILVER = { blade: '#d5dfe8', shade: '#9cacbb', edge: '#ffffff' }
const IRON = { blade: '#9aa3ad', shade: '#6f7983', edge: '#d9dee3' }

/** めがみの 見た目: 白い ふく と 金いろの かみ */
const GODDESS_LOOK = { ...LOOKS.woman, hairStyle: 'bob', hair: '#d9a441', top: '#ffffff', bottom: '#e1f0ff', bottomKind: 'skirt' } as const

/** めがみの 光の わ(あたまの うしろ) */
const HALO = <ellipse cx="0" cy="-1.28" rx="0.78" ry="0.2" fill="none" stroke="#ffd24a" strokeWidth="0.15" />

type Metal = typeof GOLD

/**
 * 字の おの(1〜4画目)と おなじ かたち の おの。え の たて線 が 4画目、はの ふち が 1・2画目、せ が 3画目。
 * 左がわ の 金の おの の ざひょう で 描き、右がわ は ずらして つかう。
 */
function AxeShape({ metal, handle }: { readonly metal: Metal; readonly handle: string }) {
  return (
    <>
      {/* え(4画目)。おしり は てで にぎる ところ より 下へ */}
      <path d="M40.6 24 L40.6 52" stroke={handle} strokeWidth="3.8" strokeLinecap="round" />
      {/* は(1・2画目): 左へ ひろがる ひろい は */}
      <path d="M43 12 Q40.5 18 28 22.4 Q28.6 36 19 50 Q36 45 41.4 41 Z" fill={metal.blade} stroke={metal.shade} strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M27.2 23 Q27.6 36 19.6 49" fill="none" stroke={metal.edge} strokeWidth="1.1" strokeLinecap="round" />
      {/* せ(3画目): おの の あたま */}
      <path d="M29 28.4 L52 25.4 Q53 25.4 52.8 27 L52.4 30.4 Q52.2 31.6 51 31.7 L30 33 Q28.8 33 28.8 31.8 Z" fill={metal.shade} />
      <path d="M30 29.4 L51 26.6" stroke={metal.edge} strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
    </>
  )
}

/** めがみが かかげる 金の おの と 銀の おの。うかぶ とき は めがみと いっしょ */
function HeldAxes({ t, dy }: { readonly t: number; readonly dy: number }) {
  const glow = 0.18 + 0.1 * wave(t, 1.1)
  return (
    <Layer y={dy}>
      <circle cx="31" cy="34" r="17" fill="#fff3b0" opacity={glow} />
      <AxeShape metal={GOLD} handle={PALETTE.bark} />
      <circle cx="68" cy="34" r="16" fill="#e8f6ff" opacity={glow} />
      <g transform="translate(77.4 -1.6) scale(0.92 1) translate(-40.6 0)">
        <AxeShape metal={SILVER} handle={PALETTE.bark} />
      </g>
    </Layer>
  )
}

/** 4つの とがりの きらめき */
function Glint({ x, y, size, show }: { readonly x: number; readonly y: number; readonly size: number; readonly show: number }) {
  if (show <= 0) return null
  const s = size * show
  return <path d={`M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s} Z`} fill="#ffffff" opacity={show} />
}

/** たからばこ(9〜15画目)。9・10画目 が わく、11〜13画目 が 板の すじ、14・15画目 が あし */
function TreasureChest({ dy }: { readonly dy: number }) {
  const wood = '#b07842'
  const lid = '#c98f55'
  const dark = '#5b3a22'
  return (
    <Layer y={dy}>
      <rect x="36" y="51.5" width="38" height="33" rx="2.4" fill={wood} />
      <path d="M36 54 Q36 51 39 51 L71 50.4 Q74 50.4 74 54 L74 60.8 L36 62.8 Z" fill={lid} />
      <Bone char={CHAR} n={11} color={dark} width={1.2} />
      <Bone char={CHAR} n={12} color={dark} width={1.2} />
      <Bone char={CHAR} n={13} color={dark} width={1.2} />
      <Bone char={CHAR} n={9} color="#8a5a2b" width={2.4} />
      <Bone char={CHAR} n={10} color="#8a5a2b" width={2.4} />
      {/* かぎ(金いろ) */}
      <rect x="52.6" y="58.6" width="5.6" height="6.4" rx="1.2" fill="#ffd24a" stroke="#e8a91c" strokeWidth="0.5" />
      <circle cx="55.4" cy="61.4" r="0.9" fill="#8a5a2b" />
      <Bone char={CHAR} n={14} color={dark} width={3.4} />
      <Bone char={CHAR} n={15} color={dark} width={3.4} />
    </Layer>
  )
}

/** きこりの 場所と かっこう */
type Woodcutter = Placement & { readonly face: Expression; readonly axeAngle: number }

function woodcutterAt(t: number): Woodcutter {
  const w = walk(t, { from: -16, to: WOODCUTTER_X, start: WALK_START, end: WALK_END, build: 'adult', height: WOODCUTTER_HEIGHT, armSwing: 16 })
  // 水を のぞきこむ(おのを おとす まで かがみ、そのあと こまって のぞく)
  const peek = span(t, WALK_END, WALK_END + 0.8, easeInOut) * (1 - span(t, 4.1, 4.6, easeInOut))
  const hold: LimbAngles = { swing: 42, bend: 60 }
  const reach: LimbAngles = { swing: 60, bend: 14 }
  const scratch: LimbAngles = { swing: 100, bend: 125 }
  const deny: LimbAngles = { swing: 82 + wave(t - ANSWER, 0.5) * 22, bend: 10 }
  const chest: LimbAngles = { swing: 28, bend: 120 }
  let arm = mixLimb(hold, reach, span(t, FALL, FALL + 0.25))
  arm = mixLimb(arm, scratch, span(t, 4.7, 5.2, easeInOut))
  arm = mixLimb(arm, deny, span(t, ANSWER - 0.2, ANSWER + 0.1))
  arm = mixLimb(arm, chest, span(t, SMILE - 0.3, SMILE + 0.3, easeInOut))
  const walking = t < WALK_END
  const leftArm = walking ? hold : arm
  const rightArm = walking ? (w.pose.rightArm ?? { swing: 0, bend: 8 }) : { swing: 6, bend: 10 }
  const pose = { ...w.pose, leftArm, rightArm, torso: walking ? 4 : peek * 24, head: walking ? 6 : peek * 14 - (t >= ANSWER ? 2 : 0) }
  let face: Expression = 'sad'
  if (t >= FALL) face = 'surprised'
  if (t >= SPLASH + 0.5) face = 'worried'
  if (t >= RISE_START + 0.3) face = 'surprised'
  if (t >= ASK + 0.3) face = 'normal'
  if (t >= SMILE) face = 'joy'
  // おのの かたむき: もって いる あいだ だけ(まえに かるく、のぞくと ふかく)
  const axeAngle = 22 + peek * 32
  return { ...w, y: BANK_Y, facing: 'right', pose, face, axeAngle }
}

/** きこりの もっている ふつうの おの。手を 原点、え が うえ、は が まえ(右) */
function HandAxe({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M0 4 L0 -15" stroke={PALETTE.bark} strokeWidth="1.9" strokeLinecap="round" />
      <path d="M0 -16.6 L7.6 -17.6 Q9.2 -12.8 7.4 -8.4 L0 -9.2 Z" fill={IRON.blade} stroke={IRON.shade} strokeWidth="0.4" strokeLinejoin="round" />
      <path d="M-2.6 -16.8 L0 -16.6 L0 -9 L-2.6 -9.4 Z" fill={IRON.shade} />
      <path d="M8.1 -16.4 Q9.4 -12.8 7.9 -9" fill="none" stroke={IRON.edge} strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** てから すべって 池に おちる おの。くるくる まわりながら */
function FallingAxe({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  const p = span(t, FALL, SPLASH)
  if (p <= 0 || p >= 1) return null
  const x = mix(t, FALL, SPLASH, from[0], SPLASH_X, easeOut)
  // おちる ほど はやくなる(はじめは ゆっくり)
  const y = from[1] + (BANK_Y - 0.5 - from[1]) * p * p
  return <HandAxe x={x} y={y} angle={22 + 32 + p * 330} />
}

/** ぽちゃん。水の わ と しぶき */
function Splash({ t }: SceneProps) {
  const p = span(t, SPLASH, SPLASH + 1.1)
  if (p <= 0 || p >= 1) return null
  const drops = [-1, -0.45, 0.2, 0.9].map((dir, i) => {
    const q = span(t, SPLASH, SPLASH + 0.55)
    return <circle key={i} cx={SPLASH_X + dir * 5 * q} cy={BANK_Y - 1 - Math.sin(q * Math.PI) * (6 + i * 1.3)} r={Math.max(0, 1.1 * (1 - q * 0.4))} fill={PALETTE.waterLight} opacity={1 - q} />
  })
  return (
    <>
      {[0, 0.28].map((lag) => {
        const q = Math.min(1, Math.max(0, (p - lag) / (1 - lag)))
        return <ellipse key={lag} cx={SPLASH_X} cy={BANK_Y - 0.5} rx={1 + q * 10} ry={0.3 + q * 2.1} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.9" opacity={(1 - q) * 0.95} />
      })}
      {drops}
    </>
  )
}

/** 池 ぜんぶ。みずぎわ の ちかく に 細い さざなみ */
function PondWater({ t, front }: { readonly t: number; readonly front: boolean }) {
  const shape = 'M17 96 Q19 90.2 34 89.8 L109 89.2 L109 109 L15 109 Q12 102 17 96 Z'
  if (!front) {
    return (
      <>
        <path d={shape} fill={PALETTE.water} />
        <path d="M17 96 Q19 90.2 34 89.8 L109 89.2" fill="none" stroke={PALETTE.waterDark} strokeWidth="1.1" strokeLinecap="round" />
        {[
          [44, 95, 8],
          [78, 99, 10],
          [26, 103, 7],
          [94, 94, 7],
        ].map(([x, y, w], i) => (
          <path key={i} d={`M${x + wave(t, 3.2, i) * 1.6} ${y} q${w / 4} -1.3 ${w / 2} 0 t${w / 2} 0`} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round" opacity="0.85" />
        ))}
      </>
    )
  }
  // はこの あし を 水の なかに 見せる、うすい 水の まく
  return <path d={shape} fill={PALETTE.water} opacity="0.5" />
}

/** 池の ひかり(めがみが うかぶ まえ)。ひろがる わ と ひかりの つぶ */
function PondGlow({ t }: SceneProps) {
  const show = during(t, RISE_START - 0.5, RISE_END + 0.5, 0.35)
  if (show <= 0) return null
  const grow = span(t, RISE_START - 0.5, RISE_END)
  return (
    <g opacity={show}>
      <ellipse cx={GODDESS_X} cy="94" rx={14 + grow * 30} ry={3 + grow * 5} fill="#fff3b0" opacity="0.35" />
      <ellipse cx={GODDESS_X} cy="94" rx={6 + grow * 22} ry={1.4 + grow * 3.4} fill="none" stroke="#ffffff" strokeWidth="1" opacity={1 - grow * 0.6} />
      {[0, 1, 2, 3, 4].map((i) => {
        const q = (grow * 1.6 + i * 0.2) % 1
        return <circle key={i} cx={GODDESS_X - 18 + i * 9 + Math.sin(q * 6 + i) * 2} cy={92 - q * 26} r={0.9 + (1 - q) * 0.8} fill="#ffffff" opacity={1 - q} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06

  const cutter = woodcutterAt(t)
  const { axeAngle, face, ...cutterPlace } = cutter
  const hand = personRig(cutterPlace).world.arms.left.end
  const cutterHead = personRig(cutterPlace).world.head
  // おのが てを はなれる しゅんかん の ばしょ
  const releaseHand = personRig(woodcutterAt(FALL)).world.arms.left.end

  // めがみ: 池から うかびあがる
  const rise = span(t, RISE_START, RISE_END, easeOut)
  const dy = (1 - rise) * RISE_DEPTH
  const float = rise >= 1 ? wave(t, 2.6) * 0.5 : 0
  const goddessFace: Expression = t < ASK + 0.2 ? 'normal' : t < SMILE ? 'normal' : 'smile'
  const goddess: Placement = {
    x: GODDESS_X,
    y: GODDESS_Y + dy + float,
    facing: 'front',
    build: 'adult',
    height: GODDESS_HEIGHT,
    pose: { rightArm: { to: [GOLD_GRIP[0], GOLD_GRIP[1] + dy + float] }, leftArm: { to: [SILVER_GRIP[0], SILVER_GRIP[1] + dy + float] } },
  }
  const showGoddess = t >= RISE_START - 0.1

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 9]} clouds={[]} tufts={[3, 12]} ground={92} />
        <PondWater t={t} front={false} />
        <PondGlow t={t} />

        {showGoddess && (
          <>
            <HeldAxes t={t} dy={dy + float} />
            <Person
              {...goddess}
              look={GODDESS_LOOK}
              face={goddessFace}
              gaze={-0.9}
              headwear={HALO}
            />
            <TreasureChest dy={dy + float} />
            <Glint x={30} y={36} size={3.2} show={Math.max(0, wave(t, 1.3)) * span(t, RISE_END, RISE_END + 0.4)} />
            <Glint x={68} y={36} size={2.8} show={Math.max(0, wave(t, 1.3, 0.35)) * span(t, RISE_END, RISE_END + 0.4)} />
            <Glint x={66} y={59} size={2.4} show={Math.max(0, wave(t, 1.7, 0.6)) * during(t, SMILE - 0.4, INK, 0.3)} />
            <Question x={56.5} y={14} show={during(t, ASK, ANSWER + 0.2, 0.25)} t={t} size={7} />
          </>
        )}

        <PondWater t={t} front />

        <Person {...cutterPlace} look={{ ...LOOKS.man, top: CLOTHES.red.top }} face={face} />
        {t < FALL && <HandAxe x={hand[0]} y={hand[1]} angle={axeAngle} />}
        <FallingAxe t={t} from={releaseHand} />
        <Splash t={t} />
        <Sweat t={t} x={cutterHead[0] - 7} y={cutterHead[1] - 5} show={during(t, SPLASH + 0.5, RISE_START + 0.2, 0.2)} />
        <Question x={cutterHead[0] + 6} y={cutterHead[1] - 11} show={during(t, ASK + 0.5, ANSWER, 0.2)} t={t} size={6} />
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
    { at: 0, label: '池の ほとりに きこりが やってくる', sound: 'pop' },
    { at: FALL, label: '手から おのが すべって ぽちゃん', sound: 'pop' },
    { at: RISE_START, label: '池が ひかり、めがみが うかびあがる' },
    { at: ASK, label: '金と 銀の おの。「おとしたのは どっち?」', sound: 'pop' },
    { at: ANSWER, label: 'きこりは 手を ふって こたえる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '質 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
