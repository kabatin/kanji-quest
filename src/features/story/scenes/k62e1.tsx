/*
 * 拡(かく・ひろげる): こどもが、たたんだ ちずを てで ばさっと ひろげる。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(扌) … ちずを ひろげる 「手」。2画目の たて線 は 子どもの どう と あし、
 *                       1画目 は ひろげる うで の ほうこう、3画目 は 子どもの うしろ(ななめ)
 *   4〜8画目(広)    … ひろがった ちず。5画目 が ちずの むこうがわ の ふち、
 *                       6・7画目 が ちずの 左がわ から ななめに ひろがる おりめ と ひろがり
 *   (人を 大きく しない ので、字と ぴったり は かさならない。「だいたい 同じ場所・同じ向き」)
 *
 * ながれ
 *   ちずを たたんで もった 子どもが、つくえへ あるいてくる(どこかに 池が あるはず…と こまり顔)
 *   → ちずを つくえに おいて、ぐっと 手を かける → はんぶん ひらく → ばさっ と ぜんぶ ひらく
 *   → ちずに 池と 宝の しるしが! はっと して、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「拡」が のこる
 *
 * 人は Person。あるきは walk。ちずを もつ・おさえる 手は { to } で 点を さす。
 * つくえ・ちず・小鳥 は この場面で 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Notice, walk, type PersonProps } from '../sceneFigures'

const CHAR = '拡'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const ARRIVE = 3.0
/** ちずを おいて、ぐっと 手を かける */
const GRIP = 4.3
const HALF = 5.2
/** ばさっ */
const FLAP = 5.7
const OPEN = 6.4
const INK = 7.8
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
/** 子どもが ちずの まえで 立つ x(こし) */
const STAND_X = 37.5
const KID_HEIGHT = 44

/* ───── つくえ(うえから 少し 見おろす) ───── */
const TABLE_FRONT_Y = 77
const TABLE_TOP = '41,77 103,77 95,55 49,55'
const WOOD = '#c9955c'
const WOOD_DARK = '#a5764b'

/* ───── ちず: たたんだ ときは 左がわ の 角に あつまる ───── */
const MAP_X = 45
const MAP_FRONT_Y = 75
const MAP_W = 54
const MAP_D = 18
/** おくの ふち は 左へ ずれて 見える(うえから 見た かたむき) */
const MAP_SLANT = 6
const PAPER = '#f6ecd0'
const PAPER_SHADE = '#e6d6a8'
const MAP_ID = 'k62e1-map'

type Pt = readonly [number, number]

/** ちずの いまの 大きさ。u = 0(たたんだ)〜 1(ぜんぶ ひらいた) */
function mapShape(u: number, dx: number, dy: number): readonly Pt[] {
  const wf = 0.2 + 0.8 * u
  const df = 0.55 + 0.45 * u
  const back = MAP_FRONT_Y - MAP_D * df
  const left = MAP_X + MAP_SLANT * df
  return [
    [MAP_X + dx, MAP_FRONT_Y + dy],
    [MAP_X + MAP_W * wf + dx, MAP_FRONT_Y + dy],
    [left + (MAP_W - MAP_SLANT * 2) * wf + dx, back + dy],
    [left + dx, back + dy],
  ]
}

const pts = (shape: readonly Pt[]): string => shape.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')

/** 0 → 1(たたんだ → ひらいた)。はんぶん ひらいて ひと休み、そのあと ばさっ */
function unfolded(t: number): number {
  return 0.4 * span(t, GRIP, HALF, easeInOut) + 0.6 * span(t, FLAP, OPEN, easeOut)
}

/** ちずの 中の 絵(ぜんぶ ひらいた ときの 場所で 描く。いまの 形で きりとる) */
function MapPicture({ opacity }: { readonly opacity: number }) {
  return (
    <g opacity={opacity}>
      <path d="M44 56 H100 V76 H44 Z" fill="#cfe9b4" />
      <path d="M44 60 Q60 56 66 64 Q72 72 100 66 V76 H44 Z" fill="#b9dd9a" />
      {/* 川と 池 */}
      <path d="M50 57 Q58 64 56 70 Q55 75 60 77" fill="none" stroke={PALETTE.water} strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="82" cy="63" rx="8" ry="4" fill={PALETTE.water} />
      <ellipse cx="80" cy="62" rx="4" ry="1.4" fill="#ffffff" opacity="0.5" />
      {/* 小さな 木 と 家 */}
      <circle cx="68" cy="60" r="2.6" fill={PALETTE.leafDark} />
      <circle cx="73" cy="59" r="2.2" fill={PALETTE.leaf} />
      <path d="M62 70 l4 -3.4 l4 3.4 Z" fill="#e5463b" />
      <rect x="63" y="70" width="6" height="3.4" fill="#ffffff" />
      {/* 道(てんてん)と 宝の しるし */}
      <path d="M70 72 Q80 74 86 70 Q90 67 88 64" fill="none" stroke="#8c5b3c" strokeWidth="0.9" strokeDasharray="1.6 1.6" strokeLinecap="round" />
      <path d="M88 69 l5 5 M93 69 l-5 5" stroke="#e5463b" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  )
}

function WorkTable() {
  return (
    <>
      <rect x="44" y="80" width="4" height="16" fill={WOOD_DARK} />
      <rect x="96" y="80" width="4" height="16" fill={WOOD_DARK} />
      <polygon points={TABLE_TOP} fill={WOOD} />
      <rect x="41" y={TABLE_FRONT_Y} width="62" height="3.4" rx="1" fill={WOOD_DARK} />
    </>
  )
}

/** ちず。おりめ(3本)が ひらくほど うすく なる。ばさっ の ときは むこうの ふちが ふわっと うく */
function MapSheet({ t, dx, dy }: { readonly t: number; readonly dx: number; readonly dy: number }) {
  const u = unfolded(t)
  const flap = Math.sin(span(t, FLAP, OPEN) * Math.PI)
  const shape = mapShape(u, dx, dy)
  const [a, b, c, d] = shape
  // ふわっと うく ふち(むこうがわ だけ)
  const lifted: readonly Pt[] = [a, b, [c[0], c[1] - flap * 2.4], [d[0], d[1] - flap * 1.2]]
  const creaseFade = 1 - 0.8 * span(u, 0.5, 1)
  const shadeOf = (k: number): readonly Pt[] => {
    const f0 = k / 4
    const f1 = (k + 1) / 4
    const lerpPt = (p: Pt, q: Pt, f: number): Pt => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]
    return [lerpPt(lifted[0], lifted[1], f0), lerpPt(lifted[0], lifted[1], f1), lerpPt(lifted[3], lifted[2], f1), lerpPt(lifted[3], lifted[2], f0)]
  }
  return (
    <>
      <polygon points={pts(lifted.map(([x, y]) => [x + 0.8, y + 1.1] as const))} fill="#000000" opacity="0.12" />
      <polygon points={pts(lifted)} fill={PAPER} />
      <clipPath id={MAP_ID}>
        <polygon points={pts(lifted)} />
      </clipPath>
      <g clipPath={`url(#${MAP_ID})`} transform={`translate(${dx} ${dy})`}>
        <MapPicture opacity={span(u, 0.25, 0.6)} />
      </g>
      {[1, 3].map((k) => (
        <polygon key={k} points={pts(shadeOf(k))} fill={PAPER_SHADE} opacity={0.4 * creaseFade} />
      ))}
      <polygon points={pts(lifted)} fill="none" stroke={PAPER_SHADE} strokeWidth="0.6" strokeLinejoin="round" />
    </>
  )
}

/** ばさっ の 風の すじ(ひらく むき) */
function Whoosh({ t }: SceneProps) {
  const show = during(t, FLAP + 0.05, OPEN + 0.1, 0.1)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = span(t, FLAP + 0.05, OPEN + 0.1)
        const x = 86 + i * 3 + p * 8
        return <path key={i} d={`M${x} ${52 + i * 6} h${5 - i}`} opacity={1 - p * 0.6} />
      })}
    </g>
  )
}

/** あおぞらを とんでいく 小鳥(にぎやかし) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 6.4, 9.8)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={20 + Math.sin(p * 6) * 3} t={t} flying />
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): PersonProps & { readonly dx: number; readonly dy: number } {
  const walking = walk(t, { from: -22, to: STAND_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  // あるいている あいだは、ちずも いっしょに すすむ。ついたら つくえに おろす
  const dx = walking.x - STAND_X
  const dy = -4 * (1 - span(t, ARRIVE, ARRIVE + 0.4, easeOut))
  const g = unfolded(t)
  const press = span(t, GRIP, GRIP + 0.3)
  const lift = Math.sin(span(t, FLAP, OPEN) * Math.PI) * 4
  // ひらく ほど、手は ちずの ふちを おいかけて 右へ(うでの 長さの はんい)
  const left = mixLimb({ to: [49.5 + dx, 73 + dy] }, { to: [49.5 + 11 * g, 73 - lift * 0.5] }, press)
  const right = mixLimb({ to: [52 + dx, 67 + dy] }, { to: [52 + 11 * g, 67 - lift] }, press)
  const torso = mix(t, GRIP, HALF, 0, 8) - mix(t, OPEN, OPEN + 0.6, 0, 7)
  const reading = t >= ARRIVE + 0.3 && t < OPEN + 0.9
  const face = t >= OPEN + 0.5 ? 'joy' : t >= FLAP ? 'surprised' : t >= GRIP ? 'strain' : 'worried'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    gazeY: reading ? 1 : 0,
    pose: { ...walking.pose, leftArm: left, rightArm: right, torso, head: reading ? 6 : 0 },
    dx,
    dy,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const tablePop = span(t, 0.1, 0.7, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scale={tablePop} origin={[72, GROUND]}>
          <WorkTable />
        </Layer>
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <MapSheet t={t} dx={kid.dx} dy={kid.dy} />
        </Layer>
        <Whoosh t={t} />
        <Person {...kid} opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)} />
        <Question x={head[0] + 3} y={head[1] - headR - 6} show={during(t, ARRIVE + 0.2, GRIP, 0.25)} t={t} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, FLAP + 0.1, OPEN + 0.5, 0.15)} dir={-1} />
        <Songbird t={t} />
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
    { at: 0, label: 'つくえが でてくる', sound: 'pop' },
    { at: WALK_FROM, label: 'たたんだ ちずを もって あるいてくる' },
    { at: ARRIVE, label: 'どこに あるのかな?(ちずを つくえに おく)' },
    { at: GRIP, label: 'ぐっと 手を かけて、ひらく' },
    { at: FLAP, label: 'ばさっ! と ひろげる', sound: 'pop' },
    { at: OPEN + 0.3, label: 'ちずに 池と 宝の しるし!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '拡 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
