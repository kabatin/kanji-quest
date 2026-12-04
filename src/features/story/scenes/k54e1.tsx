/*
 * 員(いん): 口で かぞえながら、貝を ひとりに ひとつずつ くばる。みんなが そろって「全員」。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(口)    … 子どもが「いち、に、さん」と かぞえる ふきだし(まわりの 3本の線)
 *   4画目(丨)         … 貝を ならべた たなの 左がわ
 *   5画目(冂の わく)   … たなの 右がわ と てっぺん(はこの かたち)
 *   6・7・8画目(三)   … たなの 3だんの いた(貝が のっている)
 *   9・10画目(ハ)     … たなの 左右の あし
 *
 * ながれ
 *   貝の たなが たつ → かごを もった子が あるいてきて、ふきだしが 出る(まだ 少し こまった顔)
 *   → ともだち 3人が ならんで やってくる
 *   → 「いち」: 1人目に 貝を ひとつ わたす(ふきだしに まるが 1つ)→ 1人目は よろこんで 左へ
 *   → 「に」「さん」: おなじように 2人目・3人目 → かごの 貝が へる
 *   → みんなが 貝を もって 正面を むき、くばった子も 手を あげて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「員」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。足もとの y で 前後を きめる(ByDepth)。
 * ふきだし・たな・貝・かご の 貝 は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, ByDepth, LOOKS, mixLimb, PALETTE, Person, personRig, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '員'

type Pt = readonly [number, number]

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

/** くぎり の時間(秒) */
const MAIN_WALK_END = 1.6
const BUBBLE = 1.7
/** 「いち」「に」「さん」で 貝を わたす しゅんかん */
const GIVE: readonly number[] = [2.6, 4.7, 6.4]
const FINALE = 7.9
const INK = 8.2
const DONE = 11.0
const DURATION = 11.7

/* ───── 場所 ───── */
const MAIN_X = 56
const MAIN_Y = 94
const FRIEND_Y = 98
const HEIGHT = 44
/** 貝を うけとる 場所(くばる子の 手の とどく ところ) */
const SPOT_X = 74
/** うけとった あと に ならぶ 場所(左から) */
const LINEUP_X: readonly number[] = [10, 24, 38]
/** 手わたし の 手の 場所・かごの 中の 貝を とる 場所 */
const HAND_OVER: Pt = [67, 71.5]
const BASKET_HAND: Pt = [MAIN_X + 7, 73]
const TAKE: Pt = [MAIN_X + 6.5, 74.5]

const SHELL_PINK = '#f6b9c4'
const SHELL_RIDGE = '#e58aa0'
const SHELL_BASE = '#ecd9bd'
const WOOD_LIGHT = '#f3e0c4'
const BUBBLE_LINE = '#8b95a8'

/** 貝(ほたて)。x, y は ちょうつがい の 少し 上 */
function Shell({ x, y, size = 1, rotate = 0 }: { readonly x: number; readonly y: number; readonly size?: number; readonly rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`}>
      <path d="M0 1.6 L-3 -0.9 Q-3.4 -3.6 0 -3.9 Q3.4 -3.6 3 -0.9 Z" fill={SHELL_PINK} />
      <path d="M0 1.4 L-1.6 -3.4 M0 1.4 L0 -3.8 M0 1.4 L1.6 -3.4" stroke={SHELL_RIDGE} strokeWidth="0.45" strokeLinecap="round" fill="none" />
      <rect x="-1.4" y="1" width="2.8" height="1.1" rx="0.5" fill={SHELL_BASE} />
    </g>
  )
}

/* ───── 貝の たな(4〜10画目): 3だん の いた と 2本の あし ───── */
function ShellStand({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const boards: readonly { readonly y: number; readonly xs: readonly number[] }[] = [
    { y: 53, xs: [38.5, 44.5, 66, 71] },
    { y: 65, xs: [38, 43.5, 67, 72.5] },
    { y: 78, xs: [39, 44.5, 66.5, 71.5] },
  ]
  return (
    <Layer scaleY={rise} origin={[55, 100]} opacity={span(t, 0, 0.2)}>
      <ellipse cx="55" cy="99.4" rx="30" ry="2.4" fill="#000000" opacity="0.1" />
      <rect x="34.5" y="40" width="41" height="40.5" rx="2" fill={WOOD_LIGHT} />
      {[4, 5, 6, 7, 8, 9, 10].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n >= 9 ? 2.6 : 2.4} />
      ))}
      {boards.map(({ y, xs }) =>
        xs.map((x, i) => <Shell key={`${y}-${x}`} x={x} y={y - 2.2} size={0.62} rotate={(i % 2 === 0 ? -1 : 1) * 6} />),
      )}
    </Layer>
  )
}

/* ───── ふきだし(1〜3画目): かぞえるたびに まるが ふえる ───── */
function CountBubble({ t, tip }: { readonly t: number; readonly tip: Pt }) {
  const pop = span(t, BUBBLE, BUBBLE + 0.4, backOut)
  if (pop <= 0) return null
  const dotX = [42, 53, 64]
  return (
    <Layer scale={pop} origin={[53, 30]}>
      <rect x="31" y="12" width="45" height="18.4" rx="4" fill="#ffffff" opacity="0.96" />
      <path d={`M46 29.5 L53 29.5 L${tip[0].toFixed(1)} ${tip[1].toFixed(1)} Z`} fill="#ffffff" opacity="0.96" />
      {[1, 2, 3].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={BUBBLE_LINE} width={1.4} />
      ))}
      {dotX.map((x, i) => {
        const p = Math.max(0, span(t, GIVE[i] - 0.05, GIVE[i] + 0.3, backOut))
        return p > 0 ? <circle key={x} cx={x} cy={21.4} r={2.7 * p} fill="#ff8f5a" /> : null
      })}
    </Layer>
  )
}

/* ───── くばる子 ───── */
const HANG: Limb = { swing: 5, bend: 12 }
const CHEER_ARM: Limb = { swing: 150, bend: 15 }

function mainAt(t: number): PersonProps {
  const walking = walk(t, { from: -10, to: MAIN_X, start: 0.1, end: MAIN_WALK_END, build: 'child', height: HEIGHT })
  const turn = turnAround(t, FINALE, 'right', 'front')
  const left: Limb = { to: [walking.x + 7, BASKET_HAND[1]] }
  const giving = keyed<Limb>(
    t,
    [
      [MAIN_WALK_END + 0.1, HANG],
      ...GIVE.flatMap((g): readonly (readonly [number, Limb])[] => [
        [g - 0.75, HANG],
        [g - 0.4, { to: TAKE }],
        [g, { to: HAND_OVER }],
        [g + 0.4, HANG],
      ]),
      [FINALE, HANG],
      [FINALE + 0.4, CHEER_ARM],
    ],
    mixLimb,
  )
  const counting = GIVE.some((g) => t >= g - 0.1 && t < g + 0.45)
  const face = t >= FINALE ? 'joy' : counting ? 'joy' : t >= GIVE[0] - 0.9 ? 'smile' : 'worried'
  return {
    ...walking,
    ...(t >= FINALE ? turn : {}),
    y: MAIN_Y,
    look: LOOKS.boy,
    face,
    pose: { ...walking.pose, leftArm: left, rightArm: t < MAIN_WALK_END + 0.1 ? walking.pose.rightArm : giving, head: counting ? -4 : 0 },
  }
}

/* ───── ともだち ───── */
type Seg = { readonly from: number; readonly to: number; readonly start: number; readonly end: number }

/** 場所の 順番(つぎの から が 前の to)。いま あるいている 区間 を えらぶ */
function friendSegs(i: number): readonly Seg[] {
  const queueX = SPOT_X + 13 * i
  const g = GIVE[i]
  const arrive: Seg = { from: 132, to: queueX, start: 0.8 + i * 0.3, end: 2.3 + i * 0.4 }
  const advance: readonly Seg[] = i === 0 ? [] : [{ from: queueX, to: SPOT_X, start: g - 1.2, end: g - 0.5 }]
  const leave: Seg = { from: SPOT_X, to: LINEUP_X[i], start: g + 0.6, end: g + 0.6 + (SPOT_X - LINEUP_X[i]) / 42 }
  return [arrive, ...advance, leave]
}

function friendAt(t: number, i: number): PersonProps & { readonly shellAt: boolean } {
  const segs = friendSegs(i)
  const g = GIVE[i]
  const seg = [...segs].reverse().find((s) => t >= s.start) ?? segs[0]
  const walking = walk(t, { ...seg, build: 'child', height: HEIGHT, step: 20 })
  const endT = segs[segs.length - 1].end
  const turn = turnAround(t, endT + 0.15, 'left', 'front')
  const fromX = walking.x
  // うけとる: 手を さしだす → もったまま むねの まえ
  const receive: Limb = { to: HAND_OVER }
  const carry: Limb = { to: [fromX - 5, FRIEND_Y - 27] }
  const idle = walking.pose.rightArm ?? HANG
  const right = keyed<Limb>(t, [[g - 0.6, idle], [g - 0.3, receive], [g + 0.25, receive], [g + 0.55, carry]], mixLimb)
  const holding = t >= g - 0.6
  const face = t >= g - 0.05 ? 'joy' : t >= g - 1.0 ? 'smile' : 'normal'
  return {
    ...walking,
    ...(t >= endT ? turn : {}),
    y: FRIEND_Y,
    look: [LOOKS.girl, LOOKS.little, { ...LOOKS.boy, top: '#e8647a' }][i],
    face,
    pose: { ...walking.pose, rightArm: holding ? right : idle },
    shellAt: t >= g,
  }
}

function Friend({ t, i }: { readonly t: number; readonly i: number }) {
  const { shellAt, ...props } = friendAt(t, i)
  const hand = personRig(props).world.arms.right.end
  return (
    <>
      <Person {...props} />
      {shellAt && <Shell x={hand[0]} y={hand[1] - 1.2} size={0.8} />}
    </>
  )
}

/** かごの 中の 貝(わたすたびに へる) */
function BasketShells({ t, x }: { readonly t: number; readonly x: number }) {
  const given = GIVE.filter((g) => t >= g - 0.38).length
  const left = 5 - given
  const spots: readonly Pt[] = [[-2.8, -0.6], [0, -1.2], [2.8, -0.5], [-1.2, -2.4], [1.6, -2.3]]
  return (
    <>
      {spots.slice(0, left).map(([dx, dy], k) => (
        <Shell key={k} x={x + dx} y={BASKET_HAND[1] + 4.2 + dy} size={0.6} rotate={dx * 5} />
      ))}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const main = mainAt(t)
  const rig = personRig(main)
  const head = rig.world.head
  const rightHand = rig.world.arms.right.end
  // 手に 貝を もっている あいだ: かごから とって、わたす まで
  const carrying = GIVE.some((g) => t >= g - 0.38 && t < g)
  const basketX = (main.x ?? MAIN_X) + 7.5
  const basket = (
    <>
      <Basket x={basketX} y={BASKET_HAND[1] + 4.2} width={10} />
      <BasketShells t={t} x={basketX} />
    </>
  )
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const perch = span(t, 0.6, 1.4, easeOut)
  const items = [
    {
      key: 'main',
      z: MAIN_Y,
      node: (
        <>
          <Person {...main} held={basket} />
          {carrying && <Shell x={rightHand[0]} y={rightHand[1] - 1.2} size={0.8} />}
        </>
      ),
    },
    ...[0, 1, 2].map((i) => ({ key: `friend${i}`, z: FRIEND_Y + i * 0.01, node: <Friend t={t} i={i} /> })),
  ]
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <ShellStand t={t} />
        {perch > 0 && <Bird x={69 + (1 - perch) * 40} y={38.4 - (1 - perch) * 14} t={t} flying={perch < 1} facing="left" />}
        <ByDepth items={items} />
        <CountBubble t={t} tip={[head[0] - 1, head[1] - 9]} />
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
    { at: 0, label: '貝を ならべた たなが たつ', sound: 'pop' },
    { at: 0.8, label: 'ともだちが ならんで やってくる' },
    { at: BUBBLE, label: '口で かぞえはじめる', sound: 'pop' },
    { at: GIVE[0], label: 'いち! 貝を ひとつ わたす', sound: 'pop' },
    { at: GIVE[1], label: 'に!', sound: 'pop' },
    { at: GIVE[2], label: 'さん!', sound: 'pop' },
    { at: FINALE, label: 'ぜんいん に くばれた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '員 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
