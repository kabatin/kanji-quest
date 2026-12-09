/*
 * 策(さく): こどもが、たけの ふだに、とげの ような ペンで、いい アイデアを かく。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目  … 左の たけに しげる、さがった 葉 3まい(たけ の 竹)
 *   4・5・6画目  … 右の たけに しげる、さがった 葉 3まい
 *   7画目        … たて札を のせた はしら の よこぎ
 *   8・9画目     … たけの ふだ(たて札)の ふち。ひだりと うえ・みぎ
 *   10画目       … たて札を ささえる はしら
 *   11・12画目   … はしら を ささえる ななめの つっかえ ぼう(とげ の ように 左右へ)
 *
 * ながれ
 *   たけが しげり、たて札が 立つ
 *   → 男の子が あるいてきて、まっさらな ふだの まえで「なにを かこう?」と こまる(?)
 *   → たけの 葉が 1まい ひらり と おちる。それを 目で おって、「はっ!」と ひらめく(電球)
 *   → ペンを とって、ふだに アイデアを かきこむ
 *   → できた! ペンを かかげて とびあがる → ほね が ひかって、絵が うすくなり、字「策」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Notice, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '策'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const STOP = 2.5
/** 葉が おちはじめる・ひらめく */
const LEAF = 3.0
const IDEA = 4.2
const WRITE = 5.0
const WRITE_END = 6.3
const CHEER = 6.5
const INK = 7.4
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const KID_X = 29
const KID_HEIGHT = 44

const CANE = '#79b872'
const CANE_DARK = '#5a9a58'
const CANE_NODE = '#4a8a4c'
const LEAF_GREEN = '#55b86e'
const LEAF_DARK = '#3f9c59'
const SLAT = '#e6d79b'
const SLAT_DARK = '#c3ad66'
const INK_DARK = '#4a3b30'
const BULB = '#ffd24a'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった うでの かたち を通り、あいだ を なめらかに つなぐ */
function armKeys(t: number, keys: readonly (readonly [number, Limb])[]): Limb {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return mixLimb(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── ふだに かく もの(でんきゅう の えと、したの 文字の まねの せん) ───── */
const BULB_C: Pt = [41, 63.3]
const BULB_R = 2.7
/** ペンの 先: まる を ひとまわり → 台 の せん 2本 */
const CIRCLE_END = WRITE + 0.8
const BASE1_END = CIRCLE_END + 0.2
const BASE2_END = BASE1_END + 0.2

function circlePoint(p: number): Pt {
  return [BULB_C[0] - BULB_R * Math.sin(p * Math.PI * 2), BULB_C[1] - BULB_R * Math.cos(p * Math.PI * 2)]
}

/** ペンの 先 の いち(かいていない ときは、はじまりの 点) */
function penTip(t: number): Pt {
  if (t < CIRCLE_END) return circlePoint(span(t, WRITE, CIRCLE_END))
  if (t < BASE1_END) return [lerp(39.7, 42.3, span(t, CIRCLE_END, BASE1_END)), 67.5]
  return [lerp(40.1, 41.9, span(t, BASE1_END, BASE2_END)), 68.9]
}

function InkMarks({ t }: SceneProps) {
  const p = span(t, WRITE, CIRCLE_END)
  const circle = p > 0 ? Array.from({ length: Math.max(2, Math.ceil(36 * p)) + 1 }, (_, i) => {
    const q = (p * i) / Math.max(2, Math.ceil(36 * p))
    const [x, y] = circlePoint(q)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }).join(' ') : ''
  const base1 = span(t, CIRCLE_END, BASE1_END)
  const base2 = span(t, BASE1_END, BASE2_END)
  const shine = during(t, WRITE_END - 0.1, CHEER + 1.2, 0.2)
  return (
    <>
      <g fill="none" stroke={INK_DARK} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round">
        {circle && <path d={circle} />}
        {base1 > 0 && <path d={`M39.7 67.5 L${lerp(39.7, 42.3, base1).toFixed(2)} 67.5`} />}
        {base2 > 0 && <path d={`M40.1 68.9 L${lerp(40.1, 41.9, base2).toFixed(2)} 68.9`} />}
      </g>
      {shine > 0 && (
        <g opacity={shine} stroke={BULB} strokeWidth="0.9" strokeLinecap="round">
          {[-150, -110, -70, -30].map((a) => {
            const r = (a * Math.PI) / 180
            return <path key={a} d={`M${BULB_C[0] + Math.cos(r) * 5.6} ${BULB_C[1] + Math.sin(r) * 5.6} L${BULB_C[0] + Math.cos(r) * 8} ${BULB_C[1] + Math.sin(r) * 8}`} />
          })}
        </g>
      )}
    </>
  )
}

/* ───── たけ ───── */
function Bamboo({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const leaves = span(t, 0.45, 1.0, backOut)
  // 葉が おちる ころ、かぜが ふいて 少し ゆれる
  const rustle = wave(t, 0.5) * 3 * during(t, LEAF - 0.3, LEAF + 1.2, 0.3) + wave(t, 3.2) * 1
  const cane = (x: number, top: number, lean: number) => (
    <>
      <path d={`M${x} 100 Q${x + lean} ${(100 + top) / 2} ${x + lean * 1.2} ${top}`} fill="none" stroke={CANE} strokeWidth="3.2" strokeLinecap="round" />
      {[84, 66, 48, 30].filter((y) => y > top + 6).map((y) => (
        <path key={y} d={`M${x - 1.9 + lean * ((100 - y) / 100)} ${y} h3.8`} stroke={CANE_NODE} strokeWidth="0.9" strokeLinecap="round" />
      ))}
    </>
  )
  return (
    <>
      <Layer scaleY={grow} origin={[0, 100]}>
        {cane(7, 5, 1.5)}
        {cane(102, 4, -1.5)}
      </Layer>
      <Layer scale={leaves} origin={[8, 6]}>
        <path d="M8.5 5.5 Q20 5 29.5 11.5" fill="none" stroke={CANE_DARK} strokeWidth="1.4" strokeLinecap="round" />
      </Layer>
      <Layer scale={leaves} origin={[101, 5]}>
        <path d="M100.5 4.5 Q82 4 65 8" fill="none" stroke={CANE_DARK} strokeWidth="1.4" strokeLinecap="round" />
      </Layer>
      {/* 1・2・3画目: 左の 葉 */}
      <Layer scale={leaves} rotate={rustle} origin={[29.5, 11.5]}>
        <Bone char={CHAR} n={1} color={LEAF_GREEN} width={3.4} />
        <Bone char={CHAR} n={2} color={LEAF_DARK} width={3} />
        <Bone char={CHAR} n={3} color={LEAF_GREEN} width={2.8} />
      </Layer>
      {/* 4・5・6画目: 右の 葉 */}
      <Layer scale={leaves} rotate={-rustle} origin={[65, 8]}>
        <Bone char={CHAR} n={4} color={LEAF_GREEN} width={3.4} />
        <Bone char={CHAR} n={5} color={LEAF_DARK} width={3} />
        <Bone char={CHAR} n={6} color={LEAF_GREEN} width={2.8} />
      </Layer>
    </>
  )
}

/** はしら・つっかえぼう・よこぎ・たけの ふだ */
function Signboard({ t }: SceneProps) {
  const post = span(t, 0.3, 0.8, backOut)
  const braces = span(t, 0.6, 1.0, backOut)
  const board = span(t, 0.8, 1.2, backOut)
  return (
    <>
      <ellipse cx="54.4" cy="98.4" rx={30 * braces} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scale={braces} origin={[54, 64]}>
        {[11, 12].map((n) => <Bone key={n} char={CHAR} n={n} color={PALETTE.barkDark} width={3.4} />)}
      </Layer>
      <Layer scaleY={post} origin={[54.4, 101]}>
        <Bone char={CHAR} n={10} color={PALETTE.bark} width={4.4} />
      </Layer>
      <Layer scaleX={braces} origin={[54, 40]}>
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={3.6} />
      </Layer>
      {/* たけの ふだ: ほそい たけ を ならべて つないだ もの(8・9画目が ふち) */}
      <Layer scale={board} origin={[54, 58]}>
        <path d="M28.6 52 Q55 47 80 52.4 Q81 60 77 65.2 L30.6 71 Z" fill={SLAT} />
        {[38, 47, 56, 65, 73].map((x) => <path key={x} d={`M${x} 50.5 L${x - 0.6} 68`} stroke={SLAT_DARK} strokeWidth="0.5" opacity="0.7" />)}
        <Bone char={CHAR} n={8} color={SLAT_DARK} width={2.2} />
        <Bone char={CHAR} n={9} color={SLAT_DARK} width={2.2} />
      </Layer>
    </>
  )
}

/* ───── 男の子 ───── */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -18, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT })
  const CHEER_ARM: Limb = { swing: 125, bend: 25 }
  const banzai = posture('banzai', 'right')
  const hang: Limb = { swing: 3, bend: 8 }
  const tip = penTip(t)
  // ペンを にぎる 手は、ペン先 の ななめ うしろ上
  const hand: Limb = { to: [tip[0] - 3, tip[1] - 2.5] }
  const start: Limb = { to: [penTip(WRITE)[0] - 3, penTip(WRITE)[1] - 2.5] }
  const left = armKeys(t, [[IDEA + 0.5, hang], [WRITE - 0.1, start], [WRITE_END, hand], [WRITE_END + 0.1, hand], [CHEER + 0.35, CHEER_ARM]])
  const right = armKeys(t, [[CHEER, hang], [CHEER + 0.35, banzai.rightArm ?? hang]])
  // うで を くんで? ではなく、こまった ときは 手を あたまの うしろへ
  const worried = during(t, STOP + 0.1, LEAF + 1.0, 0.2)
  const surprised = during(t, IDEA, IDEA + 0.7, 0.1)
  const writing = t >= WRITE - 0.1 && t < WRITE_END
  const jump = span(t, CHEER + 0.1, CHEER + 0.6)
  const face = t >= WRITE_END ? 'joy' : surprised > 0 ? 'surprised' : writing ? 'normal' : t >= IDEA + 0.7 ? 'smile' : worried > 0 ? 'worried' : 'normal'
  // 葉を 目で おう(上 → 下)
  const look = -mix(t, LEAF, LEAF + 0.5, 0, 12, easeInOut) * (1 - span(t, LEAF + 1.0, LEAF + 1.3)) + (writing ? 8 : 0)
  return {
    ...walking,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT,
    look: LOOKS.boy,
    face,
    gazeY: writing ? 1 : 0,
    lift: Math.sin(jump * Math.PI) * 4.5,
    pose: {
      ...walking.pose,
      ...(t >= STOP ? { leftArm: left, rightArm: right } : {}),
      torso: writing ? 5 : t < STOP ? 4 : 0,
      head: look + (t < STOP ? 6 : 0),
    },
  }
}

/** たけの 葉が 1まい ひらり と おちる */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, LEAF, LEAF + 1.5)
  if (p <= 0) return null
  const x = lerp(26, 37, p) + Math.sin(p * 9) * 3.2
  const y = lerp(27, 93, easeOut(p) * 0.4 + p * 0.6)
  const fade = p > 0.92 ? 1 : 1
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={LEAF_GREEN} stroke={LEAF_DARK} strokeWidth="0.4" opacity={fade} transform={`translate(${x} ${y}) rotate(${Math.sin(p * 9) * 55 + 25})`} />
}

/** ひらめき の でんきゅう */
function IdeaBulb({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, IDEA, WRITE - 0.1, 0.15)
  if (show <= 0) return null
  const pop = span(t, IDEA, IDEA + 0.3, backOut)
  return (
    <Layer x={x} y={y} scale={Math.max(0, pop)} opacity={show}>
      <circle cx="0" cy="0" r="6.2" fill="#fff1b8" opacity="0.7" />
      <circle cx="0" cy="-0.4" r="3.6" fill={BULB} />
      <rect x="-1.7" y="2.9" width="3.4" height="2.2" rx="0.6" fill="#a8a8a8" />
      <path d="M-1.2 -1.4 q1.2 -1.4 2.6 -0.6" stroke="#ffffff" strokeWidth="0.7" fill="none" strokeLinecap="round" />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const pen = t >= IDEA + 0.5
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const perch = span(t, 2.0, 2.8, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bamboo t={t} />
        <Layer opacity={span(t, 2.0, 2.2)}>
          <Bird x={lerp(116, 90, perch)} y={lerp(-4, 3.2, perch) - Math.sin(perch * Math.PI) * 5} t={t} flying={perch < 1} size={0.9} />
        </Layer>
        <Signboard t={t} />
        <InkMarks t={t} />
        <Layer opacity={span(t, ARRIVE - 0.05, ARRIVE + 0.1)}>
          <Person {...kid} tools={pen ? { left: { kind: 'pencil', tip: [hand[0] + 3, hand[1] + 2.5], ink: INK_DARK } } : undefined} />
          <Question x={head[0] + 5} y={head[1] - 11} show={during(t, STOP + 0.2, LEAF + 0.8, 0.2)} t={t} />
          <Notice x={head[0] + 2} y={head[1] - 5} r={3} show={during(t, IDEA - 0.05, IDEA + 0.5, 0.1)} dir={1} />
          <IdeaBulb t={t} x={head[0] + 1} y={head[1] - 14} />
        </Layer>
        <FallingLeaf t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'たけが しげり、たて札が 立つ', sound: 'pop' },
    { at: ARRIVE, label: '男の子が あるいてくる' },
    { at: STOP + 0.2, label: '「なにを かこう?」と こまる' },
    { at: IDEA, label: '葉が ひらり。「はっ!」と ひらめく', sound: 'pop' },
    { at: WRITE, label: 'ペンで ふだに アイデアを かく' },
    { at: CHEER, label: 'できた! とびあがる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '策 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
