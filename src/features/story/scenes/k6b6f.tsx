/*
 * 歯(は): 「いーっ」と くちを あけると、はが ずらりと ならぶ。
 *
 * ほね(画と絵の対応) ── 分けない字なので、大きく うつした 「くちの なか」が 字ぜんたい
 *   4画目        … うわくちびる の すぐ下、うえの はの 上はし
 *   5・6画目     … うえの はと はの あいだ の みぞ
 *   7画目        … うえの はと したの はが かみあう ところ
 *   8〜10画目    … したの はと はの あいだ の みぞ
 *   11・12画目   … くちの ひだり・した・みぎ の ふち(くちびる の うち がわ)
 *   1〜3画目     … くちの うえに ならぶ 小さな 上の前ば の かげ(絵では ほっぺの ひかり)
 *
 * ながれ
 *   男の子が あるいてきて、まえを むく → 「はを 見せて?」と はてな
 *   → 「いーっ」と くいしばる と、まえに 大きな ふきだし が ぽんと ひらき、はが ずらりと ならぶ
 *   → にっこり。はが きらっと ひかる → ほね が ひかって、絵が うすくなり、字「歯」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, PALETTE, Person, personRig, Question, turnAround, walk } from '../sceneFigures'

const CHAR = '歯'

/** くぎり の時間(秒) */
const WALK_START = 0.3
const WALK_END = 1.6
const TURN = 1.7
const WONDER = 2.3
const IIII = 3.4
const POP = 3.7
const GRIN = 6.0
const INK = 6.7
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const KID_X = 13
const KID_HEIGHT = 44

/** ふきだし(くちの うつしだし) の まんなか と 大きさ */
const BUBBLE = { cx: 54.5, cy: 65, rx: 46, ry: 40 }

/** くち の ふち(11・12画目 の 内がわ に あたる) */
const MOUTH = { left: 25, right: 84.5, top: 41, bottom: 92 }
const TOOTH = '#fffdf4'
const TOOTH_SHADE = '#e3dcc6'
const GUM = '#e0707a'
const LIP = '#f08c8c'
const MOUTH_DARK = '#8f2f3c'

/** 男の子: あるく → まえを むく → はてな → 「いーっ」→ にっこり */
function kidProps(t: number) {
  const w = walk(t, { from: -18, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  const turn = t >= TURN ? turnAround(t, TURN, 'right', 'front') : {}
  const face = t < WONDER ? 'normal' : t < IIII ? 'normal' : t < GRIN ? 'strain' : 'joy'
  const wonder = t >= WONDER && t < IIII
  const pose = t < TURN ? w.pose : { rightArm: { swing: 6, bend: 6 }, leftArm: { swing: 6, bend: 6 }, head: wonder ? -4 : 0 }
  return { ...w, ...turn, y: GROUND, pose, face, look: LOOKS.boy } as const
}

/** くちの うつしだし: くちびる・うえした の は・ はぐき・ は の みぞ */
function MouthBubble({ t, grin }: { readonly t: number; readonly grin: number }) {
  const pop = span(t, POP, POP + 0.55, backOut)
  if (pop <= 0) return null
  const upper = span(t, POP + 0.1, POP + 0.8, easeOut)
  const lower = span(t, POP + 0.3, POP + 1.1, easeOut)
  const s = Math.max(0.01, pop)
  const upperX = [26, 35, 44.5, 54, 63.5, 73, 83]
  const lowerX = [26, 40, 54.5, 68.5, 83.5]
  return (
    <Layer scale={s} origin={[KID_X + 8, 60]}>
      {/* ふきだし の ふち と そこ */}
      <ellipse cx={BUBBLE.cx} cy={BUBBLE.cy} rx={BUBBLE.rx} ry={BUBBLE.ry} fill="#ffffff" />
      <ellipse cx={BUBBLE.cx} cy={BUBBLE.cy} rx={BUBBLE.rx - 2.2} ry={BUBBLE.ry - 2.2} fill="#ffe9e2" />
      {/* くちびる と くちの なか */}
      <rect x={MOUTH.left - 4.5} y={MOUTH.top - 6} width={MOUTH.right - MOUTH.left + 9} height={MOUTH.bottom - MOUTH.top + 12} rx="9" fill={LIP} />
      <rect x={MOUTH.left} y={MOUTH.top} width={MOUTH.right - MOUTH.left} height={MOUTH.bottom - MOUTH.top} rx="5" fill={MOUTH_DARK} />
      {/* うえの は: 上から ならんで おりてくる */}
      <Layer scaleY={upper} origin={[54.5, MOUTH.top]}>
        <path d={`M${MOUTH.left} ${MOUTH.top} H${MOUTH.right} V${MOUTH.top + 4} H${MOUTH.left} Z`} fill={GUM} />
        {upperX.slice(0, -1).map((x, i) => (
          <rect key={x} x={x + 0.35} y={MOUTH.top + 3} width={upperX[i + 1] - x - 0.7} height="17.5" rx="3" fill={TOOTH} />
        ))}
        <path d={`M${MOUTH.left + 1} ${MOUTH.top + 17} H${MOUTH.right - 1}`} stroke={TOOTH_SHADE} strokeWidth="1.2" opacity="0.7" />
      </Layer>
      {/* したの は: 下から ならんで のぼってくる */}
      <Layer scaleY={lower} origin={[54.5, MOUTH.bottom]}>
        <path d={`M${MOUTH.left} ${MOUTH.bottom} H${MOUTH.right} V${MOUTH.bottom - 4} H${MOUTH.left} Z`} fill={GUM} />
        {lowerX.slice(0, -1).map((x, i) => (
          <rect key={x} x={x + 0.35} y={MOUTH.bottom - 26} width={lowerX[i + 1] - x - 0.7} height="23" rx="3.4" fill={TOOTH} />
        ))}
      </Layer>
      {/* うれしくて はが きらっと ひかる */}
      <TwinkleTeeth t={t} grin={grin} />
    </Layer>
  )
}

/** にっこり の ときに、はの 上で ひかる 小さな 星 */
function TwinkleTeeth({ t, grin }: { readonly t: number; readonly grin: number }) {
  if (grin <= 0) return null
  const spots: readonly (readonly [number, number, number])[] = [[40, 48, 0], [68, 52, 0.25], [48, 82, 0.5]]
  return (
    <>
      {spots.map(([x, y, delay]) => {
        const k = Math.max(0, Math.sin(Math.max(0, Math.min(1, (t - GRIN - delay) / 0.9)) * Math.PI))
        const r = 3.6 * k
        return (
          <path key={x} d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} fill="#ffffff" opacity={k} />
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidProps(t)
  const head = personRig({ ...kid, build: 'child', height: KID_HEIGHT }).world.head
  const grin = span(t, GRIN, GRIN + 0.3)
  // ふきだし の しっぽ: くち から ふきだし へ
  const tail = span(t, POP - 0.1, POP + 0.3, easeOut)
  const bounce = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <MouthBubble t={t} grin={grin} />
        {tail > 0 && (
          <path d={`M${head[0] + 5} ${head[1] + 1} L${head[0] + 13 + 4 * tail} ${head[1] - 5} L${head[0] + 14 + 4 * tail} ${head[1] + 6} Z`} fill="#ffffff" opacity={tail} />
        )}
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.15)}>
          <Person {...kid} build="child" height={KID_HEIGHT} />
          <Question x={head[0] + 7} y={head[1] - 11} show={during(t, WONDER, IIII, 0.2)} t={t} size={7} />
        </Layer>
        {/* いーっ の ちから: くいしばる あいだ、ほっぺ に ふるえ */}
        <g opacity={during(t, IIII, GRIN, 0.2) * (0.7 + 0.3 * wave(t, 0.2))} stroke={PALETTE.hair} strokeWidth="0.8" strokeLinecap="round">
          <path d={`M${head[0] - 9} ${head[1] - 3} l-2.5 -1.2 M${head[0] - 9} ${head[1] + 2} l-2.8 0.2`} />
        </g>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * mix(t, INK - 0.2, INK, 0, 0.85)} />
      <Layer scale={1 + bounce} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={60} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '男の子が あるいてくる', sound: 'pop' },
    { at: WONDER, label: '「はを 見せて?」' },
    { at: IIII, label: '「いーっ」と くいしばる', sound: 'pop' },
    { at: POP + 0.3, label: 'はが ずらりと ならぶ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '歯 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
