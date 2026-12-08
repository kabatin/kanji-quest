/*
 * 句(く): おじいさんが、くちから でる ことばを 五・七・五に ならべて、リボンで つつんで まとめる。(俳句)
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)     … リボンの おわりの はし(ななめに たれる しっぽ)
 *   2画目(フ・つつむ) … 手に もった リボン。ことばの わく を ぐるっと つつむ
 *   3・4・5画目(口)  … ことばを ならべる 四角い わく(「口」から 出た ことばの いれもの)
 *
 * ながれ
 *   おじいさんが あるいてきて たちどまる → すぅっと いきを すって、ことばを 口から だす
 *   → 5つぶ・7つぶ・5つぶ(五七五)の ことばが とんでいって、わくの なかに 3だん に ならぶ
 *   → おじいさんが リボンを ひっぱって ぐるっと つつむ → できた!と にっこり
 *   → ほね が ひかって、絵が うすくなり、字「句」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Person, personRig, Sigh, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '句'

/** くぎり の時間(秒) */
const WALK_START = 0.3
const WALK_END = 1.7
const FRAME = 1.9
/** ことばを 口から だす(5・7・5) */
const SAY = 2.5
const WRAP = 6.2
const INK = 8.0
const DONE = 10.9
const DURATION = 11.6

const GROUND = 96
/** おじいさんの こし の x。2画目の みぎの たて線 の すぐ みぎ */
const ELDER_X = 99
const ELDER_HEIGHT = 54
/** リボンを にぎる ばしょ(2画目の みぎ はし の あたり) */
const GRIP: readonly [number, number] = [87.5, 64]

const RIBBON = '#e8566b'
const RIBBON_SHADE = '#c63f56'
const FRAME_COLOR = '#fff1cf'
const FRAME_SHADE = '#e2c690'

/** ことばの つぶ。5つ・7つ・5つ。(だん ごとの いろ) */
const ROWS = [
  { count: 5, y: 58.5, from: 35, gap: 4.6, color: '#f27d9b', start: SAY },
  { count: 7, y: 64.5, from: 34, gap: 3.6, color: '#f5b83a', start: SAY + 1.0 },
  { count: 5, y: 70.5, from: 35, gap: 4.6, color: '#5aa9e6', start: SAY + 2.0 },
] as const
/** つぶ 1つの とびはじめ の ずれ と とぶ時間 */
const BEAD_GAP = 0.17
const BEAD_FLIGHT = 0.75

/** 口から でてくる ことば(つぶ)。5・7・5。とんで いって、わくの なかに おさまる */
function Beads({ t, mouth }: { readonly t: number; readonly mouth: readonly [number, number] }) {
  return (
    <>
      {ROWS.map((row) =>
        Array.from({ length: row.count }, (_, i) => {
          const begin = row.start + i * BEAD_GAP
          const p = span(t, begin, begin + BEAD_FLIGHT, easeOut)
          if (p <= 0) return null
          const slotX = row.from + i * row.gap
          const x = mouth[0] + (slotX - mouth[0]) * p
          // ふわっと うえへ もちあがって から おちつく
          const y = mouth[1] + (row.y - mouth[1]) * p - Math.sin(p * Math.PI) * 9
          const size = 0.6 + 0.4 * backOut(Math.min(1, p * 2.2))
          // おちついた つぶは、リズムに あわせて ちいさく はずむ
          const settle = p >= 1 ? Math.max(0, Math.sin((t - begin - BEAD_FLIGHT) * 9)) * Math.max(0, 1 - (t - begin - BEAD_FLIGHT) * 2.5) : 0
          return (
            <g key={`${row.y}-${i}`}>
              <circle cx={x} cy={y - settle * 1.2} r={1.6 * size} fill={row.color} />
              <circle cx={x - 0.5} cy={y - 0.5 - settle * 1.2} r={0.5 * size} fill="#ffffff" opacity="0.7" />
            </g>
          )
        }),
      )}
    </>
  )
}

/** ことばを いれる 四角い わく(口)。かげ を 1だん だけ つけて、うかせる */
function WordFrame({ t }: SceneProps) {
  const grow = span(t, FRAME, FRAME + 0.7, easeOut)
  if (grow <= 0) return null
  const parts = [3, 4, 5] as const
  return (
    <>
      {/* わくの なかの しろい かみ */}
      <rect x="29.5" y="52.5" width="30" height="22" rx="2.5" fill="#fffaf0" opacity={0.85 * grow} />
      <g transform="translate(0.9 1.1)" opacity={0.7}>
        {parts.map((n, i) => (
          <Bone key={n} char={CHAR} n={n} color={FRAME_SHADE} width={4.2} from={0} to={span(grow, i / 3, (i + 1) / 3)} />
        ))}
      </g>
      {parts.map((n, i) => (
        <Bone key={n} char={CHAR} n={n} color={FRAME_COLOR} width={3.6} from={0} to={span(grow, i / 3, (i + 1) / 3)} />
      ))}
    </>
  )
}

/** リボン。2画目で ぐるっと つつみ、1画目の はし が たれる。むすびめ の 小さな ちょうちょ付き */
function Ribbon({ t }: SceneProps) {
  const wrap = span(t, WRAP, WRAP + 1.3, easeInOut)
  const tail = span(t, WRAP + 1.2, WRAP + 1.7, easeOut)
  if (wrap <= 0) return null
  return (
    <>
      <g transform="translate(0.7 1)" opacity={0.55}>
        <Bone char={CHAR} n={2} color={RIBBON_SHADE} width={3.8} to={wrap} />
        <Bone char={CHAR} n={1} color={RIBBON_SHADE} width={3.8} to={tail} />
      </g>
      <Bone char={CHAR} n={2} color={RIBBON} width={3.2} to={wrap} />
      <Bone char={CHAR} n={1} color={RIBBON} width={3.2} to={tail} />
    </>
  )
}

/** おじいさんの かっこう。あるく → ことばを だす(顔が ひらく)→ リボンを にぎる → よろこぶ */
function elderAt(t: number) {
  const w = walk(t, { from: ELDER_X + 28, to: ELDER_X, start: WALK_START, end: WALK_END, build: 'elder', height: ELDER_HEIGHT, armSwing: 14 })
  const saying = during(t, SAY - 0.1, SAY + 3.3, 0.1)
  const grip = span(t, WRAP - 0.5, WRAP - 0.1, easeOut)
  const cheer = span(t, WRAP + 1.9, WRAP + 2.3, easeOut)
  // ことば を 口で かたる とき の、手の ふり(てまえの うで = 右うで)
  const talk = mixLimb({ swing: 5, bend: 8 }, { swing: 28 + wave(t, 0.9) * 12, bend: 46 }, saying)
  const right = t < WALK_END ? (w.pose.rightArm ?? talk) : mixLimb(talk, { to: GRIP }, grip)
  const pose: PersonPose = t < WALK_END ? { ...w.pose } : { rightArm: right, leftArm: { swing: 4, bend: 8 }, torso: 0, head: saying > 0.5 && cheer < 0.5 ? -3 : 0 }
  const open = saying > 0 && cheer < 0.5 && Math.sin(t * 11) > 0
  const face: Expression = t < WALK_END ? 'normal' : cheer > 0 ? 'joy' : open ? 'joy' : saying > 0 ? 'smile' : 'normal'
  return { ...w, y: GROUND, pose, face }
}

/** ことばの つぶ を はこぶ 「ふぅ」。はじめの いきの すぅ(てんきを ひとつ) */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const elder = elderAt(t)
  const rig = personRig(elder)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // 口 の いち(左むき の 顔の まえがわ)
  const mouth: readonly [number, number] = [head[0] - headR * 0.9, head[1] + headR * 0.3]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const ribbonDone = span(t, WRAP + 1.3, WRAP + 1.7)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 12]} clouds={[[40, 8, 0.8]]} />
        <WordFrame t={t} />
        <Beads t={t} mouth={mouth} />
        <Ribbon t={t} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.2)}>
          <Person {...elder} look={LOOKS.elder} />
          <Sigh x={head[0] - 7} y={head[1] + 2} p={span(t, SAY - 0.5, SAY, easeOut)} show={during(t, SAY - 0.5, SAY, 0.1)} />
          <Hearts t={t} x={head[0] - 4} y={head[1] - 9} show={mix(t, WRAP + 1.9, WRAP + 2.2, 0, 1) * during(t, WRAP + 1.9, INK - 0.1, 0.2) * ribbonDone} />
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
    { at: 0, label: 'おじいさんが あるいてくる', sound: 'pop' },
    { at: FRAME, label: 'ことばを いれる わくが できる' },
    { at: SAY, label: '口から ことばが でる。五・七・五', sound: 'pop' },
    { at: WRAP, label: 'リボンで ぐるっと つつんで まとめる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '句 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
