/*
 * 衆(しゅう): うんどうかい。お日さまの 下に、おうえんの 人が 大勢 あつまる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)      … お日さまの ひかり(すじ)
 *   2〜5画目       … お日さま(日の はこ)。ま中の たて線 2本は 字だけ の線
 *   6画目(一)      … お日さまの 下に はった 小ばた の ひも(うんどうかい の かざり)
 *   7・8画目       … 真ん中の 子の からだ と、かた から のびた うで
 *   9・10画目      … 左の 人の からだ と あし(左へ かたむく)
 *   11・12画目     … 右の 人の からだ と あし(右へ かたむく)
 *
 * ながれ
 *   うんどうかいの 日。雲で お日さまが かくれて、子が ひとり さびしそう
 *   → 雲が はれて お日さま! 子は びっくり、「おーい」と よぶ
 *   → 左と 右から 人が あるいて あつまり、子の よこで 手を あげて おうえん
 *   → みんな にこにこ。ほね が ひかって、絵が うすくなり、字「衆」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Cloud, CLOTHES, Clouds, Hearts, Hills, LOOKS, Meadow, mixLimb, PALETTE, Person, Sun, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '衆'

/** くぎり の時間(秒) */
const GIRL = 0.9
/** 雲が はれる */
const CLEAR = 2.2
/** 「おーい」と よぶ */
const CALL = 3.4
/** 人が あるきはじめる */
const COME = 3.6
/** みんな あつまって おうえん */
const CHEER = 5.6
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

const GROUND = 99
/** 真ん中の 子の x。からだ が 8画目に のる */
const GIRL_X = 54.6
const GIRL_HEIGHT = 44

/** お日さま。日の はこ(2〜5画目)の まんなか */
const SUN: readonly [number, number] = [56.5, 34]

/** 小ばた の ひも(6画目)の y と、ひも の 左右の はし */
const ROPE_Y = 45.4

/** お日さまを かくしている 雲。はれると 右へ ながれて きえる */
function CoverCloud({ t }: SceneProps) {
  const go = span(t, CLEAR, CLEAR + 1.3, easeInOut)
  if (go >= 1) return null
  return <Cloud x={46 + go * 66} y={34} size={3.3} color={PALETTE.cloudGray} opacity={1} />
}

/** うんどうかい の 小ばた。ひもに 三角の はたが ならぶ */
function Bunting({ t }: SceneProps) {
  const show = span(t, 0.2, 0.9, easeOut)
  if (show <= 0) return null
  const colors = ['#e8584f', '#ffd24a', '#4f9be0', '#55b86e']
  const flags = Array.from({ length: 11 }, (_, i) => 12 + i * 8.6)
  const sway = wave(t, 2.2) * 0.5
  return (
    <g opacity={show}>
      <path d={`M3 ${ROPE_Y - 1} Q54.5 ${ROPE_Y + 2.4} 106 ${ROPE_Y - 1}`} fill="none" stroke={PALETTE.barkDark} strokeWidth="0.8" strokeLinecap="round" />
      {flags.map((x, i) => {
        // ひも は まんなか が すこし たれる ので、はた も それに そろえる
        const top = ROPE_Y - 1 + 3.4 * (1 - ((x - 54.5) / 51.5) ** 2) * 0.75
        return <path key={x} d={`M${x - 2.6} ${top} L${x + 2.6 + sway} ${top} L${x + sway * 0.6} ${top + 5.6} Z`} fill={colors[i % colors.length]} />
      })}
    </g>
  )
}

/** 真ん中の 主役の 子。まえむき。さびしい → びっくり → 「おーい」→ ばんざい */
function Girl({ t }: SceneProps) {
  const pop = span(t, 0.3, GIRL + 0.3, backOut)
  if (pop <= 0) return null
  const face: Expression = t < CLEAR + 0.2 ? 'sad' : t < COME + 0.4 ? 'surprised' : 'joy'
  const raise = span(t, CALL, CALL + 0.5, easeOut)
  const cheer = span(t, CHEER, CHEER + 0.5, easeInOut)
  // 右うで(画面の 左): おーい で 上げて ふり、さいごは ばんざい
  const calling = { swing: 8 + 140 * raise, bend: -4 + 20 * raise + wave(t, 0.5) * 12 * raise * (1 - cheer) }
  const banzai = { swing: 160, bend: 12 + wave(t, 0.5) * 10 }
  const right = mixLimb(calling, banzai, cheer)
  const left = mixLimb({ swing: 8, bend: -5 }, banzai, cheer)
  const hop = Math.abs(wave(t - CHEER, 0.55)) * 2.4 * during(t, CHEER, DONE - 1.2, 0.2)
  const pose: PersonPose = { rightArm: right, leftArm: left, head: t < CLEAR ? 5 : 0 }
  return (
    <Layer scale={pop} origin={[GIRL_X, GROUND]}>
      <Person x={GIRL_X} y={GROUND} facing="front" build="child" height={GIRL_HEIGHT} look={LOOKS.girl} face={face} gaze={t < CLEAR ? Math.sin(t * 2.2) * 0.6 : 0} lift={hop} pose={pose} />
    </Layer>
  )
}

/** あつまってくる 人。左から 1人、右から 1人。ついたら 正面を むいて 手を あげる */
const CROWD = [
  { from: -16, to: 27, start: COME, arrive: COME + 1.7, walkFacing: 'right', look: { ...LOOKS.student, top: CLOTHES.red.top } },
  { from: 125, to: 82, start: COME + 0.2, arrive: COME + 1.9, walkFacing: 'left', look: { ...LOOKS.man, top: CLOTHES.green.top } },
] as const

function Crowd({ t }: SceneProps) {
  return (
    <>
      {CROWD.map((c, i) => {
        if (t < c.start) return null
        const height = i === 0 ? 50 : 52
        const step = walk(t, { from: c.from, to: c.to, start: c.start, end: c.arrive, build: 'teen', height, step: height * 0.4 })
        const turn = turnAround(t, c.arrive + 0.1, c.walkFacing, 'front')
        const arrived = t >= c.arrive + 0.1
        const up = span(t, CHEER - 0.4 + i * 0.2, CHEER + 0.2 + i * 0.2, easeOut)
        const wave1 = { swing: 150 + wave(t + i * 0.3, 0.5) * 12, bend: 10 + wave(t + i * 0.3, 0.5) * 12 }
        const wave2 = { swing: 150 - wave(t + i * 0.3, 0.5) * 12, bend: 10 - wave(t + i * 0.3, 0.5) * 12 }
        const hang = { swing: 6, bend: 8 }
        const pose: PersonPose = arrived ? { rightArm: mixLimb(hang, wave1, up), leftArm: mixLimb(hang, wave2, up) } : step.pose
        const hop = Math.abs(wave(t - CHEER - i * 0.2, 0.6)) * 1.8 * during(t, CHEER + 0.2, DONE - 1.2, 0.2)
        return <Person key={c.from} {...step} {...(arrived ? turn : {})} y={GROUND} look={c.look} face={arrived ? (up > 0 ? 'joy' : 'smile') : 'normal'} lift={arrived ? hop : 0} pose={pose} />
      })}
    </>
  )
}

/** おうえんの こえ。人の あたまの ななめ上に ひろがる すじ */
function Voice({ t, x, y, dir, delay }: { readonly t: number; readonly x: number; readonly y: number; readonly dir: number; readonly delay: number }) {
  const show = during(t, CHEER + delay, DONE - 1.0, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - CHEER + offset) % 1 + 1) % 1
        return <path key={offset} d={`M${x + dir * (6 + p * 5)} ${y - 5 - p * 1.4} Q${x + dir * (8 + p * 5)} ${y - 2.6} ${x + dir * (6 + p * 5)} ${y + 0.2 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** ひとりの あいだ、葉が 1まい ひらひら おちる(さびしさ を出す) */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 1.1, CLEAR + 1.0)
  if (p <= 0 || p >= 1) return null
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${86 + p * 4 + Math.sin(p * 9) * 4} ${50 + p * 46}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={SUN[0]} y={SUN[1]} r={8} />
        <Hills />
        <Clouds t={t} at={[[4, 10, 0.7], [92, 14, 0.6]]} speed={1} />
        <CoverCloud t={t} />
        <Meadow tufts={[4, 22, 44, 70, 90, 104]} />
        <Bunting t={t} />
        <FallingLeaf t={t} />
        <Crowd t={t} />
        <Girl t={t} />
        <Voice t={t} x={GIRL_X} y={GROUND - GIRL_HEIGHT + 4} dir={1} delay={0} />
        <Voice t={t} x={30} y={GROUND - 50 + 4} dir={-1} delay={0.2} />
        <Voice t={t} x={80} y={GROUND - 52 + 4} dir={1} delay={0.3} />
        <Hearts t={t} x={GIRL_X - 6} y={GROUND - GIRL_HEIGHT - 2} show={during(t, CHEER + 0.8, DONE - 1.0, 0.3)} />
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
    { at: 0, label: 'うんどうかい。小ばたが かかる', sound: 'pop' },
    { at: GIRL, label: '雲で お日さまが かくれて、子が さびしそう' },
    { at: CLEAR, label: '雲が はれて、お日さま!', sound: 'pop' },
    { at: CALL, label: '「おーい」と よぶ' },
    { at: COME, label: '左と 右から 人が あつまってくる' },
    { at: CHEER, label: 'お日さまの 下で、みんなで おうえん', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '衆 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
