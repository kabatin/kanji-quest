/*
 * 想(おもう): 目を とじて、心に 友だちの 顔を うかべる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木)   … 左の 木(よこに のびた えだ・みき・左右に たれた えだ)
 *   5〜9画目(目)   … 右の ふきだし(5・6画目が わく、7・8・9画目は その 中の 友だち の すがた に かさなる)
 *   10〜13画目(心) … 下の ひろい「こころ」(ピンクの あたたかい 場所と、大きな ハート)
 *   (相 = 木と 目。木の そばで 目を とじて 思いうかべる 友だち の 顔)
 *
 * ながれ
 *   木が そだつ → 男の子が ひとりで あるいてくる → さびしそうに ためいき
 *   → 目を とじて 手を むねに あてると、下の こころが ぽっと あかるく なる
 *   → あたまの よこに ふきだしが ふくらみ、中に 友だちが にっこり 手を ふる
 *   → 目を あけて、うれしそうに 手を ふりかえす → ほね が ひかって、絵が うすくなり、字「想」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Canopy, Clouds, Hearts, LOOKS, mixLimb, PALETTE, Person, Sigh, Sun, walk, type Expression } from '../sceneFigures'

const CHAR = '想'

/** くぎり の時間(秒) */
const WALK = 0.7
const ARRIVE = 2.0
/** 目を とじて むねに 手を あてる */
const CLOSE = 3.1
/** ふきだしが ふくらむ・友だちが 出る */
const BUBBLE = 3.9
const FRIEND = 4.6
/** 目を あけて 手を ふりかえす */
const OPEN = 6.0
const INK = 7.0
const DONE = 10.2
const DURATION = 11

/** 木の ねもと の 地面(みき の 画の おわり) */
const GROUND = 66
/** 男の子(こし)の x。木と ふきだし の あいだ */
const BOY_X = 51
const BOY_HEIGHT = 44
/** むねの 前(手を あてる ところ) */
const CHEST: readonly [number, number] = [53.5, 47]
/** ふきだし(5・6画目の わく)の まんなか の下 */
const FRIEND_X = 73.4
const FRIEND_FEET = 59
const FRIEND_HEIGHT = 36
/** 下の「こころ」の まんなか */
const HEART_CX = 56
const HEART_CY = 87

const PINK_LIGHT = '#ffe3ea'
const PINK_HEART = '#f27a9a'
const PINK_DARK = '#d95a80'

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="37" cy="66.8" rx={17 * trunk} ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[36.7, GROUND]}>
        <path d="M28.5 67 Q34 62 33 56 L41 56 Q40.4 62 45.5 67 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={8.6} />
        <path d="M34.6 44 q1.4 4 0 9 M38.6 54 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[36.7, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5.6 : 5} />
        ))}
      </Layer>
      {/* えだの先の 小さな しげみ */}
      <Layer scale={leaves} origin={[36.7, 38]} rotate={sway * 0.6}>
        <circle cx="14.5" cy="57" r="4.6" fill={PALETTE.leafDark} />
        <circle cx="16" cy="54.6" r="3.2" fill={PALETTE.leaf} />
        <circle cx="50" cy="45.5" r="4.2" fill={PALETTE.leafDark} />
        <circle cx="48.8" cy="43.4" r="3" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={33} y={20} r={27} grow={span(t, 0.5, 1)} sway={sway} fruit />
    </>
  )
}

/** 空と 地面。地面の 下は「こころ」の 場所(あたたかい ピンク) */
function Ground({ t }: SceneProps) {
  return (
    <>
      <rect x="0" y="0" width="109" height="109" fill="#cfeaff" />
      <Sun t={t} x={98} y={9} r={5} />
      <Clouds t={t} at={[[84, 7, 0.7]]} speed={1} />
      <path d={`M0 ${GROUND - 2} Q30 ${GROUND - 4} 60 ${GROUND - 2} T109 ${GROUND - 3} L109 109 L0 109 Z`} fill={PALETTE.grass ?? '#c5e8a9'} />
      <rect x="0" y={GROUND + 3} width="109" height="40" fill={PINK_LIGHT} />
      <path d={`M0 ${GROUND + 3} Q30 ${GROUND + 1} 60 ${GROUND + 3} T109 ${GROUND + 2}`} fill="none" stroke="#8bd69a" strokeWidth="2.2" />
    </>
  )
}

/** ハート型(まんなかが 0,0・はば 2)。大きさ k を かけて 使う */
const HEART_PATH = 'M0 0.95 C-1.5 -0.1 -1.15 -1 -0.55 -0.95 C-0.25 -0.9 0 -0.65 0 -0.4 C0 -0.65 0.25 -0.9 0.55 -0.95 C1.15 -1 1.5 -0.1 0 0.95 Z'

/** 下の こころ。目を とじて むねに 手を あてると、ぽっと あかるく なり、どくん どくん と ゆれる */
function Kokoro({ t }: SceneProps) {
  const glow = span(t, CLOSE + 0.2, CLOSE + 1, easeOut)
  const beat = 1 + Math.max(0, wave(t, 0.9)) * 0.07 * glow
  const hush = span(t, OPEN + 0.4, OPEN + 1.2)
  return (
    <>
      {/* ぼんやり した あかり */}
      <ellipse cx={HEART_CX} cy={HEART_CY} rx={44 * glow} ry={19 * glow} fill="#ffc2d2" opacity={0.55 * glow} />
      <Layer scale={0.55 + 0.45 * glow} origin={[HEART_CX, HEART_CY]} opacity={0.5 + 0.5 * glow}>
        <g transform={`translate(${HEART_CX} ${HEART_CY}) scale(${19 * beat})`}>
          <path d={HEART_PATH} fill={PINK_HEART} />
          <path d="M-0.72 -0.62 C-0.9 -0.5 -0.98 -0.2 -0.85 0.05" fill="none" stroke="#ffffff" strokeWidth="0.1" strokeLinecap="round" opacity="0.7" />
        </g>
      </Layer>
      {/* うれしくなると、まわりに 小さな ハート */}
      <g opacity={hush}>
        <g transform={`translate(${HEART_CX - 34} ${HEART_CY - 4 - wave(t, 1.4) * 1.2}) scale(4)`}><path d={HEART_PATH} fill={PINK_DARK} opacity="0.7" /></g>
        <g transform={`translate(${HEART_CX + 36} ${HEART_CY + 2 + wave(t, 1.4, 1) * 1.2}) scale(3.4)`}><path d={HEART_PATH} fill={PINK_DARK} opacity="0.7" /></g>
      </g>
    </>
  )
}

/** 主役の 男の子。あるく → ためいき → 目を とじて むねに 手 → 目を あけて 手を ふる */
function Boy({ t }: SceneProps) {
  const w = walk(t, { from: -8, to: BOY_X, start: WALK, end: ARRIVE, build: 'child', height: BOY_HEIGHT, armSwing: 14 })
  const think = span(t, CLOSE, CLOSE + 0.5, easeInOut)
  const drop = span(t, OPEN - 0.2, OPEN + 0.3, easeInOut)
  const wave2 = span(t, OPEN + 0.3, OPEN + 0.7)
  // むねに あてた 手 → 手を おろす → 手を あげて ふる(てまえ = 左うで)
  const chest = mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { to: CHEST }, think)
  const raised = { swing: 150, bend: 18 + wave(t, 0.45) * 14 }
  const left = t < OPEN - 0.2 ? chest : mixLimb(mixLimb(chest, { swing: 4, bend: 8 }, drop), raised, wave2)
  const face: Expression = t < WALK + 1.3 ? 'sad' : t < CLOSE ? 'sad' : t < OPEN ? 'closed' : 'joy'
  const smileWhileThinking: Expression = t >= FRIEND + 0.3 && t < OPEN ? 'closed' : face
  const sad = t < CLOSE
  return (
    <Person
      {...w}
      y={GROUND}
      face={smileWhileThinking}
      look={LOOKS.boy}
      pose={{ ...w.pose, leftArm: left, torso: sad ? 6 - think * 6 : 0, head: sad ? 10 : t < OPEN ? 2 : -3 }}
    />
  )
}

/** ふきだし。あたまの よこ から ふくらむ。わく は 5・6画目に 重なる */
function Bubble({ t }: SceneProps) {
  const grow = span(t, BUBBLE, BUBBLE + 0.7, backOut)
  if (grow <= 0) return null
  const pop = Math.max(0, grow)
  return (
    <>
      {/* あたまから ふきだし へ つづく 小さな まる */}
      <circle cx="55.6" cy="38" r={1.2 * pop} fill="#ffffff" stroke="#b9c8e8" strokeWidth="0.6" />
      <circle cx="57" cy="33" r={1.8 * pop} fill="#ffffff" stroke="#b9c8e8" strokeWidth="0.6" />
      <Layer scale={pop} origin={[59, 50]}>
        <rect x="58.6" y="14.6" width="29.6" height="47" rx="4" fill="#ffffff" stroke="#b9c8e8" strokeWidth="1.2" />
        <rect x="61" y="17" width="24.8" height="42.2" rx="3" fill="#fff4f6" />
      </Layer>
    </>
  )
}

/** ふきだしの 中の 友だち。にっこり して 手を ふる(男の子が 目を あけると、もっと うれしそう) */
function Friend({ t }: SceneProps) {
  const show = span(t, FRIEND, FRIEND + 0.6)
  if (show <= 0) return null
  const raise = span(t, FRIEND + 0.3, FRIEND + 0.8, easeOut)
  const hello = { swing: 150 * raise, bend: 10 + raise * (8 + wave(t, 0.5) * 14) }
  const happy = t >= OPEN
  return (
    <Layer opacity={show}>
      <Person x={FRIEND_X} y={FRIEND_FEET} facing="front" build="child" height={FRIEND_HEIGHT} look={LOOKS.girl} face={happy ? 'joy' : 'smile'} gaze={-0.3} pose={{ leftArm: hello, head: wave(t, 1.6) * 2 }} />
    </Layer>
  )
}

/** 男の子が ひとりの あいだ、葉が 1まい ひらひら おちる(さびしさ) */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 1.4, CLOSE + 0.3)
  if (p <= 0 || p >= 1) return null
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${66 + p * 6 + Math.sin(p * 9) * 4} ${16 + p * 46}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const arrived = t >= ARRIVE
  return (
    <>
      <Layer opacity={ink.picture}>
        <Ground t={t} />
        <Kokoro t={t} />
        <Tree t={t} />
        <FallingLeaf t={t} />
        <Bubble t={t} />
        <Friend t={t} />
        <Boy t={t} />
        {arrived && <Sigh x={61.5} y={36} p={span(t, ARRIVE + 0.2, CLOSE - 0.1, easeOut)} show={during(t, ARRIVE + 0.2, CLOSE - 0.1, 0.2)} />}
        <Hearts t={t} x={mix(t, CLOSE + 0.6, OPEN, 54, 57) + 0.01} y={40} show={during(t, FRIEND + 0.3, OPEN, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: WALK, label: 'ひとりで あるいてくる' },
    { at: ARRIVE, label: 'さびしくて ためいき' },
    { at: CLOSE, label: '目を とじて、手を むねに', sound: 'pop' },
    { at: BUBBLE, label: '心の 中に 友だちの 顔が うかぶ', sound: 'pop' },
    { at: OPEN, label: '目を あけて、手を ふりかえす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '想 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
