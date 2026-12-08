/*
 * 責(せめる・せきにん): ともだちから かりた たからもの(貝がら)。かえさなきゃ、と むねが ちくっ。
 *
 * ほね(画と絵の対応)
 *   1・2・3・4画目(龶) … ともだちの たなの 上に 立つ 目じるしの ぼう(2画目)と、
 *                          2本の よこぼう(1・3画目)、たなの 上の ひろい いた(4画目)
 *   5・6画目           … たなの 左のはしら と、上・右の わく
 *   7・8・9画目        … たなの 3だんの いた(まんなかの だんに 貝がらが のっている)
 *   10・11画目         … たなの 2本の あし
 *   (貝 = たからもの。たなに 貝がらを かざる ところが 「貝」の 形)
 *
 * ながれ
 *   ともだちの たなが できる(貝がらが かざって ある)
 *   → 子どもが やってきて、貝がらを かりる(大よろこびで だいじに だきかかえる)
 *   → うれしく かえる とちゅう、ふと 足が とまる。「かえさなきゃ…」 むねが ちくっ(こまった顔)
 *   → くるっと むきを かえて、はしって もどる → 貝がらを たなに かえして ほっと にっこり
 *   → ほね が ひかって、絵が うすくなり、字「責」が のこる
 *
 * 人は Person(あるきは walk、はしりは run、ふりむきは turnAround)。
 * 貝がら・たな・目じるし・「ちくっ」の しるし は ここで 描く。
 */
import { backOut, during, easeInOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Room, run, Sweat, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '責'

/** くぎり の時間(秒) */
const COME = 0.7
const COME_END = 1.7
const REACH = 1.6
const TAKE = 2.0
const TAKE_END = 2.9
const TURN_HOME = 3.2
const HOME = 3.5
const HOME_END = 4.7
const WORRY = 4.0
const PANG = 4.85
const TURN_BACK = 5.0
const BACK = 5.4
const BACK_END = 6.2
const GIVE = 6.3
const GIVE_END = 6.9
const INK = 7.5
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const HEIGHT = 44
/** たなの まえ で 貝がらを かりる ところ(こし の x) */
const SHELF_X = 28
/** とちゅうで 足が とまる ところ */
const STOP_X = 15
/** たなの まんなかの だん の 上(貝がらの まんなか) */
const SHELF_SPOT: readonly [number, number] = [45, 66]

const WOOD = '#a5764b'
const WOOD_LIGHT = '#e9cfa6'
const RIBBON = '#e5463b'
const SHELL_PINK = '#ffb7c9'
const SHELL_LINE = '#ee8aa5'
const PANG_RED = '#e5463b'

type Point = readonly [number, number]

const lerpPoint = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** むねの まえ(だきかかえる ところ)。dir は 顔の むき(右 = 1) */
const chestAt = (x: number, dir: number): Point => [x + dir * 7, 69]

/** 貝がら。x, y は まんなか。おうぎ の 形 に すじ が 入る */
function Shell({ x, y, glint = 0 }: { readonly x: number; readonly y: number; readonly glint?: number }) {
  return (
    <g transform={`translate(${x} ${y + 3})`}>
      <path d="M-4.4 0 Q-5.8 -4.8 0 -6.6 Q5.8 -4.8 4.4 0 Z" fill={SHELL_PINK} />
      <path d="M0 -0.2 L-3.3 -4.6 M0 -0.2 L0 -5.6 M0 -0.2 L3.3 -4.6" fill="none" stroke={SHELL_LINE} strokeWidth="0.7" strokeLinecap="round" />
      <rect x="-2.2" y="-0.4" width="4.4" height="1.5" rx="0.75" fill={SHELL_LINE} />
      {glint > 0 && <path d="M5.5 -7 v-2.6 M4.2 -8.3 h2.6" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" opacity={glint} />}
    </g>
  )
}

/** ともだちの たな。目じるし の ぼう・たな・あし。ぜんぶ 字の 画 の 上に のる */
function Cabinet({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const rails = span(t, 0.35, 0.85, backOut)
  const flutter = Math.sin(t * 2.4) * 0.8
  return (
    <>
      <ellipse cx="54" cy="98.4" rx={30 * rise} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[54.5, 98]}>
        {/* あし(10・11画目) */}
        <Bone char={CHAR} n={10} color={PALETTE.barkDark} width={4.6} />
        <Bone char={CHAR} n={11} color={PALETTE.barkDark} width={4.6} />
        {/* たなの うしろの いた */}
        <rect x="38.4" y="48.2" width="32.6" height="33.4" rx="1.2" fill={WOOD_LIGHT} />
        <Bone char={CHAR} n={5} color={WOOD} width={3.6} />
        <Bone char={CHAR} n={6} color={WOOD} width={3.6} />
        {/* 3だんの いた(7・8・9画目) */}
        {[7, 8, 9].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={n === 9 ? PALETTE.barkDark : WOOD} width={3.2} />
        ))}
        {/* かざり の 小さな ボール と 本 */}
        <circle cx="62.5" cy="54.6" r="2.9" fill="#7cc4f2" />
        <path d="M60.2 53.6 q2 -1.8 4.4 -0.4" fill="none" stroke="#ffffff" strokeWidth="0.6" strokeLinecap="round" opacity="0.9" />
        <rect x="44" y="72.6" width="5" height="6.2" rx="0.6" fill="#55b86e" />
        <rect x="49.4" y="73.8" width="4.2" height="5" rx="0.6" fill="#f2b632" />
        {/* たなの 上の ひろい いた(4画目) */}
        <Bone char={CHAR} n={4} color={PALETTE.barkDark} width={4.4} />
      </Layer>
      <Layer scaleY={rails} origin={[54, 40]}>
        {/* 目じるしの ぼう(2画目)と よこぼう(1・3画目) */}
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={2.8} />
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={2.4} />
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={2.4} />
        {/* よこぼう から さがる 赤い リボン */}
        <g fill={RIBBON}>
          <path d={`M33 21.6 l-1.2 ${7 + flutter} l2.4 -1 l1.6 ${3 - flutter * 0.4} l0.6 -9 Z`} />
          <path d={`M72 16.6 l1.2 ${6 - flutter} l-2.2 -0.8 l-1.8 ${3.4 + flutter * 0.4} l-0.4 -8.6 Z`} />
        </g>
      </Layer>
    </>
  )
}

/** 「ちくっ」: むねに はしる するどい いたみ。ぎざぎざの 星 と とびちる すじ */
function Pang({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  const pulse = 0.8 + 0.35 * Math.sin(show * Math.PI)
  const star = Array.from({ length: 16 }, (_, i) => {
    const r = (i % 2 === 0 ? 4.4 : 2.1) * pulse
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2
    return `${(x + Math.cos(a) * r).toFixed(2)},${(y + Math.sin(a) * r).toFixed(2)}`
  }).join(' ')
  return (
    <g opacity={Math.min(1, show * 2.2)}>
      <polygon points={star} fill={PANG_RED} stroke="#ffffff" strokeWidth="0.6" strokeLinejoin="round" />
      <g stroke={PANG_RED} strokeWidth="1" strokeLinecap="round">
        {[-150, -110, -70, -30].map((deg) => {
          const a = (deg * Math.PI) / 180
          return <line key={deg} x1={x + Math.cos(a) * 6.4} y1={y + Math.sin(a) * 6.4} x2={x + Math.cos(a) * 8.4} y2={y + Math.sin(a) * 8.4} />
        })}
      </g>
    </g>
  )
}

/** 貝がらの 場所: たな → 子どもの むね → (とちゅうで ずっと だいじに) → たなへ もどす */
function shellSpot(t: number, x: number, dir: number): Point {
  if (t < TAKE) return SHELF_SPOT
  if (t < GIVE) return lerpPoint(SHELF_SPOT, chestAt(x, dir), span(t, TAKE, TAKE_END, easeInOut))
  return lerpPoint(chestAt(x, dir), SHELF_SPOT, span(t, GIVE, GIVE_END, easeInOut))
}

type Mover = Placement & { readonly face: 'smile' | 'joy' | 'worried' | 'normal' }

/** 子どもの 場所と かっこう(あるき・ふりむき・はしり は 部品の 計算) */
function childAt(t: number): Mover {
  const common = { build: 'child', height: HEIGHT, y: GROUND } as const
  const comeW = walk(t, { from: -12, to: SHELF_X, start: COME, end: COME_END, build: 'child', height: HEIGHT })
  const homeW = walk(t, { from: SHELF_X, to: STOP_X, start: HOME, end: HOME_END, build: 'child', height: HEIGHT, armSwing: 8 })
  const backR = run(t, { from: STOP_X, to: SHELF_X, start: BACK, end: BACK_END, build: 'child', height: HEIGHT })

  const base = t < TURN_HOME ? comeW : t < TURN_BACK ? { ...homeW, ...turnAround(t, TURN_HOME, 'right', 'left') } : { ...backR, ...(t < BACK ? turnAround(t, TURN_BACK, 'left', 'right') : {}) }
  const dir = base.facing === 'left' ? -1 : 1
  const hanging = { swing: 3, bend: 8 }

  // うで: 貝がらを とる(手を のばす)→ むねに だく → たなへ かえす → おろす
  const spot = shellSpot(t, base.x, dir)
  const holding = t >= REACH && t < GIVE_END + 0.2
  const handIn = span(t, REACH, REACH + 0.3)
  const handOut = span(t, GIVE_END + 0.1, GIVE_END + 0.5)
  const arm = mixLimb(mixLimb(hanging, { to: spot }, handIn), hanging, handOut)
  const walkArms = t < REACH || t >= GIVE_END + 0.5 ? {} : { leftArm: arm, rightArm: arm }
  const sad = t >= WORRY && t < GIVE
  const lean = sad && t < BACK ? { torso: 7, head: 10 } : {}
  const pose: PersonPose = holding || t >= REACH ? { ...base.pose, ...walkArms, ...lean } : base.pose

  const face: Mover['face'] = t < TAKE ? 'smile' : t < WORRY ? 'joy' : t < GIVE ? 'worried' : t < GIVE_END ? 'normal' : 'joy'
  return { ...base, ...common, x: base.x, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const child = childAt(t)
  const dir = child.facing === 'left' ? -1 : 1
  const head = personRig(child).world.head
  const spot = shellSpot(t, child.x ?? 0, dir)
  const onShelf = t < TAKE || t >= GIVE_END
  // 貝がらが ぴかっと ひかる(かりた しゅんかん・かえした しゅんかん)
  const glint = Math.max(during(t, TAKE - 0.1, TAKE + 0.5, 0.15), during(t, GIVE_END - 0.1, GIVE_END + 0.6, 0.15))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={[3, 12, 21, 24]} />
        <Cabinet t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.15)}>
          <Person {...child} look={LOOKS.boy} />
          {/* 貝がらは 子どもの うで の まえ に 見える */}
          <Shell x={spot[0]} y={spot[1]} glint={onShelf ? glint : 0} />
          <Pang x={child.x + dir * 1} y={74} show={during(t, PANG, PANG + 0.7, 0.12)} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 6} show={during(t, WORRY + 0.3, TURN_BACK, 0.2)} dir={1} />
          <Hearts t={t} x={child.x + 8} y={head[1] - 5} show={during(t, GIVE_END + 0.2, INK + 0.6, 0.3)} />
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
    { at: 0, label: 'ともだちの たなが できる', sound: 'pop' },
    { at: COME, label: '子どもが 貝がらを かりに くる' },
    { at: TAKE, label: 'かりた! だいじに だきかかえる', sound: 'pop' },
    { at: WORRY, label: 'ふと 足が とまる。かえさなきゃ…', sound: 'pop' },
    { at: PANG, label: 'むねが ちくっ' },
    { at: BACK, label: 'はしって もどって、たなに かえす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '責 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
