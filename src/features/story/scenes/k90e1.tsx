/*
 * 郡(ぐん): ばらばらの むらや まちを、ぐるっと かこんで ひとまとめ。
 *
 * ほね(画と絵の対応。字の形に 合わせて 物を ゆがめず、だいたい 同じ場所・同じ向き)
 *   君(きみ)= 左がわ の 村 … 1〜3画目は 左の 家の やねの あたり、4〜7画目は 家の かべ・まど の あたり
 *   ⻏(まち)= 右がわ の 目じるし
 *     8画目  … はしら の 上に たてた はた(ぬの)
 *     9画目  … ちずの 上に かく、ぐるっと した 赤い まる
 *     10画目 … はたを たてた はしら
 *
 * ながれ
 *   村の 家と、はた つきの あんない ばん(ちず)が できる → 女の子が あるいてきて、ちずを 見る
 *   → ちいさな 家が ばらばらで「?」と こまる → 「はっ」と ひらめいて 赤い ふで を とる
 *   → ちずの 家を ぐるっと 赤い まる で かこむ → まる が ぎゅっと ちぢんで 家が ひとまとめ
 *   → 女の子が にっこり よろこぶ → ほね が ひかって、絵が うすくなり、字「郡」が のこる
 *
 * 人は Person、あるきは walk。家は House、鳥は Bird、「?」「はっ」は Question・Notice。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, House, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '郡'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const ARRIVE = 3.1
const IDEA = 4.2
const DRAW_FROM = 4.7
const DRAW_TO = 6.0
const GATHER_FROM = 6.1
const GATHER_TO = 6.7
const JOY = 6.8
const INK = 7.6
const DONE = 10.9
const DURATION = 11.6

type Pt = readonly [number, number]
const GROUND = 96
const KID_X = 77
const KID_HEIGHT = 44

const RED = '#e5463b'
const MAP_PAPER = '#eaf5d6'
const WOOD_DARK = '#a5764b'

/* ───── あんない ばん(はしら・はた・ちず) ───── */
const POST_X = 67.8
const POST_TOP = 22
const BOARD = { x: 82.5, y: 50, w: 20, h: 30 } as const
/** ちず の 上の まる の まんなか と 大きさ */
const RING_C: Pt = [92.5, 64.5]
const RING_RX = 6
const RING_RY = 9
/** ちず の 家(まんなか から の ずれ・はば・やねの 色)。さいしょは ばらばら */
const MAP_HOUSES: readonly { readonly at: Pt; readonly w: number; readonly roof: string }[] = [
  { at: [-3.2, -5.4], w: 3.4, roof: '#d9654b' },
  { at: [3.4, -5.8], w: 3.4, roof: '#4f8fd6' },
  { at: [-3.4, 5.4], w: 3.4, roof: '#8c5b3c' },
  { at: [3.2, 5.8], w: 3.4, roof: '#d9654b' },
  { at: [0, 0.2], w: 4.8, roof: '#e0a22f' },
]
/** 家が ひとまとめ に なった とき の ちぢみ方 */
const GATHER_SHRINK = 0.3

const ringPoint = (p: number, shrink: number): Pt => [RING_C[0] + RING_RX * (1 - shrink) * Math.sin(p * Math.PI * 2), RING_C[1] - RING_RY * (1 - shrink) * Math.cos(p * Math.PI * 2)]
const gatherAt = (t: number): number => span(t, GATHER_FROM, GATHER_TO, easeInOut)
const ringDrawn = (t: number): number => span(t, DRAW_FROM + 0.1, DRAW_TO, easeInOut)

function ringPath(q: number, shrink: number): string {
  if (q <= 0) return ''
  const n = Math.max(2, Math.ceil(48 * q))
  return Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = ringPoint((q * i) / n, shrink)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }).join(' ')
}

function MapHouse({ x, y, w, roof, bounce }: { readonly x: number; readonly y: number; readonly w: number; readonly roof: string; readonly bounce: number }) {
  const h = w * 0.7
  return (
    <Layer y={-bounce} origin={[x, y]}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="0.3" fill="#fff6e0" />
      <path d={`M${x - w * 0.62} ${y - h / 2 + 0.2} L${x} ${y - h / 2 - w * 0.5} L${x + w * 0.62} ${y - h / 2 + 0.2} Z`} fill={roof} />
      <rect x={x - w * 0.12} y={y + h * 0.05} width={w * 0.24} height={h * 0.45} fill={PALETTE.wood} />
    </Layer>
  )
}

/** あんない ばん: はしら・はた・ちず の ぼーど。ちずの 上に 家と 赤い まる */
function SignBoard({ t }: SceneProps) {
  const post = span(t, 0.2, 0.7, backOut)
  const board = span(t, 0.5, 0.95, backOut)
  const flagWave = wave(t, 1.3)
  const shrink = GATHER_SHRINK * gatherAt(t)
  const bounce = Math.sin(span(t, GATHER_TO, GATHER_TO + 0.5) * Math.PI) * 1.2
  const ring = ringPath(ringDrawn(t), shrink)
  const flagTip = 81 + flagWave * 1.6
  return (
    <>
      <Layer scaleY={post} origin={[POST_X, GROUND]}>
        <ellipse cx={POST_X} cy={GROUND + 1} rx="6" ry="1.6" fill="#000000" opacity="0.1" />
        <rect x={POST_X - 1.5} y={POST_TOP} width="3" height={GROUND - POST_TOP} rx="1" fill={PALETTE.bark} />
        <circle cx={POST_X} cy={POST_TOP - 0.6} r="2" fill={PALETTE.barkDark} />
        <rect x={POST_X - 1.5} y={POST_TOP + 22} width="1" height={GROUND - POST_TOP - 22} fill={PALETTE.barkDark} opacity="0.35" />
      </Layer>
      {/* はた: はしら の てっぺんから 風に ゆれる */}
      <Layer scale={post} origin={[POST_X, POST_TOP + 1]}>
        <path d={`M${POST_X + 1.4} ${POST_TOP + 0.4} Q${78 + flagWave} ${POST_TOP - 2} 87.5 ${POST_TOP - 1.6} Q${flagTip + 4} ${POST_TOP + 14} ${flagTip} 43 Q${POST_X + 8} ${POST_TOP + 14} ${POST_X + 1.4} ${POST_TOP + 12} Z`} fill={RED} />
        <path d={`M${POST_X + 1.4} ${POST_TOP + 0.4} Q${78 + flagWave} ${POST_TOP - 2} 87.5 ${POST_TOP - 1.6} L${86 + flagWave * 0.6} ${POST_TOP + 3.4} Q${77} ${POST_TOP + 4.4} ${POST_X + 1.4} ${POST_TOP + 5} Z`} fill="#f4776c" />
      </Layer>
      <Layer scale={board} origin={[BOARD.x - 2, BOARD.y + BOARD.h / 2]}>
        <rect x={POST_X + 1.4} y={BOARD.y + 3} width={BOARD.x - POST_X - 1} height="1.8" fill={WOOD_DARK} />
        <rect x={BOARD.x - 1} y={BOARD.y - 1} width={BOARD.w + 2} height={BOARD.h + 2} rx="2.2" fill={WOOD_DARK} />
        <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx="1.6" fill={MAP_PAPER} />
        {/* ちず の みち と 池 */}
        <path d={`M${BOARD.x + 1.5} ${BOARD.y + 24} Q${BOARD.x + 8} ${BOARD.y + 21} ${BOARD.x + BOARD.w - 1.5} ${BOARD.y + 25}`} fill="none" stroke="#d6c7a3" strokeWidth="1.2" strokeLinecap="round" />
        <ellipse cx={BOARD.x + 3.4} cy={BOARD.y + 4.2} rx="2.4" ry="1.5" fill={PALETTE.water} />
        {MAP_HOUSES.map(({ at, w, roof }) => {
          const k = 1 - GATHER_SHRINK * gatherAt(t)
          return <MapHouse key={`${at[0]}-${at[1]}`} x={RING_C[0] + at[0] * k} y={RING_C[1] + at[1] * k} w={w} roof={roof} bounce={bounce} />
        })}
        {ring && <path d={ring} fill="none" stroke={RED} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />}
      </Layer>
    </>
  )
}

/** 左がわの 村: 大きさの ちがう 家が ばらばら に ならぶ */
function Village({ t }: SceneProps) {
  const homes: readonly { readonly x: number; readonly y: number; readonly w: number; readonly at: number; readonly roof: string }[] = [
    { x: 34, y: 91, w: 22, at: 0.3, roof: PALETTE.roof },
    { x: 11.5, y: 89, w: 15, at: 0.45, roof: '#4f8fd6' },
    { x: 52, y: 88, w: 11, at: 0.6, roof: '#e0a22f' },
  ]
  return (
    <>
      {homes.map(({ x, y, w, at, roof }) => (
        <Layer key={x} opacity={span(t, at, at + 0.15)}>
          <House x={x} y={y} width={w} grow={span(t, at, at + 0.4, backOut)} roof={roof} />
        </Layer>
      ))}
    </>
  )
}

/** 女の子: あるいてきて ちずを 見る → ふでを とって まる を かく → よろこぶ */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const hang: Limb = { swing: 3, bend: 8 }
  // ふで の 先 が まる の 線に のる。手は その 少し てまえ(左下)
  const tip = ringPoint(ringDrawn(t), GATHER_SHRINK * gatherAt(t))
  const hand: Pt = [tip[0] - 2.6, tip[1] + 1.8]
  const rest: Pt = [RING_C[0] - RING_RX - 0.6, RING_C[1] - RING_RY + 1.8]
  const raise = span(t, IDEA + 0.15, DRAW_FROM + 0.1, easeInOut)
  const lower = span(t, GATHER_FROM, GATHER_FROM + 0.35, easeInOut)
  const drawing: Limb = { to: ringDrawn(t) > 0 && lower < 1 ? hand : rest }
  const leftArm = mixLimb(mixLimb(hang, { to: rest }, raise), drawing, ringDrawn(t) > 0 ? 1 : 0)
  const armNow = lower > 0 ? mixLimb({ to: hand }, hang, lower) : leftArm
  const stopped = t >= ARRIVE
  const joy = span(t, JOY, JOY + 0.3)
  const face = t >= JOY ? 'joy' : t >= IDEA ? (t < DRAW_FROM ? 'surprised' : 'smile') : t >= ARRIVE ? 'worried' : 'normal'
  const standPose = {
    leftArm: armNow,
    rightArm: t >= JOY ? mixLimb(hang, { swing: 120, bend: 20 }, joy) : hang,
    torso: t >= DRAW_FROM && t < GATHER_FROM + 0.3 ? 12 : 0,
    head: t >= ARRIVE && t < IDEA ? 6 : t >= DRAW_FROM && t < GATHER_FROM + 0.3 ? 4 : 0,
  }
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gaze: 0.5,
    gazeY: t >= ARRIVE && t < JOY ? 0.2 : 0,
    lift: t >= JOY ? Math.abs(Math.sin(span(t, JOY, JOY + 0.9) * Math.PI * 2)) * 1.6 * (1 - span(t, JOY + 0.6, JOY + 0.9)) : 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0),
    opacity: span(t, WALK_FROM - 0.05, WALK_FROM + 0.1),
    pose: stopped ? standPose : walking.pose,
  }
}

/** 空を とおる 小鳥 */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.2, 5.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 120} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="right" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const hand = personRig(kid).world.arms.left.end
  const brushOn = t >= IDEA + 0.15 && t < GATHER_FROM + 0.35
  const tip = ringPoint(ringDrawn(t), GATHER_SHRINK * gatherAt(t))
  const brushTip: Pt = ringDrawn(t) > 0 ? tip : [hand[0] + 2.6, hand[1] - 1.8]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Village t={t} />
        <SignBoard t={t} />
        <Songbird t={t} />
        <Person {...kid} tools={brushOn ? { left: { kind: 'brush', tip: brushTip, ink: RED } } : undefined} />
        <Question x={head[0] + 6} y={head[1] - 9} show={during(t, ARRIVE + 0.2, IDEA, 0.2)} t={t} />
        <Notice x={head[0] - 1} y={head[1] - 8} r={4} show={during(t, IDEA, IDEA + 0.5, 0.1)} />
        <Hearts t={t} x={head[0] - 4} y={head[1] - 6} show={during(t, JOY + 0.1, JOY + 1.6, 0.25)} />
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
    { at: 0, label: '村の 家と あんない ばん が できる', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が あるいてきて、ちずを 見る' },
    { at: ARRIVE, label: '家が ばらばらで こまる' },
    { at: IDEA, label: 'はっ! 赤い ふで を とる', sound: 'pop' },
    { at: DRAW_FROM, label: 'ぐるっと かこんで ひとまとめ', sound: 'stroke' },
    { at: JOY, label: 'ぐん! にっこり よろこぶ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '郡 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
