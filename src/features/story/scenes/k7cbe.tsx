/*
 * 精(せい): おこめやさんが、げんまいを みがいて、すきとおる ような ぴかぴかの おこめに。
 *
 * ほね(画と絵の対応)
 *   米(1〜6画目)  … 左がわ。おこめやさん(4画目の たて線 の あたりに 体)と、
 *                   ぬかが ぱらぱら ちる ようす(米 の ひらいた 線)
 *   青(7〜14画目) … 右がわ。うす(木の おけ)と、その中で ぴかぴか ひかる 白い おこめ
 *   ※ 絵は げんじつの かたち を 守り、字の 画とは「だいたい 同じ 場所」で よい
 *
 * ながれ
 *   うすと げんまい(茶色い おこめ)が 出る → おこめやさんが あるいてきて、くすんだ おこめを 見て こまる
 *   → ぼうで ごしごし みがく(ぬかが とんで、おこめが 白く なる)→ ぴかぴか ひかって にっこり(小鳥も 見にくる)
 *   → ほね が ひかって、絵が うすくなり、字「精」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, mixColor, mixLimb, PALETTE, Person, Sigh, Sweat, walk, type Placement } from '../sceneFigures'

const CHAR = '精'

/** くぎり の時間(秒) */
const ARRIVE = 0.7
const STOP = 1.9
const POLISH = 2.8
const SHINY = 6.4
const INK = 7.4
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** おこめやさん(こし)の x */
const MAN_X = 22
const MAN_H = 58
/** うす の 場所(x は まんなか) */
const MORTAR_X = 60
const RIM_Y = 76
const MORTAR_HALF = 17

const BROWN = '#b98a5c'
const WHITE = '#fffaf0'

/** 米の 白さ(0 = げんまい、1 = ぴかぴか) */
const whiteness = (t: number) => span(t, POLISH + 0.3, SHINY - 0.3, easeInOut)

/** うす(おけ)の おく の かべ と、中に つまった おこめ */
function MortarBack({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0, 0.5, backOut))
  const rice = mixColor(BROWN, WHITE, whiteness(t))
  return (
    <Layer scale={pop} origin={[MORTAR_X, GROUND]}>
      <ellipse cx={MORTAR_X} cy={GROUND + 1.6} rx={MORTAR_HALF + 4} ry="2.6" fill="#000000" opacity="0.1" />
      {/* おこめ の やま(ふち より 上に もりあがる) */}
      <path d={`M${MORTAR_X - 15} ${RIM_Y + 1} Q${MORTAR_X - 11} ${RIM_Y - 8} ${MORTAR_X} ${RIM_Y - 9} Q${MORTAR_X + 11} ${RIM_Y - 8} ${MORTAR_X + 15} ${RIM_Y + 1} Z`} fill={rice} />
      {/* こめつぶ の きざみ */}
      {[-9, -3, 4, 10, -6, 1, 7].map((dx, i) => (
        <ellipse key={dx} cx={MORTAR_X + dx} cy={RIM_Y - 2 - (i % 3) * 2.2} rx="1.5" ry="0.8" fill={mixColor(BROWN, WHITE, whiteness(t) * 0.5 + 0.1)} opacity="0.5" transform={`rotate(${i * 37} ${MORTAR_X + dx} ${RIM_Y - 2 - (i % 3) * 2.2})`} />
      ))}
    </Layer>
  )
}

/** うす の てまえ の かべ(ぼうの さきを かくす) */
function MortarFront({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0, 0.5, backOut))
  return (
    <Layer scale={pop} origin={[MORTAR_X, GROUND]}>
      <path d={`M${MORTAR_X - MORTAR_HALF} ${RIM_Y} L${MORTAR_X + MORTAR_HALF} ${RIM_Y} L${MORTAR_X + MORTAR_HALF - 2} ${GROUND} Q${MORTAR_X} ${GROUND + 2} ${MORTAR_X - MORTAR_HALF + 2} ${GROUND} Z`} fill={PALETTE.bark} />
      <rect x={MORTAR_X - MORTAR_HALF - 1.5} y={RIM_Y - 2} width={MORTAR_HALF * 2 + 3} height="5" rx="2.2" fill={PALETTE.barkDark} />
      <path d={`M${MORTAR_X - 12} ${RIM_Y + 8} q12 2.4 24 0 M${MORTAR_X - 12} ${RIM_Y + 15} q12 2.4 24 0`} fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
    </Layer>
  )
}

/** げんまいの ふくろ(左の すみ) */
function Sack({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0.1, 0.6, backOut))
  return (
    <Layer scale={pop} origin={[7, GROUND]}>
      <path d="M0 96 Q-1 86 2 80 L13 80 Q16 86 15 96 Q7.5 98 0 96 Z" fill="#d8b98a" />
      <path d="M2 80 Q7.5 76 13 80 Z" fill="#c4a373" />
      <path d="M4 88 q3.5 2 7 0" fill="none" stroke={BROWN} strokeWidth="1.6" strokeLinecap="round" />
    </Layer>
  )
}

/** ぼうの うごき: ごしごし 上下 に つく */
function stirBob(t: number): number {
  const k = during(t, POLISH, SHINY - 0.1, 0.25)
  return wave(t - POLISH, 0.55) * 3.2 * k
}

/** おこめやさん の 場所と かっこう */
function manAt(t: number): Placement & { readonly face: 'normal' | 'worried' | 'strain' | 'joy' | 'smile' } {
  const walking = walk(t, { from: MAN_X - 40, to: MAN_X, start: ARRIVE, end: STOP, build: 'adult', height: MAN_H })
  const bob = stirBob(t)
  const polishing = during(t, POLISH - 0.2, SHINY - 0.1, 0.3)
  // ぼうの もちかた: 手は ぼう の 上の ほう。先は うすの おこめ の 中
  const hand: [number, number] = [38, 61 + bob]
  const lowHand: [number, number] = [43, 64.5 + bob]
  const hold = { rightArm: { to: hand }, leftArm: { to: lowHand } } as const
  const rest = { rightArm: { swing: 8, bend: 14 }, leftArm: { swing: 4, bend: 10 } }
  // こまって うで を くむ かわり に、手を あごの ほうへ もってくる
  const think = span(t, STOP, STOP + 0.4, easeOut) * (1 - span(t, POLISH - 0.6, POLISH - 0.1))
  const worry = { rightArm: mixLimb(rest.rightArm, { swing: 62, bend: 118 }, think), leftArm: rest.leftArm }
  const grab = span(t, POLISH - 0.5, POLISH, easeOut)
  const arms = t < POLISH - 0.5 ? worry : { rightArm: mixLimb(worry.rightArm, hold.rightArm, grab), leftArm: mixLimb(worry.leftArm, hold.leftArm, grab) }
  const walkPose = t < STOP ? walking.pose : {}
  const after = t >= SHINY + 0.8 ? { rightArm: mixLimb(hold.rightArm, { to: [46, 62] }, span(t, SHINY + 0.8, SHINY + 1.4, easeOut)), leftArm: { swing: 4, bend: 10 } } : arms
  const face = t < ARRIVE + 0.4 ? 'normal' : t < POLISH - 0.2 ? 'worried' : t < SHINY - 0.2 ? 'strain' : t < SHINY + 0.2 ? 'smile' : 'joy'
  return {
    ...walking,
    y: GROUND,
    pose: { ...walkPose, ...(t < STOP ? { rightArm: walking.pose.rightArm, leftArm: walking.pose.leftArm } : after), torso: polishing * 9 + (1 - polishing) * 2, head: 4 + polishing * 4 },
    face,
  }
}

/** ぼう(きね)。手の ところ から うすの 中へ */
function Pole({ t }: SceneProps) {
  const bob = stirBob(t)
  const on = span(t, POLISH - 0.5, POLISH, easeOut) * (1 - span(t, SHINY + 0.8, SHINY + 1.3))
  if (on <= 0) return null
  const tip = [MORTAR_X - 2, RIM_Y - 3 + bob] as const
  const end = [31, 56 + bob] as const
  return (
    <g opacity={on}>
      <path d={`M${end[0]} ${end[1]} L${tip[0]} ${tip[1]}`} stroke="#c79a62" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  )
}

/** ぬか が ぱらぱら とぶ */
function Bran({ t }: SceneProps) {
  const k = during(t, POLISH + 0.2, SHINY - 0.3, 0.3)
  if (k <= 0) return null
  return (
    <g opacity={k}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = ((t * 1.6 + i / 6) % 1)
        const dir = i % 2 === 0 ? 1 : -1
        const x = MORTAR_X + dir * (4 + p * (9 + i * 1.6))
        const y = RIM_Y - 9 - Math.sin(p * Math.PI) * (7 + (i % 3) * 3) + p * 8
        return <ellipse key={i} cx={x} cy={y} rx="1.1" ry="0.7" fill="#a67743" opacity={1 - p * 0.7} />
      })}
    </g>
  )
}

/** ぴかぴか の きらり(白い おこめ の 上) */
function Glints({ t }: SceneProps) {
  const k = during(t, SHINY - 0.4, INK, 0.25)
  if (k <= 0) return null
  const spots: ReadonlyArray<readonly [number, number, number]> = [
    [MORTAR_X - 8, RIM_Y - 7, 0],
    [MORTAR_X + 4, RIM_Y - 11, 0.3],
    [MORTAR_X + 11, RIM_Y - 5, 0.6],
  ]
  return (
    <g opacity={k}>
      {spots.map(([x, y, off]) => {
        const s = Math.max(0, Math.sin(((t - SHINY) * 2.4 + off * 3) * 1.6)) * 3.4 + 0.8
        return (
          <path key={off} d={`M${x} ${y - s} L${x + s * 0.28} ${y - s * 0.28} L${x + s} ${y} L${x + s * 0.28} ${y + s * 0.28} L${x} ${y + s} L${x - s * 0.28} ${y + s * 0.28} L${x - s} ${y} L${x - s * 0.28} ${y - s * 0.28} Z`} fill="#ffe27a" />
        )
      })}
    </g>
  )
}

/** 小鳥が ぴかぴか を 見に きて、うすの ふち に とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, SHINY + 0.2, SHINY + 1.2, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={112 - arrive * 28} y={10 + arrive * 61 - Math.sin(arrive * Math.PI) * 10} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const man = manAt(t)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Sack t={t} />
        <MortarBack t={t} />
        <Layer opacity={span(t, ARRIVE - 0.1, ARRIVE + 0.2)}>
          <Person {...man} build="adult" height={MAN_H} />
          <Sweat t={t} x={MAN_X + 5} y={GROUND - 56} show={during(t, POLISH + 0.4, SHINY - 0.4, 0.3)} />
          <Sigh x={MAN_X + 9} y={GROUND - 48} p={span(t, STOP + 0.1, POLISH - 0.4, easeOut)} show={during(t, STOP + 0.1, POLISH - 0.4, 0.2)} />
        </Layer>
        <Pole t={t} />
        <MortarFront t={t} />
        <Bran t={t} />
        <Glints t={t} />
        <Songbird t={t} />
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
    { at: 0, label: 'うすと げんまい', sound: 'pop' },
    { at: ARRIVE, label: 'おこめやさんが あるいてくる' },
    { at: STOP, label: 'くすんだ おこめに こまる' },
    { at: POLISH, label: 'ごしごし みがく' },
    { at: SHINY, label: 'ぴかぴかの 白い おこめに', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '精 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
