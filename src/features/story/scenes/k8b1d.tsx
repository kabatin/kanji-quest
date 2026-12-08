/*
 * 謝(あやまる): ボールで まどを わってしまった 子が、「ごめんなさい」と 体を 曲げて おじぎ。
 *
 * ほね(画と絵の対応)
 *   言(1〜7画目)  … 左の 家。上の 点と 3本の よこ線 は かべ の すじ、
 *                    下の 四角(6・7画目)は ボールで われる まど
 *   身(8〜14画目) … まんなか。ボールを けった 子の あたま・どう(9・10画目)と、
 *                    おじぎ で まがる 体(14画目の ながい ノ)
 *   寸(15〜17画目)… 右。おじぎ の あと、手を さしだす おとな の かげ・たてぼう
 *   (どれも「だいたい 同じ 場所」。字の 形に 合わせて 人を ゆがめては いない)
 *
 * ながれ
 *   家が たつ → 男の子が ボールを もって はしってきて、ぽーんと けったら
 *   → まどが ガシャン! (びっくり・こまった顔、あせ)
 *   → 家の人(おとな)が 出てきて、おこった 顔で 立つ
 *   → 男の子は 体を ふかく 曲げて「ごめんなさい」の おじぎ
 *   → おとなが にっこり ゆるして、男の子も ほっと する → ほね が ひかって 字「謝」が のこる
 *
 * 人は Person。あるきは walk、おじぎは posture('bow')。ボール・まど・われたガラス・ドア は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sweat, Notice, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '謝'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.5
const ARRIVE_TO = 1.4
const KICK = 1.8
const CRASH = KICK + 0.65
const OUT_FROM = 3.3
const OUT_TO = 4.3
const BOW_FROM = 4.7
const BOW_TO = 5.4
const RISE = 6.6
const FORGIVE = 6.2
const INK = 7.8
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
const KID_X = 87
const KID_HEIGHT = 44
const ADULT_HEIGHT = 58
/** おとな が 立ちどまる ところ */
const ADULT_STOP = 52
const DOOR_X = 40

const WALL = '#f3dcae'
const WALL_SHADE = '#e2c48c'
const ROOF = '#d4604c'
const GLASS = '#bfe6f7'
const GLASS_HOLE = '#3a3d4c'
const BALL_WHITE = '#fbfbf8'
const BALL_DARK = '#4a4a55'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** ボール(けったら 家の まどへ とぶ) */
const BALL_REST: Pt = [66, 93.2]
const WINDOW_HIT: Pt = [20, 66]
const BALL_ARC = 24
const KICK_FLY = 0.6

/** まど: 左の 家の 大きな まど(しかく の ガラス) */
const WIN = { x: 7, y: 54, w: 26, h: 30 }

/** 家(かべ・やね・ドア)。下から ぐんぐん たちあがる */
function House({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const doorOpen = span(t, OUT_FROM - 0.35, OUT_FROM - 0.05)
  return (
    <Layer scaleY={rise} origin={[24, 97]}>
      <rect x="-2" y="22" width="48" height="76" fill={WALL} />
      <rect x="-2" y="90" width="48" height="8" fill={WALL_SHADE} />
      <path d="M-6 24 L22 4 L50 24 Z" fill={ROOF} />
      <path d="M-6 24 L50 24" stroke="#b44836" strokeWidth="1.4" />
      {/* ドア */}
      <rect x={DOOR_X - 5.5} y="36" width="11" height="61" rx="1.2" fill={PALETTE.bark} />
      <rect x={DOOR_X - 4} y="38" width="8" height="59" rx="1" fill={GLASS_HOLE} opacity={doorOpen} />
      <circle cx={DOOR_X - 2.6} cy="68" r="0.9" fill="#ffd24a" opacity={1 - doorOpen} />
    </Layer>
  )
}

/** まど: われる まえ は 空いろ の ガラス。われると ひびと あな、ガラスの かけら が おちる */
function WindowPane({ t }: SceneProps) {
  const broken = t >= CRASH
  const shake = broken ? Math.sin((t - CRASH) * 40) * 0.6 * (1 - span(t, CRASH, CRASH + 0.35)) : 0
  return (
    <g transform={`translate(${shake} 0)`}>
      <rect x={WIN.x - 1.5} y={WIN.y - 1.5} width={WIN.w + 3} height={WIN.h + 3} rx="1.5" fill="#ffffff" />
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={broken ? GLASS_HOLE : GLASS} />
      {!broken && <path d={`M${WIN.x + 3} ${WIN.y + 9} L${WIN.x + 11} ${WIN.y + 3} M${WIN.x + 3} ${WIN.y + 15} L${WIN.x + 15} ${WIN.y + 3}`} stroke="#ffffff" strokeWidth="1.4" opacity="0.8" strokeLinecap="round" />}
      {broken && (
        <>
          {/* のこった ガラス の かど と ひび */}
          <path d={`M${WIN.x} ${WIN.y} h9 l-4 6 l-3 -1 l-2 5 Z`} fill={GLASS} />
          <path d={`M${WIN.x + WIN.w} ${WIN.y + WIN.h} h-8 l4 -7 l3 2 l1 -5 Z`} fill={GLASS} />
          <path d={`M${WIN.x + 9} ${WIN.y} l4 8 l-2 5 l5 6 M${WIN.x + WIN.w} ${WIN.y + 3} l-8 5 l1 6`} fill="none" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {/* まどの まんなか の しきり */}
      <rect x={WIN.x + WIN.w / 2 - 0.7} y={WIN.y} width="1.4" height={WIN.h} fill="#ffffff" opacity={broken ? 0 : 1} />
    </g>
  )
}

/** ガラスの かけら: まどから ふきだして ひらひら おちる(おもみ で だんだん はやく) */
function Shards({ t }: SceneProps) {
  const p = t - CRASH
  if (p <= 0 || p > 1.6) return null
  const pieces: readonly (readonly [number, number, number, number])[] = [
    [16, 62, -9, -6],
    [22, 66, 3, -9],
    [26, 60, 10, -4],
    [12, 70, -5, -3],
    [20, 74, 6, -7],
    [24, 72, 12, -2],
  ]
  return (
    <g opacity={1 - span(t, CRASH + 1.1, CRASH + 1.6)}>
      {pieces.map(([x, y, vx, vy], i) => {
        const px = x + vx * p
        // 空気の ていこう は むし して、うえへ とんで おちる
        const py = Math.min(95, y + vy * p + 40 * p * p)
        return <path key={`${x}-${y}`} d="M0 -1.8 L1.5 1.2 L-1.4 1.1 Z" fill={GLASS} stroke="#ffffff" strokeWidth="0.3" transform={`translate(${px} ${py}) rotate(${p * 260 + i * 50})`} />
      })}
    </g>
  )
}

/** ボール: ころがっていて、けられると まどへ まっすぐ とぶ */
function Ball({ t }: SceneProps) {
  const fly = span(t, KICK, KICK + KICK_FLY)
  if (fly >= 1) return null
  // けられるまでは、すこし ころがる(あしの まえで とまる)
  const settle = span(t, ARRIVE_FROM, ARRIVE_TO)
  const x = fly > 0 ? lerp(BALL_REST[0], WINDOW_HIT[0], fly) : lerp(BALL_REST[0] - 6, BALL_REST[0], easeOut(settle))
  const y = fly > 0 ? lerp(BALL_REST[1], WINDOW_HIT[1], fly) - BALL_ARC * Math.sin(fly * Math.PI) : BALL_REST[1]
  const spin = fly > 0 ? fly * 900 : settle * -300
  return (
    <g transform={`translate(${x} ${y}) rotate(${spin})`}>
      <circle r="3.4" fill={BALL_WHITE} stroke="#d8d8d0" strokeWidth="0.4" />
      <path d="M0 -1.4 L1.3 -0.4 L0.8 1.1 L-0.8 1.1 L-1.3 -0.4 Z" fill={BALL_DARK} />
      <path d="M0 -1.4 V-3.3 M1.3 -0.4 L3.1 -1 M0.8 1.1 L1.8 2.8 M-0.8 1.1 L-1.8 2.8 M-1.3 -0.4 L-3.1 -1" stroke={BALL_DARK} strokeWidth="0.55" />
    </g>
  )
}

/** 男の子の ようす */
function kidAt(t: number): PersonProps {
  // はしって きて、ボールの うしろで とまる(左むき)
  const arrive = walk(t, { from: 118, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT, step: 14, armSwing: 40 })
  const facing = 'left' as const
  const stand = posture('stand', facing)
  // けり足: うしろへ ひいて → ぐっと ふりぬく → もどす
  const kickLeg = keyedLimb(t, [
    [KICK - 0.55, { swing: 0, bend: 0 }],
    [KICK - 0.22, { swing: -32, bend: 60 }],
    [KICK + 0.08, { swing: 62, bend: 6 }],
    [KICK + 0.45, { swing: 12, bend: 6 }],
    [KICK + 0.8, { swing: 0, bend: 0 }],
  ])
  const crashed = t >= CRASH
  // おじぎ: すこしずつ ふかく。もどるときは ゆっくり
  const down = span(t, BOW_FROM, BOW_TO, easeInOut) * (1 - span(t, RISE, RISE + 0.8, easeInOut))
  const bow = posture('bow', facing)
  const base = mixPose(stand, { ...bow, torso: 68, head: 14 }, down)
  const hands: Limb = { swing: 4, bend: 10 }
  const face = t >= RISE + 0.3 ? 'smile' : t >= BOW_FROM ? 'sad' : t >= CRASH + 0.5 ? 'worried' : crashed ? 'surprised' : t >= KICK - 0.5 ? 'joy' : 'smile'
  const walking = t < ARRIVE_TO
  const afterWalk = { ...arrive, facing, y: GROUND }
  const pose = walking
    ? arrive.pose
    : { ...base, rightLeg: kickLeg, leftArm: mixLimb({ swing: 6, bend: 12 }, hands, down), rightArm: mixLimb({ swing: 6, bend: 12 }, hands, down), torso: (base.torso ?? 0) + (t > KICK - 0.2 && t < KICK + 0.3 ? 4 : 0) }
  return {
    ...afterWalk,
    look: LOOKS.boy,
    face,
    // こまった顔の とき、うつむいて 地面を 見る
    gazeY: crashed ? 0.8 * (1 - span(t, RISE, RISE + 0.4)) : 0,
    pose,
  }
}

/** ばねの ように ほぼ 直線で つなぐ(きまった 時間 に きまった ポーズ を 通る) */
function keyedLimb(t: number, keys: readonly (readonly [number, Limb])[]): Limb {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i += 1) {
    if (t <= keys[i][0]) return mixLimb(keys[i - 1][1], keys[i][1], span(t, keys[i - 1][0], keys[i][0], easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** おとな(家の人)。ドアから 出てきて、おこって 立ち、ゆるして にっこり */
function adultAt(t: number): PersonProps {
  const w = walk(t, { from: DOOR_X + 1, to: ADULT_STOP, start: OUT_FROM, end: OUT_TO, build: 'adult', height: ADULT_HEIGHT, armSwing: 14 })
  const hang: Limb = { swing: 3, bend: 8 }
  const fist: Limb = { swing: 38, bend: 80 }
  const soft: Limb = { swing: 22, bend: 36 }
  const anger = span(t, OUT_TO - 0.2, OUT_TO + 0.15) * (1 - span(t, FORGIVE - 0.4, FORGIVE))
  const relief = span(t, FORGIVE - 0.2, FORGIVE + 0.5)
  const arm = mixLimb(mixLimb(hang, fist, anger), soft, relief)
  const nod = span(t, FORGIVE, FORGIVE + 0.3) * (1 - span(t, FORGIVE + 0.3, FORGIVE + 0.7)) * 8
  const pose = t < OUT_TO ? w.pose : { ...w.pose, leftArm: arm, rightArm: mixLimb(hang, soft, relief), head: nod, torso: 0 }
  return {
    ...w,
    y: GROUND,
    look: { ...LOOKS.man, glasses: true },
    face: t >= FORGIVE ? 'smile' : t >= OUT_FROM ? 'angry' : 'normal',
    opacity: span(t, OUT_FROM, OUT_FROM + 0.1),
    pose,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 17)
  const kid = kidAt(t)
  const adult = adultAt(t)
  const head = personRig(kid).world.head
  const adultHead = personRig(adult).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <House t={t} />
        <Layer opacity={span(t, 0.5, 0.8)}>
          <WindowPane t={t} />
        </Layer>
        <Shards t={t} />
        <g opacity={span(t, 0.3, 0.6)}><Ball t={t} /></g>
        <Person {...adult} />
        <Person {...kid} opacity={span(t, ARRIVE_FROM, ARRIVE_FROM + 0.1)} />
        <Notice x={head[0]} y={head[1]} r={5.2} show={during(t, CRASH, CRASH + 0.9, 0.15)} />
        <Sweat t={t} x={head[0] + 7} y={head[1] - 6} show={during(t, CRASH + 0.7, BOW_FROM + 0.6, 0.25)} dir={1} />
        <Notice x={adultHead[0]} y={adultHead[1]} r={5.6} show={during(t, OUT_TO - 0.3, OUT_TO + 0.5, 0.15)} dir={1} />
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
    { at: 0, label: '家が たつ', sound: 'pop' },
    { at: ARRIVE_FROM, label: '男の子が ボールで あそびに くる' },
    { at: KICK, label: 'ぽーんと けったら…', sound: 'pop' },
    { at: CRASH, label: 'ガシャン! まどが われた', sound: 'pop' },
    { at: OUT_FROM, label: '家の人が おこって 出てくる' },
    { at: BOW_FROM, label: '「ごめんなさい」と 体を 曲げて おじぎ' },
    { at: FORGIVE, label: 'ゆるして もらって ほっと する' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '謝 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
