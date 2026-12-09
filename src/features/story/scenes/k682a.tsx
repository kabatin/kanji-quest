/*
 * 株(かぶ): きこりが 木を きった あとの 根元(きりかぶ)。うさぎが ちょこんと ひとやすみ。
 *
 * ほね(画と絵の対応)
 *   5〜10画目(朱) … 立っている 木そのもの
 *                    8画目 = みき、6・7画目 = よこの えだ、5・9・10画目 = ななめの えだ
 *   1〜4画目(木)  … 絵では とくに 作らない(きられた あとの きりかぶ と うさぎ が、字の 木 の 場所に あたる)
 *   (字と ぴったり 重ならなくても、人や 木の 形を 先に 守る)
 *
 * ながれ
 *   木が そだつ → きこりが おのを かついで あるいてくる
 *   → えいっ えいっ と 木を きる(あせ・こっぱ)→ 木が ゆっくり たおれて、きりかぶ だけ のこる
 *   → きこりは ほっと ひといき → うさぎが ぴょん ぴょん と きて、きりかぶに ちょこんと すわる
 *   → ぐうぐう ひとやすみ → ほね が ひかって、絵が うすくなり、字「株」が のこる
 */
import { backOut, during, easeIn, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Bone, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, CLOTHES, Dust, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sweat, walk, type Limb, type Placement } from '../sceneFigures'

const CHAR = '株'

/** くぎり の時間(秒) */
const WALK_START = 0.6
const WALK_END = 1.7
/** おのを ふりはじめる */
const CHOP_START = 1.9
/** 1回 ふる 長さ */
const SWING = 0.62
const SWINGS = 4
const CHOP_END = CHOP_START + SWING * SWINGS
/** 木が たおれはじめる */
const FELL = CHOP_END + 0.05
const FELL_LENGTH = 0.9
/** うさぎが やってくる・きりかぶに のる・ねむる */
const RABBIT = 5.6
const ARRIVE = 6.7
const SLEEP = 7.0
const INK = 8.0
const DONE = 11.0
const DURATION = 11.6

const GROUND = 96
/** きりかぶ の 中心 x と、切り口の 高さ */
const STUMP_X = 67.7
const CUT_Y = 84
/** きこりの 場所 と 背の高さ */
const MAN_X = 42
const MAN_HEIGHT = 58
/** おの を ふりあげた とき・うちおろした とき の 手の 場所 */
const HANDS_UP: readonly [number, number] = [38, 44]
const HANDS_HIT: readonly [number, number] = [52, 79]
/** 手に もった おの が まっすぐ たれて いる ときの かたむき(度) */
const AXE_REST = 78

const HITS = Array.from({ length: SWINGS }, (_, k) => CHOP_START + (k + 1) * SWING)

const WOOD = '#efd2a0'
const WOOD_RING = '#c99a62'
const FUR = '#f6f1e6'
const FUR_SHADE = '#e6dccb'

/** おのを ふる ようす(0 = うちおろした しゅんかん / 1 = ふりあげた)*/
function raiseAt(t: number): number {
  if (t < CHOP_START || t >= CHOP_END) return 0
  const k = Math.floor((t - CHOP_START) / SWING)
  const l = (t - CHOP_START) / SWING - k
  if (l < 0.55) return easeInOut(l / 0.55)
  if (l < 0.7) return 1
  return 1 - easeIn((l - 0.7) / 0.3)
}

/** うちこむ たびに、木が ぶるっと ゆれる */
function shakeAt(t: number): number {
  const last = HITS.filter((h) => h <= t).pop()
  if (last === undefined) return 0
  const dt = t - last
  return 1.3 * Math.exp(-dt * 7) * Math.sin(dt * 38)
}

/** 立っている 木。みき・えだ は 画の線(Bone)、さいごは きりかぶ から たおれる */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.1 * (1 - span(t, FELL - 0.1, FELL))
  const fall = 100 * easeIn(span(t, FELL, FELL + FELL_LENGTH))
  const hits = HITS.filter((h) => h <= t).length
  const notch = Math.min(5.4, hits * 1.4)
  return (
    // たおれた 木は、地面に ついたあと、すうっと きえる(はこばれて いく ことに する)
    <Layer rotate={fall + shakeAt(t) * (fall > 0 ? 0 : 1)} origin={[STUMP_X, CUT_Y + 0.5]} opacity={1 - span(t, FELL + FELL_LENGTH - 0.3, FELL + FELL_LENGTH + 0.4)}>
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[STUMP_X, GROUND]}>
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={9.5} to={0.83} />
        <path d="M65.4 56 q1.6 5 0 11 M70.2 70 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
        {/* おので きった きずぐち。うつたび ふかく なる */}
        {notch > 0 && <path d={`M62.9 ${79.6 - notch * 0.5} L${62.9 + notch} 81.6 L62.9 ${83.6 + notch * 0.2} Z`} fill={WOOD} stroke={WOOD_RING} strokeWidth="0.4" strokeLinejoin="round" />}
      </Layer>
      <Layer scale={boughs} origin={[STUMP_X, 38]}>
        {[5, 6, 7, 10].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 6 ? 5.2 : 5.6} to={n === 10 ? 0.9 : 1} />
        ))}
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={5.4} to={0.72} />
      </Layer>
      {/* えだの先の 小さな しげみ */}
      <Layer scale={leaves} origin={[STUMP_X, 38]} rotate={sway * 0.6}>
        <circle cx="94" cy="49.6" r="6" fill={PALETTE.leafDark} />
        <circle cx="92" cy="47" r="4.2" fill={PALETTE.leaf} />
        <circle cx="45" cy="54" r="5" fill={PALETTE.leafDark} />
        <circle cx="46.6" cy="51.4" r="3.6" fill={PALETTE.leaf} />
        <circle cx="93" cy="80" r="5.6" fill={PALETTE.leafDark} />
        <circle cx="91" cy="77.4" r="4" fill={PALETTE.leaf} />
        <circle cx="56.5" cy="68.6" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="57.8" cy="66.4" r="3.2" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={STUMP_X} y={22} r={29} grow={span(t, 0.5, 1)} sway={sway} />
    </Layer>
  )
}

/** きりかぶ。木が たおれはじめると、切り口(年輪)が 見える */
function Stump({ t }: SceneProps) {
  const cut = span(t, FELL, FELL + 0.15)
  const trunk = span(t, 0, 0.55, backOut)
  return (
    <>
      <ellipse cx={STUMP_X} cy="97.4" rx={19 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <path d={`M${STUMP_X - 8} 97 Q${STUMP_X - 2.5} 91.5 ${STUMP_X - 5.5} ${CUT_Y} L${STUMP_X + 5.5} ${CUT_Y} Q${STUMP_X + 2.5} 91.5 ${STUMP_X + 8} 97 Z`} fill={PALETTE.bark} />
      {cut > 0 && (
        <g opacity={cut}>
          <ellipse cx={STUMP_X} cy={CUT_Y} rx="6.2" ry="2.1" fill={WOOD} />
          <ellipse cx={STUMP_X} cy={CUT_Y} rx="4" ry="1.3" fill="none" stroke={WOOD_RING} strokeWidth="0.45" />
          <ellipse cx={STUMP_X} cy={CUT_Y} rx="1.8" ry="0.6" fill="none" stroke={WOOD_RING} strokeWidth="0.45" />
        </g>
      )}
    </>
  )
}

/** おの。手(hand)を とおる ぼうが えで、はの ほうが angle の むき(0 = 右 / 90 = 下) */
function Axe({ hand, angle }: { readonly hand: readonly [number, number]; readonly angle: number }) {
  return (
    <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${angle})`}>
      <path d="M-5 0 L11.5 0" stroke={PALETTE.bark} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M9.6 -1.2 L12.6 -5 Q14.6 0 12.6 5 L9.6 1.2 Z" fill="#b9c2cc" stroke="#8d98a4" strokeWidth="0.35" strokeLinejoin="round" />
    </g>
  )
}

type Man = Placement & { readonly face: 'normal' | 'strain' | 'surprised' | 'smile' | 'joy' }

/** きこりの 場所と かっこう */
function manAt(t: number): Man {
  const walking = walk(t, { from: MAN_X - 60, to: MAN_X, start: WALK_START, end: WALK_END, build: 'adult', height: MAN_HEIGHT, armSwing: 14 })
  const hang: Limb = { swing: 4, bend: 10 }
  const strike: Limb = { to: HANDS_HIT }
  const up: Limb = { to: HANDS_UP }
  const ready = span(t, WALK_END, CHOP_START)
  const relax = span(t, CHOP_END + 0.3, CHOP_END + 0.9)
  const raise = raiseAt(t)
  const w = ready * (1 - relax)
  const swingArm = mixLimb(strike, up, raise)
  const arm = mixLimb(hang, swingArm, w)
  const bow = (20 - 28 * raise) * w
  const stance = (side: number): Limb => ({ swing: side * 10 * w, bend: 5 * w })
  const pose =
    t < WALK_END
      ? { ...walking.pose, torso: 4 }
      : { leftArm: arm, rightArm: arm, torso: bow, head: bow * 0.3, leftLeg: stance(1), rightLeg: stance(-0.8) }
  const face = t < WALK_END ? 'normal' : t < CHOP_END + 0.05 ? 'strain' : t < FELL + 0.9 ? 'surprised' : t < ARRIVE ? 'smile' : 'joy'
  return { ...walking, y: GROUND, pose, face }
}

/** おのの よこに 出てくる こっぱ。うつたび 3つ とぶ */
function Chips({ t }: SceneProps) {
  return (
    <>
      {HITS.map((s) => {
        const p = span(t, s, s + 0.45)
        if (p <= 0 || p >= 1) return null
        return (
          <g key={s} fill={WOOD}>
            {[0, 1, 2].map((k) => (
              <ellipse key={k} cx={62 - (k + 1) * 3.4 * p} cy={79.5 - (11 * p - 15 * p * p) * (1 + 0.3 * k)} rx="1.1" ry="0.7" opacity={1 - p * 0.5} transform={`rotate(${p * 200 * (k + 1)} ${62 - (k + 1) * 3.4 * p} ${79.5 - (11 * p - 15 * p * p) * (1 + 0.3 * k)})`} />
            ))}
          </g>
        )
      })}
    </>
  )
}

/** うさぎ。左むき。足もと(y = 0)が 地面 / きりかぶ の 上 */
function Rabbit({ t }: SceneProps) {
  if (t < RABBIT) return null
  const hops = 5
  const p = span(t, RABBIT, ARRIVE)
  const seg = Math.min(hops, p * hops)
  const i = Math.min(hops - 1, Math.floor(seg))
  const local = seg - i
  const lastHop = i === hops - 1
  const e = easeInOut(local)
  const x = 125 - ((125 - STUMP_X) * (i + e)) / hops
  const base = lastHop ? GROUND - (GROUND - CUT_Y) * e : GROUND
  const y = base - Math.sin(local * Math.PI) * (lastHop ? 9 : 5)
  const sitting = p >= 1
  const asleep = span(t, SLEEP, SLEEP + 0.3)
  // 耳は とんでいる とき うしろへ なびき、すわると ぴんと 立って、ねむると たれる
  const twitch = sitting && asleep < 1 ? Math.max(0, wave(t, 0.9)) * 8 : 0
  const earBack = (sitting ? 6 : local > 0.1 && local < 0.9 ? 22 : 8) + asleep * 34 + twitch
  const breath = sitting ? wave(t, 1.6) * 0.25 : 0
  return (
    <g transform={`translate(${x} ${y}) scale(1.25)`}>
      <circle cx="5.6" cy="-4.8" r="1.9" fill="#fffaf0" />
      <ellipse cx="2.6" cy="-3.2" rx="3.6" ry="3.2" fill={FUR_SHADE} />
      <ellipse cx="1" cy="-4.8" rx="5.2" ry={4.4 + breath} fill={FUR} />
      <ellipse cx="0.6" cy="-0.8" rx="3.3" ry="1.1" fill={FUR_SHADE} />
      <ellipse cx="-3.8" cy="-0.8" rx="1.7" ry="1" fill={FUR} />
      <g transform={`translate(-1.6 -12.6) rotate(${earBack + 4})`}>
        <ellipse cx="1.4" cy="-3.4" rx="1.2" ry="3.6" fill={FUR_SHADE} />
      </g>
      <g transform={`translate(-3.2 -12.4) rotate(${earBack})`}>
        <ellipse cx="0" cy="-3.6" rx="1.3" ry="3.8" fill={FUR} />
        <ellipse cx="0" cy="-3.4" rx="0.6" ry="2.7" fill="#f5b5c0" />
      </g>
      <circle cx="-4.4" cy="-9.6" r="3.4" fill={FUR} />
      <circle cx="-5" cy="-8.4" r="0.9" fill="#f6b9b9" opacity="0.7" />
      <circle cx="-7.6" cy="-9" r="0.6" fill="#f08aa0" />
      {asleep > 0.5 ? (
        <path d="M-6.8 -10.1 q0.8 0.8 1.6 0" fill="none" stroke="#3a2a22" strokeWidth="0.45" strokeLinecap="round" />
      ) : (
        <circle cx="-6" cy="-10.2" r="0.75" fill="#3a2a22" />
      )}
    </g>
  )
}

/** うさぎの「ぐうぐう」。あたまの 上から のぼる */
function Snore({ t }: SceneProps) {
  const show = during(t, SLEEP + 0.15, INK + 0.3, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t - SLEEP + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={STUMP_X - 12 - p * 8 + Math.sin(p * 7)} y={64 - p * 8} fontSize={3.6 + i * 1.2 + p * 2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const man = manAt(t)
  const rig = personRig(man)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const w = span(t, WALK_END, CHOP_START) * (1 - span(t, CHOP_END + 0.3, CHOP_END + 0.9))
  const axeAngle = AXE_REST * (1 - w) + -135 * raiseAt(t) * w
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stump t={t} />
        <Tree t={t} />
        <Dust x={STUMP_X + 10} y={96} p={span(t, FELL + 0.55, FELL + 1.3)} reach={16} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.15)}>
          <Person {...man} look={{ ...LOOKS.man, top: CLOTHES.green.top }} />
          {t >= WALK_END && <Axe hand={hand} angle={axeAngle} />}
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, CHOP_START + 0.6, CHOP_END + 0.2, 0.2)} />
          <Notice x={head[0] + 3} y={head[1] - 9} r={3.2} show={during(t, FELL, FELL + 0.8, 0.15)} dir={1} />
        </Layer>
        <Chips t={t} />
        <Rabbit t={t} />
        <Snore t={t} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: WALK_START, label: 'きこりが おのを もって やってくる' },
    { at: CHOP_START, label: 'えいっ えいっ と 木を きる', sound: 'pop' },
    { at: FELL, label: '木が たおれて、きりかぶ だけ のこる' },
    { at: RABBIT, label: 'うさぎが ぴょんぴょん きて、きりかぶに ちょこん', sound: 'pop' },
    { at: SLEEP, label: 'ぐうぐう ひとやすみ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '株 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
