/*
 * 疑(うたがう): つえを ついた たびびとが、わかれみちで たちどまり、「こっちで いいのかな?」と まよう。
 *
 * ほね(画と絵の対応)  ※ 部位は 分けない字。絵ぜんたい が 1つの 場面
 *   左がわ(1〜7画)  … 左の みち、たびびと の つえ と からだ
 *   右がわ(8〜14画) … 右の みち、道しるべ の ふたつの 板
 *   (字の 画に ぴったり 重ならなくても、だいたい 同じ 場所・同じ 向き で よい)
 *
 * ながれ
 *   みち が のびる → たびびとが つえを ついて、ごきげんで あるいてくる
 *   → わかれみち で はっと たちどまる(道しるべ は 板が 2まい、字は 読めない)
 *   → 右の みち、左の みち と 見くらべる → あせ が たらり
 *   → 手を あごに あてて「うーん、こっち で いいのかな?」と うたがう
 *   → ほね が ひかって、絵が うすくなり、字「疑」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Path, Person, personRig, Question, Sweat, Notice, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '疑'

/** くぎり の時間(秒) */
const WALK = 0.8
const STOP = 2.8
/** 左の みち を 見る / 右へ むきなおる / あごに 手を あてる */
const LOOK_LEFT = 3.9
const LOOK_BACK = 5.0
const THINK = 5.4
const INK = 7.0
const DONE = 10.4
const DURATION = 11.2

const GROUND = 92
const HEIGHT = 58
const STOP_X = 38
/** わかれみち の ねもと(道が ふたつに わかれる ところ) */
const FORK: readonly [number, number] = [62, 86]
/** つえ の 先 は、足もと より すこし まえ の 地面 に つく */
const STAFF_REACH = 9

/** みち。ひとつの 道が、おく で 左右に わかれる */
function Roads({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, easeOut)
  return (
    <Layer opacity={grow}>
      <Path near={[-8, 92, 4.2]} far={[FORK[0], FORK[1], 3.4]} bend={-1} />
      <Path near={[FORK[0], FORK[1], 3.4]} far={[34, 73, 1.1]} bend={-2} />
      <Path near={[FORK[0], FORK[1], 3.4]} far={[98, 72, 1.1]} bend={2} />
    </Layer>
  )
}

/** 道しるべ。板が 2まい(字は 書かない。どちらが どこへ 行くのか、わからない) */
function Signpost({ t }: SceneProps) {
  const pop = span(t, 0.4, 1.1, backOut)
  if (pop <= 0) return null
  const sway = wave(t, 4) * 0.6 * during(t, STOP, THINK + 1.2, 0.3)
  return (
    <Layer scale={pop} origin={[FORK[0] + 11, FORK[1] + 3]} rotate={sway}>
      <ellipse cx={FORK[0] + 11} cy={FORK[1] + 3.4} rx="5" ry="1.4" fill="#000000" opacity="0.1" />
      <rect x={FORK[0] + 10} y={FORK[1] - 19} width="2.4" height="22.4" rx="0.8" fill={PALETTE.bark} />
      {/* 右むき の 板 と 左むき の 板 */}
      <path d={`M${FORK[0] + 12.4} ${FORK[1] - 18.4} h8.4 l3 2.8 l-3 2.8 h-8.4 z`} fill="#e4bf86" stroke={PALETTE.barkDark} strokeWidth="0.5" strokeLinejoin="round" />
      <path d={`M${FORK[0] + 10} ${FORK[1] - 11.4} h-8.4 l-3 2.8 l3 2.8 h8.4 z`} fill="#e4bf86" stroke={PALETTE.barkDark} strokeWidth="0.5" strokeLinejoin="round" />
    </Layer>
  )
}

/** たびびと の 場所 と かっこう */
function travelerAt(t: number): Placement & { readonly face: 'smile' | 'surprised' | 'worried' | 'sad'; readonly dir: 1 | -1; readonly staffTip: readonly [number, number] } {
  const walking = walk(t, { from: -16, to: STOP_X, start: WALK, end: STOP, build: 'adult', height: HEIGHT, step: HEIGHT * 0.3, armSwing: 20 })
  const turned = t < LOOK_BACK ? turnAround(t, LOOK_LEFT, 'right', 'left') : turnAround(t, LOOK_BACK, 'left', 'right')
  const facing = t < STOP ? walking.facing : turned.facing
  const dir = facing === 'left' ? -1 : 1
  const squash = t < STOP ? 1 : turned.squash
  // つえ を もつ のは 右手。からだ の むき に あわせて、つえ の 先 は まえ の 地面 へ
  const staffTip: readonly [number, number] = [walking.x + dir * STAFF_REACH, GROUND]
  const grip = { swing: 24, bend: 14 }
  const base: PersonPose = { ...walking.pose, rightArm: grip }
  // たちどまった あと の しぐさ:「はっ」→ きょろきょろ → あごに 手 → うーん
  const look = span(t, STOP, STOP + 0.4, easeOut)
  const lookL = span(t, LOOK_LEFT, LOOK_LEFT + 0.3) * (1 - span(t, LOOK_BACK, LOOK_BACK + 0.3))
  const idle: PersonPose = { rightArm: grip, leftArm: { swing: 4, bend: 8 }, torso: look * 3 - lookL * 3, head: look * -6 + lookL * -3 }
  const placed: Placement = { ...walking, facing, y: GROUND, pose: t < STOP ? base : idle }
  const chinHand = span(t, THINK, THINK + 0.6, easeInOut)
  const head = personRig(placed).world.head
  const chin: readonly [number, number] = [head[0] + 2.2, head[1] + 4.2]
  const thinking: PersonPose = { ...idle, leftArm: mixLimb({ swing: 4, bend: 8 }, { to: chin }, chinHand), head: -8 * chinHand + wave(t, 2.4) * 2 * chinHand, torso: -2 * chinHand }
  const pose = t < THINK ? placed.pose : thinking
  const face = t < STOP ? 'smile' : t < STOP + 0.9 ? 'surprised' : t < THINK + 0.6 ? 'worried' : 'sad'
  return { ...placed, ...(t < STOP ? {} : { squash }), pose, face, dir, staffTip }
}

/** ごきげん な とき の 小鳥。道しるべ の 上で ようすを 見て、さいごに ぱっと とびたつ */
function Watcher({ t }: SceneProps) {
  if (t < 1.1) return null
  const flee = span(t, THINK + 0.6, THINK + 1.6, easeOut)
  const x = FORK[0] + 11 + flee * 30
  const y = FORK[1] - 21 - flee * 16 - Math.sin(flee * Math.PI) * 4
  return <Bird x={x} y={y} t={t} flying={flee > 0 && flee < 1} facing={flee > 0 ? 'right' : 'left'} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const { dir, staffTip, face, ...place } = travelerAt(t)
  const rig = personRig(place)
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Roads t={t} />
        <Signpost t={t} />
        <Watcher t={t} />
        <Layer opacity={span(t, WALK - 0.2, WALK + 0.1)}>
          <Person {...place} look={LOOKS.man} face={face} tools={{ right: { kind: 'stick', tip: staffTip } }} />
          <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, STOP, STOP + 0.7, 0.15)} dir={dir} />
          <Sweat t={t} x={head[0] - dir * 6} y={head[1] - 4} show={during(t, LOOK_LEFT + 0.6, THINK + 1.2, 0.3)} dir={-dir} />
          <Question x={head[0] + 7} y={head[1] - 11} t={t} size={10} show={mix(t, THINK + 0.4, THINK + 0.9, 0, 1, backOut) * span(t, THINK + 0.3, THINK + 0.5)} />
        </Layer>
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
    { at: 0, label: 'みち が のびる', sound: 'pop' },
    { at: WALK, label: 'つえを ついた たびびとが あるいてくる' },
    { at: STOP, label: 'わかれみち で はっと たちどまる', sound: 'pop' },
    { at: LOOK_LEFT, label: '右の みち、左の みち と 見くらべる' },
    { at: THINK, label: '「こっちで いいのかな?」と うたがう', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '疑 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
