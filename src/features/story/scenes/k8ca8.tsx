/*
 * 貨(か・たからもの / しなもの): 貝(かい)の おかねが、いろんな 品物に 化ける(ばける)。
 *
 * ほね(画と絵の対応)
 *   1・2画目(化の イ)  … 子どもが たっている 左がわ(だいたい)
 *   3・4画目(化の ヒ)  … かいが 品物に 化けるときの、金色の ひかり 2本
 *   5・6画目(貝の 目)  … おみせの たな(わく): 左の はしらと、上・右の わく
 *   7・8・9画目         … たなの 3だんの いた(りんご・さかな・こめぶくろ が のる)
 *   10・11画目          … おみせの 2本の あし
 *
 * ながれ
 *   おみせの たなが たつ(まだ からっぽ)。おみせの おじさんが ほほえむ
 *   → 子どもが かいを にぎって あるいてくる。しなものが ない ので こまった かお
 *   → かいを したの いたに そっと おく → かいが ぴかっと ひかって きえる
 *   → ひかりが とんで、りんご・さかな・こめぶくろ が つぎつぎ ならぶ(化ける)
 *   → 子どもは びっくり、そして 大よろこびで ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「貨」が のこる
 *
 * 人は Person。あるきは walk。たな・かい・しなもの・ひかり は この場面で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '貨'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.7
/** こまって たなを 見る あいだ */
const WORRY_TO = 3.8
/** かいを いたに おく(手が とどく)*/
const PUT_FROM = 3.7
const PUT_AT = 4.3
/** かいが ぷるぷる → ぴかっ → きえる */
const WIGGLE = 4.55
const SWAP = 5.0
const SHELL_GONE = 5.25
/** 品物が ならぶ(上・まんなか・下の だん) */
const GOODS_TOP = 5.2
const GOODS_MID = 5.5
const GOODS_LOW = 5.8
/** 子どもの よろこび */
const JOY = 5.7
const JUMP_FROM = 6.2
const JUMP_TO = 7.0
const INK = 7.5
const DONE = 10.7
const DURATION = 11.5

const FLOOR = 96
const KID_X = 31
const KID_HEIGHT = 44
const SHOP_X = 87
const SHOP_HEIGHT = 58

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── おみせの たな ───── */

const STALL = { left: 40.2, right: 72, top: 46.4, bottom: 84 }
const SHELF_COLOR = '#a5764b'
const PANEL = '#fff1d6'
/** たなの いた(7・8・9画目)の 線: はし と はし */
const SHELVES: Readonly<Record<7 | 8 | 9, readonly [Pt, Pt]>> = {
  7: [[41.1, 60.1], [71.3, 57]],
  8: [[41.3, 71.9], [71.4, 68.5]],
  9: [[41, 83.2], [71.4, 80.3]],
}
/** いたの うえの めん の y(x の ところ) */
function shelfTop(n: 7 | 8 | 9, x: number): number {
  const [[x0, y0], [x1, y1]] = SHELVES[n]
  return lerp(y0, y1, (x - x0) / (x1 - x0)) - 1.2
}
const SHELF_TILT = -5.5
/** かいを おく ところ(下の いたの ひだりはし) */
const SHELL_REST: Pt = [46, shelfTop(9, 46) - 2.2]

function Stall({ t }: SceneProps) {
  // あしが のびて、わくが たちあがり、いたが ぱたっと はまる
  const grow = span(t, 0, 0.6, backOut)
  const boards = span(t, 0.35, 0.8, backOut)
  return (
    <>
      <ellipse cx="56" cy="99" rx={24 * Math.min(1, grow)} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} origin={[56, 100]} opacity={Math.min(1, grow * 2)}>
        <rect x={STALL.left} y={STALL.top} width={STALL.right - STALL.left} height={STALL.bottom - STALL.top} fill={PANEL} />
        <Bone char={CHAR} n={10} color={PALETTE.bark} width={2.6} />
        <Bone char={CHAR} n={11} color={PALETTE.bark} width={2.6} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={2.6} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={2.6} />
      </Layer>
      <Layer scaleX={boards} origin={[41, 70]} opacity={Math.min(1, boards * 2)}>
        {([7, 8, 9] as const).map((n) => (
          <Bone key={n} char={CHAR} n={n} color={SHELF_COLOR} width={2.4} />
        ))}
      </Layer>
    </>
  )
}

/* ───── 品物(りんご・さかな・こめぶくろ) ───── */

/** いたの うえに ならぶ 品物。base は ものの 足もと(いたの 上) */
function Pop({ t, at, x, n, children }: { readonly t: number; readonly at: number; readonly x: number; readonly n: 7 | 8 | 9; readonly children: React.ReactNode }) {
  const p = span(t, at, at + 0.4, backOut)
  if (p <= 0) return null
  const base = shelfTop(n, x)
  return (
    <g transform={`translate(${x} ${base}) rotate(${SHELF_TILT})`} opacity={Math.min(1, p * 3)}>
      <g transform={`scale(${Math.max(0, p)})`}>{children}</g>
    </g>
  )
}

function Apple() {
  return (
    <>
      <circle cx="0" cy="-3.4" r="3.4" fill={PALETTE.fruit} />
      <circle cx="-1.1" cy="-4.4" r="1" fill="#ffffff" opacity="0.35" />
      <path d="M0 -6.6 q0.2 -1.4 1 -2" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.6" strokeLinecap="round" />
      <path d="M0.6 -7.2 q1.6 -1.4 3 -0.4 q-1.4 1.4 -3 0.4 Z" fill={PALETTE.leaf} />
    </>
  )
}

function Fish() {
  return (
    <>
      <path d="M4.4 -2.4 L8 -4.6 L8 -0.2 Z" fill="#6aa0cc" />
      <ellipse cx="0" cy="-2.4" rx="5" ry="2.4" fill="#8ab4d8" />
      <ellipse cx="0.4" cy="-1.5" rx="3.8" ry="1.1" fill="#dcecf7" />
      <circle cx="-2.6" cy="-3" r="0.55" fill={PALETTE.eye} />
    </>
  )
}

function RiceSack() {
  return (
    <>
      <path d="M-3.2 0 Q-4.2 -4 -2.2 -7 L2.2 -7 Q4.2 -4 3.2 0 Z" fill="#ead6a2" />
      <path d="M-1.8 -7 Q0 -9.2 1.8 -7 Z" fill="#c9a66b" />
      <path d="M-2 -7.1 H2" stroke="#b5503a" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M-1.8 -3.4 H1.8" stroke="#c9a66b" strokeWidth="0.6" strokeLinecap="round" />
    </>
  )
}

function Goods({ t }: SceneProps) {
  return (
    <>
      <Pop t={t} at={GOODS_TOP} x={48} n={7}><Apple /></Pop>
      <Pop t={t} at={GOODS_TOP + 0.1} x={56} n={7}><Apple /></Pop>
      <Pop t={t} at={GOODS_TOP + 0.2} x={64} n={7}><Apple /></Pop>
      <Pop t={t} at={GOODS_MID} x={52} n={8}><Fish /></Pop>
      <Pop t={t} at={GOODS_MID + 0.12} x={63} n={8}><Fish /></Pop>
      <Pop t={t} at={GOODS_LOW} x={58} n={9}><RiceSack /></Pop>
      <Pop t={t} at={GOODS_LOW + 0.12} x={67} n={9}><RiceSack /></Pop>
    </>
  )
}

/* ───── かい・ひかり ───── */

/** 4つの とがった ひかり。きらん */
function Star({ x, y, r, rotate = 0 }: { readonly x: number; readonly y: number; readonly r: number; readonly rotate?: number }) {
  return <path d={`M0 ${-r} Q0 0 ${r} 0 Q0 0 0 ${r} Q0 0 ${-r} 0 Q0 0 0 ${-r} Z`} fill="#ffd24a" transform={`translate(${x} ${y}) rotate(${rotate})`} />
}

/** かい(ほたてがたの ひらたい かい)。x, y は まんなか */
function Shell({ x, y, size, rotate = 0 }: { readonly x: number; readonly y: number; readonly size: number; readonly rotate?: number }) {
  if (size <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`}>
      <path d="M-3.4 1.6 Q-4 -2.6 0 -3.4 Q4 -2.6 3.4 1.6 Q0 3 -3.4 1.6 Z" fill="#f9d9e0" />
      <path d="M0 2.4 L-2.4 -2.4 M0 2.4 L0 -3 M0 2.4 L2.4 -2.4" stroke="#e8a7b8" strokeWidth="0.45" strokeLinecap="round" />
      <path d="M-1.4 2.6 h2.8 v0.8 h-2.8 Z" fill="#e8a7b8" />
    </g>
  )
}

/** かいが 化ける しゅんかん の きらきら と ひかりの たま */
function Magic({ t }: SceneProps) {
  const p = span(t, SWAP - 0.1, SWAP + 0.55)
  const flash = Math.sin(span(t, SWAP - 0.15, SWAP + 0.4) * Math.PI)
  const targets: readonly Pt[] = [[56, 52], [57, 64], [62, 76]]
  const fly = span(t, SWAP + 0.05, SWAP + 0.45, easeOut)
  return (
    <>
      {flash > 0 && <circle cx={SHELL_REST[0]} cy={SHELL_REST[1]} r={2 + flash * 7} fill="#fff6c8" opacity={flash * 0.8} />}
      {p > 0 && p < 1 && [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2
        const d = 2 + p * 9
        return <circle key={i} cx={SHELL_REST[0] + Math.cos(a) * d} cy={SHELL_REST[1] + Math.sin(a) * d} r={Math.max(0, 1.4 * (1 - p))} fill="#ffd24a" />
      })}
      {fly > 0 && fly < 1 && targets.map((to, i) => {
        const [x, y] = lerpPt(SHELL_REST, to, fly)
        return <Star key={i} x={x} y={y - Math.sin(fly * Math.PI) * 4} r={2.4 * (1 - fly * 0.4)} rotate={fly * 180} />
      })}
    </>
  )
}

/** 3・4画目の 上に のびる、化けるときの 金色の ひかり */
function MagicBeams({ t }: SceneProps) {
  const beam = span(t, SWAP + 0.05, SWAP + 0.6, easeOut)
  const show = during(t, SWAP + 0.05, INK - 0.1, 0.3)
  if (beam <= 0 || show <= 0) return null
  return (
    <g opacity={show}>
      {([3, 4] as const).map((n) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color="#fff1b8" width={5.4} opacity={0.75} from={1 - beam} to={1} />
          <Bone char={CHAR} n={n} color="#ffd24a" width={2.2} from={1 - beam} to={1} />
        </g>
      ))}
    </g>
  )
}

/* ───── 子ども ───── */

const HANG: Limb = { swing: 4, bend: 8 }
/** かいを むねの まえで にぎる */
const HOLD: Limb = { swing: 34, bend: 78 }
const CHEER: Limb = { swing: 150, bend: 18 }

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  // かいを おく: 下の いたの ひだりはし へ 手を のばす
  const put: Limb = { to: [SHELL_REST[0] - 0.5, SHELL_REST[1] - 1.2] }
  const left = keyed<Limb>(t, [[PUT_FROM - 0.1, HOLD], [PUT_AT, put], [PUT_AT + 0.4, put], [PUT_AT + 0.9, HANG], [JOY + 0.1, HANG], [JOY + 0.5, CHEER]], mixLimb)
  const right = mixLimb(walking.pose.rightArm ?? HANG, CHEER, span(t, JOY + 0.1, JOY + 0.5, easeInOut))
  const bow = mix(t, PUT_FROM, PUT_AT, 0, 12, easeInOut) * (1 - span(t, PUT_AT + 0.4, PUT_AT + 0.9))
  const jump = span(t, JUMP_FROM, JUMP_TO)
  const face = t >= SWAP + 0.7 ? 'joy' : t >= SWAP - 0.1 ? 'surprised' : t >= PUT_FROM ? 'normal' : 'worried'
  return {
    ...walking,
    y: FLOOR,
    look: LOOKS.boy,
    face,
    lift: Math.abs(Math.sin(jump * Math.PI * 2)) * 2.6 * (jump > 0 && jump < 1 ? 1 : 0),
    opacity: span(t, WALK_FROM - 0.4, WALK_FROM - 0.2),
    pose: { ...walking.pose, leftArm: left, rightArm: right, torso: bow, head: t < PUT_FROM ? 6 : 0 },
  }
}

/* ───── おみせの おじさん ───── */

function shopAt(t: number): PersonProps {
  const hello: Limb = { swing: 140, bend: 30 + wave(t, 0.55) * 10 }
  // 品物が ならぶと、てのひらを たなへ さしむける
  const present: Limb = { to: [73, 62] }
  const right = keyed<Limb>(t, [[1.4, HANG], [1.7, hello], [WALK_TO, hello], [WALK_TO + 0.35, HANG], [GOODS_TOP, HANG], [GOODS_TOP + 0.35, present], [JUMP_TO + 0.5, present], [JUMP_TO + 1.0, HANG]], mixLimb)
  const nod = Math.max(0, Math.sin(span(t, PUT_AT, PUT_AT + 0.7) * Math.PI)) * 9
  return {
    x: SHOP_X,
    y: FLOOR,
    build: 'adult',
    height: SHOP_HEIGHT,
    facing: 'left',
    look: { ...LOOKS.man, top: '#f2c14e', bottom: '#6b5a4a' },
    face: t >= SWAP + 0.6 ? 'joy' : 'smile',
    opacity: span(t, 0.5, 0.7),
    pose: { rightArm: right, leftArm: HANG, head: nod, torso: nod * 0.4 },
  }
}

/** おみせの やねの 上に とまる すずめ。ぴかっと 光ると おどろいて とんでいく */
function Sparrow({ t }: SceneProps) {
  const arrive = span(t, 1.3, 2.0, easeOut)
  const leave = span(t, SWAP, SWAP + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Pt = [64, 43.2]
  const x = arrive < 1 ? lerp(118, perch[0], arrive) : lerp(perch[0], 6, leave)
  const y = arrive < 1 ? lerp(8, perch[1], arrive) - Math.sin(arrive * Math.PI) * 5 : lerp(perch[1], -4, leave)
  const flying = arrive < 1 || leave > 0
  return <Bird x={x} y={y} t={t} flying={flying} facing={leave > 0 ? 'left' : arrive < 1 ? 'left' : 'right'} color="#a8743f" dark="#7d5230" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const shop = shopAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  // かいは 手の中 → おいた しゅんかん から いたの 上。ぷるぷる ふるえて、ぴかっと きえる
  const shellPos = lerpPt(hand, SHELL_REST, span(t, PUT_AT - 0.1, PUT_AT + 0.2))
  const shellSize = 1.25 * (1 - span(t, SWAP - 0.05, SHELL_GONE, easeInOut)) * (t >= WALK_FROM - 0.4 ? 1 : 0)
  const shake = t >= WIGGLE && t < SWAP ? wave(t, 0.12) * 14 : 0
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[22, 20]} clouds={[[88, 14, 0.7]]} tufts={[4, 30, 100]} />
        <Stall t={t} />
        <Sparrow t={t} />
        <Goods t={t} />
        <Person {...shop} />
        <Person {...kid} />
        <Shell x={shellPos[0]} y={shellPos[1]} size={shellSize} rotate={shake} />
        <Question x={head[0] + 9} y={head[1] - 8} show={during(t, WALK_TO + 0.1, WORRY_TO, 0.25)} t={t} size={1} />
        <Sweat t={t} x={head[0] - 4} y={head[1] - 4} show={during(t, WALK_TO, PUT_FROM, 0.2)} dir={-1} />
        <Magic t={t} />
        <MagicBeams t={t} />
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
    { at: 0, label: 'おみせの たなが たつ', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが かいを にぎって やってくる' },
    { at: WALK_TO, label: 'しなものが なくて こまる' },
    { at: PUT_AT, label: 'かいを いたに おく', sound: 'pop' },
    { at: SWAP, label: 'かいが ぴかっと ひかる', sound: 'pop' },
    { at: GOODS_TOP, label: 'りんご・さかな・こめ に 化ける' },
    { at: JOY, label: '大よろこびで ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '貨 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
