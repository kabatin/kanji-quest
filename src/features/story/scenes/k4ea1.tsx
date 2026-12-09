/*
 * 亡(ぼう・にげる・かくれる): ハムスターが ケージから にげだして、かべの うしろに かくれた。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)  … ケージの まんなかの 鉄ぼう(たなの 上の ケージ)
 *   2画目(一)  … ケージを のせた 長い たな
 *   3画目(乙)  … たなから たれた ひも。ゆかで くるっと まがる(ハムスターは この ひもを つたって おりる)
 *   (「かべ」は 右がわの ついたて。ハムスターは その うしろへ かくれる)
 *
 * ながれ
 *   ケージの 中の ハムスターが きょろきょろ → 戸が ひらいて「あっ」→ たなの 上を はしって ひもを つたい おりる
 *   → ゆかを はしって かべの うしろへ かくれる
 *   → あとから 来た 子どもが ケージが からっぽで びっくり。ハムスターが かべの かげから ちょこっと のぞく
 *   → ほね が ひかって、絵が うすくなり、字「亡」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Room, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '亡'

/** くぎり の時間(秒) */
const LOOK_AROUND = 1.0
const DOOR_OPEN = 1.8
const DOOR_OPENED = 2.3
const LEAVE_CAGE = 2.4
const TURN_AT_ROPE = 3.1
const CLIMB = 3.5
const LAND = 4.55
const HIDE = 5.9
const CHILD_START = 4.2
const CHILD_STOP = 5.7
const PEEK = 6.7
const INK = 7.7
const DONE = 10.3
const DURATION = 11

const FLOOR = 80
/** こどもの 足もと(ゆかの てまえ) */
const CHILD_GROUND = 100
/** ハムスターの 足もと(ゆか の おく がわ。かべの 下 より 少し 上) */
const HAM_GROUND = 91.5
/** たな の 上の めん(2画目 の 線の うえ) と ケージの ゆか */
const SHELF_TOP = 35.6
const CAGE_FLOOR = 33.6
/** ひも が たれる x(3画目 の たて線) */
const ROPE_X = 31.3
const ROPE_END_Y = 77
/** ケージ の はば(左右) */
const CAGE_L = 40
const CAGE_R = 70
/** かべ(ついたて) の はば と ゆか の 高さ */
const WALL_L = 62
const WALL_R = 91
const WALL_BASE = 93.5

/** ハムスター の 大きさ(部品の 倍率。子どもが 見て わかる 大きさ) */
const HAM_SIZE = 1.5

const FUR = '#e8b068'
const FUR_DARK = '#c98f4a'
const BELLY = '#fff0d6'
const PINK = '#f5a3a0'
const CAGE_BAR = '#9aa7b5'
const CAGE_TRAY = '#7fb2e0'
const ROPE = '#d7b377'
const SCREEN = '#cfe3c0'
const SCREEN_SHADE = '#b2cf9f'
const SCREEN_FRAME = '#8c5b3c'

/** ハムスターの 場所と むき。rot は 回転(度)、flip は 左右(-1 = 左むき)、run は はしって いる か */
type HamState = { readonly x: number; readonly y: number; readonly rot: number; readonly flip: number; readonly run: boolean; readonly face: 'look' | 'happy' | 'scared' }

function hamsterAt(t: number): HamState {
  // ケージの 中: ひだりむきで きょろきょろ。ときどき 右も 見る
  if (t < LEAVE_CAGE) {
    const glance = t < DOOR_OPEN ? Math.sign(wave(t, 1.6)) : -1
    return { x: 56 + wave(t, 1.2) * 1.5, y: CAGE_FLOOR, rot: 0, flip: glance >= 0 && t < DOOR_OPEN && t > LOOK_AROUND ? 1 : -1, run: false, face: 'look' }
  }
  // たなの 上: 戸 の ところ で ケージの 外へ。たな の ゆか は 少し ひくい
  if (t < TURN_AT_ROPE) {
    const p = span(t, LEAVE_CAGE, TURN_AT_ROPE - 0.2, easeInOut)
    const x = mix(p, 0, 1, 56, ROPE_X + 1)
    const y = mix(x, CAGE_L, CAGE_L - 3, CAGE_FLOOR, SHELF_TOP)
    return { x, y, rot: 0, flip: -1, run: p < 1, face: 'scared' }
  }
  // ひもの ところで くるっと 右むきに(体が 細くなって 入れかわる)
  if (t < CLIMB) {
    const turn = span(t, TURN_AT_ROPE, TURN_AT_ROPE + 0.25)
    return { x: ROPE_X + 1, y: SHELF_TOP, rot: 0, flip: mix(turn, 0, 1, -1, 1), run: false, face: 'scared' }
  }
  // ひもを つたって おりる(体を ま下に むけ、ひもに おなかを つける)
  if (t < LAND) {
    const p = span(t, CLIMB, LAND - 0.25)
    const tilt = span(t, CLIMB, CLIMB + 0.3, easeInOut)
    const y = mix(p, 0, 1, SHELF_TOP + 1, ROPE_END_Y)
    return { x: ROPE_X + 1.1, y, rot: 90 * tilt, flip: 1, run: false, face: 'scared' }
  }
  // ゆかへ ぴょん。そこから かべの うしろへ はしる
  if (t < HIDE) {
    const drop = span(t, LAND - 0.25, LAND + 0.1, easeOut)
    const dropY = mix(drop, 0, 1, ROPE_END_Y, HAM_GROUND)
    const rot = 90 * (1 - span(t, LAND - 0.25, LAND + 0.1))
    const p = span(t, LAND + 0.1, HIDE, easeInOut)
    const x = mix(p, 0, 1, 36, 74)
    return { x: drop < 1 ? ROPE_X + 1.1 + drop * 5 : x, y: drop < 1 ? dropY : HAM_GROUND, rot, flip: 1, run: drop >= 1 && p < 1, face: 'scared' }
  }
  // かべの うしろ。ときどき 右の はしから ちょこっと のぞく
  const peek = span(t, PEEK, PEEK + 0.5, easeInOut)
  return { x: mix(peek, 0, 1, 74, 88), y: HAM_GROUND, rot: 0, flip: 1, run: false, face: peek > 0 ? 'happy' : 'scared' }
}

/** ハムスター(右むきで 描いて、flip で ひだりむき)。原点は 足もと の まんなか */
function Hamster({ t, state }: { readonly t: number; readonly state: HamState }) {
  const { x, y, rot, flip, run, face } = state
  const hop = run ? Math.abs(wave(t, 0.22)) * 1.2 : 0
  const legSwing = run ? wave(t, 0.22) * 1.6 : 0
  const nose = wave(t, 0.3) * 0.25
  const stretch = Math.max(0.05, Math.abs(flip))
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)}) scale(${((flip < 0 ? -stretch : stretch) * HAM_SIZE).toFixed(3)} ${HAM_SIZE})`}>
      <g transform={`translate(0 ${(-hop).toFixed(2)})`}>
        {/* うしろあし */}
        <ellipse cx={-2.4 - legSwing} cy={-0.7} rx={1.7} ry={1} fill={FUR_DARK} />
        {/* からだ(まるい) */}
        <ellipse cx={0} cy={-3.4} rx={5} ry={3.5} fill={FUR} />
        <ellipse cx={0.6} cy={-1.9} rx={3.6} ry={1.8} fill={BELLY} />
        {/* あたま */}
        <ellipse cx={4} cy={-4.3} rx={3.1} ry={2.8} fill={FUR} />
        <circle cx={3.1} cy={-6.8} r={1.15} fill={PINK} />
        <circle cx={3.1} cy={-6.8} r={1.6} fill={FUR_DARK} opacity={0.5} />
        {/* ほっぺ・め・はな */}
        <ellipse cx={5.2} cy={-3.2} rx={1.4} ry={1.1} fill={BELLY} />
        {face === 'scared' ? (
          <>
            <circle cx={5.1} cy={-4.9} r={0.75} fill="#3a2a22" />
            <circle cx={5.35} cy={-5.15} r={0.25} fill="#ffffff" />
          </>
        ) : face === 'happy' ? (
          <path d="M4.3 -4.8 Q5.1 -5.6 5.9 -4.8" fill="none" stroke="#3a2a22" strokeWidth={0.55} strokeLinecap="round" />
        ) : (
          <circle cx={5.1} cy={-4.9} r={0.65} fill="#3a2a22" />
        )}
        <circle cx={6.9 + nose} cy={-4} r={0.6} fill={PINK} />
        {/* まえあし */}
        <ellipse cx={3.2 + legSwing} cy={-0.8} rx={1.3} ry={0.9} fill={FUR_DARK} />
      </g>
    </g>
  )
}

/** たな と ケージ と ひも。ほね を そのまま 使う(本来 その形 の もの) */
function ShelfAndCage({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const rope = span(t, 0.3, 0.9, easeOut)
  const door = span(t, DOOR_OPEN, DOOR_OPENED, easeOut)
  const swing = wave(t, 1.6) * 1.2
  return (
    <>
      <ellipse cx="55" cy="40" rx={44 * grow} ry="1.4" fill="#000000" opacity="0.1" />
      {/* たな(2画目): 板 と 上の ひかり */}
      <Layer scaleX={grow} origin={[55, 37]}>
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.2} />
        <path d="M14 35.7 H96" fill="none" stroke="#b07f58" strokeWidth="0.7" strokeLinecap="round" />
      </Layer>
      {/* ひも(3画目): たなの ふちから たれて、ゆかで まがる */}
      <Layer opacity={rope} origin={[ROPE_X, 40]} scaleY={0.4 + 0.6 * rope}>
        <Bone char={CHAR} n={3} color={ROPE} width={1.7} />
      </Layer>
      <g transform={`translate(${ROPE_X + 0.2} 42)`} opacity={rope}>
        <circle r="1.4" fill={ROPE} />
      </g>
      {/* ケージ: うけざら・やね・ぼう(1画目 は まんなかの 鉄ぼう) */}
      <Layer scale={grow} origin={[55, 35.5]}>
        <rect x={CAGE_L} y={33.4} width={CAGE_R - CAGE_L} height={2.3} rx={0.8} fill={CAGE_TRAY} />
        <rect x={CAGE_L - 0.5} y={14} width={CAGE_R - CAGE_L + 1} height={2.2} rx={1} fill={CAGE_BAR} />
        <path d="M49.6 16 V33.4 M60 16 V33.4 M65.4 16 V33.4 M45.3 16 V33.4" stroke={CAGE_BAR} strokeWidth="0.9" strokeLinecap="round" fill="none" />
        <Bone char={CHAR} n={1} color={CAGE_BAR} width={1.1} />
        <path d="M70 33.4 V16" stroke={CAGE_BAR} strokeWidth="1" strokeLinecap="round" fill="none" />
        {/* えさの 小さな ざら と 水のみ */}
        <ellipse cx="66" cy="33" rx="2.2" ry="0.9" fill="#d68a4a" />
        <rect x="42.4" y="20" width="2.2" height="7" rx="1" fill="#7cc4f2" />
      </Layer>
      {/* 戸(ひだり の はしの 板): したを じく に ひらいて、たなに ぱたん と 倒れる */}
      <Layer rotate={-90 * door + swing * (1 - door)} origin={[CAGE_L + 0.4, CAGE_FLOOR + 0.1]} opacity={grow}>
        <rect x={CAGE_L - 0.4} y={16.2} width={2.4} height={17.2} rx={0.8} fill={CAGE_BAR} />
        <path d="M41.8 18 V32" stroke="#ffffff" strokeWidth="0.5" opacity="0.6" />
      </Layer>
    </>
  )
}

/** かべ(ついたて): ハムスターが かくれる。ゆか から 立つ 板 */
function Wall({ t }: SceneProps) {
  const rise = span(t, 0.3, 1.0, backOut)
  const w = WALL_R - WALL_L
  return (
    <Layer scaleY={rise} origin={[(WALL_L + WALL_R) / 2, WALL_BASE]}>
      <ellipse cx={(WALL_L + WALL_R) / 2 + 1} cy={WALL_BASE + 0.4} rx={w / 2 + 2} ry="1.6" fill="#000000" opacity="0.12" />
      <rect x={WALL_L} y={46} width={w} height={WALL_BASE - 46} rx={1.5} fill={SCREEN} />
      <rect x={WALL_L} y={46} width={w} height={2.6} rx={1.2} fill={SCREEN_FRAME} />
      <rect x={WALL_L + w * 0.62} y={46} width={w * 0.38} height={WALL_BASE - 46} rx={1.5} fill={SCREEN_SHADE} />
      <rect x={WALL_L - 0.6} y={WALL_BASE - 1.8} width={w + 1.2} height={1.8} rx={0.8} fill={SCREEN_FRAME} />
      <path d={`M${WALL_L + w * 0.62} 48.6 V${WALL_BASE - 1.8}`} stroke="#9fbd8c" strokeWidth="0.6" />
    </Layer>
  )
}

/** こどもの 場所と かっこう。からっぽの ケージを 見て、頭に 手を あてて こまる */
function childAt(t: number) {
  const w = walk(t, { from: -24, to: 24, start: CHILD_START, end: CHILD_STOP - 0.2, build: 'child', height: 44, armSwing: 20 })
  const base = { ...w, y: CHILD_GROUND, build: 'child', height: 44 } as const
  const arrived = t >= CHILD_STOP
  const rig = personRig(base)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const scratch = span(t, CHILD_STOP + 0.5, CHILD_STOP + 0.9, easeInOut)
  const up = span(t, CHILD_STOP - 0.1, CHILD_STOP + 0.3, easeInOut) * (1 - span(t, PEEK, PEEK + 0.5))
  const hang = { swing: 4, bend: 8 }
  const standing: PersonPose = {
    leftArm: mixLimb(hang, { to: [head[0] - headR * 0.4, head[1] - headR * 1.15] }, scratch),
    rightArm: hang,
    head: -12 * up + 6 * span(t, PEEK, PEEK + 0.5),
    torso: -2 * up,
  }
  const pose: PersonPose = arrived ? standing : { ...w.pose, head: 6 }
  const face = t < CHILD_STOP ? 'normal' : t < PEEK ? 'worried' : t < PEEK + 0.6 ? 'surprised' : 'joy'
  return { ...base, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 3)
  const ham = hamsterAt(t)
  const child = childAt(t)
  const childHead = personRig(child).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} window={null} />
        <ShelfAndCage t={t} />
        <Layer opacity={span(t, 0.7, 1.0)}>
          <Hamster t={t} state={ham} />
        </Layer>
        <Wall t={t} />
        {/* ハムスター が 戸を 見て「あっ」 */}
        <Notice x={ham.x - 2} y={ham.y - 6} r={2.6} show={during(t, DOOR_OPENED - 0.1, LEAVE_CAGE + 0.5, 0.12)} dir={-1} />
        {/* かべの 右から のぞく とき の 顔は ひだり がわ が かくれる ので 手前の ついたて の あとに 小さな 鼻を 描く */}
        <Layer opacity={during(t, CHILD_START - 0.2, DURATION, 0.2)}>
          <Person {...child} look={LOOKS.girl} />
        </Layer>
        <Sweat t={t} x={childHead[0] - 6} y={childHead[1] - 4} show={during(t, CHILD_STOP + 0.2, PEEK + 0.1, 0.2)} />
        <Question x={childHead[0] + 6} y={childHead[1] - 12} show={during(t, CHILD_STOP + 0.15, PEEK + 0.2, 0.2)} t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'たなの 上の ケージに ハムスター', sound: 'pop' },
    { at: DOOR_OPEN, label: '戸が ひらいて「あっ」' },
    { at: LEAVE_CAGE + 0.5, label: 'たなを はしって ひもを おりる' },
    { at: LAND, label: 'ゆかを はしって かべの うしろへ' },
    { at: CHILD_STOP, label: '子どもが きて、ケージが からっぽ' },
    { at: PEEK, label: 'かべの かげから ちょこっと のぞく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '亡 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
