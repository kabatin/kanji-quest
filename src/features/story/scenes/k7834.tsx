/*
 * 破(やぶる): むじんとうで みつけた ココナッツ。かたい かわを、いしで ごつん ごつん。かわを やぶる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目 石 … 子どもが ふりあげる 石(ひだりがわ。石が かたい もの を うつ)
 *   6〜10画目 皮 … ココナッツの かたい かわ(みぎがわ。まるい みの まわり を つつむ かわ)
 *   (ほねの 線は 絵と ぴったり 重ならなくてよい。人と 実の かたち を 正しく 描くことを 先にした)
 *
 * ながれ
 *   砂はま → 石を もった 子が あるいてくる → ココナッツを みつけて「?」 → 石を ふりあげて ごつん
 *   → ひび が ふえて、3かい目で ぱかっ と われる → 白い みと みず が 見えて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「破」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Seashore, Sweat, walk, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '破'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const WALK_END = 2.2
const RAISE = 2.7
/** ごつん の 時刻(3かい。3かい目で われる) */
const HITS: readonly number[] = [3.4, 4.2, 5.0]
const OPEN = HITS[2]
const INK = 6.7
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 38
const KID_HEIGHT = 44
/** ココナッツ(まんなか と 半径) */
const NUT_X = 62
const NUT_R = 10
const NUT_Y = GROUND - NUT_R
/** 石の ふりあげ と うちおろし の 手の 場所 */
const HAND_UP: readonly [number, number] = [50, 47]
const HAND_DOWN: readonly [number, number] = [NUT_X - 5, NUT_Y - NUT_R + 1]

const HUSK = '#8a5a3a'
const HUSK_DARK = '#6b4228'
const HUSK_LIGHT = '#a97a52'
const FLESH = '#fbf6e8'
const STONE = '#9aa0a8'
const STONE_DARK = '#737a84'
const WATER = '#bfe6f7'

/** 石を うちおろす ぐあい(0 = ふりあげ、1 = ごつん)。ごつん の あとは すぐ もどる */
function strike(t: number): number {
  return Math.max(...HITS.map((h) => span(t, h - 0.2, h, easeIn) * (1 - span(t, h, h + 0.3, easeOut))))
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT })
  const walking = t < WALK_END
  const raised = span(t, RAISE, RAISE + 0.5, easeInOut)
  const k = strike(t)
  // われた あとは 石を おろして、うれしさ で りょうて を あげる
  const cheer = span(t, OPEN + 0.9, OPEN + 1.4, easeOut)
  const hold: Limb = { swing: 28, bend: 90 }
  const hand = { to: [HAND_UP[0] + (HAND_DOWN[0] - HAND_UP[0]) * k, HAND_UP[1] + (HAND_DOWN[1] - HAND_UP[1]) * k] as [number, number] }
  const armBusy = mixLimb(hold, { to: HAND_UP }, raised)
  const rightArm = mixLimb(mixLimb(armBusy, hand, k), { swing: 8, bend: 10 }, cheer)
  const leftArm = mixLimb(mixLimb({ swing: 12, bend: 30 }, hand, raised), { swing: 105, bend: 15 }, cheer)
  const pose: PersonPose = walking
    ? { ...w.pose, rightArm: hold }
    : { rightArm, leftArm, torso: 4 + k * 14 - cheer * 14, head: 4 + k * 6 }
  const face = t < WALK_START + 0.9 ? 'normal' : t < RAISE ? 'worried' : t < OPEN ? 'strain' : t < OPEN + 0.9 ? 'surprised' : 'joy'
  return { ...w, y: GROUND, pose, face, lift: cheer > 0.5 ? Math.max(0, wave(t, 0.5)) * 1.5 : 0, look: LOOKS.boy } as const
}

/** ココナッツ の ひび(まるい 実の 上 を ななめに はしる) */
const CRACKS: readonly string[] = [
  'M-1 -9.6 L-3 -5 L0 -2.5 L-2 1',
  'M-1.2 -9 L2.5 -5.5 L1 -2 L4 1.5 L2.4 5',
  'M-2 1 L-6 3.5 L-4.5 7 M4 1.5 L8 0.5',
]

/** ココナッツ。3かい 目で 上の はんぶん が はじけとび、白い みが 見える */
function Coconut({ t }: { readonly t: number }) {
  const appear = span(t, 0.1, 0.7, backOut)
  // ごつん の ひびき で ぷるっと つぶれる
  const bump = Math.max(...HITS.map((h) => Math.sin(span(t, h, h + 0.22) * Math.PI) * (t < OPEN ? 1 : 0)))
  const cracks = [span(t, HITS[0], HITS[0] + 0.15), span(t, HITS[1], HITS[1] + 0.15), span(t, HITS[2] - 0.2, HITS[2])]
  const open = span(t, OPEN, OPEN + 0.9, easeOut)
  const topFly = Math.max(0, open)
  return (
    <g>
      <ellipse cx={NUT_X} cy={GROUND + 0.8} rx={NUT_R * 1.05 * appear} ry="2.2" fill="#000000" opacity="0.12" />
      <Layer origin={[NUT_X, GROUND]} scaleX={Math.max(0.01, appear) * (1 + bump * 0.06)} scaleY={Math.max(0.01, appear) * (1 - bump * 0.07)}>
        {/* したの はんぶん(われても のこる) */}
        <path d={`M${NUT_X - NUT_R} ${NUT_Y + 1} A${NUT_R} ${NUT_R} 0 0 0 ${NUT_X + NUT_R} ${NUT_Y + 1} Z`} fill={HUSK} />
        {/* われた あとの 白い み と みず */}
        <ellipse cx={NUT_X} cy={NUT_Y + 1} rx={NUT_R * 0.82 * open} ry={2.6 * open} fill={FLESH} />
        <ellipse cx={NUT_X} cy={NUT_Y + 0.6} rx={NUT_R * 0.55 * open} ry={1.5 * open} fill={WATER} />
        {/* うえの はんぶん(われると とびだす) */}
        <Layer origin={[NUT_X + 7, NUT_Y]} x={topFly * 9} y={-topFly * 14 + topFly * topFly * 22} rotate={topFly * 150} opacity={1 - span(t, OPEN + 0.55, OPEN + 1)}>
          <path d={`M${NUT_X - NUT_R} ${NUT_Y + 1} A${NUT_R} ${NUT_R} 0 0 1 ${NUT_X + NUT_R} ${NUT_Y + 1} Z`} fill={HUSK} />
          <path d={`M${NUT_X - 7} ${NUT_Y - 6} Q${NUT_X - 2} ${NUT_Y - 9.5} ${NUT_X + 4} ${NUT_Y - 8.4}`} fill="none" stroke={HUSK_LIGHT} strokeWidth="1.6" strokeLinecap="round" />
          {/* ココナッツ の 3つの 小さな くぼみ */}
          <g fill={HUSK_DARK}>
            <circle cx={NUT_X - 3.2} cy={NUT_Y - 2.6} r="1.1" />
            <circle cx={NUT_X + 0.8} cy={NUT_Y - 2.6} r="1.1" />
            <circle cx={NUT_X - 1.2} cy={NUT_Y - 5} r="1.1" />
          </g>
          {CRACKS.map((d, i) => (
            <path key={d} d={d} transform={`translate(${NUT_X} ${NUT_Y})`} fill="none" stroke="#3b2414" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - cracks[i]} />
          ))}
        </Layer>
        <path d={`M${NUT_X - 8} ${NUT_Y + 6} Q${NUT_X} ${NUT_Y + 9.6} ${NUT_X + 7} ${NUT_Y + 6.5}`} fill="none" stroke={HUSK_DARK} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
    </g>
  )
}

/** てに もった 石(でこぼこ した まるい 石)。手の まんなかに おく */
function HeldStone({ x, y, rotate }: { readonly x: number; readonly y: number; readonly rotate: number }) {
  return (
    <Layer x={x} y={y} rotate={rotate}>
      <path d="M-5 1.5 Q-5.6 -3.4 -1.2 -4.2 Q4.4 -4.8 5.2 -0.4 Q5.8 3.6 1.4 4.2 Q-3.6 4.8 -5 1.5 Z" fill={STONE} />
      <path d="M-2 -2.8 Q1.6 -3.6 3.4 -1.2" fill="none" stroke="#c6cbd2" strokeWidth="1" strokeLinecap="round" />
      <path d="M-3.6 2.8 Q0 4 3.6 2.6" fill="none" stroke={STONE_DARK} strokeWidth="1" strokeLinecap="round" />
    </Layer>
  )
}

/** ヤシの 木(とおくの みぎはし)。みきは ゆるく そり、はっぱ は 先で たれる */
function Palm({ t }: { readonly t: number }) {
  const sway = wave(t, 3.2) * 2
  const fronds: readonly (readonly [number, number])[] = [
    [-24, 4], [-12, -7], [0, -10], [13, -6], [25, 5],
  ]
  return (
    <g>
      <path d="M96 62 Q99 44 94 26 L97.4 26 Q102.6 44 100 62 Z" fill={PALETTE.bark} />
      <path d="M96.2 54 h3.6 M96.6 46 h3.6 M96.2 38 h3.2" stroke={PALETTE.barkDark} strokeWidth="0.7" strokeLinecap="round" />
      <Layer origin={[95.5, 26]} rotate={sway}>
        {fronds.map(([dx, dy]) => (
          <path key={dx} d={`M95.5 26 Q${95.5 + dx * 0.5} ${26 + dy - 6} ${95.5 + dx} ${26 + dy + 4} Q${95.5 + dx * 0.55} ${26 + dy - 1} 95.5 27.4 Z`} fill={dx % 2 === 0 ? PALETTE.leafDark : PALETTE.leaf} />
        ))}
        <circle cx="93.6" cy="28.4" r="2" fill={HUSK} />
        <circle cx="97.8" cy="29" r="2" fill={HUSK_DARK} />
      </Layer>
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig({ ...kid })
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const k = strike(t)
  // われたら 石は てから おちて、足もとに ころがる
  const drop = span(t, OPEN + 0.5, OPEN + 0.85, easeIn)
  const stoneX = hand[0] + (KID_X + 9 - hand[0]) * drop
  const stoneY = hand[1] - 1 + (GROUND - 3 - (hand[1] - 1)) * drop
  const hitAt = (h: number) => span(t, h, h + 0.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Seashore t={t} horizon={34} shore={60} />
        <Palm t={t} />
        <Bird x={20 + (t * 3) % 90} y={14 + wave(t, 2.4) * 2} t={t} flying size={0.8} />
        <Coconut t={t} />
        <Person {...kid} />
        <HeldStone x={stoneX} y={stoneY} rotate={k * 40 - 20 + drop * 60} />
        {HITS.map((h, i) => (
          <Dust key={h} x={NUT_X - 4} y={NUT_Y - NUT_R + 1} p={hitAt(h)} reach={i === 2 ? 16 : 10} />
        ))}
        <Question x={head[0] + 7} y={head[1] - 10} show={during(t, WALK_END + 0.05, RAISE + 0.1, 0.2)} t={t} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, HITS[1], OPEN, 0.2)} />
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
    { at: 0, label: 'むじんとうの 砂はま', sound: 'pop' },
    { at: WALK_START, label: '石を もった 子が ココナッツを みつける' },
    { at: RAISE, label: '石を ふりあげる' },
    { at: HITS[0], label: 'ごつん ごつん', sound: 'pop' },
    { at: OPEN, label: 'かたい かわが やぶれた!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '破 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
