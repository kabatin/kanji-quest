/*
 * 姿(すがた): 女の子が、ふくを つぎつぎ きがえて、かがみの まえで くるり。すてきな すがた。
 *
 * ほね(画と絵の対応)
 *   次(つぎ) 1〜6画目 … 上の ほうの「つぎつぎ」。かべの 洋服かけ(ふくが 3まい ならぶ)と、
 *                       かがみの うえの へり。ふくを 次から 次へ とりかえる
 *   女(おんな) 7〜9画目 … かがみの まえに 立つ 女の子。からだ(7・8画目)と、
 *                       うでを ひろげて くるっと まわる すがた(9画目の よこ線 = かたの たかさ)
 *   (絵は 現実の かたちを まもる。字の画と ぴったり 重ならなくても、だいたい 同じ 場所・向き)
 *
 * ながれ
 *   へやに かがみと 洋服かけ → 女の子が あるいてきて、かがみを のぞく「うーん」
 *   → 1まい目を きる(ぽん)。でも ちょっと ちがう → 2まい目に きがえる(ぽん)。まだ ちがう
 *   → 3まい目に きがえて、かがみの 中の 自分も にっこり → うれしくて くるっと まわる
 *   → ほね が ひかって、絵が うすくなり、字「姿」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { CLOTHES, Hearts, LOOKS, Person, personRig, Question, Room, Sigh, Sweat, turnAround, walk, type Expression, type Facing, type LimbAngles, type PersonPose } from '../sceneFigures'

const CHAR = '姿'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const WALK_END = 1.8
/** きがえる しゅんかん(ぽん と けむり) */
const CHANGES = [3.1, 4.8, 6.2] as const
/** くるっと まわる はじまり */
const SPIN = 6.7
const SPIN_STEP = 0.3
const SPIN_END = SPIN + SPIN_STEP * 4
const INK = 8.5
const DONE = 11.3
const DURATION = 12

const FLOOR = 96
const GIRL_X = 38
const GIRL_HEIGHT = 44

/** きがえの ふく(1まい目〜3まい目)。洋服かけの ふくと 同じ色 */
const OUTFITS = [CLOTHES.red, CLOTHES.yellow, CLOTHES.purple] as const
/** 洋服かけの ふくの x(3まい) */
const RACK_X = [16, 32, 48] as const
const RACK_Y = 15

/** かがみ の わく(ガラスは そのうち がわ) */
const MIRROR = { x: 62, y: 22, w: 36, h: 72 } as const
const GLASS_ID = 'k59ff-glass'

/** いま 何まい目の ふくを きているか(0 = ふだんぎ)。ぽん の とちゅうで かわる */
function outfitCount(t: number): number {
  return CHANGES.filter((c) => t >= c + 0.12).length
}

/** 洋服かけ の ふく 1まい。きている ふくは かけから なくなる */
function Hanging({ t, i }: { readonly t: number; readonly i: number }) {
  const cx = RACK_X[i]
  const worn = outfitCount(t) === i + 1
  const sway = wave(t + i, 3) * 1.2
  return (
    <Layer rotate={sway} origin={[cx, RACK_Y]}>
      <path d={`M${cx} ${RACK_Y} v2.2 M${cx - 5.4} 21.6 L${cx} 17.4 L${cx + 5.4} 21.6`} fill="none" stroke="#9aa3ad" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      {!worn && (
        <path
          d={`M${cx - 4.6} 21 L${cx - 9.6} 24.6 L${cx - 7.4} 28 L${cx - 5.4} 26.4 L${cx - 5.4} 34 Q${cx} 35.4 ${cx + 5.4} 34 L${cx + 5.4} 26.4 L${cx + 7.4} 28 L${cx + 9.6} 24.6 L${cx + 4.6} 21 Q${cx} 23.6 ${cx - 4.6} 21 Z`}
          fill={OUTFITS[i].top}
          stroke="#00000022"
          strokeWidth="0.4"
          strokeLinejoin="round"
        />
      )}
    </Layer>
  )
}

/** 洋服かけ。かべに とめた さお に ふくが 3まい ならぶ(次 = つぎつぎ) */
function Rack({ t }: SceneProps) {
  const appear = span(t, 0.1, 0.6, easeOut)
  return (
    <Layer scale={Math.max(0, appear)} origin={[33, RACK_Y]}>
      <path d={`M6 ${RACK_Y} H60`} stroke="#b9bec6" strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M7 ${RACK_Y} v-0.1 M59 ${RACK_Y} v-0.1`} stroke="#8e949c" strokeWidth="3" strokeLinecap="round" />
      {RACK_X.map((_, i) => (
        <Hanging key={i} t={t} i={i} />
      ))}
    </Layer>
  )
}

/** 女の子の かっこう。みぎむき(かがみの ほうを 向く)。さいごの まわる とき だけ むきが かわる */
type GirlState = {
  readonly pose: PersonPose
  readonly facing: Facing
  readonly squash: number
  readonly face: Expression
  readonly x: number
  readonly hair: number
}

function girlAt(t: number): GirlState {
  const w = walk(t, { from: -14, to: GIRL_X, start: WALK_START, end: WALK_END, build: 'child', height: GIRL_HEIGHT })
  const phase = t < WALK_END ? 'walk' : t < SPIN ? 'look' : t < SPIN_END ? 'spin' : 'proud'
  // かがみを のぞいて あたまを かしげる。うで は ふくの すそを つまむ
  const tilt = Math.sin(t * 2.4) * 3
  const lookArm: LimbAngles = { swing: 24 + wave(t, 1.6) * 6, bend: 52 }
  const raise = span(t, SPIN - 0.25, SPIN, easeOut)
  const settle = span(t, SPIN_END, SPIN_END + 0.35, easeInOut)
  const armsOut = (k: number) => ({ swing: 8 + (64 - 8) * k, bend: 8 + 4 * k })
  const spinPose: PersonPose = { leftArm: armsOut(raise * (1 - settle)), rightArm: armsOut(raise * (1 - settle)), torso: 0, head: 0 }
  const lookPose: PersonPose = { leftArm: lookArm, rightArm: { swing: 4, bend: 8 }, torso: 2, head: tilt }
  const proudPose: PersonPose = { leftArm: { swing: 10 + wave(t, 1.4) * 4, bend: 20 }, rightArm: { swing: 6, bend: 12 }, torso: -2, head: -3 }
  const pose = phase === 'walk' ? w.pose : phase === 'look' ? lookPose : phase === 'spin' ? spinPose : proudPose
  const face = faceAt(t)
  // くるっと: みぎ → 正面 → ひだり → うしろ → みぎ
  const turns: readonly (readonly [Facing, Facing])[] = [
    ['right', 'front'],
    ['front', 'left'],
    ['left', 'back'],
    ['back', 'right'],
  ]
  const turn =
    t >= SPIN && t < SPIN_END
      ? (() => {
          const i = Math.min(3, Math.floor((t - SPIN) / SPIN_STEP))
          return turnAround(t, SPIN + i * SPIN_STEP, turns[i][0], turns[i][1], SPIN_STEP)
        })()
      : { facing: 'right' as Facing, squash: 1 }
  return { pose, facing: turn.facing, squash: turn.squash, face, x: t < WALK_END ? w.x : GIRL_X, hair: wave(t, 0.36) * 14 * during(t, SPIN, SPIN_END + 0.3, 0.1) }
}

/** 気持ち: ふだんぎ・1まい目・2まい目 は「うーん」、3まい目 から にっこり */
function faceAt(t: number): Expression {
  if (t < WALK_END) return 'normal'
  const n = outfitCount(t)
  if (n < 3) return n === 0 ? 'worried' : 'sad'
  return t < SPIN_END ? 'joy' : 'smile'
}

/** ぽん と けむり。きがえの しゅんかん に からだを つつむ */
function Puff({ t, cx, cy }: { readonly t: number; readonly cx: number; readonly cy: number }) {
  return (
    <>
      {CHANGES.map((c) => {
        const p = span(t, c, c + 0.55, easeOut)
        if (p <= 0 || p >= 1) return null
        const grow = Math.max(0, 1 - p)
        return (
          <g key={c} opacity={Math.min(1, grow * 1.6)}>
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2 + 0.4
              const r = 4 + p * 13
              return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r * 1.1} r={Math.max(0, (i % 2 === 0 ? 5 : 3.6) * (0.5 + grow * 0.6))} fill={i % 3 === 0 ? '#ffffff' : '#fff3c9'} />
            })}
          </g>
        )
      })}
    </>
  )
}

/** かがみ。ガラスの 中に、うつった 自分(正面)が いる */
function Mirror({ t, g, look }: { readonly t: number; readonly g: GirlState; readonly look: typeof LOOKS.girl }) {
  const appear = span(t, 0, 0.55, backOut)
  const { x, y, w, h } = MIRROR
  const gx = x + 3
  const gw = w - 6
  const shine = span(t % 4, 0, 1.2, easeInOut)
  const reflectPose: PersonPose = g.facing === 'right' ? { ...g.pose, head: 0 } : g.pose
  return (
    <Layer scale={Math.max(0, appear)} origin={[x + w / 2, FLOOR]}>
      {/* あし(かがみ が たおれない ように) */}
      <path d={`M${x + 6} ${y + h} l-3 2.6 h8 z M${x + w - 6} ${y + h} l3 2.6 h-8 z`} fill="#8c5b3c" />
      <rect x={x} y={y} width={w} height={h} rx="5" fill="#c99a62" />
      <rect x={x + 1.2} y={y + 1.2} width={w - 2.4} height="2.4" rx="1.2" fill="#e6c48f" />
      <clipPath id={GLASS_ID}>
        <rect x={gx} y={y + 3} width={gw} height={h - 6} rx="3" />
      </clipPath>
      <rect x={gx} y={y + 3} width={gw} height={h - 6} rx="3" fill="#dff1fb" />
      <g clipPath={`url(#${GLASS_ID})`}>
        <rect x={gx} y={y + 40} width={gw} height="30" fill="#c9e5f5" />
        {t >= WALK_END - 0.4 && (
          <Person x={x + w / 2} y={y + h - 4} facing="front" build="child" height={GIRL_HEIGHT - 4} look={outfitLook(t, look)} face={g.face} pose={reflectPose} hairSway={g.hair} />
        )}
        {/* きらっと ひかる すじ */}
        <path d={`M${gx + 4 + shine * 26} ${y + 3} l-8 ${h - 6}`} stroke="#ffffff" strokeWidth="3" opacity={0.35 * Math.sin(shine * Math.PI)} />
      </g>
    </Layer>
  )
}

/** いま きている ふくの 見た目 */
function outfitLook(t: number, base: typeof LOOKS.girl) {
  const n = outfitCount(t)
  return n === 0 ? base : { ...base, top: OUTFITS[n - 1].top, bottom: OUTFITS[n - 1].bottom }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const g = girlAt(t)
  const look = outfitLook(t, LOOKS.girl)
  const props = { x: g.x, y: FLOOR, build: 'child', height: GIRL_HEIGHT, facing: g.facing, squash: g.squash, pose: g.pose, look, face: g.face, hairSway: g.hair } as const
  const rig = personRig({ ...props, facing: 'right' })
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const thinking = during(t, WALK_END + 0.1, CHANGES[0] - 0.1, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={null} />
        <Rack t={t} />
        <Mirror t={t} g={g} look={LOOKS.girl} />
        <Layer opacity={span(t, WALK_START - 0.2, WALK_START + 0.1)}>
          <Person {...props} />
          <Question x={head[0] + 7} y={head[1] - 12} show={thinking} t={t} />
          <Sweat t={t} x={head[0] - 6} y={head[1] - 6} show={during(t, CHANGES[1] + 0.5, CHANGES[2] - 0.15, 0.2)} />
          <Sigh x={head[0] - 4} y={head[1] + 5} p={span(t, CHANGES[0] + 0.8, CHANGES[0] + 1.6, easeOut)} show={during(t, CHANGES[0] + 0.8, CHANGES[0] + 1.6, 0.2)} />
          <Hearts t={t} x={head[0] + 4} y={head[1] - 10} show={during(t, CHANGES[2] + 0.5, SPIN, 0.2) + during(t, SPIN_END + 0.3, INK - 0.1, 0.2)} />
          <Puff t={t} cx={g.x} cy={FLOOR - GIRL_HEIGHT * 0.45} />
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
    { at: 0, label: 'かがみと 洋服かけ', sound: 'pop' },
    { at: WALK_START, label: '女の子が あるいてくる' },
    { at: WALK_END, label: 'かがみを のぞく「うーん」' },
    { at: CHANGES[0], label: '1まい目に きがえる', sound: 'pop' },
    { at: CHANGES[1], label: '2まい目に きがえる', sound: 'pop' },
    { at: CHANGES[2], label: '3まい目で にっこり', sound: 'pop' },
    { at: SPIN, label: 'うれしくて くるり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '姿 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
