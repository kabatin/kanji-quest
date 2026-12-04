/*
 * 反(はん): けわしい がけに 手を かけて、よじのぼる。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … がけの てっぺん(うえの たいらな ところ)。草が はえた ふち
 *   2画目(ノ)  … がけの おもて(せなかの ほうへ ななめに 立ちあがる いわはだ)の ふち
 *   3・4画目   … 又(手)。のぼる 子の 手 と うで、のぼっていく 道すじ。
 *                 (さいごに 子の 手が がけの ふち に とどく。形は だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   がけが せりあがる → 子どもが あるいてきて、がけを 見あげて こまる(「?」・あせ)
 *   → 「よし」と 手を かけて、手と 足を たがいちがいに かけながら よじのぼる(石が ころげおちる)
 *   → てっぺんに 手が とどいて、ぐいっと のりこえそう。うれしい(小鳥が とびたつ)
 *   → ほね が ひかって、絵が うすくなり、字「反」が のこる
 *
 * 人は Person(よこむき)。あるきは walk。よじのぼる 手と 足は { to } で がけの おもての 点へ。
 * 手がかり・足がかり(いわの でっぱり)は、手や 足を かける 場所に 描く。
 */
import { during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Notice, PALETTE, Person, personRig, Question, Sigh, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '反'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 1.9
/** がけを 見あげて、こまる */
const LOOK_UP = 2.0
/** 「よし」と 手を かける */
const GRAB = 3.0
/** よじのぼる(1歩 ずつ) */
const CLIMB = 3.4
const STEP = 0.72
const STEPS = 5
const TOP = CLIMB + STEP * STEPS
const INK = 7.7
const DONE = 10.7
const DURATION = 11.5

const GROUND = 96
const KID_HEIGHT = 44

/* ───── がけの おもて(2画目の 線) ───── */
const FACE: readonly (readonly [number, number])[] = [
  [31.2, 23],
  [32.4, 32.7],
  [31.7, 42.7],
  [30.6, 52.7],
  [28.7, 62.5],
  [25.7, 72.1],
  [21.5, 81.2],
  [15.8, 89.5],
  [11.5, 97],
]

/** 高さ y での、がけの おもての x */
function faceX(y: number): number {
  if (y <= FACE[0][1]) return FACE[0][0]
  for (let i = 1; i < FACE.length; i += 1) {
    const [x0, y0] = FACE[i - 1]
    const [x1, y1] = FACE[i]
    if (y <= y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)
  }
  return FACE[FACE.length - 1][0]
}

/** 手と 足を かける 場所(ステップごと)。y が 小さいほど 高い */
const HAND_L = [66, 66, 50, 50, 32, 19.5]
const HAND_R = [72, 58, 58, 42, 42, 19.5]
const FOOT_L = [96, 88, 88, 72, 72, 62]
const FOOT_R = [96, 96, 80, 80, 64, 64]

/** ステップ i(1〜)の はじまり */
const stepStart = (i: number): number => CLIMB + STEP * (i - 1)

/** 手がかり の 値が、ステップごとに かわる ようす。from〜to(ステップの 中の 割合)で うつる */
function stepped(t: number, values: readonly number[], from: number, to: number): number {
  return values.reduce((sum, v, i) => (i === 0 ? v : sum + (v - values[i - 1]) * span(t, stepStart(i) + STEP * from, stepStart(i) + STEP * to, easeInOut)), 0)
}

/** 手や 足が うごいている ときの もちあがり(0〜1〜0) */
function swing(t: number, values: readonly number[], from: number, to: number): number {
  return values.reduce((m, v, i) => (i > 0 && v !== values[i - 1] ? Math.max(m, Math.sin(span(t, stepStart(i) + STEP * from, stepStart(i) + STEP * to) * Math.PI)) : m), 0)
}

type Pt = readonly [number, number]

/** 手の 場所。てっぺんに 近づくほど、ふちの うえに のる */
function handPoint(y: number, rightHand: boolean): Pt {
  const over = Math.min(1, Math.max(0, (26 - y) / 6.5))
  return [faceX(y) + 0.5 + (rightHand ? 13 : 8.5) * over, y]
}

/** 足の 場所。がけの おもての すぐ そと */
function footPoint(y: number, lift: number): Pt {
  return [faceX(y) - 1.6 - lift * 2.5, y - 1.2 - lift * 3.5]
}

/** 子どもの いまの 場所・かっこう・顔 */
function kidAt(t: number) {
  const walking = walk(t, { from: -14, to: faceX(GROUND) - 6, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const climbing = t >= GRAB
  const footL = stepped(t, FOOT_L, 0.3, 0.95)
  const footR = stepped(t, FOOT_R, 0.3, 0.95)
  const y = climbing ? Math.max(footL, footR) : GROUND
  // がけに むかって からだを たおす。のぼるほど、おもては 立ってくる
  const lean = 24 * span(t, GRAB - 0.1, GRAB + 0.3) * (1 - 0.55 * span(t, CLIMB, TOP))
  const upLook = span(t, WALK_TO, LOOK_UP + 0.3) * (1 - span(t, GRAB, GRAB + 0.3))
  const handL = handPoint(stepped(t, HAND_L, 0.05, 0.55), false)
  const handR = handPoint(stepped(t, HAND_R, 0.05, 0.55), true)
  const fl = footPoint(footL, swing(t, FOOT_L, 0.3, 0.95))
  const fr = footPoint(footR, swing(t, FOOT_R, 0.3, 0.95))
  const pose: PersonPose = climbing
    ? { leftArm: { to: [handL[0], handL[1]] }, rightArm: { to: [handR[0], handR[1]] }, leftLeg: { to: [fl[0], fl[1]] }, rightLeg: { to: [fr[0], fr[1]] }, head: -12 + 6 * span(t, TOP, TOP + 0.5) }
    : t < WALK_TO
      ? { ...walking.pose, head: 4 }
      : { leftArm: { swing: 6, bend: 12 }, rightArm: { swing: 3, bend: 8 }, head: -16 * upLook, torso: -3 * upLook }
  const face = t < WALK_TO ? 'normal' : t < GRAB ? 'worried' : t < TOP - 0.4 ? 'strain' : 'joy'
  const x = climbing ? faceX(y) - 6 : walking.x
  return { ...walking, x, y, lean, pose, face } as const
}

/** がけ。ふもとから せりあがる。てっぺんの 草(1画目)と おもての ふち(2画目)が ほね */
function Cliff({ t }: SceneProps) {
  const rise = span(t, 0, 0.9, easeOut)
  return (
    <Layer scaleY={rise} origin={[60, 100]}>
      {/* いわの かたまり(おもては 2画目 の 線に そって、ななめ) */}
      <path
        d="M31.24 23 c1.13 1.13 1.49 2.69 1.4 4.89 C31.75 50 29.62 73.25 15.81 89.47 L9 98 L9 112 L112 112 L112 18 L85.5 18.26 C82 18.1 80 18 79.06 18.04 C64.62 19.12 50 21.5 35.19 22.77 L28.13 22.29 Z"
        fill={PALETTE.rock}
      />
      {/* かげ: みぎ がわ の おくの ほう */}
      <path d="M60 40 L112 30 L112 112 L50 112 Q70 80 60 40 Z" fill={PALETTE.rockDark} opacity="0.35" />
      <ellipse cx="86" cy="64" rx="7" ry="3.4" fill={PALETTE.rockDark} opacity="0.5" />
      <ellipse cx="97" cy="88" rx="6" ry="3" fill={PALETTE.rockDark} opacity="0.5" />
      <ellipse cx="70" cy="100" rx="5" ry="2.4" fill={PALETTE.rockLight} opacity="0.7" />
      <ellipse cx="100" cy="42" rx="4.6" ry="2.2" fill={PALETTE.rockLight} opacity="0.7" />
      {/* 2画目: おもての ふち / 1画目: てっぺんの 草 */}
      <Bone char={CHAR} n={2} color={PALETTE.rockDark} width={2.6} />
      <Bone char={CHAR} n={1} color={PALETTE.leafDark} width={3.4} />
      <Bone char={CHAR} n={1} color={PALETTE.leaf} width={1.8} />
    </Layer>
  )
}

/** 手がかり・足がかり(いわの でっぱり)。かける 場所に 描く */
function Holds({ t }: SceneProps) {
  const appear = span(t, 0.5, 1.1)
  if (appear <= 0) return null
  const handHolds: readonly Pt[] = [...HAND_L.slice(0, -1).map((y) => handPoint(y, false)), ...HAND_R.slice(0, -1).map((y) => handPoint(y, true))]
  const footHolds: readonly Pt[] = [...new Set([...FOOT_L, ...FOOT_R])].filter((y) => y < GROUND).map((y) => [faceX(y), y] as const)
  return (
    <g opacity={appear}>
      {footHolds.map(([x, y]) => (
        <ellipse key={`f${y}`} cx={x - 0.2} cy={y + 0.4} rx="4" ry="1.5" fill={PALETTE.rockLight} />
      ))}
      {handHolds.map(([x, y], i) => (
        <ellipse key={`h${i}`} cx={x + 0.6} cy={y + 1.2} rx="2.4" ry="1.7" fill={PALETTE.rockLight} />
      ))}
    </g>
  )
}

/** 足を かけた ひょうしに、小石が ころげおちる */
function Pebble({ t }: SceneProps) {
  const start = stepStart(3) + STEP * 0.8
  const p = span(t, start, start + 0.9)
  if (p <= 0 || p >= 1) return null
  const y0 = FOOT_L[3] + 1
  const x = faceX(y0) - 2 - p * 2.5
  const y = y0 + p * p * (GROUND - 3 - y0)
  return <circle cx={x} cy={y} r="1.5" fill={PALETTE.rockDark} opacity={1 - p * 0.4} />
}

/** てっぺんで おちついている 小鳥。子どもが 近づくと とびたつ */
function TopBird({ t }: SceneProps) {
  const leave = span(t, TOP - 0.7, TOP + 0.6)
  const flying = leave > 0
  return <Bird x={66 + leave * 50} y={flying ? 16.5 - leave * 10 - Math.sin(leave * Math.PI) * 4 : 16.9} t={t} flying={flying} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const showKid = span(t, WALK_FROM - 0.2, WALK_FROM)
  const sweatShow = during(t, LOOK_UP + 0.4, GRAB + 0.1, 0.2) + during(t, CLIMB + 0.5, TOP, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Cliff t={t} />
        <Holds t={t} />
        <Layer opacity={showKid}>
          <Person {...kid} />
          <Question x={head[0] + 4} y={head[1] - 13} show={during(t, LOOK_UP + 0.1, GRAB - 0.2, 0.2)} t={t} size={8} />
          <Sweat t={t} x={head[0] - 4} y={head[1] - 5} show={Math.min(1, sweatShow)} dir={-1} />
          <Sigh x={head[0] - 2} y={head[1] + 5} p={span(t, TOP + 0.1, TOP + 0.9, easeOut)} show={during(t, TOP + 0.1, TOP + 0.9, 0.2)} dir={-1} />
          <Notice x={head[0]} y={head[1]} r={5.5} show={during(t, TOP - 0.2, TOP + 0.7, 0.15)} dir={-1} />
        </Layer>
        <Pebble t={t} />
        <TopBird t={t} />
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
    { at: 0, label: 'けわしい がけが せりあがる', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが あるいてきて、がけを 見あげる' },
    { at: GRAB, label: '「よし」と 手を かける', sound: 'pop' },
    { at: CLIMB, label: 'よいしょ、よいしょと よじのぼる' },
    { at: TOP, label: 'てっぺんに 手が とどく!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '反 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
