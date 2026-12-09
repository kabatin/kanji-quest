/*
 * 創(そう): ずこうの じかん、ちょうこくとう(ほりもの の ナイフ)で 木を けずって、くらの もけいを つくる。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … もけいの やね(左と右の 屋根の すじ)。けずって できる
 *   3画目(一)  … やねの すぐ 下の よこの すじ
 *   4〜6画目   … もけいの まん中の はこ(まど)と、中の 2本の すじ
 *   7・8画目   … もけいの 左かべ(とびら の わき)
 *   9・10画目  … もけいの 下の とびら の わく
 *       (ここまでが 倉。もけいは 手もとで けずれる 大きさ なので、字より 小さく 作業台に のる)
 *   11・12画目 … 右の 道具だな(長い ぼう)。ちょうこくとう(刂)が かかっている
 *
 * ながれ
 *   教室に 子が ナイフを もって あるいてくる → 木の かたまり を 見て「どうしよう?」
 *   → 「はっ」と ひらめく → やね・かべ・とびら の じゅんに けずる(けずりくず が とぶ)
 *   → もけいが できて 大よろこび → ほね が ひかり、絵が うすくなって 字「創」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, PALETTE, Notice, Person, personRig, Question, Room, Sweat, walk, type LimbAngles, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '創'

/** くぎり の時間(秒) */
const WALK = 0.8
const ARRIVE = 2.3
/** 「はっ」と ひらめく */
const IDEA = 3.0
const CARVE = 3.5
/** 1画 ぶん けずる 時間 */
const STEP = 0.38
const CARVE_END = CARVE + STEP * 10
const JOY = CARVE_END + 0.1
const INK = 8.2
const DONE = 11.0
const DURATION = 11.6

const GROUND = 96
const CHILD_X = 63
const HEIGHT = 44
/** ナイフの ながれ(にぎり から 切っ先 まで) */
const KNIFE_LEN = 8.5

/** 作業台の 上面の たかさ。もけいは ここに のる */
const BENCH_TOP = 80
/** もけいの 大きさ: 字の 座標(倉) を この 倍率 で ちぢめて 作業台に おく */
const SCALE = 0.45
const MODEL_X = 40
const toModel = ([x, y]: readonly [number, number]): Point => [MODEL_X + (x - 12) * SCALE, BENCH_TOP - (93 - y) * SCALE]

/** けずる 画(1〜10画目)の 通り道。scene-info の 点 */
const STROKES: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[39.5, 12.8], [37.7, 19.2], [34.6, 25.3], [31, 31.1], [27, 36.6], [22.5, 41.8], [17.7, 46.6], [12.5, 51.1]],
  [[41.8, 18.9], [44.2, 20], [46.5, 21.2], [48.8, 22.6], [50.9, 24.2], [52.9, 25.9], [54.7, 27.9], [56.3, 30]],
  [[32.4, 35.1], [34.9, 35.1], [37.3, 34.7], [39.7, 34.2], [42.2, 33.8], [44.6, 33.4], [47, 33], [49.5, 32.8]],
  [[26.3, 45.2], [33.2, 45], [40.2, 44], [47.2, 43.1], [54, 43.4], [54, 50.2], [52.9, 57.2], [51.6, 64.1]],
  [[28.6, 55.3], [32, 54.9], [35.4, 54.5], [38.9, 54.1], [42.3, 53.7], [45.7, 53.4], [49.1, 53], [52.6, 52.7]],
  [[26.9, 65.4], [30.3, 64.8], [33.7, 64.3], [37.1, 63.8], [40.5, 63.4], [44, 63], [47.4, 62.7], [50.9, 62.5]],
  [[27.3, 46.2], [27.4, 53], [26.3, 60], [24.9, 66.8], [23, 73.6], [20.6, 80.2], [17.4, 86.5], [13.5, 92.3]],
  [[27.7, 76.3], [29.1, 78.4], [29.7, 81], [30.2, 83.5], [30.7, 86.1], [31.2, 88.6], [31.7, 91.2], [32.1, 93.8]],
  [[29.7, 77.2], [35.3, 76.3], [40.9, 75.4], [46.5, 74.4], [52.1, 73.6], [55.3, 76.5], [54.1, 82.1], [52.8, 87.6]],
  [[33, 91.2], [36, 90.9], [39.1, 90.5], [42.1, 90.1], [45.2, 89.7], [48.2, 89.4], [51.3, 89], [54.3, 88.8]],
]

const WOOD = '#e6b873'
const WOOD_ROOF = '#b9824f'
const GROOVE = PALETTE.soilDark
const STEEL = '#dfe6ee'

/** 点の 列の 上を p(0〜1)だけ 進んだ 場所 */
function along(points: ReadonlyArray<readonly [number, number]>, p: number): readonly [number, number] {
  const f = Math.min(Math.max(p, 0), 1) * (points.length - 1)
  const i = Math.min(Math.floor(f), points.length - 2)
  const k = f - i
  return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k]
}

/** n画目(1〜10)を どこまで けずったか(0〜1) */
function carved(t: number, n: number): number {
  const from = CARVE + (n - 1) * STEP
  return span(t, from, from + STEP * 0.8)
}

/** ナイフの 切っ先が ねらう 場所(もけい の 上)。画から 画へは すっと うつる */
function aim(t: number): Point {
  const k = Math.min(9, Math.max(0, Math.floor((t - CARVE) / STEP)))
  const u = (t - CARVE) / STEP - k
  const here = STROKES[k]
  if (u < 0.8 || k === 9) return toModel(along(here, Math.min(1, Math.max(0, u / 0.8))))
  const to = toModel(here[here.length - 1])
  const next = toModel(STROKES[k + 1][0])
  const s = easeInOut((u - 0.8) / 0.2)
  return [to[0] + (next[0] - to[0]) * s, to[1] + (next[1] - to[1]) * s]
}

/** もけいの かたち。はじめは 四角い 木の かたまり。やね・かべ の 画を けずる と、倉の かたちに なる */
const BLOCK_START: ReadonlyArray<readonly [number, number]> = [[39.5, 13], [57, 13], [57, 60], [57, 94], [12.5, 94], [12.5, 70], [12.5, 50], [12.5, 13]]
const BLOCK_END: ReadonlyArray<readonly [number, number]> = [[39.5, 13], [56.5, 31], [56.5, 60], [56.5, 94], [13, 94], [20, 70], [27, 48], [12.5, 51]]

function Model({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const right = easeOut(carved(t, 2))
  const left = easeOut(carved(t, 1))
  const wall = easeOut(carved(t, 7))
  // 点ごとに、どの画を けずった かで 形が かわる
  const k = [0, right, 0, 0, 0, wall, wall, left]
  const pts = BLOCK_START.map(([sx, sy], i) => {
    const [ex, ey] = BLOCK_END[i]
    return `${sx + (ex - sx) * k[i]},${sy + (ey - sy) * k[i]}`
  })
  const mid = (i: number) => {
    const [sx, sy] = BLOCK_START[i]
    const [ex, ey] = BLOCK_END[i]
    return `${sx + (ex - sx) * k[i]},${sy + (ey - sy) * k[i]}`
  }
  const roofLine = `${mid(0)} ${mid(1)} 56.5,46 27,47.5 ${mid(7)}`
  return (
    <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[MODEL_X + 10, BENCH_TOP]}>
      <g transform={`translate(${MODEL_X - 12 * SCALE} ${BENCH_TOP - 93 * SCALE}) scale(${SCALE})`}>
        <polygon points={pts.join(' ')} fill={WOOD} strokeLinejoin="round" />
        <polygon points={roofLine} fill={WOOD_ROOF} strokeLinejoin="round" />
        {STROKES.map((_, i) => (
          <Bone key={i} char={CHAR} n={i + 1} color={GROOVE} width={3} to={carved(t, i + 1)} />
        ))}
      </g>
    </Layer>
  )
}

/** 作業台 と 足もとに たまる けずりくず */
function Bench({ t }: SceneProps) {
  const pile = span(t, CARVE, CARVE_END)
  return (
    <>
      <ellipse cx="46" cy="97.4" rx="21" ry="2.6" fill="#000000" opacity="0.1" />
      <rect x="32" y="83" width="3.6" height="13.5" rx="0.8" fill={PALETTE.barkDark} />
      <rect x="56" y="83" width="3.6" height="13.5" rx="0.8" fill={PALETTE.barkDark} />
      <rect x="29" y={BENCH_TOP} width="34" height="4" rx="1.2" fill={PALETTE.wood} />
      <rect x="29" y={BENCH_TOP} width="34" height="1.3" rx="0.6" fill="#a9754f" />
      <ellipse cx="46" cy="97" rx={11 * pile} ry={1.8 * pile} fill={WOOD} opacity="0.95" />
      <ellipse cx="43" cy="96.5" rx={5 * pile} ry={1.2 * pile} fill="#f3d29c" />
    </>
  )
}

/** みぎの 道具だな: ながい ぼう(11・12画目)。ナイフ(ちょうこくとう)が かかっている */
function Rack() {
  return (
    <>
      <Bone char={CHAR} n={12} color={PALETTE.wood} width={3.4} />
      {/* ぼう の あし(ひとりで 立つ ための 台) */}
      <rect x="82" y="86.6" width="20" height="3.2" rx="1.4" fill={PALETTE.barkDark} />
      {[26, 44].map((y) => (
        <g key={y}>
          <path d={`M91.8 ${y} h-4.4`} stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
          <g transform={`translate(87.4 ${y})`}>
            <rect x="-1.1" y="0" width="2.2" height="5" rx="0.9" fill={PALETTE.bark} />
            <path d="M-1.1 5 H1.1 L0 13 Z" fill={STEEL} />
          </g>
        </g>
      ))}
    </>
  )
}

/** ナイフ: 手の 場所 から angle(画面の 角度。0 = 右、90 = 下)の むきに 切っ先 が 出る */
function Knife({ at, angle }: { readonly at: Point; readonly angle: number }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle})`}>
      <rect x="-3.6" y="-1.15" width="5" height="2.3" rx="1" fill={PALETTE.bark} />
      <path d={`M1.2 -1.1 H${KNIFE_LEN - 2.4} L${KNIFE_LEN} 0.7 L1.2 1.1 Z`} fill={STEEL} />
    </g>
  )
}

/** 主役の 子 の たち方 と うで */
function childAt(t: number) {
  const w = walk(t, { from: 118, to: CHILD_X, start: WALK, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 14 })
  const carrying: LimbAngles = { swing: 14, bend: 25 }
  const ready = span(t, ARRIVE + 0.2, CARVE - 0.1, easeInOut)
  const joy = span(t, JOY, JOY + 0.5, easeOut)
  const working = t >= CARVE && t < JOY
  const tip = t >= CARVE ? aim(t) : toModel(STROKES[0][0])
  const bob = working ? wave(t, 0.19) * 0.9 : 0
  const upward = Math.max(-20, Math.min(40, (62 - tip[1]) * 1.2))
  const carveAngle = 180 + upward
  const target = (a: number): Point => [tip[0] - KNIFE_LEN * Math.cos((a * Math.PI) / 180), tip[1] - KNIFE_LEN * Math.sin((a * Math.PI) / 180) + bob]
  const aimed = mixLimb(carrying, { to: target(carveAngle) }, ready)
  const arm = mixLimb(aimed, { swing: 150, bend: 20 + wave(t, 0.5) * 10 }, joy)
  const knifeAngle = mix(t, 0, 1, 100, 100) + (carveAngle - 100) * ready + (255 - (100 + (carveAngle - 100) * ready)) * joy
  const pose: PersonPose =
    t < ARRIVE
      ? { ...w.pose, rightArm: carrying }
      : { rightArm: arm, leftArm: mixLimb({ swing: 22, bend: 30 }, { swing: 140, bend: 15 }, joy), torso: 7 * ready * (1 - joy) + 0, head: t < IDEA ? -6 : 6 * ready * (1 - joy) }
  const face = t < ARRIVE + 0.1 ? 'normal' : t < IDEA ? 'worried' : t < CARVE ? 'surprised' : working ? 'strain' : 'joy'
  const hop = Math.abs(wave(t - JOY, 0.55)) * 2.2 * during(t, JOY + 0.1, INK - 0.3, 0.15)
  const props = { ...w, y: GROUND, build: 'child', height: HEIGHT, look: LOOKS.girl, face, gaze: 0, pose, lift: hop } as const
  return { props, knifeAngle }
}

function Child({ t }: SceneProps) {
  const { props, knifeAngle } = childAt(t)
  const hand = personRig(props).world.arms.right.end
  return (
    <>
      <Person {...props} />
      <Knife at={hand} angle={knifeAngle} />
    </>
  )
}

/** ナイフの 切っ先 から とぶ けずりくず */
function Chips({ t }: SceneProps) {
  if (t < CARVE || t >= CARVE_END) return null
  const { props, knifeAngle } = childAt(t)
  const hand = personRig(props).world.arms.right.end
  const a = (knifeAngle * Math.PI) / 180
  const tip: Point = [hand[0] + KNIFE_LEN * Math.cos(a), hand[1] + KNIFE_LEN * Math.sin(a)]
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const ph = (t * 3.4 + i / 4) % 1
        const x = tip[0] + (i % 2 === 0 ? -1 : 1) * (1 + i * 1.3) * ph * 2.2
        const y = tip[1] + (-5 + i) * ph + 13 * ph * ph
        return <rect key={i} x={x - 0.9} y={y - 0.6} width="1.8" height="1.2" rx="0.4" fill={i % 2 ? '#f3d29c' : WOOD_ROOF} opacity={1 - ph} transform={`rotate(${ph * 300 + i * 40} ${x} ${y})`} />
      })}
    </>
  )
}

/** かべの おくの たな に ならぶ、ほかの 子の 作品 */
function Shelf() {
  return (
    <>
      <rect x="62" y="31" width="22" height="2.4" rx="0.8" fill={PALETTE.barkDark} />
      <rect x="64" y="23" width="6" height="8" rx="0.6" fill={WOOD} />
      <path d="M63 23.4 L67 18.6 L71 23.4 Z" fill={WOOD_ROOF} />
      <circle cx="78" cy="27.4" r="3.6" fill="#e8534a" />
      <rect x="77.2" y="22" width="1.6" height="2" fill={PALETTE.leafDark} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const { props } = childAt(t)
  const head = personRig(props).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={76} window={[14, 8, 28, 20]} />
        <Shelf />
        <Rack />
        <Bench t={t} />
        <Model t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Child t={t} />
          <Chips t={t} />
          <Question x={head[0] - 4} y={head[1] - 13} show={during(t, ARRIVE + 0.3, IDEA - 0.1, 0.2)} t={t} />
          <Notice x={head[0] - 7} y={head[1] - 9} r={5} show={during(t, IDEA, CARVE + 0.1, 0.1)} />
          <Sweat t={t} x={head[0] + 6} y={head[1] - 5} show={during(t, CARVE_END - 1.1, CARVE_END, 0.2)} dir={1} />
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
    { at: 0, label: 'ずこうの じかん。木の かたまりが おいてある', sound: 'pop' },
    { at: WALK, label: '子が ちょうこくとうを もって くる' },
    { at: IDEA, label: '「くらを つくろう」と ひらめく', sound: 'pop' },
    { at: CARVE, label: 'やね・かべ・とびらを けずっていく' },
    { at: JOY, label: 'くらの もけいが できた', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '創 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
