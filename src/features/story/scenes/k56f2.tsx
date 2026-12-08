/*
 * 囲(かこむ): むらの ひとたちが、だいじな 井戸の まわりを さくで ぐるりと かこむ。
 *
 * 絵は「少し上から 見おろした 村の ひろば」。人は 横むきで、地面(さく・井戸)は 上から 見た 形。
 *
 * ほね(画と絵の対応)
 *   囗(かこい) = さく
 *     1画目(丨)   … ひだりがわの さく(上から 下へ、くいを 打って よこぎを わたす)
 *     2画目(コ)   … うしろ(上)の さく と みぎがわの さく
 *     7画目(一)   … てまえ(下)の さく
 *   井(い) = 井戸
 *     3・4画目(一) … 井戸を 四角く くんだ 丸太の うえの 2本
 *     5・6画目(丨) … 井戸を くんだ 丸太の たての 2本
 *
 * ながれ
 *   井戸が できる → おさない子が 水を のぞきこもうと 身を のりだす
 *   → 姉(主役)が はっと して 走り、手を つないで ひきもどす → 「おーい」と 村の人を よぶ
 *   → おとなが 2人 かけつけ、くいを 打って さくで ぐるりと かこむ
 *   → 姉は ほっと して うれしい → ほね が ひかって、絵が うすくなり、字「囲」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Butterfly, ByDepth, CLOTHES, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, run, Tuft, turnAround, walk, type Expression, type Limb, type Look, type Placement } from '../sceneFigures'

const CHAR = '囲'

/** くぎり の時間(秒) */
const TODDLER_IN = 0.6
const PEER = 1.8
const NOTICE = 1.7
const SPRINT = 2.1
const CATCH = 3.0
const LEAD = 3.5
const TURN_BACK = 4.2
const CALL = 4.3
const COME = 4.4
/** さくを つくり はじめる */
const BUILD = 5.5
const BUILD_END = 7.2
const INK = 8.4
const DONE = 11.2
const DURATION = 12

/** 姉 と おさない子 の 足もと(y)。子は ひとつ おくに いる */
const GIRL_Y = 98
const TODDLER_Y = 90
const TODDLER_H = 32
const GIRL_H = 44
const HANG: Limb = { swing: 4, bend: 8 }

const LOG = '#a9743f'
const LOG_END = '#d9b07a'
const RAIL = '#b98557'

/* ---------------------------------------------------------------- 井戸 */

/** 丸太 1本。まんなかを じくに ぽんと おちて くる */
function Log({ n, t, at, width, from, to }: { readonly n: number; readonly t: number; readonly at: number; readonly width: number; readonly from: readonly [number, number]; readonly to: readonly [number, number] }) {
  const p = span(t, at, at + 0.4, backOut)
  const mid: readonly [number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
  if (p <= 0) return null
  return (
    <Layer scale={p} origin={mid}>
      <line x1={from[0]} y1={from[1] + 1.4} x2={to[0]} y2={to[1] + 1.4} stroke="#6f4726" strokeWidth={width} strokeLinecap="round" opacity="0.5" key={n} />
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={LOG} strokeWidth={width} strokeLinecap="round" />
      <circle cx={from[0]} cy={from[1]} r={width * 0.5} fill={LOG_END} />
      <circle cx={to[0]} cy={to[1]} r={width * 0.5} fill={LOG_END} />
    </Layer>
  )
}

/** 井戸。丸太を 井の字に くんだ 上から 見た 形(うえの 2本 が 3・4画目、たての 2本 が 5・6画目) */
function Well({ t }: SceneProps) {
  const water = span(t, 0.2, 0.6)
  const glint = wave(t, 1.6) * 0.5 + 0.5
  return (
    <>
      <rect x="44.6" y="41" width="18" height="18.6" rx="1.5" fill={PALETTE.waterDark} opacity={water} />
      <rect x="46" y="42.6" width="15.2" height="15.4" rx="1" fill={PALETTE.water} opacity={water} />
      <path d="M49 47 q3 -1.6 6 0 M52 52 q3 -1.4 5.6 0" fill="none" stroke={PALETTE.waterLight} strokeWidth="1" strokeLinecap="round" opacity={water * (0.5 + glint * 0.5)} />
      <Log n={5} t={t} at={0.05} width={4.6} from={[44.6, 28]} to={[44.6, 80]} />
      <Log n={6} t={t} at={0.2} width={4.6} from={[63.3, 26]} to={[63.3, 85]} />
      <Log n={3} t={t} at={0.35} width={4.6} from={[30, 43]} to={[78, 40.6]} />
      <Log n={4} t={t} at={0.5} width={4.6} from={[30, 61.4]} to={[78, 58.4]} />
    </>
  )
}

/* ---------------------------------------------------------------- さく */

/** くい と よこぎ の 場所(さく の 画の 線の うえ) */
type Post = { readonly x: number; readonly y: number; readonly at: number }
const POSTS: readonly Post[] = [
  // ひだり(くいを 打つのは うしろから 来た おんなの人)
  { x: 20.4, y: 22, at: BUILD + 0.05 },
  { x: 20.6, y: 47, at: BUILD + 0.3 },
  { x: 20.6, y: 72, at: BUILD + 0.55 },
  { x: 21.2, y: 95, at: BUILD + 0.8 },
  // うしろ
  { x: 42, y: 19.5, at: BUILD + 0.5 },
  { x: 62.6, y: 17.7, at: BUILD + 0.75 },
  { x: 86, y: 16.6, at: BUILD + 1.0 },
  // みぎ(男の人)
  { x: 88.5, y: 40, at: BUILD + 1.2 },
  { x: 88.5, y: 64, at: BUILD + 0.05 },
  { x: 88.5, y: 93, at: BUILD + 0.3 },
  // てまえ
  { x: 63, y: 92.5, at: BUILD + 0.55 },
  { x: 42, y: 93.4, at: BUILD + 0.8 },
]

function FencePost({ t, post }: { readonly t: number; readonly post: Post }) {
  const p = span(t, post.at, post.at + 0.3, backOut)
  if (p <= 0) return null
  const { x, y } = post
  // 打ちこまれる: 上から すとんと 入る
  const sink = (1 - Math.min(1, p)) * -6
  return (
    <g transform={`translate(${x} ${y + sink})`}>
      <ellipse cx="0" cy="3.4" rx="2.6" ry="1" fill="#000000" opacity="0.12" />
      <rect x="-1.5" y="-7" width="3" height="10.4" rx="1.3" fill="#8c5b3c" />
      <rect x="-1.5" y="-7" width="1.2" height="10.4" rx="0.6" fill="#a9743f" />
      <ellipse cx="0" cy="-7" rx="1.5" ry="0.9" fill={LOG_END} />
    </g>
  )
}

function Fence({ t }: SceneProps) {
  const left = span(t, BUILD + 0.1, BUILD + 1.1)
  const around = span(t, BUILD + 0.4, BUILD + 1.7)
  const front = span(t, BUILD + 0.2, BUILD + 1.4)
  return (
    <>
      <Bone char={CHAR} n={1} color={RAIL} width={2.4} to={left} />
      <Bone char={CHAR} n={2} color={RAIL} width={2.4} to={around} />
      <Bone char={CHAR} n={7} color={RAIL} width={2.4} from={1 - front} />
      {POSTS.map((post) => (
        <FencePost key={`${post.x}-${post.y}`} t={t} post={post} />
      ))}
    </>
  )
}

/* ---------------------------------------------------------------- 人 */

/** おさない子。左から あるいて きて、井戸を のぞきこむ。姉に 手を ひかれて もどる */
function toddlerAt(t: number): Placement & { readonly face: Expression } {
  const common = { y: TODDLER_Y, build: 'toddler', height: TODDLER_H } as const
  const come = walk(t, { from: -14, to: 18, start: TODDLER_IN, end: TODDLER_IN + 1.0, build: 'toddler', height: TODDLER_H })
  const back = walk(t, { from: 18, to: 5.5, start: LEAD, end: LEAD + 0.6, build: 'toddler', height: TODDLER_H })
  const lean = span(t, PEER, PEER + 0.5, easeInOut) * (1 - span(t, CATCH, CATCH + 0.25))
  const reach = mixLimb(HANG, { swing: 80, bend: 6 }, lean)
  if (t < CATCH + 0.25) {
    return { ...come, ...common, pose: { ...come.pose, torso: lean * 22, head: lean * 6, leftArm: lean > 0 ? reach : come.pose.leftArm }, face: t < CATCH ? 'smile' : 'surprised' }
  }
  const x = back.x
  const hold: Limb = { to: [x + 5, TODDLER_Y - 14] }
  const turned = t < LEAD ? turnAround(t, CATCH + 0.25, 'right', 'left') : t >= TURN_BACK ? turnAround(t, TURN_BACK, 'left', 'right') : { facing: 'left' as const, squash: 1 }
  const face: Expression = t > BUILD_END + 0.2 ? 'joy' : 'normal'
  return { ...back, ...common, ...turned, x, pose: { ...back.pose, rightArm: hold }, face }
}

/** 姉(主役)。ぼんやり → はっ → 走る → 手を つなぐ → 「おーい」→ ほっ */
function girlAt(t: number, toddlerX: number): Placement & { readonly face: Expression } {
  const sprint = run(t, { from: 97, to: 28, start: SPRINT, end: CATCH, build: 'child', height: GIRL_H })
  const lead = walk(t, { from: 28, to: 18.5, start: LEAD, end: LEAD + 0.6, build: 'child', height: GIRL_H })
  const base = t < LEAD ? sprint : lead
  const turn = t >= TURN_BACK ? turnAround(t, TURN_BACK, 'left', 'right') : {}
  const grab = span(t, CATCH - 0.1, CATCH + 0.2)
  const rightArm = mixLimb(base.pose.rightArm ?? HANG, { to: [toddlerX + 5, TODDLER_Y - 14] }, grab)
  // あいて の ほうの うで: 「おーい」と 呼ぶ ときと、さいごに よろこぶ ときに あげる
  const raise = Math.max(span(t, CALL, CALL + 0.3) * (1 - span(t, CALL + 0.9, CALL + 1.2)), span(t, BUILD_END + 0.1, BUILD_END + 0.4))
  const leftArm = raise > 0 ? mixLimb(base.pose.leftArm ?? HANG, { swing: 150, bend: 20 + wave(t, 0.5) * 14 }, raise) : base.pose.leftArm
  const face: Expression = t < NOTICE ? 'smile' : t < SPRINT ? 'surprised' : t < BUILD_END ? 'worried' : 'joy'
  const hop = Math.abs(wave(t - BUILD_END, 0.55)) * 1.8 * during(t, BUILD_END + 0.3, DONE - 1, 0.15)
  return { ...base, ...turn, y: GIRL_Y, lift: hop, pose: { ...base.pose, rightArm, leftArm }, face }
}

type Worker = {
  readonly key: string
  readonly from: number
  readonly to: number
  readonly start: number
  readonly end: number
  readonly y: number
  readonly height: number
  readonly side: 'left' | 'right'
  readonly offset: number
  readonly look: Look
}

const WORKERS: readonly Worker[] = [
  { key: 'man', from: 128, to: 98, start: COME, end: COME + 1.0, y: 80, height: 54, side: 'right', offset: 0, look: { ...LOOKS.man, top: CLOTHES.yellow.top } },
  { key: 'woman', from: -16, to: 9, start: COME + 0.1, end: COME + 1.1, y: 56, height: 48, side: 'left', offset: 0.3, look: LOOKS.woman },
]

/** 村の おとな。かけつけて、くいを 木づちで うつ */
function workerAt(t: number, w: Worker): Placement & { readonly face: Expression; readonly hitting: boolean } {
  const come = walk(t, { from: w.from, to: w.to, start: w.start, end: w.end, build: 'adult', height: w.height, step: w.height * 0.4 })
  const hitting = t >= BUILD - 0.2 && t < BUILD_END
  const k = (wave(t - BUILD + w.offset, 0.6) + 1) / 2
  const arm: Limb = { swing: 45 + 75 * k, bend: 15 + 45 * k }
  const steady: Limb = { swing: 26, bend: 24 }
  const pose = hitting ? (w.side === 'right' ? { rightArm: arm, leftArm: steady } : { leftArm: arm, rightArm: steady }) : t < w.end ? come.pose : {}
  const face: Expression = t < BUILD_END ? 'normal' : 'smile'
  return { ...come, y: w.y, pose, face, hitting }
}

/** 木づち。手の さき に、うでの むき に そって つく */
function Mallet({ place, side }: { readonly place: Placement; readonly side: 'left' | 'right' }) {
  const arm = personRig(place).world.arms[side]
  const angle = (Math.atan2(arm.end[1] - arm.mid[1], arm.end[0] - arm.mid[0]) * 180) / Math.PI
  return (
    <g transform={`translate(${arm.end[0]} ${arm.end[1]}) rotate(${angle})`}>
      <rect x="-2" y="-0.7" width="10" height="1.4" rx="0.7" fill="#a9743f" />
      <rect x="6.6" y="-2.6" width="4" height="5.2" rx="1" fill="#6b4a36" />
    </g>
  )
}

/* ---------------------------------------------------------------- にぎやかし・うしろ */

function Ground() {
  return (
    <>
      <rect x="0" y="0" width="109" height="109" fill={PALETTE.grass} />
      <ellipse cx="54.5" cy="57" rx="41" ry="46" fill="#ecdcb6" />
      <Tuft x={5} y={26} />
      <Tuft x={101} y={20} />
      <Tuft x={3} y={72} color={PALETTE.leafDark} />
      <Tuft x={105} y={103} />
      <Tuft x={72} y={105} color={PALETTE.leafDark} />
      <Tuft x={34} y={6} />
    </>
  )
}

/** 「おーい」の こえ。姉の くちから みぎへ ひろがる 3本の すじ */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, CALL + 0.05, CALL + 1.25, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.2" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - CALL + offset) % 1) / 1
        const px = x + 3 + p * 8
        return <path key={offset} d={`M${px} ${y - 2.8 - p * 1.4} Q${px + 2} ${y} ${px} ${y + 2.8 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const toddler = toddlerAt(t)
  const girl = girlAt(t, toddler.x)
  const girlRig = personRig(girl)
  const head = girlRig.world.head
  const headR = girlRig.body.headR * girlRig.scale
  const toddlerHead = personRig(toddler).world.head
  const workers = WORKERS.map((w) => ({ w, place: workerAt(t, w) }))
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Ground />
        <Butterfly x={56 + Math.sin(t * 0.7) * 34} y={8 + Math.sin(t * 1.9) * 3} t={t} />
        <Well t={t} />
        <Fence t={t} />
        <ByDepth
          items={[
            ...workers.map(({ w, place }) => ({
              key: w.key,
              z: w.y,
              node: (
                <>
                  <Person {...place} look={w.look} />
                  {place.hitting && <Mallet place={place} side={w.side} />}
                </>
              ),
            })),
            { key: 'toddler', z: TODDLER_Y, node: <Person {...toddler} look={LOOKS.baby} /> },
            { key: 'girl', z: GIRL_Y, node: <Person {...girl} look={LOOKS.girl} /> },
          ]}
        />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.8, 0.15)} />
        <Voice t={t} x={head[0] + headR} y={head[1] + 1} />
        <Sigh x={head[0] + 6} y={head[1] + 3} p={span(t, BUILD_END, BUILD_END + 0.8, easeOut)} show={during(t, BUILD_END, BUILD_END + 0.8, 0.2)} dir={1} />
        <Hearts t={t} x={toddlerHead[0]} y={toddlerHead[1] - 6} show={during(t, BUILD_END + 0.3, INK, 0.2)} />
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
    { at: 0, label: '井戸が できる', sound: 'pop' },
    { at: TODDLER_IN, label: 'おさない子が 水を のぞきこむ' },
    { at: NOTICE, label: '姉が はっと して 走る', sound: 'pop' },
    { at: CATCH, label: '手を つないで ひきもどす' },
    { at: CALL, label: '「おーい」と 村の人を よぶ', sound: 'pop' },
    { at: BUILD, label: 'みんなで くいを 打って、さくで ぐるりと かこむ', sound: 'pop' },
    { at: BUILD_END, label: 'ほっと する' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '囲 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
