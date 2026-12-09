/*
 * 蚕(かいこ): くわの 葉を たべて、きらきらの 糸を はく 天の 虫。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … くわの木の いちばん上の 太い えだ(みきから 左へ)
 *   2画目(一)  … その下の えだ。はらぺこの かいこが この上を あるく
 *   3画目(ノ)  … 上の えだから 左下へ たれさがる えだ
 *   4画目(丶)  … みきから 左上へ のびる えだ(みきに つながる)
 *   5・6・7画目 … まゆ(口の形)。5 = 左がわ、6 = 上と右がわ、7 = 下がわ
 *   8画目(丨)  … えだから たれる 糸。まゆの まん中を 通って 下へ
 *   9画目(一)  … 地面に 横たえた たな(いた)
 *   10画目(㇏) … その たなを ささえる つっかえぼう
 *   (虫 = かいこ の まゆ、天 = 空へ ひろがる くわの木)
 *
 * ながれ
 *   くわの木が そだつ → はらぺこの かいこが みきの かげから でてきて、葉に むかう
 *   → もぐもぐ たべて まるまる ふとる → おなかが いっぱいで ねむくなり、糸を はいて ぶらさがる
 *   → 糸で ぐるぐる まゆに なる → きらきら ひかる まゆ → ほね が ひかって、絵が うすくなり、字「蚕」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Hearts, PALETTE } from '../sceneFigures'

const CHAR = '蚕'

/** くぎり の時間(秒) */
const CRAWL = 1.0
const EAT = 2.5
const FULL = 4.4
const SWING = 4.7
const DROP = 5.4
const WRAP = 6.2
const COCOON = 7.0
const GLINT = 7.7
const INK = 8.5
const DONE = 11.2
const DURATION = 12

/** 2画目の えだ(上の 面)と、かいこ の 大きさ */
const BRANCH_HALF = 2.4
const SEG_GAP = 3.8
const SEG_R = 3.3
const SEGMENTS = 5
/** 葉(2画目の えだ の 上): 左はし と はば。右から たべられる */
const LEAF_X0 = 40
const LEAF_W = 22
const BITES = 5
const LEAF_LEFT_AFTER = 0.3
/** 糸が たれる x と、えだの 下 */
const THREAD_X = 56
const BRANCH_UNDER = 37.6
const DROP_DISTANCE = 24.5
/** まゆ の まんなか と 大きさ(5・6・7画目の 口の形) */
const COCOON_C: readonly [number, number] = [55.5, 69]
const COCOON_RX = 17.5
const COCOON_RY = 10.8
const TRAY_Y = 91.4

const WORM = '#fbf5e6'
const WORM_EDGE = '#e3d6b8'
const WORM_HEAD = '#f3d9a4'
const SILK = '#ffffff'
const SILK_EDGE = '#cfe0ec'
const COCOON_COLOR = '#fffdf3'
const COCOON_SHADE = '#eee3c9'

/** 2画目の えだの まん中の y(右へ すこし のぼる) */
function branchY(x: number): number {
  return 37 - (x - 26.8) * 0.0805
}
function branchTop(x: number): number {
  return branchY(x) - BRANCH_HALF
}

type Mood = 'worried' | 'eat' | 'sleepy' | 'closed'

interface Segment {
  readonly x: number
  readonly y: number
  readonly r: number
}

interface WormState {
  readonly segments: readonly Segment[]
  /** あたまの むき(mirror した 座標で 前 = +x。度) */
  readonly phi: number
  readonly mood: Mood
  readonly chew: number
  readonly onBranch: number
  readonly opacity: number
}

/** たべる 葉の 右はし(もぐもぐ ごとに 1口 ぶん すすむ)と、いまの 口の ひらき */
function biteState(t: number): { readonly edge: number; readonly dip: number; readonly p: number } {
  const p = span(t, EAT, FULL)
  const k = Math.min(p * BITES, BITES)
  const whole = Math.min(Math.floor(k), BITES - 1)
  const frac = k - whole
  const advance = p >= 1 ? 1 : (whole + easeInOut(Math.min(1, Math.max(0, (frac - 0.35) / 0.65)))) / BITES
  const scale = 1 - (1 - LEAF_LEFT_AFTER) * advance
  const dip = p >= 1 || p <= 0 ? 0 : Math.sin(Math.min(1, frac / 0.35) * Math.PI)
  return { edge: LEAF_X0 + LEAF_W * scale, dip, p }
}

function wormMood(t: number): Mood {
  if (t < EAT) return 'worried'
  if (t < FULL) return 'eat'
  if (t < WRAP) return 'sleepy'
  return 'closed'
}

/** かいこ の からだ。えだの 上を はう → おなかが いっぱい → 糸で ぶらさがる */
function wormAt(t: number): WormState {
  const bite = biteState(t)
  const fat = 1 + 0.28 * bite.p
  const radius = (i: number) => SEG_R * fat * (i === 0 ? 1.14 : 1 - 0.035 * i)
  const mood = wormMood(t)
  // あたま の x: みきの かげから 葉の 右はし まで はって、そのあと 葉を たべて すすむ
  const headX = t < EAT ? mix(t, CRAWL, EAT - 0.1, 80, LEAF_X0 + LEAF_W + 3, easeInOut) : bite.edge + 3
  const crawling = t < EAT - 0.1 && t > CRAWL ? 1 : 0

  if (t < FULL) {
    const segments = Array.from({ length: SEGMENTS }, (_, i) => {
      const x = headX + i * SEG_GAP * 0.9968
      const arch = crawling * Math.max(0, Math.sin(t * 10 - i * 0.9)) * 1.1
      const dip = i === 0 ? bite.dip * 1.3 : i === 1 ? bite.dip * 0.5 : 0
      return { x, y: branchTop(x) - radius(i) - arch + dip, r: radius(i) }
    })
    return { segments, phi: bite.dip * 14, mood, chew: bite.dip, onBranch: 1, opacity: span(t, 0.7, 0.9) }
  }

  // ここから しっぽ を じく に、ぶらさがる むき へ まわす
  const tailX = headX + (SEGMENTS - 1) * SEG_GAP * 0.9968
  const tailLie: readonly [number, number] = [tailX, branchTop(tailX) - radius(SEGMENTS - 1)]
  const swing = span(t, SWING, DROP, easeInOut)
  const fall = span(t, DROP, WRAP, easeInOut)
  const wrap = span(t, WRAP, COCOON + 0.4)
  const sway = Math.sin((t - WRAP) * 7) * 0.5 * Math.sin(wrap * Math.PI)
  const theta = mix(swing, 0, 1, Math.PI - 0.08, Math.PI / 2) + (t >= WRAP ? sway : 0)
  const pivotX = mix(swing, 0, 1, tailLie[0], THREAD_X)
  const pivotY = mix(swing, 0, 1, tailLie[1], BRANCH_UNDER) + DROP_DISTANCE * fall
  const segments = Array.from({ length: SEGMENTS }, (_, i) => {
    const d = (SEGMENTS - 1 - i) * SEG_GAP
    return { x: pivotX + Math.cos(theta) * d, y: pivotY + Math.sin(theta) * d, r: radius(i) }
  })
  const opacity = 1 - span(t, COCOON + 0.2, COCOON + 0.8)
  return { segments, phi: (theta - Math.PI) * (180 / Math.PI), mood, chew: 0, onBranch: 1 - swing, opacity }
}

/** かいこ の かお(前 = +x、せなか = -y の 形。左むき は 左右を ひっくり返して 描く) */
function WormHead({ x, y, r, phi, mood, chew }: { readonly x: number; readonly y: number; readonly r: number; readonly phi: number; readonly mood: Mood; readonly chew: number }) {
  const eyeX = r * 0.38
  const eyeY = -r * 0.22
  return (
    <g transform={`translate(${x} ${y}) rotate(${phi}) scale(-1 1)`}>
      <circle r={r} fill={WORM_HEAD} />
      <ellipse cx={r * 0.4} cy={r * 0.38} rx={r * 0.22} ry={r * 0.15} fill={PALETTE.cheek} opacity="0.75" />
      {mood === 'closed' || mood === 'sleepy' ? (
        <path d={`M${eyeX - 0.9} ${eyeY} q0.9 0.7 1.8 0`} fill="none" stroke={PALETTE.eye} strokeWidth="0.5" strokeLinecap="round" />
      ) : mood === 'eat' ? (
        <path d={`M${eyeX - 0.9} ${eyeY + 0.3} q0.9 -1.2 1.8 0`} fill="none" stroke={PALETTE.eye} strokeWidth="0.55" strokeLinecap="round" />
      ) : (
        <circle cx={eyeX} cy={eyeY} r="0.55" fill={PALETTE.eye} />
      )}
      {mood === 'worried' && <path d={`M${eyeX - 1.2} ${eyeY - 1.3} l2 -0.6`} stroke={PALETTE.hairDark} strokeWidth="0.4" strokeLinecap="round" />}
      {mood === 'worried' && <path d={`M${r * 0.5} ${r * 0.5} q0.7 -0.6 1.5 0`} fill="none" stroke={PALETTE.mouth} strokeWidth="0.45" strokeLinecap="round" />}
      {mood === 'eat' && <ellipse cx={r * 0.62} cy={r * 0.48} rx={0.9} ry={0.35 + chew * 0.85} fill={PALETTE.mouth} />}
      {(mood === 'sleepy' || mood === 'closed') && <path d={`M${r * 0.5} ${r * 0.48} q0.8 0.6 1.6 0`} fill="none" stroke={PALETTE.mouth} strokeWidth="0.45" strokeLinecap="round" />}
    </g>
  )
}

function Silkworm({ worm }: { readonly worm: WormState }) {
  const { segments, phi } = worm
  if (worm.opacity <= 0) return null
  const tail = segments[segments.length - 1]
  // 背中の むき(うしろの しっぽの つの)
  const rad = (phi * Math.PI) / 180
  const up = [Math.sin(rad), -Math.cos(rad)] as const
  return (
    <g opacity={worm.opacity}>
      {/* 小さな あし(えだに つかまる とき だけ) */}
      {worm.onBranch > 0.5 &&
        segments.slice(0, 3).map((s, i) => <ellipse key={`leg${i}`} cx={s.x} cy={s.y + s.r * 0.95} rx="1.1" ry="0.6" fill={PALETTE.soilDark} />)}
      {[...segments]
        .slice(1)
        .reverse()
        .map((s, k) => (
          <g key={`seg${k}`}>
            <circle cx={s.x} cy={s.y} r={s.r} fill={WORM} />
            <circle cx={s.x} cy={s.y} r={s.r} fill="none" stroke={WORM_EDGE} strokeWidth="0.5" strokeDasharray={`${s.r * 1.6} 20`} />
          </g>
        ))}
      {/* しっぽの つの */}
      <path d={`M${tail.x + up[0] * tail.r} ${tail.y + up[1] * tail.r} l${up[0] * 2 + up[1] * -0.6} ${up[1] * 2 + up[0] * 0.6} l${up[1] * 1.2} ${-up[0] * 1.2} Z`} fill={PALETTE.hairDark} />
      <WormHead x={segments[0].x} y={segments[0].y} r={segments[0].r} phi={phi} mood={worm.mood} chew={worm.chew} />
    </g>
  )
}

/** くわの 葉(ハートがたの 先の とがった 葉)。x, y は つけね */
function MulberryLeaf({ x, y, size, rotate, tone = PALETTE.leaf }: { readonly x: number; readonly y: number; readonly size: number; readonly rotate: number; readonly tone?: string }) {
  return (
    <Layer x={x} y={y} rotate={rotate} scale={size}>
      <path d="M0 0 C-4.6 -1.8 -5 -7.6 0 -11 C5 -7.6 4.6 -1.8 0 0 Z" fill={tone} />
      <path d="M0 -0.5 L0 -8.6 M0 -4 l-2 -1.8 M0 -4 l2 -1.8" fill="none" stroke={PALETTE.leafLight} strokeWidth="0.55" strokeLinecap="round" />
    </Layer>
  )
}

/** くわの木: えだ(画の線)と、みき。かいこ が 出てくる みき は、かいこ より 手前に 描く */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.5, backOut)
  const limbs = [span(t, 0.1, 0.5, easeOut), span(t, 0.2, 0.6, easeOut), span(t, 0.4, 0.85, easeOut), span(t, 0.35, 0.75, easeOut)]
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="97" cy="98" rx={13 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      {[1, 2, 3, 4].map((n, i) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 3 ? 5.4 : 4.8} from={0} to={limbs[i]} />
      ))}
      {/* 1・2画目の 右はし を みきへ つなぐ */}
      <path d="M86 14 L96 15 M84 32.3 L96 31.4" fill="none" stroke={PALETTE.bark} strokeWidth="4.8" strokeLinecap="round" opacity={limbs[0]} />
      {/* 葉: 上の えだ から ぴょこんと */}
      <Layer opacity={span(t, 0.6, 1)} rotate={sway * 0.6} origin={[55, 14]}>
        <MulberryLeaf x={26} y={13} size={0.85} rotate={-25} />
        <MulberryLeaf x={38} y={13} size={1} rotate={12} tone={PALETTE.leafDark} />
        <MulberryLeaf x={52} y={13.5} size={0.9} rotate={-10} />
        <MulberryLeaf x={66} y={13.5} size={1.05} rotate={18} tone={PALETTE.leafDark} />
        <MulberryLeaf x={78} y={14} size={0.9} rotate={-4} />
        {/* たれた えだ と もう1本の えだ の 葉 */}
        <MulberryLeaf x={30} y={62} size={0.8} rotate={-70} />
        <MulberryLeaf x={18} y={70} size={0.85} rotate={-100} tone={PALETTE.leafDark} />
        <MulberryLeaf x={78} y={52} size={0.8} rotate={70} tone={PALETTE.leafDark} />
        <MulberryLeaf x={88} y={62} size={0.85} rotate={40} />
      </Layer>
    </>
  )
}

/** みき(かいこ の 手前) */
function Trunk({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <Layer scaleY={grow} origin={[97, 98]}>
        <path d="M91 98 Q93.6 86 93.4 70 Q93 40 94 6 L102.6 6 Q102 40 102.4 70 Q102.6 86 104.6 98 Z" fill={PALETTE.bark} />
        <path d="M97.4 30 q1 5 0 10 M99 62 q-1 4 0 9" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer opacity={span(t, 0.5, 1)} rotate={sway * 0.5} origin={[98, 12]}>
        <circle cx="96" cy="8" r="9" fill={PALETTE.leafDark} />
        <circle cx="103" cy="12" r="7.5" fill={PALETTE.leaf} />
        <circle cx="92" cy="14" r="5.4" fill={PALETTE.leaf} />
      </Layer>
    </>
  )
}

/** 地面の たな(9画目)と つっかえぼう(10画目) */
function Tray({ t }: SceneProps) {
  const grow = span(t, 0.25, 0.8, easeOut)
  return (
    <>
      <Bone char={CHAR} n={9} color={PALETTE.wood} width={4.4} to={grow} />
      <Bone char={CHAR} n={10} color={PALETTE.barkDark} width={3.6} to={grow} />
    </>
  )
}

/** 葉: 2画目の えだ の 上。右の はし から たべられる(あなの かたちに は しない: 切り口を まっすぐに) */
function Leaf({ edge }: { readonly edge: number }) {
  return (
    <>
      <clipPath id="k8695-leaf-clip">
        <rect x="30" y="0" width={Math.max(0, edge - 30)} height="100" />
      </clipPath>
      <g clipPath="url(#k8695-leaf-clip)" transform="rotate(-4.6 51 33)">
        <path d="M38 33.4 Q51 22.6 63 33.4 Q51 37.4 38 33.4 Z" fill={PALETTE.leaf} />
        <path d="M38.4 33.2 Q51 29.4 62.6 33.2" fill="none" stroke={PALETTE.leafLight} strokeWidth="0.7" strokeLinecap="round" />
        <path d="M46 31.4 l3 1.4 M53 29.6 l3.4 2.4" fill="none" stroke={PALETTE.leafLight} strokeWidth="0.5" strokeLinecap="round" />
      </g>
    </>
  )
}

/** もぐもぐ の たびに ちる 葉の かけら */
function Crumbs({ t }: { readonly t: number }) {
  const per = (FULL - EAT) / BITES
  return (
    <>
      {Array.from({ length: BITES }, (_, j) => {
        const start = EAT + j * per + per * 0.5
        const p = span(t, start, start + 0.6)
        if (p <= 0 || p >= 1) return null
        const edge = biteState(start + 0.001).edge
        return [0, 1, 2].map((m) => (
          <circle key={`${j}-${m}`} cx={edge + 1 + m * 1.4 - p * 1.2} cy={branchTop(edge) - 1.4 + p * p * 11 + m * 0.6} r={0.75 - m * 0.12} fill={PALETTE.leaf} opacity={1 - p} />
        ))
      })}
    </>
  )
}

/** はらぺこ の おなかの ふるえ(ぐうぐう) */
function Rumble({ worm, show }: { readonly worm: WormState; readonly show: number }) {
  if (show <= 0) return null
  const mid = worm.segments[2]
  const k = wave(Math.abs(mid.x), 0.5)
  return (
    <g opacity={show} fill="none" stroke={PALETTE.mouth} strokeWidth="0.6" strokeLinecap="round">
      <path d={`M${mid.x - 3} ${mid.y - 6.4 + k * 0.4} q3 -1.6 6 0`} />
      <path d={`M${mid.x - 2 + k} ${mid.y - 8.6} q2 -1.2 4 0`} />
    </g>
  )
}

/** 星の きらり(4つの とがり) */
function Glint({ x, y, p, size }: { readonly x: number; readonly y: number; readonly p: number; readonly size: number }) {
  const k = Math.max(0, Math.sin(Math.min(1, Math.max(0, p)) * Math.PI))
  if (k <= 0) return null
  return (
    <path d="M0 -4 Q0.6 -0.6 4 0 Q0.6 0.6 0 4 Q-0.6 0.6 -4 0 Q-0.6 -0.6 0 -4 Z" fill="#fffbe0" transform={`translate(${x} ${y}) scale(${k * size}) rotate(${p * 40})`} />
  )
}

/** 糸、ぐるぐる まき、まゆ */
function Silk({ t, thread }: { readonly t: number; readonly thread: readonly [number, number] }) {
  const show = span(t, SWING, SWING + 0.15)
  const wrap = span(t, WRAP, COCOON + 0.3)
  const fill = span(t, COCOON, COCOON + 0.7)
  const tail = span(t, COCOON + 0.5, GLINT, easeOut)
  const bounce = Math.sin(span(t, COCOON + 0.5, COCOON + 1.1) * Math.PI) * 0.05
  return (
    <>
      {show > 0 && (
        <>
          <line x1={THREAD_X} y1={branchY(THREAD_X)} x2={thread[0]} y2={thread[1]} stroke={SILK_EDGE} strokeWidth="1.5" strokeLinecap="round" />
          <line x1={THREAD_X} y1={branchY(THREAD_X)} x2={thread[0]} y2={thread[1]} stroke={SILK} strokeWidth="0.8" strokeLinecap="round" />
        </>
      )}
      {tail > 0 && (
        <>
          <line x1={THREAD_X} y1={COCOON_C[1] + COCOON_RY - 1} x2={THREAD_X} y2={mix(tail, 0, 1, COCOON_C[1] + COCOON_RY - 1, TRAY_Y)} stroke={SILK_EDGE} strokeWidth="1.5" strokeLinecap="round" />
          <line x1={THREAD_X} y1={COCOON_C[1] + COCOON_RY - 1} x2={THREAD_X} y2={mix(tail, 0, 1, COCOON_C[1] + COCOON_RY - 1, TRAY_Y)} stroke={SILK} strokeWidth="0.8" strokeLinecap="round" />
        </>
      )}
      {/* ぐるぐる まく 糸 */}
      {wrap > 0 &&
        [0, 1, 2, 3, 4, 5].map((k) => {
          const p = span(t, WRAP + k * 0.18, WRAP + k * 0.18 + 0.55, easeOut)
          if (p <= 0) return null
          return (
            <ellipse
              key={k}
              cx={COCOON_C[0]}
              cy={COCOON_C[1]}
              rx={COCOON_RX * (0.55 + 0.45 * p) * 0.95}
              ry={COCOON_RY * (0.55 + 0.4 * p)}
              fill="none"
              stroke={SILK}
              strokeWidth="1.1"
              opacity={0.9 * (1 - fill)}
              transform={`rotate(${-34 + k * 14 + Math.sin(t * 5 + k) * 3} ${COCOON_C[0]} ${COCOON_C[1]})`}
            />
          )
        })}
      {fill > 0 && (
        <Layer scale={1 + bounce} origin={COCOON_C} opacity={fill}>
          <ellipse cx={COCOON_C[0]} cy={COCOON_C[1]} rx={COCOON_RX} ry={COCOON_RY} fill={COCOON_COLOR} />
          <ellipse cx={COCOON_C[0] + 0.6} cy={COCOON_C[1] + 3.6} rx={COCOON_RX - 2.6} ry={COCOON_RY - 4.2} fill={COCOON_SHADE} opacity="0.7" />
          <path d={`M${COCOON_C[0] - 12} ${COCOON_C[1] - 2.4} q8 -6 20 -3.2 M${COCOON_C[0] - 14} ${COCOON_C[1] + 2} q12 -5 26 -1 M${COCOON_C[0] - 10} ${COCOON_C[1] + 5.4} q9 -3 19 0`} fill="none" stroke={WORM_EDGE} strokeWidth="0.6" strokeLinecap="round" />
          <ellipse cx={COCOON_C[0] - 8} cy={COCOON_C[1] - 4.6} rx="3.4" ry="1.3" fill="#ffffff" opacity="0.9" transform={`rotate(-18 ${COCOON_C[0] - 8} ${COCOON_C[1] - 4.6})`} />
        </Layer>
      )}
    </>
  )
}

/** まゆの 中で ぐっすり(「z」) */
function Sleep({ t }: { readonly t: number }) {
  const show = during(t, GLINT + 0.3, INK + 0.2, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.55].map((offset, i) => {
        const p = ((t - GLINT + offset) % 1.1) / 1.1
        return (
          <text key={offset} x={COCOON_C[0] + 17 + p * 4 + i * 3} y={COCOON_C[1] - 8 - p * 9} fontSize={4 + i * 1.4 + p * 1.6} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const worm = wormAt(t)
  const bite = biteState(t)
  const tail = worm.segments[SEGMENTS - 1]
  const head = worm.segments[0]
  const thread: readonly [number, number] = [tail.x, tail.y]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const butterfly = span(t, 0, 5.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tray t={t} />
        <Tree t={t} />
        {t < FULL && (
          <Layer opacity={span(t, 0.55, 0.85)}>
            <Leaf edge={bite.edge} />
          </Layer>
        )}
        <Silk t={t} thread={thread} />
        <Silkworm worm={worm} />
        <Crumbs t={t} />
        <Rumble worm={worm} show={during(t, CRAWL + 0.3, EAT, 0.2)} />
        <Hearts t={t} x={head.x - 2} y={head.y - 8} show={during(t, EAT + 0.8, FULL, 0.3)} />
        <Trunk t={t} />
        {butterfly > 0 && butterfly < 1 && <Butterfly x={-6 + butterfly * 42} y={48 + wave(t, 2.2) * 5 - butterfly * 10} t={t} />}
        <Glint x={46} y={63} p={(t - GLINT) / 0.9} size={1.1} />
        <Glint x={67} y={74} p={(t - GLINT - 0.35) / 0.9} size={0.9} />
        <Glint x={56} y={85} p={(t - GLINT - 0.7) / 0.9} size={0.8} />
        <Glint x={63} y={64} p={(t - GLINT - 1.1) / 0.9} size={0.7} />
        <Sleep t={t} />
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
    { at: 0, label: 'くわの木が そだつ', sound: 'pop' },
    { at: CRAWL, label: 'はらぺこの かいこが みきから でてくる' },
    { at: EAT, label: 'くわの葉を もぐもぐ', sound: 'pop' },
    { at: FULL, label: 'おなかいっぱい。ねむくなって 糸を はく' },
    { at: WRAP, label: '糸で ぐるぐる まゆに なる', sound: 'pop' },
    { at: GLINT, label: 'きらきらの まゆ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '蚕 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
