/*
 * 死(しぬ): おはかの まえで しゃがんで、てを あわせる。(いのちが おわった ひとを おもう)
 *
 * ほね(画と絵の対応)
 *   1画目(一)   … おはかの うえに のびる、さくらの 大きな えだ
 *   2画目(ノ)   … えだから たれた 小さな えだ
 *   3画目(ノ)   … おはかの いし(だいたい この ばしょ・むき)
 *   4画目(、)   … おはかに そなえた おせんこうの けむり の もと
 *   5画目(ノ)   … しゃがんだ 子の あわせた て(5画目の さき)
 *   6画目(乚)   … しゃがんだ 子の せなか と ひざ(たてに のびて、したで まるく まがる)
 *
 * ながれ
 *   さくらの 木が そだつ → 子どもが 花を もって あるいてくる(かなしい かお)
 *   → おはかの まえで しゃがみ、花を そなえる → めを とじて そっと てを あわせる
 *   (はなびらが おちる・けむりが のぼる) → ほね が ひかって、絵が うすくなり、字「死」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sigh, walk, type PersonPose } from '../sceneFigures'

const CHAR = '死'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 3.0
const SQUAT_END = 4.0
const PRAY = 4.4
const INK = 6.4
const DONE = 9.4
const DURATION = 10.4

const GROUND = 96
const KID_X = 72
const KID_HEIGHT = 58
/** あわせた て の いち(5画目の さき の ちかく) */
const HANDS: readonly [number, number] = [58, 68]

/** おはかの いし(だいたい 3画目の ばしょ) */
function Gravestone({ grow }: { readonly grow: number }) {
  return (
    <Layer scaleY={grow} origin={[34, GROUND]} opacity={grow}>
      <rect x="18" y="88" width="32" height="8" rx="1.5" fill="#a9aeb3" />
      <rect x="22" y="82" width="24" height="7" rx="1.5" fill="#bcc1c6" />
      <path d="M25 83 L25 44 Q25 38 31 38 L37 38 Q43 38 43 44 L43 83 Z" fill="#cfd4d8" />
      <path d="M38 83 L38 40 Q43 40 43 45 L43 83 Z" fill="#b6bcc1" />
      {/* いしの 小さな くぼみ(ほりこみ の しるし) */}
      <path d="M34 48 v18" stroke="#98a0a6" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </Layer>
  )
}

/** さくらの 木: ねもと は 左はし、えだ が おはかの うえに のびる */
function CherryTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.6, backOut)
  const bough = span(t, 0.3, 0.9, backOut)
  const bloom = span(t, 0.6, 1.2, backOut)
  const sway = wave(t, 3.6) * 1.2
  return (
    <>
      <Layer scaleY={trunk} origin={[10, GROUND]}>
        <path d="M2 97 Q8 90 7 80 L7 24 L18 24 L17 80 Q17 90 22 97 Z" fill={PALETTE.bark} />
      </Layer>
      <Layer scale={bough} origin={[16, 22]}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={4.4} />
        <path d="M32 21 L32.2 31" stroke={PALETTE.bark} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={2.6} />
      </Layer>
      <Layer scale={bloom} origin={[16, 22]} rotate={sway * 0.4}>
        {[[26, 17, 6], [40, 14, 5.4], [56, 13, 5.6], [72, 12.4, 5], [83, 14, 4.4], [22, 28, 4.6], [14, 12, 8], [8, 18, 6.4]].map(([x, y, r]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={r} fill="#f4a9bf" />
            <circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.6} fill="#f9cdd9" />
          </g>
        ))}
      </Layer>
    </>
  )
}

/** はなびら が ひらひら おちる(おはかの うえ から) */
function Petals({ t }: SceneProps) {
  const seeds = [0, 1.1, 2.3, 3.2]
  return (
    <>
      {seeds.map((s, i) => {
        const p = span(t, 1.8 + s, 5.6 + s)
        if (p <= 0 || p >= 1) return null
        const x = 30 + i * 11 - p * 6 + Math.sin(p * 8 + i) * 4
        return <ellipse key={s} cx={0} cy={0} rx="1.7" ry="1" fill="#f9cdd9" transform={`translate(${x} ${22 + p * 72}) rotate(${Math.sin(p * 8 + i) * 50})`} />
      })}
    </>
  )
}

/** おせんこうの けむり(4画目の ばしょ から ゆらゆら のぼる) */
function Smoke({ t }: SceneProps) {
  const rise = span(t, SQUAT_END - 0.3, PRAY + 1.4)
  if (rise <= 0) return null
  const sway = Math.sin(t * 3) * 1.5
  return (
    <g opacity={Math.min(rise * 3, 1) * 0.8}>
      <path d={`M26 86 l2 -3 M26 82 q${3 + sway} -9 0 -17 t0 -${rise * 12}`} stroke="#e8ecef" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const w = walk(t, { from: 128, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const crouch = span(t, ARRIVE + 0.1, SQUAT_END, easeInOut)
  const pray = span(t, PRAY - 0.4, PRAY + 0.5, easeInOut)
  const squat: PersonPose = { ...posture('squat', 'left'), rightArm: { to: HANDS }, leftArm: { to: [HANDS[0] + 1, HANDS[1] + 1] }, torso: 8, head: 10 }
  const flowerArm = mixLimb({ swing: 25, bend: 40 }, { to: [HANDS[0] - 4, HANDS[1] + 6] }, crouch)
  const walkingPose: PersonPose = { ...w.pose, rightArm: { swing: 25, bend: 40 }, torso: 4, head: 10 }
  const base = mixPose(walkingPose, { ...squat, rightArm: flowerArm, leftArm: { swing: 10, bend: 30 } }, crouch)
  const pose: PersonPose = pray > 0 ? mixPose(base, squat, pray) : base
  const face = t < ARRIVE ? 'sad' : pray > 0.5 ? 'closed' : 'sad'
  const kid = { ...w, y: GROUND, pose, face } as const
  const head = personRig({ ...kid, build: 'child', height: KID_HEIGHT }).world.head
  const flowerIn = span(t, SQUAT_END - 0.2, SQUAT_END + 0.4, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <CherryTree t={t} />
        <Gravestone grow={span(t, 0.2, 0.9, backOut)} />
        <Layer scale={flowerIn} origin={[44, GROUND]}>
          <Flower x={50} y={GROUND} color="#f06a8a" />
          <Flower x={54} y={GROUND} color="#ffd24a" />
        </Layer>
        <Smoke t={t} />
        <Petals t={t} />
        <Bird x={94} y={30} t={t} flying={false} facing="left" size={0.8} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.girl} />
          <Sigh x={head[0] - 6} y={head[1] + 4} p={span(t, ARRIVE, ARRIVE + 0.6, easeOut)} show={during(t, ARRIVE, ARRIVE + 0.7, 0.2)} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'さくらの 木と おはか', sound: 'pop' },
    { at: WALK, label: '花を もって あるいてくる' },
    { at: ARRIVE, label: 'おはかの まえで しゃがむ' },
    { at: PRAY, label: 'めを とじて、そっと てを あわせる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '死 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
