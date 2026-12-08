/*
 * 績(せき): まいにち すこしずつ いとを つむいで、こんなに ながく なった。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(糸)   … 左がわ。毛の かたまり(わた)から ひきだされる 細い いと
 *   7〜17画目(責)  … 右がわ。ゆかに ながく のびて ゆれる いと(責 は「せき」という 音を あらわす ぶぶん)
 *   (絵は ほとんど いとの 話。字の 画と おなじ ばしょ・むきに なるのは、できあがりの だいたいの かたち だけ)
 *
 * ながれ
 *   へやの まどべで、女の子が 毛の かたまりから いとを ひく。いとは まだ すこし だけ(ためいき)
 *   → 朝から ゆうがた まで せっせと いとを ひく。夜は ぐうぐう ねむる(わたが すこし へる)
 *   → 2日め・3日め も おなじ。いとは ゆかを ぐるぐる ながく なっていく
 *   → 4日めの 朝、目を さまして ながい いとを 見て びっくり、大よろこびで りょううでを あげる
 *   → ほね が ひかって、絵が うすくなり、字「績」が のこる
 *
 * 人は Person(せいざ は posture('seiza'))。まど の 外の 昼・夕方・夜 は Room の time で かえる。
 * わた・いと は ここで 描く(わたは 手に もたせるので held)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, posture, Room, Sigh, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '績'

/** くぎり の時間(秒) */
const INK = 7.6
const DONE = 10.7
const DURATION = 11.6
/** 4日めの朝。目を さまして、ながい いとに 気づく */
const WAKE = 6.35
const CHEER = 7.0

/** いとを ひく 時間(1日め・2日め・3日め)。それぞれ の まひる ごろ */
const WORK: readonly (readonly [number, number])[] = [
  [0.45, 1.25],
  [2.45, 3.25],
  [4.45, 5.25],
]
/** 各日 に のびる いとの わりあい(あわせて 1) */
const SHARE = [0.3, 0.33, 0.37] as const
/** 昼が くりかえす 間かく(秒)と、さいしょの まひる */
const DAY = 2
const NOON = 0.7

const GIRL_X = 28
const FLOOR = 94
const ROOM_FLOOR = 80

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const THREAD = '#ee6f7e'
const THREAD_LIGHT = '#fbc3c9'
const WOOL = '#fff0e6'
const WOOL_SHADE = '#f4cfc6'

/** 空の 時間。昼(0)→夕方(1)→夜(2)→朝(0)。さいしょの まひる と 4日めの 朝は とめる */
function skyTime(t: number): number {
  const u = Math.min(Math.max(t, NOON), NOON + DAY * 3)
  return 1 - Math.cos(((u - NOON) / DAY) * Math.PI * 2)
}

/** いとを ひいて いる 勢い(0〜1)。ひく 時間の まんなか だけ 手が うごく */
function workLevel(t: number): number {
  return Math.max(...WORK.map(([from, to]) => during(t, from, to, 0.18)))
}

/** いとが どこまで のびたか(0〜1) */
function threadLength(t: number): number {
  return WORK.reduce((sum, [from, to], i) => sum + SHARE[i] * span(t, from + 0.05, to, easeInOut), 0)
}

/* ───── 人の かっこう ───── */

const SEIZA = posture('seiza', 'right')
const LAP_ARM: Limb = SEIZA.rightArm ?? { swing: 10, bend: -10 }
/** 毛の かたまり を もつ 手(左手)と、いとを ひく 右手の 行き来 */
const WOOL_HAND: Pt = [GIRL_X + 13, FLOOR - 24]
const PULL_NEAR: Pt = [GIRL_X + 14.5, FLOOR - 23]
const PULL_FAR: Pt = [GIRL_X + 22, FLOOR - 20]

function girlAt(t: number): PersonProps {
  const work = workLevel(t)
  const night = skyTime(t)
  const sleeping = night > 1.15 && t < WAKE - 0.3
  // いとを ひく: 手が はなれて、また よる(くりかえし)。よる は ひざの上
  const k = 0.5 - 0.5 * Math.cos(t * 2.4 * Math.PI * 2)
  const pull: Pt = [lerp(PULL_NEAR[0], PULL_FAR[0], k), lerp(PULL_NEAR[1], PULL_FAR[1], k)]
  const rightWork: Limb = { to: pull }
  const leftWork: Limb = { to: WOOL_HAND }
  const cheer = span(t, CHEER, CHEER + 0.4, backOut)
  const banzai = { leftArm: { swing: 130, bend: 12 }, rightArm: { swing: 138, bend: 12 } } satisfies { leftArm: Limb; rightArm: Limb }
  const rightBase = mixLimb(LAP_ARM, rightWork, work)
  const leftBase = mixLimb(SEIZA.leftArm ?? LAP_ARM, leftWork, work)
  const awake = span(t, WAKE, WAKE + 0.3)
  const bow = sleeping ? 12 : 0
  const face: PersonProps['face'] =
    t >= CHEER ? 'joy' : t >= WAKE + 0.5 ? 'surprised' : sleeping ? (night > 1.7 ? 'closed' : 'sleepy') : t < 0.4 ? 'worried' : work > 0.3 ? 'strain' : 'smile'
  return {
    x: GIRL_X,
    y: FLOOR,
    build: 'child',
    height: 44,
    facing: 'right',
    look: LOOKS.girl,
    face,
    gazeY: work > 0.3 ? 0.8 : 0,
    hairSway: wave(t, 0.8) * 2,
    opacity: span(t, 0.15, 0.3),
    pose: {
      ...SEIZA,
      rightArm: mixLimb(rightBase, banzai.rightArm, cheer),
      leftArm: mixLimb(leftBase, banzai.leftArm, cheer),
      torso: bow * (1 - awake) + work * 3,
      head: bow * (1 - awake) * 0.7 + (t >= WAKE && t < CHEER ? 8 : 0) - cheer * 18,
    },
  }
}

/* ───── 毛の かたまり(わた)。いとを ひくたびに 小さく なる ───── */

function WoolBall({ x, y, size }: { readonly x: number; readonly y: number; readonly size: number }) {
  const r = 5.2 * size
  return (
    <g>
      <circle cx={x - r * 0.35} cy={y + r * 0.2} r={r * 0.75} fill={WOOL_SHADE} />
      <circle cx={x + r * 0.45} cy={y + r * 0.15} r={r * 0.7} fill={WOOL_SHADE} />
      <circle cx={x} cy={y} r={r} fill={WOOL} />
      <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.45} fill="#ffffff" opacity={0.8} />
    </g>
  )
}

/* ───── ゆかの いと。ぐるぐる 3だん に ながく のびる ───── */

const ROW_TOP = 89.5
const ROW_GAP = 6
const ROW_LEFT = 49
const ROW_RIGHT = 98
const TURN_R = ROW_GAP / 2

/** ゆかに よこたわる いとの 道すじ(1だんめ → みぎで ターン → 2だんめ → ひだりで ターン → 3だんめ) */
function floorThread(): readonly Pt[] {
  const pts: Pt[] = []
  const row = (xFrom: number, xTo: number, y: number, phase: number) => {
    const n = Math.ceil(Math.abs(xTo - xFrom) / 2)
    for (let i = 0; i <= n; i += 1) {
      const x = lerp(xFrom, xTo, i / n)
      pts.push([x, y + Math.sin(x * 0.45 + phase) * 0.8])
    }
  }
  const turn = (cx: number, cy: number, dir: 1 | -1) => {
    for (let i = 1; i <= 6; i += 1) {
      const a = (i / 6) * Math.PI
      pts.push([cx + dir * Math.sin(a) * TURN_R, cy - Math.cos(a) * TURN_R])
    }
  }
  row(ROW_LEFT, ROW_RIGHT, ROW_TOP, 0)
  turn(ROW_RIGHT, ROW_TOP + TURN_R, 1)
  row(ROW_RIGHT, ROW_LEFT, ROW_TOP + ROW_GAP, 1.7)
  turn(ROW_LEFT, ROW_TOP + ROW_GAP + TURN_R, -1)
  row(ROW_LEFT, ROW_RIGHT, ROW_TOP + ROW_GAP * 2, 3.1)
  return pts
}

const FLOOR_THREAD = floorThread()

/** 道すじを 長さの わりあい まで 切りとる */
function takeLength(points: readonly Pt[], k: number): readonly Pt[] {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]))
  const total = lengths.reduce((a, b) => a + b, 0)
  let left = total * k
  const out: Pt[] = [points[0]]
  for (let i = 0; i < lengths.length; i += 1) {
    if (left <= 0) break
    const take = Math.min(1, left / lengths[i])
    out.push([lerp(points[i][0], points[i + 1][0], take), lerp(points[i][1], points[i + 1][1], take)])
    left -= lengths[i]
  }
  return out
}

const toPath = (pts: readonly Pt[]): string => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ')

/** 手から ゆかへ たれて、ゆかを ながく のびる いと */
function Thread({ hand, length }: { readonly hand: Pt; readonly length: number }) {
  if (length <= 0.002) return null
  const start: Pt = [ROW_LEFT, ROW_TOP]
  const drop: Pt = [lerp(hand[0], start[0], 0.55) + 1.2, lerp(hand[1], start[1], 0.62)]
  const all = takeLength([hand, drop, ...[start, ...FLOOR_THREAD]], 0.08 + 0.92 * length)
  const d = toPath(all)
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#000000" strokeWidth="1.6" opacity="0.12" transform="translate(0.5 0.8)" />
      <path d={d} stroke={THREAD} strokeWidth="1.3" />
      <path d={d} stroke={THREAD_LIGHT} strokeWidth="0.55" strokeDasharray="0.9 1.5" />
    </g>
  )
}

/** いとの さきに つく 小さな わ(おわりの しるし) */
function ThreadEnd({ length }: { readonly length: number }) {
  if (length < 0.995) return null
  const end = FLOOR_THREAD[FLOOR_THREAD.length - 1]
  return <circle cx={end[0] + 1.4} cy={end[1]} r="1.5" fill={THREAD} />
}

/* ───── おまけ ───── */

/** ぐうぐう の「z」。夜 に あたまの 上へ のぼる */
function Snore({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const night = skyTime(t)
  if (night < 1.7 || t > WAKE - 0.3) return null
  return (
    <g fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.5, 1].map((offset, i) => {
        const p = ((t + offset) % 1.5) / 1.5
        return (
          <text key={offset} x={x + p * 8} y={y - p * 12} fontSize={4 + i * 1.3 + p * 2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

/** まどの そとを とぶ 小鳥(昼だけ)。時間が たっていく しるし */
function Calendar({ t }: SceneProps) {
  // ひる を むかえた 数だけ、まるい しるし が ふえる(1日め・2日め・3日め)
  return (
    <g>
      {WORK.map(([from], i) => (
        <circle key={from} cx={8 + i * 6.5} cy="10" r="2.4" fill={PALETTE.sun} opacity={span(t, from + 0.5, from + 0.8, backOut)} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 17)
  const girl = girlAt(t)
  const rig = personRig(girl)
  const hand = rig.world.arms.right.end as Pt
  const head = rig.world.head
  const length = threadLength(t)
  const wool = 1 - 0.6 * length
  const roomPop = span(t, 0, 0.35, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // よろこんで うでを あげたら、わた と いとの はし は ひざの まえ へ おちる
  const drop = span(t, CHEER - 0.1, CHEER + 0.25, easeOut)
  const fallenWool: Pt = [GIRL_X + 14, FLOOR - 4]
  const fallenEnd: Pt = [GIRL_X + 19, FLOOR - 1.5]
  const wristLeft = rig.world.arms.left.end as Pt
  const leftHand: Pt = [lerp(wristLeft[0], fallenWool[0], drop), lerp(wristLeft[1], fallenWool[1], drop)]
  const threadStart: Pt = [lerp(hand[0], fallenEnd[0], drop), lerp(hand[1], fallenEnd[1], drop)]
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={roomPop}>
          <Room floor={ROOM_FLOOR} time={skyTime(t)} />
          <Calendar t={t} />
        </Layer>
        <Person {...girl} held={<WoolBall x={leftHand[0] + 0.5} y={leftHand[1] - 0.5} size={wool} />} />
        <Thread hand={threadStart} length={length} />
        <ThreadEnd length={length} />
        <Sigh x={head[0] - 5} y={head[1] + 4} p={span(t, 0.5, 1.0, easeOut)} show={during(t, 0.45, 1.0, 0.2)} />
        <Snore t={t} x={head[0] + 3} y={head[1] - 6} />
        <Notice x={head[0] + 2} y={head[1] - 12} r={3} show={during(t, WAKE + 0.45, CHEER, 0.1)} />
        <Hearts t={t} x={head[0] + 4} y={head[1] - 8} show={during(t, CHEER + 0.3, INK, 0.2)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'へやの まどべ。女の子が 毛の かたまりを もつ', sound: 'pop' },
    { at: WORK[0][0], label: 'いとを すこしずつ ひく' },
    { at: WORK[1][0], label: '2日め。また ひく。いとが ながく なる' },
    { at: WORK[2][0], label: '3日め。いとは ゆかを ぐるぐる' },
    { at: WAKE, label: '4日めの 朝。ながい いとに びっくり', sound: 'pop' },
    { at: CHEER, label: 'やったあ! 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '績 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
