/*
 * 徒(と・かち): ランドセルの 生徒が、のりものに のらず、じぶんの あしで 道を 走って 学校へ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(彳の ななめ 2本) … 道ばたの 木から ななめに のびた 2本の えだ
 *   3画目(彳の たて)          … その 木の みき(道ばた に 立っている)
 *   4画目(土の うえの よこ)   … 学校の 旗ざおに かかった 小さな 旗の ひも(三角の 旗が ならぶ)
 *   5画目(土の たて)          … 学校の 旗ざお(てっぺんに 旗)
 *   6画目(土の よこ)          … 学校の やね
 *   7画目(土の たて)          … 学校の げんかん の とびら の あわせめ
 *   8画目                      … げんかんの よこの まどの したわく
 *   9画目(足の ななめ)        … 走る 子の うしろへ けった あし
 *   10画目(足の ながい ななめ) … げんかん から 道へ おりていく ほどう(坂)
 *
 * ながれ
 *   朝。木と 学校が できる → ランドセルの 子が のんびり あるいてくる
 *   → 学校の かねが カーン! 「はっ」と して、かおが こわばる(おくれる!)
 *   → 道の 上を ぜんりょく で 走る(あせ・つちけむり・木の かげを 走りぬける)
 *   → 学校に ついて、はあはあ → かおを あげて にっこり、手を ふる
 *   → ほね が ひかって、絵が うすくなり、字「徒」が のこる
 *
 * 人は Person(student の ふく、ランドセル)。あるきは walk、走るのは run。ふりむく ことは ない。
 * 小鳥・かね・旗・ほどう は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Dust, LOOKS, PALETTE, Notice, Person, personRig, Sweat, walk, run, type PersonProps } from '../sceneFigures'

const CHAR = '徒'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 2.0
const BELL = 2.2
const RUN_FROM = 3.0
const RUN_TO = 5.6
const RELIEF = 6.0
const INK = 6.9
const DONE = 9.6
const DURATION = 10.4

/** 道(ほどう の したの 道ろ)の ふち、子の あしもと */
const ROAD_TOP = 86
const ROAD_Y = 94
const KID_HEIGHT = 50
const KID_STOP_X = 42

const WALL = '#f0e4cc'
const ROOF = '#c4553f'
const ROOF_DARK = '#9d3f2f'
const DOOR = '#9a6a4a'
const GLASS = '#a8d8f0'
const ROAD = '#cfc8bb'
const ROAD_EDGE = '#b6ad9c'
const BELL_GOLD = '#f2b632'
const SIDEWALK = '#ece6d8'
const SIDEWALK_EDGE = '#b9ad98'

/** 小さな 旗の ひも(4画目)の 上の 点: ひもは 少し たるむ */
function bunting(i: number): readonly [number, number] {
  const x = 50.5 + i * 7.4
  return [x, 29.2 - (x - 47.6) * 0.097 + Math.sin(((x - 47.6) / 38) * Math.PI) * 1.4]
}
const FLAG_COLORS = [PALETTE.leaf, '#f2b632', '#e5463b', '#6fb3e6', PALETTE.leaf] as const

/** 道ばたの 木: みき(3)・えだ(1,2)。こんもり しげった 葉は えだの うしろ */
function RoadTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.5, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="25" cy="98.4" rx={9 * trunk} ry="1.8" fill="#000000" opacity="0.1" />
      <Canopy x={22} y={14} r={25} grow={span(t, 0.45, 1)} sway={sway} />
      <Layer scaleY={trunk} scaleX={0.6 + 0.4 * trunk} origin={[25, 98]}>
        <path d="M19.4 99 Q24 95 23.6 88 L27.4 88 Q27 95 31 99 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={6.2} />
        <path d="M24 62 q1 4 0 8 M26.4 76 q-1 3 0 6" fill="none" stroke={PALETTE.barkDark} strokeWidth="1" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[24, 53]}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={3.4} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={4.4} />
      </Layer>
    </>
  )
}

/** 学校: ほどう(10)・かべ・やね(6)・とびら(7)・まど(8)・旗ざお(5)・旗の ひも(4) */
function School({ t, bellSwing }: { readonly t: number; readonly bellSwing: number }) {
  const build = span(t, 0.1, 0.7, backOut)
  const flagWave = wave(t, 0.9)
  return (
    <>
      {/* げんかん から おりる ほどう。かべの うしろから 出て、道へ つづく */}
      <Layer opacity={span(t, 0.35, 0.7)}>
        <Bone char={CHAR} n={10} color={SIDEWALK_EDGE} width={6.4} />
        <Bone char={CHAR} n={10} color={SIDEWALK} width={4.6} />
      </Layer>
      <Layer scaleY={build} origin={[66, 83]}>
        <rect x="45" y="46" width="50" height="37" rx="1.2" fill={WALL} />
        <rect x="45" y="79" width="50" height="4" fill="#d8c9a8" />
        {/* 左の まど(まどの したわくは なし) */}
        <rect x="48" y="52" width="9" height="11" rx="1" fill={GLASS} />
        <path d="M52.5 52 V63 M48 57.5 H57" stroke="#ffffff" strokeWidth="0.9" />
        {/* とびら(7画目 が あわせめ) */}
        <rect x="58.5" y="50" width="15" height="33" rx="1" fill={DOOR} />
        <Bone char={CHAR} n={7} color={ROOF_DARK} width={1.2} />
        <circle cx="64.2" cy="68" r="0.9" fill={BELL_GOLD} />
        <circle cx="67.8" cy="68" r="0.9" fill={BELL_GOLD} />
        {/* 右の まど(8画目 が したわく) */}
        <rect x="76" y="51" width="14" height="12" rx="1" fill={GLASS} />
        <path d="M83 51 V63" stroke="#ffffff" strokeWidth="0.9" />
        <Bone char={CHAR} n={8} color="#ffffff" width={2.2} from={0.25} />
      </Layer>
      {/* やね(6画目 が のき) */}
      <Layer scale={span(t, 0.3, 0.8, backOut)} origin={[66, 46]}>
        <path d="M38 47 L66 33 L97 44 L97 47 Z" fill={ROOF} />
        <Bone char={CHAR} n={6} color={ROOF_DARK} width={4} />
        {/* てっぺんの かね */}
        <Layer rotate={bellSwing} origin={[66, 36.6]}>
          <path d="M66 36.4 v1.4 M63.6 42 Q63.8 38.4 66 38 Q68.2 38.4 68.4 42 Z" fill={BELL_GOLD} stroke={BELL_GOLD} strokeWidth="0.6" strokeLinejoin="round" />
          <circle cx="66" cy="42.6" r="0.9" fill="#a8741e" />
        </Layer>
      </Layer>
      {/* 旗ざお(5画目)・小さな 旗の ひも(4画目) */}
      <Layer scaleY={span(t, 0.5, 0.9, backOut)} origin={[65, 45]}>
        <Bone char={CHAR} n={5} color="#e3e6ea" width={1.5} />
        <circle cx="63.4" cy="10" r="1.3" fill={BELL_GOLD} />
        <Layer opacity={span(t, 0.8, 1.0)}>
          <path d={`M64 11.4 Q${70 + flagWave * 1.4} ${12.6 + flagWave * 0.6} 76 ${11.6 + flagWave * 1.2} L76 19 Q${70 + flagWave * 1.4} ${19.8 + flagWave * 0.6} 64.4 19 Z`} fill="#ffffff" />
          <circle cx={70 + flagWave * 0.6} cy="15.4" r="2.3" fill="#e5463b" />
        </Layer>
        <Bone char={CHAR} n={4} color="#6d5a49" width={0.7} />
        {FLAG_COLORS.map((color, i) => {
          const [x, y] = bunting(i)
          return <path key={color + i} d={`M${x - 2.1} ${y - 0.3} L${x + 2.1} ${y - 0.3} L${x} ${y + 3.9} Z`} fill={color} />
        })}
      </Layer>
    </>
  )
}

/** かねの おと: かね の りょうがわ に、音の 弧が ひろがる */
function Chime({ t }: SceneProps) {
  const p = span(t, BELL, BELL + 0.9)
  if (p <= 0 || p >= 1) return null
  const pulse = (0.4 + 0.6 * ((p * 3) % 1)) * (1 - p)
  return (
    <g fill="none" stroke={BELL_GOLD} strokeWidth="0.9" strokeLinecap="round" opacity={pulse + 0.2}>
      <path d="M60.8 36.4 Q59.4 39.2 60.8 42" />
      <path d="M57.6 34.8 Q55.4 39.2 57.6 43.6" />
      <path d="M71.2 36.4 Q72.6 39.2 71.2 42" />
      <path d="M74.4 34.8 Q76.6 39.2 74.4 43.6" />
    </g>
  )
}

/** やねの 小鳥: かねの おとに おどろいて とんでいく */
function RoofBird({ t }: SceneProps) {
  const arrive = span(t, 0.9, 1.5, easeOut)
  const leave = span(t, BELL + 0.05, BELL + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch = [86, 39.4] as const
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? 118 - arrive * (118 - perch[0]) : perch[0] + leave * 30
  const y = arrive < 1 ? 4 + arrive * (perch[1] - 4) - Math.sin(arrive * Math.PI) * 5 : perch[1] - leave * 40
  return <Bird x={x} y={y - (flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.7)} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} />
}

/** 子の 場所と かっこう: あるく → かねで はっ → 走る → ついて はあはあ → にっこり */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -10, to: 14, start: WALK_FROM, end: WALK_TO, build: 'teen', height: KID_HEIGHT, armSwing: 20 })
  const running = run(t, { from: 14, to: KID_STOP_X, start: RUN_FROM, end: RUN_TO, build: 'teen', height: KID_HEIGHT, stride: 10 })
  const go = t >= RUN_FROM
  const base = go ? running : walking
  const startled = span(t, BELL, BELL + 0.2, easeOut) * (1 - span(t, BELL + 0.7, RUN_FROM))
  const hop = Math.sin(span(t, BELL, BELL + 0.35) * Math.PI) * 2.4
  const arrived = t >= RUN_TO
  // ついた あと: ひざに 手を ついて はあはあ(上体を まえに)→ かおを あげて 手を ふる
  const pant = arrived ? span(t, RUN_TO, RUN_TO + 0.25, easeOut) * (1 - span(t, RELIEF, RELIEF + 0.4, easeInOut)) : 0
  const wave1 = span(t, RELIEF + 0.2, RELIEF + 0.5, easeOut)
  const breath = pant > 0 ? wave(t, 0.5) : 0
  const face = t < BELL ? 'smile' : t < RUN_FROM + 0.2 ? 'surprised' : t < RUN_TO ? 'strain' : t < RELIEF ? 'sleepy' : 'joy'
  const lookUp = startled * -8
  const pose = !go
    ? { ...walking.pose, head: t >= BELL ? lookUp : 0 }
    : !arrived
      ? running.pose
      : {
          leftArm: { swing: 20 * pant + wave1 * 140, bend: 20 + wave1 * 10 + wave(t, 0.5) * wave1 * 12 },
          rightArm: { swing: 20 * pant, bend: 15 },
          torso: pant * (24 + breath * 3),
          head: pant * 6,
        }
  return {
    ...base,
    y: ROAD_Y,
    lift: (go ? running.lift : 0) + hop,
    look: LOOKS.student,
    pack: 'randoseru',
    face,
    hairSway: wave(t, 0.36) * (running.moving && go ? 10 : 0),
    pose,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bellSwing = wave(t, 0.14) * 16 * during(t, BELL, BELL + 1.4, 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const running = t >= RUN_FROM && t < RUN_TO
  // 走りだして、あしもとから けむりが 出る(1歩ごとに)
  const puffs = [0, 1, 2, 3].map((k) => RUN_FROM + 0.1 + k * 0.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[[96, 12, 0.7]]} tufts={[4, 36, 74, 100]} />
        <School t={t} bellSwing={bellSwing} />
        <Chime t={t} />
        <RoofBird t={t} />
        {/* 道ろ(子が 走る ところ) */}
        <Layer opacity={span(t, 0.2, 0.6)}>
          <rect x="-2" y={ROAD_TOP} width="113" height="11.4" fill={ROAD} />
          <rect x="-2" y={ROAD_TOP} width="113" height="1.4" fill={ROAD_EDGE} />
        </Layer>
        {/* 木は 道の むこうがわ(子が 木の まえを 走る) */}
        <RoadTree t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...kid} />
        </Layer>
        {puffs.map((from) => (
          <Dust key={from} x={kid.x - 4} y={ROAD_Y - 0.5} p={span(t, from + 0.5, from + 1.1)} reach={7} />
        ))}
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, BELL + 0.05, BELL + 0.7, 0.15)} />
        <Sweat t={t} x={head[0] - headR - 1} y={head[1] - 3} show={running ? 1 : during(t, RUN_TO, RELIEF, 0.3)} />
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
    { at: 0, label: '朝。木と 学校が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'ランドセルの 子が あるいてくる' },
    { at: BELL, label: '学校の かねが カーン! はっ', sound: 'pop' },
    { at: RUN_FROM, label: 'のりものに のらず、道を ぜんりょくで 走る' },
    { at: RUN_TO, label: '学校に ついた! はあはあ' },
    { at: RELIEF, label: 'にっこり 手を ふる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '徒 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
