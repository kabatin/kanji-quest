/*
 * 卵(たまご): いけの かえるが うんだ、ぷるぷるの ふくろが ふたつ。なかに くろい つぶが ぽつん。
 *
 * ほね(画と絵の対応)
 *   1〜4画目 … ひだりの ふくろ(ぷるぷるの ゼリー)と、なかの くろい つぶ(3画目)
 *   5〜7画目 … みぎの ふくろと、なかの くろい つぶ(6画目)
 *   (字の 形に 合わせて ゆがめず、ふくろ は 水の上に ぷかぷか うかべる。だいたい 同じ 場所・同じ 大きさ)
 *
 * ながれ
 *   子が いけに きて、ひまそうに 水面を のぞく(つまらない)
 *   → かえるが ぽちゃんと もぐって、あとに ぷるぷるの ふくろが ふたつ うかぶ
 *   → 子は「なに これ?」とびっくり、しゃがんで よく 見ると なかに くろい つぶ!
 *   → 「かえるの たまご だ!」と 大よろこび → ほね が ひかって、絵が うすくなり、字「卵」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, Pond, posture, walk } from '../sceneFigures'

const CHAR = '卵'

/** くぎり の時間(秒) */
const WALK_START = 0.6
const WALK_END = 2.0
/** かえるが もぐる */
const DIVE = 2.5
/** ふくろ が うかぶ */
const BAGS = 2.7
/** 子が しゃがんで のぞく */
const SQUAT = 3.7
/** くろい つぶ が 見える */
const DOTS = 4.6
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 17
/** いけ の 場所 */
const POND = { x: 70, y: 77, rx: 36, ry: 15 } as const
/** ふくろ の 場所(ひだり・みぎ)。ひだり の ほうが すこし 大きい */
const BAGS_AT = [
  { x: 50, y: 74, rx: 11, ry: 8.4, delay: 0 },
  { x: 84, y: 69, rx: 10, ry: 7.6, delay: 0.25 },
] as const

/** ぷるぷる ゆれる ふくろ。とうめいな ゼリー に くろい つぶ */
function Bag({ t, x, y, rx, ry, delay }: { readonly t: number; readonly x: number; readonly y: number; readonly rx: number; readonly ry: number; readonly delay: number }) {
  const born = span(t, BAGS + delay, BAGS + delay + 0.5, backOut)
  if (born <= 0) return null
  const grow = Math.max(0, born)
  // ぷるぷる: たて と よこ が ぎゃくに のびちぢみ する
  const jelly = wave(t, 0.7, delay) * 0.05
  const dot = span(t, DOTS + delay * 0.5, DOTS + delay * 0.5 + 0.4, backOut)
  const bob = wave(t, 2.2, delay) * 0.7
  return (
    <Layer x={0} y={bob} scaleX={grow * (1 + jelly)} scaleY={grow * (1 - jelly)} origin={[x, y + ry]}>
      <ellipse cx={x} cy={y + ry + 0.8} rx={rx * 0.9} ry={ry * 0.25} fill="#000000" opacity="0.1" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#d9f2ee" opacity="0.92" />
      <ellipse cx={x} cy={y + ry * 0.25} rx={rx * 0.85} ry={ry * 0.7} fill="#bfe6e2" opacity="0.7" />
      <path d={`M${x - rx * 0.6} ${y - ry * 0.35} Q${x - rx * 0.4} ${y - ry * 0.75} ${x - rx * 0.05} ${y - ry * 0.78}`} fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
      {/* くろい つぶ。ぽつん と あらわれる */}
      <circle cx={x} cy={y} r={Math.max(0, 2.6 * dot)} fill="#2b2b33" />
      <circle cx={x - 0.8} cy={y - 0.9} r={Math.max(0, 0.7 * dot)} fill="#ffffff" opacity="0.8" />
    </Layer>
  )
}

/** いけ の かえる。いけ の まんなかに すわって いて、ぽちゃんと もぐる */
function Frog({ t }: SceneProps) {
  const sit = span(t, 0.3, 0.8)
  const dive = span(t, DIVE - 0.4, DIVE + 0.25, easeInOut)
  if (sit <= 0 || dive >= 1) return null
  // はねて 水に はいる(うえ→した)
  const arc = Math.sin(Math.min(1, dive * 1.4) * Math.PI) * 5
  const fx = 66 - dive * 6
  const fy = 74 - arc + dive * 9
  const breath = wave(t, 1.2) * 0.35
  return (
    <g opacity={sit * (1 - Math.max(0, dive - 0.6) / 0.4)}>
      <ellipse cx={fx} cy={fy + 3.2} rx={5.4} ry={1.3} fill="#000000" opacity="0.1" />
      {/* うしろあし */}
      <ellipse cx={fx - 3.6} cy={fy + 1.6} rx={3.2} ry={1.8} fill={PALETTE.leafDark} />
      <ellipse cx={fx + 3.6} cy={fy + 1.6} rx={3.2} ry={1.8} fill={PALETTE.leafDark} />
      {/* からだ */}
      <ellipse cx={fx} cy={fy} rx={5.2} ry={3.7 + breath} fill={PALETTE.leaf} />
      <ellipse cx={fx} cy={fy + 1.2} rx={3.2} ry={2} fill="#d6efb0" />
      {/* あたま と め */}
      <circle cx={fx - 2.6} cy={fy - 3.5} r={1.9} fill={PALETTE.leaf} />
      <circle cx={fx + 2.6} cy={fy - 3.5} r={1.9} fill={PALETTE.leaf} />
      <circle cx={fx - 2.6} cy={fy - 3.6} r={1.1} fill="#ffffff" />
      <circle cx={fx + 2.6} cy={fy - 3.6} r={1.1} fill="#ffffff" />
      <circle cx={fx - 2.4} cy={fy - 3.5} r={0.6} fill="#2b2b33" />
      <circle cx={fx + 2.8} cy={fy - 3.5} r={0.6} fill="#2b2b33" />
    </g>
  )
}

/** かえるが もぐった あとの 水しぶき と なみ */
function Splash({ t }: SceneProps) {
  const p = span(t, DIVE + 0.1, DIVE + 0.9)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.9" strokeLinecap="round">
      <ellipse cx={60} cy={80} rx={2 + p * 9} ry={0.8 + p * 3} />
      <path d={`M${60 - 3} ${78 - p * 5} v-2 M${60 + 3} ${78 - p * 6} v-2.4 M60 ${77 - p * 7} v-2.4`} />
    </g>
  )
}

/** 子。ひだり の きしに きて、のぞきこむ */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -22, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: 44 })
  const crouch = span(t, SQUAT, SQUAT + 0.6, easeInOut)
  const wonder = t >= BAGS + 0.4 && t < DOTS
  const face = t < BAGS + 0.4 ? 'normal' : wonder ? 'surprised' : t < DOTS + 0.6 ? 'surprised' : 'joy'
  const poseDown = posture('squat', 'right')
  // しゃがんで、てまえの うで で ふくろ を さす。よろこぶと りょうて を あげる
  const point = span(t, DOTS - 0.3, DOTS + 0.2, easeOut)
  const cheer = span(t, DOTS + 0.9, DOTS + 1.4, backOut)
  const rightArm = mixLimb(mixLimb(poseDown.rightArm ?? { swing: 4, bend: 88 }, { to: [38, 80] }, point), { swing: 150, bend: 20 }, cheer)
  const leftArm = mixLimb(poseDown.leftArm ?? { swing: 8, bend: 80 }, { swing: 150, bend: 20 }, cheer)
  const stand = t < SQUAT ? w.pose : { ...poseDown, rightArm, leftArm }
  const crouchPose = t < SQUAT ? w.pose : crouch < 1 ? { ...mixPose(w.pose, poseDown, crouch), rightArm, leftArm } : stand
  return <Person {...w} y={GROUND} face={face} look={LOOKS.girl} gaze={0} pose={crouchPose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Pond t={t} {...POND} fill={span(t, 0, 0.7, easeOut)} />
        <Frog t={t} />
        <Splash t={t} />
        {BAGS_AT.map((b) => (
          <Bag key={b.x} t={t} {...b} />
        ))}
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.1)}>
          <Kid t={t} />
        </Layer>
        <Notice x={27} y={50} r={3} show={during(t, BAGS + 0.5, SQUAT + 0.5, 0.15)} />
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
    { at: 0, label: 'いけに かえるが いる', sound: 'pop' },
    { at: WALK_START, label: '子が いけに やってくる' },
    { at: DIVE, label: 'かえるが ぽちゃん', sound: 'pop' },
    { at: BAGS, label: 'ぷるぷるの ふくろが ふたつ', sound: 'pop' },
    { at: DOTS, label: 'なかに くろい つぶ。かえるの たまご!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '卵 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
