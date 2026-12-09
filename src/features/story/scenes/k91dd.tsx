/*
 * 針(はり): おかあさんが、ほそい はりに いとを すっと とおして、やぶれた ふくを ぬう。
 *
 * ほね(画と絵の対応)
 *   金(1〜8画目)… 左がわ。おかあさんと ふくの あたり(きっちり は 重ならない。だいたい 同じ 場所)
 *   9画目(一)   … ぬいはじめた いとの すじ(よこ)
 *   10画目(丨)  … まっすぐ 立つ ほそい はり。うえの 小さな あな(めど)に いとを とおす
 *   → 虫めがね の 中の 大きな はり が、10画目 の かたち(まっすぐ たて に ほそながい)
 *
 * ながれ
 *   やぶれた ふくを もった 子が、しょんぼり あるいてくる
 *   → おかあさんに わたす。にっこり うけとって、はりを とりだす
 *   → 虫めがねに はりの めど が うつる。いとを すっと とおす
 *   → ちくちく ぬう。ふくが なおって、子が 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「針」が のこる
 *
 * 人は Person。あるきは walk、すわりは posture('sitChair')、むきは turnAround。
 * ふく・はり・いと・虫めがね は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Chair, Hearts, holdPose, LOOKS, mixLimb, Person, personRig, posture, Room, turnAround, walk, type Placement } from '../sceneFigures'

const CHAR = '針'

/** くぎり の時間(秒) */
const ENTER = 0.7
const ARRIVE = 2.2
const HAND_OVER = 3.0
const THREAD = 3.9
const SEW = 5.3
const HAPPY = 6.8
const INK = 7.6
const DONE = 10.5
const DURATION = 11.2

const GROUND = 96
const MOTHER_X = 30
const KID_X = 76
const CLOTH = '#7fb7e6'
const CLOTH_DARK = '#5f98cc'
const THREAD_RED = '#e5463b'
const STEEL = '#c9d3dc'
const STEEL_DARK = '#8d9aa6'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/* ───── 人 ───── */
const motherPlace: Placement = { x: MOTHER_X, y: GROUND, build: 'adult', height: 58, facing: 'right', pose: posture('sitChair', 'right') }

function kidPlace(t: number) {
  const w = walk(t, { from: 125, to: KID_X, start: ENTER, end: ARRIVE, build: 'child', height: 44, armSwing: 8 })
  const turn = turnAround(t, ARRIVE, 'left', 'left')
  return { ...w, ...turn, y: GROUND, facing: 'left' as const }
}

/** ふくを もつ 手の かっこう(あるく とちゅう は むね、わたす ときは さしだす) */
function kidPose(t: number) {
  const w = kidPlace(t)
  const chest = holdPose(w, 'chest', 14)
  const offer = holdPose(w, 'offer', 14)
  const k = span(t, ARRIVE + 0.1, ARRIVE + 0.6, easeInOut)
  const back = span(t, HAND_OVER + 0.3, HAND_OVER + 0.8, easeInOut)
  const hang = { swing: 4, bend: 6 }
  const pose = {
    ...w.pose,
    leftArm: mixLimb(mixLimb(chest.pose.leftArm ?? hang, offer.pose.leftArm ?? hang, k), hang, back),
    rightArm: mixLimb(mixLimb(chest.pose.rightArm ?? hang, offer.pose.rightArm ?? hang, k), hang, back),
  }
  return { place: w, pose, chestAt: chest.at, offerAt: offer.at }
}

/* ───── ふく(やぶれた ふく の きれ) ───── */
function Cloth({ at, mended, rotate = 0 }: { readonly at: Pt; readonly mended: number; readonly rotate?: number }) {
  const [x, y] = at
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d="M-7 -5 Q0 -6.2 7 -5 L7.6 4.4 Q0 5.6 -7.6 4.4 Z" fill={CLOTH} />
      <path d="M-7 3 Q0 4 7.2 3 L7.6 4.4 Q0 5.6 -7.6 4.4 Z" fill={CLOTH_DARK} />
      {/* やぶれ: ぎざぎざ の さけめ。ぬうと とじる */}
      <path d={`M-1 -5.4 L${-0.4 + mended * 0.4} -3 L${-2.2 + mended * 2.2} -1.2 L${-0.6 + mended * 0.6} 0.8 L${-1.6 + mended * 1.6} 2.8`} fill="none" stroke="#f4efe6" strokeWidth={1.1 * (1 - mended) + 0.01} strokeLinecap="round" strokeLinejoin="round" opacity={1 - mended * 0.9} />
      {/* ぬいめ: いとの すじ(9画目に あたる よこの すじ) */}
      {mended > 0 && <path d={`M-5 -0.6 H${-5 + 10 * mended}`} stroke={THREAD_RED} strokeWidth="0.9" strokeDasharray="1.6 1.1" strokeLinecap="round" />}
    </g>
  )
}

/* ───── 虫めがね の 中の 大きな はり ───── */
const LENS: Pt = [52, 24]
const LENS_R = 19

function Needle({ x, y, h, spin = 0 }: { readonly x: number; readonly y: number; readonly h: number; readonly spin?: number }) {
  // x = はりの じく、y = さき(下)。めど は うえ
  return (
    <g transform={`rotate(${spin} ${x} ${y})`}>
      <path d={`M${x - 1.6} ${y - h} Q${x - 1.6} ${y - h - 2} ${x} ${y - h - 2} Q${x + 1.6} ${y - h - 2} ${x + 1.6} ${y - h} L${x + 0.5} ${y - 2} L${x} ${y} L${x - 0.5} ${y - 2} Z`} fill={STEEL} />
      <path d={`M${x + 0.5} ${y - h} L${x + 0.5} ${y - 2} L${x} ${y} Z`} fill={STEEL_DARK} opacity="0.7" />
      <ellipse cx={x} cy={y - h + 0.6} rx="0.8" ry="2" fill="#7a6a58" />
    </g>
  )
}

function Lens({ t }: SceneProps) {
  const show = during(t, HAND_OVER + 0.3, SEW + 0.1, 0.35)
  if (show <= 0) return null
  const pop = backOut(span(t, HAND_OVER + 0.3, HAND_OVER + 0.8))
  const [cx, cy] = LENS
  const nx = cx + 3
  const eyeY = cy - 10.6
  // いと の さき が めど へ ちかづき、すっと とおって うらがわ へ でる
  const p = span(t, THREAD + 0.2, THREAD + 1.5, easeInOut)
  const tipX = lerp(cx - 15, nx + 9, p)
  const tipY = eyeY + 0.2 + (1 - p) * 4
  const through = p >= 0.5
  // えがく とき、はじめ(めどの てまえ)は はりの うしろ、とおったら まえ
  const thread = `M${cx - 19} ${cy - 2} Q${cx - 14} ${cy + 3} ${cx - 8} ${tipY + 2} T${tipX} ${tipY}`
  return (
    <g opacity={show} transform={`translate(${cx} ${cy}) scale(${0.3 + 0.7 * pop}) translate(${-cx} ${-cy})`}>
      <circle cx={cx} cy={cy} r={LENS_R + 2.2} fill="#8c5b3c" />
      <circle cx={cx} cy={cy} r={LENS_R} fill="#fbf5e8" />
      <clipPath id="k91dd-lens">
        <circle cx={cx} cy={cy} r={LENS_R - 0.6} />
      </clipPath>
      <g clipPath="url(#k91dd-lens)">
        <path d={thread} fill="none" stroke={THREAD_RED} strokeWidth="1.1" strokeLinecap="round" />
        <Needle x={nx} y={cy + 13} h={22} />
        {through && <path d={`M${nx - 4} ${eyeY - 0.6} Q${nx} ${eyeY + 1.6} ${tipX} ${tipY}`} fill="none" stroke={THREAD_RED} strokeWidth="1.1" strokeLinecap="round" />}
      </g>
      {/* もち手 */}
      <path d={`M${cx - 10} ${cy + 16} L${cx - 17} ${cy + 26}`} stroke="#8c5b3c" strokeWidth="3.2" strokeLinecap="round" />
    </g>
  )
}

/** てもとの 小さな はり。ぬう あいだ、ふくを ちくちく さす */
function HandNeedle({ t, at }: { readonly t: number; readonly at: Pt }) {
  const show = span(t, HAND_OVER + 0.7, THREAD) * (1 - span(t, HAPPY - 0.2, HAPPY))
  if (show <= 0) return null
  const stitch = span(t, SEW, HAPPY - 0.3)
  const dip = stitch > 0 && stitch < 1 ? Math.abs(Math.sin(stitch * Math.PI * 7)) * 4 : 0
  const x = at[0] - 5 + stitch * 10
  const y = at[1] - 7 + dip
  return (
    <g opacity={show}>
      <path d={`M${x} ${y} Q${x - 3} ${y + 5} ${x - 7} ${y + 4}`} fill="none" stroke={THREAD_RED} strokeWidth="0.5" strokeLinecap="round" />
      <path d={`M${x - 0.5} ${y - 4} L${x} ${y + 0.5} L${x + 0.5} ${y - 4} Z`} fill={STEEL_DARK} />
    </g>
  )
}

/* ───── おかあさん の てもと ───── */
function mother(t: number) {
  const hold = holdPose(motherPlace, 'waist', 14)
  const reachK = span(t, HAND_OVER - 0.5, HAND_OVER, easeInOut) * (1 - span(t, HAND_OVER + 0.3, HAND_OVER + 0.7))
  const offerPlace = holdPose({ ...motherPlace }, 'chest', 14)
  const stitch = span(t, SEW, HAPPY - 0.3)
  const bob = Math.sin(stitch * Math.PI * 7) * (stitch > 0 && stitch < 1 ? 1 : 0)
  const rest = hold.pose
  const reach = { rightArm: { swing: 62, bend: 20 }, leftArm: { swing: 62, bend: 20 } }
  const arms = {
    leftArm: mixLimb(rest.leftArm ?? { swing: 20, bend: 40 }, reach.leftArm, reachK),
    rightArm: mixLimb(rest.rightArm ?? { swing: 20, bend: 40 }, reach.rightArm, reachK),
  }
  const sewing = t >= SEW - 0.2 && t < HAPPY - 0.2
  const face = t < HAND_OVER - 0.5 ? ('normal' as const) : t < SEW ? ('smile' as const) : t < HAPPY ? ('smile' as const) : ('joy' as const)
  return { at: hold.at, offerAt: offerPlace.at, arms, bob, sewing, face, pose: { ...motherPlace.pose, ...arms, head: 8 + (t >= THREAD && t < SEW ? 5 : 0) } }
}

/** ふくの いち(子の むね → さしだす → おかあさんの ひざ) */
function clothAt(t: number, kid: ReturnType<typeof kidPose>, m: ReturnType<typeof mother>): Pt {
  if (t < ARRIVE + 0.1) return kid.chestAt
  if (t < HAND_OVER) return lerpPt(kid.chestAt, kid.offerAt, span(t, ARRIVE + 0.1, ARRIVE + 0.6, easeInOut))
  const k = span(t, HAND_OVER, HAND_OVER + 0.7, easeInOut)
  return lerpPt(kid.offerAt, [m.at[0] + 3, m.at[1] + 1], k)
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidPose(t)
  const m = mother(t)
  const mended = span(t, SEW, HAPPY - 0.3)
  const cloth = clothAt(t, kid, m)
  const head = personRig({ ...kid.place, pose: kid.pose }).world.head
  const joy = t >= HAPPY
  const sad = t < HAND_OVER + 0.6
  const kidFace = joy ? 'joy' : sad ? 'worried' : 'smile'
  const pack = ink.picture
  return (
    <>
      <Layer opacity={pack}>
        <Room floor={72} window={[56, 12, 30, 24]} />
        <Chair {...motherPlace} />
        <Person {...motherPlace} look={{ ...LOOKS.girl, hairStyle: 'bun', top: '#e8a05a' }} face={m.face} pose={m.pose} />
        <Person {...kid.place} pose={kid.pose} look={LOOKS.boy} face={kidFace} lift={joy ? Math.abs(wave(t, 0.5)) * 3 : 0} />
        <Cloth at={cloth} mended={mended} rotate={t < HAND_OVER ? 8 : 0} />
        <Hearts t={t} x={head[0]} y={head[1] - 8} show={during(t, HAPPY, INK, 0.2)} />
        <HandNeedle t={t} at={[cloth[0], cloth[1]]} />
        <Lens t={t} />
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
    { at: 0, label: 'へやに おかあさん', sound: 'pop' },
    { at: ENTER, label: 'やぶれた ふくを もって あるいてくる' },
    { at: HAND_OVER, label: 'おかあさんに わたす', sound: 'pop' },
    { at: THREAD, label: 'はりの めどに いとを すっと とおす' },
    { at: SEW, label: 'ちくちく ぬう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '針 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
