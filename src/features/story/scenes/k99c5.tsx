/*
 * 駅(えき): たびびとが うまに のって、ものさしで はかって きめた ばしょの 「えき」に ついて ほっとする。
 *
 * ほね(画と絵の対応)
 *   1〜10画目(馬)… うま。1・3画目 = くびの まえ と うしろ、2・4・5画目 = たてがみ や くび、
 *                     6画目 = どう(からだ)、7〜10画目 = あし(だいたい おなじ ばしょ・おなじ むき)
 *   11画目(尺の 上) … えきの 立て札の いた
 *   12画目(一)      … その下の よこぼう(うまを つなぐ ぼう)
 *   13画目(丿)      … 立て札の はしら
 *   14画目(乀)      … はしらに たてかけた「ものさし」(目もりつき)
 *
 * ながれ
 *   えきの人が ものさしを 地面に あてて はかり、ここと きめて はしらを 立てる
 *   → そこへ つかれた たびびとが うまに のって やってくる(あせ・ためいき・うまも うなだれる)
 *   → 立て札を 見つけて「はっ」→ ほっと 大よろこび。うまも 顔を あげて、てを ふりあう
 *   → ほね が ひかって、絵が うすくなり、字「駅」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, posture, Sigh, Sweat, walk, type LimbAngles } from '../sceneFigures'

const CHAR = '駅'

/** くぎり の時間(秒) */
const KEEPER_COME = 0.4
const KEEPER_AT = 1.6
/** ものさしを あてる(しゃがむ) */
const MEASURE = 1.9
const STAND_UP = 3.3
const POLE = 3.4
const RIDE_START = 0.7
/** うまが とまる */
const ARRIVE = 5.3
/** 立て札を 見つける・よろこぶ */
const SPOT = 5.5
const CHEER = 6.1
const INK = 7.7
const DONE = 11.5
const DURATION = 11.9

const GROUND = 96
/** うまの どう の まんなか(さいごに とまる ばしょ) */
const HORSE_END = 23
const HORSE_START = -44
/** あるき 1しゅう(くり返し) で すすむ きょり。ひづめ が 地面で すべらない 長さ */
const STRIDE = 33

/** えきの人 */
const KEEPER_X = 103
const KEEPER_HEIGHT = 42
/** ものさしの 地面がわの はし(1画目ではなく14画目の おわり) */
const RULER_FOOT: readonly [number, number] = [96.5, 90.5]
/** ものさしの 目もりを つける 場所(14画目の 通り道の 点) */
const RULER_PTS: readonly (readonly [number, number])[] = [
  [64.3, 44.8], [68.2, 52.1], [72.3, 59.3], [76.5, 66.5], [80.9, 73.6], [85.6, 80.4], [90.9, 86.8], [97.5, 91.8],
]

const HORSE = { coat: '#b5764a', coatDark: '#8a5434', belly: '#9c6440', mane: '#5a3b2a', hoof: '#4a3a30', blanket: '#d9654b', blanketDark: '#b4503a' } as const

const frac = (n: number) => n - Math.floor(n)
const rad = (deg: number) => (deg * Math.PI) / 180

/* ---------- うまの うごき ---------- */

/** うまの どう の x。ゆっくり はしりだして、だんだん おそく なって とまる */
function horseX(t: number): number {
  const p = span(t, RIDE_START, ARRIVE)
  return HORSE_START + (HORSE_END - HORSE_START) * (1 - Math.pow(1 - p, 1.7))
}

/** 足の ふり の おおきさ(0 = とまっている)。すすむ はやさ から きめる */
function gaitAmp(t: number): number {
  const speed = (horseX(t + 0.03) - horseX(t)) / 0.03
  return Math.min(1, speed / 11)
}

/** 足 1本。upper は つけね から ひざ、lower は ひざ から ひづめ。角度は ま下 から、+ が まえ */
function Leg({ root, cycle, amp, shade, hind }: { readonly root: readonly [number, number]; readonly cycle: number; readonly amp: number; readonly shade: boolean; readonly hind: boolean }) {
  // 前半(0〜0.6)は 地面を ふんで うしろへ、のこりは 足を あげて まえへ もどす
  const stance = cycle < 0.6
  const s = (cycle - 0.6) / 0.4
  const swing = stance ? 20 - 40 * (cycle / 0.6) : -20 + 40 * easeInOut(s)
  const lift = stance ? 0 : Math.sin(s * Math.PI)
  // うしろ足は ひざ(かかと)が うしろへ とび出し、そこから さきは まえへ もどる
  const hock = hind ? 12 : 0
  const upper = swing * amp - hock
  // あげた ときだけ、ひざから さきを うしろへ おりまげる
  const lower = swing * amp + hock - 62 * lift * amp
  const knee: [number, number] = [root[0] + 14 * Math.sin(rad(upper)), root[1] + 14 * Math.cos(rad(upper))]
  const hoof: [number, number] = [knee[0] + 16 * Math.sin(rad(lower)), knee[1] + 16 * Math.cos(rad(lower))]
  const color = shade ? HORSE.coatDark : HORSE.coat
  return (
    <g>
      <path d={`M${root[0]} ${root[1]} L${knee[0]} ${knee[1]}`} stroke={color} strokeWidth={hind ? 6.4 : 5.6} strokeLinecap="round" fill="none" />
      <path d={`M${knee[0]} ${knee[1]} L${hoof[0]} ${hoof[1]}`} stroke={color} strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <ellipse cx={hoof[0] + 0.6} cy={hoof[1] - 0.2} rx="2.6" ry="1.8" fill={HORSE.hoof} />
    </g>
  )
}

type HorseProps = {
  readonly x: number
  readonly y: number
  readonly t: number
  /** 顔の あがり(0 = うなだれる、1 = まえを むく) */
  readonly head: number
  readonly nod: number
}

/** 横むき(みぎむき)の うま。足もと(ひづめ)が y */
function Horse({ x, y, t, head, nod }: HorseProps) {
  const amp = gaitAmp(t)
  const phase = (horseX(t) - HORSE_START) / STRIDE
  const bob = Math.abs(Math.sin(phase * Math.PI * 2)) * 0.7 * amp
  // 首の さき(あたまの つけね)。うなだれる と 低く、まえ に つき出す
  const neck: [number, number] = [mix(head, 0, 1, 20, 17), mix(head, 0, 1, -43, -56) + nod]
  const headAngle = mix(head, 0, 1, 66, 34)
  const dir: [number, number] = [Math.cos(rad(headAngle)), Math.sin(rad(headAngle))]
  const center: [number, number] = [neck[0] + dir[0] * 4.4 - 1, neck[1] + dir[1] * 4.4]
  const eye: [number, number] = [center[0] + dir[0] * 2 + dir[1] * 1.8, center[1] + dir[1] * 2 - dir[0] * 1.8]
  const tailSwish = wave(t, 1.3) * 4 * (0.4 + 0.6 * span(t, CHEER, CHEER + 0.4))
  const hindRoot: [number, number] = [-11, -30]
  const foreRoot: [number, number] = [11, -30]
  return (
    <g transform={`translate(${x} ${y - bob})`}>
      <ellipse cx="0" cy={bob + 1.4} rx="26" ry="2.6" fill="#000000" opacity="0.1" />
      {/* むこうがわの 足(いろ を くらく) */}
      <Leg root={[hindRoot[0] + 2.6, hindRoot[1]]} cycle={frac(phase + 0.5)} amp={amp} shade hind />
      <Leg root={[foreRoot[0] + 2.6, foreRoot[1]]} cycle={frac(phase + 0.75)} amp={amp} shade hind={false} />
      {/* しっぽ */}
      <path d={`M-16 -37 Q-24 -35 ${-22 + tailSwish} -20`} stroke={HORSE.mane} strokeWidth="4.2" strokeLinecap="round" fill="none" />
      {/* どう */}
      <ellipse cx="0" cy="-34" rx="18" ry="9" fill={HORSE.coat} />
      <ellipse cx="0" cy="-29.6" rx="15" ry="4" fill={HORSE.belly} opacity="0.55" />
      {/* くら の したの ぬの */}
      <path d="M-8 -42.4 Q0 -44 7 -42.4 L6 -32 Q0 -30.6 -7 -32 Z" fill={HORSE.blanket} />
      <path d="M-7.4 -34.4 Q0 -33 6.4 -34.4" stroke={HORSE.blanketDark} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      {/* てまえがわの 足 */}
      <Leg root={hindRoot} cycle={frac(phase)} amp={amp} shade={false} hind />
      <Leg root={foreRoot} cycle={frac(phase + 0.25)} amp={amp} shade={false} hind={false} />
      {/* くび と たてがみ */}
      <path d={`M9 -36 L${neck[0]} ${neck[1]}`} stroke={HORSE.coat} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d={`M4.4 -41 L${neck[0] - 4.8} ${neck[1] - 2.6}`} stroke={HORSE.mane} strokeWidth="3.6" strokeLinecap="round" fill="none" />
      {/* あたま */}
      <ellipse cx={center[0]} cy={center[1]} rx="8.2" ry="4.5" fill={HORSE.coat} transform={`rotate(${headAngle} ${center[0]} ${center[1]})`} />
      <ellipse cx={center[0] + dir[0] * 6.4} cy={center[1] + dir[1] * 6.4} rx="2.6" ry="3.4" fill={HORSE.belly} transform={`rotate(${headAngle} ${center[0] + dir[0] * 6.4} ${center[1] + dir[1] * 6.4})`} />
      <path d={`M${neck[0] - 2.6} ${neck[1] - 3.4} l-1.4 -4.4 l3.8 2.4 Z`} fill={HORSE.coatDark} />
      <circle cx={eye[0]} cy={eye[1]} r="0.95" fill={PALETTE.eye} />
    </g>
  )
}

/* ---------- えき ---------- */

/** 立て札・よこぼう・はしら・ものさし。順に たちあがる */
function Station({ t }: SceneProps) {
  const ruler = span(t, MEASURE + 0.15, MEASURE + 0.95)
  const pole = span(t, POLE, POLE + 0.55, backOut)
  const board = span(t, POLE + 0.4, POLE + 0.95, backOut)
  const rail = span(t, POLE + 0.8, POLE + 1.3)
  return (
    <>
      {/* ものさし(はしの 地面がわ から のびる)。目もりを ならべて、はかった しるし */}
      <Bone char={CHAR} n={14} color="#ecc983" width={5.4} from={1 - ruler} to={1} />
      {RULER_PTS.map(([x, y], i) => {
        const next = RULER_PTS[Math.min(i + 1, RULER_PTS.length - 1)]
        const prev = RULER_PTS[Math.max(i - 1, 0)]
        const len = Math.hypot(next[0] - prev[0], next[1] - prev[1]) || 1
        const nx = -(next[1] - prev[1]) / len
        const ny = (next[0] - prev[0]) / len
        const shown = ruler >= 1 - i / (RULER_PTS.length - 1) - 0.04
        return shown && ruler > 0 ? <path key={x} d={`M${x} ${y} l${nx * 2.3} ${ny * 2.3}`} stroke="#8c5b3c" strokeWidth="0.9" strokeLinecap="round" /> : null
      })}
      {/* はしら(13画目)。ねもとから のびる */}
      <Layer scaleY={pole} origin={[48, 91]} opacity={pole > 0 ? 1 : 0}>
        <Bone char={CHAR} n={13} color={PALETTE.bark} width={4.6} />
      </Layer>
      {/* 立て札(11画目)。いたの おもて に ひづめの かたち */}
      <Layer scale={board} origin={[58, 28]}>
        <path d="M54.6 19.6 L84.8 18.4 L82.6 41 L56.4 41.6 Z" fill="#fff1d6" />
        <Bone char={CHAR} n={11} color={PALETTE.bark} width={3.6} />
        <path d="M65.5 33.6 Q64.4 25 70 24.6 Q75.6 25 74.5 33.6 M65.5 33.6 l-1.3 0.5 M74.5 33.6 l1.3 0.5" fill="none" stroke="#6b6f78" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </Layer>
      {/* うまを つなぐ よこぼう(12画目) */}
      <Bone char={CHAR} n={12} color={PALETTE.bark} width={3.2} from={0} to={rail} />
    </>
  )
}

/* ---------- えきの人 ---------- */

const HANG: LimbAngles = { swing: 3, bend: 8 }

/** ものさしを あてて はかる えきの人。しゃがんで あてる → 立って にっこり → てを ふる */
function Keeper({ t }: SceneProps) {
  const walking = walk(t, { from: 130, to: KEEPER_X, start: KEEPER_COME, end: KEEPER_AT, build: 'adult', height: KEEPER_HEIGHT })
  const down = span(t, MEASURE, MEASURE + 0.5, easeInOut) * (1 - span(t, STAND_UP, STAND_UP + 0.5, easeInOut))
  const squat = posture('squat', 'left')
  const greet = span(t, CHEER + 0.2, CHEER + 0.5) * (1 - span(t, CHEER + 1.3, CHEER + 1.6))
  const swing = down > 0 || t < CHEER ? mixLimb(HANG, { to: RULER_FOOT }, down) : mixLimb(HANG, { swing: 150, bend: 22 + wave(t, 0.45) * 14 }, greet)
  const standing = t < MEASURE
  const pose = standing
    ? walking.pose
    : {
        leftLeg: mixLimb({ swing: 2, bend: 0 }, squat.leftLeg ?? HANG, down),
        rightLeg: mixLimb({ swing: 2, bend: 0 }, squat.rightLeg ?? HANG, down),
        leftArm: mixLimb(HANG, squat.leftArm ?? HANG, down),
        rightArm: swing,
        torso: (squat.torso ?? 0) * down,
        head: (squat.head ?? 0) * down,
      }
  const happy = t > STAND_UP + 0.3
  return <Person {...walking} y={GROUND} look={{ ...LOOKS.man, top: CLOTHES.yellow.top }} face={happy ? 'smile' : 'normal'} pose={pose} />
}

/* ---------- たびびと(うまに のる) ---------- */

/** たびびとの サドルの 位置(どう の 上、ぬの の まんなか) */
const SADDLE_DX = -0.5
const SADDLE_DY = -42

function Rider({ t }: SceneProps) {
  const hx = horseX(t)
  const phase = (hx - HORSE_START) / STRIDE
  const amp = gaitAmp(t)
  const bob = Math.abs(Math.sin(phase * Math.PI * 2)) * 0.7 * amp
  const wave1 = span(t, CHEER + 0.05, CHEER + 0.35) * (1 - span(t, CHEER + 1.4, CHEER + 1.7))
  const tired = 1 - span(t, ARRIVE + 0.1, SPOT + 0.5)
  // つかれている あいだは うなだれ、よろこぶと せすじが のびる
  const reins: LimbAngles = { swing: 38, bend: 48 }
  const waving: LimbAngles = { swing: 150, bend: 22 + wave(t, 0.45) * 14 }
  const props = {
    x: hx + SADDLE_DX,
    y: 0,
    build: 'adult',
    height: 44,
    facing: 'right',
    pose: {
      // またがる: ももは まえ下へ、すねは ま下
      leftLeg: { swing: 62, bend: 60 },
      rightLeg: { swing: 66, bend: 62 },
      leftArm: mixLimb(reins, waving, wave1),
      rightArm: reins,
      torso: 9 * tired + 1,
      head: 12 * tired,
    },
  } as const
  const pelvisY = personRig(props).world.pelvis[1]
  const y = GROUND + SADDLE_DY - bob - pelvisY
  const face = t < ARRIVE ? 'worried' : t < SPOT + 0.5 ? 'surprised' : 'joy'
  const rig = personRig({ ...props, y })
  const head = rig.world.head
  return (
    <>
      <Person {...props} y={y} look={{ ...LOOKS.man, hat: 'straw' }} face={face} />
      <Sweat t={t} x={head[0] - 4} y={head[1] - 7} show={during(t, 1.0, ARRIVE - 0.1, 0.3)} />
      <Sigh x={head[0] - 7} y={head[1] + 3} p={span(t, ARRIVE - 0.9, ARRIVE + 0.2, easeOut)} show={during(t, ARRIVE - 0.9, ARRIVE + 0.3, 0.2)} dir={-1} />
      <Notice x={head[0] + 3} y={head[1] - 12} r={3.4} show={during(t, SPOT, SPOT + 0.8, 0.15)} />
    </>
  )
}

/** ひとやすみ みたいに うれしくて、うまも 「ひひん」。おんぷ を 2つ */
function Whinny({ t }: SceneProps) {
  const show = during(t, CHEER + 0.2, CHEER + 1.5, 0.25)
  if (show <= 0) return null
  const rise = span(t, CHEER + 0.2, CHEER + 1.5)
  const nx = 46 + wave(t, 1.2) * 1.2
  const ny = 40 - rise * 7
  return (
    <g opacity={show} fill="#f07f9e" stroke="#f07f9e">
      <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" strokeWidth="0.8" />
      <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" stroke="none" />
      <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" stroke="none" />
    </g>
  )
}

/** ひとつ ふたつの ちいさな にぎやかし: ちょうど えき の 上を とぶ 小鳥は つかわず、みちの 草 だけ ゆれる */
function Road() {
  return (
    <>
      <rect x="-4" y="93" width="118" height="5.6" rx="2.8" fill="#ead9b0" />
      <rect x="-4" y="93" width="118" height="1.6" rx="0.8" fill="#dcc79a" />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const head = span(t, SPOT + 0.3, SPOT + 0.9, easeOut)
  const nod = Math.sin(span(t, CHEER, CHEER + 1.2) * Math.PI * 2) * 1.2 * span(t, CHEER, CHEER + 0.2) * (1 - span(t, CHEER + 1.0, CHEER + 1.2))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 13]} clouds={[[8, 8, 0.8], [62, 6, 0.7]]} tufts={[4, 50, 62, 100]} />
        <Road />
        <Station t={t} />
        <Keeper t={t} />
        <Horse x={horseX(t)} y={GROUND} t={t} head={t < ARRIVE ? 0.08 + 0.1 * Math.sin(t * 2) : head} nod={nod} />
        <Rider t={t} />
        <Whinny t={t} />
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
    { at: 0, label: 'えきの人が ものさしを もってくる', sound: 'pop' },
    { at: MEASURE, label: 'ものさしで はかって、ばしょを きめる' },
    { at: POLE, label: 'はしらと 立て札が 立つ', sound: 'pop' },
    
    { at: POLE + 1.6, label: 'つかれた たびびとが うまで やってくる' },
    { at: SPOT, label: 'えきを 見つけて ほっとする', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '駅 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
