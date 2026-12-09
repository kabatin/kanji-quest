/*
 * 秘(ひみつ): いねの かげで、ふたりで ゆびきり。かならず ないしょだよ。
 *
 * ほね(画と絵の対応)
 *   禾(いね)  1画目 … かたむいて たれた いねの ほ(金色)
 *             2・4・5画目 … いねの は
 *             3画目 … いねの くき
 *   必(かならず) 6画目 … 7画目の 上の ちいさな 点(おんなのこの ないしょばなし の 「ひそひそ」の ところ)
 *             7〜10画目 … ふたりの あいだの ゆびきり(ほね が ひかると、体と うでに 字が かさなる)
 *            (必 の 画は ふたりの 体に ななめに かさなる。人は ゆがめず、だいたい同じ場所で よしとする)
 *
 * ながれ
 *   いねが そだつ → ひみつを かかえた おんなのこが こまった かおで あるいてくる
 *   → ともだちに ひそひそ(ともだち は びっくり)→ ゆびきり(ふたりとも にっこり、ハート)
 *   → ほね が ひかって、絵が うすくなり、字「秘」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '秘'

/** くぎり の時間(秒) */
const WALK_START = 0.8
const WALK_END = 2.6
const WHISPER = 3.0
const SURPRISE = 3.4
const REACH = 4.4
const LINKED = 5.3
const INK = 7.4
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const HEIGHT = 44
/** ふたり の x(こし)。ゆびきり の 手 は まんなか */
const GIRL_X = 86
const BOY_X = 63
const PINKY: readonly [number, number] = [73.6, 69]

const RICE_STEM = '#6fb95a'
const RICE_LEAF = '#4fa04c'
const RICE_EAR = '#e5b93c'

/** いねの ほ・は・くき。くき から ほ が たれる */
function Rice({ t }: SceneProps) {
  const stem = span(t, 0, 0.6, backOut)
  const leaves = span(t, 0.3, 0.8, backOut)
  const ear = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <>
      <ellipse cx="34.2" cy="97.6" rx={11 * stem} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={stem} origin={[34.2, 96]}>
        <Bone char={CHAR} n={3} color={RICE_STEM} width={3.4} />
      </Layer>
      <Layer scale={leaves} origin={[34, 60]}>
        {[2, 4, 5].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={RICE_LEAF} width={2.6} />
        ))}
      </Layer>
      <Layer scale={ear} origin={[33, 27]} rotate={sway}>
        {/* くき の さき から ほ が たれる つなぎ目 */}
        <path d="M33 29 L33 24.5 Q34 22 35 20" fill="none" stroke={RICE_STEM} strokeWidth="3" strokeLinecap="round" />
        <Bone char={CHAR} n={1} color={RICE_EAR} width={4.2} />
      </Layer>
    </>
  )
}

/** おんなのこ: とおくから あるいてきて、ひそひそ はなし、ゆびきり */
function girlAt(t: number) {
  const w = walk(t, { from: 132, to: GIRL_X, start: WALK_START, end: WALK_END, build: 'child', height: HEIGHT, armSwing: 10 })
  const hang = { swing: 3, bend: 8 }
  const bow = span(t, WHISPER - 0.3, WHISPER + 0.3, easeInOut) * (1 - span(t, REACH - 0.3, REACH + 0.2))
  const reach = span(t, REACH, LINKED, easeInOut)
  const shake = t > LINKED ? wave(t - LINKED, 0.55) * 1.6 : 0
  const goal: readonly [number, number] = [PINKY[0], PINKY[1] + shake]
  const settled: PersonPose = { rightArm: mixLimb(hang, { to: goal }, reach), leftArm: hang, torso: bow * 3, head: bow * 2 }
  const pose = t < WALK_END ? { ...w.pose, torso: 4, head: 6 } : settled
  const face = t < LINKED - 0.3 ? 'worried' : 'smile'
  return { ...w, y: GROUND, pose, face } as const
}

/** ともだち: いね を みていて、ひそひそ に びっくりして、ゆびきり に こたえる */
function boyAt(t: number) {
  const turn = turnAround(t, WALK_END + 0.3, 'left', 'right')
  const hang = { swing: 3, bend: 8 }
  const reach = span(t, REACH + 0.25, LINKED, easeInOut)
  const shake = t > LINKED ? wave(t - LINKED, 0.55) * 1.6 : 0
  const goal: readonly [number, number] = [PINKY[0] + 0.4, PINKY[1] + shake]
  const listen = span(t, WHISPER, WHISPER + 0.4, easeOut) * (1 - span(t, REACH, REACH + 0.3))
  const pose: PersonPose = { leftArm: mixLimb(hang, { to: goal }, reach), rightArm: hang, torso: listen * 4, head: listen * 4 }
  const face = t < SURPRISE ? 'normal' : t < SURPRISE + 0.8 ? 'surprised' : t < LINKED - 0.3 ? 'normal' : 'smile'
  return { x: BOY_X, y: GROUND, build: 'child', height: HEIGHT, ...turn, pose, face } as const
}

/** ゆびきり の 小さな ゆび(2人 の 手の あいだ) */
function LinkedPinky({ t }: { readonly t: number }) {
  const show = span(t, LINKED - 0.15, LINKED + 0.1)
  if (show <= 0) return null
  const dy = t > LINKED ? wave(t - LINKED, 0.55) * 1.6 : 0
  return (
    <g opacity={show}>
      <ellipse cx={PINKY[0] + 0.2} cy={PINKY[1] + dy - 0.2} rx="1.7" ry="1.1" fill={PALETTE.skin} />
      <path d={`M${PINKY[0] - 0.9} ${PINKY[1] + dy - 1} q1.1 -1.3 2.2 0`} fill="none" stroke={PALETTE.skinShade ?? '#d9a77c'} strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** ひそひそ の 「…」 しるし(おんなのこ の くち の よこ) */
function Whisper({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, WHISPER, REACH - 0.2, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#9a8f86">
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x - i * 2.6} cy={y - Math.abs(wave(t + i * 0.2, 0.7)) * 0.8} r={0.8} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const girl = girlAt(t)
  const boy = boyAt(t)
  const girlHead = personRig(girl).world.head
  const boyHead = personRig(boy).world.head
  // ほね が ひかる ころ、ふたり が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.4) * Math.PI) * 0.05
  // とおくを とぶ 小鳥(にぎやかし)
  const fly = span(t, 0.9, 4.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Rice t={t} />
        {fly > 0 && fly < 1 && <Bird x={110 - fly * 120} y={14 + Math.sin(fly * 5) * 3} t={t} flying facing="left" />}
        <Layer opacity={span(t, 0.9, 1.1)}>
          <Person {...boy} look={LOOKS.boy} />
          <Person {...girl} look={LOOKS.girl} />
        </Layer>
        <Sweat t={t} x={girlHead[0] + 7} y={girlHead[1] - 6} show={during(t, WALK_START + 0.4, WHISPER + 0.6, 0.2)} />
        <Whisper t={t} x={girlHead[0] - 4} y={girlHead[1] - 9} />
        <Notice x={boyHead[0] + 2} y={boyHead[1] - 6} r={4} show={during(t, SURPRISE, SURPRISE + 0.8, 0.15)} dir={1} />
        <LinkedPinky t={t} />
        <Hearts t={t} x={PINKY[0]} y={PINKY[1] - 22} show={during(t, LINKED + 0.1, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'いねが そだつ', sound: 'pop' },
    { at: WALK_START, label: 'ひみつを かかえた こが あるいてくる' },
    { at: WHISPER, label: 'ともだちに ひそひそ' },
    { at: REACH, label: 'ゆびきり。かならず ないしょだよ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '秘 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
