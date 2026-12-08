/*
 * 労(ろう): パンやさんが、よるも あかりを ともして、ちからいっぱい はたらく。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … やねの うえに ならんだ 3つの あかり(ろうそくの ほのお)
 *   4画目(丿)  … みせの ひだりの はしら
 *   5画目(一)  … みせの やね(ひさし)
 *   6画目       … こねだい(つくえ)の うえで ぐっと おす うで
 *   7画目(丿)  … パンやさんの からだ(ちからを こめて かたむく)
 *
 * ながれ
 *   よるの まちに みせが たつ → ねむそうな パンやさんが かえってくる
 *   → かべの スイッチを ぱちん → あかりが 3つ ぽん ぽん ぽん と ともる
 *   → こねだいで パンの きじを ぐいぐい こねる(あせ・ぐっと ちから)
 *   → やけた パンが できて、ちからこぶを ぐっと → ほね が ひかって、絵が うすくなり、字「労」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flame, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Sweat, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '労'

/** くぎり の時間(秒) */
const WALK = 0.9
const STOP = 2.1
const TURN = 2.3
const REACH = 2.9
/** スイッチを ぱちん。あかりが ともりはじめる */
const SWITCH = 3.3
const TURN_BACK = 4.1
const WALK_BACK = 4.4
const KNEAD = 5.2
/** こねおわり。パンが できる */
const BAKED = 7.2
const FLEX = 7.6
const INK = 8.2
const DONE = 11.2
const DURATION = 11.8

const GROUND = 96
const HEIGHT = 52
/** かべの スイッチ の 場所 */
const SWITCH_AT: readonly [number, number] = [22, 53]
/** こねだい の うえの めん(てざわり の たかさ) */
const TABLE_TOP = 66
const DOUGH_X = 60
/** ろうそく3本: [x, ほのおの ねもと の y, ほのおの 大きさ] */
const CANDLES: readonly (readonly [number, number, number])[] = [
  [37.5, 32, 0.7],
  [55.5, 29, 0.7],
  [71, 31, 0.9],
]
const ROOF_Y = 40
const WALL_DARK = '#3a3552'
const WALL_LIT = '#f6d9a0'

/** あかりが ともった ぐあい(0〜1) */
function litAt(t: number): number {
  return span(t, SWITCH, SWITCH + 1.2, easeOut)
}

function Shop({ t }: SceneProps) {
  const build = span(t, 0, 0.7, backOut)
  const lit = litAt(t)
  const wall = mixColor(WALL_DARK, WALL_LIT, lit)
  return (
    <>
      {/* みせの なか: かべ と ゆか。あかりが つくと あたたかい いろに */}
      <Layer opacity={span(t, 0, 0.4)}>
        <rect x="19" y="41" width="69" height="55" rx="1" fill={wall} />
        <rect x="19" y="90" width="69" height="6" fill={mixColor('#2a2640', '#b98a5a', lit)} />
        {/* たな と パン(あかりが ついてから みえる) */}
        <g opacity={lit}>
          <rect x="64" y="52" width="22" height="2" rx="0.8" fill={PALETTE.bark} />
          {[67, 74, 81].map((x) => (
            <ellipse key={x} cx={x} cy="50" rx="3.2" ry="2.2" fill="#d99a4e" />
          ))}
        </g>
        {/* スイッチ */}
        <rect x={SWITCH_AT[0] - 1.6} y={SWITCH_AT[1] - 2.6} width="3.2" height="5.2" rx="0.8" fill="#f3efe4" />
        <rect x={SWITCH_AT[0] - 0.8} y={SWITCH_AT[1] - 1.6 + (t >= SWITCH ? 1.8 : 0)} width="1.6" height="1.6" rx="0.4" fill="#8f8a7d" />
      </Layer>
      {/* はしら(4画目)と やね(5画目) */}
      <Layer scaleY={build} origin={[17, 96]}>
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.6} />
      </Layer>
      <Layer scaleX={0.2 + 0.8 * build} origin={[18, ROOF_Y]} opacity={span(t, 0, 0.3)}>
        <Bone char={CHAR} n={5} color="#c4513f" width={4.4} />
      </Layer>
    </>
  )
}

/** やねの うえの ろうそく(1・2・3画目)。スイッチで じゅんに ともる */
function Candles({ t }: SceneProps) {
  return (
    <>
      {CANDLES.map(([x, y, size], i) => {
        const on = span(t, SWITCH + 0.15 + i * 0.28, SWITCH + 0.5 + i * 0.28, backOut)
        return (
          <g key={x}>
            <rect x={x - 1.3} y={y} width="2.6" height={ROOF_Y - y + 0.5} rx="0.6" fill="#f3efe4" />
            <Flame t={t + i * 0.3} x={x} y={y} size={Math.max(0, on) * size} />
          </g>
        )
      })}
    </>
  )
}

/** こねだい と パンの きじ */
function Table({ t }: SceneProps) {
  const kneading = during(t, KNEAD, BAKED, 0.1)
  const push = Math.abs(wave(t - KNEAD, 0.9)) * kneading
  const baked = span(t, BAKED, BAKED + 0.4, backOut)
  return (
    <>
      <rect x="47" y={TABLE_TOP} width="32" height="3" rx="1" fill="#a87b52" />
      <rect x="49" y={TABLE_TOP + 3} width="28" height={GROUND - TABLE_TOP - 3} fill="#8c5b3c" />
      <rect x="49" y={TABLE_TOP + 3} width="28" height="2" fill="#6b4329" opacity="0.5" />
      {/* きじ: こねると ひらたく のびて、ふくらむ */}
      {baked < 0.5 && (
        <ellipse cx={DOUGH_X} cy={TABLE_TOP - 2.2 + push * 0.6} rx={5.6 + push * 1.8} ry={Math.max(0.5, 3.2 - push * 0.9)} fill="#f4e3c0" />
      )}
      {/* できた パン(こんがり) */}
      {baked > 0 && (
        <g transform={`translate(${DOUGH_X} ${TABLE_TOP}) scale(${Math.max(0, baked)})`}>
          <ellipse cx="0" cy="-3.4" rx="7" ry="4" fill="#d58b43" />
          <ellipse cx="-1.4" cy="-4.6" rx="4.2" ry="2" fill="#e9a65c" />
          <path d="M-3 -5.6 l2 2.4 M0 -6 l2 2.6 M3 -5.4 l1.6 2" stroke="#b86f2e" strokeWidth="0.6" strokeLinecap="round" fill="none" />
        </g>
      )}
      {/* パンの いい におい(ゆげ) */}
      {[0, 0.5].map((offset) => {
        const show = during(t, BAKED + 0.2, INK, 0.3)
        if (show <= 0) return null
        const p = ((t - BAKED + offset * 1.4) % 1.4) / 1.4
        return <path key={offset} d={`M${DOUGH_X - 2 + offset * 4} ${TABLE_TOP - 9 - p * 8} q1.6 -2 0 -4`} fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity={Math.sin(p * Math.PI) * 0.8 * show} />
      })}
    </>
  )
}

type Baker = Placement & { readonly face: Expression }

/** パンやさん の 場所・むき・かっこう・かお */
function bakerAt(t: number): Baker {
  const base = { build: 'adult', height: HEIGHT, y: GROUND } as const
  const come = walk(t, { from: -14, to: 32, start: WALK, end: STOP, build: 'adult', height: HEIGHT, armSwing: 12 })
  if (t < TURN) return { ...come, ...base, pose: { ...come.pose, torso: 5, head: 8 }, face: 'sleepy' }
  if (t < TURN_BACK) {
    // かべの ほうへ むいて、スイッチを ぱちん
    const reach = span(t, REACH, SWITCH - 0.05, easeOut)
    const drop = span(t, SWITCH + 0.2, SWITCH + 0.6, easeInOut)
    const hang = { swing: 4, bend: 8 }
    const arm = mixLimb(mixLimb(hang, { to: SWITCH_AT }, reach), hang, drop)
    const lit = litAt(t)
    const turn = turnAround(t, TURN, 'right', 'left')
    return { ...come, ...base, ...turn, pose: { rightArm: arm, leftArm: hang, torso: 0, head: 3 - lit * 4 }, face: t < SWITCH ? 'sleepy' : 'surprised' }
  }
  const back = walk(t, { from: 32, to: 42, start: WALK_BACK, end: KNEAD - 0.3, build: 'adult', height: HEIGHT, step: 7, armSwing: 14 })
  const turn = turnAround(t, TURN_BACK, 'left', 'right')
  if (t < KNEAD - 0.3) return { ...back, ...base, ...(t < WALK_BACK ? turn : {}), pose: t < WALK_BACK ? { torso: 0 } : { ...back.pose, torso: 3 }, face: 'smile' }
  // こねる: りょうてで きじを ぐいっと おす。からだ ぜんたい で おもみ を かける
  const kneading = during(t, KNEAD, BAKED, 0.15)
  const push = Math.abs(wave(t - KNEAD, 0.9)) * kneading
  const handY = TABLE_TOP - 1 - push * 0.4
  const press: PersonPose = {
    leftArm: { to: [DOUGH_X - 4 + push * 3, handY] },
    rightArm: { to: [DOUGH_X - 1 + push * 3, handY] },
    torso: 8 + push * 9,
    head: 6,
  }
  const flex = span(t, FLEX, FLEX + 0.5, backOut)
  // さいごは むねを はって、てまえの うで で ちからこぶ
  const proud: PersonPose = {
    leftArm: mixLimb({ swing: 8, bend: 10 }, { swing: 80, bend: 115 }, flex),
    rightArm: { swing: 6, bend: 10 },
    torso: -2,
    head: -4,
  }
  const pose = t < BAKED ? press : t < FLEX ? mixPoseSimple(press, proud, span(t, BAKED, FLEX, easeInOut)) : proud
  const face: Expression = t < BAKED ? 'strain' : 'joy'
  return { ...back, ...base, pose, face }
}

/** りょうてを きじから はなして ちからこぶへ うつる(うで だけ なめらかに まぜる) */
function mixPoseSimple(a: PersonPose, b: PersonPose, k: number): PersonPose {
  const free = { swing: 8, bend: 10 }
  const leftHeld = mixLimb(a.leftArm ?? free, free, k)
  return { leftArm: leftHeld, rightArm: mixLimb(a.rightArm ?? free, b.rightArm ?? free, k), torso: mix(k, 0, 1, a.torso ?? 0, b.torso ?? 0), head: mix(k, 0, 1, a.head ?? 0, b.head ?? 0) }
}

/** ねむい ため息(はじめ)。ちいさな「ふぁ」の あくび の かわり に、ほしが またたく */
function Moonlight({ t }: SceneProps) {
  const twinkle = 0.6 + wave(t, 1.6) * 0.4
  return <circle cx="12" cy="20" r="0.9" fill="#fff6c8" opacity={twinkle * (1 - litAt(t) * 0.5)} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const baker = bakerAt(t)
  const head = personRig(baker).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} sun={null} clouds={[]} />
        <Moonlight t={t} />
        <Shop t={t} />
        <Layer opacity={span(t, 0.2, 0.6)}>
          <Candles t={t} />
        </Layer>
        <Layer opacity={span(t, 0.5, 0.9)}>
          <Table t={t} />
        </Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...baker} look={{ ...LOOKS.man, top: '#fbf7ee', bottom: '#5b6b8c' }} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, KNEAD + 0.8, BAKED, 0.3)} />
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
    { at: 0, label: 'よるの パンやさん', sound: 'pop' },
    { at: WALK, label: 'ねむそうな パンやさんが かえってくる' },
    { at: SWITCH, label: 'スイッチを ぱちん。あかりが ともる', sound: 'pop' },
    { at: KNEAD, label: 'ちからいっぱい パンを こねる' },
    { at: BAKED, label: 'パンが できた。ちからこぶ', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '労 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
