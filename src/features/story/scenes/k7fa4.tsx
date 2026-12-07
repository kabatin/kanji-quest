/*
 * 群(むれ): 羊飼いの 子が よぶと、ひつじが たくさん あつまって、むれに なる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目   … 子の あたまの 上の ほう(ぼうし と、かた)の 3本の よこ線
 *   4画目      … 子の 体の 左がわ(せなか から あし へ)
 *   5・6・7画目 … 子の 足もと(口の かたち)
 *   8・9画目   … おか の 上に 立つ 雄ひつじ の、あたまの 左右に のびた つの
 *   10・11・12画目 … おかの 上の さく の 3本の 横木
 *   13画目     … さく の まんなかの 柱(雄ひつじの うしろ)
 *   (子は ぜんぶ ほねに ぴったりは 重ならない。だいたい 同じ場所・同じ向き)
 *
 * ながれ
 *   おかと さく が できて、雄ひつじが 立つ → 羊飼いの 子が あるいてくる(ひつじが いなくて こまり顔)
 *   → 手を ふって「おーい」と よぶ(雄ひつじも「メー」と なく)
 *   → あちこち から ひつじが 走って きて、子の まわりに あつまる(むれ に なる)
 *   → 子は ほっと にっこり。ほね が ひかって、絵が うすくなり、字「群」が のこる
 *
 * 人は Person。あるきは walk。ひつじは 部品が ないので、この 場面の中で 小さな 関数に して描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Tuft, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '群'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.1
/** あたりを 見まわして こまる */
const LOST_TO = 3.0
/** 手を ふって よぶ */
const CALL = 3.0
const CALL_END = 4.7
/** ひつじが あつまりきる */
const GATHERED = 6.0
const INK = 6.8
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
/** 子の x(こし)と 背 */
const KID_X = 22
const KID_HEIGHT = 44

/** ひつじの 色 */
const WOOL = '#f4f1e6'
const WOOL_SHADE = '#d6d0bd'
const FACE = '#f1dcc2'
const FACE_SHADE = '#e2c4a0'
const HOOF = '#5b4a40'
const HOOF_FAR = '#4a3c34'
const HORN = '#dcb36a'
const NOSE = '#6b4a45'

/** おか の 上の 雄ひつじ。さく の まんなか(13画目の x) */
const RAM_X = 74
const MOUND_TOP = 67

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── おか・さく・雄ひつじ ───── */

/** おか の 上の さく。3本の 横木(10〜12画目)と 柱(13画目) */
function Fence({ t }: SceneProps) {
  const rise = span(t, 0.2, 0.8, backOut)
  return (
    <Layer scaleY={rise} origin={[RAM_X, 97]}>
      {[10, 11, 12].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={2.8} />
      ))}
      <Bone char={CHAR} n={13} color={PALETTE.barkDark} width={4.2} />
    </Layer>
  )
}

/** さく の 手前の おか(草の もりあがり)。さく の 足もと を かくす */
function Mound({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <Layer scaleY={grow} origin={[RAM_X, 97]}>
      <path d="M46 98 Q54 62 74 62 Q94 62 102 98 Z" fill={PALETTE.grass} />
      <path d="M46 98 Q50 80 58 70 Q52 84 54 98 Z" fill={PALETTE.hill} opacity="0.8" />
    </Layer>
  )
}

/** 雄ひつじ(正面)。あたまの 左右の つのが 8・9画目。さけぶと 口を あける */
function Ram({ t }: SceneProps) {
  const pop = span(t, 0.45, 0.95, backOut)
  const call = during(t, CALL + 0.35, CALL_END + 0.2, 0.15)
  const bleat = call > 0 ? Math.abs(Math.sin(t * 9)) : 0
  const headUp = -call * 1.2
  return (
    <Layer scale={pop * 1.16} origin={[RAM_X, MOUND_TOP]}>
      {/* 足 */}
      <rect x="66.6" y="60" width="4.4" height="7.4" rx="1.8" fill={HOOF} />
      <rect x="77" y="60" width="4.4" height="7.4" rx="1.8" fill={HOOF} />
      {/* からだ の わた毛 */}
      <ellipse cx={RAM_X} cy="55.4" rx="13.4" ry="10.2" fill={WOOL_SHADE} />
      <ellipse cx={RAM_X} cy="54" rx="13" ry="9.8" fill={WOOL} />
      {[66.6, 74, 81.4].map((x, i) => (
        <circle key={x} cx={x} cy={i === 1 ? 46.2 : 47.6} r="5" fill={WOOL} />
      ))}
      <g transform={`translate(0 ${headUp})`}>
        {/* つの(ほね の 8・9画目) */}
        <Bone char={CHAR} n={8} color={HORN} width={4.2} />
        <Bone char={CHAR} n={9} color={HORN} width={4.2} />
        {/* あたまの わた毛 と 顔 */}
        <circle cx={RAM_X} cy="33" r="4.4" fill={WOOL} />
        <ellipse cx="68.4" cy="40.6" rx="3.8" ry="1.7" fill={FACE_SHADE} transform="rotate(20 68.4 40.6)" />
        <ellipse cx="79.6" cy="40.6" rx="3.8" ry="1.7" fill={FACE_SHADE} transform="rotate(-20 79.6 40.6)" />
        <path d={`M${RAM_X} 34.4 C80 34.4 80.6 42 78.4 46.6 C77 49.6 75.6 50.4 ${RAM_X} 50.4 C72.4 50.4 71 49.6 69.6 46.6 C67.4 42 68 34.4 ${RAM_X} 34.4 Z`} fill={FACE} />
        <ellipse cx={RAM_X} cy="47.4" rx="3.6" ry="2.6" fill="#f8ead6" />
        <ellipse cx={RAM_X} cy="45.6" rx="1.5" ry="1" fill={NOSE} />
        <ellipse cx={RAM_X} cy={48.4 + bleat * 0.6} rx={0.9 + bleat * 0.5} ry={0.3 + bleat * 0.9} fill={NOSE} />
        <circle cx="71.6" cy="41.4" r="1" fill={PALETTE.eye} />
        <circle cx="76.4" cy="41.4" r="1" fill={PALETTE.eye} />
      </g>
    </Layer>
  )
}

/* ───── ひつじ の むれ ───── */

type FlockSheep = {
  /** あつまる ばしょ(足もと) */
  readonly x: number
  readonly y: number
  readonly size: number
  /** とび出す 前の ばしょ(画面の 右の 外) */
  readonly from: number
  /** 走りはじめる 時刻 */
  readonly start: number
  /** 走る 長さ(秒) */
  readonly run: number
}

const FLOCK: readonly FlockSheep[] = [
  { x: 48, y: 97, size: 1.15, from: 122, start: 3.6, run: 1.7 },
  { x: 59, y: 99, size: 1.2, from: 134, start: 3.8, run: 1.9 },
  { x: 70, y: 96.5, size: 1.1, from: 128, start: 4.1, run: 1.8 },
  { x: 81, y: 99, size: 1.2, from: 142, start: 3.9, run: 1.9 },
  { x: 92, y: 97, size: 1.15, from: 136, start: 4.3, run: 1.6 },
]
/** 歩き の 一歩 の 長さ(足を ひとふり する あいだに すすむ きょり) */
const SHEEP_STRIDE = 7

type SheepPose = {
  /** 足の ふり(-1〜1) */
  readonly swing: number
  /** はずみ(上へ) */
  readonly bob: number
  /** あたま を さげる(0〜1) */
  readonly headDown: number
  /** 口を あける(0〜1) */
  readonly bleat: number
}

/** ひつじ(横むき・左むき)。足もと が (0, 0)。size は 大きさ */
function Sheep({ x, y, size, swing, bob, headDown, bleat }: SheepPose & { readonly x: number; readonly y: number; readonly size: number }) {
  const deg = swing * 30
  const leg = (hx: number, angle: number, color: string) => (
    <g transform={`translate(${hx} -6.4) rotate(${angle})`}>
      <path d="M0 0 V6.2" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
    </g>
  )
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${size})`}>
      <ellipse cx="0" cy={bob} rx="11" ry="1.8" fill="#000000" opacity="0.1" />
      {/* むこうがわ の 足 */}
      {leg(-5, -deg, HOOF_FAR)}
      {leg(5.4, deg, HOOF_FAR)}
      {/* てまえ の 足 */}
      {leg(-4, deg, HOOF)}
      {leg(6.4, -deg, HOOF)}
      {/* からだ の わた毛 */}
      <ellipse cx="0" cy="-11" rx="10.6" ry="6.8" fill={WOOL_SHADE} />
      <ellipse cx="0" cy="-11.8" rx="10.2" ry="6.4" fill={WOOL} />
      {[-4.6, 0.4, 5.4].map((cx, i) => (
        <circle key={cx} cx={cx} cy={i === 1 ? -17.6 : -16.6} r={i === 1 ? 4.4 : 3.9} fill={WOOL} />
      ))}
      <circle cx="10.2" cy="-13" r="2.8" fill={WOOL} />
      {/* あたま(くびの つけね を じくに 下げる) */}
      <g transform={`rotate(${-headDown * 38} -8 -13)`}>
        <ellipse cx="-11.2" cy="-12.4" rx="3.6" ry="4.2" fill={FACE} />
        <circle cx="-10.6" cy="-16.4" r="2.9" fill={WOOL} />
        <ellipse cx="-8.6" cy="-13.4" rx="2.5" ry="1.1" fill={FACE_SHADE} transform="rotate(28 -8.6 -13.4)" />
        <circle cx="-12.6" cy="-13.4" r="0.75" fill={PALETTE.eye} />
        <ellipse cx="-14.4" cy="-10.8" rx="1" ry="0.8" fill={NOSE} />
        {bleat > 0 && <ellipse cx="-13.6" cy="-9.2" rx={0.7 + bleat * 0.4} ry={0.3 + bleat * 0.8} fill={NOSE} />}
      </g>
    </g>
  )
}

/** ひつじ 1ぴき の いま。走ってくる あいだは 足を ふり、ついたら 足を そろえて とまる */
function sheepNow(t: number, s: FlockSheep): { readonly x: number; readonly pose: SheepPose; readonly visible: boolean } {
  const p = span(t, s.start, s.start + s.run, easeOut)
  const x = lerp(s.from, s.x, p)
  const moving = p > 0 && p < 1
  // 足の ふりは、すすんだ きょり に あわせる(足が すべらない)。つく まえに ゆっくり
  const phase = ((s.from - x) / SHEEP_STRIDE) * Math.PI * 2
  const amp = moving ? Math.min(1, (1 - p) * 5) : 0
  const settle = span(t, s.start + s.run, s.start + s.run + 0.8)
  // ついたあと、ときどき 頭を さげて 草を たべる
  const graze = settle > 0 ? Math.max(0, wave(t + s.x, 2.6)) * 0.8 : 0
  const bleat = during(t, s.start + s.run + 0.2 + (s.x % 7) * 0.1, s.start + s.run + 0.9 + (s.x % 7) * 0.1, 0.1)
  return {
    x,
    visible: x < 140,
    pose: {
      swing: Math.sin(phase) * amp,
      bob: moving ? Math.abs(Math.sin(phase)) * 0.9 * amp : 0,
      headDown: graze,
      bleat: bleat > 0 ? Math.abs(Math.sin(t * 10)) : 0,
    },
  }
}

function Flock({ t }: SceneProps) {
  // 足もとの y が 小さい(おく の)ひつじ から 描く
  const order = [...FLOCK].sort((a, b) => a.y - b.y)
  return (
    <>
      {order.map((s) => {
        const now = sheepNow(t, s)
        if (!now.visible || t < s.start) return null
        return <Sheep key={s.x} x={now.x} y={s.y} size={s.size} {...now.pose} />
      })}
    </>
  )
}

/* ───── 羊飼いの 子 ───── */

function kidAt(t: number): Placement & { readonly face: 'worried' | 'joy' | 'smile' | 'surprised'; readonly gaze: number } {
  const walking = walk(t, { from: KID_X - 46, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const hang = { swing: 3, bend: 8 }
  // さがす あいだ は 手を こしの あたりで ぎゅっと、よぶ ときは 手を 大きく ふる
  const call = span(t, CALL, CALL + 0.35, easeInOut) * (1 - span(t, CALL_END, CALL_END + 0.5, easeInOut))
  const cheer = span(t, GATHERED, GATHERED + 0.4, easeInOut)
  const wave1 = { swing: 150 + wave(t, 0.5) * 12, bend: 22 + wave(t, 0.5) * 10 }
  const pose: PersonPose = t < WALK_TO
    ? walking.pose
    : {
        leftArm: mixLimb(hang, wave1, call),
        rightArm: mixLimb(hang, { swing: 20, bend: 10 }, cheer),
        head: mix(t, WALK_TO, LOST_TO, 0, 0) + (t < LOST_TO ? wave(t - WALK_TO, 1.6) * 6 : 0),
      }
  const face = t >= GATHERED ? 'smile' : t >= CALL ? 'joy' : t >= WALK_TO ? 'worried' : 'normal'
  return { ...walking, y: GROUND, pose, face: face === 'normal' ? 'worried' : face, gaze: 0 }
}

/** よぶ「おーい」。口の ほうから 声の 線が ひろがる */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, CALL + 0.2, CALL_END, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#ffb347" strokeWidth="0.9" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = ((t * 1.6 + i / 3) % 1)
        const r = 2.5 + p * 7
        const a = Math.PI / 4.2
        return (
          <path
            key={i}
            opacity={Math.sin(p * Math.PI)}
            d={`M${(x + Math.cos(-a) * r).toFixed(2)} ${(y + Math.sin(-a) * r).toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${(x + Math.cos(a) * r).toFixed(2)} ${(y + Math.sin(a) * r).toFixed(2)}`}
          />
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: KID_HEIGHT })
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[8, 40, 102]} />
        <Fence t={t} />
        <Mound t={t} />
        <Ram t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={{ ...LOOKS.boy, hat: 'straw' }} />
        </Layer>
        <Question x={head[0] + 6} y={head[1] - 9} show={during(t, WALK_TO + 0.2, LOST_TO + 0.1, 0.2)} t={t} />
        <Voice t={t} x={head[0] + 5} y={head[1] + 2} />
        <Flock t={t} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - 9} show={span(t, GATHERED + 0.1, GATHERED + 0.4) * during(t, GATHERED, INK - 0.1, 0.2)} />
        <Tuft x={34} y={98} />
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
    { at: 0, label: 'おかと さく が できる。雄ひつじが 立つ', sound: 'pop' },
    { at: WALK_FROM, label: '羊飼いの 子が あるいてくる。ひつじが いなくて こまる' },
    { at: CALL, label: '手を ふって「おーい」と よぶ', sound: 'pop' },
    { at: 3.8, label: 'ひつじが あちこち から 走ってくる' },
    { at: GATHERED, label: 'ひつじが あつまって、むれに なった', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '群 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
