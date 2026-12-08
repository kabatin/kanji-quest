/*
 * 程(てい・ほど): とれた いねを ますで はかる。どれほど とれたかな。
 *
 * ほね(画と絵の対応)
 *   禾(いね)
 *   1画目(ノ)  … みのって おもく たれた いねの ほ
 *   2画目(一)  … よこに のびた いねの は
 *   3画目(丨)  … いねの くき
 *   4・5画目   … 左右に ひらいた いねの は
 *   呈(てい)
 *   6〜8画目   … ますを あたまの 上に かかげた ところ(ます の わく)
 *   9〜12画目  … ますを かかげて 立つ のうかの 人(うで・からだ・あし もと)
 *     (人も ますも 字より 小さく 描く。だいたい 同じ 場所 に 重なれば よい)
 *
 * ながれ
 *   いねが そだって 金色に みのる → のうかの 人が、とれた いねの はいった ますを かかえて あるいてくる
 *   → 立ち止まって「どれほど とれたかな?」と ますを のぞく
 *   → ますを あたまの 上に かかげて みる。たくさん とれた! と 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「程」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, HANG_ARM, holdPose, LOOKS, mixColor, mixLimb, Person, personRig, Question, shade, Sweat, turnAround, walk, type Expression, type PersonPose, type Placement, type Point } from '../sceneFigures'

const CHAR = '程'

/** くぎり の時間(秒) */
const RIPE = 1.5
const WALK = 1.5
const TURN = 3.7
const WONDER = 4.0
const LIFT = 5.0
const JOY = 5.9
const INK = 7.2
const DONE = 10.6
const DURATION = 11.2

const GROUND = 91.5
const FARMER_X = 72
const HEIGHT = 58
const MASU_W = 19

const GOLD = '#f2c84b'
const GOLD_DARK = '#d9a636'
const STEM_GREEN = '#7fc35f'
const MASU_WOOD = '#c98f55'

/** いね。くき・ほ・は を ほねで 描く。みのると 緑から 金色に かわり、ほ が おもく たれる */
function RicePlant({ t }: SceneProps) {
  const grow = span(t, 0, 0.9, backOut)
  const ripe = span(t, 0.7, RIPE)
  const sway = wave(t, 3.2) * 0.9
  const leaf = mixColor(STEM_GREEN, '#a9c75a', ripe)
  const ear = mixColor('#9fcf6a', GOLD, ripe)
  return (
    <>
      <ellipse cx="33.5" cy="98.2" rx={9 * grow} ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.7 + 0.3 * grow} scaleY={grow} origin={[33.5, 97.6]} rotate={sway * 0.5}>
        <Bone char={CHAR} n={3} color={leaf} width={2.6} />
        <Bone char={CHAR} n={2} color={leaf} width={1.8} />
        <Bone char={CHAR} n={4} color={leaf} width={1.8} />
        <Bone char={CHAR} n={5} color={leaf} width={1.8} />
        <Bone char={CHAR} n={1} color={ear} width={3.4} />
        <Bone char={CHAR} n={1} color={shade(ear, 0.18)} width={0.8} />
      </Layer>
      {/* ねもとの 小さな 株 */}
      <Layer scale={grow} origin={[33.5, 97.6]}>
        <path d="M27 98 Q29 92 27.5 86 M40 98 Q38 93 39.5 88 M23 98 Q25 94 24 90" fill="none" stroke={leaf} strokeWidth="1.5" strokeLinecap="round" />
      </Layer>
    </>
  )
}

/** ます。まえから 見た はこ。上に、こんもり いねの もみ(つぶ)が もられている */
function Masu({ x, y, width, heap = 1, glint = 0 }: { readonly x: number; readonly y: number; readonly width: number; readonly heap?: number; readonly glint?: number }) {
  const w = width
  const h = w * 0.62
  const top = y - h / 2
  const grains: readonly (readonly [number, number])[] = [[-0.3, 0], [-0.1, 0.04], [0.12, -0.02], [0.3, 0.04], [0, -0.1], [-0.2, -0.08], [0.2, -0.1]]
  return (
    <g data-part="masu">
      {/* もられた もみ */}
      <path d={`M${x - w * 0.46} ${top + 0.6} Q${x - w * 0.3} ${top - w * 0.3 * heap} ${x} ${top - w * 0.34 * heap} Q${x + w * 0.3} ${top - w * 0.3 * heap} ${x + w * 0.46} ${top + 0.6} Z`} fill={GOLD} />
      {grains.map(([gx, gy]) => (
        <ellipse key={`${gx}${gy}`} cx={x + gx * w} cy={top - w * (0.12 + gy) * heap} rx={w * 0.04} ry={w * 0.022} fill={GOLD_DARK} transform={`rotate(${gx * 90} ${x + gx * w} ${top - w * (0.12 + gy) * heap})`} />
      ))}
      {/* はこ */}
      <path d={`M${x - w / 2} ${top} H${x + w / 2} L${x + w * 0.44} ${y + h / 2} H${x - w * 0.44} Z`} fill={MASU_WOOD} />
      <path d={`M${x - w * 0.46} ${top + h * 0.5} H${x + w * 0.46}`} stroke={shade(MASU_WOOD, 0.22)} strokeWidth={w * 0.05} />
      <rect x={x - w / 2 - w * 0.03} y={top - w * 0.05} width={w * 1.06} height={w * 0.12} rx={w * 0.05} fill={shade(MASU_WOOD, 0.14)} />
      {glint > 0 && (
        <g opacity={glint} fill="#fffbe0">
          {([[-0.38, -0.5, 1], [0.32, -0.6, 0.8], [0.02, -0.82, 1.2]] as const).map(([gx, gy, s]) => (
            <path key={gx} d={`M${x + gx * w} ${top + gy * w - 1.6 * s} L${x + gx * w + 0.5 * s} ${top + gy * w - 0.5 * s} L${x + gx * w + 1.6 * s} ${top + gy * w} L${x + gx * w + 0.5 * s} ${top + gy * w + 0.5 * s} L${x + gx * w} ${top + gy * w + 1.6 * s} L${x + gx * w - 0.5 * s} ${top + gy * w + 0.5 * s} L${x + gx * w - 1.6 * s} ${top + gy * w} L${x + gx * w - 0.5 * s} ${top + gy * w - 0.5 * s} Z`} />
          ))}
        </g>
      )}
    </g>
  )
}

interface Farmer {
  readonly place: Placement
  readonly pose: PersonPose
  readonly masu: Point
  readonly face: Expression
  readonly squash: number
}

/** のうかの 人(主役)。あるいてきて、立ち止まり、ますを かかげる */
function farmerAt(t: number): Farmer {
  const walking = walk(t, { from: 128, to: FARMER_X, start: WALK, end: TURN, build: 'adult', height: HEIGHT, armSwing: 10 })
  const turn = turnAround(t, TURN, 'left', 'front')
  if (t < TURN + 0.15) {
    const side: Placement = { ...walking, y: GROUND }
    const hold = holdPose(side, 'chest', MASU_W)
    return { place: { ...side, ...(t < TURN ? {} : turn) }, pose: { ...walking.pose, ...hold.pose, torso: 3, head: 6 }, masu: hold.at, face: 'worried', squash: t < TURN ? 1 : turn.squash }
  }
  const base: Placement = { x: FARMER_X, y: GROUND, facing: 'front', build: 'adult', height: HEIGHT, pose: {} }
  const chest = holdPose(base, 'chest', MASU_W)
  const over = holdPose(base, 'overhead', MASU_W)
  const k = span(t, LIFT, LIFT + 0.9, easeInOut)
  const peek = during(t, WONDER, LIFT, 0.2)
  const hop = Math.abs(wave(t - JOY, 0.55)) * 2 * during(t, JOY, JOY + 1.6, 0.15)
  const face: Expression = t < WONDER + 0.1 ? 'normal' : t < LIFT ? 'surprised' : t < JOY ? 'smile' : 'joy'
  const pose: PersonPose = {
    rightArm: mixLimb(chest.pose.rightArm ?? HANG_ARM, over.pose.rightArm ?? HANG_ARM, k),
    leftArm: mixLimb(chest.pose.leftArm ?? HANG_ARM, over.pose.leftArm ?? HANG_ARM, k),
    head: 8 * peek - 3 * k,
  }
  const masu: Point = [chest.at[0] + (over.at[0] - chest.at[0]) * k, chest.at[1] + (over.at[1] - chest.at[1]) * k - hop - 2.5 * k]
  return { place: { ...base, ...turn, lift: hop }, pose, masu, face, squash: turn.squash }
}

/** あるきの おわりに 見える ほこり でなく、しあわせの もみ つぶ。かかげた とき ぽんと とびだして おちる */
function Grains({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const p = span(t, JOY, JOY + 1.2)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill={GOLD}>
      {[-1, -0.4, 0.5, 1].map((dir, i) => (
        <ellipse key={dir} cx={x + dir * 9 * easeOut(p)} cy={y - 8 * Math.sin(p * Math.PI) * (1 - i * 0.12) + 12 * p * p} rx="0.9" ry="0.55" opacity={1 - p} transform={`rotate(${dir * 60 + p * 200} ${x + dir * 9 * easeOut(p)} ${y})`} />
      ))}
    </g>
  )
}

/** 空を とおる 小鳥(にぎやかし) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 2.0, 4.8)
  if (p <= 0 || p >= 1) return null
  return <Bird x={110 - p * 90} y={10 + Math.sin(p * 6) * 2.5} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const farmer = farmerAt(t)
  const person = { ...farmer.place, pose: farmer.pose, squash: farmer.squash }
  const head = personRig({ ...farmer.place, pose: farmer.pose }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const glint = during(t, LIFT + 0.7, JOY + 1.6, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <RicePlant t={t} />
        <PassingBird t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Person
            {...person}
            look={{ ...LOOKS.man, hat: 'straw' }}
            face={farmer.face}
            gaze={0}
            gazeY={t >= TURN && t < LIFT ? 1 : 0}
            held={<Masu x={farmer.masu[0]} y={farmer.masu[1]} width={MASU_W} heap={mix(t, JOY, JOY + 0.3, 1, 1.15)} glint={glint} />}
          />
          <Sweat t={t} x={head[0] + 9} y={head[1] - 4} show={during(t, WALK + 0.3, TURN, 0.25) * 0.8} />
          <Question x={head[0] + 11} y={head[1] - 10} show={during(t, WONDER, LIFT - 0.1, 0.25)} t={t} />
          <Grains t={t} x={farmer.masu[0]} y={farmer.masu[1]} />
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
    { at: 0, label: 'いねが そだって みのる', sound: 'pop' },
    { at: WALK, label: 'のうかの 人が、とれた いねを ますに入れて はこんでくる' },
    { at: WONDER, label: '「どれほど とれたかな?」', sound: 'pop' },
    { at: LIFT, label: 'ますを かかげて みる' },
    { at: JOY, label: 'たくさん とれた! 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '程 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
