/*
 * 観(かんさつ): 子どもが 木の 小鳥を じっくり 見て、ボードに きろくを かく。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … 木の しげみ(葉) と、ななめに のびた 葉の えだ
 *   5画目(丨)  … 木の みき(下の ほう)
 *   7画目      … みき から よこに のびた えだ。この えだの 先に 小鳥が とまる
 *   9・10・11画目 … 下の ほうの 小さな えだ
 *   12・13画目 … きろくボードの わく(左の はしらと、上と 右の ふち)
 *   14・15・16画目 … ボードの 罫線(けいせん)。いちばん下の 線に 子どもが 書きこむ
 *   17・18画目 … ボードを ささえる 2本の 足
 *   (6・8画目 は 木の はっぱの かげ に かくれる。字の 画の 形 だけ のこる)
 *
 * ながれ
 *   木と きろくボードが できる → 小鳥が とんできて えだに とまる
 *   → 子どもが あるいてきて、小鳥に 気づいて 立ちどまる
 *   → 小鳥が とび はねたり うたったり するのを、じっと 見つめる(身を のりだす)
 *   → ボードの ほうを むいて、見た ことを えんぴつで 書く → にっこり
 *   → ほね が ひかって、絵が うすくなり、字「観」が のこる
 *
 * 人は Person。あるきは walk、むきを かえるのは turnAround。えんぴつは tools。
 * 小鳥は Bird。木の しげみは Canopy、みき・えだ・ボードの わく は Bone。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '観'

/** くぎり の時間(秒) */
const BIRD_IN = 1.5
const WALK_FROM = 0.9
const STOP = 3.2
const TURN = 5.5
const WRITE_FROM = 6.3
const WRITE_TO = 7.8
const INK = 8.3
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
/** 子どもの こし の x。ボードの 左の はしらの そば */
const KID_X = 52
const KID_HEIGHT = 44

const WOOD = '#a5764b'
const PAPER = '#fff8e8'
const RULE = '#9bb6d4'
const PENCIL_LEAD = '#4a4a4a'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** 小鳥が とまる えだの 先(7画目 の おわり あたり)の 上 */
const PERCH: Pt = [38.5, 47.5]
/** 書きこむ ところ(いちばん下の 罫線 の 少し 上)。x が ふえるほど 右 */
const WRITE_START = 63.2
const WRITE_LEN = 6
const WRITE_Y = 59.4

/** 書いた 字の すじ(こまかい ぎざぎざ)。q = 0〜1 */
function scribblePoint(q: number): Pt {
  return [WRITE_START + WRITE_LEN * q, WRITE_Y - 1.5 * Math.abs(Math.sin(q * Math.PI * 5))]
}

function partialScribble(q: number): string {
  if (q <= 0) return ''
  const n = Math.max(2, Math.ceil(70 * q))
  return Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = scribblePoint((q * i) / n)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }).join(' ')
}

/** 木: みき が のび、えだ が ひろがり、さいごに しげみ が ぽん と ひろがる */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.8, backOut)
  const sway = wave(t, 3.6) * 1.1
  return (
    <>
      <ellipse cx="27" cy="97.6" rx={16 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={trunk} origin={[25, 97]}>
        {/* ねもと の ふくらみ */}
        <path d="M17.5 97.5 Q23 93 23 87 L27.8 87 Q28 93 33 97.5 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={7} />
        {/* 5画目 の 上へ、しげみ まで のびる みき */}
        <path d="M24.7 56.3 Q24.4 46 25.6 36" fill="none" stroke={PALETTE.bark} strokeWidth="6" strokeLinecap="round" />
        <path d="M25.6 62 q-1.4 5 0.2 10 M23.4 80 q1 4 -0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[25, 56]}>
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={3.4} />
        {[9, 10, 11].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={2.4} />
        ))}
        {/* 下の えだの 先の 小さな 葉 */}
        {[
          [51, 63, 3.4],
          [51.5, 74.2, 3.2],
          [52, 87.4, 3.2],
        ].map(([x, y, r]) => (
          <g key={y}>
            <circle cx={x} cy={y} r={r} fill={PALETTE.leafDark} />
            <circle cx={x - 0.8} cy={y - 0.9} r={r * 0.65} fill={PALETTE.leaf} />
          </g>
        ))}
      </Layer>
      <Canopy x={27} y={26} r={27} grow={span(t, 0.45, 1.1)} sway={sway} />
    </>
  )
}

/** きろくボード: 木の わく に 紙、罫線、ささえる 2本の 足 */
function Board({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.8, backOut)
  const scribble = partialScribble(span(t, WRITE_FROM, WRITE_TO))
  return (
    <Layer scaleY={pop} scaleX={0.7 + 0.3 * pop} origin={[73, 97]} opacity={span(t, 0.2, 0.35)}>
      <ellipse cx="72" cy="97.4" rx="20" ry="2.4" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={17} color={WOOD} width={2.6} />
      <Bone char={CHAR} n={18} color={WOOD} width={2.6} />
      <rect x="60.4" y="17.4" width="26.4" height="44" rx="1.2" fill={PAPER} />
      {[14, 15, 16].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={RULE} width={0.9} />
      ))}
      <Bone char={CHAR} n={12} color={WOOD} width={3} />
      <Bone char={CHAR} n={13} color={WOOD} width={2.8} />
      {scribble && <path d={scribble} fill="none" stroke={PENCIL_LEAD} strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round" />}
    </Layer>
  )
}

/** 小鳥: とんできて えだに とまり、はねたり、子どもの ほうを 向いたり、うたったり する */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, BIRD_IN, BIRD_IN + 0.9, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  // 子どもが じっと 見る あいだ、ぴょん と はねて、こちらを むく
  const hop = landed ? Math.max(0, Math.sin(span(t, 3.7, 4.1) * Math.PI)) * 2.4 + Math.max(0, Math.sin(span(t, 4.9, 5.3) * Math.PI)) * 2 : 0
  const facing = t >= 4.3 && t < 5.9 ? 'right' : 'left'
  const x = landed ? PERCH[0] : lerp(122, PERCH[0], arrive)
  const y = landed ? PERCH[1] - hop : lerp(2, PERCH[1], arrive) - Math.sin(arrive * Math.PI) * 6
  const song = during(t, 3.4, 4.8, 0.25) + during(t, WRITE_TO, INK + 0.4, 0.25)
  const nx = PERCH[0] + 3 + wave(t, 1.1) * 1
  const ny = PERCH[1] - 9 - ((t * 5) % 5)
  return (
    <>
      <Bird x={x} y={y} t={t} flying={!landed} facing={facing} size={1.55} />
      <g opacity={Math.min(1, song)} fill="#f07f9e">
        <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
        <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" />
        <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" />
      </g>
    </>
  )
}

/** ひらひら おちる 葉 */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 4.0, 7.2)
  if (p <= 0 || p >= 1) return null
  const x = 40 - p * 8 + Math.sin(p * 9) * 4
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${32 + p * 60}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

/** 子どもの 場所と かっこう。あるいてきて 立ちどまり、見つめて、ボードに むいて 書く */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 62, to: KID_X, start: WALK_FROM, end: STOP, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'left', 'right')
  const hang: Limb = { swing: 4, bend: 10 }
  const peer = span(t, STOP + 0.2, STOP + 0.9, easeInOut) * (1 - span(t, TURN - 0.2, TURN))
  // 見つめる あいだ、身を すこし のりだす(あたまを 上へ)
  const lookUp = -9 * peer
  const tip = scribblePoint(span(t, WRITE_FROM, WRITE_TO))
  const raise = span(t, TURN + 0.3, WRITE_FROM, easeInOut) * (1 - span(t, WRITE_TO + 0.1, WRITE_TO + 0.5))
  const writing: Limb = { to: [tip[0] - 1.6, tip[1] - 3.8] }
  const leftArm = mixLimb(hang, writing, raise)
  const watching = t >= STOP && t < TURN
  const face = t >= WRITE_TO + 0.1 ? 'joy' : t >= STOP + 0.05 && t < STOP + 0.5 ? 'surprised' : watching ? 'normal' : t >= TURN ? 'smile' : 'normal'
  const pose = t < STOP ? { ...walking.pose, head: -6 } : { rightArm: hang, leftArm, torso: 3 * peer, head: t < TURN ? lookUp : 4 * raise }
  return {
    ...walking,
    ...(t >= TURN - 0.01 ? turn : {}),
    y: GROUND,
    look: LOOKS.boy,
    face,
    pose,
    opacity: span(t, WALK_FROM - 0.05, WALK_FROM + 0.1),
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const writeNow = t >= WRITE_FROM && t < WRITE_TO + 0.1
  const tip = scribblePoint(span(t, WRITE_FROM, WRITE_TO))
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 20]} clouds={[[60, 11, 0.6]]} />
        <Tree t={t} />
        <Board t={t} />
        <Songbird t={t} />
        <FallingLeaf t={t} />
        <Person {...kid} tools={writeNow ? { left: { kind: 'pencil', tip: [tip[0], tip[1]] } } : undefined} />
        <Notice x={head[0] - 3} y={head[1] - 12} r={4} show={during(t, STOP, STOP + 0.8, 0.2)} dir={-1} />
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
    { at: 0, label: '木と きろくボードが できる', sound: 'pop' },
    { at: BIRD_IN, label: '小鳥が えだに とまる' },
    { at: STOP, label: '子どもが 小鳥に 気づいて 立ちどまる', sound: 'pop' },
    { at: STOP + 0.6, label: '小鳥を じっと 見つめる' },
    { at: TURN, label: 'ボードに 見た ことを 書く' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '観 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
