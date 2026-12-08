/*
 * 械(かい): 木の からくり人形。はぐるまを くみあわせて ぜんまいを まくと、うごきだす。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 人形の うで(みき に よこぎる ぼう。ぜんまいが まわると ぎっこん ぎっこん ゆれる)
 *   2画目(丨)  … 人形の からだ(木の はしら)。てっぺんに あたま
 *   3・4画目   … 人形の はしらを ささえる 木の ななめの ぼう
 *   5〜8画目   … はこ の 中 の はぐるま と ぜんまい の あたり(5=うえの よこ、6=まんなか、7・8=たて)
 *   9・10・11画目 … 子が まく ぜんまい の ぐるぐる (だいたい おなじ むき・おなじ あたり)
 *
 * ながれ
 *   木の 人形が たつ → 子が はこ を かかえて やってくる → 人形が うごかない ので こまる
 *   → はぐるまを 1つずつ はめこむ → ぜんまいを ぐるぐる まく(ぐっと 力 を 入れる)
 *   → はぐるまが まわり 人形の うで と あたまが うごく → 子は おおよろこび
 *   → ほね が ひかって、絵が うすくなり、字「械」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, walk, type Expression } from '../sceneFigures'

const CHAR = '械'

/** くぎり の時間(秒) */
const WALK = 0.8
const ARRIVE = 2.0
/** はぐるま を 1つずつ はめる */
const GEAR_BIG = 2.4
const GEAR_SMALL = 2.9
const GEAR_LOW = 3.4
/** ぜんまいを まく */
const WIND = 4.1
const WIND_END = 5.7
const INK = 6.8
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const CHILD_X = 99.5
const CHILD_HEIGHT = 44

/** ぜんまいの じく */
const KEY_AT: readonly [number, number] = [90.6, 66]
const KEY_LEN = 4.2

const WOOD_LIGHT = '#e3b980'
const WOOD_MID = '#c99a5c'
const BRASS = '#eab94d'
const BRASS_DARK = '#c4902c'
const STEEL = '#a9bccb'
const STEEL_DARK = '#7f96a8'

/** はぐるま の かたち(はを ぐるっと ならべた 多角形) */
function gearPath(r: number, teeth: number): string {
  const tooth = r * 0.22
  const step = (Math.PI * 2) / teeth
  const points: string[] = []
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step
    // はの ねもと(ひろい)→ さき(せまい)
    for (const [da, rr] of [[-0.3, r], [-0.17, r + tooth], [0.17, r + tooth], [0.3, r]] as const) {
      const ang = a + da * step * 1.6
      points.push(`${(Math.cos(ang) * rr).toFixed(2)} ${(Math.sin(ang) * rr).toFixed(2)}`)
    }
  }
  return `M${points.join(' L')} Z`
}

const GEAR_PATHS = { big: gearPath(11, 10), small: gearPath(7.4, 8), low: gearPath(5.6, 6) }

interface GearProps {
  readonly cx: number
  readonly cy: number
  readonly r: number
  readonly shape: keyof typeof GEAR_PATHS
  /** まわった 角度(度) */
  readonly angle: number
  /** はめこみ の いきおい(0 で なし、1 で はまった) */
  readonly drop: number
  readonly color: string
  readonly dark: string
}

function Gear({ cx, cy, r, shape, angle, drop, color, dark }: GearProps) {
  if (drop <= 0) return null
  const fall = (1 - Math.min(1, drop)) * -36
  return (
    <Layer y={fall} opacity={Math.min(1, drop * 3)}>
      <g transform={`translate(${cx} ${cy}) rotate(${angle})`}>
        <path d={GEAR_PATHS[shape]} fill={color} stroke={dark} strokeWidth="0.5" strokeLinejoin="round" />
        <circle r={r * 0.62} fill="none" stroke={dark} strokeWidth="0.8" opacity="0.7" />
        {[0, 90, 180, 270].map((deg) => (
          <line key={deg} x1="0" y1="0" x2={Math.cos((deg * Math.PI) / 180) * r * 0.62} y2={Math.sin((deg * Math.PI) / 180) * r * 0.62} stroke={dark} strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
        ))}
        <circle r={r * 0.2} fill={dark} />
      </g>
    </Layer>
  )
}

/** はぐるま が まわる 角度。ぜんまいを まいている あいだ 力が かかり、そのあとも ゆっくり まわりつづける */
function spin(t: number): number {
  const wound = span(t, WIND, WIND_END)
  const coast = span(t, WIND_END, INK + 0.4, easeOut)
  return wound * 330 + coast * 160
}

/** 木の からくり人形。みき の はしら に よこぼう の うで、あたま つき */
function Doll({ t, turn }: { readonly t: number; readonly turn: number }) {
  const rise = span(t, 0, 0.6, backOut)
  const swing = Math.sin((turn * Math.PI) / 180 * 1.3) * 16 * span(t, WIND, WIND + 0.4)
  const nod = Math.sin((turn * Math.PI) / 180 * 1.3 + 1) * 9 * span(t, WIND, WIND + 0.4)
  const alive = span(t, WIND + 0.2, WIND + 0.6)
  return (
    <>
      <ellipse cx="29.6" cy="97.4" rx={14 * rise} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * rise} scaleY={rise} origin={[29.6, 96]}>
        {/* ささえの ななめの ぼう(3・4画目)と はしら(2画目) */}
        <Bone char={CHAR} n={3} color={WOOD_MID} width={4.6} />
        <Bone char={CHAR} n={4} color={WOOD_MID} width={4.6} />
        <path d="M22.6 97 L36.6 97 L35 93.4 L24.2 93.4 Z" fill={WOOD_MID} />
        <Bone char={CHAR} n={2} color={WOOD_LIGHT} width={7.2} />
        {/* うで(1画目): かたの ところ(はしら の 上の ほう)を じくに ぎっこん ぎっこん */}
        <Layer rotate={swing} origin={[29.5, 40]}>
          <Bone char={CHAR} n={1} color={WOOD_LIGHT} width={4.8} />
          <circle cx="14.2" cy="40" r="2.6" fill={WOOD_MID} />
          <circle cx="42.6" cy="35.6" r="2.6" fill={WOOD_MID} />
          <circle cx="29.5" cy="40" r="1.6" fill={BRASS_DARK} />
        </Layer>
      </Layer>
      {/* あたま(2画目の 上): くびを じくに うなずく */}
      <Layer rotate={nod} origin={[28, 25]} opacity={span(t, 0.2, 0.7)}>
        <circle cx="28" cy="16" r="7.6" fill={WOOD_LIGHT} />
        <path d="M20.6 14 Q28 5 35.4 14 Z" fill={PALETTE.bark} />
        <circle cx="25" cy="17.4" r="1" fill="#3a2a22" />
        <circle cx="31" cy="17.4" r="1" fill="#3a2a22" />
        <circle cx="22.6" cy="20" r="1.5" fill="#f08a8a" opacity="0.8" />
        <circle cx="33.4" cy="20" r="1.5" fill="#f08a8a" opacity="0.8" />
        {alive > 0.5 ? <path d="M25.4 21 Q28 23.6 30.6 21" fill="none" stroke="#3a2a22" strokeWidth="0.8" strokeLinecap="round" /> : <path d="M26 22 L30 22" stroke="#3a2a22" strokeWidth="0.8" strokeLinecap="round" />}
      </Layer>
    </>
  )
}

/** はぐるま を しまう 木の はこ。ぜんまいの はね つき */
function Machine({ t, angle }: { readonly t: number; readonly angle: number }) {
  const pop = span(t, ARRIVE - 0.2, ARRIVE + 0.35, backOut)
  const keyAngle = angle * 1.1
  const tip: readonly [number, number] = [KEY_AT[0] + Math.cos((keyAngle * Math.PI) / 180) * KEY_LEN, KEY_AT[1] + Math.sin((keyAngle * Math.PI) / 180) * KEY_LEN]
  const tip2: readonly [number, number] = [KEY_AT[0] - Math.cos((keyAngle * Math.PI) / 180) * KEY_LEN, KEY_AT[1] - Math.sin((keyAngle * Math.PI) / 180) * KEY_LEN]
  return (
    <Layer scale={pop} origin={[67, 96]} opacity={Math.min(1, pop * 3)}>
      <rect x="45" y="30" width="44" height="63" rx="3.4" fill={WOOD_LIGHT} />
      <rect x="48" y="33" width="38" height="57" rx="2" fill="#7a5a3c" />
      <rect x="48" y="33" width="38" height="5" rx="2" fill="#5f452e" />
      <rect x="45" y="90" width="44" height="4" rx="1.6" fill={WOOD_MID} />
      <Gear cx={63.5} cy={64} r={11} shape="big" angle={-angle} drop={span(t, GEAR_BIG, GEAR_BIG + 0.5, backOut)} color={BRASS} dark={BRASS_DARK} />
      <Gear cx={79} cy={51} r={7.4} shape="small" angle={angle * (11 / 7.4) + 18} drop={span(t, GEAR_SMALL, GEAR_SMALL + 0.5, backOut)} color={STEEL} dark={STEEL_DARK} />
      <Gear cx={51} cy={77.5} r={5.6} shape="low" angle={angle * (11 / 5.6) + 30} drop={span(t, GEAR_LOW, GEAR_LOW + 0.5, backOut)} color={STEEL} dark={STEEL_DARK} />
      {/* ぜんまい の ぐるぐる まき(はこの よこ に 出る) */}
      <circle cx={KEY_AT[0]} cy={KEY_AT[1]} r="2" fill={BRASS_DARK} />
      <path d={`M${tip2[0]} ${tip2[1]} L${tip[0]} ${tip[1]}`} stroke={BRASS} strokeWidth="2" strokeLinecap="round" />
      <circle cx={tip[0]} cy={tip[1]} r="1.9" fill={BRASS} />
      <circle cx={tip2[0]} cy={tip2[1]} r="1.9" fill={BRASS} />
      <path d="M89.4 66 L87 66" stroke={BRASS_DARK} strokeWidth="1.6" />
    </Layer>
  )
}

/** 主役の 子 */
function Kid({ t }: SceneProps) {
  const walking = walk(t, { from: 128, to: CHILD_X, start: WALK, end: ARRIVE, build: 'child', height: CHILD_HEIGHT })
  const keyAngle = spin(t) * 1.1
  const tip: readonly [number, number] = [KEY_AT[0] + Math.cos((keyAngle * Math.PI) / 180) * KEY_LEN, KEY_AT[1] + Math.sin((keyAngle * Math.PI) / 180) * KEY_LEN]
  const grab = span(t, WIND - 0.4, WIND, easeInOut) * (1 - span(t, WIND_END, WIND_END + 0.4, easeInOut))
  const cheer = span(t, WIND_END + 0.2, WIND_END + 0.7, easeOut)
  const hop = Math.abs(wave(t - WIND_END, 0.55)) * 2.6 * during(t, WIND_END + 0.3, INK + 0.4, 0.15)
  const face: Expression = t < ARRIVE ? 'normal' : t < WIND - 0.5 ? 'worried' : t < WIND_END ? 'strain' : 'joy'
  // うで: たらす → ぜんまい の はね へ(まいている間)→ ばんざい
  const idle = walking.pose.rightArm ?? { swing: 4, bend: 8 }
  const gripped = mixLimb(idle, { to: tip }, grab)
  const right = mixLimb(gripped, { swing: 150, bend: 20 }, cheer)
  const left = mixLimb(walking.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 150, bend: 20 }, cheer)
  const done = t >= ARRIVE
  const pose = done ? { rightArm: right, leftArm: left, head: t < WIND - 0.5 ? 6 : 0 } : walking.pose
  return <Person {...walking} y={GROUND} look={LOOKS.girl} face={face} lift={hop} pose={pose} gaze={0} />
}

/** はぐるまが 入らない ときの 「ぽん」。ぜんまいが まわる とき の ぎっこん の おと の しるし */
function Clicks({ t }: SceneProps) {
  const show = during(t, WIND + 0.3, WIND_END + 0.4, 0.2)
  if (show <= 0) return null
  const p = (t * 3) % 1
  return (
    <g opacity={show * (1 - p)} stroke={BRASS_DARK} strokeWidth="1" strokeLinecap="round" fill="none">
      <path d={`M${44 - p * 3} ${60 - p * 3} l-3 -2`} />
      <path d={`M${44 - p * 3} ${68 + p * 2} l-3 2`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const angle = spin(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Doll t={t} turn={angle} />
        <Machine t={t} angle={angle} />
        <Clicks t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Kid t={t} />
        </Layer>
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
    { at: 0, label: '木の 人形が たつ', sound: 'pop' },
    { at: WALK, label: '子が からくりの はこを もって くる' },
    { at: GEAR_BIG, label: 'はぐるまを くみあわせる', sound: 'pop' },
    { at: WIND, label: 'ぜんまいを まく', sound: 'pop' },
    { at: WIND_END, label: '人形が うごきだす! 子は おおよろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '械 の できあがり', sound: 'ok' },
  ],
  Scene,
}


export default scene
