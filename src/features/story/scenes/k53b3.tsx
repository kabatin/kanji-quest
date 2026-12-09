/*
 * 厳(きびしい): ふぶきの 中、おにいさんが いわの がけを ゆうかんに のぼる。さむさが きびしい。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目   … がけの 上に 立つ、3つの とがった 岩(喦 の 「山」の ぶぶん)
 *   4画目(一)    … がけの てっぺん(のぼる人が つかむ ふち)
 *   5画目(ノ)    … がけの ひだりがわの かべ
 *   6〜17画目     … (敢 = ゆうかんに のぼる人。絵の 線は とくに 作らない。字の 画は <Ink> が書く)
 *                    人の うで が ふちに とどく ところ が、字の まんなか あたり
 *
 * ながれ
 *   ゆきが ふりだし、岩の がけが せりあがる → 寒そうな おにいさんが あるいてくる
 *   → がけを 見上げて「うっ」→ ぐっと 力を 入れて、むきを かえて のぼりはじめる
 *   → ぶるぶる ふるえながら、手と 足を かわるがわる のばして のぼる(白い いきが 出る)
 *   → ふちに 手が とどいて「ふぅ」 → ほね が ひかって、絵が うすくなり、字「厳」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Snowfall, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '厳'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
/** 見上げる → ぐっと 力を 入れる → むきを かえる */
const LOOK_UP = 2.6
const RESOLVE = 3.3
const TURN = 3.8
/** のぼる 間 */
const CLIMB = 4.2
const TOP = 7.0
/** ふちに とどいて ふりむく */
const GRIP = 7.1
const INK = 7.9
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const CLIMBER_X = 63
const HEIGHT = 56
/** のぼる 回数(手を のばす 回数) */
const STEPS = 4
/** 手の かけ場所: はじめ の 高さ と、1回 ごとの のび。さいごは ふち(4画目)の 上 */
const HAND_START = 54
const HAND_RISE = 6.5
/** 左右の 手の x(うしろ すがた: 左手 は 画面の 左) */
const HAND_X = [57, 69] as const

/** 手の かけ場所(のぼる 人の 手が 1回ごとに うつる)と、足の かけ場所 */
const HOLDS: readonly (readonly [number, number])[] = [
  ...HAND_X.flatMap((x) => [0, 1, 2, 3].map((k) => [x, HAND_START - HAND_RISE * k] as const)),
  [59, 91],
  [67, 86],
  [59, 81],
]

const rock = { base: PALETTE.rock, light: PALETTE.rockLight, dark: PALETTE.rockDark }

const handY = (k: number) => HAND_START - HAND_RISE * k

/** 1〜STEPS を とびとびに あがる 値(1歩 ごとに すっと のびる) */
function stepped(u: number): number {
  const s = Math.min(Math.max(u, 0), STEPS)
  const k = Math.min(Math.floor(s), STEPS - 1)
  return k + easeInOut(s - k)
}

/** 5画目 に そった がけの ひだり の かべ と、4画目 の てっぺん を ふちに した 岩の かたまり */
const CLIFF_PATH = 'M23.6 33 C24.4 41 24.9 49 23.6 57 C22.4 65 19.4 74 14.5 81 L9.6 87 L6.5 95 L92 95 L92 31.4 C80 31.2 62 33 40 34.6 Z'

/** とがった 岩: [さきの x, y, ふもとの まんなか x]。1〜3画目 の すじ に そって いる */
const PEAKS: readonly (readonly [number, number, number])[] = [
  [32.5, 17, 40],
  [50, 14, 57],
  [78.5, 11, 69],
]

function Cliff({ t }: SceneProps) {
  // 地面から せりあがり、てっぺんの 岩が 少し おくれて とがって 出る
  const rise = span(t, 0.05, 0.85, backOut)
  const peaks = span(t, 0.5, 1.1, backOut)
  const cap = span(t, 0.6, 2.6)
  return (
    <>
      <Layer scaleY={rise} scaleX={0.9 + 0.1 * rise} origin={[50, 95]}>
        <path d={CLIFF_PATH} fill={rock.base} />
        {/* ひかげ: みぎ はんぶん を すこし くらく(1だん だけ) */}
        <path d="M66 32 L92 31.4 L92 95 L72 95 C70 70 68 50 66 32 Z" fill={rock.dark} opacity="0.55" />
        {/* ひび と くぼみ(字の 画から はなして おく) */}
        <path d="M78 46 l-4 6 l3 5 M30 90 l5 -3 M80 82 l-5 -3 l1 -5" fill="none" stroke={rock.dark} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        {/* 手と 足を かける 小さな でっぱり */}
        {HOLDS.map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2.2" ry="1.4" fill={rock.light} />
        ))}
        <Bone char={CHAR} n={4} color={rock.light} width={5} />
        <Bone char={CHAR} n={5} color={rock.light} width={3.6} />
      </Layer>
      {/* てっぺんの とがった 3つの 岩 */}
      <Layer scale={peaks} origin={[56, 32]}>
        {PEAKS.map(([tipX, tipY, baseX]) => (
          <path key={tipX} d={`M${tipX} ${tipY} L${baseX + 5.5} 33.5 L${baseX - 5.5} 33.5 Z`} fill={rock.base} strokeLinejoin="round" stroke={rock.base} strokeWidth="1.6" />
        ))}
        {[1, 2, 3].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={rock.light} width={2.2} />
        ))}
        {/* 岩の さきに つもった ゆき */}
        <circle cx="39.6" cy="26.6" r="2" fill={PALETTE.snow} />
        <circle cx="55.6" cy="24.4" r="2" fill={PALETTE.snow} />
        <circle cx="71.4" cy="24" r="2" fill={PALETTE.snow} />
      </Layer>
      {/* てっぺん(ふち)に つもる ゆき。だんだん あつく */}
      <Layer opacity={rise}>
        <path d={`M23 ${33.4} C40 ${32.4} 66 ${30.2} 91.6 ${30.4} l0 ${1.6 + 1.6 * cap} C66 ${32 + 1.6 * cap} 40 ${34.6 + 1.2 * cap} 23 ${35 + 1.4 * cap} Z`} fill={PALETTE.snow} />
      </Layer>
    </>
  )
}

/** 地面の ゆき(Backdrop の のはら の 上から かぶせる) */
function SnowGround({ t }: SceneProps) {
  const lay = span(t, 0.1, 1.2)
  return (
    <>
      <ellipse cx="54.5" cy="104" rx="70" ry={9 * lay + 0.1} fill={PALETTE.snow} />
      <ellipse cx="54.5" cy="103" rx="60" ry={6 * lay + 0.1} fill={PALETTE.snowShade} opacity="0.7" />
    </>
  )
}

/** のぼる 人の 手の かけ場所 と 足の 場所。u は 手を のばした 回数 */
function climbPose(u: number, x: number): { readonly yp: number; readonly pose: PersonPose } {
  const kl = stepped(u)
  const kr = stepped(u - 0.5)
  const fl = stepped(u - 0.25)
  const fr = stepped(u - 0.75)
  const yp = GROUND - 16 * ((kl + kr) / (2 * STEPS))
  return {
    yp,
    pose: {
      leftArm: { to: [HAND_X[0], handY(kl)] },
      rightArm: { to: [HAND_X[1], handY(kr)] },
      leftLeg: { to: [x - 4, GROUND - 1 - 4.2 * fl] },
      rightLeg: { to: [x + 4, GROUND - 1 - 4.2 * fr] },
      torso: 0,
    },
  }
}

type Climber = Placement & { readonly face: Expression; readonly pose: PersonPose }

/** 主役の おにいさん の 場所 と かっこう */
function climberAt(t: number): Climber {
  const walking = walk(t, { from: -18, to: CLIMBER_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, step: HEIGHT * 0.38, armSwing: 12 })
  const shiver = t >= ARRIVE && t < GRIP ? wave(t, 0.1) * 0.35 : 0
  if (t < TURN) {
    // さむくて 背中を まるめて あるく → 立ちどまって 見上げる → ぐっと 力を 入れる
    const up = span(t, LOOK_UP, LOOK_UP + 0.35, easeOut)
    const face: Expression = t < WALK + 1.2 ? 'worried' : t < LOOK_UP ? 'sad' : t < RESOLVE ? 'surprised' : 'strain'
    const cold: PersonPose = { ...walking.pose, torso: mix(t, LOOK_UP, LOOK_UP + 0.35, 6, -2), head: mix(t, LOOK_UP, LOOK_UP + 0.35, 8, -14), leftArm: { swing: 14, bend: 70 }, rightArm: { swing: 16, bend: 74 } }
    return { ...walking, x: walking.x + shiver, y: GROUND, face, pose: up > 0 ? cold : walking.pose }
  }
  const u = span(t, CLIMB, TOP) * STEPS
  const { yp, pose } = climbPose(u, CLIMBER_X)
  const standPose = { swing: 8, bend: 12 } as const
  const hold = span(t, TURN + 0.2, CLIMB)
  // むきを かえる とちゅう は、うで を たらした まま。のぼり はじめで 手を かける
  const arms: PersonPose = {
    ...pose,
    leftArm: mixLimb(standPose, { to: [HAND_X[0], handY(stepped(u))] as const }, hold),
    rightArm: mixLimb(standPose, { to: [HAND_X[1], handY(stepped(u - 0.5))] as const }, hold),
  }
  return { ...walking, ...turnAround(t, TURN, 'right', 'back'), x: CLIMBER_X + shiver, y: yp, pose: arms, face: 'strain' }
}

/** さむい 日の 白い いき。ときどき あたまの よこ から ふわっと 出る */
function Breath({ t, x, y, dir }: { readonly t: number; readonly x: number; readonly y: number; readonly dir: number }) {
  const cycle = 1.3
  const from = LOOK_UP
  if (t < from || t > GRIP + 0.4) return null
  const p = ((t - from) % cycle) / cycle
  const show = p < 0.8 ? 1 : 0
  return <Sigh x={x} y={y} p={Math.min(1, p / 0.8)} show={show} dir={dir} />
}

/** ぶるぶる の しるし(のぼっている 間、からだの よこ) */
function Shiver({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, ARRIVE + 0.1, TOP, 0.3)
  if (show <= 0) return null
  const flick = wave(t, 0.14) > 0 ? 1 : 0.4
  return (
    <g opacity={show * flick} fill="none" stroke="#6fa8dc" strokeWidth="0.9" strokeLinecap="round">
      <path d={`M${x - 11} ${y - 6} q-1.4 2 0 4 q1.4 2 0 4`} />
      <path d={`M${x + 11} ${y - 6} q1.4 2 0 4 q-1.4 2 0 4`} />
    </g>
  )
}

/** ふぶき の 風。のぼる 間 だけ、画面を ななめに ゆきの すじ が よこぎる */
function Gust({ t }: SceneProps) {
  const show = during(t, CLIMB + 0.4, TOP - 0.4, 0.5)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.7} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round">
      {[0, 0.5].map((off) => {
        const p = ((t * 0.7 + off) % 1)
        const x = 112 - p * 130
        return <path key={off} d={`M${x} ${20 + off * 36} q-8 -2 -16 1`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 17)
  const person = climberAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  const dir = person.facing === 'left' ? -1 : 1
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const look = { ...LOOKS.man, top: CLOTHES.red.top, hat: 'knit' as const }
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={1} sun={null} tufts={[]} />
        <SnowGround t={t} />
        <Cliff t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={look} />
          <Breath t={t} x={head[0] + dir * 2} y={head[1] + 4} dir={person.facing === 'back' ? 1 : dir} />
          <Shiver t={t} x={person.x} y={head[1] + 14} />
        </Layer>
        <Gust t={t} />
        <Snowfall t={t} amount={span(t, 0, 1.2) * 0.7} ground={96} top={-4} />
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
    { at: 0, label: 'ゆきが ふって、岩の がけが せりあがる', sound: 'pop' },
    { at: WALK, label: 'さむそうな おにいさんが あるいてくる' },
    { at: LOOK_UP, label: 'がけを 見上げる' },
    { at: RESOLVE, label: 'ぐっと 力を 入れる', sound: 'pop' },
    { at: CLIMB, label: 'ぶるぶる ふるえながら、ゆうかんに のぼる' },
    { at: GRIP, label: 'ふちに 手が とどく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '厳 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
