/*
 * 磁(じしゃく): ふしぎな石を ちかづけると、じめんの くぎが ぴょん と とんで くっつき、くさの ように ふさふさ。
 *
 * ほね(画と絵の対応)
 *   石(1〜5画目)   … 子どもが もっている ふしぎな 石(字では 左がわ)
 *   兹(6〜14画目)  … 石に くっついて、くさの ように しげる くぎ(字では 右がわ)
 *   (字と ぴったり 重ならなくても、石 = 左、くぎの しげみ = 右 の ならびは そろえてある)
 *
 * ながれ
 *   小鳥が とぶ → 子どもが 石を もって あるいてくる。じめんには くぎが ころがっている
 *   → 石を ちかづけると くぎが ぷるぷる ふるえ、ぴょん と とんで 石に くっつく(びっくり)
 *   → 石が くぎで ふさふさに なって、子どもは 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「磁」が のこる
 */
import { during, easeIn, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, Notice, Person, personRig, Question, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '磁'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 3.3
/** くぎが ふるえはじめる */
const SHAKE = 3.6
/** くぎが とびはじめる(いちばん早い もの) */
const PULL = 4.3
const STUCK = 5.8
const INK = 7.6
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const CHILD_HEIGHT = 44
/** 石の はば(手に もつ 大きさ) */
const STONE_W = 14

/** くぎの いろ */
const NAIL = { shaft: '#8f99a6', shine: '#d3dae3', head: '#6b7480' } as const
const STONE = { body: '#6c7488', light: '#a3abc0', dark: '#4f5668', halo: '#ffe58a' } as const

/** 地面に ころがる くぎの はじめの 場所(x, y, むき) */
const LYING: readonly (readonly [number, number, number])[] = [
  [62, 95, 8],
  [68, 97.4, -6],
  [74, 94.8, 4],
  [79, 97.6, -10],
  [84, 95.2, 7],
  [89, 97.2, -4],
  [94, 95, 9],
  [66, 99, 5],
  [72, 99.2, -8],
  [82, 99, 6],
  [88, 99.4, -5],
  [58, 97.8, -3],
]
/** くぎが 石に くっつく むき(石の まんなか から、度。0 = 右、-90 = 上)。子どもの 顔の ほうへは のばさない */
const FAN: readonly number[] = [-96, -80, -66, -52, -38, -25, -12, 2, 15, 28, 40, 52]
/** くぎの ながさ */
const NAIL_LEN = 12
/** 石の まんなか から くぎの おしり(あたま)までの きょり */
const STICK_R = 6.5
/** とびはじめる じゅんばん(くぎ ごとに ばらばら) */
const ORDER: readonly number[] = [3, 8, 0, 6, 10, 2, 11, 5, 9, 1, 7, 4]

/** くぎ 1ぽん。まんなか が (0,0)、あたま は 左(-)、とがった さき は 右(+) */
function Nail({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  const h = NAIL_LEN / 2
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)})`}>
      <path d={`M${-h + 0.6} -0.55 L${h - 1.6} -0.55 L${h} 0 L${h - 1.6} 0.55 L${-h + 0.6} 0.55 Z`} fill={NAIL.shaft} />
      <path d={`M${-h + 1} -0.3 L${h - 2} -0.3`} stroke={NAIL.shine} strokeWidth="0.35" strokeLinecap="round" fill="none" />
      <rect x={-h - 0.2} y="-1.35" width="1.6" height="2.7" rx="0.7" fill={NAIL.head} />
    </g>
  )
}

/** くぎ i の いま の 場所と むき。stone = 石の まんなか */
function nailAt(i: number, t: number, stone: readonly [number, number]) {
  const [lx, ly, lr] = LYING[i]
  const a = FAN[i]
  const rad = (a * Math.PI) / 180
  const goalX = stone[0] + Math.cos(rad) * (STICK_R + NAIL_LEN / 2)
  const goalY = stone[1] + Math.sin(rad) * (STICK_R + NAIL_LEN / 2)
  const start = PULL + ORDER[i] * 0.07
  const fly = span(t, start, start + 0.75, easeIn)
  // 石が ちかづくと、まず ぷるぷる ふるえて、ちょっと うく
  const shake = span(t, SHAKE + ORDER[i] * 0.03, start, easeOut)
  const tremble = (1 - fly) * shake * wave(t * 1.0 + i * 0.37, 0.11) * 12
  const rise = (1 - fly) * shake * 2.2
  const arc = Math.sin(fly * Math.PI) * 9
  // うえむきに ねころがる くぎ(さき は 右)を、石から そとへ のびる むき へ まわす
  const restAngle = a < -45 ? lr - 360 : lr
  const angle = restAngle + (a - restAngle) * fly + tremble
  return {
    x: lx + (goalX - lx) * fly,
    y: ly + (goalY - ly) * fly - rise - arc,
    angle,
    landed: fly >= 1,
  }
}

/** 手に もつ 石。まんなか が (x, y) */
function Stone({ x, y, glow, pulse }: { readonly x: number; readonly y: number; readonly glow: number; readonly pulse: number }) {
  const w = STONE_W / 2
  return (
    <g>
      <circle cx={x} cy={y} r={w + 3.5 + pulse * 1.6} fill={STONE.halo} opacity={glow * 0.5} />
      <path
        d={`M${x - w} ${y + 1.6} Q${x - w - 0.4} ${y - 3.4} ${x - 2.4} ${y - 4.6} Q${x + 1.6} ${y - 5.8} ${x + w - 1.4} ${y - 3} Q${x + w + 0.6} ${y} ${x + w - 0.6} ${y + 2.6} Q${x} ${y + 5.2} ${x - w} ${y + 1.6} Z`}
        fill={STONE.body}
      />
      <path d={`M${x - w + 1.2} ${y - 0.4} Q${x - w + 1.6} ${y - 3} ${x - 2} ${y - 3.8} Q${x} ${y - 4.2} ${x + 1} ${y - 3.4} Q${x - 2} ${y - 2.4} ${x - w + 1.2} ${y - 0.4} Z`} fill={STONE.light} />
      <path d={`M${x - w + 0.6} ${y + 2} Q${x} ${y + 3.6} ${x + w - 0.8} ${y + 2.2} Q${x} ${y + 5.2} ${x - w + 0.6} ${y + 2} Z`} fill={STONE.dark} />
    </g>
  )
}

/** 子ども の 場所と かっこう(石を もって あるき、とまる) */
function childAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'joy' | 'smile' } {
  const w = walk(t, { from: -16, to: 38, start: WALK_FROM, end: WALK_TO, build: 'child', height: CHILD_HEIGHT, armSwing: 6 })
  const base = { ...w, y: GROUND }
  const hold = holdPose(base, 'chest', STONE_W)
  const cheer = span(t, STUCK, STUCK + 0.5)
  const pose: PersonPose = { ...w.pose, ...hold.pose, head: t > PULL && t < STUCK ? -5 : t >= STUCK ? -2 : 2 }
  const face = t < SHAKE ? (t < WALK_FROM + 1 ? 'smile' : 'normal') : t < STUCK ? 'surprised' : 'joy'
  return { ...base, pose: { ...pose, torso: cheer * -3 }, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const child = childAt(t)
  const placement: Placement = child
  const hold = holdPose({ ...placement, pose: undefined }, 'chest', STONE_W)
  const stone: readonly [number, number] = hold.at
  const head = personRig(child).world.head
  const glow = during(t, SHAKE - 0.2, STUCK + 0.6, 0.5)
  const pulse = wave(t, 0.5)
  // くっついた あと、くぎ ぜんぶ が すこし ゆれる
  const settle = span(t, STUCK, STUCK + 0.3) * wave(t, 0.45) * 1.6
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bird x={118 - span(t, 0, 3.4) * 140} y={14 + Math.sin(t * 2.2) * 3} t={t} flying facing="left" />
        {LYING.map((_, i) => {
          const n = nailAt(i, t, stone)
          return n.landed ? null : <Nail key={i} x={n.x} y={n.y} angle={n.angle} />
        })}
        <Person
          {...child}
          face={child.face}
          look={LOOKS.boy}
          held={<Stone x={stone[0]} y={stone[1]} glow={glow} pulse={pulse} />}
        />
        <Layer rotate={settle} origin={stone}>
          {LYING.map((_, i) => {
            const n = nailAt(i, t, stone)
            return n.landed ? <Nail key={i} x={n.x} y={n.y} angle={n.angle} /> : null
          })}
        </Layer>
        <Question x={head[0] + 6} y={head[1] - 9} show={during(t, WALK_TO - 0.2, SHAKE + 0.3, 0.2)} t={t} />
        <Notice x={head[0]} y={head[1]} r={9} show={during(t, SHAKE + 0.4, PULL + 0.6, 0.15)} dir={1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '地面に くぎが ころがっている', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが ふしぎな石を もって くる' },
    { at: SHAKE, label: '石を ちかづけると、くぎが ふるえる', sound: 'pop' },
    { at: PULL, label: 'くぎが とんで、石に くっつく', sound: 'pop' },
    { at: STUCK, label: 'くさの ように ふさふさ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '磁 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
