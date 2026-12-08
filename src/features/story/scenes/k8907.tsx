/*
 * 複(ふく): さむい 朝、子どもが ふくを 1まい、2まい、3まいと かさねて きる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(衤) … ひだりの ふくの山。たたんだ ふくを つんだ はこ(だい)と、その よこ
 *   6〜14画目(复) … みぎの 子ども。あたま・どう・あし と、ふくを かぶる ときの うで
 *                    (ほね が ひかる コマで、絵が だいたい 字の形に かさなる)
 *
 * ながれ
 *   さむい 朝(雪が ちらつく)。子どもが ぶるぶる ふるえる(息が 白い)
 *   → だいに つんだ ふくを 1まい とって あたまから かぶる → 少し あたたかい
 *   → 2まい目、3まい目と かさねて きる(きるたびに 上の色が かわり、すそが 重なって 見える)
 *   → ぽかぽか、にっこり → ほね が ひかって、絵が うすくなり、字「複」が のこる
 *
 * 人は Person(色は look.top で 1まいずつ かえる)。ふく・だい・すそ は ここで 描く。
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, shade, Sigh, Snowfall, type PersonPose } from '../sceneFigures'

const CHAR = '複'

/** くぎり の時間(秒) */
const SHIVER = 0.6
const FIRST = 2.4
/** 1まい きるのに かかる 間(つぎの ふくまで) */
const GAP = 1.55
const WARM = FIRST + GAP * 3
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const KID_X = 66
const KID_HEIGHT = 44

/** 子どもが きる ふくの 色(きる じゅん。いちばん 上に きた ものが 外がわ) */
const SHIRTS = ['#f4c542', '#59b88a', '#e8534a'] as const
const UNDERSHIRT = CLOTHES.white.top

/* ───── ふくを つんだ だい ───── */
const STOOL_X = 42
const STOOL_TOP = 77
/** たたんだ ふくの はば・あつさ。さいごに きる 外がわの ふく ほど 大きく、下に おく */
const STACK = [
  { color: SHIRTS[2], w: 17, h: 4.6, y: 72.4 },
  { color: SHIRTS[1], w: 15.5, h: 4.4, y: 68 },
  { color: SHIRTS[0], w: 14, h: 4.2, y: 63.8 },
] as const

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** i まい目の ふくの うごき。0=とりに いく 1=もちあげる 2=かぶる 3=おわり */
function shirtPhase(t: number, i: number): { readonly reach: number; readonly lift: number; readonly pull: number } {
  const start = FIRST + GAP * i
  return {
    reach: span(t, start, start + 0.4, easeInOut),
    lift: span(t, start + 0.4, start + 0.85, easeInOut),
    pull: span(t, start + 0.85, start + 1.3, easeInOut),
  }
}

/** いま うごいている ふくの 番号(なければ -1) */
function activeShirt(t: number): number {
  for (let i = 0; i < 3; i += 1) {
    const start = FIRST + GAP * i
    if (t >= start && t < start + 1.45) return i
  }
  return -1
}

/** 手が ふくを つかむ 場所 → あたまの 上 → むねの 前 */
const GRAB: Pt = [STOOL_X + 5.5, 62]
const OVERHEAD: Pt = [KID_X - 1, 42]
const CHEST: Pt = [KID_X, 66]

function handPoint(t: number, i: number): Pt {
  const { lift, pull } = shirtPhase(t, i)
  const up: Pt = [lerp(GRAB[0], OVERHEAD[0], lift), lerp(GRAB[1], OVERHEAD[1], lift)]
  return [lerp(up[0], CHEST[0], pull), lerp(up[1], CHEST[1], pull)]
}

/** さむくて 体を だく かっこう(うでを むねの 前で くむ) */
const HUG: PersonPose = {
  leftArm: { to: [KID_X + 5, 69] },
  rightArm: { to: [KID_X - 5, 69] },
}
/** ふつうに たらした うで(あたたかく なって ほっと) */
const REST: PersonPose = {
  leftArm: { swing: 10, bend: 8 },
  rightArm: { swing: 10, bend: 8 },
}

function kidPose(t: number): PersonPose {
  const i = activeShirt(t)
  if (i < 0) {
    if (t < FIRST) return HUG
    // ぜんぶ きたあと: うでを ひろげて「あったかい」
    const open = span(t, WARM, WARM + 0.5, easeOut)
    return { leftArm: mixLimb(REST.leftArm as never, { swing: 38, bend: 12 }, open * (1 - span(t, WARM + 1.2, INK - 0.2))), rightArm: mixLimb(REST.rightArm as never, { swing: 38, bend: 12 }, open * (1 - span(t, WARM + 1.2, INK - 0.2))) }
  }
  const { reach, lift, pull } = shirtPhase(t, i)
  const hand = handPoint(t, i)
  const settle = 1 - span(t, FIRST + GAP * i + 1.2, FIRST + GAP * i + 1.45)
  // 左手は もう 1つの そでを つかむ(右手の よこ)
  const other: Pt = [hand[0] + 6 * (1 - pull * 0.6), hand[1] + 0.5]
  const base = i === 0 ? HUG : REST
  const right = reach > 0 ? { to: hand } : base.rightArm
  const left = lift > 0 ? { to: other } : base.leftArm
  return {
    rightArm: settle < 1 ? mixLimb({ to: hand } as never, REST.rightArm as never, 1 - settle) : (right as never),
    leftArm: settle < 1 ? mixLimb({ to: other } as never, REST.leftArm as never, 1 - settle) : (left as never),
    head: lift * -6 * (1 - pull),
  }
}

/** いま きている ふくの 色(きおわると 少しずつ そまる) */
function topColor(t: number): string {
  let color: string = UNDERSHIRT
  for (let i = 0; i < 3; i += 1) {
    color = mixColor(color, SHIRTS[i], span(t, FIRST + GAP * i + 1.0, FIRST + GAP * i + 1.2))
  }
  return color
}

function wornCount(t: number): number {
  return [0, 1, 2].filter((i) => t >= FIRST + GAP * i + 1.1).length
}

/** 顔: さむい → ほっと → にこにこ */
function kidFace(t: number): 'worried' | 'strain' | 'normal' | 'smile' | 'joy' {
  const n = wornCount(t)
  if (t >= WARM) return 'joy'
  if (n >= 2) return 'smile'
  if (n === 1) return 'normal'
  return t < FIRST ? 'worried' : 'strain'
}

/** ふくを つんだ だい(うしろの 足は 地面に たつ) */
function Stool() {
  return (
    <g>
      <ellipse cx={STOOL_X} cy={GROUND + 1.6} rx="12" ry="2" fill="#000000" opacity="0.1" />
      <rect x={STOOL_X - 10.5} y={STOOL_TOP + 3} width="2.6" height={GROUND - STOOL_TOP - 3} rx="1" fill={PALETTE.bark} />
      <rect x={STOOL_X + 7.9} y={STOOL_TOP + 3} width="2.6" height={GROUND - STOOL_TOP - 3} rx="1" fill={PALETTE.bark} />
      <rect x={STOOL_X - 12} y={STOOL_TOP} width="24" height="4" rx="1.6" fill="#a5764b" />
    </g>
  )
}

/** たたんだ ふく(えり と ひだり の たたみめ つき) */
function FoldedShirt({ x, y, w, h, color }: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly color: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y} width={w} height={h} rx="1.6" fill={color} />
      <rect x={x - w / 2} y={y + h * 0.62} width={w} height={h * 0.38} rx="1.2" fill={shade(color, 0.14)} />
      <path d={`M${x - 2} ${y} q2 2 4 0`} fill="none" stroke={shade(color, 0.28)} strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** ひろげた ふく(そで が 左右に ひらく)。x, y は まんなか */
function OpenShirt({ x, y, color, scale, opacity = 1 }: { readonly x: number; readonly y: number; readonly color: string; readonly scale: number; readonly opacity?: number }) {
  if (opacity <= 0 || scale <= 0) return null
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(3)})`} opacity={opacity}>
      <path d="M-3.4 -6 Q0 -3.6 3.4 -6 L9 -3.6 L11 1.6 L7.4 3 L6.2 0.6 L6.2 7.4 L-6.2 7.4 L-6.2 0.6 L-7.4 3 L-11 1.6 L-9 -3.6 Z" fill={color} strokeLinejoin="round" />
      <path d="M-3.4 -6 Q0 -3.6 3.4 -6" fill="none" stroke={shade(color, 0.3)} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/** 手で もちあげている ふく(いま うごいている 1まい) */
function CarriedShirt({ t }: SceneProps) {
  const i = activeShirt(t)
  if (i < 0) return null
  const { reach, pull } = shirtPhase(t, i)
  if (reach <= 0) return null
  const hand = handPoint(t, i)
  // かぶる ときは あたまの 上から むねへ 下がりながら ちぢんで きえる
  const grow = 0.55 + 0.25 * span(t, FIRST + GAP * i + 0.4, FIRST + GAP * i + 0.85)
  return <OpenShirt x={hand[0]} y={hand[1] - 1.5 + pull * 3} color={SHIRTS[i]} scale={grow * (1 - pull * 0.55)} opacity={1 - span(pull, 0.7, 1)} />
}

/** 子どもの すそ: きた ふくの すそが 下に かさなって 見える(外がわ ほど 下) */
function Hems({ t }: SceneProps) {
  const n = wornCount(t)
  // まだ かぶっている とちゅう の ふくは あたまの 上、きおわると すそが ならぶ
  const hemY = GROUND - KID_HEIGHT * 0.4
  return (
    <g>
      {SHIRTS.slice(0, n).map((color, i) => {
        const appear = span(t, FIRST + GAP * i + 1.1, FIRST + GAP * i + 1.4, easeOut)
        return <rect key={color} x={KID_X - 5.4 - i * 0.5} y={hemY + i * 1.5 - 1.2} width={10.8 + i} height={1.8 * appear} rx="0.8" fill={shade(color, 0.08 + i * 0.04)} />
      })}
    </g>
  )
}

/** さむい 朝の 息: ふるえる あいだ だけ 白い 息が 出る */
function Breath({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const cold = during(t, SHIVER, FIRST + GAP * 2 + 0.6, 0.3)
  if (cold <= 0) return null
  const p = ((t * 0.9) % 1 + 1) % 1
  return <Sigh x={x} y={y} p={p} show={cold * (1 - Math.min(wornCount(t), 2) * 0.3)} dir={1} />
}

/** 小さな にぎやかし: さむそうに 木に とまる 小鳥 */
function ColdBird({ t }: SceneProps) {
  const arrive = span(t, 0.1, 0.9, easeOut)
  if (arrive <= 0) return null
  return <Bird x={110 - arrive * 14} y={10 + arrive * 18} t={t} flying={arrive < 1} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const cold = 1 - span(t, FIRST + GAP * 2, WARM)
  // ふるえ: さむい うちは ぶるぶる、きるほど おさまる
  const shake = wave(t, 0.14) * 0.55 * cold * span(t, 0.2, SHIVER)
  const pose = kidPose(t)
  const place = { x: KID_X + shake, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'front', pose } as const
  const head = personRig(place).world.head
  const sceneIn = span(t, 0, 0.6, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={mix(t, 0, WARM + 0.8, 0.85, 0.25)} />
        <Snowfall t={t} amount={0.35 * cold} />
        <Layer opacity={sceneIn}>
          <ColdBird t={t} />
          <Stool />
          {STACK.map((s, i) => {
            const taken = 2 - i
            const gone = t >= FIRST + GAP * taken + 0.4
            return gone ? null : <FoldedShirt key={s.color} x={STOOL_X} y={s.y} w={s.w} h={s.h} color={s.color} />
          })}
          <Person {...place} look={{ ...LOOKS.girl, top: topColor(t) }} face={kidFace(t)} />
          <Hems t={t} />
          <CarriedShirt t={t} />
          <Breath t={t} x={head[0] + 3} y={head[1] + 4} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'さむい 朝。子どもが ふるえる', sound: 'pop' },
    { at: FIRST, label: 'ふくを 1まい とって きる' },
    { at: FIRST + GAP, label: '2まい目を かさねる', sound: 'pop' },
    { at: FIRST + GAP * 2, label: '3まい目も かさねる', sound: 'pop' },
    { at: WARM, label: 'ぽかぽか あったかい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '複 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
