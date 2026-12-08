/*
 * 版(はん): いたに ほった 絵に インクを ぬり、紙に ぺたっと うつすと、はんたいむきに なる。
 *
 * ほね(画と絵の対応)
 *   片(いた) 1〜4画目 … 左の 木の いた(はんぎ)と、それを のせた だい。いたに 魚を ほる
 *   反(はん) 5〜8画目 … 右の 紙。はがした 紙には 魚が はんたいむきに うつっている
 *   (女の子の からだ は ふたつの まんなか。ひとつひとつの 画は 絵と だいたい おなじ 場所・おなじ むき)
 *
 * ながれ
 *   いたと 紙の だいが できる → 女の子が あるいてきて、いたに 魚を ほる(ふうふう)
 *   → インクを ぬる → ふりむいて、むこうの 紙を とりに いく
 *   → 紙を かかえて もどり、いたに ぺたっと おす → そーっと はがして ひっくりかえす
 *   → 魚が はんたいむき! 「あれ?」→「おもしろい!」と にっこり
 *   → ほね が ひかって、絵が うすくなり、字「版」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。紙を もつ 手は holdPose と { to } で 指定する。
 * 紙は、とる まえは だいの 上、とったあとは 女の子の held に わたす(体 の まえ、てまえの うで の おく)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixLimb, Person, personRig, Question, Sweat, turnAround, walk, type Limb, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '版'

/** くぎり の時間(秒) */
const IN_FROM = 0.6
const IN_TO = 1.9
const CARVE_FROM = 2.0
const CARVE_TO = 3.4
const INKING_FROM = 3.5
const INKING_TO = 4.3
const TURN_R = 4.4
const WALK_R_FROM = 4.55
const WALK_R_TO = 5.0
const TURN_F = 5.05
const GRAB = 5.5
const TURN_L = 5.65
const WALK_L_FROM = 5.95
const WALK_L_TO = 6.55
const PRESS = 6.55
const PEEL = 7.2
const PEEL_FLIP = 7.4
const SHOW = 8.0
const INK = 8.6
const DONE = 10.9
const DURATION = 11.5

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

const GROUND = 96
/** 女の子が いたの まえで はたらく 場所と、紙を とりに いく 場所 */
const WORK_X = 50
const FETCH_X = 66
const GIRL_HEIGHT = 44
const HANG: Limb = { swing: 3, bend: 8 }

/* ───── いた(はんぎ)と だい。いたは 立てて あって、魚は 正面に ほる ───── */
const BOARD = { x: 14, y: 42, w: 30, h: 38 }
const FISH_AT: Pt = [29, 61]
const FISH_SCALE = 0.85
/** 魚の かたち(あたまが 左)。ふちを 一しゅう する 点 */
const FISH_OUTLINE: readonly Pt[] = [[-12, 0], [-9, -3.4], [-4, -5], [2, -4.6], [7, -2.4], [9.5, -0.6], [13, -4.6], [13, 4.6], [9.5, 0.6], [7, 2.4], [2, 4.6], [-4, 5], [-9, 3.4], [-12, 0]]
const FISH_BODY = 'M-12 0 Q-7 -6 2 -5 Q7 -4 9.5 -0.5 L13 -4.6 L13 4.6 L9.5 0.5 Q7 4 2 5 Q-7 6 -12 0 Z'

const WOOD = '#d9a96b'
const WOOD_EDGE = '#b98550'
const WOOD_DARK = '#8a5d36'
const GROOVE = '#6e4a2c'
const INK_COLOR = '#2c3e6b'
const PRINT_COLOR = '#3a4f86'
const PAPER = '#fffdf3'
const PAPER_EDGE = '#e6dfc8'

/** 紙(きれいな まま)の 大きさ と、だいの 上に おいて ある ところ */
const PAPER_W = 18
const PAPER_H = 24
const PAPER_REST: Pt = [86, 66]
/** 紙を いたに おすときの 紙の まんなか */
const PAPER_ON_BOARD: Pt = [BOARD.x + BOARD.w / 2, 60]

/** 魚の ふちを 一しゅう するときの 点(p = 0〜1。しっぽの 先から) */
const OUTLINE_LENGTHS = FISH_OUTLINE.slice(1).map((pt, i) => Math.hypot(pt[0] - FISH_OUTLINE[i][0], pt[1] - FISH_OUTLINE[i][1]))
const OUTLINE_TOTAL = OUTLINE_LENGTHS.reduce((a, b) => a + b, 0)
function fishPoint(p: number): Pt {
  let rest = Math.min(1, Math.max(0, p)) * OUTLINE_TOTAL
  for (let i = 0; i < OUTLINE_LENGTHS.length; i += 1) {
    if (rest <= OUTLINE_LENGTHS[i]) {
      const k = OUTLINE_LENGTHS[i] === 0 ? 0 : rest / OUTLINE_LENGTHS[i]
      const a = FISH_OUTLINE[i]
      const b = FISH_OUTLINE[i + 1]
      return [FISH_AT[0] + lerp(a[0], b[0], k) * FISH_SCALE, FISH_AT[1] + lerp(a[1], b[1], k) * FISH_SCALE]
    }
    rest -= OUTLINE_LENGTHS[i]
  }
  return FISH_AT
}

/** 魚の 絵。head が 左(いた)か 右(紙に うつった とき) */
function Fish({ x, y, scale, flip, carve = 1, inked = 0, color = INK_COLOR }: { readonly x: number; readonly y: number; readonly scale: number; readonly flip?: boolean; readonly carve?: number; readonly inked?: number; readonly color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      {inked > 0 && <path d={FISH_BODY} fill={color} opacity={inked} />}
      {carve > 0 && <path d={FISH_BODY} pathLength={1} fill="none" stroke={GROOVE} strokeWidth={1.3} strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - carve} />}
      {inked > 0.3 && <circle cx={-8} cy={-0.8} r={0.9} fill={PAPER} opacity={inked} />}
    </g>
  )
}

/** だい と いた。下から せりあがって、いたの 木目が あらわれる */
function Bench({ t, carve, inked }: { readonly t: number; readonly carve: number; readonly inked: number }) {
  const grow = span(t, 0, 0.5, backOut)
  return (
    <Layer scale={grow} origin={[30, 98]}>
      <ellipse cx="30" cy="98" rx="26" ry="2.4" fill="#000000" opacity="0.1" />
      <rect x="10" y="84" width="4" height="13" rx="0.8" fill={WOOD_DARK} />
      <rect x="46" y="84" width="4" height="13" rx="0.8" fill={WOOD_DARK} />
      <rect x="8" y="80" width="44" height="5" rx="1.2" fill={WOOD_EDGE} />
      <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx="2" fill={WOOD} />
      <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height="2.4" rx="1.2" fill="#ecc388" />
      <rect x={BOARD.x + BOARD.w - 2} y={BOARD.y + 2} width="2" height={BOARD.h - 2} fill={WOOD_EDGE} opacity="0.7" />
      <path d="M17 48 q6 -2 12 0 M31 52 q5 -1.6 10 0.4 M17 72 q7 -2 14 0 M32 74 q5 -1 9 0.6" fill="none" stroke={WOOD_EDGE} strokeWidth="0.6" strokeLinecap="round" />
      <Fish x={FISH_AT[0]} y={FISH_AT[1]} scale={FISH_SCALE} carve={carve} inked={inked} />
    </Layer>
  )
}

/** 紙を おく だい(後ろの 板に たてかけて ある)。紙は 別に 描く */
function PaperStand({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.7, backOut)
  return (
    <Layer scale={grow} origin={[86, 98]}>
      <ellipse cx="86" cy="98" rx="16" ry="2.2" fill="#000000" opacity="0.1" />
      <rect x="72" y="84" width="3.4" height="13" rx="0.8" fill={WOOD_DARK} />
      <rect x="96.6" y="84" width="3.4" height="13" rx="0.8" fill={WOOD_DARK} />
      <rect x="70" y="80" width="32" height="5" rx="1.2" fill={WOOD_EDGE} />
      <rect x="75" y="50" width="22" height="30" rx="1.6" fill="#c89a62" />
    </Layer>
  )
}

/** 紙。ひっくりかえすと(flip 0→1)うらが 見え、そこに 魚が はんたいむきに うつっている */
function Paper({ x, y, flip }: { readonly x: number; readonly y: number; readonly flip: number }) {
  const width = Math.max(0.05, Math.abs(Math.cos(flip * Math.PI)))
  const printed = flip >= 0.5
  return (
    <g transform={`translate(${x} ${y}) scale(${width} 1)`}>
      <rect x={-PAPER_W / 2 + 0.6} y={-PAPER_H / 2 + 0.6} width={PAPER_W} height={PAPER_H} rx="1" fill="#000000" opacity="0.1" />
      <rect x={-PAPER_W / 2} y={-PAPER_H / 2} width={PAPER_W} height={PAPER_H} rx="1" fill={PAPER} stroke={PAPER_EDGE} strokeWidth="0.5" />
      {printed && <Fish x={0} y={0} scale={0.78} flip color={PRINT_COLOR} inked={1} carve={0} />}
    </g>
  )
}

/** 小さな ほりくず。ほって いる あいだ、はねとぶ */
function Chips({ t, tip, show }: { readonly t: number; readonly tip: Pt; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill={WOOD_EDGE}>
      {[0, 1, 2, 3].map((i) => {
        const p = (t * 2.6 + i * 0.27) % 1
        return <rect key={i} x={tip[0] + (i - 1.2) * 2.6 * p + 1} y={tip[1] - 7 * p + 12 * p * p} width="1.1" height="0.7" rx="0.3" opacity={1 - p} transform={`rotate(${p * 160 + i * 40} ${tip[0]} ${tip[1]})`} />
      })}
    </g>
  )
}

/* ───── 女の子 ───── */

/** ほる 手先(魚の ふちを たどる)。しっぽ から ひとまわり */
const carveProgress = (t: number): number => span(t, CARVE_FROM + 0.25, CARVE_TO)
/** インクを ぬる 手先(魚の 上を ふでで いったり きたり) */
function inkTip(t: number): Pt {
  const p = span(t, INKING_FROM, INKING_TO)
  const u = p * 2.5
  const tri = Math.abs((u % 2) - 1)
  return [FISH_AT[0] + lerp(-9, 10, tri) * FISH_SCALE, FISH_AT[1] + Math.sin(p * 16) * 3]
}
const inkedAmount = (t: number): number => span(t, INKING_FROM, INKING_TO + 0.1)

/** 手と 道具の ようす: ほる(えんぴつ みたいな ほりがたな)→ ぬる(ふで) */
function workTip(t: number): Pt {
  const carving = fishPoint(carveProgress(t))
  const k = span(t, INKING_FROM - 0.2, INKING_FROM + 0.05, easeInOut)
  return lerpPt(carving, inkTip(t), k)
}

const keyed = <T,>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T => {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** 立ち位置と むき(あるく・ふりむく を つなぐ) */
function placementAt(t: number) {
  const walkIn = walk(t, { from: WORK_X + 68, to: WORK_X, start: IN_FROM, end: IN_TO, build: 'child', height: GIRL_HEIGHT })
  const toFetch = walk(t, { from: WORK_X, to: FETCH_X, start: WALK_R_FROM, end: WALK_R_TO, build: 'child', height: GIRL_HEIGHT })
  const back = walk(t, { from: FETCH_X, to: WORK_X, start: WALK_L_FROM, end: WALK_L_TO, build: 'child', height: GIRL_HEIGHT })
  if (t < TURN_R) return walkIn
  if (t < TURN_F) return { ...toFetch, ...turnAround(t, TURN_R, 'left', 'right') }
  if (t < TURN_L) return { ...toFetch, ...turnAround(t, TURN_F, 'right', 'front') }
  return { ...back, ...turnAround(t, TURN_L, 'front', 'left') }
}

/** 紙の 場所(まんなか)と ひっくりかえし。ちゅうに もちあげて はこぶ */
function paperAt(t: number, carry: Pt): { readonly at: Pt; readonly flip: number } {
  if (t < GRAB) return { at: PAPER_REST, flip: 0 }
  const lifted = span(t, GRAB, GRAB + 0.6, easeInOut)
  const arc = Math.sin(lifted * Math.PI) * 5
  const base = lerpPt(PAPER_REST, carry, lifted)
  if (t < PRESS) return { at: [base[0], base[1] - arc], flip: 0 }
  if (t < PEEL) return { at: lerpPt(carry, PAPER_ON_BOARD, span(t, PRESS, PRESS + 0.35, easeOut)), flip: 0 }
  const away = span(t, PEEL, SHOW, easeInOut)
  const pos = lerpPt(PAPER_ON_BOARD, carry, away)
  return { at: [pos[0], pos[1] - Math.sin(away * Math.PI) * 4], flip: span(t, PEEL_FLIP, SHOW, easeInOut) }
}

function girlAt(t: number) {
  const where = placementAt(t)
  const base: PersonProps = { ...where, y: GROUND, build: 'child', height: GIRL_HEIGHT, look: LOOKS.girl }
  const hold = holdPose({ x: base.x, y: GROUND, build: 'child', height: GIRL_HEIGHT, facing: base.facing ?? 'left', pose: {} }, 'chest', PAPER_W - 4)
  const paper = paperAt(t, hold.at)
  const tip = workTip(t)
  const working = t >= CARVE_FROM - 0.1 && t < INKING_TO + 0.15
  // 手は ほりがたな(ふで)の 少し 上、むね より 前
  const workHand: Limb = { to: [tip[0] + 7, tip[1] - 3] }
  const grab: Limb = { to: [PAPER_REST[0] - PAPER_W / 2 + 1, PAPER_REST[1] + 1], depth: 5 }
  const pressNear: Limb = { to: [PAPER_ON_BOARD[0] + PAPER_W / 2 - 0.5, PAPER_ON_BOARD[1] + 4] }
  const pressFar: Limb = { to: [PAPER_ON_BOARD[0] + PAPER_W / 2 - 0.5, PAPER_ON_BOARD[1] - 4] }
  const holdRight = hold.pose.rightArm ?? HANG
  const holdLeft = hold.pose.leftArm ?? HANG

  const right = t < INKING_TO + 0.1
    ? mixLimb(HANG, workHand, span(t, CARVE_FROM - 0.1, CARVE_FROM + 0.3, easeInOut))
    : keyed<Limb>(t, [[INKING_TO + 0.1, workHand], [INKING_TO + 0.4, HANG], [TURN_L + 0.2, HANG], [WALK_L_FROM + 0.1, holdRight], [PRESS, holdRight], [PRESS + 0.3, pressNear], [PEEL, pressNear], [PEEL + 0.5, holdRight]], mixLimb)
  const left = keyed<Limb>(t, [[INKING_TO + 0.4, HANG], [GRAB - 0.25, HANG], [GRAB, grab], [GRAB + 0.15, grab], [WALK_L_FROM, holdLeft], [PRESS, holdLeft], [PRESS + 0.3, pressFar], [PEEL, pressFar], [PEEL + 0.5, holdLeft]], mixLimb)

  const pushing = t >= PRESS + 0.2 && t < PEEL
  const walking = where.moving === true
  // あるいて いる あいだは あるきの うで。紙を かかえて もどる ときだけ 手を 紙に かける
  const carryingWalk = walking && t >= WALK_L_FROM
  const pose: PersonPose = walking && !carryingWalk ? where.pose : { ...(walking ? where.pose : {}), rightArm: right, leftArm: left, ...(walking ? {} : { torso: working || pushing ? 5 : 0, head: working ? 3 : 0 }) }

  const face: PersonProps['face'] = t >= SHOW ? 'joy' : t >= PEEL_FLIP ? 'surprised' : pushing ? 'strain' : working ? (t >= INKING_FROM ? 'smile' : 'strain') : 'smile'
  return { person: { ...base, pose, face } as PersonProps, paper, tip, working }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const { person, paper, tip, working } = girlAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  const carrying = t >= GRAB
  const carve = span(t, CARVE_FROM + 0.25, CARVE_TO)
  const tool = t >= INKING_FROM ? ({ kind: 'brush', tip, ink: INK_COLOR } as const) : ({ kind: 'pencil', tip } as const)
  const withTool = working && t < INKING_TO + 0.05 ? { right: tool } : undefined
  const peel = span(t, PEEL, PEEL + 0.5)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.04
  const perched = span(t, 0.9, 1.6, easeOut)
  const leave = span(t, GRAB - 0.1, GRAB + 0.7, easeInOut)
  const fly = perched < 1 || leave > 0
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <PaperStand t={t} />
        <Bench t={t} carve={carve} inked={inkedAmount(t)} />
        {!carrying && t >= 0.4 && <Layer opacity={span(t, 0.4, 0.7)}><Paper x={paper.at[0]} y={paper.at[1]} flip={0} /></Layer>}
        {perched > 0 && leave < 1 && (
          <Bird
            x={perched < 1 ? lerp(122, 86, perched) : lerp(86, 124, leave)}
            y={perched < 1 ? lerp(8, 46.6, perched) - Math.sin(perched * Math.PI) * 6 : lerp(46.6, -6, leave)}
            t={t}
            flying={fly}
            facing={leave > 0 ? 'right' : 'left'}
          />
        )}
        <Person {...person} tools={withTool} held={carrying ? <Paper x={paper.at[0]} y={paper.at[1]} flip={paper.flip} /> : undefined} />
        <Chips t={t} tip={tip} show={during(t, CARVE_FROM + 0.3, CARVE_TO, 0.15)} />
        <Sweat t={t} x={head[0] + 6} y={head[1] - 6} show={during(t, CARVE_FROM + 0.8, CARVE_TO, 0.2) * 0.9} dir={1} />
        <Question x={head[0] + 5} y={head[1] - 9} show={during(t, PEEL_FLIP + 0.2, SHOW + 0.3, 0.2) * peel} t={t} />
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
    { at: 0, label: 'いたと 紙の だいが できる', sound: 'pop' },
    { at: IN_FROM, label: '女の子が あるいてくる' },
    { at: CARVE_FROM, label: 'いたに 魚を ほる' },
    { at: INKING_FROM, label: 'インクを ぬる', sound: 'pop' },
    { at: GRAB, label: '紙を とってくる' },
    { at: PRESS, label: '紙を いたに ぺたっと おす', sound: 'pop' },
    { at: PEEL, label: 'そーっと はがすと、魚が はんたいむき!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '版 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
