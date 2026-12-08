/*
 * 種(たね): あきの たんぼ。いねの ほに たねが いっぱい みのって、おもくて たれる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … いねの ほ。たねが つまって、おもくて 左へ たれさがる
 *   2・4・5画目 … いねの は(よこへ ひろがる はと、たれる は)
 *   3画目(丨)  … いねの くき
 *   6〜14画目  … 子どもが かかえた たねの ふくろ(7〜11画目は ふくろの かたち、12画目は 子どもの からだ)
 *                  (ぴったりは 重ならない。だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   たんぼで いねが のびる → ほに たねが つまって、おもくて ほが たれる
 *   → たねの ふくろを かかえた 子が「おもい…」と ふうふう あるいてくる
 *   → ふと 見上げて、いねの ほも おもそうに たれているのを 見つけて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「種」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixColor, Notice, PALETTE, Person, personRig, shade, Sweat, walk, type Expression } from '../sceneFigures'

const CHAR = '種'

/** くぎり の時間(秒) */
const GROW = 1.0
const FILL_FROM = 1.0
const DROOP_TO = 3.0
/** 子が あるきはじめる・ついて 立ちどまる */
const COME = 2.4
const ARRIVE = 5.0
/** ほを 見つけて「あっ」・にっこり */
const NOTICE = 5.2
const SMILE = 6.1
const INK = 7.7
const DONE = 11.0
const DURATION = 11.6

const GROUND = 96
const GOLD = '#e8b93c'
const GOLD_DARK = '#c9962a'
/** 子の こし の x。ふくろ は その てまえ(左)に かかえる */
const KID_X = 82
const KID_HEIGHT = 44
/** 1画目(ほ)の つけね。ここを じくに たれる */
const EAR_ROOT: readonly [number, number] = [38.5, 14.9]
/** 1画目の 通り道の点(ほに たねを ならべる ばしょ) */
const EAR_POINTS: readonly (readonly [number, number])[] = [
  [36.5, 18.1],
  [33.2, 20.2],
  [29.7, 21.9],
  [26.1, 23.5],
  [22.4, 25],
  [18.7, 26.4],
]

/** ほに ならぶ たねの ばしょ(通り道の点と、そのまんなか) */
const EAR_GRAINS: readonly (readonly [number, number])[] = [EAR_ROOT, ...EAR_POINTS].flatMap((pt, i, all) => (i === 0 ? [pt] : [[(all[i - 1][0] + pt[0]) / 2, (all[i - 1][1] + pt[1]) / 2] as const, pt]))

/** いね 1ぽん。くき・は・ほ。ほは たねが ふえて おもくなり、たれる */
function RicePlant({ t }: SceneProps) {
  const stalk = span(t, 0, GROW * 0.7, backOut)
  const blades = span(t, 0.35, GROW + 0.2, backOut)
  const fill = span(t, FILL_FROM, DROOP_TO - 0.4, easeInOut)
  // おもみで ほが たれる。たれきった あとも、すこし ゆれる
  const droop = span(t, FILL_FROM + 0.4, DROOP_TO, easeOut)
  const nod = wave(t, 2.4) * 1.3 * droop
  const earRotate = 68 * (1 - droop) + nod
  const earColor = mixColor(PALETTE.rice, GOLD, fill)
  const leafColor = PALETTE.rice
  return (
    <>
      <ellipse cx="31" cy="97.6" rx={13 * stalk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={stalk} origin={[31, GROUND]}>
        <Bone char={CHAR} n={3} color={leafColor} width={3.4} />
        {/* ほの つけねへ つづく くびすじ */}
        <path d="M30.1 25 Q30.6 19 38.5 14.9" fill="none" stroke={leafColor} strokeWidth="2.4" strokeLinecap="round" />
      </Layer>
      <Layer scale={blades} origin={[31, 60]}>
        {[2, 4, 5].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={shade(leafColor, 0.08)} width={n === 5 ? 2.6 : 3} />
        ))}
      </Layer>
      <Layer rotate={earRotate} origin={EAR_ROOT} opacity={span(t, 0.45, 0.8)}>
        <Bone char={CHAR} n={1} color={earColor} width={2.4} />
        {EAR_GRAINS.map(([px, py], i) => {
          // たねは ほから ぶらさがる。ふえるほど おおきく
          const size = Math.max(0, fill * (i % 2 ? 1 : 0.88))
          const cx = px + (i % 2 ? 1.1 : -0.3)
          const cy = py + (i % 2 ? 2.3 : 1.7)
          return <ellipse key={px} cx={cx} cy={cy} rx={1.05 * size} ry={1.85 * size} transform={`rotate(24 ${cx} ${cy})`} fill={GOLD} stroke={GOLD_DARK} strokeWidth="0.35" />
        })}
      </Layer>
    </>
  )
}

/** とおくの いね。みのって たれている(あきの たんぼ) */
function FarRice({ x, h, t }: { readonly x: number; readonly h: number; readonly t: number }) {
  const sway = wave(t + x, 3.1) * 0.6
  const top = GROUND - 2 - h
  return (
    <g>
      <path d={`M${x} ${GROUND - 2} Q${x + 0.3} ${top + 4} ${x + 1 + sway} ${top}`} fill="none" stroke={PALETTE.leaf} strokeWidth="1.3" strokeLinecap="round" />
      <path d={`M${x + 1 + sway} ${top} Q${x + 5 + sway} ${top - 1} ${x + 6 + sway} ${top + 3.5}`} fill="none" stroke={GOLD} strokeWidth="2.2" strokeLinecap="round" />
      <path d={`M${x + 1 + sway} ${top} Q${x + 5 + sway} ${top - 1} ${x + 6 + sway} ${top + 3.5}`} fill="none" stroke={GOLD_DARK} strokeWidth="0.5" strokeDasharray="1 1.2" strokeLinecap="round" />
    </g>
  )
}

const FAR_RICE: readonly { readonly x: number; readonly h: number }[] = [
  { x: 49, h: 15 },
  { x: 56, h: 17 },
  { x: 62, h: 14 },
  { x: 97, h: 16 },
  { x: 103, h: 14 },
  { x: 107, h: 17 },
]

/** たねの ふくろ(x, y は まんなか)。はちきれそうに ふくらんで、くちを ひもで むすぶ */
function Sack({ x, y, w }: { readonly x: number; readonly y: number; readonly w: number }) {
  const h = w * 0.95
  const body = `M${x - 0.5 * w} ${y + 0.5 * h} Q${x - 0.6 * w} ${y - 0.1 * h} ${x - 0.32 * w} ${y - 0.36 * h} L${x - 0.18 * w} ${y - 0.5 * h} L${x + 0.18 * w} ${y - 0.5 * h} L${x + 0.32 * w} ${y - 0.36 * h} Q${x + 0.6 * w} ${y - 0.1 * h} ${x + 0.5 * w} ${y + 0.5 * h} Q${x} ${y + 0.6 * h} ${x - 0.5 * w} ${y + 0.5 * h} Z`
  return (
    <g>
      <path d={body} fill="#dcbb80" stroke="#dcbb80" strokeWidth="0.8" strokeLinejoin="round" />
      <path d={`M${x + 0.12 * w} ${y - 0.3 * h} Q${x + 0.4 * w} ${y} ${x + 0.34 * w} ${y + 0.42 * h}`} fill="none" stroke="#c39f62" strokeWidth={w * 0.09} strokeLinecap="round" />
      {/* くちから のぞく たね */}
      <ellipse cx={x - 0.06 * w} cy={y - 0.56 * h} rx={w * 0.1} ry={w * 0.13} fill={GOLD} transform={`rotate(-20 ${x - 0.06 * w} ${y - 0.56 * h})`} />
      <ellipse cx={x + 0.07 * w} cy={y - 0.57 * h} rx={w * 0.1} ry={w * 0.13} fill={GOLD_DARK} transform={`rotate(20 ${x + 0.07 * w} ${y - 0.57 * h})`} />
      <rect x={x - 0.24 * w} y={y - 0.44 * h} width={0.48 * w} height={w * 0.09} rx={w * 0.04} fill="#9a6b3c" />
    </g>
  )
}

/** 主役の 子。たねの ふくろを かかえて、おもそうに あるいてくる */
function Kid({ t }: SceneProps) {
  if (t < COME - 0.2) return null
  const walking = walk(t, { from: 130, to: KID_X, start: COME, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 4, step: KID_HEIGHT * 0.2 })
  const look = span(t, ARRIVE, NOTICE + 0.4, easeInOut)
  const walkingNow = t < ARRIVE
  // おもみで うしろへ のけぞる(かかえて あるく とき)。見上げる ときは あたまを あげる
  const torso = walkingNow ? -5 : -5 + 3 * look
  const head = walkingNow ? 6 : mix(t, ARRIVE, NOTICE + 0.4, 6, -10, easeInOut)
  const place = { ...walking, y: GROUND, pose: { ...walking.pose, torso, head } }
  const hold = holdPose(place, 'chest', 15)
  const face: Expression = t < ARRIVE ? 'strain' : t < SMILE ? 'surprised' : 'joy'
  const rig = personRig({ ...place, pose: { ...place.pose, ...hold.pose } })
  const headAt = rig.world.head
  return (
    <>
      <Person {...place} pose={{ ...place.pose, ...hold.pose }} look={LOOKS.boy} face={face} held={<Sack x={hold.at[0]} y={hold.at[1]} w={15} />} />
      <Sweat t={t} x={headAt[0] + 7} y={headAt[1] - 3} show={during(t, COME + 0.5, ARRIVE + 0.2, 0.3)} dir={1} />
      <Notice x={headAt[0] - 8} y={headAt[1] - 9} r={3} show={during(t, NOTICE, NOTICE + 0.8, 0.15)} dir={-1} />
    </>
  )
}

/** そらを わたる 小鳥(にぎやかし) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 1.2, 4.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={12 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0, 2.5, 0.2, 0.55)} />
        {FAR_RICE.map((r) => (
          <FarRice key={r.x} x={r.x} h={r.h} t={t} />
        ))}
        <RicePlant t={t} />
        <PassingBird t={t} />
        <Kid t={t} />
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
    { at: 0, label: 'たんぼで いねが のびる', sound: 'pop' },
    { at: FILL_FROM + 0.4, label: 'ほに たねが つまって、おもくて たれる' },
    { at: COME, label: 'たねの ふくろを かかえた 子が あるいてくる' },
    { at: NOTICE, label: 'いねの ほも おもそうに たれている', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '種 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
