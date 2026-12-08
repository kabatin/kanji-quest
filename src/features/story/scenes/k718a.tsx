/*
 * 熊(くま): 大きな くまが 4本の 足で のっしのっし。 はちみつの においに さそわれて あるいてくる。
 *
 * ほね(画と絵の対応)
 *   1〜10画目(能) … くまの からだ。ひだりの たてぼう・よこ線 は せなかの よこ、みぎの 四角 は あたま と おなか
 *   11〜14画目(灬) … くまの 4本の 足。ちょうど 4本の 足 の さきの 場所に ある
 *
 * ながれ
 *   森が できて、木の はちの巣に はちが とんでいる → おなかを すかせた くまが、のっしのっし あるいてくる
 *   → 足を とめて、はなを うえに むけて くんくん → はちみつが ぽとり。 くまは にっこり
 *   → 4本の 足が ほね として ひかり、絵が うすくなって 字「熊」が のこる
 *
 * くま は 共通部品に ないので、この 場面の 中で 小さな 関数に して 描く(足は 地面の 足あとから すべらない)。
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, Notice, PALETTE, Tree } from '../sceneFigures'

const CHAR = '熊'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const STOP = 5.0
/** はなを うえに むけて くんくん */
const SNIFF = 5.0
const NOTICE = 5.1
const DRIP = 5.9
const LAND = 6.5
const JOY = 6.7
const INK = 7.6
const DONE = 10.8
const DURATION = 11.6

/** 地面(足の うらの y) */
const GROUND = 97
/** くまが とまった とき の 足の x(4本の 点 の 場所)。ぜんぶ ここに おちつく */
const START_OFF = -112

/** くまの いろ */
const FUR = '#7a5238'
const FUR_FAR = '#5e3f2b'
const FUR_BELLY = '#8d6244'
const MUZZLE = '#e2bd92'
const NOSE = '#3a2a22'

/** 足 1本の きまり。hip = つけね の x、phase = とまった とき の 歩きの 進み(0〜1) */
interface Leg {
  readonly hip: number
  readonly phase: number
  readonly far: boolean
}
// 4本の足の さきが、とまった とき 21・42・64・88 に なるように きめてある
const LEGS: readonly Leg[] = [
  { hip: 35, phase: 0.12, far: true },
  { hip: 74, phase: 0.62, far: true },
  { hip: 31, phase: 0.62, far: false },
  { hip: 81, phase: 0.12, far: false },
]
/** 足が 地面に ついて うしろへ さがる ひろさ(半分)・歩きの 1回ぶん の みちのり・うちの ふみこむ ぶん */
const AMP = 11
const CYCLE = 34
const STANCE = 22
const LIFT = 4
const HIP_Y = 75
const FOOT_Y = GROUND - 5

/** 足の さき の ずれ(s)と もちあがり(lift)。地面に ついている あいだ は、からだが すすんだ ぶん だけ うしろへ さがる */
function stepOf(off: number, leg: Leg) {
  const c = (((off / CYCLE + leg.phase) % 1) + 1) % 1
  const stanceEnd = STANCE / CYCLE
  if (c < stanceEnd) return { s: AMP - c * CYCLE, lift: 0 }
  const q = (c - stanceEnd) / (1 - stanceEnd)
  return { s: -AMP + 2 * AMP * (q * q * (3 - 2 * q)), lift: Math.sin(q * Math.PI) * LIFT }
}

function BearLeg({ off, leg }: { readonly off: number; readonly leg: Leg }) {
  const { s, lift } = stepOf(off, leg)
  const color = leg.far ? FUR_FAR : FUR
  const fx = leg.hip + s
  const fy = FOOT_Y - lift
  return (
    <>
      <path d={`M${leg.hip} ${HIP_Y} L${fx.toFixed(2)} ${(fy - 1).toFixed(2)}`} stroke={color} strokeWidth="10" strokeLinecap="round" fill="none" />
      <ellipse cx={(fx + 1.2).toFixed(2)} cy={(fy + 0.2).toFixed(2)} rx="6.4" ry="4.8" fill={color} />
    </>
  )
}

type Mood = 'plain' | 'sniff' | 'joy'

/** あたま。じく(くび の つけね)で かたむく。angle は マイナスで うえむき */
function BearHead({ angle, mood, t }: { readonly angle: number; readonly mood: Mood; readonly t: number }) {
  const nostril = mood === 'sniff' ? wave(t, 0.3) * 0.5 : 0
  return (
    <Layer rotate={angle} origin={[86, 64]}>
      <circle cx="87.5" cy="53.5" r="3.8" fill={FUR_FAR} />
      <circle cx="87.5" cy="53.5" r="1.9" fill="#c98f6c" />
      <circle cx="95" cy="62" r="10" fill={FUR} />
      <ellipse cx="100.6" cy="65.5" rx="6.2" ry="5.2" fill={MUZZLE} />
      <ellipse cx={104 + nostril * 0.4} cy="63.2" rx="2.4" ry="1.8" fill={NOSE} />
      <ellipse cx="94.5" cy="66.5" rx="2.4" ry="1.5" fill="#e8908a" opacity="0.55" />
      {mood === 'joy' ? (
        <>
          <path d="M94.8 59.8 q1.9 -2.5 3.8 0" fill="none" stroke={NOSE} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M96.6 69.2 q3 4.2 5.8 0 Z" fill="#5a2a2a" />
          <ellipse cx="99.6" cy="71.2" rx="1.9" ry="1.1" fill="#ec8a94" />
        </>
      ) : (
        <>
          <circle cx="97.4" cy="59.4" r="1.3" fill={NOSE} />
          <path d={mood === 'sniff' ? 'M97.4 69 q2.4 1.2 4.4 0' : 'M97.4 69.4 q2.4 0.8 4.4 -0.4'} fill="none" stroke={NOSE} strokeWidth="0.9" strokeLinecap="round" />
        </>
      )}
    </Layer>
  )
}

/** くま ぜんたい。off は とまった 場所から の ずれ(マイナスで ひだり) */
function Bear({ t, off, angle, mood }: { readonly t: number; readonly off: number; readonly angle: number; readonly mood: Mood }) {
  // のっし のっし: 体が 1歩ごとに 少し しずむ。とまると なくなる
  const bob = off < 0 ? Math.abs(Math.sin((off / CYCLE) * Math.PI * 2 + 0.6)) * -1.1 : 0
  const breath = off >= 0 ? wave(t, 1.6) * 0.5 : 0
  return (
    <>
      <ellipse cx={55 + off} cy={GROUND + 0.8} rx="43" ry="3.2" fill="#000000" opacity="0.12" />
      <Layer x={off} y={bob + breath}>
        {LEGS.filter((l) => l.far).map((l) => (
          <BearLeg key={`far${l.hip}`} off={off} leg={l} />
        ))}
        <circle cx="17.5" cy="62" r="4.6" fill={FUR} />
        <ellipse cx="54" cy="66" rx="38" ry="19.5" fill={FUR} />
        <ellipse cx="72" cy="58" rx="20" ry="16" fill={FUR} />
        <ellipse cx="50" cy="78" rx="26" ry="7" fill={FUR_BELLY} opacity="0.55" />
        {LEGS.filter((l) => !l.far).map((l) => (
          <BearLeg key={`near${l.hip}`} off={off} leg={l} />
        ))}
        <BearHead angle={angle} mood={mood} t={t} />
      </Layer>
    </>
  )
}

/** はちの巣の ある 木(みぎはし)。はち が まわりを とんでいる */
function HiveTree({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const sway = wave(t, 3.2) * 1.0
  const bees = span(t, 0.5, 0.9)
  return (
    <>
      <Layer scaleY={grow} origin={[108, GROUND]}>
        <rect x="103" y="30" width="9" height="68" rx="3" fill={PALETTE.bark} />
        <path d="M104 33 Q99 28 96 28" fill="none" stroke={PALETTE.bark} strokeWidth="2.6" strokeLinecap="round" />
      </Layer>
      <Canopy x={108} y={12} r={24} grow={span(t, 0.2, 0.9)} sway={sway} />
      <Layer opacity={span(t, 0.4, 0.8)}>
        {/* はちの巣: 枝から ぶらさがる */}
        <path d="M97 28 L97 31" stroke="#6b4a2e" strokeWidth="0.8" />
        <ellipse cx="97" cy="37" rx="6.2" ry="7.6" fill="#e6b84a" />
        <path d="M91.4 35.5 q5.6 2.2 11.2 0 M91.6 39.5 q5.4 2.2 10.8 0 M93 43 q4 1.4 8 0" fill="none" stroke="#c4912e" strokeWidth="0.9" strokeLinecap="round" />
        <ellipse cx="97" cy="44" rx="1.8" ry="1.2" fill="#3a2a22" />
      </Layer>
      {[0, 1, 2].map((i) => {
        const a = t * 3.1 + i * 2.1
        const x = 97 + Math.cos(a) * (9 + i * 2.4)
        const y = 37 + Math.sin(a * 1.3) * (6 + i)
        return (
          <g key={i} opacity={bees} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
            <ellipse cx="-1.4" cy="-1.6" rx="1.7" ry={0.7 + Math.abs(wave(t, 0.12 + i * 0.01)) * 0.9} fill="#ffffff" opacity="0.85" />
            <ellipse cx="0" cy="0" rx="2.2" ry="1.5" fill="#f2c230" />
            <path d="M-0.4 -1.4 v2.8 M1 -1.3 v2.6" stroke="#3a2a22" strokeWidth="0.7" />
          </g>
        )
      })}
    </>
  )
}

/** はちみつの においが ふわ〜っと はなに とどく */
function Smell({ t }: SceneProps) {
  const show = during(t, NOTICE, DRIP + 0.4, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#e6a82e" strokeWidth="0.9" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = (t * 0.8 + i / 3) % 1
        const x = 98 + p * 8 + Math.sin(p * 9) * 1.2
        const y = 44 + p * 10
        return <path key={i} d={`M${(x - 1.8).toFixed(2)} ${y.toFixed(2)} q0.9 -1.3 1.8 0 t1.8 0`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** はちの巣から はちみつが ぽとり。はなの さきに おちる */
function HoneyDrop({ t }: SceneProps) {
  const p = span(t, DRIP, LAND)
  if (p <= 0 || p >= 1) return null
  const stretch = Math.min(1, p * 5)
  const y = 45 + p * p * 11
  return (
    <path d={`M103 ${(y - 2.2 * stretch).toFixed(2)} q1.5 2.4 0 3.6 q-1.5 -1.2 0 -3.6 Z`} fill="#f0b23a" stroke="#c4912e" strokeWidth="0.4" />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  // あるく: はじめは すこし はやく、とまる まえに ゆっくり
  const walkP = span(t, WALK_FROM, STOP)
  const off = START_OFF * (1 - (0.55 * walkP + 0.45 * easeOut(walkP)))
  const walking = t < STOP
  // あたま: あるく あいだは すこし うつむき、においに きづくと うえを むく、にっこりで すこし もどす
  const nod = walking ? Math.abs(wave(t, 1.3)) * 3 : 0
  const angle = mix(t, SNIFF - 0.5, SNIFF + 0.4, 6, -26, easeOut) + (t < SNIFF ? nod : 0) + mix(t, JOY, JOY + 0.4, 0, 8)
  const mood: Mood = t >= JOY ? 'joy' : t >= SNIFF ? 'sniff' : 'plain'
  const bounce = Math.sin(span(t, JOY, JOY + 0.5) * Math.PI) * 1.2
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree x={9} y={95} height={62} grow={span(t, 0, 0.7)} sway={wave(t, 3.4) * 1.2} />
        <HiveTree t={t} />
        <Bird x={mix(t, 1.8, 3.4, 30, -14)} y={mix(t, 1.8, 3.4, 30, 8, easeOut)} t={t} flying facing="left" />
        <Layer y={-bounce}>
          <Bear t={t} off={off} angle={angle} mood={mood} />
        </Layer>
        <Smell t={t} />
        <HoneyDrop t={t} />
        <Notice x={92} y={52} r={4} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
        <Hearts t={t} x={99} y={48} show={during(t, LAND + 0.3, INK, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '森が できて、はちが とぶ', sound: 'pop' },
    { at: WALK_FROM, label: '大きな くまが 4本の 足で のっしのっし' },
    { at: SNIFF, label: 'はちみつの においに くんくん', sound: 'pop' },
    { at: LAND, label: 'はちみつが ぽとり。にっこり' },
    { at: INK, label: '足が ほね に なり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '熊 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
