/*
 * 連(つれる): ゆうえんちの きしゃが、くるまを つないで、みんなを つれて いく。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … くるまの やね の いちばん上の ふち
 *   2画目(丨)    … くるまの 左の はしら
 *   3画目(コ)    … やね の したの はり と、右の はしら
 *   4・5画目(一) … くるま の かべ の 上の ふち と、あかい すじ
 *   6画目(一)    … くるま の ゆか の した(だい)
 *   7画目(丨)    … やね の 上の はた の ぼう(くるま を つらぬく 1本)
 *   8〜10画目(⻌) … 8・9画目 は 左の はしの 「ひと」(かんばん)、10画目 は きしゃ の はしる みち
 *
 * ながれ
 *   みち と きしゃ(きかんしゃ)が あらわれる → 男の子が とぼとぼ あるいてきて、きしゃ を ながめる
 *   → くるま が ゴトゴト やってきて、きかんしゃ と ガチャッ と つながる(男の子 は びっくり)
 *   → ぴょん と くるま に のりこむ → きしゃ が 男の子 を のせて、てを ふりながら はしりだす
 *   → ほね が ひかって、絵が うすくなり、字「連」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, ByDepth, Chair, Dust, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Question, Tree, walk, type PersonPose } from '../sceneFigures'

const CHAR = '連'

/** くぎり の時間(秒) */
const WALK_START = 0.9
const WALK_END = 2.6
const CART_COME = 3.1
const COUPLED = 4.4
const HOP = 5.2
const SEATED = 5.9
const GO = 6.2
const STOP = 8.0
const INK = 8.4
const DONE = 11.2
const DURATION = 12

/** 地面 と レール の 高さ */
const RAIL_Y = 78
const ROAD_Y = 88
const SEAT_X = 62
/** くるま の ゆか の 高さ(ここに すわる) */
const SEAT_Y = 64
const HEIGHT = 44
/** くるま が 画面の 外 から やってくる はじめの ずれ */
const CART_START = 70

const WOOD = '#a8743f'
const WOOD_DARK = '#7d5430'
const STEEL = '#5c6670'
const ROOF = '#e8574f'
const WALL = '#ffd96a'
const INSIDE = '#f1e2c0'
const ENGINE = '#4a7fd0'
const ENGINE_DARK = '#34609f'
const ROAD = '#cdbb98'
const LIGHT = '#ffffff'

/** 車輪。ぜんぶ 同じ かたち、回りかた だけ ちがう */
function Wheel({ x, y, r, turn }: { readonly x: number; readonly y: number; readonly r: number; readonly turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <circle r={r} fill={STEEL} />
      <circle r={r * 0.55} fill="#d8dde2" />
      <path d={`M${-r * 0.5} 0 H${r * 0.5} M0 ${-r * 0.5} V${r * 0.5}`} stroke={STEEL} strokeWidth="1" strokeLinecap="round" />
      <circle r={r * 0.16} fill={STEEL} />
    </g>
  )
}

/** きかんしゃ(左むき)。さきっぽ が 左、うしろ(くるま と つながる ところ)が 右 */
function Engine({ turn, bob }: { readonly turn: number; readonly bob: number }) {
  return (
    <Layer y={bob}>
      <rect x="5" y="66.5" width="39" height="4.4" rx="1.6" fill={ENGINE_DARK} />
      <rect x="6" y="53" width="25" height="15" rx="5" fill={ENGINE} />
      <rect x="6" y="53" width="25" height="4" rx="2" fill={mixHighlight(ENGINE)} opacity="0.6" />
      <rect x="11" y="45" width="5.4" height="9" rx="1" fill={STEEL} />
      <rect x="9.6" y="42.6" width="8.2" height="3.4" rx="1.6" fill={STEEL} />
      <circle cx="23" cy="53" r="3.2" fill={ENGINE_DARK} />
      <circle cx="7.4" cy="60" r="2.2" fill="#ffe27a" />
      <rect x="29" y="42" width="14" height="26" rx="2.4" fill={ENGINE_DARK} />
      <rect x="27.6" y="39.6" width="16.8" height="3.6" rx="1.6" fill={STEEL} />
      <rect x="32" y="46" width="7" height="9" rx="1.6" fill="#bfe6f7" />
      <rect x="42" y="63.6" width="5" height="3" rx="1" fill={STEEL} />
      <Wheel x={13} y={73} r={4.6} turn={turn} />
      <Wheel x={25} y={73} r={4.6} turn={turn} />
      <Wheel x={36} y={73} r={4.6} turn={turn} />
    </Layer>
  )
}

function mixHighlight(color: string): string {
  return color === ENGINE ? '#8fb6ec' : LIGHT
}

/** くるま の うしろがわ(男の子 の おく): うちがわ の かべ・はしら・はり */
function CartBack() {
  return (
    <>
      <rect x="46" y="34" width="41" height="30" fill={INSIDE} />
      <Bone char={CHAR} n={3} color={WOOD_DARK} width={2.4} />
      <Bone char={CHAR} n={4} color={WOOD} width={2.2} />
      <Bone char={CHAR} n={2} color={WOOD} width={3.2} />
      <rect x="44" y="62" width="46" height="4" rx="1.2" fill={WOOD} />
    </>
  )
}

/** くるま の てまえがわ: かべ・あかい すじ・だい・車輪 */
function CartFront({ turn }: { readonly turn: number }) {
  return (
    <>
      <rect x="43" y="54" width="48" height="17" rx="3" fill={WALL} />
      <Bone char={CHAR} n={5} color={ROOF} width={2.6} />
      <Bone char={CHAR} n={6} color={STEEL} width={3} />
      <Wheel x={52} y={73} r={5} turn={turn} />
      <Wheel x={82} y={73} r={5} turn={turn} />
      <rect x="38" y="64" width="5" height="3" rx="1" fill={STEEL} />
    </>
  )
}

/** やね と 上の はた(男の子 の まえ に 出る) */
function CartRoof({ t }: SceneProps) {
  const flap = wave(t, 0.5) * 1.4
  return (
    <>
      <path d="M42 29.6 L47 22.6 H85 L91 29.6 Z" fill={ROOF} />
      <Bone char={CHAR} n={1} color={mixHex(ROOF)} width={2.2} />
      <Bone char={CHAR} n={7} color={WOOD_DARK} width={1.5} from={0} to={0.25} />
      <path d={`M66.4 11 L${75 + flap} ${14 + flap * 0.3} L66.4 17.6 Z`} fill="#f7c948" />
    </>
  )
}

function mixHex(color: string): string {
  return color === ROOF ? '#c7413a' : color
}

/** きかんしゃ の けむり。とまって いても ぷかぷか、はしると 後ろへ ながれる */
function Smoke({ t, moving }: { readonly t: number; readonly moving: number }) {
  return (
    <>
      {[0, 1, 2].map((i) => {
        const p = (t * 0.45 + i / 3) % 1
        const r = 2 + p * 3.6
        return <circle key={i} cx={13.5 + p * (5 + moving * 12)} cy={41 - p * 15} r={Math.max(0, r)} fill="#f4f6f8" stroke="#d3dbe4" strokeWidth="0.4" opacity={(1 - p) * 0.9} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)

  // 走る ぶん の きょり(0 〜 70)。とまって いる 間 は 0
  const scroll = 70 * span(t, GO, STOP, easeInOut)
  const moving = during(t, GO, STOP, 0.5)
  const turn = -scroll * 11.5
  const bob = wave(t, 0.22) * 0.35 * moving

  // くるま が やってきて つながる。ガチャッ と ぶつかった ときだけ ゆれる
  const come = span(t, CART_COME, COUPLED, easeOut)
  const bump = Math.sin(span(t, COUPLED, COUPLED + 0.35) * Math.PI * 2) * 0.8 * (1 - span(t, COUPLED, COUPLED + 0.35))
  const cartX = CART_START * (1 - come) + bump
  const cartTurn = turn - CART_START * come * 11.5

  // 男の子: あるいてきて、くるま に とびのる
  const walking = walk(t, { from: 122, to: 82, start: WALK_START, end: WALK_END, build: 'child', height: HEIGHT })
  const hop = span(t, HOP, HOP + 0.8, easeInOut)
  const seatK = span(t, HOP + 0.45, SEATED, easeInOut)
  const sit = posture('sitChair', 'left')
  const wavingK = span(t, GO + 0.2, GO + 0.7, easeInOut) * (1 - span(t, STOP, STOP + 0.4))
  const hang = { swing: 6, bend: 12 }
  const waveArm = { swing: 150 + wave(t, 0.5) * 14, bend: 22 }
  const base = mixPose(walking.pose, sit, seatK)
  const boy = {
    ...walking,
    x: mix(t, HOP, HOP + 0.8, walking.x, SEAT_X, easeInOut),
    y: mix(t, HOP, HOP + 0.8, ROAD_Y, SEAT_Y + bob, easeInOut),
    lift: Math.sin(hop * Math.PI) * 13,
    pose: { ...base, rightArm: mixLimb(base.rightArm ?? hang, waveArm, wavingK) } as PersonPose,
    build: 'child' as const,
    height: HEIGHT,
    look: { ...LOOKS.boy, hat: 'school' as const },
  }
  const face = t < WALK_END + 0.2 ? 'normal' : t < COUPLED ? 'worried' : t < HOP ? 'surprised' : t < GO ? 'joy' : t < STOP ? 'smile' : 'joy'
  const head = personRig(boy).world.head
  const seatShow = span(t, HOP + 0.4, HOP + 0.6)

  const trees = [14, 60, 105].map((x0) => ((x0 + scroll) % 140) - 16)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {trees.map((x, i) => (
          <Tree key={i} x={x} y={RAIL_Y - 1} height={20} grow={1} sway={wave(t, 3.2, i) * 0.8} />
        ))}
        {/* みち(10画目)と レール */}
        <Layer opacity={span(t, 0, 0.5)} scaleX={0.3 + 0.7 * span(t, 0, 0.8, easeOut)} origin={[10, 90]}>
          <Bone char={CHAR} n={10} color={ROAD} width={14} />
        </Layer>
        <path d={`M0 ${RAIL_Y + 0.4} H109`} stroke={STEEL} strokeWidth="1.2" opacity={span(t, 0, 0.5)} />
        <ByDepth
          items={[
            { key: 'engine', z: 70, node: <Engine turn={turn} bob={bob} /> },
            {
              key: 'cart-back',
              z: 56,
              node: (
                <Layer x={cartX} y={bob}>
                  <CartBack />
                </Layer>
              ),
            },
            { key: 'seat', z: 57, node: <Layer opacity={seatShow}><Chair x={boy.x} y={boy.y} facing={boy.facing} build={boy.build} height={boy.height} pose={boy.pose} /></Layer> },
            { key: 'boy', z: boy.y, node: <Person {...boy} face={face} /> },
            {
              key: 'cart-front',
              z: 71,
              node: (
                <Layer x={cartX} y={bob}>
                  <CartFront turn={cartTurn} />
                </Layer>
              ),
            },
            {
              key: 'roof',
              z: 95,
              node: (
                <Layer x={cartX} y={bob}>
                  <CartRoof t={t} />
                </Layer>
              ),
            },
          ]}
        />
        <Smoke t={t} moving={moving} />
        <Dust x={44} y={72} p={span(t, COUPLED - 0.05, COUPLED + 0.5)} />
        <Question x={head[0] + 7} y={head[1] - 10} show={during(t, WALK_END + 0.1, CART_COME + 0.5, 0.3)} t={t} />
        <Notice x={head[0] + 9} y={head[1] - 6} r={4} show={during(t, COUPLED + 0.05, COUPLED + 0.6, 0.1)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'みち と きかんしゃ', sound: 'pop' },
    { at: WALK_START, label: '男の子が あるいてきて、きしゃ を ながめる' },
    { at: CART_COME, label: 'くるま が やってくる' },
    { at: COUPLED, label: 'ガチャッ と つながる', sound: 'pop' },
    { at: HOP, label: 'くるま に のりこむ' },
    { at: GO, label: 'みんなを つれて しゅっぱつ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '連 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
