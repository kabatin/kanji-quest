/*
 * 暖(あたたかい): ふゆの ひなたで、ともだちと 手を つなぐ。ぽかぽか。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日) … 左の いえの かべの、日の あたる まど(わく と 2本の さん)
 *   5〜8画目     … 上から ふりそそぐ お日さまの ひかり(ここは おおまかに 同じ あたり)
 *   9〜13画目(爰) … 手を つなぐ 2人(まんなかで つないだ 手 と、のびた うで・からだ)
 *
 * ながれ
 *   くもった ふゆの ひ、さむそうに ふるえる 子が あるいてくる(主役は 女の子)
 *   → ともだちも さむそうに やってくる → くもが とおりすぎて、お日さまが ぽかぽか
 *   → まどが ひかり、2人は 手を つないで にっこり(ハートが ふわり)
 *   → ほね が ひかって、絵が うすくなり、字「暖」が のこる
 */
import { during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, PALETTE, Person, Sun, Wind, walk, type PersonPose } from '../sceneFigures'

const CHAR = '暖'

/** くぎり の時間(秒) */
const WALK_END = 2.4
/** くもが どいて、お日さまが でてくる */
const CLEAR = 2.9
const WARM_END = 3.9
/** 手を のばして つなぐ */
const REACH = 4.0
const JOINED = 4.8
const INK = 5.8
const DONE = 8.8
const DURATION = 9.6

const GROUND = 96
const HEIGHT = 44
/** 女の子・ともだち の こし の x と、つないだ 手の 場所 */
const GIRL_X = 45
const BOY_X = 72
const HANDS: readonly [number, number] = [58.5, 71]
const SUN: readonly [number, number] = [70, 21]

/** あたたかさ(0 = さむい、1 = ぽかぽか) */
function warmth(t: number): number {
  return span(t, CLEAR, WARM_END, easeInOut)
}

/** 左の いえの かべ と、日の あたる まど(1〜4画目) */
function House({ t }: SceneProps) {
  const warm = warmth(t)
  const glass = warm > 0.5 ? '#ffe9a3' : '#cfe0ec'
  return (
    <>
      <rect x="-2" y="22" width="43" height="75" fill="#f1dfc2" />
      <rect x="-2" y="90" width="43" height="7" fill="#d9c3a0" />
      {/* やね の のき */}
      <path d="M-4 24 L-4 15 L42 15 L44 24 Z" fill="#b9694a" />
      <path d="M-4 24 H44" stroke="#8f4d36" strokeWidth="1.4" />
      {/* まど: ガラス → わく(ほね の 線) */}
      <rect x="12.5" y="29" width="22" height="46.5" fill={glass} />
      <rect x="12.5" y="29" width="22" height="46.5" fill="#fff6c8" opacity={warm * 0.85} />
      {[1, 2, 3, 4].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.furniture} width={1.7} />
      ))}
      <rect x="10.5" y="76" width="26" height="2.2" rx="0.8" fill={PALETTE.furnitureDark} />
    </>
  )
}

/** お日さま。さいしょは くもに かくれていて、くもが どくと ぽかぽか ひかる */
function WarmSun({ t }: SceneProps) {
  const warm = warmth(t)
  const slide = span(t, CLEAR - 0.5, CLEAR + 1.1, easeInOut)
  const cloudX = SUN[0] + slide * 70
  return (
    <>
      <circle cx={SUN[0]} cy={SUN[1]} r={11 + warm * 7} fill="#fff3b0" opacity={0.35 * warm} />
      {/* ひなた: お日さまから 2人の あしもとへ */}
      <path d={`M${SUN[0] - 4} ${SUN[1] + 9} L${SUN[0] + 4} ${SUN[1] + 9} L88 ${GROUND + 1} L36 ${GROUND + 1} Z`} fill="#fff3b0" opacity={0.3 * warm} />
      <Sun t={t} x={SUN[0]} y={SUN[1]} r={6.5} rays={span(t, CLEAR, WARM_END)} />
      {/* くも(さいしょは お日さまを かくす) */}
      <g transform={`translate(${cloudX - SUN[0]} 0)`} opacity={1 - span(t, CLEAR + 0.7, CLEAR + 1.2)}>
        <ellipse cx={SUN[0]} cy={SUN[1] + 1} rx="17" ry="7.5" fill="#b4bfca" />
        <ellipse cx={SUN[0] - 8} cy={SUN[1] - 3} rx="9" ry="7" fill="#c3ccd5" />
        <ellipse cx={SUN[0] + 6} cy={SUN[1] - 5} rx="10" ry="8" fill="#c3ccd5" />
      </g>
    </>
  )
}

/** 2人の からだ の ポーズ。さむい間は うで で だきしめ、あたたかく なると 手を のばす */
function kidPose(t: number, side: 'girl' | 'boy'): PersonPose {
  const reach = span(t, REACH + (side === 'boy' ? 0.15 : 0), JOINED, easeInOut)
  // 体の まんなか に 向いた がわ(てまえ)の うで が 手を つなぐ
  const near = side === 'girl' ? 'leftArm' : 'rightArm'
  const far = side === 'girl' ? 'rightArm' : 'leftArm'
  const free = { swing: 6, bend: 12 }
  const cold = 1 - span(t, CLEAR + 0.3, WARM_END)
  const farArm = mixLimb({ swing: 14, bend: 112 }, free, 1 - cold)
  return {
    [near]: mixLimb({ swing: 14, bend: 112 }, { to: HANDS }, reach),
    [far]: farArm,
    torso: 6 * cold,
    head: 8 * cold - 2,
  }
}

function Girl({ t }: SceneProps) {
  const cold = 1 - span(t, CLEAR + 0.3, WARM_END)
  const w = walk(t, { from: -10, to: GIRL_X, start: 0.5, end: WALK_END, build: 'child', height: HEIGHT, armSwing: 8 })
  const walking = t < WALK_END
  const shake = walking ? 0 : wave(t, 0.11) * 0.35 * cold
  const face = t < CLEAR + 0.4 ? 'sad' : t < JOINED ? 'smile' : 'joy'
  return <Person {...w} x={w.x + shake} y={GROUND} look={LOOKS.girl} face={face} pose={walking ? { ...w.pose, torso: 5, head: 6 } : kidPose(t, 'girl')} />
}

function Boy({ t }: SceneProps) {
  const cold = 1 - span(t, CLEAR + 0.3, WARM_END)
  const w = walk(t, { from: 120, to: BOY_X, start: 1.0, end: WALK_END + 0.2, build: 'child', height: HEIGHT, armSwing: 8 })
  const walking = t < WALK_END + 0.2
  const shake = walking ? 0 : wave(t, 0.11, 0.3) * 0.35 * cold
  const face = t < CLEAR + 0.4 ? 'worried' : t < JOINED ? 'smile' : 'joy'
  return <Person {...w} x={w.x + shake} y={GROUND} look={LOOKS.boy} face={face} pose={walking ? { ...w.pose, torso: 5, head: 6 } : kidPose(t, 'boy')} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const warm = warmth(t)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[]} overcast={1 - warm} tufts={[8, 46, 82, 100]} />
        <House t={t} />
        <WarmSun t={t} />
        {/* さむい 風 は ひなた に なると やむ */}
        <Wind t={t} x={100} y={46} dir={-1} reach={50} show={during(t, 0.2, CLEAR + 0.4, 0.4)} />
        <Girl t={t} />
        <Boy t={t} />
        <Hearts t={t} x={HANDS[0]} y={HANDS[1] - 14} show={during(t, JOINED, INK - 0.2, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ふゆ の くもりぞら。さむい', sound: 'pop' },
    { at: 1.0, label: 'ともだち も さむそうに やってくる' },
    { at: CLEAR, label: 'くもが どいて、お日さまが ぽかぽか', sound: 'pop' },
    { at: REACH, label: '手を つなぐ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '暖 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
