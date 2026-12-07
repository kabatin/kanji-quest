/*
 * 潟(かた): しおが ひいて、どろの はまが でて きた。とりが ちょこちょこ あるく。(ひがた)
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵)  … ひいた しおの あとに のこった 3つの みずたまり(ひだり の たて ならび)
 *   4〜15画目(舄)  … どろの はま を あるく とり(あたま・くちばし・はね・あし・あしあと)
 *                    (とりの 形は だいたいの 重なり。きちんと 重なる 必要は ない)
 *
 * ながれ
 *   うみの なみが はまの ちかくまで きている。子が 海を ながめている
 *   → しおが すこしずつ ひいて、どろの はまが あらわれる。子は「あれ?」と びっくり
 *   → とりが とんで きて、どろの はまに おりる。ちょこちょこ あるいて えさを ついばむ
 *   → 子が 見つけて にっこり。あしあとが ならぶ
 *   → ほね が ひかって、絵が うすくなり、字「潟」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Clouds, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sun } from '../sceneFigures'

const CHAR = '潟'

/** くぎり の時間(秒) */
const EBB = 0.7
const EBB_END = 3.7
/** とりが とんで くる / おりる */
const FLY = 3.0
const LAND = 3.9
/** とりが あるく / とまって つつく */
const WALK_END = 6.4
const INK = 7.2
const DONE = 10.4
const DURATION = 11.2

/** 地面(子が 立つ すなはま)と どろの はま */
const SAND_Y = 92
const CHILD_X = 34
const CHILD_Y = 98
/** しおが ひく ところ(水ぎわ の y)。はじめは はまの すぐ ちかく */
const TIDE_HIGH = 80
const TIDE_LOW = 50
const HORIZON = 34

const MUD = '#a98a68'
const MUD_DARK = '#8a6c4e'
const MUD_WET = '#c4a885'
const SAND = '#f2dfae'
const SEA_SKY = '#dff1fb'

/** とりが どろの はまを あるく みち(x)と あしの 高さ(y)。ひだり むきに あるく */
const BIRD_FROM = 92
const BIRD_TO = 76
const BIRD_Y = 84
const BIRD_SIZE = 1.6

/** しお の 高さ(水ぎわ の y) */
function tideY(t: number): number {
  return mix(t, EBB, EBB_END, TIDE_HIGH, TIDE_LOW, easeInOut)
}

/** 水ぎわ の 線。なみ が よせて ひく ように ゆれる */
function shorePoints(t: number): readonly (readonly [number, number])[] {
  const y = tideY(t)
  const surge = wave(t, 2.4) * 1.4
  return Array.from({ length: 12 }, (_, i) => {
    const x = -2 + i * 10.6
    return [x, y + Math.sin(i * 1.3 + t * 2.2) * 1.1 + surge] as const
  })
}

function linePath(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
}

/** うみ・どろの はま・すなはま。しおが ひくと どろ が あらわれる */
function Shore({ t }: SceneProps) {
  const pts = shorePoints(t)
  const edge = linePath(pts)
  const exposed = span(t, EBB, EBB_END)
  return (
    <>
      <rect x="-2" y="-2" width="113" height={HORIZON + 2} fill={SEA_SKY} />
      <rect x="-2" y={HORIZON} width="113" height="112" fill={PALETTE.sea} />
      <rect x="-2" y={HORIZON} width="113" height="3" fill={PALETTE.seaDark} />
      {/* うみ の なみ の すじ */}
      <g stroke="#ffffff" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.7" transform={`translate(${wave(t, 2.6) * 2} 0)`}>
        <path d="M12 41 q3 -1.6 6 0 M70 43 q3 -1.6 6 0 M44 46 q3 -1.6 6 0" />
      </g>
      {/* どろの はま: 水ぎわ より 下 */}
      <path d={`${edge} L108.6 112 L-2 112 Z`} fill={MUD} />
      {/* ぬれて ひかる どろ(しおが ひいた あと) */}
      <g fill={MUD_WET} opacity={0.65 * exposed}>
        <ellipse cx="74" cy="62" rx="9" ry="1.3" />
        <ellipse cx="40" cy="70" rx="7" ry="1.1" />
        <ellipse cx="90" cy="76" rx="6" ry="1" />
        <ellipse cx="58" cy="86" rx="8" ry="1.2" />
      </g>
      <g fill="none" stroke={MUD_DARK} strokeWidth="0.8" strokeLinecap="round" opacity={0.6 * exposed}>
        <path d="M52 58 q3 1.2 6 0 M84 68 q3 1.2 6 0 M30 80 q3 1.2 6 0 M96 88 q3 1.2 6 0" />
      </g>
      <path d={edge} fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
      {/* 子が 立つ すなはま */}
      <path d={`M-2 ${SAND_Y + 1} Q30 ${SAND_Y - 3} 58 ${SAND_Y} T111 ${SAND_Y - 1} V112 H-2 Z`} fill={SAND} />
    </>
  )
}

/** 水が ひいた あとの みずたまり 3つ(氵 の 3つの てん)。ひだり の はしに たてに ならぶ */
const POOLS: readonly { readonly x: number; readonly y: number; readonly rx: number; readonly at: number }[] = [
  { x: 27, y: 56, rx: 6, at: 2.3 },
  { x: 19, y: 70, rx: 5, at: 2.8 },
  { x: 16, y: 84, rx: 4.6, at: 3.3 },
]

function Pools({ t }: SceneProps) {
  return (
    <>
      {POOLS.map((p) => {
        const grow = Math.max(0, backOut(span(t, p.at, p.at + 0.5)))
        if (grow <= 0) return null
        return (
          <g key={p.y}>
            <ellipse cx={p.x} cy={p.y} rx={p.rx * grow} ry={p.rx * 0.36 * grow} fill={PALETTE.water} />
            <ellipse cx={p.x - p.rx * 0.2} cy={p.y - 0.4} rx={p.rx * 0.5 * grow} ry={p.rx * 0.12 * grow} fill="#ffffff" opacity="0.6" />
          </g>
        )
      })}
    </>
  )
}

/** とりの あし(つけね x, y から あし先 まで)。ふとももは 体の 中、すねは まっすぐ */
function BirdLeg({ hipX, hipY, footX, footY }: { readonly hipX: number; readonly hipY: number; readonly footX: number; readonly footY: number }) {
  return (
    <>
      <path d={`M${hipX} ${hipY} L${footX} ${footY}`} stroke="#e9743f" strokeWidth="0.9" strokeLinecap="round" fill="none" />
      <path d={`M${footX - 1.7} ${footY} L${footX + 0.5} ${footY} L${footX + 1.6} ${footY - 0.3}`} stroke="#e9743f" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  )
}

/**
 * しおひがりに いる とり(シギ)。ひだり むき。x は 体の まんなか、y は あしの 地面。
 * ほそ ながい くちばし と あし。walkPhase で あしを 交互に だし、peck で あたまを さげて つつく。
 */
function Sandpiper({ x, y, walkPhase, peck, flap, flying }: { readonly x: number; readonly y: number; readonly walkPhase: number; readonly peck: number; readonly flap: number; readonly flying: boolean }) {
  const bob = flying ? 0 : Math.abs(Math.sin(walkPhase)) * 0.5
  // 足あと の 位置: おなじ がわ の 足 は 前 → 後 を くりかえす
  const swingA = Math.sin(walkPhase) * 3
  const swingB = -swingA
  const liftA = Math.max(0, Math.cos(walkPhase)) * 1.6
  const liftB = Math.max(0, -Math.cos(walkPhase)) * 1.6
  const hipY = -6.2
  return (
    <Layer x={x} y={y - bob} scale={BIRD_SIZE}>
      {flying ? (
        <>
          {/* とんで いる とき は あしを 後ろへ たたむ */}
          <path d="M1 -6 L6 -4.4" stroke="#e9743f" strokeWidth="0.9" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <BirdLeg hipX={1.2} hipY={hipY} footX={1.2 + swingB} footY={-liftB} />
          <BirdLeg hipX={-0.8} hipY={hipY} footX={-0.8 + swingA} footY={-liftA} />
        </>
      )}
      {/* しっぽ → 体 → むね */}
      <path d="M4 -9.6 L9.6 -9.2 L5 -7 Z" fill="#8a7358" />
      <ellipse cx="0" cy="-9.2" rx="6" ry="3.8" fill="#b79a78" />
      <ellipse cx="-1.4" cy="-8" rx="4.2" ry="2.4" fill="#f4ead8" />
      {/* あたま(つつくと さがる) */}
      <Layer rotate={-peck * 55} origin={[-4, -10.4]}>
        <path d="M-4.2 -10.6 L-5.4 -13.2" stroke="#b79a78" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <circle cx="-5.6" cy="-13.4" r="2.5" fill="#b79a78" />
        <path d="M-7.8 -13.6 L-16.4 -12.2 L-7.8 -12.4 Z" fill="#5a3b2a" />
        <circle cx="-6.4" cy="-14" r="0.6" fill={PALETTE.eye} />
      </Layer>
      {/* はね(せなか から 出る) */}
      <Layer rotate={flying ? flap * 50 : 0} origin={[0.6, -10.6]}>
        <path d="M-2.4 -10.8 Q2.6 -14 7.6 -9.6 Q2.6 -8 -2.4 -10.8 Z" fill="#8a7358" />
      </Layer>
    </Layer>
  )
}

/** とりの あしあと(3本ゆび の ちいさな あと) */
function BirdPrint({ x, y, grow }: { readonly x: number; readonly y: number; readonly grow: number }) {
  if (grow <= 0) return null
  return <path d={`M${x} ${y} l-1.8 -0.9 M${x} ${y} l-1.8 0.8 M${x} ${y} l1.4 0`} stroke={MUD_DARK} strokeWidth="0.7" strokeLinecap="round" fill="none" opacity={Math.min(1, grow) * 0.9} />
}

/** とりの うごき を まとめて きめる(とんで くる → おりる → ちょこちょこ あるく → つつく) */
function birdState(t: number) {
  const fly = span(t, FLY, LAND, easeOut)
  const walkP = span(t, LAND + 0.1, WALK_END, easeInOut)
  const x = t < LAND ? mix(t, FLY, LAND, 122, BIRD_FROM, easeOut) : BIRD_FROM + (BIRD_TO - BIRD_FROM) * walkP
  const y = t < LAND ? BIRD_Y - (1 - fly) * 50 + Math.sin(fly * Math.PI) * -4 : BIRD_Y
  const moving = t >= LAND + 0.1 && t < WALK_END
  // 足あし は 1歩 ぶんを 1周期 に する(さいごは そろって 止まる)
  const phase = moving ? ((t - LAND - 0.1) / 0.5) * Math.PI * 2 : 0
  // ときどき たちどまって つつく
  const pecking = t > WALK_END - 0.1 ? Math.max(0, Math.sin(((t - WALK_END + 0.1) / 0.6) * Math.PI * 2)) : t > LAND + 1.7 && t < LAND + 2.1 ? Math.sin(((t - LAND - 1.7) / 0.4) * Math.PI) : 0
  return { x, y, flying: t < LAND, phase, peck: pecking, walkP, fly }
}

/** 子の 場所と 気持ち。海を ながめる → あれ? と びっくり → とりを 見つけて にっこり */
function Child({ t }: SceneProps) {
  const surprised = t >= EBB + 0.6 && t < LAND
  const happy = t >= LAND
  const face = happy ? 'joy' : surprised ? 'surprised' : 'normal'
  const point = span(t, LAND + 0.2, LAND + 0.7, easeOut)
  // てまえ の うで(右むき の 子の 左うで)で とりを さす
  const arm = mixLimb({ swing: 4, bend: 8 }, { swing: 62, bend: 14 }, point)
  const hop = Math.abs(wave(t - LAND, 0.5)) * 1.6 * during(t, LAND + 0.8, WALK_END, 0.2)
  const gaze = happy ? 0.5 : 0
  return <Person x={CHILD_X} y={CHILD_Y} build="child" height={44} facing="right" look={LOOKS.girl} face={face} gaze={gaze} lift={hop} pose={{ leftArm: arm, head: surprised ? -4 : 0 }} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const bird = birdState(t)
  const rig = personRig({ x: CHILD_X, y: CHILD_Y, build: 'child', height: 44, facing: 'right' })
  const head = rig.world.head
  const flap = wave(t, 0.14)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // とりが 通った あとに あしあと
  const prints = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const px = BIRD_FROM + (BIRD_TO - BIRD_FROM) * ((i + 1) / 7)
    const at = LAND + 0.1 + (WALK_END - LAND - 0.1) * ((i + 1) / 7) * 0.9
    return { px, grow: span(t, at, at + 0.3) }
  })
  return (
    <>
      <Layer opacity={ink.picture}>
        <Shore t={t} />
        <Sun t={t} x={96} y={13} r={5.4} />
        <Clouds t={t} at={[[40, 8, 0.8]]} speed={1} />
        <Pools t={t} />
        {prints.map((p) => (
          <BirdPrint key={p.px} x={p.px + 3} y={BIRD_Y + 0.5} grow={p.grow} />
        ))}
        {t >= FLY && <Sandpiper x={bird.x} y={bird.y} walkPhase={bird.phase} peck={bird.peck} flap={flap} flying={bird.flying} />}
        <Child t={t} />
        <Notice x={head[0] + 7} y={head[1] - 7} r={5} show={during(t, EBB + 0.6, EBB + 1.8, 0.2)} dir={1} />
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
    { at: 0, label: 'うみの なみが はまの ちかくに', sound: 'pop' },
    { at: EBB, label: 'しおが ひいて、どろの はまが でて きた' },
    { at: FLY, label: 'とりが とんで くる', sound: 'pop' },
    { at: LAND + 0.1, label: 'どろの はまを ちょこちょこ あるく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '潟 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
