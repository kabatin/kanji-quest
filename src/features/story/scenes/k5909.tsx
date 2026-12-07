/*
 * 変(かわる): 男の子が 両手を ひろげて くるりと まわり、ヒーローに へんしん する。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亠)  … ヒーローの ひろげた 両手(2画目は よこに のびた うで。かたの たかさ で ひろげる)
 *   3〜6画目(亦)  … ヒーローの からだ(マント・どう)と 左右に ひろがる マント
 *   7・8・9画目(夂) … くるりと まわる 足
 *   (字の画は 高い ところに あるので、絵は だいたい 同じ むき・同じ ならび で 重なる)
 *
 * ながれ
 *   木の そばで、小さな 子の ふうせん が とんでいって、木の えだ に ひっかかる
 *   → 男の子は とどかなくて こまる(小さな 子は ないている)
 *   → 「よし!」と 両手を ひろげて、くるりと まわる → ぴかっ と ひかって ヒーローに へんしん
 *   → ジャンプ して ふうせん を とり、小さな 子へ わたす。子は にっこり
 *   → ほね が ひかって、絵が うすくなり、字「変」が のこる
 *
 * 人は Person。向きの 入れかえは turnAround(4つ つなげて 1回転)。
 * 小さな 子は build="toddler"。ふうせん・マント・おめん・ひかり は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Sweat, Tree, turnAround, type Facing, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '変'

/** くぎり の時間(秒) */
const RELEASE = 1.2
const STUCK = 2.5
const TRY1 = 2.9
const TRY2 = 3.5
const RESOLVE = 4.1
const SPIN = 4.7
const SPIN_STEP = 0.2
/** 服が かわる しゅんかん(くるっと 後ろむき の とき) */
const SWAP = SPIN + SPIN_STEP * 2
const SPIN_END = SPIN + SPIN_STEP * 4
const JUMP = 5.8
const GRAB = JUMP + 0.4
const LET_GO = GRAB + 0.4
const HANDED = LET_GO + 0.8
const INK = 8.3
const DONE = 11.0
const DURATION = 11.8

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

const GROUND = 96
const HERO_X = 54
const HERO_HEIGHT = 44
const KID_X = 20
const KID_HEIGHT = 32
const TREE_X = 90

/** 小さな 子が ふうせん の ひもを にぎる 手の 場所 */
const GRIP: Pt = [26, 77]
/** ふうせん の 大きさ と ひもの 長さ */
const BALLOON_RX = 5.4
const BALLOON_RY = 6.6
const STRING = 7
/** 木の えだ に ひっかかった ふうせん の まんなか */
const SNAG: Pt = [67, 36]
const SNAG_END: Pt = [SNAG[0], SNAG[1] + BALLOON_RY + STRING]

const HERO_PLAIN = { top: '#c9d3de', bottom: '#7d8a99' }
const HERO_SUIT = { top: '#e5463b', bottom: '#2f5fb8' }
const CAPE = '#f2b632'
const CAPE_DARK = '#d99a1c'
const MASK = '#2f5fb8'

/** 手に ひもの 先 が ある あいだの ひもの 先(ふうせん の した の 点) */
function stringEnd(t: number): Pt {
  const gripped = (b: Pt): Pt => [b[0], b[1] + BALLOON_RY + STRING]
  if (t < RELEASE) return GRIP
  if (t < STUCK) {
    const p = span(t, RELEASE, STUCK, easeOut)
    const start: Pt = [GRIP[0], GRIP[1] - STRING - BALLOON_RY]
    return gripped([lerp(start[0], SNAG[0], p) + Math.sin(p * 9) * 1.4, lerp(start[1], SNAG[1], p) - Math.sin(p * Math.PI) * 10])
  }
  if (t < GRAB) return [SNAG_END[0] + wave(t, 1.6) * 1.2, SNAG_END[1]]
  // 男の子が つかんで ひきおろす → 手を はなすと、ふわふわ 小さな 子の ところへ
  if (t < LET_GO) return lerpPt(SNAG_END, HERO_HAND_LOW, span(t, GRAB, LET_GO, easeInOut))
  return lerpPt(HERO_HAND_LOW, GRIP, span(t, LET_GO, HANDED, easeInOut))
}
/** ひきおろして おさえた とき の 男の子の 手 */
const HERO_HAND_LOW: Pt = [HERO_X + 7, 58]

function Balloon({ t }: SceneProps) {
  const end = stringEnd(t)
  const free = t >= STUCK && t < GRAB
  const bob = t >= HANDED ? wave(t, 1.8) * 1.2 : 0
  const cx = end[0] + (free ? wave(t, 1.6) * -1.2 : 0) + bob
  const cy = end[1] - STRING - BALLOON_RY
  const popIn = span(t, 0.4, 0.7, backOut)
  return (
    <Layer scale={popIn} origin={[GRIP[0], GRIP[1]]}>
      <path d={`M${cx} ${cy + BALLOON_RY + 0.6} Q${(cx + end[0]) / 2 + 1.5} ${cy + BALLOON_RY + STRING * 0.5} ${end[0]} ${end[1]}`} fill="none" stroke="#8a8f99" strokeWidth="0.5" strokeLinecap="round" />
      <path d={`M${cx - 1} ${cy + BALLOON_RY} l1 1.6 l1 -1.6 Z`} fill="#3f86c8" />
      <ellipse cx={cx} cy={cy} rx={BALLOON_RX} ry={BALLOON_RY} fill="#4f9be0" />
      <ellipse cx={cx - 1.8} cy={cy - 2.4} rx="1.3" ry="2.1" fill="#ffffff" opacity="0.6" transform={`rotate(20 ${cx - 1.8} ${cy - 2.4})`} />
    </Layer>
  )
}

/** ヒーローの マント(からだの うしろ。くび から 下へ ひろがる) */
function Cape({ x, neckY, footY, t }: { readonly x: number; readonly neckY: number; readonly footY: number; readonly t: number }) {
  const pop = span(t, SPIN_END, SPIN_END + 0.3, backOut)
  if (pop <= 0) return null
  const flutter = wave(t, 0.9) * 1.2
  const hem = footY - 6
  const d = `M${x - 4.4} ${neckY} Q${x - 10} ${(neckY + hem) / 2} ${x - 12 + flutter} ${hem} Q${x} ${hem + 3} ${x + 12 - flutter} ${hem} Q${x + 10} ${(neckY + hem) / 2} ${x + 4.4} ${neckY} Z`
  return (
    <Layer scale={Math.max(0, pop)} origin={[x, neckY]}>
      <path d={d} fill={CAPE} />
      <path d={`M${x - 4.4} ${neckY} Q${x - 8} ${(neckY + hem) / 2} ${x - 9 + flutter} ${hem - 1} Q${x} ${hem - 6} ${x + 9 - flutter} ${hem - 1} Q${x + 8} ${(neckY + hem) / 2} ${x + 4.4} ${neckY} Z`} fill={CAPE_DARK} opacity="0.35" />
    </Layer>
  )
}

/** ヒーローの おめん(正面。目の あなが あいている)。あたまの まんなか が 0,0、半径 1 */
function mask() {
  return (
    <path
      d="M-0.98 -0.18 Q-0.9 -0.34 -0.5 -0.34 Q0 -0.22 0.5 -0.34 Q0.9 -0.34 0.98 -0.18 L0.92 0.2 Q0.6 0.28 0.38 0.2 Q0 0.12 -0.38 0.2 Q-0.6 0.28 -0.92 0.2 Z M-0.62 -0.05 a0.24 0.18 0 1 0 0.48 0 a0.24 0.18 0 1 0 -0.48 0 Z M0.14 -0.05 a0.24 0.18 0 1 0 0.48 0 a0.24 0.18 0 1 0 -0.48 0 Z"
      fill={MASK}
      fillRule="evenodd"
    />
  )
}

const FACE_SEGMENTS: readonly (readonly [Facing, Facing])[] = [['front', 'right'], ['right', 'back'], ['back', 'left'], ['left', 'front']]

/** 男の子の 向き。はじめは 小さな 子を 見て(左)、ふうせん を 見に 正面、へんしん で くるりと 1回転 */
function heroTurn(t: number): { readonly facing: Facing; readonly squash: number } {
  if (t < SPIN) return turnAround(t, 1.45, 'left', 'front', 0.3)
  const i = Math.min(3, Math.floor((t - SPIN) / SPIN_STEP))
  const [from, to] = FACE_SEGMENTS[i]
  return turnAround(t, SPIN + i * SPIN_STEP, from, to, SPIN_STEP)
}

const HANG: Limb = { swing: 4, bend: 6 }
const SPREAD: Limb = { swing: 112, bend: 4 }

function heroAt(t: number): PersonProps {
  const end = stringEnd(t)
  const reach: Limb = { to: end }
  const spread = span(t, RESOLVE + 0.25, SPIN - 0.05, easeInOut)
  // ふうせん を とる あいだは 左手(画面の 右)を のばし、おわると また ひろげる
  const leftArm = keyed<Limb>(
    t,
    [[TRY1 - 0.1, HANG], [TRY1 + 0.15, reach], [TRY1 + 0.5, HANG], [TRY2 - 0.1, HANG], [TRY2 + 0.15, reach], [TRY2 + 0.5, HANG], [RESOLVE + 0.25, HANG], [SPIN - 0.05, SPREAD], [JUMP - 0.15, SPREAD], [JUMP + 0.15, reach], [LET_GO, reach], [LET_GO + 0.35, SPREAD]],
    mixLimb,
  )
  const rightArm = mixLimb(HANG, SPREAD, spread)
  const hero = t >= SWAP
  const face = t >= SPIN_END ? 'joy' : t >= RESOLVE ? 'strain' : t >= 1.3 ? 'worried' : 'normal'
  const jump = Math.sin(span(t, JUMP, LET_GO, easeInOut) * Math.PI) * 7
  const spinHop = Math.sin(span(t, SPIN, SPIN_END) * Math.PI) * 2
  const hop = Math.max(Math.sin(span(t, TRY1, TRY1 + 0.5) * Math.PI), Math.sin(span(t, TRY2, TRY2 + 0.5) * Math.PI)) * 2.4
  return {
    x: HERO_X,
    y: GROUND,
    build: 'child',
    height: HERO_HEIGHT,
    ...heroTurn(t),
    look: { ...LOOKS.boy, ...(hero ? HERO_SUIT : HERO_PLAIN) },
    face,
    gaze: t >= RESOLVE ? 0 : 0.7 * span(t, 1.5, 2.0),
    gazeY: -0.8 * during(t, 1.6, RESOLVE + 0.1, 0.3),
    lift: jump + spinHop + hop,
    opacity: span(t, 0.2, 0.45),
    pose: { leftArm, rightArm, head: t >= RESOLVE && t < SPIN ? -4 : 0 },
    headwear: t >= SPIN_END ? mask() : undefined,
  }
}

function kidAt(t: number): PersonProps {
  const cry = t >= 1.5 && t < HANDED
  const sob = cry ? wave(t, 0.3) : 0
  const holding: Limb = { to: GRIP }
  const handed = span(t, LET_GO + 0.1, HANDED, easeInOut)
  const down: Limb = { swing: 6, bend: 10 }
  const leftArm: Limb = t < RELEASE ? holding : t < LET_GO + 0.1 ? mixLimb(holding, down, span(t, RELEASE, RELEASE + 0.3)) : mixLimb(down, { to: stringEnd(t) }, handed)
  const face = t >= HANDED ? 'joy' : cry ? 'cry' : t >= RELEASE ? 'surprised' : 'smile'
  return {
    x: KID_X,
    y: GROUND,
    build: 'toddler',
    height: KID_HEIGHT,
    facing: 'right',
    look: LOOKS.baby,
    face,
    opacity: span(t, 0.25, 0.5),
    pose: { leftArm, rightArm: { swing: 5, bend: 8 }, torso: cry ? 4 + sob * 1.5 : 0, head: cry ? 8 + sob * 2 : 0 },
  }
}

/** へんしん の ぴかっ(まんなか から ひかりが ひろがる) */
function Flash({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const p = span(t, SWAP - 0.12, SWAP + 0.5, easeOut)
  if (p <= 0 || p >= 1) return null
  const r = 4 + p * 26
  return (
    <g opacity={1 - p}>
      <circle cx={x} cy={y} r={r} fill="#fff6c8" opacity="0.85" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4 + 0.2
        return <path key={i} d={`M${x + Math.cos(a) * r * 0.8} ${y + Math.sin(a) * r * 0.8} L${x + Math.cos(a) * (r + 8)} ${y + Math.sin(a) * (r + 8)}`} stroke="#ffd24a" strokeWidth="1.6" strokeLinecap="round" />
      })}
    </g>
  )
}

/** くるくる まわる あいだ、からだの まわりを まわる 小さな 星 */
function Orbit({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SPIN - 0.05, SPIN_END + 0.15, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#ffd24a">
      {[0, 1, 2, 3].map((i) => {
        const a = (t - SPIN) * 11 + (i * Math.PI) / 2
        const sx = x + Math.cos(a) * 17
        const sy = y + Math.sin(a) * 6 - 4 + i * 2.5
        return <path key={i} d={`M${sx} ${sy - 2.2} L${sx + 0.7} ${sy - 0.7} L${sx + 2.2} ${sy} L${sx + 0.7} ${sy + 0.7} L${sx} ${sy + 2.2} L${sx - 0.7} ${sy + 0.7} L${sx - 2.2} ${sy} L${sx - 0.7} ${sy - 0.7} Z`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const hero = heroAt(t)
  const kid = kidAt(t)
  const rig = personRig(hero)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const kidHead = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree x={TREE_X} y={98} height={74} grow={span(t, 0, 0.8)} sway={wave(t, 3.2) * 1} />
        <Cape x={HERO_X} neckY={head[1] + headR * 1.3} footY={GROUND} t={t} />
        <Person {...kid} />
        <Person {...hero} />
        <Balloon t={t} />
        <Flash t={t} x={HERO_X} y={GROUND - HERO_HEIGHT * 0.5} />
        <Orbit t={t} x={HERO_X} y={GROUND - HERO_HEIGHT * 0.5} />
        <Notice x={head[0]} y={head[1]} r={headR + 2} show={during(t, RESOLVE, RESOLVE + 0.5, 0.12)} dir={1} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, STUCK + 0.2, RESOLVE, 0.25)} />
        <Hearts t={t} x={kidHead[0] + 4} y={kidHead[1] - 8} show={during(t, HANDED, INK - 0.1, 0.25)} />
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
    { at: 0, label: '木の そばに 男の子と 小さな 子', sound: 'pop' },
    { at: RELEASE, label: 'ふうせん が とんで、木に ひっかかる' },
    { at: TRY1, label: '男の子は とどかなくて こまる' },
    { at: RESOLVE, label: '「よし!」と 両手を ひろげる', sound: 'pop' },
    { at: SPIN, label: 'くるりと まわって ヒーローに へんしん', sound: 'pop' },
    { at: JUMP, label: 'ジャンプ して ふうせん を とって あげる' },
    { at: HANDED, label: '小さな 子が にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '変 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
