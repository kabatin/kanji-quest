/*
 * 除(のぞく): おかの かいだんに つもった 雪を、子どもが スコップで どけて いく。
 *
 * ほね(画と絵の対応)
 *   ⻖(1〜3画目) … おかと かいだん。3画目 は おかの がけ(かいだんの よこの かべ)、1・2画目 は おかの 上の ふくらみ
 *   余(4〜10画目) … 雪の やま と スコップ
 *     4・5画目  … どけた 雪が 右に つもって できる、やまの りょうがわ の すそ
 *     6・7画目  … かいだんに つもった 雪(2だんぶん)
 *     8画目     … スコップの え(たて に のびる ぼう)
 *     9・10画目 … 雪の やまの すそ(左右に ひろがる)
 *   (あたまの うえ の 4・5画目 は、雪の やまの てっぺん。だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   雪が ふって やむ → 子どもが あるいてきて、雪だらけの かいだんに こまる(はっ)
 *   → スコップで ざくっ → くるっと 右を むいて ぽーん → もどって また ざくっ(3かい)
 *   → かいだんが きれいに なって にっこり、右には 雪の やま
 *   → ほね が ひかって、絵が うすくなり、字「除」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, Notice, PALETTE, Person, Snowfall, Sweat, turnAround, walk, type Facing, type PersonPose } from '../sceneFigures'

const CHAR = '除'

/** くぎり の時間(秒) */
const ARRIVE = 2.3
const START = 3.1
const CYCLE = 1.7
const DIGS = 3
const INK = 8.4
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const KID_X = 64
const KID_HEIGHT = 44

const SNOW = '#f7fbff'
const SNOW_SHADE = '#cfe3f4'
const STONE = '#b9b4ad'
const STONE_DARK = '#9a958e'

type Pt = readonly [number, number]

/** かいだん: 3だん。左へ むかって たかく なる。[x の はし, 上の y] */
const STEPS: readonly { readonly x0: number; readonly x1: number; readonly top: number }[] = [
  { x0: 42, x1: 50, top: 82 },
  { x0: 34, x1: 42, top: 68 },
  { x0: 26, x1: 34, top: 54 },
]
/** どけた 雪が つもる やま の まんなか */
const PILE_X = 90

/** 1かいぶんの うごき の 時刻(cycle の はじまり から の 秒) */
const DIG_END = 0.45
const LIFT_END = 0.75
const TURN_OUT = 0.75
const TOSS_AT = 1.05
const TOSS_END = 1.3
const TURN_BACK = 1.35

/** スコップを もつ 手 と 先(左むき)。右むき は PILE の ほうへ まえ・うえ へ */
const HAND_L: Pt = [60, 73]
const READY: Pt = [46, 72]
const DUG: Pt = [45, 84]
const LIFTED: Pt = [47, 70]
const HAND_R: Pt = [68, 73]
const LOADED_R: Pt = [80, 70]
const TOSSED_R: Pt = [83, 57]

const lerp = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

type Shovel = { readonly hand: Pt; readonly tip: Pt; readonly facing: Facing; readonly loaded: boolean; readonly turn: { readonly at: number; readonly from: Facing; readonly to: Facing } | null }

/** いま 何回目の どの 場面 か。手と スコップの 先 と むき を かえす */
function shovelAt(t: number): Shovel {
  const rest: Shovel = { hand: HAND_L, tip: READY, facing: 'left', loaded: false, turn: null }
  if (t < START) return rest
  const n = Math.min(DIGS - 1, Math.floor((t - START) / CYCLE))
  const u = t - START - n * CYCLE
  const T0 = START + n * CYCLE
  const turnOut = { at: T0 + TURN_OUT, from: 'left', to: 'right' } as const
  const turnBack = { at: T0 + TURN_BACK, from: 'right', to: 'left' } as const
  if (t >= START + DIGS * CYCLE - (CYCLE - TURN_BACK - 0.35)) {
    // さいごの 1かい の あと は そのまま 立つ
    return { ...rest, turn: turnBack }
  }
  if (u < DIG_END) return { hand: HAND_L, tip: lerp(READY, DUG, easeOut(u / DIG_END)), facing: 'left', loaded: false, turn: null }
  if (u < LIFT_END) return { hand: HAND_L, tip: lerp(DUG, LIFTED, easeInOut((u - DIG_END) / (LIFT_END - DIG_END))), facing: 'left', loaded: true, turn: null }
  if (u < TOSS_AT) {
    const k = easeInOut((u - TURN_OUT) / (TOSS_AT - TURN_OUT))
    return { hand: lerp(HAND_L, HAND_R, k), tip: lerp(LIFTED, LOADED_R, k), facing: 'right', loaded: true, turn: turnOut }
  }
  if (u < TOSS_END) {
    const k = easeOut((u - TOSS_AT) / (TOSS_END - TOSS_AT))
    return { hand: HAND_R, tip: lerp(LOADED_R, TOSSED_R, k), facing: 'right', loaded: k < 0.55, turn: turnOut }
  }
  if (u < TURN_BACK) return { hand: HAND_R, tip: TOSSED_R, facing: 'right', loaded: false, turn: turnOut }
  const k = easeInOut((u - TURN_BACK) / (CYCLE - TURN_BACK))
  return { hand: lerp(HAND_R, HAND_L, k), tip: lerp(TOSSED_R, READY, k), facing: 'left', loaded: false, turn: turnBack }
}

/** なんかい目 の どけ か(0〜2)と、その かいの 雪が きえた 度合い */
function removed(t: number, step: number): number {
  const at = START + step * CYCLE
  return span(t, at + 0.1, at + DIG_END + 0.1, easeOut)
}

/** 雪の こんもり(floor の y に おく) */
function Drift({ x, y, w, h, shade = SNOW_SHADE }: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly shade?: string }) {
  if (h <= 0.05) return null
  return (
    <g>
      <path d={`M${x - w / 2} ${y} Q${x - w * 0.32} ${y - h * 1.15} ${x} ${y - h} Q${x + w * 0.32} ${y - h * 1.15} ${x + w / 2} ${y} Z`} fill={SNOW} />
      <path d={`M${x + w * 0.05} ${y - h * 0.9} Q${x + w * 0.32} ${y - h * 0.95} ${x + w / 2} ${y} L${x + w * 0.1} ${y} Q${x + w * 0.22} ${y - h * 0.45} ${x + w * 0.05} ${y - h * 0.9} Z`} fill={shade} opacity="0.7" />
    </g>
  )
}

/** おか と かいだん。雪は あとで のせる */
function HillAndStairs() {
  return (
    <g>
      {/* おか(がけ): かいだんの 左がわ。上は 草 */}
      <path d="M-2 54 L26 54 L26 99 L-2 99 Z" fill={PALETTE.soil} />
      <path d="M26 54 L26 99 L21 99 L21 54 Z" fill={PALETTE.soilDark} opacity="0.35" />
      <path d="M-2 50 Q12 45 26 50 L26 56 L-2 56 Z" fill={PALETTE.grass} />
      {/* かいだん */}
      {STEPS.map((s) => (
        <g key={s.x0}>
          <rect x={s.x0} y={s.top} width={s.x1 - s.x0} height={99 - s.top} fill={STONE} />
          <rect x={s.x0} y={s.top} width={s.x1 - s.x0} height="2" fill={STONE_DARK} opacity="0.5" />
        </g>
      ))}
    </g>
  )
}

/** かいだんの 雪(すこしずつ へる)*/
function StairSnow({ t }: SceneProps) {
  return (
    <>
      {STEPS.map((s) => {
        // 雪は 上から ずるずる おちるので、3つとも 少しずつ へって、3かい目で ぜんぶ きえる
        const left = 1 - (removed(t, 0) + removed(t, 1) + removed(t, 2)) / DIGS
        const grow = span(t, 0.2, 1.2, easeOut)
        const h = 9 * left * grow
        return <Drift key={s.x0} x={(s.x0 + s.x1) / 2 - 1} y={s.top + 1} w={(s.x1 - s.x0) * (1.5 * left * grow + 0.15)} h={h} />
      })}
    </>
  )
}

/** どけた 雪の やま(右) */
function Pile({ t }: SceneProps) {
  const done = [0, 1, 2].map((i) => span(t, START + i * CYCLE + TOSS_END, START + i * CYCLE + TOSS_END + 0.25, easeOut))
  const sum = done[0] + done[1] + done[2]
  return <Drift x={PILE_X} y={GROUND + 1} w={14 + sum * 8} h={sum * 7} />
}

/** スコップ(さき の ブレード) */
function Blade({ hand, tip, loaded }: { readonly hand: Pt; readonly tip: Pt; readonly loaded: boolean }) {
  const dx = tip[0] - hand[0]
  const dy = tip[1] - hand[1]
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return (
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`}>
      <path d="M-1 -3.4 L5.4 -4.4 Q8.4 0 5.4 4.4 L-1 3.4 Z" fill="#e2733f" />
      <path d="M-1 -3.4 L5.4 -4.4 L5 -2.6 L-1 -1.8 Z" fill="#f2a06a" />
      {loaded && <path d="M0.4 -3.4 Q3 -9 7 -4.6 Q8.6 -1.6 6 -3.4 Z" fill={SNOW} />}
    </g>
  )
}

/** とんでいく 雪の かたまり(ぽーん)。しっぽは 一つに つなげず、ばらばらに 3こ */
function Flying({ t }: SceneProps) {
  return (
    <>
      {[0, 1, 2].map((i) => {
        const at = START + i * CYCLE + TOSS_AT + 0.12
        const p = span(t, at, at + 0.55)
        if (p <= 0 || p >= 1) return null
        return [0, 1, 2].map((j) => {
          const q = Math.min(1, Math.max(0, p - j * 0.07))
          const x = TOSSED_R[0] + (PILE_X - 6 + j * 5 - TOSSED_R[0]) * q
          const y = TOSSED_R[1] + (GROUND - 6 - TOSSED_R[1]) * q * q - Math.sin(q * Math.PI) * 14
          return <circle key={`${i}-${j}`} cx={x} cy={y} r={2.1 - j * 0.35} fill={SNOW} stroke={SNOW_SHADE} strokeWidth="0.4" />
        })
      })}
    </>
  )
}

/** 子ども。あるいて きて、ざくっ と どける */
function Kid({ t }: SceneProps) {
  const walking = walk(t, { from: 125, to: KID_X, start: 0.8, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const arrived = t >= ARRIVE
  const s = shovelAt(t)
  const hold = lerp(s.hand, s.tip, 0.4)
  const digging = t >= START && t < START + DIGS * CYCLE
  const tired = digging ? 'strain' : 'normal'
  const done = span(t, START + DIGS * CYCLE + 0.4, START + DIGS * CYCLE + 0.8)
  const face = !arrived ? 'worried' : t < START ? 'worried' : done > 0 ? 'joy' : tired
  const turn = s.turn ? turnAround(t, s.turn.at, s.turn.from, s.turn.to) : { facing: s.facing, squash: 1 }
  const facing = arrived ? turn.facing : walking.facing
  const reach = { rightArm: { to: s.hand }, leftArm: { to: hold } } as const
  const pose: PersonPose = arrived ? { ...reach, torso: digging && s.facing === 'left' ? 6 : 0 } : walking.pose
  const tool = arrived ? ({ right: { kind: 'stick', tip: s.tip, length: 20 } } as const) : undefined
  const place = arrived ? ({ x: KID_X, build: 'child', height: KID_HEIGHT, y: GROUND } as const) : { ...walking, y: GROUND }
  return (
    <>
      <Person {...place} {...turn} facing={facing} look={LOOKS.girl} face={face} pose={pose} tools={tool} />
      {arrived && <Blade hand={s.hand} tip={s.tip} loaded={s.loaded} />}
      <Notice x={KID_X - 3} y={GROUND - 54} r={3.6} show={during(t, ARRIVE + 0.1, START - 0.15, 0.15)} dir={-1} />
      <Sweat t={t} x={KID_X + 5} y={GROUND - 44} show={during(t, START + 0.9, START + DIGS * CYCLE, 0.3)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const snowing = Math.max(0, 1 - span(t, 0.6, 1.8)) * 0.6
  const pop = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={1} sun={null} />
        {/* 雪の じめん */}
        <path d="M-2 94 Q54 90 111 94 L111 111 L-2 111 Z" fill={SNOW} />
        <path d="M-2 98 Q54 95 111 98 L111 111 L-2 111 Z" fill={SNOW_SHADE} opacity="0.45" />
        <HillAndStairs />
        <StairSnow t={t} />
        <Pile t={t} />
        <Kid t={t} />
        <Flying t={t} />
        <Snowfall t={t} amount={snowing} ground={GROUND} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Layer scale={1 + pop} origin={[54.5, 54.5]}>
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
    { at: 0, label: '雪が ふって、やむ', sound: 'pop' },
    { at: ARRIVE, label: '雪だらけの かいだんに こまる' },
    { at: START, label: 'スコップで ざくっ。ぽーん', sound: 'pop' },
    { at: START + CYCLE * 2, label: 'かいだんが きれいに なる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '除 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
