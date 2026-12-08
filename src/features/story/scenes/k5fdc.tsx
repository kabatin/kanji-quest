/*
 * 応(おう): 体育館の 屋根の下で、つかれた ともだちを 心を こめて おうえんする。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … 屋根の てっぺんに 立てた はたの ポール
 *   2画目(一)  … 屋根の すぐ下を よこに わたる はり
 *   3画目(ノ)  … 体育館の 左がわの はしら(はしらは まっすぐ 立つので、字の ななめの 線とは だいたい 同じ 場所)
 *   4〜7画目   … 心。おうえんする子の まわり(こえと ハート)が あつまる ところ
 *
 * ながれ
 *   体育館が たつ → ともだちが はしってくる → つかれて 足が とまる(あせ)
 *   → 見ていた子が「がんばれー!」と 心を こめて さけぶ(こえ と ハート が とんでいく)
 *   → ハートを うけた ともだちが 元気に なって また はしりだす
 *   → ほね が ひかって、絵が うすくなり、字「応」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, PALETTE, Notice, Person, personRig, run, Sweat, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '応'

/** くぎり の時間(秒) */
const RUN_IN = 0.9
const STOP = 2.9
/** 見ていた子が さけぶ */
const CHEER = 4.1
const RECOVER = 5.2
const RUN_OUT = 5.9
const INK = 7.6
const DONE = 10.8
const DURATION = 11.6

const FLOOR_Y = 96
/** おうえんする子(まえむき) */
const FAN_X = 86
const FAN_Y = 94
const FAN_HEIGHT = 44
/** はしる子が つかれて とまる ばしょ */
const TIRED_X = 54
const RUNNER_HEIGHT = 40

/** 体育館: むこうの かべ・ゆか・はしら・屋根・はり・はた */
function Gym({ t }: SceneProps) {
  const build = span(t, 0, 0.5)
  const roofDrop = span(t, 0.1, 0.8, backOut)
  const flag = wave(t, 1.3) * 1.2
  return (
    <>
      <rect x="0" y="0" width="109" height="109" fill="#bfe6fa" opacity={build} />
      <g opacity={build}>
        <rect x="6" y="31" width="97" height="48" fill={PALETTE.wallRoom} />
        {/* かべの 高い まど */}
        {[14, 38, 62, 86].map((x) => (
          <rect key={x} x={x - 4} y="38" width="8" height="7" rx="1" fill="#dff1fb" />
        ))}
        {/* ゆか と ラインの わく */}
        <rect x="6" y="79" width="97" height="30" fill={PALETTE.floorWood} />
        <path d="M6 79 H103 M6 90 H103" stroke="#00000014" strokeWidth="0.8" />
        <path d="M55 79 V109" stroke="#ffffffaa" strokeWidth="1" />
        {/* 左右の ゴール(むこうの かべ に とりつけ) */}
        <path d="M40 50 v8 h8 v-8 Z" fill="#ffffff" stroke="#d96b4a" strokeWidth="0.8" opacity="0.9" />
      </g>
      {/* 3画目: 左はしの はしら */}
      <rect x="19.5" y="31" width="4.4" height="48" fill="#9aa4ad" opacity={build} />
      <rect x="100" y="31" width="4.4" height="48" fill="#9aa4ad" opacity={build} />
      <Layer y={-26 * (1 - roofDrop)} opacity={Math.min(1, roofDrop * 3)}>
        {/* 屋根(かわら 色の 三角) */}
        <path d="M2 31 L55 13.5 L107 31 Z" fill="#c45f4b" />
        <path d="M55 13.5 L107 31 L55 31 Z" fill="#a84c3b" />
        {/* 2画目: 屋根の 下を わたる はり */}
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={4} />
        {/* 1画目: てっぺんの はた の ポール と はた */}
        <Bone char={CHAR} n={1} color="#e9e4d8" width={2} />
        <path d={`M54.8 14.4 q${5 + flag} ${-1.4} ${10 + flag} 0.2 q${-2} 2.4 0 4.8 q${-5 - flag} -1.2 ${-10 - flag} 0 Z`} fill="#e8647a" />
      </Layer>
    </>
  )
}

/** はしる子の ばしょ・ポーズ・顔 */
function runnerAt(t: number): Placement & { readonly face: Expression; readonly pose: PersonPose } {
  const first = run(t, { from: -14, to: TIRED_X, start: RUN_IN, end: STOP, build: 'child', height: RUNNER_HEIGHT })
  const second = run(t, { from: TIRED_X, to: -16, start: RUN_OUT, end: RUN_OUT + 1.9, build: 'child', height: RUNNER_HEIGHT })
  const base = t < RUN_OUT ? first : second
  // つかれ: 立ちどまって、ひざに 手を ついて ぜえぜえ。ハートを うけると だんだん おきあがる
  const tired = span(t, STOP, STOP + 0.4) * (1 - span(t, RECOVER, RECOVER + 0.6, easeInOut))
  const puff = wave(t, 0.7) * tired
  const slumpArm = { swing: 36, bend: 12 }
  const hang = { swing: 4, bend: 8 }
  const pose: PersonPose = tired > 0 ? { ...base.pose, torso: (20 + puff * 3) * tired, head: 14 * tired, leftArm: mixLimb(base.pose.leftArm ?? hang, slumpArm, tired), rightArm: mixLimb(base.pose.rightArm ?? hang, slumpArm, tired) } : base.pose
  const face: Expression = t < STOP ? 'smile' : t < RECOVER ? 'sad' : 'joy'
  return { ...base, y: FLOOR_Y, pose, face }
}

/** おうえんする子の ポーズ: 見まもる → 口に 手を あてて すう → りょうてを あげて さけぶ */
function fanPose(t: number): { readonly pose: PersonPose; readonly face: Expression; readonly lift: number } {
  const worry = { leftArm: { swing: 14, bend: 70 }, rightArm: { swing: 14, bend: 70 } }
  const cup = { leftArm: { swing: 40, bend: 120 }, rightArm: { swing: 40, bend: 120 } }
  const shout = span(t, CHEER, CHEER + 0.45, backOut)
  const wave2 = wave(t, 0.5) * 10 * span(t, CHEER + 0.5, CHEER + 0.8)
  const up = { leftArm: { swing: 150 + wave2, bend: 12 }, rightArm: { swing: 150 - wave2, bend: 12 } }
  const prep = span(t, CHEER - 0.6, CHEER - 0.05, easeInOut)
  const rightArm = mixLimb(mixLimb(worry.rightArm, cup.rightArm, prep), up.rightArm, shout)
  const leftArm = mixLimb(mixLimb(worry.leftArm, cup.leftArm, prep), up.leftArm, shout)
  const hop = Math.abs(wave(t - CHEER, 0.6)) * 2.2 * during(t, CHEER + 0.3, RUN_OUT + 1.3, 0.2)
  const face: Expression = t < RUN_IN + 0.6 ? 'normal' : t < CHEER - 0.4 ? 'worried' : 'joy'
  return { pose: { rightArm, leftArm, head: -4 * prep + 3 * shout }, face, lift: hop }
}

/** さけぶ こえ: 口から ともだちの ほうへ ひろがる 3本の すじ */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, CHEER + 0.15, RECOVER + 0.6, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.3" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - CHEER + offset) % 1 + 1) % 1
        return <path key={offset} d={`M${x - 4 - p * 9} ${y - 3 - p * 1.6} Q${x - 6 - p * 9} ${y} ${x - 4 - p * 9} ${y + 3 + p * 1.6}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** 心を こめた ハート: 子の むねから ともだちの むねへ、ふわっと とんでいく */
function FlyingHearts({ t, from, to }: { readonly t: number; readonly from: readonly [number, number]; readonly to: readonly [number, number] }) {
  return (
    <>
      {[0, 0.45, 0.9].map((delay, i) => {
        const p = span(t, CHEER + 0.3 + delay, CHEER + 1.5 + delay, easeInOut)
        if (p <= 0 || p >= 1) return null
        const x = mix(p, 0, 1, from[0], to[0])
        const y = mix(p, 0, 1, from[1], to[1]) - Math.sin(p * Math.PI) * 12
        const size = 1.3 + i * 0.2 + Math.sin(p * Math.PI) * 0.5
        return <path key={delay} d="M0 2.4 C-4.4 -0.9 -2.4 -4.4 0 -2.1 C2.4 -4.4 4.4 -0.9 0 2.4 Z" fill={PALETTE.heart} opacity={Math.min(1, Math.sin(p * Math.PI) * 2)} transform={`translate(${x} ${y}) scale(${size})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const runner = runnerAt(t)
  const fan = fanPose(t)
  const fanProps = { x: FAN_X, y: FAN_Y, facing: 'front', build: 'child', height: FAN_HEIGHT, look: LOOKS.little, gaze: -0.9, ...fan } as const
  const fanRig = personRig({ ...fanProps })
  const runnerRig = personRig({ ...runner, build: 'child', height: RUNNER_HEIGHT })
  const [hx, hy] = fanRig.world.head
  const [rx, ry] = runnerRig.world.head
  const chest: readonly [number, number] = [FAN_X - 6, FAN_Y - 24]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Gym t={t} />
        {/* ひとり しずかに 見まもる子 */}
        <Layer opacity={span(t, 0.5, 0.9)}>
          <Person {...fanProps} />
        </Layer>
        <Person {...runner} build="child" height={RUNNER_HEIGHT} look={LOOKS.girl} />
        <Sweat t={t} x={rx - 5} y={ry - 4} show={during(t, STOP + 0.2, RECOVER + 0.2, 0.2)} />
        <Notice x={rx} y={ry} r={5} show={during(t, RECOVER - 0.1, RECOVER + 0.6, 0.15)} dir={-1} />
        <Voice t={t} x={hx} y={hy + 2} />
        <FlyingHearts t={t} from={chest} to={[runner.x ?? TIRED_X, FLOOR_Y - 17]} />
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
    { at: 0, label: '体育館が たつ', sound: 'pop' },
    { at: RUN_IN, label: 'ともだちが はしってくる' },
    { at: STOP, label: 'つかれて 足が とまる' },
    { at: CHEER, label: '心を こめて「がんばれー!」', sound: 'pop' },
    { at: RECOVER, label: 'げんきが 出て また はしりだす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '応 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
