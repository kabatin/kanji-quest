/*
 * 従(したがう): えんそくの みち。先生の うしろに ついて あるく。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 先生が もつ はたの さきの ひらひら(はた は ぼうの うえ)
 *   2画目(ノ)  … 先生が もつ はたの ぼう(うでを まえに のばして ななめに もつ)
 *   3画目(丨)  … 先生の どう と あし(みちの さきを あるく)
 *   4・5画目   … 子どもたちの あたま の あたり(うしろに つづく ふたり)
 *   6〜10画目  … 先生の うしろに ならんで ついていく 子どもたち
 *   (絵の 線は 「だいたい 同じ 場所・同じ 向き」。字の 画は <Ink> が 書く)
 *
 * ながれ
 *   先生が はたを もって あるきだす → 子どもが うしろに ならんで ついていく
 *   → いちばん うしろの 女の子は ちょうちょに むちゅう
 *   → 「はっ」と 気づくと 先生が とおくに! しんぱいして はしって おいかける
 *   → おいついて ほっと にっこり → みんなで ならんで あるく
 *   → ほね が ひかって、絵が うすくなり、字「従」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, LOOKS, Notice, Path, Person, run, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '従'

/** くぎり の時間(秒) */
const GO = 0.6
/** 女の子が ちょうちょに 気づく / 先生が とおいのに 気づく */
const NOTICE = 2.9
const CHASE = 3.3
const CAUGHT = 4.5
/** 2回目の あるき(みんなで ならんで) */
const LEG2 = 4.7
const LEG2_END = 6.2
const INK = 6.6
const DONE = 9.6
const DURATION = 10.3

const GROUND = 96

/** 先生が 字の どう の 場所(3画目)で とまる */
const TEACHER_X = 25
const TEACHER_HEIGHT = 58
const KID_HEIGHT = 44
/** 先生の 手 は こし より 12 ほど まえ(左)、はた の ぼう は ななめ うしろ うえ へ */
const HAND_AHEAD = 12.5
const HAND_Y = 62
const POLE_RISE: readonly [number, number] = [21.8, -30]

const TEACHER_LOOK = { ...LOOKS.woman }
const BOY_LOOK = { ...LOOKS.boy, hat: 'school' } as const
const GIRL_LOOK = { ...LOOKS.girl }

type Walker = ReturnType<typeof walk>

/** 先生。はたの ぼう を まえ(左)の 手で もって、ぼうは ななめ うしろ うえへ */
function Teacher({ t }: SceneProps) {
  const w1 = walk(t, { from: 56, to: 37, start: GO, end: CHASE, build: 'adult', height: TEACHER_HEIGHT, armSwing: 20 })
  const w2 = walk(t, { from: 37, to: TEACHER_X, start: LEG2, end: LEG2_END, build: 'adult', height: TEACHER_HEIGHT, armSwing: 20 })
  const w: Walker = t < LEG2 ? w1 : w2
  const hand: readonly [number, number] = [w.x - HAND_AHEAD, HAND_Y]
  const tip: readonly [number, number] = [hand[0] + POLE_RISE[0], hand[1] + POLE_RISE[1]]
  const pose: PersonPose = { ...w.pose, rightArm: { to: hand }, torso: 2 }
  return (
    <>
      <Person {...w} y={GROUND} look={TEACHER_LOOK} face="smile" pose={pose} tools={{ right: { kind: 'stick', tip } }} />
      {/* はた: ぼうの さきから、あるく むき の うしろへ ひらひら */}
      <Flag x={tip[0]} y={tip[1]} t={t} />
    </>
  )
}

/** はた。かぜ(あるく いきおい)で うしろ(右)へ なびく */
function Flag({ x, y, t }: { readonly x: number; readonly y: number; readonly t: number }) {
  const flutter = wave(t, 0.5) * 1.4
  return (
    <g>
      <path d={`M${x} ${y + 0.4} Q${x + 5} ${y - 0.6 + flutter} ${x + 10.5} ${y + 1.4 + flutter} Q${x + 5.5} ${y + 3.4 + flutter * 0.6} ${x + 0.2} ${y + 6.4} Z`} fill="#ef6a5c" />
      <circle cx={x} cy={y} r="1" fill="#d9a441" />
    </g>
  )
}

/** はた を もつ 先生の まえに ある みち は、ぜんぶ 同じ すぐな 道。ちょうちょ は 女の子の 目の まえを ひらひら */
function Flutter({ t }: SceneProps) {
  // とびはじめは 女の子の 目の まえ。気づいた あと うえへ にげる
  const away = span(t, NOTICE, NOTICE + 1.6, easeOut)
  const x = 83 + wave(t, 2.4) * 4 + away * 14
  const y = 46 + wave(t, 1.7, 0.3) * 3 - away * 30
  if (y < -4) return null
  return <Butterfly x={x} y={y} t={t} />
}

/** 子ども(男の子)。先生の すぐ うしろを ついていく */
function Boy({ t }: SceneProps) {
  const w1 = walk(t, { from: 72, to: 62, start: GO + 0.3, end: CHASE + 0.1, build: 'child', height: KID_HEIGHT })
  const w2 = walk(t, { from: 62, to: 50, start: LEG2 + 0.1, end: LEG2_END, build: 'child', height: KID_HEIGHT })
  const w: Walker = t < LEG2 ? w1 : w2
  const face: Expression = t > CAUGHT - 0.2 ? 'joy' : 'smile'
  return <Person {...w} y={GROUND} look={BOY_LOOK} face={face} pack="randoseru" />
}

/** 主役の 女の子。ちょうちょに むちゅう → はっ → あわてて はしる → おいついて ほっ */
function Girl({ t }: SceneProps) {
  const dash = run(t, { from: 94, to: 84, start: CHASE, end: CAUGHT - 0.2, build: 'child', height: KID_HEIGHT })
  const w2 = walk(t, { from: 84, to: 74, start: LEG2 + 0.2, end: LEG2_END, build: 'child', height: KID_HEIGHT })
  const standing = t < CHASE
  const base = t < LEG2 ? dash : w2
  const mood = t < NOTICE ? 0 : t < CHASE ? 1 : 2
  const face: Expression = t > CAUGHT - 0.1 ? 'joy' : mood === 0 ? 'smile' : mood === 1 ? 'surprised' : 'worried'
  // むちゅうの ときは あたまを あげて、ちょうちょ(まえ うえ)を 見る。ぼうぜんと して いる 間は 手を うしろ
  const look = t < NOTICE ? { head: -9 - wave(t, 1.7, 0.3) * 3, torso: -1 } : {}
  const pose: PersonPose = standing ? { ...look } : { ...base.pose }
  const mate: Walker = standing ? ({ ...dash, x: 94, facing: 'left' } as Walker) : base
  const lift = 'lift' in mate && typeof mate.lift === 'number' ? mate.lift : 0
  const hop = t >= CAUGHT - 0.1 && t < LEG2 ? Math.abs(wave(t - CAUGHT, 0.4)) * 1.8 : 0
  return (
    <>
      <Person {...mate} y={GROUND} look={GIRL_LOOK} face={face} pose={pose} pack="randoseru" lift={lift + hop} gaze={0} gazeY={t < NOTICE ? -1 : 0} />
      <Notice x={mate.x - 7} y={GROUND - KID_HEIGHT - 6} r={4.2} show={during(t, NOTICE, CHASE + 0.1, 0.12)} />
      <Sweat t={t} x={mate.x + 6} y={GROUND - KID_HEIGHT - 2} show={during(t, CHASE + 0.1, CAUGHT, 0.2)} />
    </>
  )
}

/** みち ぞい の 花(ほね には 関係しない かざり) */
function RoadFlowers({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  return (
    <>
      <Flower x={8} y={99} grow={grow} sway={wave(t, 2.6)} />
      <Flower x={46} y={100} grow={grow} sway={wave(t, 2.9, 0.3)} color="#f2c94c" />
      <Flower x={97} y={100.5} grow={grow} sway={wave(t, 3.1, 0.6)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* えんそく の みち。横に ずっと つづく */}
        <Path near={[-4, 98, 4.2]} far={[113, 98, 4.2]} />
        <RoadFlowers t={t} />
        <Layer opacity={span(t, 0.1, 0.4)}>
          <Flutter t={t} />
          <Teacher t={t} />
          <Boy t={t} />
          <Girl t={t} />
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
    { at: 0, label: 'えんそく の みち', sound: 'pop' },
    { at: GO, label: '先生が はたを もって あるきだす。子どもが ついていく' },
    { at: NOTICE, label: '女の子は ちょうちょに むちゅう。はっ!', sound: 'pop' },
    { at: CHASE, label: 'あわてて はしって おいかける' },
    { at: CAUGHT, label: 'おいついて ほっ。みんなで ならんで あるく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '従 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
