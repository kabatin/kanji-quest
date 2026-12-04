/*
 * 院(いん): おかの 上に 立つ、かべで かこんだ たてもの(びょういん)。
 *
 * ほね(画と絵の対応)
 *   1・2画目 ⻖ … かべの うえに しげる 木の しげみ(まるく まがった 線)
 *   3画目    ⻖ … おかを ぐるっと かこむ、たての 高い かべ
 *   4画目    宀 … やねの えんとつ
 *   5画目    宀 … たてものの 左の とい(あまどい)
 *   6画目    宀 … やね の いちばん 上の 線
 *   7画目    元 … まどの 下の でっぱり(ひさし)
 *   8画目    元 … おかの てっぺんの ふち(たてものが のる だい)
 *   9画目    儿 … おかの 左がわを のぼる 石だん の みち
 *   10画目   儿 … おかを のぼる まがりくねった みち(まっすぐ のぼって、下で 右へ まがる)
 *
 * ながれ
 *   おかと かべと たてものが できる → おなかが いたい 子が とぼとぼ あるいてくる
 *   → おかの 上の たてものを 見あげる(赤い 十字の しるし)→ 先生が みちを おりてきて むかえる
 *   → あたまを なでられて ほっとして にっこり → ほね が ひかって、絵が うすくなり、字「院」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, turnAround, walk, walkDepth, type PersonPose } from '../sceneFigures'

const CHAR = '院'

/** くぎり の時間(秒) */
const WALK = 1.0
const STOP = 3.0
/** 先生が おりてくる */
const COME = 3.9
const ARRIVE = 5.7
/** 子が 先生のほうへ むきを かえる */
const TURN = 5.2
/** なでられて ほっと する */
const PAT = 6.0
const INK = 7.6
const DONE = 10.6
const DURATION = 11.4

/** 子どもが たっている 地面 の y(おかの ふもと) */
const FOOT = 94
const STAND_X = 51
/** 先生が たどる のぼりみち(10画目)の x と、てっぺんの y */
const PATH_X = 68
const TOP_Y = 58

const WALL = '#d9cdbb'
const WALL_DARK = '#bfae96'
const ROAD = '#ead7ae'
const STONE_STEP = '#e0cba0'
const CROSS = '#e8534a'
const GLASS = '#bfe6fb'

/** おか・かべ・木・みち。ぜんぶ 字の 画が 絵の しんに なっている */
function Hill({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const wall = span(t, 0.25, 0.9, easeOut)
  const bush = span(t, 0.6, 1.2, backOut)
  return (
    <>
      <ellipse cx="62" cy="97.5" rx={54 * rise} ry="2.6" fill="#000000" opacity="0.08" />
      {/* おか(てっぺんは たいらで、まわりは なだらかに ひろがる) */}
      <Layer scaleY={rise} scaleX={0.85 + 0.15 * rise} origin={[62, 96]}>
        <path d="M17 96 Q33 66 45 55 L85 55 Q99 64 112 96 Z" fill={PALETTE.grass} />
        <path d="M85 55 Q99 64 112 96 L96 96 Q92 70 85 55 Z" fill={PALETTE.leafLight} opacity="0.7" />
        {/* みち: 石だん(9画目)と まがりくねった みち(10画目) */}
        <Bone char={CHAR} n={9} color={STONE_STEP} width={4.6} />
        <Bone char={CHAR} n={10} color={ROAD} width={4.6} />
        <Bone char={CHAR} n={8} color={PALETTE.soil} width={2.6} />
      </Layer>
      {/* かべ(3画目)。下から せりあがる */}
      <Layer scaleY={wall} origin={[14, 96]}>
        <Bone char={CHAR} n={3} color={WALL} width={6} />
        <path d="M11 22 L17 22" stroke={WALL_DARK} strokeWidth="1.6" strokeLinecap="round" />
        {[34, 48, 62, 76, 90].map((y) => (
          <path key={y} d={`M12 ${y} h4`} stroke={WALL_DARK} strokeWidth="0.8" strokeLinecap="round" />
        ))}
      </Layer>
      {/* かべの 上の しげみ(1・2画目) */}
      <Layer scale={bush} origin={[18, 24]}>
        <Bone char={CHAR} n={1} color={PALETTE.leafDark} width={6.4} />
        <Bone char={CHAR} n={2} color={PALETTE.leafDark} width={6.4} />
        <Bone char={CHAR} n={1} color={PALETTE.leaf} width={3.4} />
        <Bone char={CHAR} n={2} color={PALETTE.leaf} width={3.4} />
      </Layer>
    </>
  )
}

/** おかの 上の たてもの。やね(6画目)・えんとつ(4)・とい(5)・ひさし(7) */
function Hospital({ t }: SceneProps) {
  const rise = span(t, 0.4, 1.2, backOut)
  const door = span(t, STOP + 0.2, STOP + 0.7)
  // 赤い 十字が ぴかっと ひかる(子が 見あげた とき)
  const blink = during(t, STOP + 0.3, COME, 0.2)
  return (
    <Layer scaleY={rise} origin={[64, 55]}>
      <Bone char={CHAR} n={4} color="#c4573f" width={5.6} />
      <rect x="42" y="31" width="44" height="24" rx="1" fill={PALETTE.wall} />
      <path d="M36 38 L45 29 C59 27 78 24.5 85.5 24.5 L86 38 Z" fill={PALETTE.roof} />
      <Bone char={CHAR} n={6} color="#b8493a" width={4.2} />
      <Bone char={CHAR} n={5} color="#a9a9a9" width={2.4} />
      {/* まど と 赤い 十字 */}
      <rect x="75" y="44" width="8" height="8" rx="1" fill={GLASS} />
      <Bone char={CHAR} n={7} color={WALL_DARK} width={2.4} />
      <circle cx="52" cy="47" r={4.4 + blink * 0.9} fill="#ffffff" />
      <path d="M52 44 v6 M49 47 h6" stroke={CROSS} strokeWidth="2.2" strokeLinecap="round" />
      {/* げんかん(ドア)。先生が 出る とき ひらく */}
      <path d="M64 55 L64 46 Q68 41 72 46 L72 55 Z" fill={PALETTE.wood} />
      <path d="M64 55 L64 46 Q68 41 72 46 L72 55 Z" fill="#fff3b0" opacity={door} />
    </Layer>
  )
}

/** おなかが いたい 子ども(主役)。あるいて きて、見あげ、むきを かえて、にっこり */
function childAt(t: number) {
  const w = walk(t, { from: 126, to: STAND_X, start: WALK, end: STOP, build: 'child', height: 44, armSwing: 8 })
  const turn = turnAround(t, TURN, 'left', 'right')
  const facing = t < TURN ? w.facing : turn.facing
  const front = facing === 'left' ? -1 : 1
  const belly: readonly [number, number] = [w.x + front * 4, FOOT - 19]
  const hold = 1 - span(t, PAT, PAT + 0.4)
  const hang = { swing: 2, bend: 6 }
  const arm = mixLimb(hang, { to: belly }, hold)
  const look = span(t, STOP + 0.15, STOP + 0.6, easeInOut) * (1 - span(t, COME + 0.6, COME + 1.0))
  const walking = t < STOP
  const pose: PersonPose = walking
    ? { ...w.pose, torso: 9, head: 9, leftArm: arm, rightArm: arm }
    : { leftArm: arm, rightArm: arm, torso: 6 * hold - look * 4, head: 6 - look * 22 + span(t, PAT, PAT + 0.4) * -4 }
  const hop = Math.max(0, Math.sin(span(t, PAT + 0.7, PAT + 1.2) * Math.PI)) * 5
  const face = t < STOP + 0.2 ? 'sad' : t < TURN ? 'worried' : t < PAT ? 'surprised' : t < PAT + 0.7 ? 'smile' : 'joy'
  return { ...w, ...(t < TURN ? {} : turn), facing, y: FOOT, pose, face, lift: hop, gazeY: -look } as const
}

/** 先生。おかの うえの たてものから みちを おりてきて、子の あたまを なでる */
function doctorAt(t: number) {
  const d = walkDepth(t, { from: [PATH_X, TOP_Y], to: [PATH_X, 90], start: COME, end: ARRIVE, build: 'adult', height: 17, toHeight: 52 })
  const reach = span(t, ARRIVE + 0.05, ARRIVE + 0.5, easeInOut)
  const child = childAt(t)
  const head = personRig({ ...child }).world.head
  // 子の あたまの 少し上へ 手を のばす
  const hand: readonly [number, number] = [head[0] + 3, head[1] - 7]
  const pat = Math.sin(span(t, PAT, PAT + 1.2) * Math.PI * 3) * 1.2 * span(t, PAT, PAT + 0.2)
  const handNow: readonly [number, number] = [hand[0] + pat, hand[1]]
  const pose: PersonPose = { ...d.pose, rightArm: t < ARRIVE ? d.pose.rightArm : mixLimb({ swing: 4, bend: 8 }, { to: handNow }, reach) }
  return { ...d, pose, face: t < ARRIVE ? 'normal' : 'smile' } as const
}

const DOCTOR_LOOK = { ...LOOKS.man, top: '#f6f3ee', bottom: '#4b5f86' }

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const child = childAt(t)
  const doctor = doctorAt(t)
  const head = personRig({ ...child }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Hill t={t} />
        <Hospital t={t} />
        <Layer opacity={span(t, COME, COME + 0.2)}>
          <Person {...doctor} look={DOCTOR_LOOK} />
        </Layer>
        <Layer opacity={span(t, WALK - 0.2, WALK + 0.1)}>
          <Person {...child} look={LOOKS.boy} />
          <Sweat t={t} x={head[0] - 6} y={head[1] - 6} show={during(t, WALK + 0.2, STOP, 0.2)} />
          <Sigh x={head[0] - 6} y={head[1] + 5} p={span(t, STOP, STOP + 0.8, easeOut)} show={during(t, STOP, STOP + 0.8, 0.2)} />
          <Hearts t={t} x={head[0]} y={head[1] - 10} show={during(t, PAT + 0.3, PAT + 1.8, 0.3)} />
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
    { at: 0, label: 'おかと かべと たてものが できる', sound: 'pop' },
    { at: WALK, label: 'おなかが いたい 子が あるいてくる' },
    { at: STOP, label: 'おかの 上の たてものを 見あげる', sound: 'pop' },
    { at: COME, label: '先生が みちを おりてくる' },
    { at: PAT, label: 'あたまを なでられて ほっと する', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '院 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
