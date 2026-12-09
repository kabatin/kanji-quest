/*
 * 諸(しょ): 先生が クラスの みんなに むかって 話す。「しょくん、よく きいて」。
 *
 * ほね(画と絵の対応)
 *   言(1〜7画目) … 左がわ。先生の 口から ひろがる 声(話している ところ)
 *   者(8〜15画目) … 右がわ。先生の 話を きく たくさんの 子どもたち(あたま・からだ が ならぶ)
 *   字の 左右の 位置と だいたい おなじ ばしょ・おなじ むき で 足りる(人の 形を ゆがめない)
 *
 * ながれ
 *   子どもたちが わいわい 走ってきて あつまる(うれしくて ぴょんぴょん)
 *   → 先生が こまった顔。手を 上げて「みなさん、きいて」と 話しはじめる(声が ひろがる)
 *   → 子どもたちが はっと して 先生を 見る。しずかに なって にっこり、ひとりは 手を 上げる
 *   → ほね が ひかって、絵が うすくなり、字「諸」が のこる
 *
 * 人は ぜんぶ Person。子どもの あるき は walk。先生と 子どもたち は 足もとの y で ByDepth に 並べる。
 */
import { during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, ByDepth, LOOKS, mixLimb, Notice, CLOTHES, PALETTE, Person, personRig, Sweat, walk, type PersonProps, type PersonPose } from '../sceneFigures'

const CHAR = '諸'

/** くぎり の時間(秒) */
const GATHER = 2.6
/** 子どもたち が わいわい している あいだ */
const NOISY_END = 4.0
const HAND_UP = 3.3
const SPEAK = 3.9
const SPEAK_END = 6.0
const LISTEN = 4.6
const KID_HAND = 5.2
const INK = 6.7
const DONE = 9.5
const DURATION = 10.3

const TEACHER_X = 23
const TEACHER_Y = 96
const TEACHER_HEIGHT = 58
const KID_HEIGHT = 44

interface KidSpec {
  readonly key: string
  readonly to: number
  readonly y: number
  readonly start: number
  readonly look: PersonProps['look']
  readonly build: 'child' | 'teen'
  readonly height: number
  /** ぴょんぴょん の ずれ(秒) */
  readonly phase: number
}

const KIDS: readonly KidSpec[] = [
  { key: 'kidA', to: 54, y: 98, start: 0.0, look: { ...LOOKS.boy, top: CLOTHES.red.top }, build: 'child', height: KID_HEIGHT, phase: 0 },
  { key: 'kidB', to: 64, y: 93, start: 0.3, look: LOOKS.girl, build: 'child', height: KID_HEIGHT, phase: 0.2 },
  { key: 'kidC', to: 78, y: 98, start: 0.6, look: LOOKS.studentGirl, build: 'teen', height: 50, phase: 0.35 },
  { key: 'kidD', to: 93, y: 93, start: 0.9, look: LOOKS.student, build: 'teen', height: 50, phase: 0.1 },
]

/** 子どもたち の ようす。走ってくる → ぴょんぴょん → はっと → しずかに にっこり */
function kidProps(t: number, k: KidSpec, index: number): PersonProps {
  const w = walk(t, { from: 125, to: k.to, start: k.start, end: GATHER - 0.1 + k.start * 0.25, build: k.build, height: k.height, step: k.height * 0.42, armSwing: 40 })
  const noisy = t >= GATHER && t < NOISY_END
  // 先生を 見て しずかに なる(かるく うなずく)
  const listen = span(t, LISTEN, LISTEN + 0.4)
  const nod = listen > 0 ? Math.max(0, wave(t - LISTEN, 1.6)) * 5 * (1 - span(t, KID_HAND + 1.2, KID_HAND + 1.6)) : 0
  const hop = noisy ? Math.abs(wave(t + k.phase, 0.7)) * 3.2 : 0
  const handUp = index === 1 ? span(t, KID_HAND, KID_HAND + 0.5, easeOut) : 0
  const hang = { swing: 0, bend: 6 }
  const raised = { to: [k.to - 10, 96 - k.height * 1.02] as const }
  const standing: PersonPose = { ...w.pose, rightArm: handUp > 0 ? mixLimb(hang, raised, handUp) : w.pose.rightArm, head: noisy ? wave(t + k.phase, 1.1) * 8 : nod }
  const face = t < GATHER ? 'smile' : noisy ? (wave(t + k.phase, 0.9) > 0 ? 'joy' : 'smile') : t < LISTEN ? 'surprised' : 'smile'
  return { ...w, look: k.look, y: k.y, lift: hop, pose: t < GATHER ? w.pose : standing, face }
}

/** 先生 の ようす。待つ → こまる → 手を 上げて 話す → にっこり */
function teacherProps(t: number): PersonProps {
  const talk = t >= SPEAK && t < SPEAK_END
  const mouth = talk && wave(t, 0.5) > -0.2
  const handUp = span(t, HAND_UP, HAND_UP + 0.4, easeOut) * (1 - span(t, SPEAK_END, SPEAK_END + 0.5))
  const hang = { swing: 0, bend: 6 }
  const pose: PersonPose = {
    leftArm: mixLimb(hang, { to: [TEACHER_X + 16, 54] }, handUp),
    rightArm: hang,
    head: talk ? -3 : 0,
  }
  const face = t < HAND_UP ? (t > GATHER ? 'worried' : 'normal') : talk ? (mouth ? 'joy' : 'smile') : 'smile'
  return { x: TEACHER_X, y: TEACHER_Y, build: 'adult', height: TEACHER_HEIGHT, facing: 'right', look: LOOKS.woman, face, pose }
}

/** 先生の 口から ひろがる 声(言の 場所: 左がわ) */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SPEAK, SPEAK_END, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f5a623" strokeWidth="1.4" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (((t - SPEAK) / 1.0 + offset) % 1 + 1) % 1
        const r = 3 + p * 11
        return <path key={offset} d={`M${x + r * 0.5} ${y - r * 0.8} Q${x + r * 1.1} ${y} ${x + r * 0.5} ${y + r * 0.8}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** あたまの 上を ぽんと とぶ 音符 の かわり の はしゃぎ(うれしい しるし) */
function Cheer({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, 1.6, NOISY_END, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.sun}>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + i * 10 - 10} cy={y - Math.abs(wave(t + i * 0.3, 0.8)) * 3} r={1.2} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const teacher = teacherProps(t)
  const head = personRig(teacher).world.head
  const mouth: readonly [number, number] = [head[0] + 6, head[1] + 2]
  const items = [
    { key: 'teacher', z: TEACHER_Y, node: <Person {...teacher} /> },
    ...KIDS.map((k, i) => ({ key: k.key, z: k.y, node: <Person {...kidProps(t, k, i)} /> })),
  ]
  const sweat = during(t, GATHER + 0.4, HAND_UP, 0.2)
  const notice = during(t, LISTEN - 0.1, LISTEN + 0.6, 0.15)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <ByDepth items={items} />
        <Sweat t={t} x={head[0] - 4} y={head[1] - 5} show={sweat} />
        <Voice t={t} x={mouth[0] + 2} y={mouth[1]} />
        <Cheer t={t} x={76} y={44} />
        <Notice x={72} y={50} r={3} show={notice} dir={-1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '子どもたちが あつまってくる', sound: 'pop' },
    { at: GATHER, label: 'わいわい。先生は こまった' },
    { at: SPEAK, label: '先生が みんなに「きいて」と 話す', sound: 'pop' },
    { at: LISTEN, label: 'みんなが しずかに きく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '諸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

