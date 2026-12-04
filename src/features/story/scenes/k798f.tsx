/*
 * 福(ふく): かみさまに、いっぱいの つぼを おそなえする と、いいことが いっぱい。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(礻) … かみさまの おそなえ だん。1・4画目は 白い かみの ひらひら(しで)、
 *                    2画目は わらの なわ、3画目は だんの はしら
 *   5〜13画目(畐) … おそなえする つぼ。つぼ は 子より 大きく、いっぱいに なった 米が 上に もりあがる
 *                    (字の「口」と「田」の ところ に、つぼの くち と おなか が くる)
 *
 * ながれ
 *   からっぽの つぼ と、かみさまの だん → 子が 米の かごを かかえて、おもそうに あるいてくる
 *   → かごを 高く もち上げて、つぼに 米を さらさら いれる → つぼが いっぱいに なって にっこり
 *   → かみさまに ぺこり と おじぎ → だん が あたたかく ひかり、いいことの きらきら が ふる
 *   → ほね が ひかって、絵が うすくなり、字「福」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Flower, LOOKS, mixPose, PALETTE, Person, posture, Sweat, walk, holdPose, type Expression, type Placement, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '福'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.7
const LIFT = 3.0
const POUR = 3.8
const POUR_END = 5.7
const BOW = 6.2
const UP = 7.0
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
const KID_X = 94
const KID_HEIGHT = 44

/** つぼ(まんなかの x)。くち は 子の あたまの すこし下 に して、かごを かたむけて とどく */
const JAR_X = 70
const JAR_MOUTH = 64
const JAR_RIM = 11.5

const WOOD = '#9a6a43'
const STRAW = '#e0b45a'
const POT = '#c9824a'
const POT_DARK = '#a8643a'
const RICE = '#fff8e6'
const GOLD = '#ffd24a'

/** かみさまの だん。礻の 画に のせる(1・4=しで、2=なわ、3=はしら) */
function Altar({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  const sway = wave(t, 2.6) * 2
  const glow = span(t, BOW + 0.6, UP + 0.6, easeOut)
  return (
    <>
      {/* ありがたい ひかり(おじぎの あと) */}
      <circle cx="30" cy="62" r={30 * glow} fill={GOLD} opacity={0.22 * glow} />
      <circle cx="30" cy="62" r={20 * glow} fill={GOLD} opacity={0.25 * glow} />
      <ellipse cx="32.7" cy="96.6" rx={14 * grow} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scale={grow} origin={[32, 96]}>
        {/* いしの だい */}
        <path d="M22 98 Q22 93 27 93 H39 Q44 93 44 98 Z" fill={PALETTE.rock} />
        <Bone char={CHAR} n={3} color={WOOD} width={5.6} />
        {/* はしらの うえの ちいさな ほこら */}
        <path d="M23.5 40 H41.5 V52 H23.5 Z" fill="#c99766" />
        <path d="M27 43 H38 V52 H27 Z" fill="#6b3f22" />
        <path d="M20 41 L32.5 30 L45 41 Z" fill="#7a4a2e" />
        <Bone char={CHAR} n={2} color={STRAW} width={3.2} />
        <Layer rotate={sway} origin={[27, 18]}>
          <Bone char={CHAR} n={1} color="#cfd8e3" width={4.8} />
          <Bone char={CHAR} n={1} color="#ffffff" width={3.2} />
        </Layer>
        <Layer rotate={-sway} origin={[40, 53]}>
          <Bone char={CHAR} n={4} color="#cfd8e3" width={4.8} />
          <Bone char={CHAR} n={4} color="#ffffff" width={3.2} />
        </Layer>
        {/* はしらの ねもと の かざり */}
        <circle cx="32.5" cy="91.5" r="1.6" fill={STRAW} />
      </Layer>
    </>
  )
}

/** おそなえの つぼ。米が はいると もりあがる */
function Jar({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.9, backOut)
  const fill = span(t, POUR + 0.4, POUR_END, easeOut)
  const x = JAR_X
  const m = JAR_MOUTH
  const squash = 1 + Math.sin(span(t, POUR_END, POUR_END + 0.5) * Math.PI) * 0.03
  return (
    <Layer scale={grow} origin={[x, 96]}>
      <Layer scaleY={squash} origin={[x, 96]}>
        <ellipse cx={x + 1} cy="96.8" rx="22" ry="2.8" fill="#000000" opacity="0.1" />
        {/* からだ(ふくらんだ つぼ) */}
        <path d={`M${x - 11} ${m} Q${x - 15} ${m + 6} ${x - 17} ${m + 16} Q${x - 20} ${m + 30} ${x - 12} 95 H${x + 12} Q${x + 20} ${m + 30} ${x + 17} ${m + 16} Q${x + 15} ${m + 6} ${x + 11} ${m} Z`} fill={POT} />
        <path d={`M${x + 8} ${m + 4} Q${x + 14} ${m + 8} ${x + 16} ${m + 18} Q${x + 18} ${m + 30} ${x + 11} 95 H${x + 12} Q${x + 20} ${m + 30} ${x + 17} ${m + 16} Q${x + 15} ${m + 6} ${x + 11} ${m} Z`} fill={POT_DARK} opacity="0.55" />
        {/* かざり の おび */}
        <path d={`M${x - 16.4} ${m + 13} Q${x} ${m + 19} ${x + 16.4} ${m + 13} V${m + 16} Q${x} ${m + 22} ${x - 16.4} ${m + 16} Z`} fill="#f4e3c2" />
        {/* くち の うらがわ と 米 */}
        <ellipse cx={x} cy={m} rx={JAR_RIM} ry="3" fill={POT_DARK} />
        <ellipse cx={x} cy={m + 0.4} rx={JAR_RIM - 1.4} ry="2.1" fill="#6b3f22" />
        <path d={`M${x - JAR_RIM + 1.2} ${m} Q${x} ${m - 12 * fill} ${x + JAR_RIM - 1.2} ${m} Q${x} ${m + 3.2} ${x - JAR_RIM + 1.2} ${m} Z`} fill={RICE} opacity={fill > 0 ? 1 : 0} />
        {/* くちの ふち(てまえ)*/}
        <path d={`M${x - JAR_RIM} ${m} Q${x} ${m + 6} ${x + JAR_RIM} ${m}`} fill="none" stroke={POT} strokeWidth="1.6" strokeLinecap="round" />
      </Layer>
    </Layer>
  )
}

/** かご から おちる 米つぶ。つぼの くちへ まっすぐ おちる */
function Grains({ t, from }: { readonly t: number; readonly from: Point }) {
  const show = during(t, POUR + 0.2, POUR_END - 0.1, 0.1)
  if (show <= 0) return null
  return (
    <g fill={RICE} opacity={show}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const p = (((t - POUR + i * 0.09) % 0.63) + 0.63) % 0.63 / 0.63
        const x = from[0] - (from[0] - JAR_X - 4) * p + Math.sin(i * 2.3) * 2.2 * p
        const y = from[1] + (JAR_MOUTH - 1 - from[1]) * p * p
        return <ellipse key={i} cx={x} cy={y} rx="0.9" ry="0.55" opacity={Math.min(1, p * 8)} />
      })}
    </g>
  )
}

const STAND_POSE = posture('stand', 'left')

/** 主役の 子の 場所 と かっこう。かごを かかえる → もち上げる → かたむける → おじぎ */
function kidAt(t: number): { readonly place: Placement; readonly face: Expression; readonly basket: { readonly at: Point; readonly tilt: number } | null } {
  const walking = walk(t, { from: 138, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 6 })
  const stand: Placement = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left', pose: STAND_POSE }
  if (t < ARRIVE) {
    const here: Placement = { ...walking, y: GROUND }
    const chest = holdPose(here, 'chest', 13)
    return { place: { ...here, pose: { ...walking.pose, ...chest.pose } }, face: 'worried', basket: { at: chest.at, tilt: 0 } }
  }
  const chest = holdPose(stand, 'chest', 13)
  const high = holdPose(stand, 'chest', 13)
  const lift = span(t, LIFT, LIFT + 0.7, easeInOut)
  const tilt = span(t, POUR, POUR + 0.7, easeInOut) * (1 - span(t, POUR_END, POUR_END + 0.5, easeInOut))
  const at: Point = [mix(lift, 0, 1, chest.at[0], high.at[0]), mix(lift, 0, 1, chest.at[1], high.at[1])]
  if (t < POUR_END + 0.5) {
    const pose: PersonPose = mixPose({ ...STAND_POSE, ...chest.pose }, { ...STAND_POSE, ...high.pose }, lift)
    const face: Expression = t < POUR ? 'strain' : t < POUR + 0.6 ? 'strain' : t < POUR_END ? 'smile' : 'joy'
    return { place: { ...stand, pose: { ...pose, torso: -3 * tilt } }, face, basket: { at, tilt } }
  }
  // かごを 足もとに おいて、かみさまに おじぎ
  const down = span(t, POUR_END + 0.5, POUR_END + 0.9, easeInOut)
  const bow = span(t, BOW, BOW + 0.55, easeInOut) * (1 - span(t, UP, UP + 0.5, easeInOut))
  const base: PersonPose = mixPose({ ...STAND_POSE, ...high.pose }, STAND_POSE, down)
  const bowing = posture('bow', 'left')
  const pose = mixPose(base, bowing, bow)
  return { place: { ...stand, pose }, face: bow > 0.5 ? 'closed' : 'joy', basket: null }
}

/** おいた かご(からっぽ)。足もとに ことんと おちる */
function BasketOnGround({ t, from }: { readonly t: number; readonly from: Point }) {
  const p = span(t, POUR_END + 0.5, POUR_END + 0.9, easeIn)
  if (p <= 0) return null
  const x = mix(p, 0, 1, from[0], KID_X + 10)
  const y = mix(p, 0, 1, from[1], 92.6)
  return <Basket x={x} y={y} width={12} />
}

/** いいことの きらきら。おじぎの あと、だん の まわりに ふる */
function Blessing({ t }: SceneProps) {
  const show = during(t, BOW + 0.5, INK + 0.2, 0.3)
  if (show <= 0) return null
  const spots = [
    [18, 30, 0],
    [42, 40, 0.5],
    [24, 70, 0.9],
    [44, 78, 0.3],
    [12, 54, 1.3],
    [38, 22, 0.7],
  ] as const
  return (
    <g opacity={show} fill={GOLD}>
      {spots.map(([x, y, delay], i) => {
        const p = (((t - BOW - delay) % 1.6) + 1.6) % 1.6 / 1.6
        const r = 1.6 + (i % 3) * 0.5
        return <path key={i} d={`M${x} ${y + p * 8 - r * 2} L${x + r * 0.7} ${y + p * 8} L${x} ${y + p * 8 + r * 2} L${x - r * 0.7} ${y + p * 8} Z`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** かごの おもさ で ふきでる あせ。むすめ ぢゃなく、子の あたまの よこ */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sweatAt: Point = [KID_X + 6, 58]
  const lastAt: Point = kid.basket?.at ?? [KID_X - 10, 52]
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={10} y={97} grow={span(t, 0.3, 0.8)} sway={wave(t, 3)} />
        <Flower x={112} y={96} color="#f58fb0" grow={span(t, 0.4, 0.9)} sway={wave(t, 3.4)} />
        <Altar t={t} />
        <Jar t={t} />
        <Layer opacity={span(t, WALK - 0.4, WALK - 0.1)}>
          <Person {...kid.place} look={LOOKS.girl} face={kid.face} gaze={0} />
          {kid.basket && (
            <Layer rotate={-68 * kid.basket.tilt} origin={kid.basket.at}>
              <Basket x={kid.basket.at[0]} y={kid.basket.at[1]} width={13} items={kid.basket.tilt < 0.05 ? [RICE, RICE, RICE] : []} />
            </Layer>
          )}
          <BasketOnGround t={t} from={lastAt} />
          <Grains t={t} from={[kid.basket ? kid.basket.at[0] - 6 : KID_X - 14, (kid.basket ? kid.basket.at[1] : 62) - 1]} />
          <Sweat t={t} x={sweatAt[0]} y={sweatAt[1] - 8} show={during(t, WALK + 0.3, ARRIVE, 0.2)} />
        </Layer>
        <Blessing t={t} />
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
    { at: 0, label: 'かみさまの だん と、からっぽの つぼ', sound: 'pop' },
    { at: WALK, label: '子が 米の かごを かかえて あるいてくる' },
    { at: LIFT, label: 'かごを つぼの 上へ かまえる' },
    { at: POUR, label: 'つぼに 米を さらさら いれる', sound: 'pop' },
    { at: BOW, label: 'つぼが いっぱい。かみさまに おじぎ', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '福 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
