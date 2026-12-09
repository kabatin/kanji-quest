/*
 * 訪(たずねる): 子が「こんにちは」と あいさつして、あっちの いえ、こっちの いえを じゅんばんに たずねる。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(言) … ひだりの いえ(屋根の ある かべ)と、そこで 子が「こんにちは」と ひらく 口の ことば
 *   8〜11画目(方) … みぎの いえ と、そこへ むかって あるいていく 子(だいたい 同じ あたり)
 *   (絵の 画は むりに 重ねない。字の 画は <Ink> が 書く)
 *
 * ながれ
 *   いえが ぽん ぽん と たつ → 子が あるいてきて ひだりの いえの まえで「こんにちは」
 *   → 戸が あいて 人が 出てきて、にこにこ 手を ふる → 子は てを ふって、つぎの いえへ
 *   → みぎの いえの まえでも「こんにちは」→ 人が 出てきて よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「訪」が のこる
 */
import { during, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, Hearts, House, LOOKS, mixLimb, Person, personRig, turnAround, walk, type Look, type Placement } from '../sceneFigures'

const CHAR = '訪'

/** くぎり の時間(秒) */
const KID_WALK_1 = 0.9
const GREET_1 = 2.1
const OUT_1 = 2.7
const KID_WALK_2 = 4.1
const GREET_2 = 5.4
const OUT_2 = 5.9
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

/** 子が あるく 道(てまえ)と、いえの 人が 立つ 地面 */
const ROAD_Y = 100
const DOOR_Y = 95
/** いえ の まんなか(戸の x) */
const HOUSE_1 = 27
const HOUSE_2 = 78
const HOUSE_W_1 = 40
const HOUSE_W_2 = 46

const KID_HEIGHT = 44
const ADULT_HEIGHT = 52

/** 戸が あく:いえの 戸の ところに、くらい 入口を 見せる */
function DoorOpening({ x, width, show }: { readonly x: number; readonly width: number; readonly show: number }) {
  if (show <= 0) return null
  const h = width * 0.7
  return <rect x={x - width * 0.11} y={DOOR_Y + 1 - h * 0.52} width={width * 0.22} height={h * 0.52 - 1} rx="0.8" fill="#6b4529" opacity={Math.min(1, show)} />
}

/** あいさつの 声。くちの まえへ、ひろがる 3本の すじ */
function Voice({ t, x, y, from, to, dir }: { readonly t: number; readonly x: number; readonly y: number; readonly from: number; readonly to: number; readonly dir: 1 | -1 }) {
  const show = during(t, from, to, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - from + offset) % 1) / 1
        const cx = x + dir * (p * 6)
        return <path key={offset} d={`M${cx} ${y - 2.4 - p * 1.2} Q${cx + dir * 1.8} ${y} ${cx} ${y + 2.4 + p * 1.2}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** 主役の 子。あるく → 手を あげて あいさつ → つぎの いえへ */
function kidAt(t: number): Placement & { readonly face: 'normal' | 'smile' | 'joy' } {
  const first = walk(t, { from: -14, to: HOUSE_1 - 13, start: KID_WALK_1, end: GREET_1 - 0.1, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.38 })
  const second = walk(t, { from: HOUSE_1 - 13, to: HOUSE_2 - 18, start: KID_WALK_2, end: GREET_2 - 0.1, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.4 })
  const w = t >= KID_WALK_2 ? second : first
  // あいさつ の とき だけ、てまえの うで(左うで)を あげて ふる
  const raise = Math.max(during(t, GREET_1, OUT_1 + 1.6, 0.3), during(t, GREET_2, OUT_2 + 1.7, 0.3))
  const hello = mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 150, bend: 20 + wave(t, 0.45) * 14 }, raise)
  const happy = t >= INK - 1.2
  return { ...w, y: ROAD_Y, pose: { ...w.pose, leftArm: hello }, face: happy ? 'joy' : raise > 0.2 ? 'smile' : 'normal' }
}

/** いえの 人。戸から 出てきて、子に むきなおって 手を ふる */
function residentAt(t: number, door: number, start: number, look: Look) {
  const out = walk(t, { from: door, to: door + 13, start, end: start + 0.7, build: 'adult', height: ADULT_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, start + 0.7, 'right', 'left')
  const wave1 = during(t, start + 0.9, start + 2.9, 0.25)
  const hello = mixLimb({ swing: 4, bend: 8 }, { swing: 150, bend: 20 + wave(t, 0.45) * 14 }, wave1)
  const placed = t < start + 0.7 ? out : { ...out, ...turn }
  return { ...placed, y: DOOR_Y, look, face: 'smile' as const, pose: t < start + 0.7 ? out.pose : { leftArm: hello, head: 0 } }
}

function Resident({ t, door, start, look }: { readonly t: number; readonly door: number; readonly start: number; readonly look: Look }) {
  if (t < start) return null
  const r = residentAt(t, door, start, look)
  return (
    <g opacity={span(t, start, start + 0.15)}>
      <Person {...r} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const kidHead = personRig({ ...kid, build: 'child', height: KID_HEIGHT }).world.head
  const flyP = span(t, 3.2, 7.2)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const r1 = residentAt(t, HOUSE_1, OUT_1, LOOKS.woman)
  const r2 = residentAt(t, HOUSE_2, OUT_2, LOOKS.man)
  const r1Head = personRig({ ...r1, build: 'adult', height: ADULT_HEIGHT }).world.head
  const r2Head = personRig({ ...r2, build: 'adult', height: ADULT_HEIGHT }).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={50} y={98} grow={span(t, 0.2, 0.7)} sway={wave(t, 2.4)} />
        <Flower x={103} y={99} color="#f4c542" grow={span(t, 0.3, 0.8)} sway={wave(t, 2.8)} />
        {/* あっちの いえ、こっちの いえ。ぽん ぽん と たつ */}
        <House x={HOUSE_1} y={DOOR_Y + 1} width={HOUSE_W_1} grow={span(t, 0.1, 0.7)} />
        <House x={HOUSE_2} y={DOOR_Y + 1} width={HOUSE_W_2} wall="#fde7c8" roof="#5f8fd1" grow={span(t, 0.3, 0.9)} />
        <DoorOpening x={HOUSE_1} width={HOUSE_W_1} show={span(t, OUT_1 - 0.2, OUT_1)} />
        <DoorOpening x={HOUSE_2} width={HOUSE_W_2} show={span(t, OUT_2 - 0.2, OUT_2)} />
        <Resident t={t} door={HOUSE_1} start={OUT_1} look={LOOKS.woman} />
        <Resident t={t} door={HOUSE_2} start={OUT_2} look={LOOKS.man} />
        {flyP > 0 && flyP < 1 && <Bird x={116 - flyP * 130} y={14 + Math.sin(flyP * 6) * 3} t={t} flying facing="left" />}
        {/* 子 は てまえの 道を あるくので、いえの 人より 前に 描く */}
        <Person {...kid} build="child" height={KID_HEIGHT} look={{ ...LOOKS.girl }} pack="randoseru" />
        <Voice t={t} x={kidHead[0] + 7} y={kidHead[1] + 3} from={GREET_1 + 0.1} to={GREET_1 + 1.1} dir={1} />
        <Voice t={t} x={kidHead[0] + 7} y={kidHead[1] + 3} from={GREET_2 + 0.1} to={GREET_2 + 1.1} dir={1} />
        <Voice t={t} x={r1Head[0] - 7} y={r1Head[1] + 3} from={OUT_1 + 1} to={OUT_1 + 1.9} dir={-1} />
        <Voice t={t} x={r2Head[0] - 7} y={r2Head[1] + 3} from={OUT_2 + 1} to={OUT_2 + 1.9} dir={-1} />
        <Hearts t={t} x={kidHead[0] + 12} y={kidHead[1] - 8} show={during(t, OUT_2 + 1.2, INK + 0.2, 0.3)} />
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
    { at: 0, label: 'いえが ぽん ぽん と たつ', sound: 'pop' },
    { at: KID_WALK_1, label: '子が あるいてくる' },
    { at: GREET_1, label: 'ひだりの いえで「こんにちは」', sound: 'pop' },
    { at: OUT_1, label: '人が 出てきて 手を ふる' },
    { at: KID_WALK_2, label: 'つぎの いえへ' },
    { at: GREET_2, label: 'みぎの いえでも「こんにちは」', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '訪 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
