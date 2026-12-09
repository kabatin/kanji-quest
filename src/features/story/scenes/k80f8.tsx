/*
 * 胸(むね): かけっこで ゴール。てで おさえると どきどき。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(月) … 子の からだ(むね): ひだりの ふち と、むねの まえ
 *   5・6画目(勹) … りょうてで むねを そっと つつむ(うでが まるく かこむ)
 *   7〜10画目    … つつまれた むねの なか(どきどき する しんぞうの あたり)
 *   (子は まえむき。字と ぴったり 重ならなくても、むねの あたりが 字の まんなか)
 *
 * ながれ
 *   ゴールの ポールと テープが たつ → 子が ひっしに はしって くる
 *   → テープを きって ゴール! 足を そろえて とまり、まえを むく
 *   → はあ はあ と いきを する → りょうてで むねを おさえる
 *   → どき どき…(しんぞうの しるしが とくん とくん と ひびく)
 *   → ほね が ひかって、絵が うすくなり、字「胸」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, ByDepth, Dust, GoalPole, GoalTape, LOOKS, mixLimb, PALETTE, Person, run, Sigh, Sweat, turnAround, type Limb } from '../sceneFigures'

const CHAR = '胸'

/** くぎり の時間(秒) */
const RUN = 0.7
const RUN_END = 2.9
const TURN = 3.2
/** りょうてを むねへ */
const PRESS = 4.4
const PRESS_END = 5.1
const INK = 7.2
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const KID_HEIGHT = 44
/** 子が とまる ばしょ(こし の x)。むねが 字の まんなか あたりに くる */
const KID_X = 68

/* ───── ゴール(ポールは おくと てまえ。子は その あいだを とおる) ───── */
const NEAR_POLE = { x: 54, base: 99, top: 68 } as const
const FAR_POLE = { x: 40, base: 90, top: 59 } as const
const TAPE_NEAR: readonly [number, number] = [54, 70]
const TAPE_FAR: readonly [number, number] = [40, 62]

const RUN_PLAN = { from: -14, to: KID_X, start: RUN, end: RUN_END, build: 'child', height: KID_HEIGHT } as const
/** テープを きる しゅんかん(むねが テープに とどく ところ) */
const BREAK = (() => {
  for (let s = RUN; s < RUN_END; s += 0.01) if (run(s, RUN_PLAN).x >= 42) return s
  return RUN_END
})()

/** むねの たかさ と、てを あてる ばしょ(画面の 左が 子の 右手) */
const CHEST_Y = 67
const HAND_RIGHT: readonly [number, number] = [KID_X - 2.2, CHEST_Y + 1]
const HAND_LEFT: readonly [number, number] = [KID_X + 2.2, CHEST_Y - 1]
const HANG: Limb = { swing: 4, bend: 8 }

function Goal({ t }: SceneProps) {
  const grow = span(t, 0.05, 0.55)
  const fade = 1 - span(t, TURN + 0.3, TURN + 0.8)
  if (fade <= 0) return null
  const pull = span(t, BREAK - 0.2, BREAK)
  const cut = t >= BREAK ? span(t, BREAK, BREAK + 0.5, easeOut) : undefined
  const show = span(t, 0.3, 0.55)
  const pullBy: readonly [number, number] = [5 * pull, 0.6 * pull]
  const tapeNear = cut === undefined ? <GoalTape a={TAPE_NEAR} b={TAPE_FAR} pull={pullBy} range={[0, 0.5]} show={show} /> : null
  const tapeFar = cut === undefined ? <GoalTape a={TAPE_NEAR} b={TAPE_FAR} pull={pullBy} range={[0.5, 1]} show={show} /> : <GoalTape a={TAPE_NEAR} b={TAPE_FAR} cut={cut} />
  return (
    <Layer opacity={fade}>
      <ByDepth
        items={[
          { key: 'far', z: FAR_POLE.base, node: <><GoalPole x={FAR_POLE.x} base={FAR_POLE.base} top={FAR_POLE.top} grow={grow} />{tapeFar}</> },
          { key: 'near', z: NEAR_POLE.base, node: <><GoalPole x={NEAR_POLE.x} base={NEAR_POLE.base} top={NEAR_POLE.top} grow={grow} />{tapeNear}</> },
        ]}
      />
    </Layer>
  )
}

function Kid({ t }: SceneProps) {
  const sprint = run(t, RUN_PLAN)
  const running = t < TURN
  const press = span(t, PRESS, PRESS_END, easeInOut)
  // はあ はあ: ゴールの あと、かたで いきを する。むねを おさえたら ゆっくりに
  const pant = t >= RUN_END ? wave(t, t < PRESS ? 0.5 : 1.0) : 0
  const arms = {
    rightArm: mixLimb(HANG, { to: HAND_RIGHT, depth: 5 }, press),
    leftArm: mixLimb(HANG, { to: HAND_LEFT, depth: 6 }, press),
    torso: 0,
    head: t < PRESS ? 3 + pant * 1.5 : 0,
  }
  const face = t < BREAK ? 'strain' : t < PRESS ? 'joy' : t < PRESS_END + 1.2 ? 'surprised' : 'smile'
  const turned = running ? { facing: sprint.facing } : turnAround(t, TURN, 'right', 'front')
  return (
    <Person
      x={running ? sprint.x : KID_X}
      y={GROUND}
      build="child"
      height={KID_HEIGHT}
      look={LOOKS.girl}
      face={face}
      lift={running ? sprint.lift : 0}
      hairSway={running ? wave(t, 0.36) * 12 : pant * 3}
      {...turned}
      pose={running ? sprint.pose : arms}
    />
  )
}

/** しんぞう の どきどき。むね の よこに わっかが ひろがり、小さな ハートが とくん と ふくらむ */
function Pulse({ t }: SceneProps) {
  const show = span(t, PRESS_END - 0.2, PRESS_END + 0.2) * (1 - span(t, INK - 0.3, INK + 0.2))
  if (show <= 0) return null
  const beat = ((t - PRESS_END) % 0.8) / 0.8
  const pump = Math.max(0, Math.sin(Math.min(1, beat * 3) * Math.PI))
  const cx = KID_X
  const cy = CHEST_Y
  return (
    <g opacity={show}>
      {/* ひびく わっか(左右へ) */}
      {[-1, 1].map((side) => (
        <path key={side} d={`M${cx + side * (6 + beat * 5)} ${cy - 3} q${side * 2} 3 0 6`} fill="none" stroke="#f0a43c" strokeWidth="1" strokeLinecap="round" opacity={1 - beat} />
      ))}
      {/* むねの うえの 小さな ハート */}
      <g transform={`translate(${cx + 11} ${cy - 11}) scale(${0.9 + pump * 0.5})`}>
        <path d="M0 3 C-5 -0.8 -3 -5 0 -2.4 C3 -5 5 -0.8 0 3 Z" fill={PALETTE.heart} />
      </g>
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* かけっこの ライン */}
        <rect x="0" y="97.6" width="109" height="1.4" fill="#ffffff" opacity="0.7" />
        <Goal t={t} />
        <Bird x={96 - span(t, 0.2, 2.5) * 8} y={14 + wave(t, 2.2) * 1.2} t={t} flying />
        <Layer opacity={span(t, RUN - 0.25, RUN - 0.1)}>
          <Kid t={t} />
        </Layer>
        <Dust x={KID_X + 4} y={GROUND} p={span(t, RUN_END - 0.3, RUN_END + 0.5)} />
        <Sweat t={t} x={KID_X + 8} y={47} show={during(t, RUN_END, PRESS, 0.2)} />
        <Sigh x={KID_X + 14} y={60} p={span(t, TURN + 0.3, PRESS - 0.1, easeOut)} show={during(t, TURN + 0.3, PRESS - 0.1, 0.2)} />
        <Pulse t={t} />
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
    { at: 0, label: 'ゴールが できる', sound: 'pop' },
    { at: RUN, label: 'ひっしに はしる' },
    { at: BREAK, label: 'テープを きって ゴール!', sound: 'pop' },
    { at: PRESS, label: 'てで むねを おさえる' },
    { at: PRESS_END, label: 'どき どき' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '胸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
