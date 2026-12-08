/*
 * 織(おる): おばあちゃんが はたで、いとを とおして カタン トン と 布を おる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目   … かべの くぎ から さがる、あかい いとの たば の ねもと(ひもの わっか)
 *   4〜6画目   … いとの たば の 下の ほう(まんなかと、左右に ひろがる 糸の ふさ)
 *   7画目      … てんじょう から はたを つるす ひも
 *   8画目      … はたの 上の よこぼう
 *   9・10画目  … よこぼう から 下の はり(ほぐし)へ おりる 2本の ひも
 *   11画目     … 下の はり(たて糸を はる よこの ぼう)
 *   12〜15画目 … おりあがった 布(ふちと、2本の しましま)
 *   16画目     … しなる 竹の ささえ(うえから しなって ゆかへ)
 *   17画目     … 竹から ゆかへ はる ささえの なわ
 *   18画目     … 竹に むすんだ あかい かざりひも
 *
 * ながれ
 *   はたが できる(いとの たば を つるした へや)
 *   → おばあちゃんが あるいてきて、はたの まえに すわる(たて糸だけで、まだ 布が ない)
 *   → ひとを とおして、カタン と うちこむ(よこ糸が 1本ずつ ふえて、布が 下へ のびる)
 *   → 4回 くりかえして、おりあがった 布に にっこり
 *   → ほね が ひかって、絵が うすくなり、字「織」が のこる
 *
 * 人は Person(あるきは walk、すわるのは posture('seiza'))。
 * はた・ひとの たば・布・ひと(shuttle)・竹 は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, mixPose, Chair, Person, posture, Room, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '織'

/** くぎり の時間(秒) */
const BUILT = 1.0
const ARRIVE = 1.0
const SIT = 2.5
const WEAVE = 3.5
const CYCLE = 1.0
const TURNS = 4
const WEAVE_END = WEAVE + CYCLE * TURNS
const INK = 8.3
const DONE = 11.2
const DURATION = 12

const FLOOR = 96
/** おばあちゃんの こし の x(はたの 右がわ の いすに すわる) */
const SEAT_X = 82
const HEIGHT = 54

/* ───── いろ ───── */
const THREAD = '#e5463b'
const THREAD_DARK = '#c13a4a'
const THREAD_GOLD = '#f2a93b'
const BAMBOO = '#8aa65a'
const BAMBOO_NODE = '#6d8a45'
const ROPE = '#c9a66b'
const BEAM = '#9a6a43'
const CLOTH = '#f6d9c0'
const CLOTH_EDGE = '#e0b894'

/* ───── はたの ばしょ ───── */
const CLOTH_LEFT = 46
const CLOTH_RIGHT = 66
const CLOTH_TOP = 60
/** 布が のびきったときの ながさ(12〜15画目の はこ) */
const CLOTH_LENGTH = 29
const BEAM_Y = 47.4
/** ひと(よこ糸の ふね)の とおる たかさ と、りょうはし */
const ROW_Y = 57.4
const END_NEAR = 64.5
const END_FAR = 55
/** 手の ふだんの いち(右はしで ひとを うけとる) */
const HAND_REST: readonly [number, number] = [66.5, 57.4]
/** しましま が できた ときの 進み具合(布の 下から 数える。12〜15画目の 2本) */
const STRIPES: readonly number[] = [0.14, 0.59]

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** カタン と うちこむ しゅんかん(その 回の 0.55) */
const beatAt = (c: number): number => WEAVE + c * CYCLE + 0.55

/** 布が どこまで のびたか(0〜1)。1回 うちこむたび 4ぶんの1 */
function clothProgress(t: number): number {
  let sum = 0
  for (let c = 0; c < TURNS; c += 1) sum += easeOut(span(t, beatAt(c) - 0.1, beatAt(c) + 0.15)) / TURNS
  return sum
}

/* ───── はた(1回きり の 物。ぜんぶ 描きなおさず 時間で 出る) ───── */

function Loom({ t }: SceneProps) {
  const build = span(t, 0, BUILT, backOut)
  const cloth = clothProgress(t)
  const sway = wave(t, 3.2)
  return (
    <>
      {/* 竹の ささえ と なわ(16・17画目) */}
      <Layer scale={build} origin={[85, FLOOR]}>
        <Bone char={CHAR} n={16} color={BAMBOO} width={3.6} />
        <Bone char={CHAR} n={16} color={BAMBOO_NODE} width={0.7} from={0.2} to={0.23} />
        <Bone char={CHAR} n={16} color={BAMBOO_NODE} width={0.7} from={0.45} to={0.48} />
        <Bone char={CHAR} n={16} color={BAMBOO_NODE} width={0.7} from={0.7} to={0.73} />
        <Bone char={CHAR} n={17} color={ROPE} width={1.3} />
        <path d="M74 18 Q79 18 84 22.3" fill="none" stroke={ROPE} strokeWidth="0.6" strokeLinecap="round" />
        <Layer rotate={sway * 3} origin={[84, 22.3]}>
          <Bone char={CHAR} n={18} color={THREAD} width={2} />
        </Layer>
      </Layer>
      {/* てんじょう から つるす ひも・よこぼう・はり(7〜11画目) */}
      <Layer scaleY={build} origin={[54, 12]}>
        <circle cx="53.9" cy="12.6" r="1.3" fill={BEAM} />
        <Bone char={CHAR} n={7} color={ROPE} width={1.1} />
        <Bone char={CHAR} n={8} color={BEAM} width={2.2} />
        <Bone char={CHAR} n={9} color={ROPE} width={0.9} />
        <Bone char={CHAR} n={10} color={ROPE} width={0.9} />
        <Bone char={CHAR} n={11} color={BEAM} width={3} />
      </Layer>
      {/* たて糸(はり から 布 まで)。ぜんぶ ならんで、ぴんと はる */}
      <g opacity={span(t, 0.5, 1.0)} stroke="#b08a62" strokeWidth="0.55">
        {Array.from({ length: 6 }, (_, i) => {
          const x = CLOTH_LEFT + 1.6 + i * 3.7
          return <path key={x} d={`M${x} ${BEAM_Y + 1.5} V${CLOTH_TOP + CLOTH_LENGTH * cloth}`} />
        })}
      </g>
      <WovenCloth t={t} progress={cloth} />
    </>
  )
}

/** 織りあがった 布。上から 新しい よこ糸が ふえて、ふるい ところが 下へ おりる(12〜15画目) */
function WovenCloth({ t, progress }: { readonly t: number; readonly progress: number }) {
  const length = CLOTH_LENGTH * progress
  if (length <= 0.2) return null
  const width = CLOTH_RIGHT - CLOTH_LEFT
  return (
    <g>
      <rect x={CLOTH_LEFT} y={CLOTH_TOP} width={width} height={length} rx="0.8" fill={CLOTH} stroke={CLOTH_EDGE} strokeWidth="0.5" />
      {/* たて糸が すけて 見える すじ */}
      <g stroke={CLOTH_EDGE} strokeWidth="0.3" opacity="0.8">
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} d={`M${CLOTH_LEFT + 3.3 + i * 3.7} ${CLOTH_TOP + 0.5} V${CLOTH_TOP + length - 0.5}`} />
        ))}
      </g>
      {/* しましま: できた ときの 位置から 布と いっしょに 下へ おりる */}
      {STRIPES.map((q, i) => {
        const y = CLOTH_TOP + (progress - (1 - q)) * CLOTH_LENGTH
        if (y <= CLOTH_TOP + 0.4 || y >= CLOTH_TOP + length) return null
        return <rect key={q} x={CLOTH_LEFT} y={y - 0.7} width={width} height={1.4} fill={i === 0 ? THREAD_DARK : THREAD} />
      })}
      {/* おりあがりの ひかり */}
      <rect x={CLOTH_LEFT} y={CLOTH_TOP} width={width} height={length} rx="0.8" fill="#ffffff" opacity={0.25 * during(t, WEAVE_END, WEAVE_END + 0.9, 0.25)} />
    </g>
  )
}

/** かべの くぎ から さがる あかい いとの たば(1〜6画目) */
function ThreadBundle({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.8, backOut)
  const swing = wave(t, 2.6) * 1.6
  return (
    <>
      <circle cx="27.4" cy="15.4" r="1.8" fill={BEAM} />
      <Layer scale={pop} rotate={swing} origin={[27.4, 17]}>
        <Bone char={CHAR} n={1} color={THREAD} width={2.4} />
        <Bone char={CHAR} n={2} color={THREAD_DARK} width={2.4} />
        <Bone char={CHAR} n={3} color={THREAD_GOLD} width={2} />
        <Bone char={CHAR} n={4} color={THREAD} width={2.2} />
        <Bone char={CHAR} n={5} color={THREAD_DARK} width={2} />
        <Bone char={CHAR} n={6} color={THREAD} width={2} />
      </Layer>
    </>
  )
}

/* ───── ひと(よこ糸を とおす ふね)と、手の うごき ───── */

type Weave = {
  /** ひとの まんなかの x */
  readonly shuttleX: number
  /** 手の いち */
  readonly hand: readonly [number, number]
  /** この 回の はじめの はし と おわりの はし */
  readonly fromX: number
  readonly throwing: number
  readonly beat: number
  readonly active: boolean
}

function weaveAt(t: number): Weave {
  const raw = (t - WEAVE) / CYCLE
  const c = Math.min(TURNS - 1, Math.max(0, Math.floor(raw)))
  const p = raw >= TURNS ? 1 : Math.max(0, raw - c)
  const evenTurn = c % 2 === 0
  const fromX = evenTurn ? END_NEAR : END_FAR
  const toX = evenTurn ? END_FAR : END_NEAR
  const throwing = easeInOut(span(p, 0, 0.4))
  const shuttleX = t < WEAVE ? END_NEAR : lerp(fromX, toX, throwing)
  // うちこみ: 手が 布の ほうへ すっと 下りて もどる
  const dip = Math.sin(span(p, 0.4, 0.75) * Math.PI)
  const push = evenTurn ? lerp(66.5, 62, throwing) : 66.5
  const handX = lerp(push, 64, dip)
  const handY = ROW_Y + dip * 4.5
  const active = t >= WEAVE && t < WEAVE_END
  return { shuttleX, hand: [handX, handY], fromX, throwing: t < WEAVE || !active ? 0 : throwing, beat: active ? dip : 0, active }
}

function Shuttle({ x, y }: { readonly x: number; readonly y: number }) {
  // ふねの かたち の 木の ひと。まんなかに いとまき
  return (
    <g>
      <path d={`M${x - 4.8} ${y} Q${x - 2.5} ${y - 1.5} ${x + 4.8} ${y} Q${x - 2.5} ${y + 1.5} ${x - 4.8} ${y} Z`} fill={BEAM} />
      <rect x={x - 1.8} y={y - 0.7} width="3.6" height="1.4" rx="0.6" fill={THREAD} />
    </g>
  )
}

/** カタン と うつ しゅんかん の 小さな すじ */
function BeatMarks({ t }: SceneProps) {
  const marks = Array.from({ length: TURNS }, (_, c) => during(t, beatAt(c) - 0.05, beatAt(c) + 0.3, 0.08))
  const show = Math.max(...marks)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="0.8" strokeLinecap="round">
      <path d="M44 62 l-3.4 -1.4 M44 66 l-3.8 0.2 M44 70 l-3.4 1.6" fill="none" />
      <path d="M68 62 l3.4 -1.4 M68 66 l3.8 0.2" fill="none" />
    </g>
  )
}

/* ───── おばあちゃん ───── */

const SEIZA = posture('sitChair', 'left')

function grandmaAt(t: number, weave: Weave): PersonProps {
  const walking = walk(t, { from: SEAT_X + 52, to: SEAT_X, start: ARRIVE, end: SIT - 0.05, build: 'elder', height: HEIGHT, armSwing: 14 })
  const sit = mixPose(posture('stand', 'left'), SEIZA, span(t, SIT, SIT + 0.5, easeInOut))
  const lap: Limb = SEIZA.rightArm ?? { swing: 12, bend: 50 }
  const farLap: Limb = SEIZA.leftArm ?? { swing: 12, bend: 50 }
  // 手: ひざ → たて糸を さわる → ひとを とおす → 布を なでる → ひざ
  const touch: Limb = { to: [HAND_REST[0] - 1, 58] }
  const pat: Limb = { to: [64, 70] }
  const weaving: Limb = { to: weave.hand }
  const right: Limb =
    t < WEAVE - 0.5
      ? mixLimb(lap, touch, span(t, SIT + 0.4, SIT + 0.9, easeInOut))
      : t < WEAVE_END + 0.2
        ? mixLimb(touch, weaving, span(t, WEAVE - 0.5, WEAVE - 0.05, easeInOut))
        : mixLimb(weaving, pat, span(t, WEAVE_END + 0.2, WEAVE_END + 0.7, easeInOut))
  // 手前の うで が ひとを とおす あいだ、むこうの うで は はり を そっと おさえる
  const hold: Limb = { to: [67.5, 54] }
  const far: Limb = mixLimb(mixLimb(farLap, hold, span(t, WEAVE - 0.6, WEAVE - 0.1, easeInOut)), farLap, span(t, WEAVE_END + 0.3, WEAVE_END + 0.8, easeInOut))
  const worried = t >= SIT + 0.5 && t < WEAVE - 0.4
  const joy = t >= WEAVE_END + 0.25
  return {
    ...walking,
    y: FLOOR,
    look: LOOKS.grandma,
    // ぬのを みる ときは 目線を 下げる
    gazeY: weave.active ? 0.7 : joy ? 0.4 : 0.2,
    face: joy ? 'joy' : worried ? 'worried' : weave.active ? 'normal' : 'smile',
    pose: t < SIT ? walking.pose : { ...sit, rightArm: t < SIT + 0.5 ? sit.rightArm : right, leftArm: t < SIT + 0.5 ? sit.leftArm : far, head: worried ? 4 : weave.active ? 8 : 2 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const weave = weaveAt(t)
  const grandma = grandmaAt(t, weave)
  const beam = weave.active || t >= WEAVE
  // ひとの よこ糸: なげている あいだ だけ のびる
  const weftFrom = weave.fromX
  const showWeft = weave.active && weave.throwing > 0 && weave.beat <= 0
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} window={null} />
        <ThreadBundle t={t} />
        <Loom t={t} />
        {showWeft && <path d={`M${weftFrom} ${ROW_Y} H${weave.shuttleX}`} stroke={THREAD} strokeWidth="0.7" strokeLinecap="round" />}
        {beam && t < WEAVE_END + 0.4 && <Shuttle x={weave.shuttleX} y={ROW_Y} />}
        <Layer opacity={span(t, ARRIVE - 0.05, ARRIVE + 0.1)}>
          <Chair {...grandma} />
          <Person {...grandma} />
        </Layer>
        <BeatMarks t={t} />
        <Hearts t={t} x={SEAT_X - 8} y={FLOOR - 40} show={during(t, WEAVE_END + 0.4, INK - 0.1, 0.25)} />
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
    { at: 0, label: 'はたと、いとの たばが できる', sound: 'pop' },
    { at: ARRIVE, label: 'おばあちゃんが あるいてくる' },
    { at: SIT, label: 'はたの まえに すわる', sound: 'pop' },
    { at: WEAVE, label: 'いとを とおして、カタン と うつ' },
    { at: WEAVE_END, label: '布が おりあがる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '織 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
