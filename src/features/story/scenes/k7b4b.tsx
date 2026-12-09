/*
 * 筋(すじ): 力を 入れた うでに、竹みたいな まっすぐな すじ。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(竹)    … 空に のびた 竹の 葉(ひだりの 竹 と、みぎの 竹の 葉の むれ)
 *   7〜10画目(月)   … 子の ひだがわ。力こぶの ある うでと、からだ
 *   11・12画目(力)  … みぎがわ。力を 入れて もちあげた 石と、おろした あとの うで
 *   (絵と 字は だいたい 同じ 場所。字の 画は <Ink> が 書く)
 *
 * ながれ
 *   竹が まっすぐ のびる → 子が 石を みつけて、もちあげようと する(うーん)
 *   → ぐぐっと 力を 入れて あたまの 上まで もちあげる(あせ)
 *   → 石を おろして、うれしくて 力こぶを つくる → こぶに 竹みたいな まっすぐな すじが うかぶ
 *   → ほね が ひかって、絵が うすくなり、字「筋」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixPose, PALETTE, Person, personRig, posture, Rock, Sweat, walk, type Point } from '../sceneFigures'

const CHAR = '筋'

/** くぎり の時間(秒) */
const WALK = 0.9
const FIND = 2.4
const LIFT = 3.1
const OVER = 4.9
const DOWN = 6.0
const FLEX = 6.6
const INK = 8.0
const DONE = 11.2
const DURATION = 11.9

const GROUND = 96
const BOY_X = 38
const HEIGHT = 44
/** 石の まんなか。じめん → むねの まえ → あたまの 上 → じめん(すこし まえ) */
const ROCK_SIZE = 4.6
const ROCK_GROUND: Point = [55, 91.5]
const ROCK_CHEST: Point = [48, 72]
const ROCK_OVER: Point = [50, 57]
const ROCK_SET: Point = [60, 91.5]

const lerp = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** 石の いち(まんなか) */
function rockAt(t: number): Point {
  if (t < OVER - 0.9) return lerp(ROCK_GROUND, ROCK_CHEST, span(t, LIFT, OVER - 1.0, easeInOut))
  if (t < DOWN) return lerp(ROCK_CHEST, ROCK_OVER, span(t, OVER - 0.9, OVER, easeOut))
  return lerp(ROCK_OVER, ROCK_SET, span(t, DOWN, DOWN + 0.7, easeInOut))
}

/** 竹: 下から まっすぐ のびる。ふしが ある(あとで うでの すじと むすびつく) */
function Bamboo({ t, x, top, delay }: { readonly t: number; readonly x: number; readonly top: number; readonly delay: number }) {
  const grow = span(t, delay, delay + 0.7, easeOut)
  const sway = wave(t, 3.6) * 0.5
  const h = (GROUND + 1 - top) * Math.max(0, grow)
  const nodes = [0.2, 0.42, 0.64, 0.84]
  return (
    <Layer scaleY={Math.max(0.001, grow)} origin={[x, GROUND + 1]} rotate={sway} >
      <rect x={x - 2.2} y={GROUND + 1 - h / Math.max(0.001, grow)} width="4.4" height={GROUND + 1 - top} rx="2" fill="#6fc77f" />
      <rect x={x + 0.6} y={top} width="1.4" height={GROUND + 1 - top} fill="#55b86e" />
      {nodes.map((n) => (
        <rect key={n} x={x - 2.8} y={top + (GROUND + 1 - top) * n} width="5.6" height="1.5" rx="0.7" fill={PALETTE.leafDark} />
      ))}
    </Layer>
  )
}

/** 竹の 葉(1〜6画目): 竹の さきに ふわっと ひろがる */
function BambooLeaves({ t }: SceneProps) {
  const grow = span(t, 0.85, 1.4, backOut)
  const sway = wave(t, 3.1) * 1.4
  return (
    <Layer scale={Math.max(0.001, grow)} origin={[55, 28]} rotate={sway * 0.4}>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={n < 4 ? PALETTE.leaf : PALETTE.leafDark} width={n === 2 || n === 5 ? 3.6 : 3} />
      ))}
    </Layer>
  )
}

/** 石: 灰色の ごつごつした 石。ぷるぷる ふるえる(ちから) */
function HeavyRock({ t }: SceneProps) {
  const [x, y] = rockAt(t)
  const shake = during(t, OVER + 0.1, DOWN, 0.1) * wave(t, 0.14) * 0.5
  return <Rock x={x + shake} y={y + ROCK_SIZE * 0.6} size={ROCK_SIZE} />
}

/** 子の ポーズ: しゃがんで 石を つかむ → ぐぐっと たちあがり あたまの 上へ → おろす → 力こぶ */
function boyAt(t: number) {
  const walking = walk(t, { from: -12, to: BOY_X, start: WALK, end: FIND - 0.2, build: 'child', height: HEIGHT })
  const [rx, ry] = rockAt(t)
  const hands = { leftArm: { to: [rx - 2.4, ry + 2.2] as Point }, rightArm: { to: [rx + 1.6, ry + 3] as Point } }
  const squat = posture('squat', 'right')
  const stand = posture('stand', 'right')
  const up = span(t, LIFT, OVER - 1.0, easeInOut)
  const lifting = mixPose(squat, stand, up)
  const flex = span(t, FLEX, FLEX + 0.6, backOut)
  const flexing = {
    ...stand,
    // 力こぶ: うでを まえへ あげて、ひじを ぐっと まげる。てまえの うで
    leftArm: { swing: 55, bend: 112 },
    rightArm: { swing: 4, bend: 10 },
    torso: -3,
    head: -4,
  }
  const reaching = t >= FIND && t < DOWN + 0.8
  const walkPose = { ...walking.pose, torso: 4 }
  let pose
  if (t < FIND) pose = walkPose
  else if (reaching) pose = { ...lifting, ...hands, torso: (lifting.torso ?? 0) - 6 * span(t, OVER - 0.9, OVER) }
  else pose = mixPose({ ...stand, ...hands }, flexing, flex)
  // おろしおわる まで すこし かがむ
  const down = span(t, DOWN, DOWN + 0.7)
  if (t >= DOWN && t < DOWN + 0.8) pose = mixPose(pose, { ...squat, ...hands }, Math.sin(down * Math.PI) * 0.6)
  const face = t < FIND ? 'normal' : t < LIFT ? 'worried' : t < DOWN + 0.5 ? 'strain' : t < FLEX ? 'surprised' : 'joy'
  return { ...walking, y: GROUND, pose, face } as const
}

/** 力こぶ: かた と ひじの あいだに ふくらみ。竹みたいな まっすぐな すじ が うかぶ */
function Muscle({ t, boy }: { readonly t: number; readonly boy: ReturnType<typeof boyAt> }) {
  const p = span(t, FLEX + 0.3, FLEX + 0.9, backOut)
  if (p <= 0) return null
  const arm = personRig(boy).world.arms.left
  const [sx, sy] = arm.root
  const [ex, ey] = arm.mid
  const mx = (sx + ex) / 2
  const my = (sy + ey) / 2
  const ang = (Math.atan2(ey - sy, ex - sx) * 180) / Math.PI
  const glow = span(t, FLEX + 0.8, FLEX + 1.4) * (1 - span(t, INK - 0.3, INK))
  const pulse = 1 + wave(t, 0.9) * 0.04 * glow
  return (
    <g transform={`translate(${mx} ${my - 1.4}) rotate(${ang})`}>
      <Layer scale={Math.max(0, p) * pulse}>
        <ellipse cx="0" cy="-1.2" rx="7.4" ry="4.2" fill={PALETTE.skin} />
        <ellipse cx="0.4" cy="-0.2" rx="6.2" ry="2.1" fill={PALETTE.skinShade} opacity="0.55" />
        {/* 竹みたいに まっすぐな すじ(うでの 向きに ならぶ) */}
        {[-2.2, -0.9, 0.5].map((dy, i) => (
          <path key={dy} d={`M${-4.6 + i * 0.4} ${dy - 1.6} L${4.6 - i * 0.4} ${dy - 1.6}`} stroke={glow > 0.2 ? PALETTE.leafDark : PALETTE.barkDark} strokeWidth="0.55" strokeLinecap="round" opacity={0.4 + 0.5 * glow} fill="none" />
        ))}
      </Layer>
    </g>
  )
}

/** 力を 入れた ときの「ぐっ」の 3本線 */
function Power({ t }: SceneProps) {
  const show = during(t, FLEX + 0.4, INK - 0.2, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.9} stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round" fill="none">
      {[0, 1, 2].map((i) => {
        const a = (-50 + i * 22) * (Math.PI / 180)
        const k = 1 + wave(t, 0.6, i * 0.3) * 0.15
        return <path key={i} d={`M${60 + Math.cos(a) * 6} ${50 + Math.sin(a) * 6} L${60 + Math.cos(a) * 11 * k} ${50 + Math.sin(a) * 11 * k}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const boy = boyAt(t)
  const head = personRig(boy).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bamboo t={t} x={26} top={22} delay={0} />
        <Bamboo t={t} x={72} top={20} delay={0.1} />
        <BambooLeaves t={t} />
        <HeavyRock t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...boy} look={LOOKS.boy} />
          <Muscle t={t} boy={boy} />
          <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, OVER - 0.8, DOWN + 0.2, 0.2)} />
          <Power t={t} />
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
    { at: 0, label: '竹が まっすぐ のびる', sound: 'pop' },
    { at: WALK, label: '子が 石を みつける' },
    { at: LIFT, label: 'うーんと 力を 入れて もちあげる', sound: 'pop' },
    { at: DOWN, label: '石を おろす' },
    { at: FLEX, label: '力こぶに 竹みたいな すじ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '筋 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
