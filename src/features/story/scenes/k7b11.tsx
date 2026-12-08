/*
 * 笑(わらう): たけやぶで、子どもが 葉っぱに くすぐられて、からだを ゆらして わらう。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(たけ の 左) … 左の たけ から たれた、ささの 葉の ふさ(1画目 は 長くたれた 葉、2・3画目 は 小さな 葉)
 *   4〜6画目(たけ の 右) … 右の たけ から たれた、ささの 葉の ふさ
 *   7画目   … かたむけた あたま から のびる 左がわ の うで(ゆらした からだ の 線)
 *   8画目   … 左右に ひろげた りょううで
 *   9・10画目 … ひらいた りょうあし(「あはは」と ふんばって わらう)
 *
 * ながれ
 *   たけが のびる → 子どもが あるいてきて、たけを 見あげる → かぜで たけが さらさら ゆれる
 *   → ささの葉が 1まい ひらひら おちて、子どもの あたまに のる(びっくり)
 *   → くすぐったくて、うでを ひろげ からだを ゆらして「あはは」と わらう(葉は ころりと おちる)
 *   → ほね が ひかり、絵が うすくなって 字「笑」に なる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, Person, personRig, shade, turnAround, walk, Wind, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '笑'

/** くぎり の時間(秒) */
const WALK = 0.8
const TURN = 2.5
/** かぜ が ふいて、たけ が ゆれはじめる */
const BREEZE = 2.7
/** 葉が おちはじめる・あたまに のる */
const DROP = 3.3
const LAND = 4.7
/** くすぐったくて わらいだす */
const LAUGH = 5.4
const INK = 7.7
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const KID_X = 54
const KID_HEIGHT = 44

/** たけ の 色(くきは すこし あおい みどり) */
const CULM = '#7fbf6a'
const CULM_DARK = '#5ea055'
const CULM_NODE = '#4c8b48'
const LEAF = '#4fae62'

/** 左右の たけ の くき の x */
const LEFT_CULM = 8
const RIGHT_CULM = 101

/** たけ の くき 1本。ねもと を じく に ゆれる */
function Culm({ x, width, grow, swing }: { readonly x: number; readonly width: number; readonly grow: number; readonly swing: number }) {
  const nodes = [8, 28, 48, 68, 88]
  return (
    <Layer origin={[x, GROUND + 2]} scaleY={grow} rotate={swing}>
      <rect x={x - width / 2} y={-4} width={width} height={GROUND + 8} rx={width / 2} fill={CULM} />
      <rect x={x + width * 0.12} y={-4} width={width * 0.38} height={GROUND + 8} fill={CULM_DARK} opacity={0.55} />
      {nodes.map((y) => (
        <rect key={y} x={x - width / 2 - 0.6} y={y} width={width + 1.2} height={1.6} rx={0.8} fill={CULM_NODE} />
      ))}
    </Layer>
  )
}

/** ささの 葉の ふさ。えだ から たれた 葉 を 字の 1〜6画目 の 線に する */
function Leaves({ t, grow }: { readonly t: number; readonly grow: number }) {
  const wind = span(t, BREEZE, BREEZE + 0.6) * (1 - span(t, INK - 0.9, INK - 0.1))
  const left = wave(t, 1.3) * 3.2 * wind
  const right = wave(t, 1.3, 0.35) * 3.2 * wind
  return (
    <>
      <Layer scale={grow} origin={[LEFT_CULM, 16]} rotate={left * 0.5}>
        {/* えだ(くき から 葉の つけね へ) */}
        <path d="M10 18 Q20 9 30.8 14" fill="none" stroke={CULM_DARK} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M10 22 Q19 20 30.5 26.3" fill="none" stroke={CULM_DARK} strokeWidth="1.4" strokeLinecap="round" />
      </Layer>
      <Layer scale={grow} origin={[30.5, 14]} rotate={left}>
        {[1, 2, 3].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={LEAF} width={n === 1 ? 3.4 : 2.8} />
        ))}
      </Layer>
      <Layer scale={grow} origin={[RIGHT_CULM, 16]} rotate={right * 0.5}>
        <path d="M99 16 Q80 5 65.25 14" fill="none" stroke={CULM_DARK} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M99 22 Q82 24 64.7 24.9" fill="none" stroke={CULM_DARK} strokeWidth="1.4" strokeLinecap="round" />
      </Layer>
      <Layer scale={grow} origin={[65, 14]} rotate={right}>
        {[4, 5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={LEAF} width={n === 4 ? 3.4 : 2.8} />
        ))}
      </Layer>
    </>
  )
}

/** 子どもの 場所・向き・かっこう。わらうと 字の 夭 のように 手足を ひろげる */
function kidAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'joy'; readonly pose: PersonPose } {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK, end: TURN - 0.1, build: 'child', height: KID_HEIGHT, step: 14 })
  const turn = turnAround(t, TURN, 'right', 'front')
  // わらい の 大きさ: だんだん おおきく、字に なる まえ に ゆれが おさまる
  const laugh = span(t, LAUGH, LAUGH + 0.5, easeOut)
  const settle = 1 - span(t, INK - 0.8, INK - 0.1, easeInOut)
  const shake = laugh * settle
  const sway = wave(t - LAUGH, 0.55)
  const hang = { swing: 3, bend: 8 }
  const spread = { swing: 82, bend: 6 }
  const pose: PersonPose =
    t < TURN
      ? { ...walking.pose, head: 4 }
      : {
          rightArm: mixLimb(hang, spread, laugh),
          leftArm: mixLimb(hang, spread, laugh),
          leftLeg: { swing: 22 * laugh, bend: 0 },
          rightLeg: { swing: 22 * laugh, bend: 0 },
          torso: sway * 7 * shake,
          head: -10 * laugh - sway * 5 * shake,
        }
  const hop = Math.abs(wave(t - LAUGH, 0.55)) * 1.6 * shake
  const base = t < TURN ? walking : { ...walking, ...turn }
  const face = t < LAND ? 'normal' : t < LAUGH ? 'surprised' : 'joy'
  return { ...base, y: GROUND, lean: sway * 3 * shake, lift: hop, pose, face }
}

/** おちてくる ささの 葉。あたまに のり、わらうと ころりと おちる */
function FallingLeaf({ t, head, headR }: { readonly t: number; readonly head: readonly [number, number]; readonly headR: number }) {
  const p = span(t, DROP, LAND)
  if (p <= 0) return null
  const topY = head[1] - headR - 0.5
  let x: number
  let y: number
  let angle: number
  if (t < LAND) {
    // ひらひら ゆれながら あたま の 上 へ
    const sway = Math.sin(p * 9) * 8 * (1 - p)
    x = head[0] + sway
    y = 22 + (topY - 22) * easeInOut(p)
    angle = Math.sin(p * 9) * 45 * (1 - p) + 20 * p
  } else {
    // あたまに のった まま ゆれ、わらいが はじまると すべって ちめんへ
    const slide = span(t, LAUGH, LAUGH + 1.0, easeOut)
    const drop = Math.max(0, span(t, LAUGH + 0.2, LAUGH + 0.9))
    x = head[0] + slide * 12
    y = topY + drop * (GROUND - 1 - topY)
    angle = 20 + slide * 60
    if (slide <= 0) {
      x = head[0] + 1
      y = topY
    }
  }
  return (
    <path
      d="M-5 0 Q0 -2.4 5 0 Q0 2.4 -5 0 Z"
      fill={shade(LEAF, 0.1)}
      stroke={CULM_NODE}
      strokeWidth="0.45"
      transform={`translate(${x} ${y}) rotate(${angle}) scale(1.3)`}
    />
  )
}

/** あはは の しるし。あたまの よこ に 小さな 線 が ぴょこぴょこ */
function LaughMarks({ t, head, headR }: { readonly t: number; readonly head: readonly [number, number]; readonly headR: number }) {
  const show = during(t, LAUGH + 0.1, INK - 0.7, 0.25)
  if (show <= 0) return null
  const beat = wave(t, 0.55) * 1.2
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1" strokeLinecap="round">
      {[-1, 1].map((side) => {
        const x = head[0] + side * (headR + 4 + beat)
        const y = head[1] - 1
        return (
          <g key={side}>
            <path d={`M${x} ${y - 4} l${side * 2.6} -2`} />
            <path d={`M${x + side * 1} ${y} l${side * 3.2} 0`} />
            <path d={`M${x} ${y + 4} l${side * 2.6} 2`} />
          </g>
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: KID_HEIGHT })
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const grow = span(t, 0, 0.9, backOut)
  const stalk = Math.min(1, grow)
  const wind = span(t, BREEZE, BREEZE + 0.6) * (1 - span(t, INK - 0.9, INK - 0.1))
  const lookUp = t < TURN ? 0 : -1 * span(t, TURN + 0.1, DROP) * (1 - span(t, LAND, LAND + 0.3))
  // 地面の 足もと に かるい かげ(ふんばって いても 地面に つく)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Culm x={LEFT_CULM} width={6} grow={stalk} swing={wave(t, 1.3) * 1.2 * wind} />
        <Culm x={RIGHT_CULM} width={6} grow={stalk} swing={wave(t, 1.3, 0.35) * 1.2 * wind} />
        <Leaves t={t} grow={Math.max(0, span(t, 0.4, 1.1, backOut))} />
        <Wind t={t} x={56} y={30} show={during(t, BREEZE, DROP + 0.8, 0.3)} dir={1} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.boy} gaze={0} gazeY={lookUp} />
          <Notice x={head[0] + headR + 3} y={head[1] - headR - 2} r={3} show={during(t, LAND, LAND + 0.6, 0.12)} />
          <LaughMarks t={t} head={head} headR={headR} />
        </Layer>
        <FallingLeaf t={t} head={head} headR={headR} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'たけが のびる', sound: 'pop' },
    { at: WALK, label: '子どもが たけやぶに あるいてくる' },
    { at: BREEZE, label: 'かぜで たけが さらさら ゆれる' },
    { at: LAND, label: '葉が あたまに のって びっくり', sound: 'pop' },
    { at: LAUGH, label: 'くすぐったくて、あはは と わらう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '笑 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
