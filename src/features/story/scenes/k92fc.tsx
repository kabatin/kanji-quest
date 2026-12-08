/*
 * 鋼(はがね): かじやさんが まっかな かねを とんかん たたいて きたえ、おかの いわを わる ほど かたい「はがね」にする。
 *
 * ほね(画と絵の対応)
 *   金(かね)  1〜8画目 … 左がわ。かじやさんが かなしきの まえに 立つ(どう と あし が 5画目)。
 *               3・4画目の あたり = たたく うで、6・7画目の あたり = ちる ひばな
 *   岡(おか)  9〜16画目 … 右がわ。おか(9・10画目の わく)と、その上の かたい いわ
 *               (ここは 形を ぴったり 合わせず、「おかの いわが 右がわに ある」で つたわる)
 *
 * ながれ
 *   かじやさんが かまどの そばへ きて、まっかな かねを かなしきに おく
 *   → とんかん とんかん たたく(ひばなが ちる。あせ びっしょり)→ かねが さめて、ぴかぴかの はがねに なる
 *   → はがねを かついで おかへ あるき、おかの いわに「えいっ」と ふりおろす
 *   → いわが まっぷたつに わかれ、はがねは きず ひとつ ない。かじやさんは 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「鋼」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Flame, LOOKS, mixColor, PALETTE, Person, personRig, Sweat, walk, type Expression, type Point } from '../sceneFigures'

const CHAR = '鋼'

/** くぎり の時間(秒) */
const COME_START = 0.3
const COME_END = 1.3
/** とんかん たたきはじめ(1回 0.8 秒) */
const FORGE = 1.4
const BEAT = 0.8
/** たたきおわり、はがねを もちあげる */
const PICK = 4.4
/** おかへ あるく */
const WALK_START = 4.9
const WALK_END = 6.0
/** はがねを ふりあげる・ふりおろして いわが われる */
const RAISE = 6.1
const HIT = 6.8
const INK = 7.9
const DONE = 11.1
const DURATION = 11.7

const GROUND = 96
const HEIGHT = 58
/** かじやさんが かなしきの まえに 立つ ばしょ(どう と あし が 5画目に のる) */
const SMITH_X = 31
/** おかで いわの まえに 立つ ばしょ */
const ROCK_STAND = 59
const ANVIL_X = 49
const ANVIL_TOP = 74
const ROCK_X = 84
const ROCK_Y = 93
const ROCK_SIZE = 8.5

const STEEL = '#aebfd0'
const STEEL_LIGHT = '#eef5fb'
const HOT = '#ff5a2a'
const IRON = '#59626f'

/** うで と はがね(かなづち)の かっこう。a = 棒の むき(0 = ま下、90 = 右、180 = ま上) */
type Grip = { readonly s: number; readonly b: number; readonly a: number }
const lerpGrip = (p: Grip, q: Grip, k: number): Grip => ({ s: mix(k, 0, 1, p.s, q.s), b: mix(k, 0, 1, p.b, q.b), a: mix(k, 0, 1, p.a, q.a) })

const HAMMER_UP: Grip = { s: 154, b: 40, a: 168 }
const HAMMER_DOWN: Grip = { s: 62, b: 22, a: 76 }
const CARRY: Grip = { s: 48, b: 60, a: 150 }
const RAISED: Grip = { s: 150, b: 40, a: 195 }
const STRIKE: Grip = { s: 55, b: 14, a: 14 }
const CHEER: Grip = { s: 165, b: 25, a: 188 }

/** かなづち 1回の ふり(0 = ふりおろした、1 = ふりあげた)。0.55 で いちばん 上、0.65 で かねに あたる */
function hammerRaise(t: number): number {
  const cyc = (((t - FORGE) / BEAT) % 1 + 1) % 1
  if (cyc < 0.55) return easeInOut(cyc / 0.55)
  if (cyc < 0.65) return 1 - (cyc - 0.55) / 0.1
  return 0
}

/** かなづち が かねに あたる 時刻 */
const FORGE_HITS = [0, 1, 2, 3].map((k) => FORGE + k * BEAT + 0.65 * BEAT)

function gripAt(t: number): Grip {
  if (t < FORGE) return { s: 8, b: 10, a: 20 }
  if (t < PICK) return lerpGrip(HAMMER_DOWN, HAMMER_UP, hammerRaise(t))
  if (t < PICK + 0.5) return lerpGrip(HAMMER_DOWN, CARRY, easeInOut(span(t, PICK, PICK + 0.5)))
  if (t < RAISE) return CARRY
  if (t < HIT - 0.1) return lerpGrip(CARRY, RAISED, easeInOut(span(t, RAISE, HIT - 0.1)))
  if (t < HIT) return lerpGrip(RAISED, STRIKE, span(t, HIT - 0.1, HIT))
  if (t < HIT + 0.5) return STRIKE
  return lerpGrip(STRIKE, CHEER, easeOut(span(t, HIT + 0.5, HIT + 1.1)))
}

function faceAt(t: number): Expression {
  if (t < FORGE) return 'normal'
  if (t < PICK) return 'strain'
  if (t < RAISE) return 'smile'
  if (t < HIT) return 'strain'
  if (t < HIT + 0.35) return 'surprised'
  return 'joy'
}

/** かじやさん の 場所と かっこう。手の いちも いっしょに かえす */
function smithAt(t: number) {
  const come = walk(t, { from: -14, to: SMITH_X, start: COME_START, end: COME_END, build: 'adult', height: HEIGHT, armSwing: 14 })
  const go = walk(t, { from: SMITH_X, to: ROCK_STAND, start: WALK_START, end: WALK_END, build: 'adult', height: HEIGHT, armSwing: 10 })
  const base = t < FORGE ? come : go
  const grip = gripAt(t)
  const arm = { swing: grip.s, bend: grip.b }
  const working = t >= FORGE
  const raise = t >= FORGE && t < PICK ? hammerRaise(t) : 0
  const torso = t < FORGE ? 4 : t < PICK ? 10 - 16 * raise : t < RAISE ? 4 : t < HIT ? -6 : 6
  const pose = working ? { ...base.pose, leftArm: arm, rightArm: arm, torso, head: 4 } : { ...base.pose, torso: 4, head: 4 }
  const place = { ...base, y: GROUND, pose }
  const hand = personRig({ ...place, build: 'adult' }).world.arms.left.end
  return { place, hand, grip }
}

/** 棒の 先 の 点。a は ま下 から 右まわり の 角度 */
const alongGrip = (hand: Point, a: number, len: number): Point => [hand[0] + Math.sin((a * Math.PI) / 180) * len, hand[1] + Math.cos((a * Math.PI) / 180) * len]

/** かなづち。手の 先に 木の え、はしに 鉄の あたま */
function Hammer({ hand, a }: { readonly hand: Point; readonly a: number }) {
  return (
    <Layer x={hand[0]} y={hand[1]} rotate={-a} origin={[0, 0]}>
      <rect x="-1" y="-4" width="2" height="19" rx="1" fill={PALETTE.bark} />
      <rect x="-4.6" y="12.6" width="9.2" height="5" rx="1.2" fill={IRON} />
      <rect x="-4.2" y="13" width="8" height="1.4" rx="0.7" fill="#8b95a4" />
    </Layer>
  )
}

/** はがね の 棒。かついだり ふりおろしたり する */
function SteelBar({ hand, a }: { readonly hand: Point; readonly a: number }) {
  return (
    <Layer x={hand[0]} y={hand[1]} rotate={-a} origin={[0, 0]}>
      <rect x="-1.7" y="-5" width="3.4" height="24" rx="1.4" fill={STEEL} />
      <rect x="-1.1" y="-4.4" width="1" height="22.6" rx="0.5" fill={STEEL_LIGHT} />
    </Layer>
  )
}

/** かまど。れんがの はこに ほのお */
function Forge({ t, show }: { readonly t: number; readonly show: number }) {
  return (
    <Layer scale={show} origin={[11, GROUND]}>
      <rect x="2" y="76" width="18" height="21" rx="1.6" fill="#b9694f" />
      <path d="M2 82 H20 M2 88 H20 M8 76 V82 M14 82 V88 M8 88 V97" stroke="#9a523c" strokeWidth="0.8" fill="none" />
      <path d="M6 97 V90 Q11 83 16 90 V97 Z" fill="#3b2c28" />
      <Flame t={t} x={11} y={96} size={0.55} />
      <rect x="1" y="73.4" width="20" height="3.4" rx="1.2" fill="#8d4a37" />
    </Layer>
  )
}

/** かなしき(きりかぶ の 上の とこ)と、のせた かね(あつい うちは まっかに ひかる) */
function Anvil({ show, bar, heat }: { readonly show: number; readonly bar: number; readonly heat: number }) {
  const color = mixColor(STEEL, HOT, heat)
  return (
    <Layer scale={show} origin={[ANVIL_X, GROUND]}>
      <path d={`M${ANVIL_X - 7} 83 H${ANVIL_X + 7} L${ANVIL_X + 8} ${GROUND} H${ANVIL_X - 8} Z`} fill={PALETTE.bark} />
      <path d={`M${ANVIL_X - 7} 84 q1.4 5 0.4 12 M${ANVIL_X + 2} 85 q-1 4 0 11`} stroke={PALETTE.barkDark} strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d={`M${ANVIL_X - 5} 83 V80 H${ANVIL_X + 5} V83 Z`} fill={IRON} />
      <path d={`M${ANVIL_X - 10} ${ANVIL_TOP} H${ANVIL_X + 9} Q${ANVIL_X + 9} ${ANVIL_TOP + 5} ${ANVIL_X + 5} ${ANVIL_TOP + 6} H${ANVIL_X - 5} Q${ANVIL_X - 7} ${ANVIL_TOP + 5} ${ANVIL_X - 10} ${ANVIL_TOP} Z`} fill={IRON} />
      <rect x={ANVIL_X - 9} y={ANVIL_TOP} width="17" height="1.2" rx="0.6" fill="#8b95a4" />
      {bar > 0 && (
        <>
          <ellipse cx={ANVIL_X} cy={ANVIL_TOP - 1.4} rx="11" ry="4.6" fill={HOT} opacity={heat * 0.35 * bar} />
          <rect x={ANVIL_X - 7.5} y={ANVIL_TOP - 3} width="15" height="3" rx="1.2" fill={color} />
        </>
      )}
    </Layer>
  )
}

/** かなづち が あたった ときの ひばな */
function Sparks({ t }: SceneProps) {
  return (
    <>
      {FORGE_HITS.map((hit, k) => {
        const p = span(t, hit, hit + 0.35)
        if (p <= 0 || p >= 1) return null
        return (
          <g key={k} fill="#ffd24a" opacity={1 - p}>
            {[-1, -0.55, 0, 0.5, 1].map((d, i) => (
              <circle key={d} cx={ANVIL_X + d * 13 * p + (i % 2) * 2} cy={ANVIL_TOP - 3 - (6 + (i % 3) * 2.4) * Math.sin(p * Math.PI * 0.8) + 6 * p * p} r={1 - p * 0.4} />
            ))}
          </g>
        )
      })}
    </>
  )
}

/** おかの いわ。かどばった 形。あたると まっぷたつに わかれる */
function BigRock({ t }: SceneProps) {
  const pop = Math.max(0, backOut(span(t, 0.5, 1.1)))
  if (pop <= 0) return null
  const open = easeOut(span(t, HIT, HIT + 0.55))
  const s = ROCK_SIZE
  const p = (u: number, v: number) => `${(ROCK_X + u * s).toFixed(2)} ${(ROCK_Y + v * s).toFixed(2)}`
  return (
    <Layer scale={pop} origin={[ROCK_X, ROCK_Y]}>
      <ellipse cx={ROCK_X} cy={ROCK_Y + 0.4} rx={s * 1.3} ry={s * 0.2} fill="#000000" opacity="0.1" />
      <Layer x={-2.6 * open} rotate={-7 * open} origin={[ROCK_X - s, ROCK_Y]}>
        <path d={`M${p(-1.05, 0)} Q${p(-1.15, -0.5)} ${p(-0.65, -0.85)} Q${p(-0.3, -1.05)} ${p(-0.05, -0.95)} L${p(0.08, -0.6)} L${p(-0.1, -0.3)} L${p(0.06, 0)} Z`} fill={PALETTE.rock} />
        <path d={`M${p(-0.85, -0.35)} Q${p(-0.75, -0.75)} ${p(-0.3, -0.9)} Q${p(-0.5, -0.65)} ${p(-0.6, -0.35)} Z`} fill={PALETTE.rockLight} />
        <path d={`M${p(-1.05, 0)} L${p(0.06, 0)} L${p(0.03, -0.18)} L${p(-1, -0.18)} Z`} fill={PALETTE.rockDark} />
      </Layer>
      <Layer x={2.6 * open} rotate={7 * open} origin={[ROCK_X + s, ROCK_Y]}>
        <path d={`M${p(-0.05, -0.95)} Q${p(0.3, -1.1)} ${p(0.65, -0.85)} Q${p(1.15, -0.5)} ${p(1.05, 0)} L${p(0.06, 0)} L${p(-0.1, -0.3)} L${p(0.08, -0.6)} Z`} fill={PALETTE.rock} />
        <path d={`M${p(0.2, -0.95)} Q${p(0.5, -0.95)} ${p(0.7, -0.75)} Q${p(0.45, -0.8)} ${p(0.2, -0.95)} Z`} fill={PALETTE.rockLight} />
        <path d={`M${p(1.05, 0)} L${p(0.06, 0)} L${p(0.1, -0.18)} L${p(1, -0.18)} Z`} fill={PALETTE.rockDark} />
      </Layer>
    </Layer>
  )
}

/** われた いわの かけら。とびちって おちる */
function Chips({ t }: SceneProps) {
  const p = span(t, HIT, HIT + 0.75)
  if (p <= 0 || p >= 1) return null
  const chips = [
    { dx: -17, up: 15, spin: 200 },
    { dx: 14, up: 18, spin: -240 },
    { dx: -7, up: 22, spin: 160 },
    { dx: 20, up: 11, spin: 260 },
  ]
  return (
    <g opacity={1 - p * p}>
      {chips.map((c) => (
        <path key={c.dx} d="M-1.6 1 L0 -1.8 L1.8 0.6 Z" fill={PALETTE.rockDark} transform={`translate(${ROCK_X + c.dx * p} ${ROCK_Y - 6 - c.up * Math.sin(p * Math.PI * 0.85) + 14 * p * p}) rotate(${c.spin * p})`} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const { place, hand, grip } = smithAt(t)
  const head = personRig({ ...place, build: 'adult' }).world.head
  // かなづち は かなしきの とこに おいておく(はがねを もつ とき)
  const carrying = t >= PICK
  const pickK = easeInOut(span(t, PICK, PICK + 0.5))
  const heat = 1 - span(t, FORGE + 0.8, PICK - 0.2)
  const barPoint: Point = carrying ? [mix(pickK, 0, 1, ANVIL_X, hand[0]), mix(pickK, 0, 1, ANVIL_TOP - 1.5, hand[1])] : [ANVIL_X, ANVIL_TOP - 1.5]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const hill = span(t, 0.2, 0.9, backOut)
  const tipOfBar = alongGrip(hand, grip.a, 19)
  const shine = during(t, HIT + 0.05, HIT + 0.9, 0.15)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* おか: 右がわ。いわが のっている */}
        <Layer scaleY={hill} origin={[82, 99]}>
          <path d="M48 99 Q58 76 80 70 Q100 66 112 99 Z" fill="#b5df94" />
          <path d="M60 86 q-1 -4 3 -7 M92 84 q4 -3 6 -8" fill="none" stroke="#9ccf7c" strokeWidth="1.2" strokeLinecap="round" />
        </Layer>
        <BigRock t={t} />
        <Chips t={t} />
        <Dust x={ROCK_X} y={ROCK_Y - 1} p={span(t, HIT, HIT + 0.7)} reach={16} />
        <Forge t={t} show={span(t, 0, 0.5, backOut)} />
        <Anvil show={span(t, 0.1, 0.7, backOut)} bar={carrying && pickK > 0.02 ? 0 : 1} heat={heat} />
        {t >= PICK && (
          <Layer x={ANVIL_X - 5} y={ANVIL_TOP - 1.2} rotate={-86} origin={[0, 0]}>
            <rect x="-1" y="-4" width="2" height="19" rx="1" fill={PALETTE.bark} />
            <rect x="-4.6" y="12.6" width="9.2" height="5" rx="1.2" fill={IRON} />
          </Layer>
        )}
        <Layer opacity={span(t, COME_START - 0.1, COME_START + 0.15)}>
          <Person {...place} look={{ ...LOOKS.man, top: '#8a6cc7' }} face={faceAt(t)} />
          {!carrying && <Hammer hand={hand} a={grip.a} />}
          {carrying && <SteelBar hand={pickK < 1 ? barPoint : hand} a={grip.a} />}
          <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, FORGE + 0.9, PICK, 0.3)} />
        </Layer>
        <Sparks t={t} />
        {shine > 0 && (
          <g opacity={shine} fill="#ffffff" transform={`translate(${tipOfBar[0]} ${tipOfBar[1] - 1})`}>
            <path d="M0 -4.4 L1 -1 L4.4 0 L1 1 L0 4.4 L-1 1 L-4.4 0 L-1 -1 Z" />
          </g>
        )}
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
    { at: 0, label: 'かまどと かなしきが できる', sound: 'pop' },
    { at: COME_START, label: 'かじやさんが やってくる' },
    { at: FORGE, label: 'まっかな かねを とんかん たたく', sound: 'pop' },
    { at: PICK, label: 'かねが さめて ぴかぴかの はがねに' },
    { at: WALK_START, label: 'はがねを かついで おかへ' },
    { at: HIT, label: 'えいっ! おかの いわが まっぷたつ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '鋼 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
