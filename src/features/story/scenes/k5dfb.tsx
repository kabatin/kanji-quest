/*
 * 巻(まく): りょう手で のりと ごはんを くるくる まいて、まきずしを つくる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(𠔉) … 台の 上で のりを まく 子どもの りょう手と、ひろげた ごはんの 帯
 *                   (だいたい の 場所・むきが 合えばよい。絵は 台の 上、字は 画面ぜんたい)
 *   7〜9画目(己) … くるくる まいて できた、まきずしの うずまき
 *
 * ながれ
 *   おなかを すかせた 女の子が、台の 上に まきす・のり・ごはん・ぐ を ならべる
 *   → りょう手で ごはんを ひろげて、のりごと くるくる まいていく(ぐっと 力を 入れる)
 *   → まきおわった まきずしを ほうちょうで 3つに 切る
 *   → きりくち を むけると うずまきの 模様。大よろこびで ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「巻」が のこる
 *
 * 人は Person(正面)。台は Desk を 子どもの held に わたして、うで が 台の 上に とどく ように した
 * (正面の 手は { to, depth } で まえへ のばす)。
 * まきす・のり・ごはん・まきずし・ほうちょう は 1回きり の 物 なので ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, mixPose, Person, personRig, posture, Room, Sigh, Sweat, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '巻'

/** くぎり の時間(秒) */
const SET = 0.9 // ざいりょうが ならぶ
const SPREAD = 1.8 // ごはんを ひろげる
const ROLL_FROM = 2.8
const ROLL_TO = 5.0
const CUT1 = 5.25
const CUT2 = 5.7
const SEPARATE = 6.05
const TURN = 6.45
const INK = 7.5
const DONE = 10.4
const DURATION = 11.2


/* ───── 場所 ───── */
const FLOOR = 97
const KID_X = 54.5
const KID_HEIGHT = 44
/** 台の 上の 面(おくから てまえ まで)。てまえの はし が 台の ふち */
const TOP_FAR = 69
const TOP_NEAR = 75
const TABLE_X = 54.5
const TABLE_W = 62
/** 手を まえへ のばす きょり */
const REACH = 8

/** まきす・のり の はば(x の はし) */
const MAT_L = 40.5
const MAT_R = 68.5
const NORI_L = 42.5
const NORI_R = 66.5
const NORI_W = NORI_R - NORI_L
/** 台の 上の まきずし(まいた あと)の まんなか と 半径 */
const ROLL_R = 3.4
const ROLL_C = TOP_NEAR - ROLL_R

const NORI = '#2f4a38'
const NORI_LIGHT = '#456a52'
const RICE = '#ffffff'
const RICE_SHADE = '#ece6d8'
const MAT = '#dcbd7e'
const MAT_DARK = '#c5a35f'
const EGG = '#ffd24a'
const CUCUMBER = '#7cc86b'
const STEEL = '#dfe6ec'
const STEEL_SHADE = '#aab5c0'

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** どこまで まいたか(0〜1) */
const rolled = (t: number): number => span(t, ROLL_FROM, ROLL_TO, easeInOut)
/** まきずしの まるい 断面の 半径と、中心の y は まいた おわりで きまる */
const rollRadius = (p: number): number => 0.5 + (ROLL_R - 0.5) * p
const rollCenter = (p: number): number => TOP_NEAR - rollRadius(p)

/* ───── 台の 上 ───── */

/** うずまき(のりが ぐるぐる まいている 断面)。r は 外がわの 半径 */
function spiralPath(r: number): string {
  const turns = 2.1
  const steps = 40
  const inner = r * 0.14
  return Array.from({ length: steps + 1 }, (_, i) => {
    const k = i / steps
    const a = k * turns * Math.PI * 2 - Math.PI / 2
    const rr = inner + (r * 0.78 - inner) * k
    return `${i === 0 ? 'M' : 'L'}${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`
  }).join(' ')
}
const SPIRAL = spiralPath(ROLL_R)

/** きりくちが こちらを むいた まきずし 1つ(のり の わ・ごはん・うずまき・まんなかの ぐ) */
function SushiFace({ x, y, scale = 1 }: { readonly x: number; readonly y: number; readonly scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle r={ROLL_R} fill={NORI} />
      <circle r={ROLL_R * 0.8} fill={RICE} />
      <path d={SPIRAL} fill="none" stroke={NORI} strokeWidth="0.55" strokeLinecap="round" />
      <circle r="0.85" fill={EGG} />
      <circle r="0.4" cx="0.2" cy="0.1" fill={CUCUMBER} />
    </g>
  )
}

/** ひろげた のり と ごはん(まく ほど、おく がわ へ ちぢむ) */
function Sheet({ t }: { readonly t: number }) {
  const p = rolled(t)
  const remain = Math.max(0, Math.min(1, (rollCenter(p) - TOP_FAR) / (TOP_NEAR - TOP_FAR)))
  const spread = span(t, SPREAD, SPREAD + 0.8, easeInOut)
  const nori = span(t, SET + 0.15, SET + 0.45, backOut)
  const rice = span(t, SET + 0.45, SET + 0.75, backOut)
  const filling = span(t, SPREAD + 0.6, SPREAD + 0.95, backOut)
  if (remain <= 0) return null
  return (
    <Layer scaleY={remain} origin={[TABLE_X, TOP_FAR]}>
      <Layer scale={Math.max(0, nori)} origin={[TABLE_X, TOP_NEAR]}>
        <rect x={NORI_L} y={TOP_FAR + 0.4} width={NORI_W} height={TOP_NEAR - TOP_FAR - 0.8} rx="0.9" fill={NORI} />
        <rect x={NORI_L + 1} y={TOP_FAR + 0.8} width={NORI_W - 2} height="0.7" rx="0.35" fill={NORI_LIGHT} />
      </Layer>
      {/* ごはん: はじめは まんなかに こんもり、手で ひろげて のり いっぱいに */}
      <Layer scaleX={0.22 + 0.78 * spread} scaleY={0.9 + 0.1 * spread} opacity={rice > 0 ? 1 : 0} origin={[TABLE_X, TOP_NEAR]}>
        <Layer scale={Math.max(0, rice)} origin={[TABLE_X, TOP_NEAR]}>
          <rect x={NORI_L + 0.9} y={TOP_FAR + 1.1} width={NORI_W - 1.8} height={TOP_NEAR - TOP_FAR - 2.6} rx="1.1" fill={RICE} />
          <path d={`M${NORI_L + 2} ${TOP_NEAR - 1.7} H${NORI_R - 2}`} stroke={RICE_SHADE} strokeWidth="0.7" strokeLinecap="round" />
        </Layer>
      </Layer>
      {/* まんなかの ぐ(たまご と きゅうり) */}
      <Layer scaleX={Math.max(0, filling)} origin={[TABLE_X, 72]}>
        <rect x={NORI_L + 2.6} y="71.1" width={NORI_W - 5.2} height="1.1" rx="0.55" fill={EGG} />
        <rect x={NORI_L + 2.6} y="72.5" width={NORI_W - 5.2} height="1.1" rx="0.55" fill={CUCUMBER} />
      </Layer>
    </Layer>
  )
}

/** まいている とちゅう の まきずし(よこむき の つつ)。まく ほど ふとく、てまえから おくへ ころがる */
function RollBody({ t }: { readonly t: number }) {
  const p = rolled(t)
  if (p <= 0.03) return null
  const r = rollRadius(p)
  const c = rollCenter(p)
  // ころがる むき: てまえの 面 が 下から 上へ。しま の 線が くるくる うごく
  const phase = p * Math.PI * 2 * 2.2
  const bands = [0, 1, 2].map((k) => {
    const a = phase + (k * Math.PI * 2) / 3
    return { k, y: c + Math.sin(a) * r * 0.72, show: Math.cos(a) > 0.1 ? 1 : 0 }
  })
  return (
    <>
      <rect x={NORI_L} y={c - r} width={NORI_W} height={r * 2} rx={Math.min(r, 1.4)} fill={NORI} />
      <rect x={NORI_L + 1} y={c - r + 0.35} width={NORI_W - 2} height={Math.min(0.8, r * 0.4)} rx="0.4" fill={NORI_LIGHT} />
      {bands.map((b) => b.show > 0 && r > 1.4 && <path key={b.k} d={`M${NORI_L + 0.8} ${b.y.toFixed(2)} H${NORI_R - 0.8}`} stroke={NORI_LIGHT} strokeWidth="0.45" strokeLinecap="round" />)}
    </>
  )
}

/** 切った あとの 3つ。よこむき の つつが、きりくちを こちらへ むけて うずまきに かわる */
function Slices({ t }: { readonly t: number }) {
  const sep = span(t, SEPARATE - 0.3, SEPARATE + 0.25, easeOut)
  const turn = span(t, TURN, TURN + 0.5, easeInOut)
  const pieceW = NORI_W / 3
  return (
    <>
      {[0, 1, 2].map((i) => {
        const cx = NORI_L + pieceW * (i + 0.5) + (i - 1) * 2.6 * sep
        return (
          <g key={i}>
            {turn < 1 && (
              <Layer scaleX={1 - turn} origin={[cx, ROLL_C]}>
                <rect x={cx - pieceW / 2 + 0.15} y={ROLL_C - ROLL_R} width={pieceW - 0.3} height={ROLL_R * 2} rx="1.1" fill={NORI} />
                <rect x={cx - pieceW / 2 + 1} y={ROLL_C - ROLL_R + 0.35} width={pieceW - 2} height="0.8" rx="0.4" fill={NORI_LIGHT} />
              </Layer>
            )}
            {turn > 0 && <SushiFace x={cx} y={ROLL_C} scale={Math.max(0.05, turn)} />}
          </g>
        )
      })}
    </>
  )
}

/** まきす: まく しごとの したじき(ほそい 竹ひごの すじ) */
function BambooMat({ t }: { readonly t: number }) {
  const pop = span(t, SET - 0.1, SET + 0.25, backOut)
  const slats = Array.from({ length: 13 }, (_, i) => MAT_L + 1.1 + i * 2.1)
  return (
    <Layer scale={Math.max(0, pop)} origin={[TABLE_X, TOP_NEAR]}>
      <rect x={MAT_L} y={TOP_FAR - 0.1} width={MAT_R - MAT_L} height={TOP_NEAR - TOP_FAR + 0.2} rx="0.8" fill={MAT} />
      {slats.map((x) => (
        <path key={x} d={`M${x.toFixed(1)} ${TOP_FAR + 0.3} V${TOP_NEAR - 0.3}`} stroke={MAT_DARK} strokeWidth="0.4" />
      ))}
    </Layer>
  )
}

/** 台の おくの ごはんの おひつ: ほかほかの ゆげ が たちのぼる(ごはんの もと) */
function RiceBowl({ t }: { readonly t: number }) {
  const pop = span(t, 0.25, 0.65, backOut)
  const x = 84
  const y = TOP_NEAR - 0.6
  return (
    <Layer scale={Math.max(0, pop)} origin={[x, y]}>
      <path d={`M${x - 4.2} ${y - 3.4} Q${x - 4.2} ${y} ${x} ${y} Q${x + 4.2} ${y} ${x + 4.2} ${y - 3.4} Z`} fill="#e8a45a" />
      <path d={`M${x - 3.8} ${y - 3.4} Q${x} ${y - 6.6} ${x + 3.8} ${y - 3.4} Z`} fill={RICE} />
      <g fill="none" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" opacity="0.8">
        {[-1.6, 1.6].map((dx, i) => {
          const sway = wave(t + i * 0.5, 1.4) * 1.1
          return <path key={dx} d={`M${x + dx} ${y - 7.4} q${sway} -2 0 -4 t0 -4`} />
        })}
      </g>
    </Layer>
  )
}

/** 台そのもの(あしと 上の 面) */
function TableTop({ t }: { readonly t: number }) {
  const wood = '#d9a066'
  const woodDark = '#b97d44'
  const x0 = TABLE_X - TABLE_W / 2
  const surface = TOP_NEAR
  return (
    <>
      <path d={`M${x0 + 2} ${surface} V${FLOOR} M${x0 + TABLE_W - 2} ${surface} V${FLOOR}`} stroke={woodDark} strokeWidth="1.8" strokeLinecap="round" />
      <path d={`M${x0 + 1.5} ${TOP_FAR} H${x0 + TABLE_W - 1.5} L${x0 + TABLE_W} ${surface} H${x0} Z`} fill="#ecc08a" />
      <rect x={x0} y={surface} width={TABLE_W} height="2" rx="0.8" fill={wood} />
      <BambooMat t={t} />
      <RiceBowl t={t} />
      <Sheet t={t} />
      <RollBody t={t} />
      {t >= CUT1 && <Slices t={t} />}
    </>
  )
}

/* ───── ほうちょう ───── */

/** 切るとき だけ、手に もつ。手の 位置から 下へ はもの */
function Knife({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <path d={`M${x - 1} ${y + 0.4} H${x + 1} V${y + 9} Q${x + 1} ${y + 9.8} ${x - 0.1} ${y + 9.2} L${x - 1} ${y + 8.4} Z`} fill={STEEL} />
      <path d={`M${x + 0.6} ${y + 1} V${y + 8.6}`} stroke={STEEL_SHADE} strokeWidth="0.5" strokeLinecap="round" />
      <rect x={x - 1.3} y={y - 3.2} width="2.6" height="3.8" rx="1" fill="#8c5b3c" />
    </g>
  )
}

/* ───── 子ども ───── */

const STAND = posture('stand', 'front')
const BANZAI = posture('banzai', 'front')
/** りょう手を 台の ふちに そっと のせている(台は 体の まえ なので、うでを たらさない) */
const RESTING: readonly [Limb, Limb] = [{ to: [46.5, 72.5], depth: REACH }, { to: [62.5, 72.5], depth: REACH }]

/** 右手(画面の 左)の 台の 上の 場所 */
const handRight = (x: number, y: number): Limb => ({ to: [x, y], depth: REACH })

/** 子どもの かっこう。ならべる → ひろげる → まく → きる → ばんざい */
function kidAt(t: number): PersonProps {
  const p = rolled(t)
  const c = rollCenter(p)
  // ごはんを ひろげる: りょう手が 左右に とんとん ならす
  const patting = span(t, SPREAD - 0.1, SPREAD + 0.15) * (1 - span(t, SPREAD + 0.75, SPREAD + 0.95))
  const pat = wave(t, 0.5) * 3 * patting
  const spreadL = handRight(50 - pat, 71.5)
  const spreadR: Limb = { to: [59 + pat, 71.5], depth: REACH }
  // まく: りょう手は まきすの はし に ならんで、まきずしと いっしょに おくへ
  const push = Math.sin(p * Math.PI * 4.4) * 0.8
  const rollL = handRight(NORI_L - 2.6, c - 0.5 + push)
  const rollR: Limb = { to: [NORI_R + 2.6, c - 0.5 - push], depth: REACH }
  // きる: みぎ手に ほうちょう、ひだり手で まきずしを おさえる
  const KNIFE_UP = 61.5
  const KNIFE_DOWN = 66.5
  const cutAt1 = NORI_L + NORI_W / 3
  const cutAt2 = NORI_L + (NORI_W * 2) / 3
  const knife = keyed<Limb>(
    t,
    [
      [ROLL_TO, rollL],
      [CUT1 - 0.2, handRight(cutAt1, KNIFE_UP)],
      [CUT1, handRight(cutAt1, KNIFE_DOWN)],
      [CUT1 + 0.2, handRight(cutAt1, KNIFE_UP)],
      [CUT2 - 0.1, handRight(cutAt2, KNIFE_UP)],
      [CUT2 + 0.1, handRight(cutAt2, KNIFE_DOWN)],
      [CUT2 + 0.3, handRight(cutAt2, KNIFE_UP)],
      [SEPARATE + 0.15, RESTING[0]],
    ],
    mixLimb,
  )
  const hold: Limb = { to: [NORI_R + 3.4, ROLL_C - 1], depth: REACH }
  const leftArm = keyed<Limb>(t, [[0, RESTING[1]], [SPREAD - 0.2, RESTING[1]], [SPREAD, spreadR], [SPREAD + 0.85, spreadR], [ROLL_FROM, rollR], [ROLL_TO, rollR], [ROLL_TO + 0.25, hold], [CUT2 + 0.3, hold], [SEPARATE + 0.15, RESTING[1]]], mixLimb)
  const rightFirst = keyed<Limb>(t, [[0, RESTING[0]], [SPREAD - 0.2, RESTING[0]], [SPREAD, spreadL], [SPREAD + 0.85, spreadL], [ROLL_FROM, rollL], [ROLL_TO, rollL]], mixLimb)
  const rightArm = t < ROLL_TO ? rightFirst : knife
  const cheer = span(t, TURN + 0.3, TURN + 0.7, easeInOut)
  const arms = mixPose({ ...STAND, leftArm, rightArm }, BANZAI, cheer)
  const working = t >= SPREAD - 0.2 && t < CUT2 + 0.4
  const face = t >= TURN + 0.2 ? 'joy' : t >= ROLL_TO && t < CUT1 - 0.1 ? 'smile' : t >= ROLL_FROM && t < ROLL_TO ? 'strain' : t >= SET && t < SPREAD ? 'surprised' : t < SET ? 'sad' : 'normal'
  return {
    x: KID_X,
    y: FLOOR,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'front',
    look: LOOKS.girl,
    face,
    gaze: 0,
    gazeY: working ? 1 : 0,
    // まく ときは ぐっと 前のめり。ばんざい では ぴょんと はねる
    pose: { ...arms, torso: mix(t, ROLL_FROM, ROLL_FROM + 0.3, 0, 5) * (1 - span(t, ROLL_TO, ROLL_TO + 0.3)) },
    lift: Math.max(0, Math.sin(span(t, TURN + 0.3, TURN + 0.8) * Math.PI)) * 2.5,
    hairSway: wave(t, 0.4) * Math.sin(span(t, TURN + 0.3, TURN + 0.8) * Math.PI) * 14,
    opacity: span(t, 0.05, 0.3),
  }
}

/** ばんざい の とき、まきずしの うずまきを 見せる ように 目線を 下げる前に ハートが ふわっと */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const rightHand = rig.world.arms.right.end
  const table = <TableTop t={t} />
  const tableLayer = (
    <Layer scale={Math.max(0.001, span(t, 0.3, 0.6, backOut))} origin={[TABLE_X, FLOOR]}>
      {table}
    </Layer>
  )
  const knifeShow = during(t, CUT1 - 0.3, SEPARATE + 0.1, 0.12)
  // できあがった まきずしを みて ほっと する ためいき(おなか が すいていた ぶん)
  const hungry = during(t, 0.2, SET, 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={66} window={[22, 12, 26, 24]} time={0} />
        <Person {...kid} held={tableLayer} />
        <Knife x={rightHand[0]} y={rightHand[1]} show={knifeShow} />
        <Sigh x={head[0] - 8} y={head[1] + 3} p={span(t, 0.2, SET, easeOut)} show={hungry} />
        <Sweat t={t} x={head[0] + 8} y={head[1] - 5} show={during(t, ROLL_FROM + 0.8, ROLL_TO, 0.2)} dir={1} />
        <Hearts t={t} x={head[0] + 10} y={head[1] - 4} show={during(t, TURN + 0.3, INK + 0.3, 0.3)} />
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
    { at: 0, label: 'おなかを すかせた 女の子', sound: 'pop' },
    { at: SET, label: 'のり と ごはん と ぐ が ならぶ', sound: 'pop' },
    { at: SPREAD, label: 'りょう手で ごはんを ひろげる' },
    { at: ROLL_FROM, label: 'くるくる まく' },
    { at: CUT1, label: 'ほうちょうで 3つに 切る', sound: 'pop' },
    { at: TURN, label: 'うずまきの まきずし!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '巻 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
