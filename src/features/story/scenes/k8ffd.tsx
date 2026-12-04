/*
 * 追(おう): なかよしの みんなが みちを かけていく。おいて いかれた 子が、はしって おいかける。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(𠂤・なかま) … みちの さきに あつまった なかまの みんな(右の はんぶん)
 *                          (字の 画は ぜんぶ <Ink> が書く。絵の 子たちは 字の 右がわに ならぶ)
 *   7〜9画目(⻌・みち)   … おいかける 子が はしる みち(左から 下へ、のびる 地面)
 *
 * ながれ
 *   なかまの 3人が わらいながら みちを かけていく → 1人 のこされた 子が「あれ?」と こまり顔
 *   → ぐっと 力を 入れて、むちゅうで はしって おいかける(あせが とぶ)
 *   → なかまが ふりむいて「おーい」と 手を ふる → 子が おいついて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「追」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, LOOKS, mixLimb, Person, run, Sweat, turnAround, type Expression } from '../sceneFigures'

const CHAR = '追'

/** くぎり の時間(秒) */
const FRIENDS_GO = 0.5
const FRIENDS_STOP = 2.9
/** 子が「あれ?」と きづく */
const NOTICE = 1.9
/** 子が はしりだす */
const CHASE = 2.8
const CATCH = 5.3
/** なかまが ふりむく(子が おいつく すこし まえ) */
const TURN = 4.2
const INK = 6.3
const DONE = 9.5
const DURATION = 10.2

const GROUND = 96
const CHILD_HEIGHT = 44
const FRIEND_HEIGHT = 41

/** のこされた 子が はじめに たっている x / おいついた x */
const KID_START = 14
const KID_END = 54

/** なかまの 3人。ゆっくり はしる 人が てまえ(y が 大きい)。おいこさない ように ゴールを ずらす */
const FRIENDS = [
  { goal: 100, from: 44, y: 94.6, start: FRIENDS_GO, look: { ...LOOKS.boy, top: CLOTHES.yellow.top } },
  { goal: 86, from: 36, y: 96, start: FRIENDS_GO + 0.15, look: { ...LOOKS.girl, top: CLOTHES.green.top } },
  { goal: 72, from: 28, y: 97.4, start: FRIENDS_GO + 0.3, look: { ...LOOKS.boy, top: CLOTHES.purple.top } },
] as const

/** 手を ふって「おいで」 */
function beckon(t: number) {
  const up = span(t, TURN, TURN + 0.4, easeOut)
  // ひだりむき なので、てまえは みぎうで。1本だけ あげて ふる
  return { rightArm: { swing: 120 * up, bend: 35 * up + wave(t, 0.5) * 14 * up } }
}

/** みちを かけていく なかま。はしりおわったら、ふりむいて 手を ふる */
function Friends({ t }: SceneProps) {
  return (
    <>
      {FRIENDS.map((f) => {
        const r = run(t, { from: f.from, to: f.goal, start: f.start, end: FRIENDS_STOP + (f.goal - 72) * 0.01, build: 'child', height: FRIEND_HEIGHT })
        const arrived = t >= FRIENDS_STOP + 0.2
        const turn = arrived ? turnAround(t, TURN, 'right', 'left') : {}
        const face: Expression = t < TURN ? 'smile' : 'joy'
        const pose = arrived ? beckon(t) : r.pose
        return <Person key={f.goal} {...r} {...turn} y={f.y} look={f.look} face={face} pose={pose} />
      })}
    </>
  )
}

/** 主役の 子。のこされて こまる → ぐっと はしる → おいついて 大よろこび */
function Kid({ t }: SceneProps) {
  const r = run(t, { from: KID_START, to: KID_END, start: CHASE, end: CATCH, build: 'child', height: CHILD_HEIGHT })
  const face: Expression = t < NOTICE ? 'normal' : t < CHASE ? 'worried' : t < CATCH ? 'strain' : 'joy'
  const arrived = span(t, CATCH, CATCH + 0.35)
  const cheer = mixLimb({ swing: 6, bend: 8 }, { swing: 135, bend: 30 }, easeInOut(arrived))
  // おいついたら ぴょんぴょん はねる
  const hop = Math.abs(wave(t - CATCH, 0.5)) * 2.6 * during(t, CATCH + 0.2, INK - 0.1, 0.1)
  const waiting = t < CHASE
  // こまっている ときは うでを たらし、うつむき かげん
  const pose = waiting ? { leftArm: { swing: 6, bend: 8 }, rightArm: { swing: 6, bend: 8 }, head: t < NOTICE ? 0 : 8 } : r.moving ? r.pose : { leftArm: cheer, rightArm: cheer }
  return <Person {...r} y={GROUND} lift={r.lift + hop} look={{ ...LOOKS.girl, top: CLOTHES.red.top }} face={face} pose={pose} gaze={waiting && t >= NOTICE ? 0 : undefined} />
}

/** はしる 子の せなかに とぶ あせ */
function KidSweat({ t }: SceneProps) {
  const r = run(t, { from: KID_START, to: KID_END, start: CHASE, end: CATCH, build: 'child', height: CHILD_HEIGHT })
  return <Sweat t={t} x={r.x - 7} y={GROUND - 40} show={during(t, CHASE + 0.4, CATCH - 0.1, 0.2)} />
}

/** はしる 子の うしろに 上がる ほこり(2つ) */
function DustPuffs({ t }: SceneProps) {
  const go = during(t, CHASE + 0.2, CATCH, 0.2)
  if (go <= 0) return null
  const x = mix(t, CHASE, CATCH, KID_START, KID_END, easeInOut)
  return (
    <g opacity={go * 0.55} fill="#e8dcc0">
      {[0, 0.5].map((offset) => {
        const p = ((t - CHASE + offset) % 1) / 1
        return <circle key={offset} cx={x - 6 - p * 6} cy={GROUND + 0.5 - p * 3} r={Math.max(0, 1 + p * 1.6)} opacity={1 - p} />
      })}
    </g>
  )
}

/** 「あれ?」と おもう ときの ?(ひらひら) の かわりに、こまった ため息 は 顔で見せる。なかま の こえ: ふりむいて「おーい」 */
function Voice({ t }: SceneProps) {
  const show = during(t, TURN + 0.1, CATCH + 0.2, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - TURN + offset) % 1) / 1
        return <path key={offset} d={`M${69 - p * 7} ${52 - p * 1.2} Q${67 - p * 7} 54.6 ${69 - p * 7} ${57.2 + p * 1.2}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** ちいさな にぎやかし: 小鳥が とんでいく */
function Flyer({ t }: SceneProps) {
  const p = span(t, 1.2, 5.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 124} y={16 - Math.sin(p * Math.PI) * 5} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flyer t={t} />
        <Friends t={t} />
        <DustPuffs t={t} />
        <Kid t={t} />
        <KidSweat t={t} />
        <Voice t={t} />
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
    { at: 0, label: 'みんなが みちを かけていく', sound: 'pop' },
    { at: NOTICE, label: 'のこされた 子が こまる' },
    { at: CHASE, label: 'ぐっと はしって おいかける', sound: 'pop' },
    { at: TURN, label: 'なかまが ふりむいて 手を ふる' },
    { at: CATCH, label: 'おいついて 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '追 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
