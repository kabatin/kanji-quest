/*
 * 閉(しめる): よるに なった。もんの とびらを ぎいっと しめて、かんぬきを さす。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)      … もんの 左の はしら と、左の とびらの そと がわ
 *   2〜4画目       … 左の とびら(わく と、2本の よこ いた)
 *   5画目(丨)      … 右の とびら の あわせめ
 *   6〜8画目       … 右の とびら(そと わく と、2本の よこ いた)
 *   9画目(一)      … かんぬき(とびら を よこに わたす ぼう)
 *   10画目(亅)     … ふたつの とびらの あわせめ(まんなか)
 *   11画目(ノ)     … かんぬき から おちて、しきいの いしに かかる つっかえ ぼう
 *   (字では とびらの あいだが あいているが、絵では とびらが まんなかで あわさる。
 *    とびらは 字より すこし 内がわ まで のびる。だいたい 同じ 場所・同じ 向き で よい)
 *
 * ながれ
 *   ゆうがた→よる。もんが あいている(おくに 灯りの ついた いえ)
 *   → おとなが あるいてくる → りょうてで とびらを ぐいっと おして しめる(あせ)
 *   → かんぬきを もちあげて、がちゃん と かける → つっかえ ぼう が おちて しっかり とまる
 *   → ほっと して ふりむき、ふあ〜と ためいき → ほね が ひかって、絵が うすくなり、字「閉」が のこる
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, PALETTE, Person, personRig, Sigh, Sweat, turnAround, walk, walkDepth, type Expression } from '../sceneFigures'

const CHAR = '閉'

/** くぎり の時間(秒) */
const WALK = 0.6
const PUSH = 1.7
const LIFT = 3.0
const DROP = 3.85
const LATCH = 5.1
const TURN = 4.7
const LEAVE = 5.05
const END_TURN = 6.5
const INK = 7.6
const DONE = 10.4
const DURATION = 11

const GROUND = 96
/** おとなの 立つ x(とびらの あわせめの すこし 手前) */
const STAND_X = 54.5
const AWAY_X = 12
const HEIGHT = 58

/** もんの 寸法 */
const LEFT_HINGE = 17
const RIGHT_HINGE = 90
const SEAM = 58
const LEAF_TOP = 15
const LEAF_BOTTOM = 88
const OPEN_AT_START = 0.45

/** かんぬき(ぼう)の よこの はば と、おいて ある 高さ・かけた 高さ */
const BAR_LEFT = 33
const BAR_RIGHT = 76
const BAR_THICK = 4.4
const BAR_REST_Y = 70.3
const BAR_LIFT_Y = 47
const BAR_LOCK_Y = 55
/** かんぬきを もつ 手の x */
const HAND_L = 44
const HAND_R = 65

/** つっかえ ぼう: かんぬきの まんなか が じく。11画目の むき(左下へ) */
const BRACE_PIVOT: readonly [number, number] = [57.4, 55.9]
const BRACE_LENGTH = 39.7
const BRACE_ANGLE = 41

const WOOD_LIGHT = '#d8a566'
const WOOD_SHADE = '#b9824a'
const IRON = '#4a4a58'
const STONE = '#6f6a7a'

/** とびらの あき ぐあい(0 = ぴったり しまる、1 = ひらいている は ほぼ 使わない)。OPEN_AT_START から 1へ */
function leafClose(t: number): number {
  return mix(t, PUSH, PUSH + 1.1, OPEN_AT_START, 1, easeInOut)
}

/** かんぬきの 高さ: おいてある → もちあげる → がちゃん と おちる */
function barY(t: number): number {
  const up = span(t, LIFT, LIFT + 0.7, easeInOut)
  const down = span(t, DROP - 0.05, DROP, easeIn)
  return BAR_REST_Y + (BAR_LIFT_Y - BAR_REST_Y) * up + (BAR_LOCK_Y - BAR_LIFT_Y) * down
}

/** もんの おくの いえ(とびらが あいている あいだ だけ 見える。まどの 灯り) */
function Courtyard() {
  return (
    <>
      <rect x={LEFT_HINGE} y={LEAF_TOP} width={RIGHT_HINGE - LEFT_HINGE} height={LEAF_BOTTOM - LEAF_TOP} fill="#25233a" />
      <path d="M33 72 L54.5 58 L76 72 Z" fill="#3a3354" />
      <rect x="37" y="72" width="35" height={LEAF_BOTTOM - 72} fill="#4a4268" />
      <rect x="46" y="76" width="9" height="8" rx="1" fill={PALETTE.flameCore} />
      <rect x="49.8" y="76" width="1.4" height="8" fill="#e6a43c" />
    </>
  )
}

/** もんの はしら・やね・しきい(うごかない もの) */
function GateFrame() {
  return (
    <>
      <rect x="13.5" y="12" width="6" height="84" rx="1.2" fill={PALETTE.barkDark} />
      <rect x="87.5" y="12" width="6" height="84" rx="1.2" fill={PALETTE.barkDark} />
      <rect x="11" y="9" width="86" height="6" rx="1.5" fill={PALETTE.barkDark} />
      <path d="M7 10 Q54.5 1 102 10 L98 12.5 Q54.5 5.4 11 12.5 Z" fill="#5b4a5e" />
      <rect x="12" y={LEAF_BOTTOM} width="82" height={GROUND - LEAF_BOTTOM} rx="1.4" fill={STONE} />
    </>
  )
}

/** とびら 1まい。ちょうつがい の がわ を じくに、よこに ひろがる(ぎいっと しまる) */
function Leaf({ hinge, x0, x1, open }: { readonly hinge: number; readonly x0: number; readonly x1: number; readonly open: number }) {
  const width = x1 - x0
  const rails = [28, 41]
  const planks = Array.from({ length: Math.floor(width / 8) }, (_, i) => x0 + (i + 1) * (width / (Math.floor(width / 8) + 1)))
  return (
    <Layer scaleX={Math.max(0.05, open)} origin={[hinge, 55]}>
      <rect x={x0} y={LEAF_TOP} width={width} height={LEAF_BOTTOM - LEAF_TOP} fill={PALETTE.bark} />
      {planks.map((x) => (
        <rect key={x} x={x - 0.3} y={LEAF_TOP} width="0.6" height={LEAF_BOTTOM - LEAF_TOP} fill={PALETTE.barkDark} opacity="0.55" />
      ))}
      {rails.map((y) => (
        <rect key={y} x={x0} y={y} width={width} height="3.2" fill={PALETTE.barkDark} />
      ))}
    </Layer>
  )
}

/** かんぬきを うける かなぐ(とびらに ついている)。ぼうは この うしろ を とおる */
function Brackets({ show }: { readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill={IRON}>
      <rect x="30" y="49.6" width="7" height="11" rx="1.2" />
      <rect x="73" y="49.6" width="7" height="11" rx="1.2" />
      <circle cx={SEAM - 3.2} cy="68" r="1.7" />
      <circle cx={SEAM + 3.2} cy="68" r="1.7" />
    </g>
  )
}

/** かんぬき の おきば(木の きりかぶ 2つ) */
function Stumps() {
  return (
    <>
      {[36, 71].map((x) => (
        <g key={x}>
          <rect x={x - 3.6} y={BAR_REST_Y + BAR_THICK / 2} width="7.2" height={GROUND - BAR_REST_Y - BAR_THICK / 2} rx="1" fill={PALETTE.bark} />
          <ellipse cx={x} cy={BAR_REST_Y + BAR_THICK / 2} rx="3.6" ry="1.1" fill={WOOD_LIGHT} />
        </g>
      ))}
    </>
  )
}

function Bar({ t }: SceneProps) {
  const y = barY(t)
  return (
    <g>
      <rect x={BAR_LEFT} y={y - BAR_THICK / 2} width={BAR_RIGHT - BAR_LEFT} height={BAR_THICK} rx="1.4" fill={WOOD_LIGHT} />
      <rect x={BAR_LEFT} y={y + 0.4} width={BAR_RIGHT - BAR_LEFT} height={BAR_THICK / 2 - 0.4} rx="1" fill={WOOD_SHADE} />
    </g>
  )
}

/** つっかえ ぼう: かんぬきが かかると おちて、しきいに かかって とまる */
function Brace({ t }: SceneProps) {
  const fall = span(t, LATCH, LATCH + 0.45, easeIn)
  if (t < LATCH) return null
  // かんぬきの したから 少し ずつ のびながら、かたむいて しきいに とどく
  const length = BRACE_LENGTH * Math.max(0.05, fall)
  // はじめ は かんぬきの 上に たたまれて いる(左上むき)。おちて、すこし はずんで とまる
  const settle = Math.sin(span(t, LATCH + 0.45, LATCH + 0.85) * Math.PI) * 4 * (1 - span(t, LATCH + 0.45, LATCH + 0.85))
  const angle = 90 + (BRACE_ANGLE - 90) * fall - settle
  return (
    <Layer x={BRACE_PIVOT[0]} y={BRACE_PIVOT[1]} rotate={angle}>
      <rect x="-1.5" y="-1.5" width="3" height={length + 1.5} rx="1.2" fill={WOOD_LIGHT} />
      <rect x="0" y="-1.5" width="1.5" height={length + 1.5} rx="0.8" fill={WOOD_SHADE} />
    </Layer>
  )
}

/** がちゃん の しょうげき せん(かんぬき の りょうはし) */
function Clunk({ t }: SceneProps) {
  const show = during(t, DROP, DROP + 0.4, 0.1)
  if (show <= 0) return null
  const p = span(t, DROP, DROP + 0.4, easeOut)
  return (
    <g opacity={show} stroke="#ffe9a8" strokeWidth="1.1" strokeLinecap="round">
      {[
        [BAR_LEFT - 3, -1],
        [BAR_RIGHT + 3, 1],
      ].map(([x, dir]) =>
        [-0.55, 0, 0.55].map((a) => (
          <line key={`${x}-${a}`} x1={x + dir * (2 + p * 1.5)} y1={BAR_LOCK_Y + a * (3 + p * 2)} x2={x + dir * (5 + p * 3)} y2={BAR_LOCK_Y + a * (6 + p * 4)} />
        )),
      )}
    </g>
  )
}

/** 人の 場所・むき・かっこう(時間ごと) */
function personAt(t: number) {
  const arrive = walkDepth(t, { from: [STAND_X, 108], to: [STAND_X, GROUND], start: WALK, end: PUSH - 0.3, build: 'adult', height: HEIGHT + 4, toHeight: HEIGHT })
  const leave = walk(t, { from: STAND_X, to: AWAY_X, start: LEAVE, end: END_TURN - 0.3, build: 'adult', height: HEIGHT })
  const close = leafClose(t)
  const edgeL = LEFT_HINGE + (SEAM - LEFT_HINGE) * close
  const edgeR = RIGHT_HINGE - (RIGHT_HINGE - SEAM) * close
  const by = barY(t) + 0.8

  // りょうてで とびらを おす → ぼうを つかむ → もちあげる → かける → おろす
  const toBar = span(t, LIFT - 0.5, LIFT - 0.05, easeInOut)
  const rest = span(t, DROP + 0.1, TURN, easeInOut)
  const leftPush: readonly [number, number] = [edgeL, 62]
  const rightPush: readonly [number, number] = [edgeR, 62]
  const lerp = (a: readonly [number, number], b: readonly [number, number], k: number): readonly [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  const leftHand = lerp(lerp(leftPush, [HAND_L, by], toBar), [46, 73], rest)
  const rightHand = lerp(lerp(rightPush, [HAND_R, by], toBar), [63, 73], rest)

  if (t < TURN) {
    const working = t >= PUSH - 0.3
    const pose = working ? { ...arrive.pose, leftArm: { to: leftHand }, rightArm: { to: rightHand } } : arrive.pose
    return { ...arrive, pose, face: 'strain' as Expression, push: working && t < LIFT - 0.4 }
  }
  if (t < LEAVE) {
    return { x: STAND_X, y: GROUND, build: 'adult' as const, height: HEIGHT, ...turnAround(t, TURN, 'back', 'left'), pose: {}, face: 'smile' as Expression, push: false }
  }
  if (t < END_TURN) {
    return { ...leave, y: GROUND, face: 'smile' as Expression, push: false }
  }
  const sigh = t >= END_TURN + 0.2
  return { x: AWAY_X, y: GROUND, build: 'adult' as const, height: HEIGHT, ...turnAround(t, END_TURN, 'left', 'right'), pose: {}, face: (sigh ? 'sleepy' : 'smile') as Expression, push: false }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const { push, face, ...place } = personAt(t)
  const head = personRig(place).world.head
  const close = leafClose(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[]} time={mix(t, 0, 1.6, 1, 2)} moon={[101, 27]} ground={98} tufts={[4, 100]} />
        <Layer opacity={span(t, 0, 0.5)}>
          <GateFrame />
          <Courtyard />
          <Leaf hinge={LEFT_HINGE} x0={LEFT_HINGE} x1={SEAM} open={close} />
          <Leaf hinge={RIGHT_HINGE} x0={SEAM} x1={RIGHT_HINGE} open={close} />
          <Brackets show={span(t, PUSH + 0.9, PUSH + 1.1)} />
          <Stumps />
          <Bar t={t} />
          <Brace t={t} />
          <Clunk t={t} />
        </Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Person {...place} face={face} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={push ? during(t, PUSH + 0.1, LIFT - 0.4, 0.2) : 0} />
          <Sigh x={head[0] + 6} y={head[1] + 5} dir={1} p={span(t, END_TURN + 0.3, END_TURN + 1.1, easeOut)} show={during(t, END_TURN + 0.3, END_TURN + 1.1, 0.2)} />
        </Layer>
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
    { at: 0, label: 'よるの もん。とびらが あいている', sound: 'pop' },
    { at: WALK, label: 'おとなが あるいてくる' },
    { at: PUSH, label: 'とびらを ぐいっと おして しめる', sound: 'pop' },
    { at: LIFT, label: 'かんぬきを もちあげる' },
    { at: DROP, label: 'がちゃん と かける', sound: 'pop' },
    { at: LATCH, label: 'つっかえ ぼう が おちて しっかり とまる' },
    { at: END_TURN, label: 'ほっと ひと息' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '閉 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
