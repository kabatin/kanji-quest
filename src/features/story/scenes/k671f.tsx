/*
 * 期(まつ): まいばん 月を みあげて、まんまるの 日を まつ。
 *
 * ほね(画と絵の対応)
 *   其(き) 1〜8画目 … お月みの おだんごを のせた 木の たな(1・4・5・6画目 = たな いた、2・3画目 = はしら、7・8画目 = あし)
 *   月(つき) 9〜12画目 … 夜空の 月(三日月から まんまるへ。字の 月 は 右がわの 空に たてながに 重なる)
 *
 * ながれ
 *   夜、たなが たつ → 女の子が あるいてきて、月を みあげる(三日月。「まだ かな」)
 *   → 夜が あけて、また 夜。月が すこしずつ ふとる(まいばん みあげて、ためいき)
 *   → まんまるに なった! 女の子は 大よろこびで ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「期」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '期'

/** くぎり の時間(秒) */
const WALK = 0.7
const TURN = 1.9
/** まいばん の 夜 が はじまる 時刻(1つめ は 三日月) */
const NIGHTS = [1.9, 3.5, 5.0, 6.5] as const
/** それぞれの 夜の 月の ふくらみ(0 = 新月、1 = まんげつ) */
const PHASES = [0.1, 0.3, 0.68, 1] as const
/** まんまる に なって、よろこぶ */
const FULL = NIGHTS[3]
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
/** 女の子(こし)の x */
const GIRL_X = 68
const HEIGHT = 44
/** 月の まんなか と 半径 */
const MOON: readonly [number, number] = [82, 44]
const MOON_R = 17

const WOOD = '#b98558'
const WOOD_DARK = '#8c5b3c'
const DANGO = '#fff4ea'
const DANGO_SHADE = '#f0d8c4'

/** 夜が 明けて また 夜に なる ところ(0 〜 1)。この間、空が ほんの り 夕やけ色に もどる */
function dayBreak(t: number): number {
  return NIGHTS.slice(1).reduce((max, start) => Math.max(max, during(t, start - 0.75, start + 0.05, 0.3)), 0)
}

/** いま の 月の ふくらみ。夜が かわる ときに つぎの 形へ */
function moonPhase(t: number): number {
  const idx = NIGHTS.reduce((acc, start, i) => (t >= start - 0.35 ? i : acc), 0)
  return PHASES[idx]
}

/** 月。phase は 0〜1 (みぎ から ふとる)。まるい かげ の ぶぶん は うすく のこす */
function PhaseMoon({ phase, show }: { readonly phase: number; readonly show: number }) {
  if (show <= 0) return null
  const [cx, cy] = MOON
  const r = MOON_R
  // ひかる ぶぶん: みぎ の はんえん + まんなか の せん(ふくらみ で 左右に ふくらむ)
  const inner = r * Math.abs(1 - 2 * phase)
  const lit = `M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} A${Math.max(0.01, inner).toFixed(2)} ${r} 0 0 ${phase < 0.5 ? 0 : 1} ${cx} ${cy - r} Z`
  return (
    <g opacity={show}>
      <circle cx={cx} cy={cy} r={r * 1.55} fill={PALETTE.moonGlow} opacity={0.08 + 0.12 * phase} />
      <circle cx={cx} cy={cy} r={r} fill="#ffffff" opacity="0.1" />
      <path d={lit} fill={PALETTE.moon} />
      {phase >= 0.95 && (
        <>
          <circle cx={cx - r * 0.3} cy={cy - r * 0.2} r={r * 0.2} fill={PALETTE.moonShade} />
          <circle cx={cx + r * 0.35} cy={cy + r * 0.3} r={r * 0.14} fill={PALETTE.moonShade} />
        </>
      )}
    </g>
  )
}

/** おだんご(つくみ の おそなえ)。まるい 白い たま を 3だんに つむ */
function Dango({ x, y, r }: { readonly x: number; readonly y: number; readonly r: number }) {
  return (
    <g>
      {[-1, 1].map((s) => (
        <circle key={s} cx={x + s * r * 1.05} cy={y - r} r={r} fill={DANGO} />
      ))}
      <circle cx={x} cy={y - r * 2.6} r={r} fill={DANGO} />
      <path d={`M${x - r * 1.9} ${y - r * 0.4} q${r * 0.9} ${r * 0.9} ${r * 1.8} 0`} fill="none" stroke={DANGO_SHADE} strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** 其: お月みの たな。いたと はしらと あし(ほね を そのまま 木に する) */
function Rack({ t }: SceneProps) {
  const grow = span(t, 0.05, 0.75, backOut)
  return (
    <Layer scaleX={0.7 + 0.3 * grow} scaleY={grow} origin={[34, GROUND]} opacity={Math.min(1, grow * 2)}>
      <ellipse cx="34" cy="97.4" rx="26" ry="2.6" fill="#000000" opacity="0.12" />
      {[7, 8].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={4} />
      ))}
      {[2, 3].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={3.6} />
      ))}
      {[1, 4, 5, 6].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={n === 6 ? 4 : 3.2} />
      ))}
      {/* おそなえ: いちばん ひろい いた の 上 に おだんご と、まんなか の いた に かご */}
      <Dango x={24} y={66} r={3.4} />
      <Dango x={47} y={66} r={3.4} />
      <Dango x={38} y={28} r={3.2} />
    </Layer>
  )
}

/** 女の子の 場所と かっこう */
function girlAt(t: number): Placement & { readonly face: Expression } {
  const walking = walk(t, { from: 104, to: GIRL_X, start: WALK, end: TURN - 0.1, build: 'child', height: HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'left', 'right')
  const phase = moonPhase(t)
  const wait = t >= TURN
  // 月を みあげる: あたま を うしろへ。ふとる ほど そわそわ
  const look = mix(t, TURN, TURN + 0.5, 0, 1, easeOut)
  // まんまる: ばんざい。うで を うえへ
  const joy = span(t, FULL + 0.1, FULL + 0.55, backOut)
  const point = span(t, NIGHTS[0] + 0.3, NIGHTS[0] + 0.8, easeOut) * (1 - joy)
  const hang = { swing: 6, bend: 8 }
  const pointArm = { swing: 118, bend: 10 }
  const up = { swing: 135, bend: 12 + wave(t, 0.45) * 8 }
  const near = mixLimb(mixLimb(hang, pointArm, point), up, joy)
  const far = mixLimb(hang, { swing: 125, bend: 12 }, joy)
  const resting: PersonPose = { leftArm: near, rightArm: far, head: -14 * look * (1 - joy * 0.4), torso: -2 * look }
  const hop = Math.abs(wave(t - FULL - 0.3, 0.5)) * 2.6 * during(t, FULL + 0.3, INK - 0.1, 0.15)
  const face: Expression = !wait ? 'normal' : t < FULL ? (phase < 0.5 ? 'worried' : 'smile') : 'joy'
  return { ...walking, ...(wait ? turn : {}), y: GROUND, lift: hop, pose: wait ? resting : { ...walking.pose, head: 3 }, face }
}

/** まっている あいだの ためいき。夜が かわる まえ に ふう */
function Waiting({ t, head }: { readonly t: number; readonly head: readonly [number, number] }) {
  return (
    <>
      {NIGHTS.slice(0, 3).map((start) => {
        const from = start + 0.9
        return <Sigh key={start} x={head[0] - 6} y={head[1] + 4} p={span(t, from, from + 0.6, easeOut)} show={during(t, from, from + 0.6, 0.2)} dir={-1} />
      })}
    </>
  )
}

/** まんまる の 月の まわりに きらきら */
function Twinkle({ t }: SceneProps) {
  const show = during(t, FULL + 0.2, INK - 0.1, 0.3)
  if (show <= 0) return null
  const [cx, cy] = MOON
  return (
    <g opacity={show} fill="#fff6c4">
      {[0, 1, 2, 3].map((i) => {
        const a = i * 1.7 + 0.5
        const d = MOON_R + 5 + wave(t, 0.8, i * 0.3) * 1.2
        return <circle key={i} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={Math.max(0, 0.9 + wave(t, 0.6, i * 0.5) * 0.4)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const girl = girlAt(t)
  const head = personRig(girl).world.head
  const brk = dayBreak(t)
  // 夜 → (ほんのり 夕やけ) → 夜
  const time = 2 - 0.8 * brk
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} moon={null} time={time} clouds={[[96, 60, 0.7]]} tufts={[8, 60, 100]} />
        <PhaseMoon phase={moonPhase(t)} show={span(t, 0.2, 1.0) * (1 - brk * 0.85)} />
        <Rack t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...girl} look={LOOKS.girl} />
          <Waiting t={t} head={head} />
        </Layer>
        <Twinkle t={t} />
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
    { at: 0, label: '夜、おそなえの たなが たつ', sound: 'pop' },
    { at: WALK, label: '女の子が あるいてくる' },
    { at: NIGHTS[0], label: '月を みあげる。まだ 三日月', sound: 'pop' },
    { at: NIGHTS[1], label: 'まいばん みあげる。月が ふとる' },
    { at: FULL, label: 'まんまるの 月! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '期 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
