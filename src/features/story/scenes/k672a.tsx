/*
 * 未(いまだ ~ない・み): 木の てっぺんの みじかい えだ。まだ のびて いない けど、これから のびる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 木の いちばん上の、みじかい えだ(先に これから のびる 芽が 出る)
 *   2画目(一)  … その下の、長くて よこに のびた えだ(上の えだ が みじかい のが わかる)
 *   3画目(丨)  … 木の みき
 *   4・5画目   … 左右に たれた えだ
 *
 * ながれ
 *   木が そだつ → 子が バケツを もって あるいてくる
 *   → てっぺんの みじかい えだを 見あげて「なんで みじかいの?」と こまる
 *   → ねもとに 水を あげる → 上の えだの 先に ちいさな 芽が ぽん と 出て、子は びっくり、にっこり
 *   → 「これから のびるんだ」→ ほね が ひかって、絵が うすくなり、字「未」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bucket, Butterfly, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, walk, type PersonPose } from '../sceneFigures'

const CHAR = '未'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
/** てっぺんを 見あげて こまる */
const LOOK = 2.7
/** 水を あげはじめる */
const POUR = 4.1
const POUR_END = 5.6
/** 芽が ぽん と 出る */
const BUD = 5.8
const INK = 7.6
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const KID_X = 32
const KID_HEIGHT = 44
/** バケツを かたむける とき の 手の 場所(木の みき の てまえ ひだり) */
const POUR_HAND: readonly [number, number] = [39, 72]
/** 1画目の 先(みじかい えだ の はし)。ここに 芽が 出る */
const TIP: readonly [number, number] = [78.7, 26.6]
/** 水が おちる 地面の x(みき の すぐ ひだり) */
const SPLASH_X = 47

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="54.5" cy="97.6" rx={20 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54.5, 96]}>
        <path d="M45.5 97 Q51.5 91 50.6 83 L58.4 83 Q58 91 64 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={8.6} />
        <path d="M52.6 56 q1.6 5 0 11 M57 70 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[54.5, 40]}>
        {[1, 2, 4, 5].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 4.6 : n === 2 ? 5.8 : 5.2} />
        ))}
      </Layer>
      {/* えだの先の 小さな しげみ。てっぺんの みじかい えだ の 先 には まだ 葉が ない */}
      <Layer scale={leaves} origin={[54.5, 50]} rotate={sway * 0.6}>
        {[
          [17, 51, 5],
          [92, 46, 5],
          [14, 86, 5],
          [93.5, 83, 5],
          [31, 30, 4],
          [53.5, 12, 4.6],
        ].map(([cx, cy, r]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill={PALETTE.leafDark} />
            <circle cx={cx - 1.6} cy={cy - 2} r={r * 0.7} fill={PALETTE.leaf} />
          </g>
        ))}
      </Layer>
    </>
  )
}

/** 子の うで と バケツ の かっこう を つくる */
function kidAt(t: number) {
  const w = walk(t, { from: -22, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const lookUp = span(t, LOOK, LOOK + 0.5, easeOut) * (1 - span(t, POUR - 0.5, POUR - 0.2))
  const grab = span(t, POUR - 0.6, POUR, easeInOut) * (1 - span(t, POUR_END, POUR_END + 0.5, easeInOut))
  const hang = { swing: 6, bend: 12 }
  const near = mixLimb(w.pose.leftArm ?? hang, hang, span(t, ARRIVE - 0.3, ARRIVE))
  const pose: PersonPose = {
    ...w.pose,
    leftArm: mixLimb(near, { to: POUR_HAND }, grab),
    rightArm: mixLimb(w.pose.rightArm ?? hang, { to: [POUR_HAND[0] + 1, POUR_HAND[1] + 1] }, grab),
    // 見あげる → 水を 見おろす
    head: -13 * lookUp + 12 * grab,
    torso: 5 * grab,
  }
  const budding = t >= BUD
  const face = budding ? (t < BUD + 0.8 ? 'surprised' : 'joy') : t >= POUR ? 'smile' : t >= LOOK ? 'worried' : 'normal'
  return { ...w, y: GROUND, look: LOOKS.girl, pose, face } as const
}

/** バケツ: ふだんは てに ぶらさげる。水を あげる ときは 手 の よこ で かたむく */
function PourBucket({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const grab = span(t, POUR - 0.6, POUR, easeInOut) * (1 - span(t, POUR_END, POUR_END + 0.5, easeInOut))
  const tilt = 62 * span(t, POUR, POUR + 0.5, easeInOut) * (1 - span(t, POUR_END - 0.2, POUR_END + 0.3, easeInOut))
  const cx = hand[0] + 3 * grab
  const cy = hand[1] + 5.4 * (1 - grab) + 0.5 * grab
  const a = (tilt * Math.PI) / 180
  // くち の ふち(みぎ うえ)の 画面の 場所
  const spoutX = cx + 4.2 * Math.cos(a) + 3.3 * Math.sin(a)
  const spoutY = cy + 4.2 * Math.sin(a) - 3.3 * Math.cos(a)
  const flow = during(t, POUR + 0.35, POUR_END - 0.1, 0.12)
  return (
    <>
      <g transform={`translate(${cx} ${cy}) rotate(${tilt})`}>
        <Bucket x={0} y={0} width={8.4} water={tilt < 40} />
      </g>
      {flow > 0 && (
        <g opacity={flow} fill={PALETTE.water}>
          {[0, 1, 2, 3, 4].map((i) => {
            const p = (((t - POUR + i * 0.1) % 0.5) + 0.5) % 0.5 / 0.5
            const x = spoutX + (SPLASH_X - spoutX) * Math.min(1, p * 1.3)
            const y = spoutY + (GROUND - 1.5 - spoutY) * p * p
            return <ellipse key={i} cx={x} cy={y} rx="0.8" ry="1.3" />
          })}
        </g>
      )}
    </>
  )
}

/** 水が かかった ねもとの しめった ところ と、ぴちゃぴちゃ */
function Wet({ t }: SceneProps) {
  const grow = span(t, POUR + 0.7, POUR_END, easeOut)
  if (grow <= 0) return null
  const splash = during(t, POUR + 0.7, POUR_END + 0.3, 0.15)
  return (
    <>
      <ellipse cx={SPLASH_X + 1} cy={GROUND + 1.6} rx={7 * grow} ry={1.6 * grow} fill="#6b4a33" opacity={0.45} />
      <g opacity={splash} fill={PALETTE.water}>
        {[-1, 1].map((d) => (
          <circle key={d} cx={SPLASH_X + d * (2 + Math.abs(wave(t, 0.3)) * 2)} cy={GROUND - 1.5 - Math.abs(wave(t, 0.3)) * 2} r="0.7" />
        ))}
      </g>
    </>
  )
}

/** てっぺんの えだ の 先に 出る 小さな 芽(ふたば) */
function Sprout({ t }: SceneProps) {
  const grow = Math.max(0, span(t, BUD, BUD + 0.8, backOut))
  if (grow <= 0) return null
  const sway = wave(t, 1.6) * 3
  return (
    <Layer x={TIP[0]} y={TIP[1]} scale={grow} origin={[0, 0]}>
      <path d={`M0 1 Q${0.6 + sway * 0.1} -3 ${1 + sway * 0.2} -6.4`} fill="none" stroke={PALETTE.leafDark} strokeWidth="1.5" strokeLinecap="round" />
      <g transform={`translate(${1 + sway * 0.2} -6.4)`}>
        <ellipse cx="-2.6" cy="-1" rx="3" ry="1.7" fill={PALETTE.leaf} transform="rotate(-28 -2.6 -1)" />
        <ellipse cx="2.8" cy="-1.4" rx="3" ry="1.7" fill={PALETTE.leafLight} transform="rotate(28 2.8 -1.4)" />
      </g>
    </Layer>
  )
}

/** 芽に ちょうちょ が よってくる(おめでとう) */
function Visitor({ t }: SceneProps) {
  const p = span(t, BUD + 0.9, BUD + 2.0, easeOut)
  if (p <= 0) return null
  const x = 112 - p * 28 + Math.sin(p * 6) * 3
  const y = 6 + p * 12 - Math.sin(p * Math.PI) * 3
  return <Butterfly x={x} y={y} t={t} perched={p >= 1} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Wet t={t} />
        <Sprout t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} />
          <PourBucket t={t} hand={hand} />
          <Question x={head[0] + 3} y={head[1] - 10} show={during(t, LOOK + 0.1, POUR - 0.2, 0.2)} t={t} />
          <Notice x={head[0]} y={head[1]} r={5} dir={1} show={during(t, BUD + 0.1, BUD + 0.9, 0.15)} />
        </Layer>
        <Visitor t={t} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: WALK, label: '子が バケツを もって あるいてくる' },
    { at: LOOK, label: 'てっぺんの えだが みじかい。まだ これから?' },
    { at: POUR, label: 'ねもとに 水を あげる' },
    { at: BUD, label: '先に 芽が ぽん。これから のびるよ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '未 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
