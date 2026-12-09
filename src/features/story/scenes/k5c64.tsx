/*
 * 層(そう): やねの 下に、へやが いくつも かさなる。(こうそうビルの「そう」)
 *
 * ほね(画と絵の対応)
 *   1・2画目   … ビルの うえに のる 平たい やね(あつい 板と、ひさし)
 *   3画目(ノ)  … やねを ささえる ななめの ぼう(ささえ)
 *   4・5画目   … やね の 下の 小さな はり(やねを うけるところ)
 *   6〜10画目  … 上の 2つの へや(わく、まんなかの しきり、まどの 下の 線)
 *   11〜14画目 … 下の 2つの へや(かべ と ゆか)
 *
 * ながれ
 *   子どもが あるいてきて、できていく ビルを 見上げる(下の へやから 1つずつ つみあがり、さいごに やねが のる)
 *   → びっくり。ゆびさして「ひとつ、ふたつ、みっつ、よっつ」と かぞえると、へやの あかりが 1つずつ つく
 *   → 4つとも ついて 大よろこび → ほね が ひかり、絵が うすくなって 字「層」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, mixColor, mixLimb, Notice, Person, personRig, walk } from '../sceneFigures'

const CHAR = '層'

/** くぎり の時間(秒) */
const ARRIVE = 2.0
/** 1つめの へやに あかりが つく。あとは COUNT_STEP ごと */
const COUNT = 3.0
const COUNT_STEP = 0.8
const CHEER = COUNT + COUNT_STEP * 4 - 0.2
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96
const KID_X = 97
const KID_HEIGHT = 44

const WALL_LOW = '#e6c79c'
const WALL_HIGH = '#f1d9b2'
const WALL_NECK = '#c9a87f'
const WALL_ATTIC = '#b89670'
const BEAM = '#7a5a3c'
const ROOF = '#b5523c'
const ROOF_DARK = '#8c3b2c'
const BRACE = '#8a8f99'
const WINDOW_OFF = '#7f9db5'
const WINDOW_ON = '#ffe27a'

/** 下から かぞえた へや。y は 上と下、rise は つみあがる 時刻、lit は あかりが つく 時刻 */
interface Room {
  readonly top: number
  readonly bottom: number
  readonly x0: number
  readonly x1: number
  readonly wall: string
  readonly rise: number
  readonly lit: number
  /** まどの x(ひだり・みぎ の 2つ) */
  readonly windows: readonly (readonly [number, number])[]
  /** 子が ゆびさす ところ */
  readonly point: readonly [number, number]
}

const ROOMS: readonly Room[] = [
  { top: 85, bottom: 95, x0: 44, x1: 76, wall: WALL_LOW, rise: 0.2, lit: COUNT, windows: [[46.5, 57], [60, 72.5]], point: [82, 90] },
  { top: 74, bottom: 85, x0: 44, x1: 76, wall: WALL_LOW, rise: 0.6, lit: COUNT + COUNT_STEP, windows: [[46.5, 57], [60, 72.5]], point: [82, 79] },
  { top: 55, bottom: 65, x0: 36, x1: 84, wall: WALL_HIGH, rise: 1.2, lit: COUNT + COUNT_STEP * 2, windows: [[38.5, 55.5], [60.5, 81.5]], point: [86, 60] },
  { top: 46, bottom: 55, x0: 36, x1: 84, wall: WALL_HIGH, rise: 1.6, lit: COUNT + COUNT_STEP * 3, windows: [[38.5, 55.5], [60.5, 81.5]], point: [86, 50] },
]

/** へや 1つ。下から ぽん と のびて つみあがり、あかりが つくと まどが きいろく なる */
function RoomBlock({ t, room }: { readonly t: number; readonly room: Room }) {
  const grow = span(t, room.rise, room.rise + 0.4, backOut)
  const glow = span(t, room.lit, room.lit + 0.25)
  const window = mixColor(WINDOW_OFF, WINDOW_ON, glow)
  return (
    <Layer scaleY={Math.max(0, grow)} origin={[60, room.bottom]}>
      <rect x={room.x0} y={room.top} width={room.x1 - room.x0} height={room.bottom - room.top} fill={room.wall} />
      {room.windows.map(([a, b]) => (
        <rect key={a} x={a} y={room.top + 1.6} width={b - a} height={room.bottom - room.top - 3.2} rx="1" fill={window} />
      ))}
      {glow > 0 && <rect x={room.x0} y={room.top} width={room.x1 - room.x0} height={room.bottom - room.top} fill={WINDOW_ON} opacity={0.12 * glow} />}
    </Layer>
  )
}

/** ビルの からだ。へや と、その あいだの くびれ・はり。ほね の 線は 木の はり として 描く */
function Building({ t }: SceneProps) {
  const neck = span(t, 0.9, 1.3, backOut)
  const attic = span(t, 1.9, 2.3, backOut)
  return (
    <>
      <ellipse cx="60" cy="97.6" rx="30" ry="2.6" fill="#000000" opacity="0.1" />
      {ROOMS.slice(0, 2).map((room) => (
        <RoomBlock key={room.top} t={t} room={room} />
      ))}
      {/* 下の へやと 上の へやを つなぐ くびれ */}
      <Layer scaleY={Math.max(0, neck)} origin={[60, 74]}>
        <rect x="44" y="65" width="32" height="9" fill={WALL_NECK} />
      </Layer>
      {ROOMS.slice(2).map((room) => (
        <RoomBlock key={room.top} t={t} room={room} />
      ))}
      {/* やねの 下の すきま(かべ) */}
      <Layer scaleY={Math.max(0, attic)} origin={[60, 46]}>
        <rect x="38" y="30" width="44" height="16" fill={WALL_ATTIC} />
      </Layer>
      {/* はり: へやの わく と しきり */}
      {[6, 7, 8, 9, 10, 11, 12, 13, 14].map((n) => (
        <Layer key={n} opacity={span(t, n <= 10 ? 1.5 : 0.7, n <= 10 ? 1.9 : 1.0)}>
          <Bone char={CHAR} n={n} color={BEAM} width={1.7} />
        </Layer>
      ))}
    </>
  )
}

/** やね。へやが そろったら、うえから ぽん と のる */
function Roof({ t }: SceneProps) {
  const drop = span(t, 2.0, 2.6, backOut)
  const gap = 1 - drop
  return (
    <Layer y={-26 * gap} opacity={span(t, 1.9, 2.1)}>
      <Bone char={CHAR} n={1} color={ROOF} width={9.5} />
      <Bone char={CHAR} n={2} color={ROOF_DARK} width={3.2} />
      <Bone char={CHAR} n={4} color={BEAM} width={2.4} />
      <Bone char={CHAR} n={5} color={BEAM} width={2.4} />
    </Layer>
  )
}

/** ささえ の ぼう。やねを ななめに うけて、足もとの 石に のる */
function Brace({ t }: SceneProps) {
  const p = span(t, 2.3, 2.8, easeOut)
  return (
    <Layer opacity={p} scale={0.7 + 0.3 * p} origin={[10, 90]}>
      <rect x="5" y="85.5" width="10" height="11.5" rx="2" fill="#9a9a9a" />
      <rect x="5" y="85.5" width="10" height="3" rx="1.4" fill="#b9b9b9" />
      <Bone char={CHAR} n={3} color={BRACE} width={2.4} />
    </Layer>
  )
}

/** 主役の 子どもが、下から かぞえて ゆびさす */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: 128, to: KID_X, start: 0.3, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const arrived = t >= ARRIVE
  const hang = { swing: 3, bend: 8 }
  // ゆびさす: かぞえる じかん の あいだ、いま ひかる へやへ。ひかったら つぎへ
  const aim = span(t, COUNT - 0.6, COUNT - 0.3, easeOut)
  const pointTo = ROOMS.reduce((from, room, i) => (i === 0 ? room.point : mixPoint(from, room.point, span(t, room.lit - 0.35, room.lit - 0.05, easeInOut))), ROOMS[0].point)
  const cheer = span(t, CHEER, CHEER + 0.3, easeOut)
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 3 * during(t, CHEER, INK - 0.2, 0.1)
  const point = mixLimb(hang, { to: pointTo }, aim * (1 - cheer))
  // 大よろこび: りょううでを 上へ。顔の まえを ふさがない よう、まえ上へ のばす
  const arm = mixLimb(point, { swing: 100, bend: 8 }, cheer)
  const otherArm = mixLimb(hang, { swing: 85, bend: 10 }, cheer)
  const looking = span(t, ARRIVE - 0.2, ARRIVE + 0.3)
  const face = t < ARRIVE ? 'normal' : t < COUNT - 0.5 ? 'surprised' : t < CHEER ? 'smile' : 'joy'
  const pose = arrived ? { rightArm: arm, leftArm: otherArm, head: -12 * looking * (1 - cheer), torso: -3 * looking } : w.pose
  return <Person {...w} y={GROUND} face={face} lift={hop} pose={pose} />
}

function mixPoint(a: readonly [number, number], b: readonly [number, number], k: number): readonly [number, number] {
  return [mix(k, 0, 1, a[0], b[0]), mix(k, 0, 1, a[1], b[1])]
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const head = personRig({ x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left' }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const birdP = span(t, 3.5, 6.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Building t={t} />
        <Brace t={t} />
        <Roof t={t} />
        {/* やねが のった ときの ほこり */}
        <Dust x={30} y={31} p={span(t, 2.4, 3.0)} reach={9} />
        <Dust x={80} y={31} p={span(t, 2.4, 3.0)} reach={9} />
        <Kid t={t} />
        <Notice x={head[0] + 1} y={head[1] - 9} r={3.4} show={during(t, ARRIVE, COUNT - 0.4, 0.15)} />
        <Hearts t={t} x={head[0] - 2} y={head[1] - 6} show={during(t, CHEER + 0.2, INK - 0.1, 0.2)} />
        {birdP > 0 && birdP < 1 && <Bird x={125 - birdP * 150} y={12 + Math.sin(birdP * 6) * 2} t={t} flying facing="left" size={0.8} />}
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
    { at: 0, label: 'へやが 下から つみあがる', sound: 'pop' },
    { at: 2.0, label: 'やねが のる。子どもが 見上げる', sound: 'pop' },
    { at: COUNT, label: 'ひとつ、ふたつ…と かぞえると あかりが つく' },
    { at: CHEER, label: '4つの へや! 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '層 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
