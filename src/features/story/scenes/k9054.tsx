/*
 * 達(たつ): ゆうびんやさんの こひつじが、みちを とことこ あるいて、てがみを ちゃんと とどける。
 *
 * ほね(画と絵の対応)
 *   羍(こひつじ)1〜9画目 … 画面の まんなかの 空と ひろば(こひつじは 字の形に あわせず、道を すすむ 本当の すがたで 描く)
 *   10画目(丶)  … 空を とぶ 小鳥(てがみを おくる 空の みちしるべ)
 *   11画目      … 丘を ジグザグに おりてくる 山みち
 *   12画目      … 丘の ふもとから 右へ ゆるく くだる 一本みち(こひつじは この みち を あるく)
 *
 * ながれ
 *   丘と みちが できる → 右がわで 女の子が「てがみ、まだかな」と みちを 見ている
 *   → こひつじが てがみを くわえて とことこ あるいてくる → 女の子が 気づいて 手を ふる
 *   → こひつじが あたまを さげて てがみを さし出す → 女の子が うけとって 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「達」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, House, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, type Expression, type LimbAngles, type PersonProps } from '../sceneFigures'

const CHAR = '達'

/** くぎり の時間(秒) */
const KID = 0.4
/** こひつじが あるきはじめる / 女の子の まえで とまる */
const START = 1.0
const ARRIVE = 5.0
/** 女の子が こひつじに 気づく */
const NOTICE = 2.8
/** こひつじが あたまを さげて てがみを さし出す */
const OFFER = 5.1
/** 女の子が てがみを うけとる */
const TAKE = 6.0
const INK = 7.6
const DONE = 10.4
const DURATION = 11

/** みち(12画目)の まんなかの 点。こひつじ の 足もとの 高さ を ここから きめる */
const ROAD: readonly (readonly [number, number])[] = [
  [14.6, 85],
  [25.5, 84.4],
  [36.4, 85.5],
  [47.3, 87.5],
  [58, 89.5],
  [68.8, 91.7],
  [79.6, 93.7],
  [90.6, 94.8],
]
const LAMB_FROM = -16
const LAMB_STOP = 55
/** こひつじの 大きさ(かたまでの 高さが 子どもの こし くらい) */
const LAMB_SCALE = 1.2

const GIRL_X = 91
const GIRL_Y = 96.5
const GIRL_HEIGHT = 44
/** てがみを 高く かかげた ときの 手先 */
const HAND_UP: readonly [number, number] = [82, 52]

/** みち の 高さ(x から)。左の はしの そとは 同じ 高さ */
function roadY(x: number): number {
  if (x <= ROAD[0][0]) return ROAD[0][1]
  for (let i = 1; i < ROAD.length; i += 1) {
    const [x1, y1] = ROAD[i]
    const [x0, y0] = ROAD[i - 1]
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
  }
  return ROAD[ROAD.length - 1][1]
}

/** 丘 と みち。みち(11・12画目)は ほね を そのまま 使う(本来 みち の 形) */
function Land({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, easeOut)
  return (
    <Layer opacity={grow}>
      {/* 丘(11画目の ジグザグ は この丘を おりる 山みち) */}
      <path d="M-6 100 L-6 86 Q2 56 14 54 Q27 53 34 78 Q38 90 40 100 Z" fill={PALETTE.leafDark} opacity="0.55" />
      <path d="M-6 100 L-6 90 Q2 62 14 60 Q22 59 28 72 Q20 70 8 76 Z" fill={PALETTE.leaf} opacity="0.45" />
      <Bone char={CHAR} n={11} color="#ecd3a2" width={3.6} />
      {/* ふもと から 右へ のびる 一本みち(12画目) */}
      <path d="M-8 84.6 L15 85" stroke="#d9b87c" strokeWidth="8" strokeLinecap="butt" fill="none" />
      <path d="M-8 84.6 L15 85" stroke="#ecd3a2" strokeWidth="5.8" strokeLinecap="butt" fill="none" />
      <Bone char={CHAR} n={12} color="#d9b87c" width={8} />
      <Bone char={CHAR} n={12} color="#ecd3a2" width={5.8} />
    </Layer>
  )
}

/** 1ぴき目の 画面の 点(こひつじの ローカル座標 → 画面)。あたまの さげ も ふくむ */
type LambState = {
  readonly x: number
  readonly y: number
  readonly tilt: number
  readonly hop: number
  /** あたまを さげる 度合い(0〜1) */
  readonly dip: number
}

const HEAD_PIVOT: readonly [number, number] = [9, -16]
const MOUTH: readonly [number, number] = [16.2, -14.2]

function rotatePoint(p: readonly [number, number], about: readonly [number, number], deg: number): [number, number] {
  const a = (deg * Math.PI) / 180
  const dx = p[0] - about[0]
  const dy = p[1] - about[1]
  return [about[0] + dx * Math.cos(a) - dy * Math.sin(a), about[1] + dx * Math.sin(a) + dy * Math.cos(a)]
}

/** あたまを さげる 角度(+ で まえへ おじぎ) */
const dipDegrees = (dip: number): number => dip * 24

/** こひつじの くち の 画面の 場所(てがみを くわえる ところ) */
function mouthPoint(s: LambState): [number, number] {
  const [hx, hy] = rotatePoint(MOUTH, HEAD_PIVOT, dipDegrees(s.dip))
  const [rx, ry] = rotatePoint([hx * LAMB_SCALE, hy * LAMB_SCALE], [0, 0], s.tilt)
  return [s.x + rx, s.y - s.hop + ry]
}

/** こひつじの 場所と あるき。足あと の 長さ に 合わせて 足を ふる(すべらない) */
function lambAt(t: number): LambState & { readonly phase: number; readonly amp: number } {
  const pos = (u: number) => mix(u, START, ARRIVE, LAMB_FROM, LAMB_STOP, easeInOut)
  const x = pos(t)
  const speed = (pos(t + 0.02) - pos(t - 0.02)) / 0.04
  const amp = Math.min(1, Math.max(0, speed / 8))
  // みち の 傾き(まえ後 2点 から)
  const slope = Math.atan2(roadY(x + 4) - roadY(x - 4), 8) * (180 / Math.PI)
  // うけとって もらった あと、うれしくて ぴょんぴょん
  const hop = Math.abs(wave(t - TAKE, 0.5)) * 2.2 * during(t, TAKE + 0.2, TAKE + 2.4, 0.2)
  const dip = span(t, OFFER, OFFER + 0.5, easeInOut) * (1 - span(t, TAKE - 0.1, TAKE + 0.5, easeInOut))
  // 1しゅう(2π)で すすむ 長さ: あし の はば(±4)× 2 × 2
  return { x, y: roadY(x), tilt: slope, hop, dip, phase: (x / 17) * Math.PI * 2, amp }
}

const WOOL = '#fffdf6'
const WOOL_SHADE = '#bcc5de'
const LAMB_FACE = '#e2bf98'
const LAMB_EAR = '#b98b66'
const LAMB_LEG = '#6c5a52'
const BAG = '#d1583d'
const BAG_DARK = '#a8402c'

/** 足 1本。つけね(こし・かた)を じくに ふる。まえへ ふる とき は ちょっと うかす */
function Leg({ hx, phase, amp, dark }: { readonly hx: number; readonly phase: number; readonly amp: number; readonly dark: boolean }) {
  const deg = Math.sin(phase) * 24 * amp
  const lift = Math.max(0, -Math.cos(phase)) * 1.6 * amp
  const color = dark ? '#54453f' : LAMB_LEG
  return (
    <g transform={`translate(${hx} ${-10 - lift}) rotate(${deg})`}>
      <rect x="-1.15" y="0" width="2.3" height="9.4" rx="1.1" fill={color} />
      <rect x="-1.5" y="8" width="3" height="2" rx="1" fill="#3f332f" />
    </g>
  )
}

/** こひつじ(横むき・右むき)。足もと が (0,0)。うしろ の 足 → からだ → てまえの 足 → あたま の じゅん */
function Lamb({ t, state, phase, amp, mood }: { readonly t: number; readonly state: LambState; readonly phase: number; readonly amp: number; readonly mood: 'normal' | 'smile' }) {
  const bob = -Math.abs(Math.sin(phase)) * 0.7 * amp
  const tail = wave(t, 0.5) * 14 + (mood === 'smile' ? wave(t, 0.25) * 16 : 0)
  const headDeg = dipDegrees(state.dip)
  return (
    <g transform={`translate(${state.x} ${state.y - state.hop}) rotate(${state.tilt}) scale(${LAMB_SCALE})`}>
      <ellipse cx="0" cy="0.4" rx="12" ry="1.8" fill="#000000" opacity="0.12" />
      {/* むこうがわ の 足 */}
      <Leg hx={-6.2} phase={phase} amp={amp} dark />
      <Leg hx={6} phase={phase + Math.PI} amp={amp} dark />
      <g transform={`translate(0 ${bob})`}>
        {/* しっぽ */}
        <g transform={`translate(-10.5 -15.5) rotate(${tail})`}>
          <ellipse cx="-1.2" cy="1" rx="2.4" ry="1.9" fill={WOOL} />
        </g>
        {/* ふわふわの からだ。下に 青みの かげ を 重ねて、うすい 空でも 形が 見える */}
        {[WOOL_SHADE, WOOL].map((fill, layer) => (
          <g key={fill} transform={`translate(0 ${layer === 0 ? 1.1 : 0})`}>
            <ellipse cx="0" cy="-14" rx={layer === 0 ? 11.6 : 11} ry={layer === 0 ? 7.6 : 7} fill={fill} />
            {[
              [-8, -17.5, 4.4],
              [-3.5, -20.6, 4.8],
              [3, -21, 4.8],
              [8, -18.4, 4.2],
              [-9.5, -12.6, 3.8],
              [-4.5, -8.6, 3.6],
              [4.5, -8.6, 3.6],
            ].map(([cx, cy, r]) => (
              <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={layer === 0 ? r + 0.5 : r} fill={fill} />
            ))}
          </g>
        ))}
      </g>
      {/* てまえ の 足 */}
      <Leg hx={-6.2} phase={phase + Math.PI} amp={amp} dark={false} />
      <Leg hx={6} phase={phase} amp={amp} dark={false} />
      <g transform={`translate(0 ${bob})`}>
        {/* ゆうびん かばん(せなかから たすきがけ) */}
        <path d="M-1.5 -20.4 Q2.2 -17 3.6 -13.4" fill="none" stroke={BAG_DARK} strokeWidth="1.1" strokeLinecap="round" />
        <rect x="-0.5" y="-13.6" width="9" height="6.6" rx="1.4" fill={BAG} />
        <path d="M-0.5 -12.6 Q-0.5 -13.6 0.9 -13.6 L7.1 -13.6 Q8.5 -13.6 8.5 -12.6 L8.5 -11.2 Q4 -9.8 -0.5 -11.2 Z" fill={BAG_DARK} />
        <circle cx="4" cy="-10.6" r="0.9" fill="#ffd24a" />
        {/* あたま(くびの つけねを じくに おじぎ) */}
        <g transform={`translate(${HEAD_PIVOT[0]} ${HEAD_PIVOT[1]}) rotate(${headDeg}) translate(${-HEAD_PIVOT[0]} ${-HEAD_PIVOT[1]})`}>
          <circle cx="11.8" cy="-21" r="3.2" fill={WOOL_SHADE} />
          <circle cx="11.8" cy="-21.4" r="2.7" fill={WOOL} />
          <ellipse cx="12.6" cy="-16.4" rx="4.1" ry="4.6" fill={LAMB_FACE} />
          <ellipse cx="14.8" cy="-14.6" rx="2.9" ry="2.4" fill="#eed2b0" />
          <ellipse cx="9.4" cy="-18.6" rx="3.3" ry="1.6" fill={LAMB_EAR} transform="rotate(32 9.4 -18.6)" />
          <circle cx="13.8" cy="-17.6" r="0.75" fill="#3b2c2a" />
          <circle cx="11.2" cy="-15.2" r="1" fill="#f19c8c" opacity="0.55" />
          <ellipse cx="17.2" cy="-15.6" rx="1" ry="0.8" fill="#4a3a38" />
          <path d={mood === 'smile' ? 'M14.4 -13.2 Q15.8 -11.8 17 -13' : 'M14.6 -13 Q15.8 -12.4 16.8 -12.8'} fill="none" stroke="#7a4a3c" strokeWidth="0.55" strokeLinecap="round" />
        </g>
      </g>
    </g>
  )
}

/** てがみ(まんなか が 0,0) */
function Letter({ x, y, rot = 0, s = 1 }: { readonly x: number; readonly y: number; readonly rot?: number; readonly s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x="-3.4" y="-2.3" width="6.8" height="4.6" rx="0.7" fill="#fff1c2" />
      <path d="M-3.4 -1.6 Q-3.4 -2.3 -2.7 -2.3 L2.7 -2.3 Q3.4 -2.3 3.4 -1.6 L0 0.8 Z" fill="#e0bf6e" />
      <path d="M0 1.5 C-1.4 0.4 -0.8 -0.6 0 0.1 C0.8 -0.6 1.4 0.4 0 1.5 Z" fill="#e5566d" />
    </g>
  )
}

/** 主役の 女の子の 場所と かっこう。かた から みち の ほうを 見て まっている */
function girlProps(t: number, lamb: LambState): PersonProps {
  const [mx, my] = mouthPoint({ ...lamb, dip: 1, hop: 0 })
  // ひだり の うで(画面の 左)は「手を ふる → てがみへ のばす → 高く かかげる」
  const hang: LimbAngles = { swing: 8, bend: -5 }
  const wave1 = mixLimb(hang, { swing: 150, bend: 20 + wave(t, 0.5) * 14 }, span(t, NOTICE + 0.2, NOTICE + 0.6, easeOut))
  const reach = mixLimb(wave1, { to: [mx - 1.5, my + 1.5] }, span(t, OFFER - 0.3, OFFER + 0.5, easeInOut))
  const right = mixLimb(reach, { to: HAND_UP }, span(t, TAKE + 0.1, TAKE + 0.9, easeInOut))
  const happy = span(t, TAKE + 0.2, TAKE + 0.6, easeOut)
  const left = mixLimb(hang, { swing: 120, bend: 24 + wave(t, 0.45) * 8 }, happy)
  const face: Expression = t < NOTICE ? 'worried' : t < NOTICE + 0.7 ? 'surprised' : t < TAKE + 0.1 ? 'smile' : 'joy'
  const jump = Math.abs(wave(t - TAKE, 0.55)) * 2.8 * during(t, TAKE + 0.5, TAKE + 3, 0.2)
  const gaze = t < NOTICE ? -0.9 : -0.6
  return {
    x: GIRL_X,
    y: GIRL_Y,
    facing: 'front',
    build: 'child',
    height: GIRL_HEIGHT,
    look: LOOKS.girl,
    face,
    gaze,
    lift: jump,
    pose: { rightArm: right, leftArm: left, head: t < NOTICE ? 5 : 0 },
  }
}

/** こひつじの 上を とぶ 小鳥(10画目の あたり)。ゆうびんの おともだち */
function SkyBird({ t }: SceneProps) {
  const p = span(t, 0.8, 5.5)
  return <Bird x={34 - p * 4 + Math.sin(t * 1.4) * 1.6} y={26 + Math.sin(t * 1.9) * 1.8} t={t} flying facing="right" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const lamb = lambAt(t)
  const girl = girlProps(t, lamb)
  const hand = personRig(girl).world.arms.right.end
  const head = personRig(girl).world.head
  // てがみ: こひつじの くち → (うけとり)→ 女の子の 手
  const mouth = mouthPoint(lamb)
  const given = span(t, TAKE - 0.05, TAKE + 0.2)
  const letterX = mouth[0] + (hand[0] + 1 - mouth[0]) * given
  const letterY = mouth[1] + (hand[1] - 0.5 - mouth[1]) * given
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Land t={t} />
        <SkyBird t={t} />
        <House x={102} y={92} width={13} grow={span(t, 0.2, 0.9, backOut)} />
        <Layer opacity={span(t, KID, KID + 0.3)} scale={Math.max(0.01, span(t, KID, KID + 0.5, backOut))} origin={[GIRL_X, GIRL_Y]}>
          <Person {...girl} />
        </Layer>
        <Sigh x={head[0] - 5} y={head[1] + 4} p={span(t, 1.5, 2.3, easeOut)} show={during(t, 1.5, 2.4, 0.2)} />
        <Notice x={head[0]} y={head[1] - 2} r={5.5} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} />
        {t >= START - 0.1 && <Lamb t={t} state={lamb} phase={lamb.phase} amp={lamb.amp} mood={t > TAKE ? 'smile' : 'normal'} />}
        {t >= START - 0.1 && <Letter x={letterX} y={letterY} rot={given > 0 ? -20 + given * 10 : -22} s={1.25} />}
        <Hearts t={t} x={head[0] + 3} y={head[1] - 10} show={during(t, TAKE + 0.5, INK - 0.2, 0.3)} />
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
    { at: 0, label: '丘と みちが できる', sound: 'pop' },
    { at: KID, label: '女の子が てがみを まっている' },
    { at: START, label: 'こひつじが てがみを くわえて とことこ' },
    { at: NOTICE, label: '女の子が 気づいて 手を ふる', sound: 'pop' },
    { at: OFFER, label: 'あたまを さげて てがみを さし出す' },
    { at: TAKE, label: 'てがみが とどいて 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '達 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
