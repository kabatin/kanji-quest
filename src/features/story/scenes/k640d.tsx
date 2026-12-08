/*
 * 損(そん): 手に のせた かいが ころころ おちて、かずが へって しまう。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(扌) … 左の 子どもの 手。1画目は のばした うで、2画目は 子どもの どう と あし、
 *                      3画目は 手の 下の ななめの うで(だいたい 同じ 場所・向き)
 *   4・5・6画目(口) … みせの 上の かんばん(かずを あらわす 玉の いた)
 *   7〜11画目(貝)   … かいを ならべた たな。7画目は 左の はしら、8画目は 右の はしら と てっぺん、
 *                      9・10・11画目は たなの 3だん
 *   12・13画目       … たなの 左右の あし
 *
 * ながれ
 *   みせが できて、かんばんに 玉が 5こ ならぶ → 子どもが 手に かいを 5こ のせて あるいてくる
 *   → 「いち、に、さん…」と かぞえて うれしそう → ちょうちょに 気を とられて 上を 見る
 *   → 手が さがって、かいが ころころ おちて、たなの 下へ ころがっていく(玉も 1こずつ きえる)
 *   → 子どもが 気づいて「はっ」→ しょんぼり(のこりは 2こ)
 *   → ほね が ひかって、絵が うすくなり、字「損」が のこる
 *
 * 人は Person、あるきは walk。かいと たな と かんばん は ここで 描く。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, walk, type PersonProps } from '../sceneFigures'

const CHAR = '損'

/** くぎり の時間(秒) */
const WALK_FROM = 0.6
const ARRIVE = 2.1
const COUNT_TO = 3.4
/** かいが おちはじめる 時刻(1こずつ) */
const LOSS_AT: readonly number[] = [4.3, 4.95, 5.6]
const NOTICE = 5.9
const SAD = 6.4
const INK = 7.6
const DONE = 10.3
const DURATION = 11

const GROUND = 96
/** 地面の 上に ころがる かいの たかさ(中心) */
const SHELL_R = 2.8
const SHELL_Y = GROUND - SHELL_R - 0.4
const KID_X = 26
const KID_HEIGHT = 44

const WOOD = PALETTE.bark
const WOOD_DARK = '#8a6040'
const SHELL_BODY = '#f6d3b0'
const SHELL_SWIRL = '#d98f6c'
const BOARD_PAPER = '#fbf0d6'
const BEAD = '#f2a93b'
const SHELF_BACK = '#f0dcb4'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── かい ───── */

/** まるい かい(うずまき)。ころがると まわる */
function Shell({ x, y, r = SHELL_R, rot = 0 }: { readonly x: number; readonly y: number; readonly r?: number; readonly rot?: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})`}>
      <circle r={r} fill={SHELL_BODY} />
      <path d={`M${-r * 0.1} ${-r * 0.05} Q${r * 0.5} ${-r * 0.1} ${r * 0.4} ${r * 0.4} Q${r * 0.2} ${r * 0.8} ${-r * 0.4} ${r * 0.5} Q${-r * 0.85} ${r * 0.1} ${-r * 0.4} ${-r * 0.5}`} fill="none" stroke={SHELL_SWIRL} strokeWidth={r * 0.28} strokeLinecap="round" />
      <circle cx={-r * 0.35} cy={-r * 0.45} r={r * 0.2} fill="#ffffff" opacity="0.6" />
    </g>
  )
}

/* ───── 手の 上の かい ───── */

/** 手に のせた かいの ならび(手の まんなか が 0,0)。5こ: したに 3こ、うえに 2こ */
const PILE: readonly Pt[] = [[-3.2, -2.6], [0, -2.6], [3.2, -2.6], [-1.6, -5.5], [1.6, -5.5]]
/** ころがっていって とまる x(たなの 下) */
const REST_X: readonly number[] = [66, 74, 82]
/** おちる かい は 5こ のうち 上の 2こ と 下の みぎ の 1こ */
const LOST_INDEX: readonly number[] = [4, 3, 2]

/** 手の 場所。あるく あいだは 子どもの よこ、かぞえる あいだは はずむ、そのあと 気が ぬけて さがる */
function handAt(t: number, kidX: number): Pt {
  const count = span(t, ARRIVE + 0.1, COUNT_TO)
  const hop = count > 0 && count < 1 ? Math.abs(Math.sin(count * Math.PI * 5)) * 2.6 : 0
  const droop = mix(t, COUNT_TO + 0.2, LOSS_AT[2], 0, 5, easeInOut)
  return [kidX + 12, 72 - hop + droop]
}

/** まだ 手の 上に ある かい */
function HeldShells({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  return (
    <>
      {PILE.map(([dx, dy], i) => {
        const lost = LOST_INDEX.indexOf(i)
        if (lost >= 0 && t >= LOSS_AT[lost]) return null
        // 手が かたむくと、のこりの かいも すこし ゆれる
        const jiggle = lost >= 0 ? wave(t * 2, 0.3) * 0.15 * span(t, COUNT_TO, LOSS_AT[0]) : 0
        return <Shell key={i} x={hand[0] + dx + jiggle} y={hand[1] + dy} rot={i * 40} />
      })}
    </>
  )
}

/** おちて ころころ ころがる かい。おちる → はずむ → ころがって とまる */
function RollingShell({ t, index, hand }: { readonly t: number; readonly index: number; readonly hand: Pt }) {
  const at = LOSS_AT[index]
  if (t < at) return null
  const [dx, dy] = PILE[LOST_INDEX[index]]
  const sx = hand[0] + dx
  const sy = hand[1] + dy
  const fall = span(t, at, at + 0.4, easeIn)
  const hop = Math.sin(span(t, at + 0.4, at + 0.75) * Math.PI) * 2.4
  const roll = span(t, at + 0.12, at + 2.1, easeOut)
  const x = sx + (REST_X[index] - sx) * roll
  const y = lerp(sy, SHELL_Y, fall) - hop
  return <Shell x={x} y={y} rot={((x - sx) / SHELL_R) * 57.3} />
}

/* ───── みせ(かんばん と たな) ───── */

/** かんばんの 玉(5こ)。おちた かいの かずだけ、うしろから きえる */
const BEADS: readonly Pt[] = [[62, 20.4], [69.5, 20.4], [77, 20.4], [65.5, 25.6], [73, 25.6]]
const BEAD_GONE: readonly number[] = [LOST_INDEX[2], LOST_INDEX[1], LOST_INDEX[0]]

function Sign({ t }: SceneProps) {
  const pop = span(t, 0.35, 0.85, backOut)
  return (
    <>
      <rect x="52" y="14.2" width="35" height="15.8" rx="2" fill={WOOD} />
      <rect x="53.6" y="15.8" width="31.8" height="12.6" rx="1.2" fill={BOARD_PAPER} />
      {BEADS.map(([x, y], i) => {
        const gone = BEAD_GONE.indexOf(i)
        const leave = gone >= 0 ? span(t, LOSS_AT[gone] + 0.3, LOSS_AT[gone] + 0.6) : 0
        const s = Math.max(0, pop * (1 - leave))
        return s > 0 ? <circle key={i} cx={x} cy={y} r={2.1 * s} fill={BEAD} /> : null
      })}
    </>
  )
}

/** たなの 3だん の たかさ(上の いた の 上の 面) */
const BOARDS: readonly number[] = [51, 63, 75]
const SHELF_SHELLS_X: readonly number[] = [62.5, 71.5, 80.5]

function Stall({ t }: SceneProps) {
  const rise = span(t, 0, 0.6, backOut)
  return (
    <Layer scaleY={rise} origin={[70, GROUND]}>
      {/* かんばんを ささえる 2ほんの ぼう(たなの うしろ) */}
      <rect x="56.6" y="28" width="2.4" height="52" fill={WOOD_DARK} />
      <rect x="83" y="28" width="2.4" height="52" fill={WOOD_DARK} />
      <Sign t={t} />
      {/* たなの 中(せなかの かべ) */}
      <rect x="55" y="40" width="34" height="38" fill={SHELF_BACK} />
      {BOARDS.map((y, row) => (
        <g key={y}>
          <rect x="55" y={y} width="34" height="1.8" fill={WOOD} />
          {SHELF_SHELLS_X.map((x, i) => (
            <Shell key={x} x={x} y={y - SHELL_R} rot={row * 50 + i * 70} />
          ))}
        </g>
      ))}
      {/* まわりの わく(左・右の はしら、てっぺん、いちばん 下の いた) */}
      <rect x="54" y="39.2" width="36" height="2.4" rx="0.8" fill={WOOD} />
      <rect x="54" y="39.2" width="2.4" height="40" rx="0.8" fill={WOOD} />
      <rect x="87.6" y="39.2" width="2.4" height="40" rx="0.8" fill={WOOD} />
      <rect x="54" y="76.6" width="36" height="2.6" rx="0.8" fill={WOOD} />
      {/* ひらいた 2本の あし */}
      <path d="M62.6 79 L48.6 95" stroke={WOOD} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M80 79 L92 95" stroke={WOOD} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </Layer>
  )
}

/* ───── 子ども ───── */

function kidAt(t: number, hand: Pt): PersonProps {
  const walking = walk(t, { from: KID_X - 38, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  // ちょうちょを 見あげる → 気づいて 下を 見る → しょんぼり うつむく
  const lookUp = during(t, 3.3, 5.5, 0.4)
  const lookDown = span(t, NOTICE, NOTICE + 0.4)
  const slump = span(t, SAD, SAD + 0.6)
  const head = -9 * lookUp + 6 * lookDown + 6 * slump
  const arm = mixLimb({ swing: 20, bend: 20 }, { to: hand }, span(t, WALK_FROM - 0.1, WALK_FROM + 0.2))
  const face = t >= SAD ? 'sad' : t >= NOTICE ? 'surprised' : t >= COUNT_TO ? 'smile' : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gazeY: t >= NOTICE ? 1 : 0,
    pose: { ...walking.pose, leftArm: arm, head, torso: 2 + 4 * slump },
  }
}

/* ───── ちょうちょ ───── */

/** ちょうちょが とんできて、子どもの 上で ひらひら して、とおくへ いく */
function Flutter({ t }: SceneProps) {
  const come = span(t, 2.9, 3.9, easeOut)
  const leave = span(t, 5.5, 6.6, easeInOut)
  if (come <= 0 || leave >= 1) return null
  const hover: Pt = [36 + wave(t, 1.3) * 3, 40 + wave(t, 0.9) * 2]
  const x = leave > 0 ? lerp(hover[0], 8, leave) : lerp(106, hover[0], come)
  const y = leave > 0 ? lerp(hover[1], 2, leave) : lerp(18, hover[1], come)
  return <Butterfly x={x} y={y} t={t} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const walking = walk(t, { from: KID_X - 38, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const hand = handAt(t, walking.x)
  const kid = kidAt(t, hand)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[14, 16]} clouds={[[100, 10, 0.6]]} />
        <Stall t={t} />
        <Flutter t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...kid} />
          <HeldShells t={t} hand={hand} />
          <Notice x={head[0] + 7} y={head[1] - 8} r={4} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} />
          <Sigh x={head[0] + 9} y={head[1] + 10} p={span(t, SAD + 0.2, SAD + 1.2, easeOut)} show={during(t, SAD + 0.2, SAD + 1.2, 0.2)} />
        </Layer>
        {[0, 1, 2].map((i) => (
          <RollingShell key={i} t={t} index={i} hand={handAt(LOSS_AT[i], KID_X)} />
        ))}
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
    { at: 0, label: 'みせが できて、かんばんに 玉が ならぶ', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが 手に かいを のせて くる' },
    { at: ARRIVE + 0.1, label: 'いち、に、さん…と かぞえる' },
    { at: LOSS_AT[0], label: 'ちょうちょに 気を とられて、かいが ころころ おちる', sound: 'pop' },
    { at: NOTICE, label: 'はっ! かずが へって しまった', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '損 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
