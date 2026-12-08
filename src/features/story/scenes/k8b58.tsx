/*
 * 識(しき): みちの かどの 標識。しるしを 見て、「とまれ」と わかる。
 *
 * ほね(画と絵の対応)
 *   言(1〜7画目) … 子が かけてきて 立ちどまる、左がわの からだの あたり
 *                   (字の 左半分に、子の あたま・どう・うで が だいたい のる)
 *   音(8〜12画目) … 標識の ひょうしき(赤い さんかくの ばん)と、その したの よこがまえ
 *   日(13〜16画目) … 標識の はしら と ばんの わく
 *   戈(17〜19画目) … 右がわ、つぎの 場面へ むかう 道の かたち(絵では 標識の 右の ひろがり)
 *   (字の 画は <Ink> が 書く。絵は 字と だいたい 同じ 場所・同じ 大きさに おく)
 *
 * ながれ
 *   標識が たつ → 子が うれしそうに かけてくる(道の むこうへ いそぐ)
 *   → 標識に 気づいて、道の てまえで ぴたっと とまる
 *   → その すぐ あと、目の まえを 車が ビューンと とおりすぎる
 *   → 子は ほっと して、標識を ゆびさして「とまれ なんだ」と わかる
 *   → ほね が ひかって、絵が うすくなり、字「識」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, Person, personRig, runDepth, Sigh, Sweat } from '../sceneFigures'

const CHAR = '識'

/** くぎり の時間(秒) */
const RUN = 0.9
const STOP = 2.6
const CAR_IN = 3.0
const CAR_OUT = 4.3
const POINT = 5.2
const INK = 6.3
const DONE = 9.3
const DURATION = 10

/** 子が とまる 場所(歩道の ふち)。あたま と どう が 字の 左がわに のる */
const KID_X = 28
const CURB_Y = 90
/** 標識の はしら の x と、ばん の まんなか */
const POLE_X = 56
const BOARD: readonly [number, number] = [56, 30]
/** 道(車の とおる ところ) */
const ROAD_TOP = 96
const CAR_Y = 106

const LOOK = { ...LOOKS.boy, hat: 'school' } as const
const RED = '#e2403a'

/** 標識: はしら が 立って、赤い さかさ さんかくの ばん が ぽん と つく。「はっ」と 気づいた とき に ぴかっと ひかる */
function Sign({ t }: SceneProps) {
  const pole = span(t, 0.1, 0.6, backOut)
  const board = Math.max(0, span(t, 0.45, 0.95, backOut))
  const flash = during(t, STOP - 0.1, STOP + 0.5, 0.2)
  const pop = 1 + Math.sin(span(t, STOP - 0.1, STOP + 0.4) * Math.PI) * 0.12
  return (
    <>
      <ellipse cx={POLE_X} cy="91" rx={5 * pole} ry="1.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={pole} origin={[POLE_X, 90.5]}>
        <rect x={POLE_X - 1.3} y="40" width="2.6" height="51" rx="1.2" fill="#9aa3ab" />
        <rect x={POLE_X - 0.5} y="40" width="0.9" height="51" fill="#c3cad0" />
      </Layer>
      <Layer scale={board * pop} origin={BOARD}>
        {/* さかさの さんかく: ふち は 赤、中は 白、まんなかに「とまれ」の しるし(赤い 帯) */}
        <path d={`M${BOARD[0] - 13} ${BOARD[1] - 9} L${BOARD[0] + 13} ${BOARD[1] - 9} L${BOARD[0]} ${BOARD[1] + 13} Z`} fill={RED} stroke={RED} strokeWidth="2" strokeLinejoin="round" />
        <path d={`M${BOARD[0] - 8.4} ${BOARD[1] - 5.6} L${BOARD[0] + 8.4} ${BOARD[1] - 5.6} L${BOARD[0]} ${BOARD[1] + 8.4} Z`} fill="#ffffff" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" />
        <rect x={BOARD[0] - 5} y={BOARD[1] - 3.2} width="10" height="3.4" rx="1.2" fill={RED} />
        <rect x={BOARD[0] - 2.8} y={BOARD[1] + 1.4} width="5.6" height="2.6" rx="1.1" fill={RED} />
      </Layer>
      <g opacity={flash * 0.8} stroke="#ffd24a" strokeWidth="1.2" strokeLinecap="round">
        {[-50, -25, 0, 25, 50].map((deg) => {
          const a = ((deg - 90) * Math.PI) / 180
          return <line key={deg} x1={BOARD[0] + Math.cos(a) * 16} y1={BOARD[1] + Math.sin(a) * 15} x2={BOARD[0] + Math.cos(a) * 20} y2={BOARD[1] + Math.sin(a) * 19} />
        })}
      </g>
    </>
  )
}

/** 歩道 と 車道。てまえに 道が よこに ある から、子は ふちで とまる */
function Road() {
  return (
    <>
      <rect x="0" y={ROAD_TOP - 3} width="109" height="3.4" fill="#d9d4c8" />
      <rect x="0" y={ROAD_TOP} width="109" height={109 - ROAD_TOP} fill="#6d747c" />
      <g fill="#f4efe0">
        {[4, 30, 56, 82].map((x) => (
          <rect key={x} x={x} y="102.4" width="14" height="1.4" rx="0.7" />
        ))}
      </g>
    </>
  )
}

/** 左へ はしる 車(1台)。車輪は まわる */
function Car({ t }: SceneProps) {
  const p = span(t, CAR_IN, CAR_OUT)
  if (p <= 0 || p >= 1) return null
  const x = 135 - p * 175
  const spin = t * 900
  return (
    <>
      {/* はやさの すじ(うしろ=右がわ) */}
      <g stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" opacity="0.7">
        <line x1={x + 18} y1="100" x2={x + 30} y2="100" />
        <line x1={x + 20} y1="103" x2={x + 36} y2="103" />
      </g>
      <ellipse cx={x} cy={CAR_Y + 1.6} rx="14" ry="1.6" fill="#000000" opacity="0.18" />
      <path d={`M${x - 13} ${CAR_Y - 1} L${x - 13} ${CAR_Y - 5} Q${x - 12} ${CAR_Y - 6.4} ${x - 9} ${CAR_Y - 6.4} L${x + 11} ${CAR_Y - 6.4} Q${x + 14} ${CAR_Y - 6.4} ${x + 14} ${CAR_Y - 4} L${x + 14} ${CAR_Y - 1} Z`} fill="#3a8fe0" />
      <path d={`M${x - 8} ${CAR_Y - 6.4} L${x - 5} ${CAR_Y - 10.4} L${x + 6} ${CAR_Y - 10.4} L${x + 9.6} ${CAR_Y - 6.4} Z`} fill="#2f78c2" />
      <path d={`M${x - 6.4} ${CAR_Y - 6.8} L${x - 4.2} ${CAR_Y - 9.6} L${x - 0.4} ${CAR_Y - 9.6} L${x - 0.4} ${CAR_Y - 6.8} Z M${x + 0.8} ${CAR_Y - 6.8} L${x + 0.8} ${CAR_Y - 9.6} L${x + 5} ${CAR_Y - 9.6} L${x + 7.6} ${CAR_Y - 6.8} Z`} fill="#cfeaf9" />
      <rect x={x - 13.4} y={CAR_Y - 4.6} width="2" height="1.8" rx="0.8" fill="#ffd24a" />
      {[-7.5, 7.5].map((dx) => (
        <g key={dx} transform={`translate(${x + dx} ${CAR_Y - 0.4}) rotate(${spin})`}>
          <circle r="3" fill="#2b2f36" />
          <circle r="1.4" fill="#c3cad0" />
          <line x1="-1.2" y1="0" x2="1.2" y2="0" stroke="#2b2f36" strokeWidth="0.5" />
        </g>
      ))}
    </>
  )
}

/** 子の ようす。あんぜんな はずが、はしって きて とまり、ほっと して 標識を ゆびさす */
function Kid({ t }: SceneProps) {
  const run = runDepth(t, { from: [KID_X, 66], to: [KID_X, CURB_Y], start: RUN, end: STOP, build: 'child', height: 28, toHeight: 44 })
  const relief = span(t, CAR_OUT, CAR_OUT + 0.4)
  const point = span(t, POINT, POINT + 0.5, easeOut)
  const stopped = t >= STOP
  // びっくり: りょうてを すこし ひらいて かたまる。車が さって ほっと して、右手(画面の 右がわの 手)で 標識を さす
  const startle = span(t, STOP, STOP + 0.2, easeOut)
  const open = { swing: 6 + 26 * startle * (1 - relief), bend: 6 }
  const pointing = mixLimb(open, { to: [POLE_X - 6, BOARD[1] + 10] }, point)
  const base = stopped ? { ...run, pose: { rightArm: open, leftArm: pointing, torso: -3 * startle * (1 - relief), head: 0 } } : run
  const face = !stopped ? 'joy' : t < CAR_OUT + 0.1 ? 'surprised' : t < POINT ? 'worried' : 'joy'
  const gaze = !stopped ? 0 : t < CAR_IN ? 0.8 : t < CAR_OUT ? 0.2 : 0.9
  const gazeY = t >= CAR_IN && t < CAR_OUT ? 0.8 : t >= POINT ? -0.3 : 0.1
  const props = { ...base, look: LOOK, pack: 'randoseru', face, gaze, gazeY } as const
  const rig = personRig({ ...props, facing: base.facing, y: base.y })
  const head = rig.world.head
  const r = rig.body.headR * rig.scale
  return (
    <>
      <Layer opacity={span(t, 0.7, RUN + 0.2)}>
        <Person {...props} />
      </Layer>
      <Notice x={head[0]} y={head[1]} r={r * 1.35} show={during(t, STOP, STOP + 0.8, 0.15)} dir={1} />
      <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, CAR_OUT - 0.2, CAR_OUT + 0.7, 0.2) * 0.9} />
      <Sigh x={head[0] - 1} y={head[1] + 7} p={span(t, CAR_OUT + 0.1, POINT, easeOut)} show={during(t, CAR_OUT + 0.1, POINT, 0.2)} dir={-1} />
      <Hearts t={t} x={head[0] + 8} y={head[1] - 8} show={during(t, POINT + 0.5, INK - 0.1, 0.2) * 0.9} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 19)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Road />
        <Sign t={t} />
        <Kid t={t} />
        <Car t={t} />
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
    { at: 0, label: '道の かどに 標識が 立つ', sound: 'pop' },
    { at: RUN, label: '子が うれしそうに かけてくる' },
    { at: STOP, label: '標識に 気づいて ぴたっと とまる', sound: 'pop' },
    { at: CAR_IN, label: '目の まえを 車が ビューンと とおる' },
    { at: POINT, label: 'しるしを 見て「とまれ」と わかる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '識 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
