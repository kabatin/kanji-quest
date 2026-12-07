/*
 * 周(しゅう): こうていの トラックを ぐるっと 1しゅう はしって、もとの ところへ もどる。
 *
 * ほね(画と絵の対応)
 *   この字は 分けない 1つの絵。トラックを ひとまわり した ようすが、字の 外わく(1・2画目)と
 *   中の 形に ほんのり 重なる。(かたち を むりに 合わせず、絵の ただしさ を 先に した)
 *
 * ながれ
 *   トラックが ひろがる → スタートの せんで 子が よーいと かまえる
 *   → 走りだして 右へ ぬけていく → ぐるっと むこうがわを まわる(やじるしが のびる)
 *   → 左から もどってきて、スタートの せんで ぴたっと とまる → ばんざい!「1しゅう」
 *   → ほね が ひかって、絵が うすくなり、字「周」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, PALETTE, Person, posture, run, Sweat, turnAround, type Expression } from '../sceneFigures'

const CHAR = '周'

/** くぎり の時間(秒) */
const READY = 0.9
const GO = 1.7
const EXIT = 3.4
const ENTER = 4.4
const STOP = 6.0
const INK = 7.0
const DONE = 10.2
const DURATION = 10.8

/** スタートの せん の x と、てまえの コース の 地面 */
const START_X = 36
const NEAR_Y = 94.5
const HEIGHT = 40

/** むこうがわ の コース を まわる やじるし(左へ もどる 弧) */
const FAR_FROM: readonly [number, number] = [102, 60]
const FAR_CTRL: readonly [number, number] = [56, 46]
const FAR_TO: readonly [number, number] = [8, 60]

/** 2じ の ベジェ の 点 */
function farPoint(p: number): readonly [number, number] {
  const q = 1 - p
  return [q * q * FAR_FROM[0] + 2 * q * p * FAR_CTRL[0] + p * p * FAR_TO[0], q * q * FAR_FROM[1] + 2 * q * p * FAR_CTRL[1] + p * p * FAR_TO[1]]
}

/** トラック: 赤茶の 道 と まんなかの しばふ。ぐるっと だ円 に ひろがる */
function Track({ t }: SceneProps) {
  const open = span(t, 0, 0.8, backOut)
  return (
    <Layer scaleX={0.5 + 0.5 * open} scaleY={open} origin={[54.5, 76]} opacity={Math.min(1, open * 2)}>
      <ellipse cx="54.5" cy="76" rx="76" ry="27" fill="#d98a62" />
      <ellipse cx="54.5" cy="76" rx="76" ry="27" fill="none" stroke="#f3c9a8" strokeWidth="0.8" />
      <ellipse cx="54.5" cy="75" rx="62" ry="19" fill="none" stroke="#ffffff" strokeWidth="0.7" opacity="0.7" />
      <ellipse cx="54.5" cy="74" rx="52" ry="14.5" fill={PALETTE.leafLight} />
      <ellipse cx="54.5" cy="74" rx="52" ry="14.5" fill="none" stroke="#ffffff" strokeWidth="0.9" />
    </Layer>
  )
}

/** スタートの せん と はた */
function StartLine({ t }: SceneProps) {
  const grow = span(t, 0.4, 1.0, backOut)
  if (grow <= 0) return null
  return (
    <Layer scale={grow} origin={[START_X, 100]}>
      <path d={`M${START_X - 1.4} 89 L${START_X + 1.4} 89 L${START_X + 2.2} 101 L${START_X - 0.6} 101 Z`} fill="#ffffff" />
    </Layer>
  )
}

/** うしろの はた(スタートの め じるし)。ゆれる */
function Flag({ t }: SceneProps) {
  const grow = span(t, 0.5, 1.1, backOut)
  if (grow <= 0) return null
  const flap = wave(t, 1.1) * 1.2
  return (
    <Layer scaleY={grow} origin={[START_X - 7, 89]}>
      <rect x={START_X - 7.6} y="66" width="1.2" height="23" rx="0.5" fill="#ffffff" />
      <path d={`M${START_X - 6.4} 66.4 Q${START_X - 2} ${65 + flap} ${START_X + 2} ${67 + flap} L${START_X - 6.4} 72.4 Z`} fill="#e8554a" />
    </Layer>
  )
}

/** ぐるっと むこうがわ を まわる やじるし。走っている 間、子の かわりに みちすじ を しめす */
function Lap({ t }: SceneProps) {
  const p = span(t, EXIT - 0.1, ENTER + 0.4, easeInOut)
  const fade = during(t, EXIT - 0.2, ENTER + 0.9, 0.2)
  if (p <= 0 || fade <= 0) return null
  const [x, y] = farPoint(p)
  return (
    <g opacity={fade}>
      <path d={`M${FAR_FROM[0]} ${FAR_FROM[1]} Q${FAR_CTRL[0]} ${FAR_CTRL[1]} ${FAR_TO[0]} ${FAR_TO[1]}`} pathLength="1" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeDasharray={`${p} 2`} opacity="0.85" />
      <circle cx={x} cy={y} r="3" fill="#4f9be0" />
      <circle cx={x} cy={y - 0.6} r="1.4" fill="#ffffff" opacity="0.5" />
    </g>
  )
}

/** 主役の 子。スタートで かまえ → 走る → 右へ ぬける → 左から もどる → とまって ばんざい */
function Runner({ t }: SceneProps) {
  const first = run(t, { from: START_X, to: 124, start: GO, end: EXIT, build: 'child', height: HEIGHT })
  const second = run(t, { from: -16, to: START_X, start: ENTER, end: STOP, build: 'child', height: HEIGHT })
  const lap = t < ENTER ? first : second
  const done = t >= STOP
  const tired = t >= ENTER && t < STOP
  const face: Expression = done ? 'joy' : t < GO ? 'normal' : 'strain'
  const cheer = span(t, STOP, STOP + 0.45, backOut)
  // かまえる(よーい): 少し まえかがみ。終わりは ばんざい で もどる
  const set = during(t, READY, GO, 0.15)
  const pose = done ? posture('banzai', 'front') : t < GO ? { torso: 14 * set, head: -4, rightArm: { swing: -30 * set, bend: 20 * set }, leftArm: { swing: 35 * set, bend: 40 * set } } : lap.pose
  const hop = done ? Math.abs(wave(t - STOP, 0.5)) * 2.2 * during(t, STOP, INK, 0.2) * cheer : 0
  return (
    <Person {...lap} {...(done ? turnAround(t, STOP, 'right', 'front') : {})} y={NEAR_Y} look={LOOKS.boy} face={face} pose={pose} lift={done ? hop : lap.lift} lean={tired && !done ? 2 : 0} />
  )
}

/** はしる ときの つちけむり(さいしょ の 一歩 と、とまる ところ) */
function Puffs({ t }: SceneProps) {
  return (
    <>
      <Dust x={START_X - 4} y={NEAR_Y} p={span(t, GO, GO + 0.5)} reach={7} />
      <Dust x={START_X + 3} y={NEAR_Y} p={span(t, STOP - 0.2, STOP + 0.5)} reach={8} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sweat = during(t, ENTER + 0.3, STOP, 0.3)
  const x = mix(t, ENTER, STOP, 6, START_X)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 12]} tufts={[8, 100]} />
        <Track t={t} />
        <Flag t={t} />
        <StartLine t={t} />
        <Lap t={t} />
        <Puffs t={t} />
        <Layer opacity={span(t, 0.3, 0.7)}>
          <Runner t={t} />
          <Sweat t={t} x={x - 3} y={NEAR_Y - 34} show={sweat} />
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
    { at: 0, label: 'こうていの トラック', sound: 'pop' },
    { at: READY, label: 'スタートの せんで よーい' },
    { at: GO, label: 'はしりだす', sound: 'pop' },
    { at: EXIT, label: 'ぐるっと むこうがわ を まわる' },
    { at: ENTER, label: 'もとの ところへ もどってくる' },
    { at: STOP, label: '1しゅう! ばんざい', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '周 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
