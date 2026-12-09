/*
 * 覧(らん): かんらんしゃの てっぺんから、子どもが まちを 見おろす。
 *
 * ほね(画と絵の対応)
 *   1〜10画目(監) … 空の たかい ところ: かんらんしゃの わ・つりぐ・やね
 *                    (上の左 は ゴンドラの やねと まど わく、上の右 は 空を ゆく 雲と わの すじ)
 *   11〜15画目     … ゴンドラの わく(まわりの 四角)と、中の てすり(目の かたち)
 *   16・17画目     … ゴンドラの 下 に ひろがる まち(見る人の 足もと に ひろがる けしき)
 *   ※ 字と ぴったり 重ならなくても、同じ あたり・同じ むき なら よい(人の 大きさ を まもる ため)
 *
 * ながれ
 *   ゴンドラが 地面に つく → 子どもが のりこむ → ぐんぐん のぼる(地面が 下へ とおざかる)
 *   → こわくて 目を ぎゅっと とじる(てすりを にぎる)
 *   → てっぺん で とまる → そうっと 目を あけて 下を のぞく → ちいさな まちが ぜんぶ 見える
 *   → 「わあ!」と よろこんで まちを ゆびさす
 *   → ほね が ひかって、絵が うすくなり、字「覧」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Cloud, Clouds, House, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Sweat, Tree, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '覧'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const RISE_FROM = 1.3
const TOP = 3.5
const PEEK = 4.2
const JOY = 5.1
const INK = 6.3
const DONE = 9.7
const DURATION = 10.5

/* ───── ゴンドラ(ぜんぶ てっぺん に ついた ときの 場所。のぼる ときは 下から ずれて くる) ───── */
const CAB_L = 38
const CAB_R = 74
const CAB_C = (CAB_L + CAB_R) / 2
const FLOOR = 79
/** てすり の 上の はし(手を のせる) */
const RAIL_Y = 63.4
const ROOF_Y = 29
const PIVOT: readonly [number, number] = [CAB_C, 12]
/** はじめ、ゴンドラが 地面 近くに ある ぶん(のぼると 0) */
const LOW = 17
/** 子どもの 背の 高さ(child の きまり どおり) */
const KID_HEIGHT = 44
const KID_X = 52

/** かんらんしゃ の わ(円の 一ばん 上 だけ が 見える)。中心は 画面の ずっと 下 */
const HUB: readonly [number, number] = [CAB_C, 130]
const RIM_R = HUB[1] - PIVOT[1]
const RIM = '#8fa3b8'
const RIM_LIGHT = '#bccbda'
const CABIN = '#f08a4b'
const CABIN_DARK = '#c9692f'
const ROOF = '#e5584f'
const POST = '#8a97a6'

/** 子どもの てすり の にぎり(手先の 場所) */
const GRIP_FAR: readonly [number, number] = [CAB_C + 7, RAIL_Y - 0.4]
const GRIP_NEAR: readonly [number, number] = [CAB_C + 1.5, RAIL_Y - 0.4]
/** まちを ゆびさす 手先(ゴンドラの そと、右 した) */
const POINT_AT: readonly [number, number] = [80, 60]

const rise = (t: number): number => span(t, RISE_FROM, TOP, easeInOut)

/** かんらんしゃ の わ と すじ。のぼる あいだ ゆっくり まわる */
function Wheel({ t }: SceneProps) {
  const turn = rise(t) * 38
  const spokes = Array.from({ length: 9 }, (_, i) => -60 + i * 15 + (turn % 15))
  return (
    <>
      {spokes.map((deg) => {
        const a = (deg * Math.PI) / 180
        const p = (r: number) => `${(HUB[0] + Math.sin(a) * r).toFixed(2)} ${(HUB[1] - Math.cos(a) * r).toFixed(2)}`
        return <path key={deg} d={`M${p(RIM_R - 34)} L${p(RIM_R)}`} stroke={RIM_LIGHT} strokeWidth="1.2" strokeLinecap="round" />
      })}
      <circle cx={HUB[0]} cy={HUB[1]} r={RIM_R} fill="none" stroke={RIM} strokeWidth="3.2" />
      <circle cx={HUB[0]} cy={HUB[1]} r={RIM_R - 4} fill="none" stroke={RIM_LIGHT} strokeWidth="1" />
    </>
  )
}

/** ゴンドラ の うしろ がわ(つりぐ・やね・おくの かべ・ゆか)。人の うしろ に 描く */
function CabinBack() {
  return (
    <>
      <path d={`M${PIVOT[0]} ${PIVOT[1]} V${ROOF_Y - 8}`} stroke={POST} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx={PIVOT[0]} cy={PIVOT[1]} r="2.2" fill={POST} />
      <rect x={CAB_L - 0.5} y={FLOOR - 15} width={CAB_R - CAB_L + 1} height="15" fill={CABIN_DARK} />
      <rect x={CAB_L + 0.6} y={ROOF_Y} width="2" height={FLOOR - ROOF_Y} rx="1" fill={POST} />
      <rect x={CAB_R - 2.6} y={ROOF_Y} width="2" height={FLOOR - ROOF_Y} rx="1" fill={POST} />
      <path d={`M${CAB_L - 3} ${ROOF_Y + 1} Q${CAB_C} ${ROOF_Y - 15} ${CAB_R + 3} ${ROOF_Y + 1} Z`} fill={ROOF} />
      <path d={`M${CAB_L + 4} ${ROOF_Y - 3} Q${CAB_C - 4} ${ROOF_Y - 10} ${CAB_C - 2} ${ROOF_Y - 11}`} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
    </>
  )
}

/** ゴンドラ の てまえ がわ(ゆか の ふち と てすり)。人の てまえ に 描いて、足もと を かくす */
function CabinFront() {
  return (
    <>
      <rect x={CAB_L - 1} y={RAIL_Y + 0.8} width={CAB_R - CAB_L + 2} height={FLOOR - RAIL_Y + 3} rx="1.6" fill={CABIN} />
      <rect x={CAB_L - 1} y={FLOOR + 1} width={CAB_R - CAB_L + 2} height="2.6" rx="1.2" fill={CABIN_DARK} />
      <rect x={CAB_L - 1.6} y={RAIL_Y - 1.2} width={CAB_R - CAB_L + 3.2} height="2.6" rx="1.3" fill="#ffd6a8" />
      <rect x={CAB_L + 4} y={RAIL_Y + 4} width={CAB_R - CAB_L - 8} height="6" rx="1.4" fill="#ffffff" opacity="0.28" />
    </>
  )
}

/** 地面 の ちかく の けしき(のぼると 下へ きえる): おか・のはら・大きな 家・木 */
function NearWorld() {
  return (
    <>
      <path d="M-4 99 Q18 74 44 90 Q72 68 113 93 V120 H-4 Z" fill={PALETTE.hill} />
      <ellipse cx="54.5" cy="100" rx="70" ry="9" fill={PALETTE.grass} />
      <House x={16} y={98} width={20} light={0} />
      <House x={96} y={97} width={17} wall="#ffe0b0" roof="#6c8cd5" />
      <Tree x={90} y={100} height={34} />
    </>
  )
}

/** てっぺん から 見える ちいさな まち(家・みち・木)。下の 空いた ところに ひろがる */
function FarTown() {
  const rows: readonly (readonly [number, number, number, string, string])[] = [
    [10, 95, 7, '#ffe0b0', '#6c8cd5'],
    [22, 94, 6, '#ffd6d6', PALETTE.roof],
    [34, 96, 7, '#cfe8ff', PALETTE.roof],
    [78, 95, 7, PALETTE.wall, '#6c8cd5'],
    [90, 94, 6, '#cfe8ff', PALETTE.roof],
    [101, 96, 7, '#ffd6d6', '#6c8cd5'],
    [8, 102, 9, PALETTE.wall, PALETTE.roof],
    [26, 103, 9, '#cfe8ff', '#6c8cd5'],
    [84, 102, 9, '#ffe0b0', PALETTE.roof],
    [101, 103, 9, PALETTE.wall, '#6c8cd5'],
    [18, 108, 11, '#ffd6d6', PALETTE.roof],
    [94, 108, 11, '#ffe0b0', '#6c8cd5'],
  ]
  return (
    <>
      <path d="M-4 90 Q30 86 56 89 Q84 86 113 90 V120 H-4 Z" fill={PALETTE.grass} />
      {/* みち: まんなか を まっすぐ、てまえ ほど はばが ひろい */}
      <path d="M52 89 L60 89 L74 120 L38 120 Z" fill="#f1e3c4" />
      {rows.map(([x, y, w, wall, roof]) => (
        <House key={`${x}:${y}`} x={x} y={y} width={w} wall={wall} roof={roof} />
      ))}
      <Tree x={44} y={99} height={11} />
      <Tree x={69} y={100} height={11} />
    </>
  )
}

/** 子ども の 場所と かっこう。のりこむ → のぼる(こわい)→ 目を とじる → のぞく → よろこぶ */
function kidAt(t: number): PersonProps {
  const grip: Limb = { to: GRIP_NEAR }
  const point: Limb = { to: POINT_AT }
  const k = span(t, JOY, JOY + 0.45, easeInOut)
  const peek = span(t, PEEK, PEEK + 0.7, easeInOut)
  const scared = during(t, RISE_FROM + 0.4, PEEK, 0.3)
  const face = t < RISE_FROM + 0.4 ? 'smile' : t < TOP - 0.2 ? 'worried' : t < PEEK ? 'closed' : t < JOY ? 'surprised' : 'joy'
  const bounce = t >= JOY + 0.3 ? Math.abs(wave(t, 0.5)) * 0.8 : 0
  return {
    x: KID_X,
    y: FLOOR,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'right',
    look: LOOKS.girl,
    face,
    gazeY: peek > 0 ? 1 : 0,
    lift: bounce,
    hairSway: wave(t, 0.7) * 4 * rise(t) + wave(t, 0.4) * (t >= JOY ? 4 : 0),
    // こわい ときは すこし かがんで てすり を にぎり、のぞく ときは まえへ のりだす
    pose: {
      rightArm: { to: GRIP_FAR },
      leftArm: mixLimb(grip, point, k),
      torso: -2 * scared + 14 * peek * (1 - 0.35 * k),
      head: 5 * scared + 16 * peek,
    },
  }
}

/** ぐんぐん のぼる あいだ、雲が 下へ ながれて いく(のぼって いる しるし) */
function PassingClouds({ t }: SceneProps) {
  const p = rise(t)
  return (
    <Layer y={p * 70} opacity={1 - span(t, TOP - 0.4, TOP + 0.2)}>
      <Clouds t={t} at={[[8, 52, 0.9], [78, 40, 1.1], [34, 74, 0.8]]} speed={0.8} />
    </Layer>
  )
}

/** てっぺん で、小鳥が ゴンドラの 下を よこぎる(まちが ずっと 下に ある ことが わかる) */
function FarBird({ t }: SceneProps) {
  const p = span(t, PEEK + 0.6, JOY + 2.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={116 - p * 130} y={84 + Math.sin(p * 6) * 2} t={t} flying facing="left" size={0.55} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 17)
  const arrive = span(t, 0, ARRIVE, easeOut)
  const up = rise(t)
  const stop = span(t, TOP, TOP + 0.5)
  const sway = wave(t, 2.4) * 1.1 * stop
  const farIn = span(t, TOP - 0.7, TOP + 0.5, easeOut)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer y={up * 80}>
          <NearWorld />
        </Layer>
        <PassingClouds t={t} />
        {/* てっぺん の まち は、下から せりあがる ように 見えてくる */}
        <Layer y={(1 - farIn) * 26} opacity={farIn}>
          <FarTown />
        </Layer>
        <Cloud x={20} y={86} size={0.7} opacity={0.85 * farIn} />
        <FarBird t={t} />
        <Layer x={(1 - arrive) * 72} y={(1 - up) * LOW}>
          <Wheel t={t} />
          <Layer rotate={sway} origin={[PIVOT[0], PIVOT[1]]}>
            <CabinBack />
            <Person {...kid} />
            <CabinFront />
            <Sweat t={t} x={head[0] - 8} y={head[1] - 4} show={during(t, RISE_FROM + 0.6, TOP, 0.3)} />
            <Notice x={head[0] - 4} y={head[1] - 9} r={4} show={during(t, PEEK + 0.15, PEEK + 0.75, 0.15)} />
          </Layer>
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
    { at: 0, label: 'かんらんしゃ の ゴンドラ が やってくる', sound: 'pop' },
    { at: RISE_FROM, label: 'ぐんぐん のぼる。ちょっと こわい' },
    { at: TOP, label: 'てっぺん! 目を ぎゅっと とじる', sound: 'pop' },
    { at: PEEK, label: 'そうっと 下を のぞく' },
    { at: JOY, label: 'まちが ぜんぶ 見える! わあ!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '覧 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
