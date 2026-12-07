/*
 * 験(ためす): うまを ならべて、どの うまが はやいか ためす。
 *
 * ほね(画と絵の対応)
 *   左がわ 1〜10画目(馬) … ならんだ うまたちの いる あたり(左がわ)
 *   右がわ 11〜18画目     … はしって いく うまたちと、ゴール の あたり(右がわ)
 *   絵と 字は だいたい おなじ 場所に おく。うま・人は 本来の 形を まもる ので、字の 画には ぴったり 重ねない
 *
 * ながれ
 *   子どもが あるいてきて、3とうの うまが つづいて はいってくる
 *   → 子どもは 旗を あげて「どれが いちばん はやいかな?」とわくわく
 *   → 旗を ふりおろすと、うまが いっせいに はしりだす
 *   → まんなかの 赤茶の うまが ぬけて、1ばんで ゴール。子どもは とびあがって よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「験」が のこる
 *
 * 人は Person(あるきは walk)。うま は 部品が まだ ない ので、この 場面の中の Horse で 描く
 * (よこむき。あしは 4本で、ふたつの ふしで まがる。はしる あいだ は からだが はずむ)。
 */
import { backOut, during, inkTiming, span, wave, easeOut, easeInOut, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Person, personRig, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '験'

/** くぎり の時間(秒) */
const KID_IN = 0.2
const HORSE_IN = 0.9
const FLAG_UP = 2.1
const GO = 3.3
const INK = 6.6
const DONE = 9.3
const DURATION = 10.2

const KID_X = 11
/** 子どもは いちばん てまえの うまより 少し 前に 立つ */
const KID_Y = 99
/** うま が ならぶ 場所(スタートの まんなか)と ゴール で とまる 場所 */
const START_X = 38
const START_LINE = 51
const FINISH_LINE = 92

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const rad = (deg: number): number => (deg * Math.PI) / 180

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

/* ───── うま ───── */

interface Racer {
  /** 地面の たかさ(y)。小さい ほど おく */
  readonly lane: number
  readonly coat: string
  readonly coatShade: string
  readonly mane: string
  /** はしりだして から ゴール まで の 秒 */
  readonly dur: number
  readonly end: number
  readonly enter: number
  readonly size: number
}

/** おくから てまえへ。まんなかの 赤茶の うま が いちばん はやい */
const RACERS: readonly Racer[] = [
  { lane: 79, coat: '#6b4a3a', coatShade: '#503528', mane: '#2e2019', dur: 3.2, end: 74, enter: HORSE_IN, size: 0.84 },
  { lane: 88, coat: '#c4762f', coatShade: '#a05f22', mane: '#5a3b2a', dur: 2.0, end: 86, enter: HORSE_IN + 0.18, size: 0.93 },
  { lane: 98, coat: '#f1ece2', coatShade: '#cfc8b8', mane: '#b9b0a0', dur: 2.7, end: 79, enter: HORSE_IN + 0.36, size: 1.02 },
]
const WINNER = 1

/** うまの 場所・はしりの つよさ・あしの 回り */
function racerAt(t: number, r: Racer): { readonly x: number; readonly gait: number; readonly phase: number } {
  const comeIn = span(t, r.enter, r.enter + 1.1, easeOut)
  const p = span(t, GO, GO + r.dur)
  // はじめ だけ すこし おそく、あとは ほぼ いっていの はやさ
  const run = 0.9 * p + 0.1 * easeInOut(p)
  const x = t < GO ? lerp(-24, START_X, comeIn) : lerp(START_X, r.end, run)
  const walking = t < GO ? 0.4 * (1 - comeIn) * (comeIn > 0 ? 1 : 0) : 0
  const gallop = span(t, GO, GO + 0.25) * (1 - span(t, GO + r.dur - 0.35, GO + r.dur + 0.3))
  const gait = Math.max(walking, gallop)
  // あるく あいだは ゆっくり、はしる あいだは はやく あしが 回る
  const phase = t < GO ? t * 1.5 : GO * 1.5 + (t - GO) * 3.2
  return { x, gait, phase }
}

/** うま 1とう(よこむき、右むき)。x は からだの まんなか、y は 地面 */
function Horse({ t, x, y, size, gait, phase, coat, coatShade, mane, tailUp = 0 }: { readonly t: number; readonly x: number; readonly y: number; readonly size: number; readonly gait: number; readonly phase: number; readonly coat: string; readonly coatShade: string; readonly mane: string; readonly tailUp?: number }) {
  const cycle = phase * Math.PI * 2
  const bob = -Math.abs(Math.sin(cycle)) * 1.3 * gait
  const pitch = Math.sin(cycle) * 2.2 * gait
  const HIP = -10.3
  const UPPER = 5.2
  const LOWER = 5.1
  // 足 1本: [つけね x, くみあわせ の ずれ(ラジアン), 手前か おくか]
  const legs: readonly (readonly [number, number, boolean])[] = [
    [5.4, 0.7, false],
    [-5.8, 3.8, false],
    [5.4, 0, true],
    [-5.8, 3.1, true],
  ]
  const drawLeg = ([hx, off, near]: readonly [number, number, boolean]) => {
    const s = Math.sin(cycle + off)
    // 立っている とき は ほぼ まっすぐ。はしる と 前後に 大きく ふる
    const a = rad(s * 40 * gait + (hx > 0 ? 2 : -2) * (1 - gait))
    // うしろへ ふる ときは ひざ から さきが たたまれる
    const fold = rad(Math.max(0, -s) * 50 * gait + Math.max(0, s) * 8 * gait)
    const knee: Pt = [hx + Math.sin(a) * UPPER, HIP + Math.cos(a) * UPPER]
    const b = a - fold
    const hoof: Pt = [knee[0] + Math.sin(b) * LOWER, Math.min(0, knee[1] + Math.cos(b) * LOWER)]
    const col = near ? coat : coatShade
    return (
      <g key={`${hx}-${near}`}>
        <path d={`M${hx} ${HIP} L${knee[0].toFixed(2)} ${knee[1].toFixed(2)} L${hoof[0].toFixed(2)} ${hoof[1].toFixed(2)}`} fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hoof[0]} cy={hoof[1]} r="1.15" fill="#3b2d26" />
      </g>
    )
  }
  const tailLift = 2 + tailUp * 3 + gait * 4
  const tailSwish = wave(t, 1.3) * 1.2
  return (
    <g transform={`translate(${x.toFixed(2)} ${y}) scale(${size})`}>
      <ellipse cx="0" cy="0.4" rx="11" ry="1.6" fill="#000000" opacity="0.1" />
      <g transform={`translate(0 ${bob.toFixed(2)}) rotate(${pitch.toFixed(2)} 0 -10)`}>
        {legs.filter((l) => !l[2]).map(drawLeg)}
        {/* しっぽ: おしりから うしろへ。はしると ながれる */}
        <path d={`M-8.6 -13.4 Q${(-13 - gait * 2).toFixed(1)} ${(-13.2 + tailSwish - gait * 1).toFixed(1)} ${(-14.6 - gait * 2).toFixed(1)} ${(-13.4 + tailLift + tailSwish).toFixed(1)}`} fill="none" stroke={mane} strokeWidth="2.4" strokeLinecap="round" />
        {/* どう */}
        <ellipse cx="0" cy="-11.6" rx="9.4" ry="4.9" fill={coat} />
        <path d="M-8 -9.2 Q0 -6.4 8 -9.2 Q0 -7.6 -8 -9.2 Z" fill={coatShade} opacity="0.7" />
        {/* くび と あたま */}
        <path d="M4 -15 Q8.6 -21.6 11.4 -23.6 L14.6 -21.2 Q10.8 -17.6 9.6 -9.4 Z" fill={coat} />
        <ellipse cx="14.9" cy="-20.4" rx="4.3" ry="2.2" transform="rotate(38 14.9 -20.4)" fill={coat} />
        <path d="M11.6 -24.2 L12.3 -27.2 L14 -24.4 Z" fill={coatShade} />
        <circle cx="13.5" cy="-21.4" r="0.6" fill="#2b2220" />
        <circle cx="18" cy="-18.9" r="0.45" fill="#2b2220" opacity="0.8" />
        {/* たてがみ */}
        <path d="M5 -15.8 Q8 -22.4 11 -24.6" fill="none" stroke={mane} strokeWidth="2" strokeLinecap="round" />
        {legs.filter((l) => l[2]).map(drawLeg)}
      </g>
    </g>
  )
}

/* ───── 子ども と 旗 ───── */

const RAISED: Limb = { swing: 168, bend: 6 }
const HANG: Limb = { swing: 5, bend: 8 }

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: KID_IN, end: KID_IN + 0.95, build: 'child', height: 44 })
  const cheer = span(t, FIN, FIN + 0.35, easeOut)
  // 旗を もつ のは てまえの 手(左)。あげて まち、さっと ふりおろし、さいごは また あげる
  const flagArm = keyed<Limb>(
    t,
    [
      [FLAG_UP - 0.4, HANG],
      [FLAG_UP, RAISED],
      [GO - 0.05, RAISED],
      [GO + 0.3, { swing: 40, bend: 20 }],
      [GO + 0.9, { swing: 18, bend: 10 }],
      [FIN - 0.1, { swing: 18, bend: 10 }],
      [FIN + 0.35, RAISED],
    ],
    mixLimb,
  )
  const otherArm = mixLimb(HANG, { swing: 158, bend: 10 }, cheer)
  const jump = during(t, FIN, FIN + 1.6, 0.05) * Math.abs(Math.sin((t - FIN) * Math.PI * 1.6)) * 4
  const face = t >= FIN ? 'joy' : t >= GO ? 'surprised' : t >= FLAG_UP ? 'smile' : 'normal'
  return {
    ...walking,
    y: KID_Y,
    look: LOOKS.boy,
    face,
    lift: jump,
    gazeY: 0,
    opacity: span(t, KID_IN - 0.05, KID_IN + 0.1),
    pose: t < KID_IN + 1.0 ? walking.pose : { leftArm: flagArm, rightArm: otherArm, torso: 0, head: t >= GO && t < FIN ? -2 : 0 },
  }
}

/** 旗: 子どもの 手から ぼうが のび、先に 赤い 布が ひらひら */
function Flag({ t, hand, swing }: { readonly t: number; readonly hand: Pt; readonly swing: number }) {
  const a = rad(swing)
  // うでの むきに そって ぼうが のびる(swing は ま下 から の 角度。大きい ほど 上)
  const dir: Pt = [Math.sin(a), Math.cos(a)]
  const tip: Pt = [hand[0] + dir[0] * 13, hand[1] + dir[1] * 13]
  const base: Pt = [hand[0] - dir[0] * 2.5, hand[1] - dir[1] * 2.5]
  const flutter = wave(t, 0.35) * 1.1
  const nx = -dir[1]
  const ny = dir[0]
  const side = nx >= 0 ? 1 : -1
  // 布は ぼうの 先から、はしる むき(右)へ。ぼうが よこむきに なると した に たれる
  const cx = tip[0] + side * nx * 8 + 0
  const cy = tip[1] + side * ny * 8 + flutter
  return (
    <g>
      <line x1={base[0]} y1={base[1]} x2={tip[0]} y2={tip[1]} stroke="#8c5b3c" strokeWidth="1" strokeLinecap="round" />
      <path d={`M${tip[0]} ${tip[1]} L${cx.toFixed(2)} ${(cy - 1.4).toFixed(2)} L${(tip[0] + (cx - tip[0]) * 0.9 + dir[0] * -4.6).toFixed(2)} ${(tip[1] + (cy - tip[1]) * 0.9 - dir[1] * 4.6 + flutter).toFixed(2)} Z`} fill="#e5463b" />
    </g>
  )
}

/* ───── ゴール・コース ───── */

const FIN = GO + RACERS[WINNER].dur - 0.35

function Track() {
  return (
    <g>
      <path d="M0 76 H109 V101 H0 Z" fill="#ead6a4" />
      <path d="M0 76 H109" stroke="#d8c08a" strokeWidth="0.8" />
      {[84.5, 93.5].map((y) => <path key={y} d={`M0 ${y} H109`} stroke="#d8c08a" strokeWidth="0.5" strokeDasharray="3 3" />)}
      <path d={`M${START_LINE - 1} 76.5 H${START_LINE + 1} L${START_LINE + 1.4} 100.5 H${START_LINE - 1.4} Z`} fill="#ffffff" opacity="0.9" />
    </g>
  )
}

function FinishLine({ t }: { readonly t: number }) {
  const rows = Array.from({ length: 12 }, (_, i) => i)
  const y0 = 76.5
  const h = 2
  return (
    <g opacity={span(t, 0.1, 0.5)}>
      {rows.map((i) => (
        <g key={i}>
          <rect x={FINISH_LINE - 1.5} y={y0 + i * h} width="1.5" height={h} fill={i % 2 ? '#2b2b2b' : '#ffffff'} />
          <rect x={FINISH_LINE} y={y0 + i * h} width="1.5" height={h} fill={i % 2 ? '#ffffff' : '#2b2b2b'} />
        </g>
      ))}
    </g>
  )
}

/** 1ばんの うまの くびに かける リボン(ばら) */
function Rosette({ x, y, size, show }: { readonly x: number; readonly y: number; readonly size: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(size * show).toFixed(2)})`}>
      <path d="M-1.4 1 L-3 5.4 L-0.6 4.4 Z M1.4 1 L3 5.4 L0.6 4.4 Z" fill="#f2a93b" />
      <circle cx="0" cy="0" r="2.5" fill="#e5463b" />
      <circle cx="0" cy="0" r="1.1" fill="#ffd24a" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const flagSwing = keyed(
    t,
    [
      [FLAG_UP - 0.4, 5],
      [FLAG_UP, 168],
      [GO - 0.05, 168],
      [GO + 0.3, 40],
      [GO + 0.9, 18],
      [FIN - 0.1, 18],
      [FIN + 0.35, 168],
    ],
    (a, b, k) => a + (b - a) * k,
  )
  const showFlag = t >= FLAG_UP - 0.3
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const pops = span(t, 0, 0.5, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[6, 100]} />
        <Layer opacity={pops}>
          <Track />
          <FinishLine t={t} />
        </Layer>
        {RACERS.map((r, i) => {
          const s = racerAt(t, r)
          if (t < r.enter) return null
          const winner = i === WINNER
          const horse = <Horse key={r.lane} t={t} x={s.x} y={r.lane} size={r.size} gait={s.gait} phase={s.phase} coat={r.coat} coatShade={r.coatShade} mane={r.mane} tailUp={winner ? 0.3 : 0} />
          return (
            <g key={r.lane}>
              {horse}
              {winner && <Rosette x={s.x + 8 * r.size} y={r.lane - 15 * r.size} size={r.size} show={span(t, FIN + 0.1, FIN + 0.45, backOut)} />}
            </g>
          )
        })}
        <Person {...kid} />
        {showFlag && <Flag t={t} hand={hand} swing={flagSwing} />}
        <Question x={head[0] + 11} y={head[1] - 3} show={during(t, FLAG_UP + 0.3, GO - 0.2, 0.2)} t={t} />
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
    { at: 0, label: 'はしる コース が できる', sound: 'pop' },
    { at: HORSE_IN, label: '子どもと 3とうの うまが ならぶ' },
    { at: FLAG_UP, label: '「どれが はやいかな?」', sound: 'pop' },
    { at: GO, label: '旗を ふると、いっせいに はしりだす' },
    { at: FIN, label: 'まんなかの うまが 1ばんで ゴール!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '験 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
