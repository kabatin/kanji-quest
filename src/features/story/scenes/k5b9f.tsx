/*
 * 実(み): りすの いえに、たからものの きのみ(どんぐり)が ぎっしり。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)      … やねから 出ている えんとつ(けむりが のぼる)
 *   2・3画目(ノ・一) … わらぶきの やね(左に たれた ひさし と、よこに のびた むね)
 *   4・5・6画目(一) … いえの 中の たな 3だん(うえ・なか・した)。どんぐりを ならべる
 *   7画目(丨ノ)    … いえを ささえる 木の みき。したで 左へ ねっこが のびる
 *   8画目(ヽ)      … みき から 地面へ おりる 木の スロープ(りすが どんぐりを はこびあげる 道)
 *
 * ながれ
 *   木の いえが できる(みき → たな → やね) → りすが たなを 見て「からっぽ…」と こまる(さむく なる 前に)
 *   → 地面の どんぐりの やま に 気づく → スロープを かけおりて 1こ くわえ、かけあがって たなに おく
 *   → いそいそ なんども はこぶと、たなが どんぐりで ぎっしり
 *   → りすは どんぐりを だいて にっこり → ほね が ひかって、絵が うすくなり、字「実」が のこる
 *
 * りすは 共通部品に まだ ない ので、この場面の 中で 小さな 関数に して描く(Squirrel)。
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, Notice, PALETTE, Sigh } from '../sceneFigures'

const CHAR = '実'

/** くぎり の時間(秒) */
const HOME_BUILT = 1.1
const APPEAR = 1.0
const NOTICE = 2.0
const PICK = 4.15
const PLACE = 6.0
const SECOND_PICK = 7.35
const FILL_FROM = 6.1
const FILL_STEP = 0.075
const INK = 8.8
const DONE = 11.4
const DURATION = 12

/** 地面(りす の 足が つく 高さ) */
const GROUND_FEET = 99

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── 画の 線の 通り道(scene-info の 点)。たな・スロープ の 上を 歩くので 高さを 出す ───── */
const SHELF_1: readonly Pt[] = [[35, 42.8], [40.4, 43], [45.8, 42.4], [51.2, 41.8], [56.6, 41.3], [62, 40.8], [67.4, 40.2], [72.7, 40.4]]
const SHELF_2: readonly Pt[] = [[32.8, 55.2], [39, 55.3], [45.2, 54.7], [51.4, 54.2], [57.6, 53.6], [63.8, 53.1], [70, 52.5], [76.3, 52.9]]
const SHELF_3: readonly Pt[] = [[23.8, 69.4], [32.6, 69.5], [41.4, 68.6], [50.3, 67.8], [59.2, 67], [68, 66.3], [76.9, 65.7], [85.7, 65.9]]
const RAMP: readonly Pt[] = [[53.5, 70], [58.5, 74.4], [63.5, 78.8], [68.6, 83.1], [73.7, 87.4], [78.9, 91.6], [84.2, 95.6], [90.5, 97.8]]

/** 点を つないだ 線の x での y */
function lineY(pts: readonly Pt[], x: number): number {
  if (x <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i += 1) {
    const [x1, y1] = pts[i]
    if (x <= x1) {
      const [x0, y0] = pts[i - 1]
      return lerp(y0, y1, (x - x0) / (x1 - x0))
    }
  }
  return pts[pts.length - 1][1]
}

/** たな の はば の はんぶん(線の ふとさ の はんぶん)。りす・どんぐり は この 上に のる */
const SHELF_HALF = 1.7
const RAMP_HALF = 2.3
const shelfTop = (pts: readonly Pt[], x: number): number => lineY(pts, x) - SHELF_HALF

/* ───── いろ ───── */
const THATCH = '#e0b24a'
const THATCH_DARK = '#c9952f'
const WOOD = '#b9824f'
const WOOD_DARK = '#a5764b'
const WALL = '#f6e6c8'
const BRICK = '#c8624a'
const RAMP_WOOD = '#a8744c'
const FUR = '#c9722f'
const FUR_DARK = '#9b5320'
const FUR_LIGHT = '#e9a164'
const BELLY = '#f6dcae'
const NUT = '#b9772f'
const NUT_CAP = '#7b4a24'
const LEAF_ORANGE = '#e8903a'

/* ───── どんぐり(あしもと が 地面 の 点) ───── */
function Acorn({ x, y, rot = 0 }: { readonly x: number; readonly y: number; readonly rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx="0" cy="-2" rx="1.8" ry="2.2" fill={NUT} />
      <ellipse cx="-0.6" cy="-2.6" rx="0.5" ry="0.9" fill="#d89a52" />
      <path d="M-2.1 -3.4 Q0 -5.6 2.1 -3.4 Q0 -2.8 -2.1 -3.4 Z" fill={NUT_CAP} />
      <path d="M0 -4.8 v-0.9" stroke={NUT_CAP} strokeWidth="0.6" strokeLinecap="round" />
    </g>
  )
}

/* ───── どんぐり を ならべる ばしょ(たな ごとに、みき の ところ を よけて) ───── */
type Slot = { readonly x: number; readonly y: number; readonly appear: number }

const SHELF_PLANS: readonly { readonly pts: readonly Pt[]; readonly xs: readonly number[] }[] = [
  { pts: SHELF_3, xs: [76, 84, 80, 72, 68, 64, 60, 44, 40, 36, 32, 28] },
  { pts: SHELF_2, xs: [76, 72, 68, 64, 60, 44, 40, 36] },
  { pts: SHELF_1, xs: [71, 67, 63, 59, 46, 42, 38] },
]

/** 1こ目(下の たな の x=76)は りすが おく。のこりは あとから つぎつぎ ふえる(なんども はこんだ) */
const SLOTS: readonly Slot[] = SHELF_PLANS.flatMap((plan, shelf) =>
  plan.xs.map((x, i) => ({ x, y: shelfTop(plan.pts, x), appear: shelf === 0 && i === 0 ? PLACE : -1 })),
).map((slot, i) => (slot.appear >= 0 ? slot : { ...slot, appear: FILL_FROM + (i - 1) * FILL_STEP }))

/** 地面に つんだ どんぐりの やま(x, y は 地面から の ずれ, かたむき) */
const PILE: readonly (readonly [number, number, number])[] = [
  [99, 0, -20], [102.5, 0, 12], [106, 0, 30], [100.8, -3.4, 10], [104.3, -3.4, -14], [102.5, -6.8, 6],
]

function AcornPile({ t }: SceneProps) {
  const pop = span(t, 0.7, 1.1, backOut)
  // 1こ目を くわえた あと と、2回目に くわえた あと、1こずつ へる
  const taken = (t >= PICK ? 1 : 0) + (t >= SECOND_PICK ? 1 : 0)
  return (
    <Layer scale={pop} origin={[102.5, GROUND_FEET]}>
      {PILE.slice(0, PILE.length - taken).map(([x, dy, rot]) => (
        <Acorn key={`${x}-${dy}`} x={x} y={GROUND_FEET + dy} rot={rot} />
      ))}
    </Layer>
  )
}

/* ───── りす ───── */

type Mood = 'worried' | 'surprised' | 'smile' | 'joy'

/** りすが どこに いるか(x、立っている ところ の しゅるい) */
type Surface = 'shelf' | 'ramp' | 'ground'
type Way = { readonly t: number; readonly x: number; readonly on: Surface; readonly arc?: number }

const surfaceY = (on: Surface, x: number): number => (on === 'shelf' ? shelfTop(SHELF_3, x) : on === 'ramp' ? lineY(RAMP, x) - RAMP_HALF : GROUND_FEET)

/** りすの 道: たな → スロープ → 地面 → スロープ → たな。arc は ぴょんと とぶ 高さ */
const WAYS: readonly Way[] = [
  { t: 0, x: 62, on: 'shelf' },
  { t: 2.4, x: 62, on: 'shelf' },
  { t: 2.65, x: 60.5, on: 'ramp', arc: 3.5 },
  { t: 3.55, x: 90, on: 'ramp' },
  { t: 3.8, x: 96, on: 'ground' },
  { t: PICK, x: 96, on: 'ground' },
  { t: 4.35, x: 91, on: 'ramp' },
  { t: 5.2, x: 61, on: 'ramp' },
  { t: 5.5, x: 63, on: 'shelf', arc: 4 },
  { t: PLACE, x: 74, on: 'shelf' },
  { t: 6.2, x: 74, on: 'shelf' },
  { t: 6.4, x: 62, on: 'shelf' },
  { t: 6.65, x: 60.5, on: 'ramp', arc: 3 },
  { t: 7.05, x: 90, on: 'ramp' },
  { t: 7.2, x: 96, on: 'ground' },
  { t: SECOND_PICK, x: 96, on: 'ground' },
  { t: 7.5, x: 91, on: 'ramp' },
  { t: 8.0, x: 61, on: 'ramp' },
  { t: 8.25, x: 63, on: 'shelf', arc: 4 },
  { t: 8.6, x: 68, on: 'shelf' },
]

type SquirrelState = {
  readonly x: number
  readonly y: number
  readonly dir: 1 | -1
  readonly moving: boolean
  readonly airborne: boolean
  /** とんでいる とき の かたむき(のぼり = -、くだり = +) */
  readonly tilt: number
}

function squirrelAt(t: number): SquirrelState {
  const last = WAYS[WAYS.length - 1]
  const first = WAYS[0]
  // さいしょは 左(からっぽの たな)を 見て、気づいたら 右(どんぐりの やま)を 見る
  let dir: 1 | -1 = t < NOTICE - 0.05 ? -1 : 1
  if (t <= first.t) return { x: first.x, y: surfaceY(first.on, first.x), dir, moving: false, airborne: false, tilt: 0 }
  for (let i = 1; i < WAYS.length; i += 1) {
    const a = WAYS[i - 1]
    const b = WAYS[i]
    const dx = b.x - a.x
    if (Math.abs(dx) > 2.5 && t >= a.t) dir = dx > 0 ? 1 : -1
    if (t > b.t) continue
    const k = span(t, a.t, b.t)
    const x = lerp(a.x, b.x, k)
    const jump = b.arc ?? 0
    const sameFloor = a.on === b.on && jump === 0
    const y = sameFloor ? surfaceY(b.on, x) : lerp(surfaceY(a.on, a.x), surfaceY(b.on, b.x), k) - jump * Math.sin(k * Math.PI)
    const moving = Math.abs(dx) > 0.01
    return { x, y, dir, moving, airborne: jump > 0 && k > 0 && k < 1, tilt: jump > 0 ? (k < 0.5 ? -14 : 14) : 0 }
  }
  // さいごの 場所(のこりは そこに すわって いる)
  return { x: last.x, y: surfaceY(last.on, last.x), dir, moving: false, airborne: false, tilt: 0 }
}

/** どんぐりを くわえて(かけている とき)・だいて(すわって いる とき)いる 時間 */
const carrying = (t: number): boolean => (t >= PICK && t < PLACE) || t >= SECOND_PICK

function Squirrel({ t, x, y, dir, moving, airborne, tilt, mood, holding, size = 1.1 }: SquirrelState & { readonly t: number; readonly mood: Mood; readonly holding: boolean; readonly size?: number }) {
  const phase = t * 17
  const swing = airborne ? 1.5 : Math.sin(phase)
  const bob = moving && !airborne ? -Math.abs(Math.sin(phase)) * 0.9 : 0
  const joyHop = mood === 'joy' && !moving ? -Math.abs(wave(t, 0.5)) * 1.6 : 0
  const body = moving || airborne ? <RunningSquirrel swing={swing} holding={holding} mood={mood} /> : <SittingSquirrel holding={holding} mood={mood} t={t} />
  return (
    <g transform={`translate(${x.toFixed(2)} ${(y + bob + joyHop).toFixed(2)}) scale(${dir * size} ${size}) rotate(${tilt})`}>{body}</g>
  )
}

/** かお(よこむき)。head は あたまの まんなか。右むき の 形で 描く */
function SquirrelFace({ hx, hy, mood }: { readonly hx: number; readonly hy: number; readonly mood: Mood }) {
  const eye = { x: hx + 1.6, y: hy - 0.7 }
  return (
    <>
      {mood === 'joy' ? (
        <path d={`M${eye.x - 0.8} ${eye.y + 0.2} q0.8 -1.2 1.6 0`} fill="none" stroke="#3a2a22" strokeWidth="0.5" strokeLinecap="round" />
      ) : (
        <circle cx={eye.x} cy={eye.y} r={mood === 'surprised' ? 0.75 : 0.55} fill="#3a2a22" />
      )}
      {mood === 'worried' && <path d={`M${eye.x - 0.9} ${eye.y - 1.5} L${eye.x + 0.9} ${eye.y - 0.9}`} stroke="#3a2a22" strokeWidth="0.4" strokeLinecap="round" />}
      <circle cx={hx + 0.9} cy={hy + 1} r="0.8" fill="#f09aa0" opacity="0.55" />
      {mood === 'worried' && <path d={`M${hx + 3.1} ${hy + 1.8} q0.8 -0.6 1.6 0`} fill="none" stroke="#3a2a22" strokeWidth="0.35" strokeLinecap="round" />}
      {mood === 'smile' && <path d={`M${hx + 3} ${hy + 1.4} q0.9 0.7 1.7 0`} fill="none" stroke="#3a2a22" strokeWidth="0.35" strokeLinecap="round" />}
      {mood === 'surprised' && <ellipse cx={hx + 3.8} cy={hy + 1.8} rx="0.5" ry="0.65" fill="#7b3b2e" />}
      {mood === 'joy' && <path d={`M${hx + 2.7} ${hy + 1.2} q1 1.8 2.2 0 z`} fill="#7b3b2e" />}
    </>
  )
}

/** すわった りす(足もと が 0,0、右むき)。まえあし で どんぐりを かかえる */
function SittingSquirrel({ holding, mood, t }: { readonly holding: boolean; readonly mood: Mood; readonly t: number }) {
  const twitch = Math.sin(t * 2.4) * 0.7
  return (
    <>
      {/* しっぽ: せなかから ふんわり 上へ そって、さきが まえへ まがる */}
      <path d={`M-2.4 -2 C-10 -3 -11 -12 -6 ${-15.5 + twitch * 0.3} C-3 -17.5 0.5 -14.5 -1.5 -12 C-4 -9.5 -3 -6 -1 -5 Z`} fill={FUR} />
      <path d="M-6.4 -13.6 C-8.5 -10 -6.2 -6.4 -4.6 -5.2" fill="none" stroke={FUR_LIGHT} strokeWidth="1.1" strokeLinecap="round" />
      <ellipse cx="-0.3" cy="-5" rx="3.6" ry="4.7" fill={FUR} />
      <ellipse cx="1" cy="-4.6" rx="2" ry="3.4" fill={BELLY} />
      <ellipse cx="1" cy="-0.8" rx="2.6" ry="0.9" fill={FUR_DARK} />
      {/* あたま */}
      <ellipse cx="-0.2" cy="-14.3" rx="1" ry="1.7" transform="rotate(-18 -0.2 -14.3)" fill={FUR_DARK} />
      <circle cx="1.4" cy="-11.2" r="3.3" fill={FUR} />
      <ellipse cx="2.4" cy="-14.6" rx="0.9" ry="1.6" transform="rotate(12 2.4 -14.6)" fill={FUR} />
      <ellipse cx="3.7" cy="-10.2" rx="1.9" ry="1.5" fill={BELLY} />
      <circle cx="5.3" cy="-10.6" r="0.6" fill="#4a2f22" />
      <SquirrelFace hx={1.4} hy={-11.2} mood={mood} />
      {/* まえあし */}
      <path d="M1.2 -7.4 L3 -6.4" stroke={FUR} strokeWidth="1.3" strokeLinecap="round" />
      {holding && <Acorn x={3.9} y={-5} />}
      <ellipse cx="3.1" cy="-6.4" rx="1.1" ry="0.85" fill={FUR_DARK} />
    </>
  )
}

/** はしる りす(足もと が 0,0、右むき)。swing で 足が こうごに 出る */
function RunningSquirrel({ swing, holding, mood }: { readonly swing: number; readonly holding: boolean; readonly mood: Mood }) {
  return (
    <>
      <path d="M-4.2 -4.2 C-12 -5 -12.4 -14 -6.4 -15 C-3.4 -15.4 -2.2 -12 -4.2 -10 C-6 -8 -5.4 -6.2 -3.4 -5.2 Z" fill={FUR} />
      <path d="M-7 -13 C-9.2 -10.4 -7 -7.4 -5 -6" fill="none" stroke={FUR_LIGHT} strokeWidth="1.1" strokeLinecap="round" />
      {/* むこうがわ の あし */}
      <ellipse cx={-3.2 + swing * 1.5} cy="-1.2" rx="2" ry="1" fill={FUR_DARK} />
      <ellipse cx={3.6 - swing * 1.5} cy="-1.2" rx="1.8" ry="0.9" fill={FUR_DARK} />
      <ellipse cx="0" cy="-4" rx="5.2" ry="2.8" fill={FUR} />
      <ellipse cx="0.8" cy="-3.2" rx="3.6" ry="1.5" fill={BELLY} />
      {/* てまえ の あし */}
      <ellipse cx={-3.5 - swing * 1.5} cy="-1.1" rx="2.2" ry="1.1" fill={FUR} />
      <ellipse cx={3.5 + swing * 1.5} cy="-1.1" rx="1.9" ry="1" fill={FUR} />
      <ellipse cx="4.6" cy="-8.9" rx="0.9" ry="1.6" transform="rotate(-10 4.6 -8.9)" fill={FUR_DARK} />
      <circle cx="5.6" cy="-5.8" r="2.9" fill={FUR} />
      <ellipse cx="7.4" cy="-5" rx="1.7" ry="1.3" fill={BELLY} />
      <circle cx="8.7" cy="-5.5" r="0.55" fill="#4a2f22" />
      <SquirrelFace hx={5.3} hy={-5.6} mood={mood} />
      {holding && <Acorn x={8.2} y={-2.6} rot={90} />}
    </>
  )
}

/* ───── おうち ───── */

/** 木の いえ。みき → たな → やね の じゅんに できる */
function Home({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, easeOut)
  const wall = span(t, 0.25, 0.65)
  const shelves = span(t, 0.4, 0.85, easeOut)
  const ramp = span(t, 0.5, 0.9, easeOut)
  const roof = span(t, 0.65, 1.05, backOut)
  const roofDrop = mix(t, 0.65, 1.05, -22, 0, backOut)
  return (
    <>
      <ellipse cx="52" cy="98.6" rx={26 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      {/* かべ(中が 見える) */}
      <rect x="28" y="26" width="54" height="42" rx="1.5" fill={WALL} opacity={wall} />
      <rect x="28" y="26" width="54" height="42" rx="1.5" fill="none" stroke={WOOD_DARK} strokeWidth="0.5" opacity={wall * 0.5} />
      {/* たな 3だん */}
      <Bone char={CHAR} n={4} color={WOOD} width={3.2} to={shelves} />
      <Bone char={CHAR} n={5} color={WOOD} width={3.4} to={shelves} />
      <Bone char={CHAR} n={6} color={WOOD} width={3.4} to={shelves} />
      {/* たなに ならぶ どんぐり */}
      {SLOTS.map((slot) => {
        const pop = span(t, slot.appear, slot.appear + 0.22, backOut)
        if (pop <= 0) return null
        return (
          <Layer key={`${slot.x}-${slot.y.toFixed(1)}`} scale={pop} origin={[slot.x, slot.y]}>
            <Acorn x={slot.x} y={slot.y} rot={((slot.x * 7) % 9) - 4} />
          </Layer>
        )
      })}
      {/* みき(下で 左へ ねっこが のびる)と、おりる スロープ */}
      <Bone char={CHAR} n={7} color={PALETTE.bark} width={6} from={1 - trunk} to={1} />
      <Bone char={CHAR} n={8} color={RAMP_WOOD} width={4.6} to={ramp} />
      {/* えんとつ と わらぶきの やね */}
      <Layer y={roofDrop} opacity={roof}>
        <Bone char={CHAR} n={1} color={BRICK} width={4.4} />
        <Bone char={CHAR} n={2} color={THATCH} width={5.2} />
        <Bone char={CHAR} n={3} color={THATCH} width={6.2} />
        <Bone char={CHAR} n={3} color={THATCH_DARK} width={1} opacity={0.6} from={0.05} to={0.95} />
      </Layer>
    </>
  )
}

/** えんとつの けむり。ほっこり のぼって きえる */
function Smoke({ t }: SceneProps) {
  if (t < HOME_BUILT) return null
  return (
    <>
      {[0, 0.5, 1].map((offset) => {
        const p = (((t - HOME_BUILT) / 2.4 + offset) % 1 + 1) % 1
        return <circle key={offset} cx={53.6 + Math.sin(p * 6 + offset * 3) * 2 + p * 4} cy={10 - p * 9} r={1.4 + p * 2.2} fill="#ffffff" opacity={0.85 * Math.sin(p * Math.PI)} />
      })}
    </>
  )
}

/** あきの 葉。もうすぐ さむく なる ことを つたえる(おちる 葉が はじめに 1まい ずつ) */
function AutumnLeaves({ t }: SceneProps) {
  return (
    <>
      {[0.6, 1.4, 2.6].map((start, i) => {
        const p = span(t, start, start + 3.4)
        if (p <= 0 || p >= 1) return null
        const x = 6 + i * 11 + p * 14 + Math.sin(p * 8 + i) * 4
        return <path key={start} d="M0 -2.4 Q2.2 0 0 2.4 Q-2.2 0 0 -2.4 Z" fill={LEAF_ORANGE} transform={`translate(${x} ${4 + p * 88}) rotate(${Math.sin(p * 9 + i) * 55 + 20})`} />
      })}
    </>
  )
}

/** いそいで はしる ときの すじ(2回目の はこびで) */
function Hurry({ t, sq }: { readonly t: number; readonly sq: SquirrelState }) {
  const fast = sq.moving && !sq.airborne && t >= 6.4 && t < 8.1
  if (!fast) return null
  const back = -sq.dir
  return (
    <g stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.8">
      {[-9, -6, -3].map((dy) => (
        <path key={dy} d={`M${(sq.x + back * 6).toFixed(1)} ${(sq.y + dy).toFixed(1)} h${back * 4}`} />
      ))}
    </g>
  )
}

function moodAt(t: number): Mood {
  if (t >= 8.5) return 'joy'
  if (t >= 2.3) return 'smile'
  if (t >= NOTICE) return 'surprised'
  return 'worried'
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const sq = squirrelAt(t)
  const show = span(t, APPEAR, APPEAR + 0.2)
  const headX = sq.x + sq.dir * 1.2
  const headY = sq.y - 11
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 14]} clouds={[[-4, 40, 0.9]]} />
        <AutumnLeaves t={t} />
        <Home t={t} />
        <Smoke t={t} />
        <AcornPile t={t} />
        <Layer opacity={show} scale={mix(t, APPEAR, APPEAR + 0.25, 0.6, 1, backOut)} origin={[sq.x, sq.y]}>
          <Squirrel {...sq} t={t} mood={moodAt(t)} holding={carrying(t) || t >= 8.5} />
        </Layer>
        <Hurry t={t} sq={sq} />
        <Sigh x={headX - 3} y={headY} p={span(t, 1.3, 1.9, easeOut)} show={during(t, 1.3, 1.95, 0.2)} />
        <Notice x={headX + 3} y={headY - 5} r={5} show={during(t, NOTICE, NOTICE + 0.4, 0.1)} dir={1} />
        <Hearts t={t} x={headX} y={headY - 2} show={during(t, 8.7, INK + 0.3, 0.2)} />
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
    { at: 0, label: '木の いえ が できる', sound: 'pop' },
    { at: APPEAR, label: 'りすの いえ。たなは からっぽ…' },
    { at: NOTICE, label: 'どんぐりの やま を 見つけた!', sound: 'pop' },
    { at: PICK, label: 'くわえて、スロープを かけあがる' },
    { at: PLACE, label: 'たなに おく。なんども はこぶ', sound: 'pop' },
    { at: FILL_FROM + 1.4, label: 'たなが どんぐりで ぎっしり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '実 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
