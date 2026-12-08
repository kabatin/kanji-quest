/*
 * 状(じょう): 板に 犬の 絵を ほって、すりあげた 年賀状。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)    … 大きな 板の 左の ふち
 *   2・3画目     … ほるときに とびちる、くるんと した かんなくず(木の けずりくず)2つ
 *   4画目(一)    … 犬の せなか(板に ほった みぞ)
 *   5画目(ノ)    … 犬の せなか から しっぽ へ のびる みぞ
 *   6画目(\)     … 犬の まえあし
 *   7画目(、)    … 犬の みみ
 *   (みぞは 紙に すると 赤い 犬に なる。犬の 部位 4〜7画目 と 板(丬) 1〜3画目)
 *
 * ながれ
 *   大きな 板が 立つ → 女の子が 小刀を もって あるいてくる
 *   → 板に 犬を ほる(けずりくずが とぶ。ぐっと 力を 入れる)
 *   → 紙を のせて、手で こすって すると、赤い 犬が うつる
 *   → 年賀状が できて 大よろこび → ほね が ひかって、絵が うすくなり、字「状」が のこる
 *
 * 人は Person(あるきは walk、小刀は tools)。板・紙・けずりくず は ここで 描く。
 * 小刀の 先は 板の みぞを ほる 場所だが、手が とどかない 遠い所は、のばした うでが その むきを さす。
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, Person, Sweat, Tool, walk } from '../sceneFigures'

const CHAR = '状'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 1.8
const CARVE = 2.0
const CARVE_END = 4.7
const PRESS = 4.9
const RUB = 5.5
const JOY = 6.9
const INK = 7.5
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
const KID_X = 23
const KID_HEIGHT = 51

type Pt = readonly [number, number]

/* ───── 板(いた) ───── */
const BOARD_X = 33
const BOARD_W = 68
const BOARD_TOP = 14
const BOARD_WOOD = '#e6bf8a'
const BOARD_EDGE = '#a5764b'
const GROOVE = '#7a4e2c'
const SHAVING = '#f3d9ae'
/** 紙(板の 左の ふち の すこし 右から) */
const PAPER = { x: 42, y: 19, w: 56, h: 72 }
const PRINT_RED = '#d6453a'

/** 犬の みぞ を ほる じゅんばん(画 / はじまり / おわり / 通り道の点) */
const CARVES: readonly { readonly n: number; readonly from: number; readonly to: number; readonly pts: readonly Pt[] }[] = [
  { n: 4, from: CARVE, to: 2.8, pts: [[43.9, 47.1], [50.3, 47.4], [56.7, 46.6], [63.1, 45.7], [69.4, 44.8], [75.8, 43.9], [82.2, 43.1], [88.7, 43.3]] },
  { n: 5, from: 2.8, to: 3.7, pts: [[63, 16.5], [64.6, 28.1], [64.3, 40], [63.2, 51.9], [61, 63.6], [57.1, 74.9], [51.1, 85.2], [42.8, 93.7]] },
  { n: 6, from: 3.7, to: 4.4, pts: [[64.3, 46.3], [67.4, 53.2], [70.9, 59.9], [74.8, 66.4], [78.8, 72.8], [83.2, 79.1], [87.9, 85], [93.3, 90.4]] },
  { n: 7, from: 4.4, to: CARVE_END, pts: [[78.3, 19.5], [79.8, 20.7], [81.1, 22], [82.4, 23.4], [83.6, 24.8], [84.6, 26.4], [85.5, 28], [86.3, 29.8]] },
]

const carved = (t: number, c: (typeof CARVES)[number]): number => span(t, c.from, c.to)

/** 点の 列 の 上の 点(k = 0〜1) */
function along(pts: readonly Pt[], k: number): Pt {
  const f = Math.min(Math.max(k, 0), 1) * (pts.length - 1)
  const i = Math.min(Math.floor(f), pts.length - 2)
  const r = f - i
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r]
}

/** いま 小刀の 先が ある 場所(ほっている みぞ の 先) */
function knifeTip(t: number): Pt {
  const active = CARVES.find((c) => t < c.to) ?? CARVES[CARVES.length - 1]
  return along(active.pts, carved(t, active))
}

/** 板: 地面から ぐっと 立ちあがる。左の ふち(1画目)は こい 色 */
function Board({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, backOut)
  const gone = Math.max(0, rise)
  return (
    <Layer scaleY={gone} scaleX={0.7 + 0.3 * gone} origin={[BOARD_X + BOARD_W / 2, GROUND]}>
      <ellipse cx={BOARD_X + BOARD_W / 2} cy="97.4" rx="38" ry="2.4" fill="#000000" opacity="0.1" />
      <rect x={BOARD_X - 1} y={BOARD_TOP} width={BOARD_W + 2} height={GROUND - BOARD_TOP + 1} rx="2.5" fill={BOARD_WOOD} />
      {/* 木目 */}
      <path d="M44 22 q4 20 0 40 M55 18 q-3 24 1 48 M72 24 q3 18 -1 34 M90 26 q-2 22 1 44 M48 70 q6 8 4 22" fill="none" stroke="#d1a56d" strokeWidth="0.9" strokeLinecap="round" />
      <Bone char={CHAR} n={1} color={BOARD_EDGE} width={4.4} />
    </Layer>
  )
}

/** ほった みぞ(画4〜7)。小刀の 先に あわせて のびる */
function Grooves({ t }: SceneProps) {
  return (
    <>
      {CARVES.map((c) => (
        <Bone key={c.n} char={CHAR} n={c.n} color={GROOVE} width={2.3} to={carved(t, c)} />
      ))}
    </>
  )
}

/** 小刀の 先から とびちる けずりくず 2つ(画2・3 の かたち) と 小さな くず */
function Shavings({ t }: SceneProps) {
  const first = span(t, 2.6, 3.9)
  const second = span(t, 3.5, 4.7)
  const bits = [0, 1, 2, 3].map((i) => {
    const start = CARVE + 0.2 + i * 0.65
    const p = span(t, start, start + 0.7)
    return { i, p }
  })
  const tip = knifeTip(t)
  return (
    <>
      {[
        { n: 2, p: first },
        { n: 3, p: second },
      ].map(({ n, p }) =>
        p > 0 && p < 1 ? (
          <g key={n} opacity={Math.min(1, p * 4) * (1 - span(p, 0.7, 1))}>
            <Bone char={CHAR} n={n} color={BOARD_EDGE} width={3.2} to={Math.min(1, p * 1.6)} />
            <Bone char={CHAR} n={n} color={SHAVING} width={2} to={Math.min(1, p * 1.6)} />
          </g>
        ) : null,
      )}
      {t > CARVE && t < CARVE_END + 0.8 &&
        bits.map(({ i, p }) =>
          p > 0 && p < 1 ? (
            <rect key={i} x="-1" y="-0.6" width="2" height="1.2" rx="0.5" fill={SHAVING} transform={`translate(${Math.min(tip[0], 56) - 4 - p * 14} ${tip[1] + p * 30 - Math.sin(p * Math.PI) * 6}) rotate(${p * 280 + i * 40})`} />
          ) : null,
        )}
    </>
  )
}

/** 紙: 板の 上に そっと おりて、こすると 赤い 犬が うつる */
function Paper({ t }: SceneProps) {
  const drop = span(t, PRESS, PRESS + 0.5, easeOut)
  if (drop <= 0) return null
  const print = span(t, RUB, JOY - 0.3)
  return (
    <Layer y={-10 * (1 - drop)} opacity={Math.min(1, drop * 2)}>
      <rect x={PAPER.x} y={PAPER.y} width={PAPER.w} height={PAPER.h} rx="1.5" fill="#fffdf6" />
      <rect x={PAPER.x + 1.6} y={PAPER.y + 1.6} width={PAPER.w - 3.2} height={PAPER.h - 3.2} rx="1" fill="none" stroke="#f0e2c8" strokeWidth="0.6" />
      {CARVES.map((c, i) => {
        const each = span(print, i / 4, (i + 1) / 4 + 0.05)
        return <Bone key={c.n} char={CHAR} n={c.n} color={PRINT_RED} width={2.8} to={each} />
      })}
    </Layer>
  )
}

/** 女の子: あるいてきて、ほる → こする → 大よろこび */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'teen', height: KID_HEIGHT })
  const carving = t >= WALK_TO && t < CARVE_END + 0.3
  const rubbing = t >= PRESS + 0.5 && t < JOY
  const joyful = t >= JOY
  const tip = knifeTip(t)
  const reachTip: Pt = [Math.min(tip[0], 58), tip[1] + 2]
  const jump = joyful ? Math.abs(wave(t - JOY, 0.7)) * 3.2 * (1 - span(t, JOY + 1.6, JOY + 2)) : 0
  const base = { ...w, y: GROUND, build: 'teen' as const, height: KID_HEIGHT, look: { ...LOOKS.studentGirl, hairStyle: 'ponytail' as const } }
  if (joyful) {
    return <Person {...base} facing="right" pose={{ leftArm: { swing: 125 + wave(t, 0.5) * 12, bend: 15 }, rightArm: { swing: 155, bend: 10 }, head: -4 }} face="joy" lift={jump} hairSway={wave(t, 0.4) * 12} />
  }
  if (rubbing) {
    // 左手 を 紙の 上で ごしごし こする
    const rub: Pt = [46, 60 + wave(t, 0.5) * 7]
    return <Person {...base} facing="right" pose={{ leftArm: { to: rub }, rightArm: { swing: 20, bend: 20 }, torso: 6 }} face="strain" />
  }
  if (carving) {
    const hand: Pt = [reachTip[0] - 5, reachTip[1] + 1.5]
    const nod = wave(t, 0.45) * 2
    return (
      <Person
        {...base}
        facing="right"
        pose={{ leftArm: { to: [hand[0], hand[1] + nod] }, rightArm: { to: [hand[0] - 3, hand[1] + 6] }, torso: 8, head: 8 }}
        tools={{ left: { kind: 'stick', tip: [reachTip[0], reachTip[1] + nod] } }}
        face="strain"
      />
    )
  }
  return <Person {...base} pose={t < WALK_TO ? w.pose : { leftArm: { swing: 10, bend: 15 }, rightArm: { swing: 6, bend: 10 } }} face={t < CARVE ? 'normal' : 'smile'} />
}

/** 小刀は、ほりおわったら 足もとに おく */
function KnifeOnGround({ t }: SceneProps) {
  const show = span(t, CARVE_END + 0.2, CARVE_END + 0.5)
  if (show <= 0) return null
  return <Tool kind="stick" end={[30, 95.4]} tip={[38, 95.4]} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const joy = during(t, JOY, JOY + 2.2, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Board t={t} />
        <Grooves t={t} />
        <Paper t={t} />
        <KnifeOnGround t={t} />
        <Kid t={t} />
        <Shavings t={t} />
        <Sweat t={t} x={31} y={46} show={during(t, CARVE + 0.8, CARVE_END, 0.3)} />
        <Hearts t={t} x={20} y={42} show={joy} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '大きな 板が 立つ', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が 小刀を もって くる' },
    { at: CARVE, label: '板に 犬の 絵を ほる。けずりくずが とぶ', sound: 'pop' },
    { at: PRESS, label: '紙を のせて、こすって すりあげる' },
    { at: JOY, label: '赤い 犬の 年賀状が できた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '状 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
