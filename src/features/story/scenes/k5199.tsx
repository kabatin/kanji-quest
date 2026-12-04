/*
 * 写(うつす): いえの 中で、子どもが おてほんの 字を ノートに うつす。
 *
 * ほね(画と絵の対応)
 *   1・2画目(冖) … いえの やね(1画目は 左の かべの はしら、2画目は やねの むね)
 *   3画目(一)    … ひたいの あたり、おてほんを 見る 目の 高さ(かべの おてほんの 左がわ)
 *   4画目        … 子どもの どう と、まえの つくえ の ふち(まるく まがって 下へ)
 *   5画目(一)    … 子どもの まえの つくえ(ノートを おく いた)
 *   (3〜5画目は「だいたい 同じ 場所・同じ 向き」。人の 体は ゆがめず、字の 近くに 重なる)
 *
 * ながれ
 *   いえが できる(はしら → やね)→ かべに おてほんの 紙が はられる
 *   → 子どもが あるいてきて、いすに すわる(まだ 何を かくか わからなくて こまった 顔)
 *   → おてほんを 見る → ノートを 見て かく → また おてほんを 見る(くりかえし)
 *   → 3つの しるしを ぜんぶ うつして、そっくり! と 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「写」が のこる
 *
 * 人は Person。あるきは walk、すわるのは posture('sitChair')、ふりむきは turnAround。
 * 家は Hall。つくえは Desk を 子どもの held に わたし、手は { to, depth } で まえへ のばす。
 * おてほんの しるし と ノートの しるし は 同じ 形(うつす = そっくり かく)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Chair, Desk, deskHeight, Hall, LOOKS, mixLimb, mixPose, Person, personRig, posture, Sweat, Tool, TiledRoof, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '写'

/** くぎり の時間(秒) */
const ARRIVE = 1.1
const TURN = 2.9
const SIT = 3.25
/** おてほんを 見る → ノートに かく を 3回 くりかえす */
const LOOK_FROM = 3.9
const WRITE_FROM = 4.5
const WRITE_TO = 7.2
const CHEER = 7.5
const INK = 8.0
const DONE = 11.2
const DURATION = 12

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const FLOOR = 96
const KID_X = 54.5
const KID_HEIGHT = 60
const DESK_Y = FLOOR - deskHeight('child', KID_HEIGHT)
const DESK_TOP = 6
const REACH = 9

/* ───── 絵の 大きさ ───── */
const HALL_WIDTH = 78
const ROOF_Y = 30

/* ───── おてほん(かべの 紙)と ノート。しるし は 0〜1 の 小さな わく の 中 で 書く ───── */
const SHEET = { x: 73, y: 36, w: 18, h: 15 } as const
const NOTE = { x: 42, y: DESK_Y - 5.6, w: 17, h: 5 } as const

/** うつす 3つ の しるし(横の 線 → たての ぼう → まるい まがり)。1つが 点の れつ */
const MARKS: readonly (readonly Pt[])[] = [
  [[0.12, 0.28], [0.5, 0.2], [0.88, 0.26]],
  [[0.52, 0.2], [0.5, 0.55], [0.46, 0.9]],
  [[0.14, 0.62], [0.35, 0.82], [0.62, 0.78], [0.88, 0.58]],
]
/** しるし 1つ に かける 時間 と、つぎの しるしへ 手を うごかす 時間 */
const MARK_TIME = (WRITE_TO - WRITE_FROM) / MARKS.length
const MARK_DRAW = MARK_TIME * 0.7

const inBox = (box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }, p: Pt): Pt => [box.x + p[0] * box.w, box.y + p[1] * box.h]

/** 点の れつ を たどって、どこまで(0〜1)かいた かの 点 と、そこまで の 線 */
function along(points: readonly Pt[], k: number): { readonly tip: Pt; readonly path: readonly Pt[] } {
  const segs = points.length - 1
  const f = Math.min(1, Math.max(0, k)) * segs
  const i = Math.min(segs - 1, Math.floor(f))
  const r = f - i
  const tip: Pt = [lerp(points[i][0], points[i + 1][0], r), lerp(points[i][1], points[i + 1][1], r)]
  return { tip, path: [...points.slice(0, i + 1), tip] }
}

const toD = (box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }, pts: readonly Pt[]): string =>
  pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${inBox(box, p).map((n) => n.toFixed(2)).join(' ')}`).join(' ')

/** ノートに うつし おえた しるし(何こ か)と、いま かいている しるし の 点。つぎへ うつる あいだは 手を うかせる */
function penAt(t: number): { readonly done: number; readonly partial: readonly Pt[]; readonly tip: Pt; readonly down: boolean } {
  const k = Math.min(MARKS.length - 1, Math.max(0, Math.floor((t - WRITE_FROM) / MARK_TIME)))
  const local = t - WRITE_FROM - k * MARK_TIME
  const mark = MARKS[k]
  const first = mark[0]
  if (t < WRITE_FROM) return { done: 0, partial: [], tip: inBox(NOTE, first), down: false }
  if (t >= WRITE_TO) return { done: MARKS.length, partial: [], tip: inBox(NOTE, MARKS[MARKS.length - 1][MARKS[MARKS.length - 1].length - 1]), down: false }
  if (local >= MARK_DRAW) {
    // かきおわって、つぎの しるし の はじめ へ 手が うつる
    const end = mark[mark.length - 1]
    const next = MARKS[Math.min(MARKS.length - 1, k + 1)][0]
    const m = span(t, WRITE_FROM + k * MARK_TIME + MARK_DRAW, WRITE_FROM + (k + 1) * MARK_TIME, easeInOut)
    const tip: Pt = [lerp(end[0], next[0], m), lerp(end[1], next[1], m) - Math.sin(m * Math.PI) * 0.35]
    return { done: k + 1, partial: [], tip: inBox(NOTE, tip), down: false }
  }
  const d = along(mark, local / MARK_DRAW)
  return { done: k, partial: d.path, tip: inBox(NOTE, d.tip), down: true }
}

/** おてほん を 見ている ときか(うつす まえ と、しるし と しるし の あいだ) */
function lookingAtSheet(t: number): boolean {
  if (t >= LOOK_FROM && t < WRITE_FROM) return true
  if (t < WRITE_FROM || t >= WRITE_TO) return false
  const local = (t - WRITE_FROM) % MARK_TIME
  return local >= MARK_DRAW
}

/* ───── いえ ───── */

function House({ t }: SceneProps) {
  // はしら・かべ が 下から たちあがり、さいごに やね が 上から おりてきて、とん と のる
  const posts = span(t, 0, 0.5, backOut)
  const roofDrop = mix(t, 0.3, 0.8, -22, 0, backOut)
  return (
    <>
      <Layer scaleY={posts} origin={[54.5, 107.6]}>
        <Hall x={54.5} width={HALL_WIDTH} top={ROOF_Y} floor={82} front={106} roof={false} />
      </Layer>
      <Layer y={roofDrop} opacity={span(t, 0.3, 0.5)}>
        <TiledRoof x={54.5} y={ROOF_Y + 0.8} width={HALL_WIDTH + 4} height={14} />
      </Layer>
    </>
  )
}

/** かべに はった おてほんの 紙。ぽん と はられる */
function Model({ t }: SceneProps) {
  const pop = span(t, 0.7, 1.05, backOut)
  const seen = during(t, LOOK_FROM, WRITE_FROM, 0.15)
  return (
    <Layer scale={pop} origin={[SHEET.x + SHEET.w / 2, SHEET.y + SHEET.h / 2]}>
      <rect x={SHEET.x - 1.2} y={SHEET.y - 1.2} width={SHEET.w + 2.4} height={SHEET.h + 2.4} rx="1" fill="#c9a06c" />
      <rect x={SHEET.x} y={SHEET.y} width={SHEET.w} height={SHEET.h} rx="0.6" fill="#fffdf4" />
      {MARKS.map((m, i) => (
        <path key={i} d={toD(SHEET, m)} fill="none" stroke="#2b2b2b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {/* 子どもが 見ている あいだ、紙が ほんのり ひかる */}
      <rect x={SHEET.x - 1.2} y={SHEET.y - 1.2} width={SHEET.w + 2.4} height={SHEET.h + 2.4} rx="1" fill="#fff3a8" opacity={0.35 * seen} />
      <circle cx={SHEET.x + SHEET.w / 2} cy={SHEET.y - 1.6} r="1" fill="#e5463b" />
    </Layer>
  )
}

/** 小鳥: やねの むね に とまり、子どもが できあがると ちゅん と とぶ */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.4, 2.2, easeOut)
  const leave = span(t, CHEER + 0.1, CHEER + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Pt = [84, ROOF_Y - 11.5]
  const x = arrive < 1 ? lerp(120, perch[0], arrive) : lerp(perch[0], 122, leave)
  const y = arrive < 1 ? lerp(4, perch[1], arrive) - Math.sin(arrive * Math.PI) * 5 : lerp(perch[1], -4, leave)
  const flying = arrive < 1 || leave > 0
  const hop = flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.8
  return <Bird x={x} y={y - hop} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} />
}

/* ───── 子ども ───── */

const SIT_POSE = posture('sitChair', 'front')

/** 子どもの 場所と かっこう。あるいてきて、むきを かえ、いすに すわり、おてほんを 見ながら うつす */
function kidAt(t: number, tip: Pt, writing: boolean): PersonProps {
  const walking = walk(t, { from: 26, to: KID_X, start: ARRIVE, end: TURN - 0.05, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'front')
  const sit = mixPose(posture('stand', 'front'), SIT_POSE, span(t, SIT, SIT + 0.45, easeInOut))
  const lap = SIT_POSE.rightArm ?? { swing: 4, bend: 8 }
  const grip: Limb = { to: [tip[0] - 0.6, tip[1] - 3.6], depth: REACH }
  const rightArm = mixLimb(lap, grip, span(t, SIT + 0.5, WRITE_FROM - 0.1, easeInOut))
  // できた! 左手を 上へ(あたまの よこ まで)
  const cheer = span(t, CHEER, CHEER + 0.45, easeOut)
  const leftArm = mixLimb(SIT_POSE.leftArm ?? lap, { swing: 150, bend: 20 + wave(t, 0.45) * 8 }, cheer)
  const looking = lookingAtSheet(t)
  const stuck = t >= SIT + 0.3 && t < LOOK_FROM
  const face = t >= CHEER ? 'joy' : stuck ? 'worried' : writing ? 'normal' : t >= LOOK_FROM ? 'normal' : 'smile'
  // 目線: おてほん(画面の 右)と ノート(下)を いったりきたり
  const gaze = looking || (t >= LOOK_FROM - 0.5 && t < LOOK_FROM) ? 1 : t >= CHEER ? 0.4 : 0
  const gazeY = writing || (t >= WRITE_FROM && !looking && t < CHEER) ? 1 : 0
  return {
    ...walking,
    ...turn,
    y: FLOOR,
    look: LOOKS.girl,
    face,
    gaze,
    gazeY,
    lift: Math.sin(cheer * Math.PI) * 1.2,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + (t >= CHEER ? wave(t, 0.36) * 8 * cheer : 0),
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.1),
    pose: t < SIT ? walking.pose : { ...sit, rightArm, leftArm, head: looking ? -4 : writing ? 8 : 0, torso: writing ? 3 : 0 },
  }
}

/** つくえ の 上: ノート と、うつした しるし。子どもの held に わたす(体の まえ、うでの おく) */
function Table({ t, pen, pencilOnDesk }: { readonly t: number; readonly pen: ReturnType<typeof penAt>; readonly pencilOnDesk: boolean }) {
  const pop = span(t, SIT + 0.3, SIT + 0.6, backOut)
  return (
    <Layer scale={pop} origin={[KID_X, FLOOR]}>
      <Desk x={KID_X} y={FLOOR} width={34} height={FLOOR - DESK_Y} top={DESK_TOP} />
      <path d={`M${NOTE.x} ${NOTE.y + NOTE.h} L${NOTE.x + 1.2} ${NOTE.y} H${NOTE.x + NOTE.w + 1.2} L${NOTE.x + NOTE.w} ${NOTE.y + NOTE.h} Z`} fill="#fffdf4" stroke="#c9a06c" strokeWidth="0.4" />
      {MARKS.slice(0, pen.done).map((m, i) => (
        <path key={i} d={toD(NOTE, m)} fill="none" stroke="#2b2b2b" strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {pen.partial.length > 1 && <path d={toD(NOTE, pen.partial)} fill="none" stroke="#2b2b2b" strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round" />}
      {pencilOnDesk && <Tool kind="pencil" end={[NOTE.x + NOTE.w + 5, NOTE.y + 2]} tip={[NOTE.x + NOTE.w + 1, NOTE.y + 2.8]} />}
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const pen = penAt(t)
  const writing = pen.down
  const kid = kidAt(t, pen.tip, writing)
  const head = personRig(kid).world.head
  const holding = t >= WRITE_FROM - 0.2 && t < CHEER + 0.3
  const seat = { x: KID_X, y: FLOOR, facing: 'front', build: 'child', height: KID_HEIGHT, pose: SIT_POSE } as const
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const child = (
    <Person
      {...kid}
      tools={holding ? { right: { kind: 'pencil', tip: pen.tip } } : undefined}
      held={<Table t={t} pen={pen} pencilOnDesk={!holding} />}
    />
  )
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={107} clouds={[[16, 10, 0.7]]} tufts={[6, 102]} />
        <House t={t} />
        <Model t={t} />
        <Layer opacity={span(t, 0.6, 0.9)}>
          <Chair {...seat} />
        </Layer>
        {child}
        <Sweat t={t} x={head[0] + 9} y={head[1] - 5} show={during(t, SIT + 0.3, LOOK_FROM + 0.2, 0.2)} />
        <Songbird t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'いえが できる。かべに おてほん', sound: 'pop' },
    { at: ARRIVE, label: '子どもが あるいてきて、いすに すわる' },
    { at: LOOK_FROM, label: 'おてほんを 見る' },
    { at: WRITE_FROM, label: 'ノートに おなじ 字を うつす', sound: 'stroke' },
    { at: CHEER, label: 'そっくり! できた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '写 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
