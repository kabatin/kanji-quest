/*
 * 復(ふく・もどる): えんそくで 山の 上まで 行って、おなじ 道を もどってくる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(彳) … 山の ふもと から のびる「道」。行きも 帰りも この道(左がわ の 山はだ)
 *   4画目(ノ)    … てっぺん の 旗 を さす 子の うで(山の 上 で ばんざい)
 *   5〜9画目     … 山の てっぺん の あたり(旗 と 子 が いる ところ)
 *   10〜12画目   … 山を おりて、もどってくる 子 の 足もと
 *   (字の 画に ぴったり 重ねる より、人と 山の 正しい 形 を 先に まもる)
 *
 * ながれ
 *   山が せりあがる → リュックの 子が 道を のぼる(ふう ふう、汗)
 *   → てっぺん に ついて、ばんざい。旗を 立てる(やった!)
 *   → くるっと むきを かえて、おなじ 道を おりて もどる(のぼった 道に 足あと)
 *   → ふもとに もどって 手を ふる → ほね が ひかって、絵が うすくなり、字「復」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Hills, LOOKS, Meadow, Mountain, mixLimb, mountainPoint, Person, Sun, Sweat, turnAround, walk, type MountainShape, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '復'

/** くぎり の時間(秒) */
const CLIMB = 0.8
const TOP = 3.9
const FLAG = 4.3
const TURN = 5.3
const DOWN = 5.7
const HOME = 7.7
const INK = 8.5
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const KID_HEIGHT = 30
/** 道の はじまり(ふもと の 外)・てっぺん ちかく・おりて もどる ところ */
const START_X = -8
const TOP_X = 59
const HOME_X = 13

/** 山: てっぺん が 画面の まんなかより 少し 右 */
const PEAK: MountainShape = { top: [64, 44], foot: GROUND, half: 62 }

/** 左がわ の 山はだ の x での 高さ(y)。山の 外は 地面 */
function slopeY(x: number): number {
  const [topX, topY] = PEAK.top
  if (x >= topX) return topY
  if (x <= topX - PEAK.half) return GROUND
  let lo = 0
  let hi = 1
  for (let i = 0; i < 30; i += 1) {
    const mid = (lo + hi) / 2
    if (mountainPoint(PEAK, -1, mid)[0] > x) lo = mid
    else hi = mid
  }
  return mountainPoint(PEAK, -1, (lo + hi) / 2)[1]
}

const UP_PLAN = { from: START_X, to: TOP_X, start: CLIMB, end: TOP - 0.1, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.32, armSwing: 22 } as const
const DOWN_PLAN = { from: TOP_X, to: HOME_X, start: DOWN, end: HOME - 0.1, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.42, armSwing: 28 } as const

/** のぼる とき の 道。子が 通った ところ まで、土の すじ が のこる */
function Trail({ t }: SceneProps) {
  const reached = walk(t, UP_PLAN).x
  if (reached <= 1) return null
  const points: string[] = []
  for (let x = 1; x < reached; x += 2) points.push(`${x} ${slopeY(x) + 1.1}`)
  points.push(`${reached} ${slopeY(reached) + 1.1}`)
  return <polyline points={points.join(' ')} fill="none" stroke="#c9a46a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
}

/** てっぺん の 旗。子が ばんざい した あとに ぽん と 立つ */
function Flag({ t }: SceneProps) {
  const pop = Math.max(0, span(t, FLAG, FLAG + 0.45, backOut))
  if (pop <= 0) return null
  const [x, y] = PEAK.top
  const flutter = wave(t, 0.7) * 0.8
  return (
    <Layer scale={pop} origin={[x, y]}>
      <rect x={x - 0.4} y={y - 12} width="0.9" height="12.4" rx="0.4" fill="#8c5b3c" />
      <path d={`M${x + 0.5} ${y - 12} Q${x + 4.5} ${y - 12.8 + flutter} ${x + 8} ${y - 10.6} Q${x + 4.5} ${y - 9.6 - flutter} ${x + 0.5} ${y - 8.2} Z`} fill="#ef5b5b" />
    </Layer>
  )
}

type KidView = { readonly place: Omit<Placement, 'y'>; readonly y: number; readonly face: 'normal' | 'sad' | 'joy' | 'smile'; readonly pose: PersonPose; readonly lean: number }

/** 子の 場所・向き・かっこう */
function kidAt(t: number): KidView {
  const up = walk(t, UP_PLAN)
  const down = walk(t, DOWN_PLAN)
  const walkingUp = span(t, CLIMB, CLIMB + 0.2) * (1 - span(t, TOP - 0.2, TOP))
  // てっぺん で ばんざい → 手を おろす
  const cheer = span(t, TOP, TOP + 0.4, easeOut) * (1 - span(t, TURN - 0.3, TURN))
  const hang = { swing: 4, bend: 8 }
  const banzai = { swing: 160, bend: 14 }
  if (t < TURN) {
    const pose: PersonPose = { ...up.pose, leftArm: mixLimb(up.pose.leftArm ?? hang, banzai, cheer), rightArm: mixLimb(up.pose.rightArm ?? hang, banzai, cheer), head: -4 * cheer + 6 * walkingUp }
    return { place: up, y: slopeY(up.x), face: t < TOP - 0.3 ? 'normal' : 'joy', pose, lean: 7 * walkingUp }
  }
  const place = { ...down, ...(t < DOWN ? turnAround(t, TURN, 'right', 'left') : {}) }
  if (t < HOME) return { place, y: slopeY(down.x), face: 'smile', pose: down.pose, lean: 0 }
  // ふもと に もどって、こちらを むいて 手を ふる
  const front = turnAround(t, HOME, 'left', 'front')
  const wavePose: PersonPose = { rightArm: { swing: 150, bend: 18 + wave(t, 0.5) * 14 }, leftArm: { swing: 8, bend: 6 }, head: 0 }
  return { place: { ...down, ...front }, y: GROUND, face: 'joy', pose: t < HOME + 0.3 ? down.pose : wavePose, lean: 0 }
}

/** 山を のぼる あいだ の 小さな 鳥(山の むこうへ とんでいく) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 2.2, 6.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 120} y={9 + Math.sin(p * 6) * 3} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const climbing = during(t, CLIMB + 0.8, TOP - 0.1, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={98} y={12} r={5.4} />
        <Hills />
        <Clouds t={t} at={[[30, 8, 0.8], [88, 18, 0.6]]} speed={1} />
        <Mountain shape={PEAK} rise={span(t, 0, 0.8, easeOut)} />
        <Meadow tufts={[8, 40, 96, 106]} />
        <Trail t={t} />
        <Flag t={t} />
        <Songbird t={t} />
        <Layer opacity={span(t, 0.5, 0.8)}>
          <Person {...kid.place} y={kid.y} lean={kid.lean} pack="rucksack" look={LOOKS.boy} face={kid.face} pose={kid.pose} />
          <Sweat t={t} x={kid.place.x + 4} y={kid.y - KID_HEIGHT - 1} show={climbing} />
        </Layer>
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
    { at: 0, label: '山が せりあがる', sound: 'pop' },
    { at: CLIMB, label: 'えんそく。山の 道を のぼる' },
    { at: TOP, label: 'てっぺん に ついて ばんざい', sound: 'pop' },
    { at: DOWN, label: 'おなじ 道を おりて もどる' },
    { at: HOME, label: 'ふもとに もどって 手を ふる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '復 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
