/*
 * 操(そう): あさ、木の うえで ことりが ちゅんちゅん。ねむい 人が めを さまして、ラジオ たいそうの うでを ぐるぐる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(扌)  … たいそうを する 人。1画目 = 上げた うで、2画目 = からだ と あし、
 *                    3画目 = 下げた うで(さいごの ポーズで、うで が この線の あたりを さす)
 *   4〜12画目(喿の口3つ) … 木の うえで ちゅんちゅん さえずる 3わの ことり(くち が 3つ)
 *   13画目(一)  … 木の よこに のびた 大きな えだ
 *   14画目(丨)  … 木の みき
 *   15・16画目   … 左右に たれた えだ
 *
 * ながれ
 *   木が そだつ → ことりが 3わ とんできて えだに とまり、ちゅんちゅん
 *   → ねむそうな 人が あくびを しながら あるいてくる → ことりの こえに はっと 気づいて 木を 見上げる
 *   → にっこり。うでを ぐるぐる まわして ラジオたいそう → さいごに りょうてを ひろげて ポーズ
 *   → ほね が ひかって、絵が うすくなり、字「操」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, mixLimb, PALETTE, Person, personRig, Notice, Sigh, turnAround, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '操'

/** くぎり の時間(秒) */
const WALK = 1.0
/** あるきおわって、まえを むく */
const TURN = 2.9
/** ことりが さえずりはじめる */
const SING = 2.2
/** 木を 見上げて はっと 気づく */
const NOTICE = 3.7
/** たいそう(うで ぐるぐる)の はじめ と おわり */
const WARM = 4.6
const WARM_END = 7.0
/** さいごの ポーズ まで ひろげる */
const POSE_END = 7.7
const INK = 8.0
const DONE = 11.2
const DURATION = 12

const GROUND = 96
/** 人(こし)の x。どう と あし が 2画目に のる */
const STAND_X = 29.5
const HEIGHT = 60
/** さいごの ポーズ の 手先(画面の 左 = 人の 右手 は 3画目の あたり、画面の 右 = 左手 は 1画目の 先) */
const LOW_HAND: readonly [number, number] = [12.5, 66]
const HIGH_HAND: readonly [number, number] = [41, 38]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="69" cy="97.6" rx={20 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[69, 96]}>
        <path d="M59.5 97 Q65.5 91 65 83 L73 83 Q72.6 91 79 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={14} color={PALETTE.bark} width={8.5} />
        <path d="M67 72 q1.4 4.5 0 10 M70.6 86 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[68, 62]}>
        {[13, 15, 16].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 13 ? 5.8 : 5} />
        ))}
      </Layer>
      {/* えだの先の 小さな しげみ */}
      <Layer scale={leaves} origin={[68, 62]} rotate={sway * 0.6}>
        <circle cx="42" cy="89" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="43.6" cy="86.6" r="3.2" fill={PALETTE.leaf} />
        <circle cx="95.5" cy="87.4" r="4.6" fill={PALETTE.leafDark} />
        <circle cx="94" cy="85" r="3.3" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={68} y={31} r={38} grow={span(t, 0.5, 1)} sway={sway} fruit />
    </>
  )
}

/** 3わの ことり。4〜12画目の 口 3つの あたりに とまって ちゅんちゅん */
const BIRDS = [
  { key: 'top', x: 66, y: 23, from: [120, 4], arrive: 1.1, color: '#ffd24a', dark: '#e0a21c' },
  { key: 'left', x: 54, y: 48, from: [124, 20], arrive: 1.5, color: '#8ec9f5', dark: '#4f93d1' },
  { key: 'right', x: 82, y: 45, from: [122, 34], arrive: 1.9, color: '#f4a3b5', dark: '#d46d88' },
] as const

function Songbirds({ t }: SceneProps) {
  return (
    <>
      {BIRDS.map((b, i) => {
        const fly = span(t, b.arrive - 0.8, b.arrive, easeOut)
        if (fly <= 0) return null
        const landed = fly >= 1
        // さえずる とき、からだ を 小さく ぽこぽこ ふくらませる
        const singing = landed && t >= SING + i * 0.25 ? Math.abs(wave(t + i * 0.2, 0.5)) : 0
        const x = mix(t, b.arrive - 0.8, b.arrive, b.from[0], b.x, easeOut)
        const y = mix(t, b.arrive - 0.8, b.arrive, b.from[1], b.y, easeOut) - Math.sin(fly * Math.PI) * 6
        const note = t >= SING + i * 0.25 ? 1 : 0
        const p = (((t - i * 0.4) * 0.9) % 1 + 1) % 1
        return (
          <g key={b.key}>
            <Bird x={x} y={y - singing * 0.8} t={t} flying={!landed} size={1.3 + singing * 0.06} color={b.color} dark={b.dark} />
            {note > 0 && (
              <g opacity={Math.sin(p * Math.PI)} fill="#f07f9e" stroke="#f07f9e" strokeWidth="0.7">
                <path d={`M${b.x - 9 - p * 4} ${b.y - 4 - p * 5} v-4.2 l2.4 -0.7 v4`} fill="none" />
                <ellipse cx={b.x - 10 - p * 4} cy={b.y - 4 - p * 5} rx="1.1" ry="0.8" stroke="none" />
              </g>
            )}
          </g>
        )
      })}
    </>
  )
}

/** 人の 場所と かっこう。あるく → まえを むく → あくび → 気づく → ぐるぐる → ポーズ */
function personAt(t: number): Placement & { readonly face: Expression } {
  const walking = walk(t, { from: STAND_X - 52, to: STAND_X, start: WALK, end: TURN, build: 'adult', height: HEIGHT, armSwing: 14 })
  if (t < TURN + 0.3) {
    const turn = turnAround(t, TURN, 'right', 'front')
    return { ...walking, ...turn, y: GROUND, pose: { ...walking.pose, torso: 4, head: 6 }, face: 'sleepy' }
  }
  // 気づく: 木を 見上げる(めせん は うえ)
  const look = span(t, NOTICE, NOTICE + 0.3, easeOut)
  const hang = { swing: 4, bend: 6 }
  // ぐるぐる: りょうて を 大きく まわす(2しゅう)。かた を 中心に、手先 が 円を えがく(さいごは ま下 に もどる)
  const spin = (Math.PI * 4 * span(t, WARM, WARM_END, easeInOut))
  const base = personRig({ ...walking, facing: 'front', y: GROUND, pose: { rightArm: hang, leftArm: hang } })
  const circle = (side: 'left' | 'right') => {
    // 右手は 右がわ・左手は 左がわ へ ひらく(りょうてが 体の まえで かさならない ように)
    const open = side === 'right' ? 1 : -1
    const { root, end } = base.world.arms[side]
    const reach = Math.hypot(end[0] - root[0], end[1] - root[1]) * 0.97
    return { to: [root[0] + open * Math.sin(spin) * reach, root[1] + Math.cos(spin) * reach] as [number, number] }
  }
  const arms = t < WARM ? { right: hang, left: hang } : { right: circle('right'), left: circle('left') }
  const pose = span(t, WARM_END, POSE_END, easeInOut)
  const rightArm = pose > 0 ? mixLimb(arms.right, { to: LOW_HAND }, pose) : arms.right
  const leftArm = pose > 0 ? mixLimb(arms.left, { to: HIGH_HAND }, pose) : arms.left
  const face: Expression = t < NOTICE ? 'sleepy' : t < NOTICE + 0.9 ? 'surprised' : t < WARM ? 'smile' : 'joy'
  const bounce = Math.abs(wave(t - WARM, 0.9)) * 1.2 * during(t, WARM, WARM_END, 0.2)
  return {
    ...walking,
    facing: 'front',
    squash: 1,
    y: GROUND,
    lift: bounce,
    pose: { rightArm, leftArm, head: 0 },
    face,
    gaze: 0.5 * look,
    gazeY: -look * (t < WARM ? 1 : 0.2),
  } as Placement & { readonly face: Expression }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const person = personAt(t)
  const head = personRig(person).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Songbirds t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} />
          <Sigh x={head[0] + 5} y={head[1] + 3} p={span(t, TURN + 0.3, NOTICE - 0.1, easeOut)} show={during(t, TURN + 0.3, NOTICE - 0.1, 0.15)} dir={1} />
          <Notice x={head[0]} y={head[1] - 2} r={8} show={during(t, NOTICE, NOTICE + 0.8, 0.15)} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: WALK, label: 'ねむそうな 人が あるいてくる' },
    { at: SING, label: 'ことりが ちゅんちゅん' },
    { at: NOTICE, label: 'ことりの こえに はっと 気づく', sound: 'pop' },
    { at: WARM, label: 'うでを ぐるぐる たいそう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '操 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
