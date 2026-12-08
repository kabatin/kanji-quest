/*
 * 席(せき): やねの したに しきものを しいて、すわる ばしょ。ここが ぼくの せき。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … やねの うえの えんとつ
 *   2画目(一)    … やねの いちばん うえの へり(やねの 部位「广」)
 *   3画目(ノ)    … やねを ささえる ななめの はしら
 *   4〜7画目     … かべの まど。4 = うえの わく、5・6 = よこの わく(かーてんの ぼう)、7 = した の わく
 *   8〜10画目    … しきものの うえに すわる 子(10画目 は 子の からだ の まんなか)。
 *                  (8・9画目 に ぴったり あたる 物は 作らない。字の 画は <Ink> が 書く)
 *
 * ながれ
 *   やねの ある ちいさな 小屋が たつ → あつい 日、子が まるめた しきものを かかえて あるいてくる(あせ)
 *   → やねの したに 入ると すずしくて ほっとする → しきものを おいて、ひろげる
 *   → ちょこんと すわって にっこり(ここが ぼくの せき) → ほね が ひかって、絵が うすくなり、字「席」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, holdPose, LOOKS, mixPose, PALETTE, Person, personRig, posture, Sigh, Sweat, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '席'

/** くぎり の時間(秒) */
const WALK = 1.1
const STOP = 2.9
/** しきものを おく(しゃがむ) */
const SET = 3.4
const SPREAD = 3.9
const SIT = 4.8
const JOY = 5.5
const INK = 7.2
const DONE = 10.3
const DURATION = 11

/** 地面(ゆか)・子の こし の x(10画目 の 線の うえ) */
const GROUND = 95.5
const SEAT_X = 58.6
const HEIGHT = 44
/** しきもの の ゆか の うえの 高さ */
const MAT_TOP = 90
const MAT_BOTTOM = 97.5

const ROLL_COLOR = '#5fa8d9'
const MAT_COLOR = '#7cc4f2'
const MAT_EDGE = '#f2b632'
const FLOOR = '#e6c48e'
const FLOOR_LINE = '#cfa971'
const BRICK = '#c9805a'

/** 小屋: やね・はしら・かべ・まど。0〜1 秒で だんだん たつ */
function Hut({ t }: SceneProps) {
  const posts = span(t, 0.1, 0.6, backOut)
  const wall = span(t, 0.25, 0.7, easeOut)
  const roof = span(t, 0.5, 1.0, backOut)
  return (
    <>
      <Layer opacity={wall}>
        {/* うしろの かべ。左は 3画目の はしら の ななめ に そろえる */}
        <path d="M26 28 L106 28 L106 99 L7 99 L10 89 L16 81 L20 72 L23 63 L25 53 L26 43 Z" fill={PALETTE.wall} />
        {/* まど: そとの 空が 見える */}
        <rect x="45" y="39" width="22.4" height="16" fill={PALETTE.sky} />
        <circle cx="62" cy="46" r="2.6" fill={PALETTE.sun} opacity="0.9" />
        {/* ゆか */}
        <path d="M7 91 L106 91 L106 99 L7 99 Z" fill={FLOOR} />
        <path d="M8 94.5 H106 M8 97.5 H106" stroke={FLOOR_LINE} strokeWidth="0.5" fill="none" />
      </Layer>
      <Layer scale={posts} origin={[18, 89]}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={4.6} />
      </Layer>
      {/* まど の わく */}
      <Layer opacity={wall}>
        {[4, 5, 6, 7].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.wood} width={2.6} />
        ))}
      </Layer>
      {/* やね: ちょうど 2画目 の 線が いちばん うえ の へり */}
      <Layer scaleY={roof} origin={[56, 22]} opacity={Math.min(1, roof * 3)}>
        <path d="M20 25 L91 20 L98 28.5 L13 32 Z" fill={PALETTE.roof} />
        <path d="M13 32 L98 28.5 L98 30.4 L13 33.8 Z" fill="#b84f39" />
        <Bone char={CHAR} n={2} color="#b84f39" width={2.6} />
        <Bone char={CHAR} n={1} color={BRICK} width={5.4} />
      </Layer>
    </>
  )
}

/** まるめた しきもの。よこに ながい つつ(てに かかえる と とき・ゆかに おいた とき は 同じ形) */
function Roll({ x, y, grow = 1 }: { readonly x: number; readonly y: number; readonly grow?: number }) {
  if (grow <= 0) return null
  return (
    <Layer scale={grow} origin={[x, y]}>
      <rect x={x - 7.5} y={y - 3} width="15" height="6" rx="3" fill={ROLL_COLOR} />
      <ellipse cx={x + 6.6} cy={y} rx="1.8" ry="3" fill="#a9d9f4" />
      <rect x={x - 3.4} y={y - 3} width="1.4" height="6" fill={MAT_EDGE} />
      <rect x={x + 1.4} y={y - 3} width="1.4" height="6" fill={MAT_EDGE} />
    </Layer>
  )
}

/** しきもの。まんなか から りょうがわ へ ひろがる。うえの 面 が 見える ように 少し ななめ */
function Mat({ t }: SceneProps) {
  const open = span(t, SPREAD, SIT - 0.5, easeOut)
  if (open <= 0) return null
  return (
    <Layer scaleX={open} origin={[SEAT_X, MAT_BOTTOM]}>
      <path d={`M${SEAT_X - 24} ${MAT_TOP} L${SEAT_X + 24} ${MAT_TOP} L${SEAT_X + 30} ${MAT_BOTTOM} L${SEAT_X - 30} ${MAT_BOTTOM} Z`} fill={MAT_COLOR} />
      <path d={`M${SEAT_X - 30} ${MAT_BOTTOM} L${SEAT_X + 30} ${MAT_BOTTOM} L${SEAT_X + 29.4} ${MAT_BOTTOM - 1.3} L${SEAT_X - 29.4} ${MAT_BOTTOM - 1.3} Z`} fill={MAT_EDGE} />
      <path d={`M${SEAT_X - 14} ${MAT_TOP + 0.8} L${SEAT_X - 16} ${MAT_BOTTOM - 1.6} M${SEAT_X + 14} ${MAT_TOP + 0.8} L${SEAT_X + 16} ${MAT_BOTTOM - 1.6}`} stroke="#56aae6" strokeWidth="0.6" fill="none" />
    </Layer>
  )
}

type Boy = Placement & { readonly face: Expression; readonly hand: readonly [number, number] }

/** 子の 場所・かっこう・もちもの。あるく → ふりむく → しゃがんで おく → すわる */
function boyAt(t: number): Boy {
  const w = walk(t, { from: -14, to: SEAT_X, start: WALK, end: STOP, build: 'child', height: HEIGHT, step: HEIGHT * 0.36, armSwing: 8 })
  const base = { ...w, y: GROUND }
  const sideHold = holdPose(base, 'chest', 15)
  const turned = t >= STOP ? { ...base, ...turnAround(t, STOP, 'right', 'front') } : base
  const frontBase = { ...base, facing: 'front' as const, pose: {} }
  const frontHold = holdPose(frontBase, 'chest', 15)
  const squat = posture('squat', 'front')
  const sit = posture('seiza', 'front')
  // ふりむく あいだ は よこ の もち方 の まま、おわって から 正面 の もち方
  const hold = t < STOP + 0.2 ? sideHold : frontHold
  const down = span(t, SET, SET + 0.55, easeInOut)
  const up = span(t, SIT - 0.2, SIT + 0.5, easeInOut)
  let pose: PersonPose = { ...w.pose, ...hold.pose }
  if (t >= STOP) pose = hold.pose
  if (t >= SET) pose = mixPose(frontHold.pose, squat, down)
  if (t >= SIT - 0.2) pose = mixPose(squat, sit, up)
  const placed = t >= STOP + 0.2 ? { ...base, facing: 'front' as const } : turned
  const face: Expression = t < 2.0 ? 'sad' : t < SET ? 'smile' : t < SIT ? 'normal' : 'joy'
  // 手の もつ 物: ゆかに おく まで
  const lower = span(t, SET, SET + 0.5, easeIn)
  const at: readonly [number, number] = [hold.at[0] + (SEAT_X - hold.at[0]) * lower, hold.at[1] + (MAT_BOTTOM - 4.5 - hold.at[1]) * lower]
  return { ...placed, pose, face, hand: at }
}

/** 小さな 煙: えんとつ から ふわっと のぼる(すわって ほっと した あと) */
function Smoke({ t }: SceneProps) {
  const show = during(t, SIT, INK + 0.3, 0.4)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.9} fill="#c9d6e6">
      {[0, 0.5].map((offset) => {
        const p = ((t - SIT + offset) % 1) / 1
        return <circle key={offset} cx={55.5 + p * 4 + Math.sin(p * 6) * 1} cy={8 - p * 6} r={1 + p * 1.4} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const boy = boyAt(t)
  const { hand, ...person } = boy
  const head = personRig(person).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const carrying = t < SET + 0.55
  const rollGrow = t < SPREAD ? 1 : 1 - span(t, SPREAD, SPREAD + 0.6)
  // あつい 日: ひなた の あいだ だけ あせ。小屋に 入って ほっと
  const hot = during(t, WALK + 0.1, 2.3, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Hut t={t} />
        <Smoke t={t} />
        <Mat t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={LOOKS.boy} height={HEIGHT} />
          {/* まるめた しきもの は 体の まえ(てまえ)に かさねる */}
          {carrying || rollGrow > 0 ? <Roll x={hand[0]} y={hand[1]} grow={carrying ? 1 : rollGrow} /> : null}
          <Sweat t={t} x={head[0] - 9} y={head[1] - 6} show={hot} />
          <Sigh x={head[0] - 7} y={head[1] + 4} p={span(t, 2.3, 3.0, easeOut)} show={during(t, 2.3, 3.0, 0.2)} />
          <Hearts t={t} x={head[0] + 9} y={head[1] - 4} show={during(t, JOY, INK - 0.2, 0.3)} />
        </Layer>
        <SongBird t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** すわって ほっと した ころ、小鳥が とんできて やねに とまる */
function SongBird({ t }: SceneProps) {
  const arrive = span(t, SIT, SIT + 0.9, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 27} y={4 + arrive * 14.6 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.8)) * 0.7 : 0)} t={t} flying={!landed} facing="left" size={0.8} />
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'やねの ある 小屋が たつ', sound: 'pop' },
    { at: WALK, label: 'あつい 日、しきものを かかえて あるいてくる' },
    { at: 2.3, label: 'やねの したは すずしい', sound: 'pop' },
    { at: SET, label: 'しきものを おいて、ひろげる' },
    { at: SIT, label: 'すわって にっこり。ここが ぼくの せき', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '席 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
