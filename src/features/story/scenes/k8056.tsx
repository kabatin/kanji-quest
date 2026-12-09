/*
 * 聖(せい): せの たかい ひとが、耳を すまして、とおくの 小さな 声を 聞きとる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(耳)    … 耳。せの たかい 人が 手を 耳に あてて、ぐっと 耳を すます ところ
 *   7〜9画目(口)    … 口。とおくの 子どもの 口から とどく 声
 *   10〜13画目(王)  … 王。地面に すっくと 立つ、せの たかい 人
 *   (人を 字の 大きさに のばすと 体が ゆがむので、重ならなくて よい。字は さいごに 画を 書く)
 *
 * ながれ
 *   野原。せの たかい 人が あるいてきて 立ちどまり、あたりを 見まわす(「?」)
 *   → とおくの 丘の 上から 小さな 子どもが 手を ふって 呼ぶ。声は 小さくて 耳まで とどかない
 *   → 人は 手を 耳に あて、あたまを かたむけて 耳を すます(声が 耳に あつまる)
 *   → 「あ!」 と わかって にっこり。手を ふりかえす
 *   → ほね が ひかって、絵が うすくなり、字「聖」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '聖'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 2.0
const LOOK_AROUND = 2.1
const CALL = 2.9
const NOTICE = 3.7
const CUP = 4.2
const HEAR = 5.9
const INK = 7.2
const DONE = 10.6
const DURATION = 11.6

const GROUND = 96
const HERO_X = 36
const HERO_HEIGHT = 58
/** とおくの 子ども(丘の 上。小さく 見える) */
const KID_X = 98
const KID_Y = 89
const KID_HEIGHT = 27
/** 耳(あたまの まんなか から 少し うしろ) */
const EAR_OFFSET: readonly [number, number] = [-3.4, 2.2]

/** 手を 耳に あてる うで(かたから 少し まえへ、ひじを ぐっと まげて 手を 耳の よこへ) */
const EAR_ARM: Limb = { swing: 100, bend: 105 }

const SOUND = '#f2a93b'

/** 子どもが 立つ 小さな 丘 */
function Knoll({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, backOut)
  return (
    <Layer scaleY={grow} origin={[100, 97]}>
      <ellipse cx="100" cy="96.5" rx="20" ry="7.5" fill={PALETTE.grass} />
      <ellipse cx="100" cy="95" rx="15" ry="5" fill={PALETTE.leafLight} opacity="0.7" />
    </Layer>
  )
}

/** 主役 の 場所と かっこう */
function heroAt(t: number): PersonProps {
  const w = walk(t, { from: -18, to: HERO_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: HERO_HEIGHT, armSwing: 16 })
  // あたまを かたむけて 耳を すます(まえ へ ぐっと)
  const lean = mix(t, CUP, CUP + 0.6, 0, 1, easeInOut) * (1 - span(t, HEAR + 0.3, HEAR + 0.8))
  const around = wave(t - LOOK_AROUND, 1.6) * during(t, LOOK_AROUND, CALL + 0.3, 0.2)
  const head = -around * 6 + lean * 9
  const torso = lean * 5
  const base = { ...w, y: GROUND, face: 'normal' as const, pose: { ...w.pose, torso, head } }
  const ear: Limb = EAR_ARM
  const idle: Limb = w.pose.leftArm ?? { swing: 3, bend: 8 }
  const cupped = mixLimb(idle, ear, span(t, CUP, CUP + 0.5, easeInOut))
  // 聞きとれたら、手を おろして ふりかえす
  const down = span(t, HEAR + 0.1, HEAR + 0.55, easeInOut)
  const leftArm = mixLimb(cupped, { swing: 6, bend: 10 }, down)
  const wave1: Limb = { swing: 145, bend: 20 + wave(t, 0.5) * 10 }
  const rightArm = mixLimb(w.pose.rightArm ?? { swing: 3, bend: 8 }, wave1, span(t, HEAR + 0.3, HEAR + 0.7, easeOut))
  const face = t >= HEAR ? 'joy' : t >= CUP + 0.3 ? 'strain' : t >= CALL ? 'worried' : 'normal'
  return { ...base, face, gaze: 0, pose: { ...base.pose, leftArm, rightArm } }
}

/** とおくの 子ども。丘から 手を ふって 呼ぶ(あたりが わかると 大よろこび) */
function kidAt(t: number): PersonProps {
  const appear = span(t, 0.9, 1.3)
  const calling = during(t, CALL, HEAR + 1.4, 0.1)
  const jump = Math.max(0, wave(t, 0.5)) * calling * 1.6
  const wave1: Limb = { swing: 150, bend: 22 + wave(t, 0.45) * 12 }
  return {
    x: KID_X,
    y: KID_Y,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'left',
    look: LOOKS.boy,
    face: t >= HEAR ? 'joy' : calling > 0 ? 'smile' : 'normal',
    lift: jump,
    opacity: appear,
    pose: { rightArm: mixLimb({ swing: 4, bend: 8 }, wave1, span(t, CALL - 0.2, CALL + 0.1)) },
  }
}

/** 子どもの 口から でる 声(小さな 弧が ひろがって、とおくで きえる) */
function Voice({ t }: SceneProps) {
  const calling = during(t, CALL, HEAR + 1.2, 0.1)
  if (calling <= 0) return null
  const mouth: readonly [number, number] = [KID_X - 5, KID_Y - KID_HEIGHT * 0.78]
  return (
    <>
      {[0, 0.33, 0.66].map((offset) => {
        const p = (((t - CALL) * 0.9 + offset) % 1 + 1) % 1
        const r = 2 + p * 16
        const a = 0.7
        const x = mouth[0] - r * Math.cos(a)
        const dy = r * Math.sin(a)
        return (
          <path
            key={offset}
            d={`M${x} ${mouth[1] - dy} A${r} ${r} 0 0 0 ${x} ${mouth[1] + dy}`}
            fill="none"
            stroke={SOUND}
            strokeWidth="1"
            strokeLinecap="round"
            opacity={calling * (1 - p) * 0.5}
          />
        )
      })}
    </>
  )
}

/** 耳に あつまる 声(耳を すますと、弧が 耳に すいこまれる) */
function Heard({ t, ear }: { readonly t: number; readonly ear: readonly [number, number] }) {
  const show = during(t, CUP + 0.4, HEAR + 0.3, 0.2)
  if (show <= 0) return null
  return (
    <>
      {[0, 0.33, 0.66].map((offset) => {
        const p = (((t - CUP) * 1.1 + offset) % 1 + 1) % 1
        const r = 15 - p * 6
        const a = 0.8
        const x = ear[0] + 2 + r * Math.cos(a)
        const dy = r * Math.sin(a)
        return (
          <path
            key={offset}
            d={`M${x} ${ear[1] - dy} A${r} ${r} 0 0 0 ${x} ${ear[1] + dy}`}
            fill="none"
            stroke={SOUND}
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity={show * Math.sin(p * Math.PI)}
          />
        )
      })}
    </>
  )
}

/** 小鳥: 野原の 上を とんでいく(にぎやかし) */
function Flyer({ t }: SceneProps) {
  const p = span(t, 1.5, 6.5)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 124} y={16 + Math.sin(p * 6) * 3} t={t} flying size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const hero = heroAt(t)
  const rig = personRig(hero)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Knoll t={t} />
        <Flyer t={t} />
        <Person {...kidAt(t)} />
        <Voice t={t} />
        <Heard t={t} ear={[head[0] + EAR_OFFSET[0], head[1] + EAR_OFFSET[1]]} />
        <Person {...hero} />
        <Question x={head[0] + headR + 3} y={head[1] - headR - 4} show={during(t, LOOK_AROUND + 0.2, CALL + 0.6, 0.2)} t={t} />
        <Notice x={head[0] + headR + 6} y={head[1] - headR - 5} r={4} show={during(t, NOTICE, HEAR + 0.2, 0.15)} dir={1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '野原に 丘が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'せの たかい 人が あるいてくる' },
    { at: CALL, label: 'とおくの 子どもが 呼ぶ' },
    { at: CUP, label: '手を 耳に あてて、耳を すます', sound: 'pop' },
    { at: HEAR, label: '声が 聞こえた! にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '聖 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
