/*
 * 純(じゅん): まるまった かいこ が、まっしろな 糸を はいて、まゆに なる。(ほかの いろは まざらない)
 *
 * ほね(画と絵の対応)
 *   1〜6画目(糸) … かいこが はく、ほそくて 白い 糸。まゆの よこに ながれる 糸の すじ
 *   7画目(ノ)   … 糸の かかった 木の えだ(右上 から 左 へ さがる)
 *   8・9画目     … 白い まゆ の かたち(まるい はこ の ような ふち)
 *   10画目(乚)  … えだ から まっすぐ たれる 糸 と、その さきに ぶらさがる まゆ
 *
 * ながれ
 *   子どもが あるいてきて、くわの 葉を もぐもぐ たべる かいこを みつける
 *   → おなかが いっぱいで ねむそうに まるまる → えだ に 糸を かけて、くるくる 白い 糸を はく
 *   → すっぽり 白い まゆ に なって、子どもが にっこり
 *   → ほね が ひかって、絵が うすくなり、字「純」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, Sweat, walk } from '../sceneFigures'

const CHAR = '純'

/** くぎり の時間(秒) */
const ARRIVE_START = 0.5
const ARRIVE_END = 1.9
const EAT_START = 1.6
const EAT_END = 3.9
/** まるまる(ねむそう) */
const CURL_START = 3.9
const CURL_END = 4.7
/** 糸を はいて まゆに なる */
const SPIN_START = 4.9
const SPIN_END = 7.6
const INK = 8.1
const DONE = 11
const DURATION = 12

const GROUND = 96
/** まゆ(と かいこ)の まんなか。えだ の 下に ぶらさがる */
const COCOON_X = 68
const COCOON_Y = 51
const TWIG_Y = 33.5
/** くわの 葉の うえの めん(かいこが のる 高さ) */
const LEAF_TOP = 47.5
const LEAF_RIGHT = 87
const SILK = '#fffefa'
const SILK_EDGE = '#cfc5ad'
const BODY = '#fff3d6'
const BODY_LINE = '#e8d6ae'

/** 子どもの 場所: あるいてきて、まゆの 下の ほうに とまる */
const KID_X = 38
const KID_HEIGHT = 44

/** くわの 枝(7画目の 線 と おなじ みち)と、えだ から 出る 小さな 葉 */
function Twig({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, backOut)
  const sway = wave(t, 3.6) * 0.8
  return (
    <Layer scale={grow} origin={[109, 12]} rotate={sway * 0.3}>
      <path d="M109 10 Q96 16 84.7 23.3" fill="none" stroke={PALETTE.bark} strokeWidth="3.4" strokeLinecap="round" />
      <Bone char={CHAR} n={7} color={PALETTE.bark} width={3.4} />
      {/* えだの さきの 小さな 葉 */}
      <ellipse cx="47" cy="37" rx="4.2" ry="2.4" fill={PALETTE.leafDark} transform="rotate(-25 47 37)" />
      <ellipse cx="94" cy="21" rx="4.6" ry="2.6" fill={PALETTE.leaf} transform="rotate(-20 94 21)" />
      <ellipse cx="80" cy="20.6" rx="4" ry="2.2" fill={PALETTE.leafDark} transform="rotate(30 80 20.6)" />
    </Layer>
  )
}

/** くわの 葉: かいこが たべると、左がわ から だんだん なくなる */
function MulberryLeaf({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.7, backOut)
  const left = mix(t, EAT_START, EAT_END, 49, 62, easeInOut)
  const rx = (LEAF_RIGHT - left) / 2
  const cx = (LEAF_RIGHT + left) / 2
  const ry = 5.5
  // 葉は えだの くきで ぶらさがる(くきは 10画目の線)
  return (
    <Layer scale={grow} origin={[COCOON_X, TWIG_Y]}>
      <path d={`M${COCOON_X} ${TWIG_Y} L${COCOON_X} 52`} stroke={PALETTE.leafDark} strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx={cx} cy={LEAF_TOP + ry} rx={rx} ry={ry} fill={PALETTE.leaf} />
      <path d={`M${left + 2} ${LEAF_TOP + ry} H${LEAF_RIGHT - 3}`} stroke={PALETTE.leafLight} strokeWidth="0.9" strokeLinecap="round" />
      <ellipse cx={cx} cy={LEAF_TOP + ry + 2.4} rx={rx * 0.9} ry={ry * 0.5} fill={PALETTE.leafDark} opacity="0.55" />
    </Layer>
  )
}

interface Dot {
  readonly x: number
  readonly y: number
}

/**
 * かいこの からだ。つながった 丸 を 10こ ならべる。
 * curl 0 = のびた かたち、1 = まるまった わっか。しっぽ から あたま へ、すこしずつ むきを まげて 作る。
 */
function bodyDots(cx: number, cy: number, curl: number): { readonly dots: readonly Dot[]; readonly heading: number } {
  const count = 10
  const length = 18
  const turn = curl * 4.7
  const raw: Dot[] = []
  let x = 0
  let y = 0
  let heading = Math.PI
  for (let i = 0; i < count; i += 1) {
    raw.push({ x, y })
    heading += turn / count
    x += Math.cos(heading) * (length / count)
    y += Math.sin(heading) * (length / count)
  }
  const mx = raw.reduce((s, d) => s + d.x, 0) / count
  const my = raw.reduce((s, d) => s + d.y, 0) / count
  return { dots: raw.map((d) => ({ x: cx + d.x - mx, y: cy + d.y - my })), heading }
}

interface CaterpillarProps {
  readonly cx: number
  readonly cy: number
  readonly curl: number
  /** 口の あけしめ(0〜1) */
  readonly munch: number
  readonly sleepy: boolean
  readonly scale: number
}

/** かいこ(絵がら は ベタぬり、点の 目) */
function Silkworm({ cx, cy, curl, munch, sleepy, scale }: CaterpillarProps) {
  const { dots, heading } = bodyDots(cx, cy, curl)
  const head = dots[dots.length - 1]
  const dir = { x: Math.cos(heading), y: Math.sin(heading) }
  const side = { x: -dir.y, y: dir.x }
  const eyeAt = (k: number) => ({ x: head.x + dir.x * 1.1 + side.x * k * 1.2, y: head.y + dir.y * 1.1 + side.y * k * 1.2 })
  const eyes = [eyeAt(-1), eyeAt(1)]
  const mouth = { x: head.x + dir.x * 2.5, y: head.y + dir.y * 2.5 }
  return (
    <Layer scale={scale} origin={[cx, cy]}>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={i === dots.length - 1 ? 3.2 : 2.7} fill={i % 2 === 0 ? BODY : '#fff9e8'} stroke={BODY_LINE} strokeWidth="0.45" />
      ))}
      {/* しっぽ の 小さな とげ */}
      <circle cx={dots[0].x - 0.6} cy={dots[0].y - 2.6} r="0.9" fill={BODY_LINE} />
      {/* あたま(目 と 口 と ほっぺ) */}
      {eyes.map((e, i) => (sleepy ? <path key={i} d={`M${e.x - 0.7} ${e.y} q0.7 0.8 1.4 0`} fill="none" stroke={PALETTE.eye} strokeWidth="0.5" strokeLinecap="round" /> : <circle key={i} cx={e.x} cy={e.y} r="0.55" fill={PALETTE.eye} />))}
      <circle cx={mouth.x} cy={mouth.y} r={0.5 + munch * 0.7} fill={PALETTE.mouth} />
      <circle cx={head.x + dir.x * 1.2 + side.x * 2.2} cy={head.y + dir.y * 1.2 + side.y * 2.2} r="0.7" fill={PALETTE.cheek} opacity="0.7" />
    </Layer>
  )
}

/** まゆを つくる 糸の すじ: だ円 を すこしずつ かたむけて まきつける(角度 と 太さ) */
const STRANDS: readonly { readonly angle: number; readonly rx: number; readonly ry: number }[] = [
  { angle: 0, rx: 10.5, ry: 14.5 },
  { angle: 38, rx: 10, ry: 14 },
  { angle: -36, rx: 10.5, ry: 14 },
  { angle: 70, rx: 10, ry: 14.2 },
  { angle: -68, rx: 9.8, ry: 14.4 },
  { angle: 18, rx: 11, ry: 14.8 },
  { angle: -20, rx: 11, ry: 14.6 },
  { angle: 52, rx: 10.4, ry: 14.6 },
  { angle: -52, rx: 10.4, ry: 14.6 },
]

function ellipsePath(rx: number, ry: number): string {
  return `M${-rx} 0 A${rx} ${ry} 0 1 1 ${rx} 0 A${rx} ${ry} 0 1 1 ${-rx} 0`
}

/** くるくる まきつく 白い 糸 と、できあがった まゆ */
function Cocoon({ t }: SceneProps) {
  const total = SPIN_END - SPIN_START
  const hang = span(t, CURL_END - 0.3, CURL_END + 0.2, easeOut)
  const sway = t > SPIN_END ? wave(t, 2.6) * 2.2 * (1 - span(t, INK, INK + 1)) : 0
  const fill = span(t, SPIN_START + total * 0.45, SPIN_END, easeInOut)
  const puff = 1 + Math.sin(span(t, SPIN_END, SPIN_END + 0.5) * Math.PI) * 0.07
  return (
    <>
      {/* えだ から ぶらさがる 糸(10画目の 線) */}
      <path d={`M${COCOON_X} ${TWIG_Y} V${TWIG_Y + (COCOON_Y - 14 - TWIG_Y) * hang}`} stroke={SILK} strokeWidth="1.3" strokeLinecap="round" />
      <Layer origin={[COCOON_X, TWIG_Y]} rotate={sway}>
        <Layer scale={puff} origin={[COCOON_X, COCOON_Y]}>
          <ellipse cx={COCOON_X} cy={COCOON_Y} rx="11" ry="15" fill="#fbf5e6" stroke={SILK_EDGE} strokeWidth="0.7" opacity={fill} />
          <ellipse cx={COCOON_X + 3.6} cy={COCOON_Y + 4} rx="7.4" ry="11" fill="#eee7d6" opacity={fill * 0.7} />
          <ellipse cx={COCOON_X - 3} cy={COCOON_Y - 6} rx="4.2" ry="3" fill="#ffffff" opacity={fill * 0.9} />
          {STRANDS.map((s, i) => {
            const p = span(t, SPIN_START + i * 0.22, SPIN_START + i * 0.22 + 0.9)
            if (p <= 0) return null
            return (
              <g key={i} transform={`translate(${COCOON_X} ${COCOON_Y}) rotate(${s.angle})`}>
                <path d={ellipsePath(s.rx, s.ry)} pathLength="1" strokeDasharray={`${p} 1.01`} fill="none" stroke={SILK_EDGE} strokeWidth="1.9" strokeLinecap="round" />
                <path d={ellipsePath(s.rx, s.ry)} pathLength="1" strokeDasharray={`${p} 1.01`} fill="none" stroke={SILK} strokeWidth="1" strokeLinecap="round" />
              </g>
            )
          })}
        </Layer>
      </Layer>
    </>
  )
}

/** もぐもぐ の ときに ちる 葉の かけら */
function Crumbs({ t }: SceneProps) {
  const show = during(t, EAT_START + 0.2, EAT_END - 0.2, 0.2)
  if (show <= 0) return null
  const left = mix(t, EAT_START, EAT_END, 49, 62, easeInOut)
  return (
    <g opacity={show} fill={PALETTE.leafLight}>
      {[0, 0.45, 0.9].map((offset, i) => {
        const p = ((t * 1.3 + offset) % 1 + 1) % 1
        return <circle key={i} cx={left - p * 3 - i * 0.8} cy={LEAF_TOP + 4 + p * 8} r={0.9 - p * 0.4} opacity={1 - p} />
      })}
    </g>
  )
}

/** かいこの 場所と かたち */
function worm(t: number) {
  const eat = span(t, EAT_START, EAT_END)
  const curl = span(t, CURL_START, CURL_END, easeInOut)
  const left = mix(t, EAT_START, EAT_END, 49, 62, easeInOut)
  // あたま が 葉の 左はし に そろう。のびた とき は 長さ 18 の まんなかが あたま から 8
  const x = mix(t, CURL_START, CURL_END, left + 8, COCOON_X, easeInOut)
  const y = mix(t, CURL_START, CURL_END, LEAF_TOP - 2.7, COCOON_Y + 1, easeInOut)
  const munch = eat > 0 && eat < 1 ? Math.abs(wave(t, 0.5)) : 0
  const sway = t >= SPIN_START ? wave(t, 0.9) * 8 : 0
  const gone = span(t, SPIN_START + 1.5, SPIN_START + 2.2)
  return { x, y, curl, munch, sleepy: curl > 0.5, sway, visible: 1 - gone }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const w = worm(t)
  const appear = span(t, 0.4, 0.8, backOut)

  const walking = walk(t, { from: -14, to: KID_X, start: ARRIVE_START, end: ARRIVE_END, build: 'child', height: KID_HEIGHT })
  // 見つける → びっくり → ねむそう に 見まもる → まゆ が できて にっこり
  const surprised = during(t, ARRIVE_END, CURL_START, 0.15)
  const face = t < ARRIVE_START ? 'normal' : t < CURL_START + 0.2 ? (surprised > 0 ? 'surprised' : 'smile') : t < SPIN_END ? 'surprised' : 'joy'
  const arrived = span(t, ARRIVE_END, ARRIVE_END + 0.4, easeOut)
  const cheer = span(t, SPIN_END, SPIN_END + 0.5, easeOut)
  const point = { swing: 70, bend: 15 }
  const kidPose = t < ARRIVE_END ? walking.pose : { ...walking.pose, leftArm: mixLimb(point, { swing: 120, bend: 20 }, cheer), rightArm: { swing: 15 + cheer * 100, bend: 15 } }
  const kidLean = arrived * 3
  const kidLift = cheer > 0 ? Math.abs(Math.sin(span(t, SPIN_END + 0.5, SPIN_END + 1.9) * Math.PI * 2)) * 2.4 : 0

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[24, 14, 14]]} />
        <Twig t={t} />
        <MulberryLeaf t={t} />
        <Crumbs t={t} />
        <Layer opacity={w.visible * appear} origin={[w.x, w.y]}>
          <Layer rotate={w.sway} origin={[w.x, w.y]}>
            <Silkworm cx={w.x} cy={w.y} curl={w.curl} munch={w.munch} sleepy={w.sleepy} scale={0.9 + 0.1 * appear} />
          </Layer>
        </Layer>
        <Cocoon t={t} />
        <Person {...walking} y={GROUND} lean={kidLean} lift={kidLift} look={LOOKS.girl} face={face} pose={kidPose} gaze={0.4} gazeY={-0.4} />
        <Sweat t={t} x={KID_X - 6} y={GROUND - KID_HEIGHT - 2} show={0} />
        <Notice x={KID_X + 3} y={GROUND - KID_HEIGHT - 3} r={4} show={during(t, ARRIVE_END + 0.1, ARRIVE_END + 0.8, 0.15)} />
        <Hearts t={t} x={COCOON_X - 14} y={COCOON_Y - 15} show={during(t, SPIN_END + 0.3, INK + 0.3, 0.3)} />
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
    { at: 0, label: 'くわの 葉に かいこが いる', sound: 'pop' },
    { at: ARRIVE_START, label: '子どもが かいこを みつける' },
    { at: EAT_START, label: 'もぐもぐ 葉を たべる' },
    { at: CURL_START, label: 'おなか いっぱいで まるまる', sound: 'pop' },
    { at: SPIN_START, label: 'まっしろな 糸を はく' },
    { at: SPIN_END, label: 'まゆが できた', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '純 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
