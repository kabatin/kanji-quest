/*
 * 判(はん・わける・きめる): スイカを ナイフで はんぶんこ。どっちが おおきいか、よく みて きめる。
 *
 * ほね(画と絵の対応)
 *   1・2・3・4画目(半) … スイカの うえ の ヘタ・はんぶんの しるし・しま模様 の あたり
 *                         (「半」の たて線(5画目)が、ナイフで きった まんなかの 線)
 *   5画目(丨)        … スイカを まっぷたつ に する、きりめ の 線
 *   6・7画目(刂)      … ナイフ(かたな)。おかあさんが たてに もった ナイフ が「りっとう」
 *
 * ながれ
 *   ひくい 台と スイカが できる → 女の子と おかあさんが あるいてくる
 *   → おかあさんが ナイフを ふりあげ、女の子は わくわく
 *   → すとん と きる。スイカが ぱかっ と ふたつ。ジュースが ぴちっ(女の子は びっくり)
 *   → 女の子は「どっちが おおきい?」と こまって、よく 見くらべる
 *   → 「こっち!」と きめて ゆびさす(おかあさんも にっこり)
 *   → ほね が ひかって、絵が うすくなり、字「判」が のこる
 *
 * 人は Person。あるきは walk。ナイフ・スイカ・台・ジュース は この場面で 描く。
 * ナイフは おかあさんの 手の 点(personRig)に そえて 描く。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, HANG_ARM, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '判'

/** くぎり の時間(秒) */
const ARRIVE = 0.4
const RAISE = 1.8
const CUT = 2.8
const SPLIT = 3.3
const THINK = 4.2
const DECIDE = 5.4
const INK = 6.5
const DONE = 9.2
const DURATION = 10

const GROUND = 96
/** ひくい 台(うえの 面 が y = TABLE_TOP) */
const TABLE_X0 = 23
const TABLE_X1 = 67
const TABLE_TOP = 80
/** スイカ(まるごと の とき の まんなかと 大きさ) */
const MELON_X = 46
const MELON_RX = 12.5
const MELON_RY = 10.5
const MELON_Y = TABLE_TOP - MELON_RY
/** ナイフの 入る x。まんなか より 少し 左 → 右の ほうが ちょっと 大きい */
const CUT_X = 44
/** ナイフの 長さ(手 から さき まで) */
const KNIFE_LEN = 15
const KNIFE_HIGH = 42
const KNIFE_LOW = TABLE_TOP - KNIFE_LEN
/** ひらいた あと、はんぶん ずつ はなれる きょり */
const GAP = 7

const KID_X = 14
const MOM_X = 76
const KID_HEIGHT = 44
const MOM_HEIGHT = 56

const MELON_GREEN = PALETTE.leafDark
const MELON_STRIPE = '#2f7d46'
const FLESH = '#ee5b62'
const FLESH_LIGHT = '#ff8a8f'
const RIND_INNER = '#e6f6d2'
const SEED = '#2b2b2b'
const STEEL = '#dfe5ee'
const STEEL_DARK = '#a9b3c2'
const WOOD = '#c58f5a'
const WOOD_DARK = '#a5764b'

/** 高さ y の ところの スイカ の 上と下 */
function melonHalfHeight(x: number): number {
  const u = (x - MELON_X) / MELON_RX
  return MELON_RY * Math.sqrt(Math.max(0, 1 - u * u))
}

/** きりめ で 分けた 左・右 の かたち(外がわ は まるい、中がわ は まっすぐ) */
function halfPath(side: 'left' | 'right'): string {
  const h = melonHalfHeight(CUT_X)
  return side === 'left'
    ? `M${CUT_X} ${MELON_Y - h} A${MELON_RX} ${MELON_RY} 0 0 0 ${CUT_X} ${MELON_Y + h} Z`
    : `M${CUT_X} ${MELON_Y + h} A${MELON_RX} ${MELON_RY} 0 1 0 ${CUT_X} ${MELON_Y - h} Z`
}

/** スイカの しま模様(まるごと の 形で 描いて、はんぶん の かたちで きりぬく) */
function Rind({ id, path }: { readonly id: string; readonly path: string }) {
  return (
    <>
      <clipPath id={id}>
        <path d={path} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <ellipse cx={MELON_X} cy={MELON_Y} rx={MELON_RX} ry={MELON_RY} fill={MELON_GREEN} />
        {[-2, -1, 0, 1, 2].map((k) => {
          const x = MELON_X + k * 5
          const h = melonHalfHeight(x) + 1.5
          return <path key={k} d={`M${x} ${MELON_Y - h} Q${x + k * 2.4} ${MELON_Y} ${x} ${MELON_Y + h}`} fill="none" stroke={MELON_STRIPE} strokeWidth="2" strokeLinecap="round" />
        })}
        <ellipse cx={MELON_X - 5} cy={MELON_Y - 5} rx="3.6" ry="1.5" fill="#ffffff" opacity="0.28" transform={`rotate(-25 ${MELON_X - 5} ${MELON_Y - 5})`} />
      </g>
    </>
  )
}

/** ひらいた はんぶん の きりくち(ななめ から 見える あかい 面 と たね) */
function CutFace({ side, open }: { readonly side: 'left' | 'right'; readonly open: number }) {
  if (open <= 0) return null
  const h = melonHalfHeight(CUT_X)
  const dir = side === 'left' ? 1 : -1
  const rx = 2.6 * open
  const cx = CUT_X + dir * 0.4
  return (
    <g>
      <ellipse cx={cx} cy={MELON_Y} rx={rx + 0.8} ry={h * 0.97} fill={RIND_INNER} />
      <ellipse cx={cx} cy={MELON_Y} rx={rx} ry={h * 0.86} fill={FLESH} />
      <ellipse cx={cx - dir * rx * 0.25} cy={MELON_Y - h * 0.3} rx={rx * 0.45} ry={h * 0.22} fill={FLESH_LIGHT} opacity="0.7" />
      {[-0.4, 0.05, 0.45].map((k) => (
        <ellipse key={k} cx={cx + dir * rx * 0.1} cy={MELON_Y + h * k} rx={Math.max(0.01, rx * 0.22)} ry="0.9" fill={SEED} />
      ))}
    </g>
  )
}

/** スイカ。まるごと → ナイフで きる → ぱかっ と ふたつ に わかれる */
function Melon({ t }: SceneProps) {
  const pop = span(t, 0.15, 0.7, backOut)
  const open = span(t, CUT + 0.4, SPLIT + 0.7, easeOut)
  const gap = open * GAP
  const tilt = open * 5
  const h = melonHalfHeight(CUT_X)
  const kerf = span(t, CUT + 0.05, CUT + 0.45)
  return (
    <Layer scale={pop} origin={[MELON_X, TABLE_TOP]}>
      <ellipse cx={MELON_X} cy={TABLE_TOP + 0.4} rx={MELON_RX + 2 + gap} ry="1.6" fill="#000000" opacity="0.12" />
      <Layer x={-gap} rotate={-tilt} origin={[CUT_X - 6, TABLE_TOP]}>
        <Rind id="melon-left" path={halfPath('left')} />
        <CutFace side="left" open={open} />
      </Layer>
      <Layer x={gap} rotate={tilt} origin={[CUT_X + 8, TABLE_TOP]}>
        <Rind id="melon-right" path={halfPath('right')} />
        <CutFace side="right" open={open} />
      </Layer>
      {open <= 0 && kerf > 0 && <path d={`M${CUT_X} ${MELON_Y - h} L${CUT_X} ${MELON_Y - h + 2 * h * kerf}`} stroke="#1f5a33" strokeWidth="0.9" strokeLinecap="round" />}
    </Layer>
  )
}

/** ひくい 台。下から ぽん と 出る */
function Table({ t }: SceneProps) {
  const grow = span(t, 0, 0.45, backOut)
  return (
    <Layer scaleY={grow} origin={[(TABLE_X0 + TABLE_X1) / 2, GROUND + 1]}>
      <rect x={TABLE_X0 + 2.5} y={TABLE_TOP + 2} width="3" height={GROUND - TABLE_TOP - 1} rx="0.8" fill={WOOD_DARK} />
      <rect x={TABLE_X1 - 5.5} y={TABLE_TOP + 2} width="3" height={GROUND - TABLE_TOP - 1} rx="0.8" fill={WOOD_DARK} />
      <rect x={TABLE_X0} y={TABLE_TOP} width={TABLE_X1 - TABLE_X0} height="3.6" rx="1.2" fill={WOOD} />
      <rect x={TABLE_X0} y={TABLE_TOP + 2.6} width={TABLE_X1 - TABLE_X0} height="1" rx="0.5" fill={WOOD_DARK} />
    </Layer>
  )
}

/** ナイフ(刂 に あたる)。手 の 点 から、さき が angle(0 = ま下)の むき */
function Knife({ hand, angle, show }: { readonly hand: readonly [number, number]; readonly angle: number; readonly show: number }) {
  if (show <= 0) return null
  const [x, y] = hand
  return (
    <g opacity={show} transform={`rotate(${angle.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})`}>
      <rect x={x - 1.3} y={y - 3.4} width="2.6" height="5.4" rx="1" fill="#6b4a36" />
      <path d={`M${x - 1.9} ${y + 1.8} L${x + 1.9} ${y + 1.8} L${x + 1.5} ${y + KNIFE_LEN - 2} L${x - 0.2} ${y + KNIFE_LEN} L${x - 1.9} ${y + KNIFE_LEN - 0.4} Z`} fill={STEEL} />
      <path d={`M${x + 0.7} ${y + 2.2} L${x + 0.7} ${y + KNIFE_LEN - 3}`} stroke={STEEL_DARK} strokeWidth="0.8" strokeLinecap="round" />
    </g>
  )
}

/** ジュースが ぴちっ と とぶ(きった しゅんかん) */
function Juice({ t }: SceneProps) {
  const p = span(t, CUT + 0.4, CUT + 1.15)
  if (p <= 0 || p >= 1) return null
  const drops = [
    { vx: -9, vy: 17 },
    { vx: 6, vy: 21 },
    { vx: 12, vy: 14 },
    { vx: -4, vy: 24 },
  ]
  return (
    <>
      {drops.map((d, i) => (
        <ellipse key={i} cx={CUT_X + d.vx * p} cy={TABLE_TOP - 16 - d.vy * p + 34 * p * p} rx="1" ry="1.5" fill={FLESH} opacity={1 - p * 0.5} />
      ))}
    </>
  )
}

/** 女の子の 場所と かっこう */
function kidAt(t: number): PersonProps {
  const w = walk(t, { from: -14, to: KID_X, start: ARRIVE - 0.1, end: 1.5, build: 'child', height: KID_HEIGHT })
  const think = span(t, THINK - 0.3, THINK + 0.4, easeInOut) * (1 - span(t, DECIDE - 0.1, DECIDE + 0.3))
  const point = span(t, DECIDE, DECIDE + 0.45, easeOut)
  const peek = wave(t, 1.3) * think
  const hangArm = w.pose.leftArm ?? HANG_ARM
  const face = t < CUT ? 'smile' : t < THINK - 0.3 ? 'surprised' : t < DECIDE ? 'worried' : 'joy'
  return {
    ...w,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lean: think * 1,
    pose: {
      ...w.pose,
      torso: 3 + think * 8 + point * 4,
      head: think * 8 + peek * 3 - point * 4,
      leftArm: point > 0 ? mixLimb(hangArm, { to: [56, 66] }, point) : hangArm,
    },
  }
}

/** おかあさんの 場所と かっこう。ナイフを ふりあげて、すとん と おろす */
function momAt(t: number): PersonProps & { readonly knifeAngle: number } {
  const w = walk(t, { from: 122, to: MOM_X, start: ARRIVE + 0.2, end: 1.7, build: 'adult', height: MOM_HEIGHT, armSwing: 10 })
  const raise = span(t, RAISE, RAISE + 0.55, easeInOut)
  const cut = span(t, CUT, CUT + 0.4, easeIn)
  const handY = KNIFE_HIGH + (KNIFE_LOW - KNIFE_HIGH) * cut
  const armUp = mixLimb(w.pose.rightArm ?? HANG_ARM, { to: [CUT_X, handY] }, raise)
  const smile = t >= DECIDE - 0.2
  return {
    ...w,
    y: GROUND,
    look: LOOKS.woman,
    face: t < CUT ? 'smile' : t < SPLIT + 0.4 ? 'strain' : smile ? 'joy' : 'smile',
    pose: { ...w.pose, rightArm: armUp, leftArm: mixLimb(w.pose.leftArm ?? HANG_ARM, { swing: 8, bend: 24 }, raise) },
    knifeAngle: 130 * (1 - raise),
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const { knifeAngle, ...momProps } = momAt(t)
  const mom: PersonProps = momProps
  const kidHead = personRig(kid).world.head
  const momHand = personRig(mom).world.arms.right.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // ことりが ひとつ とおる(気もちの にぎやかし)
  const fly = span(t, THINK - 0.4, THINK + 2.6)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Table t={t} />
        <Melon t={t} />
        <Juice t={t} />
        <Person {...kid} />
        <Person {...mom} />
        <Knife hand={momHand} angle={knifeAngle} show={span(t, ARRIVE + 0.1, ARRIVE + 0.3)} />
        <Question x={kidHead[0] + 2} y={kidHead[1] - 11} show={during(t, THINK - 0.1, DECIDE - 0.1, 0.25)} t={t} />
        <Sweat t={t} x={kidHead[0] - 5} y={kidHead[1] - 5} show={during(t, THINK + 0.2, DECIDE - 0.2, 0.2)} />
        {fly > 0 && fly < 1 && <Bird x={116 - fly * 126} y={14 + mix(t, THINK - 0.4, THINK + 2.6, 0, 6) + Math.sin(fly * 9) * 2} t={t} flying facing="left" />}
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
    { at: 0, label: 'スイカが のった 台が できる', sound: 'pop' },
    { at: ARRIVE, label: '女の子と おかあさんが あるいてくる' },
    { at: RAISE, label: 'ナイフを ふりあげる' },
    { at: CUT, label: 'すとん と きって、はんぶんこ', sound: 'pop' },
    { at: THINK, label: 'どっちが おおきい? よく 見くらべる' },
    { at: DECIDE, label: '「こっち!」と きめる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '判 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
