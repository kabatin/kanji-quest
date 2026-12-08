/*
 * 故(こしょう): ふるい ラジオを ぼうで こんこん。でも うごかない。
 *
 * ほね(画と絵の対応)
 *   1・2画目(古の 十)  … ラジオの アンテナ(たて の さお と、よこの うで)
 *   3・4・5画目(古の 口) … ラジオの 本体(はこ の かたち)
 *   6〜9画目(攵)       … 子どもが ふりあげる ぼう と、それを もつ 子の すがた(だいたい の 場所)
 *
 * ながれ
 *   ふるい ラジオが ぽん と あらわれる → 子が わくわく あるいてくる
 *   → ラジオを さわる けど 音が しない「?」 → ぼうで こんこん たたく
 *   → それでも うごかない。子は がっかり → ほね が ひかって、絵が うすくなり、字「故」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, Person, Question, Sigh, walk } from '../sceneFigures'

const CHAR = '故'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 2.3
const TOUCH = 2.6
const RAISE = 3.9
const TAP_END = 6.0
const INK = 6.8
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** 子の こし の x(ラジオの すぐ よこ) */
const KID_X = 66
const KID_HEIGHT = 44
/** ラジオの 本体 の まんなか と、たたく 場所 */
const HIT_SPOT: readonly [number, number] = [43.2, 69]
const KNOB_SPOT: readonly [number, number] = [38, 69]

function Radio({ t }: SceneProps) {
  const pop = span(t, 0, 0.7, backOut)
  const hit = tapPulse(t)
  return (
    <Layer scale={Math.max(0, pop)} origin={[28, 90]} x={-hit * 0.8}>
      {/* つくえ(たな) */}
      <rect x="6" y="86" width="44" height="3.6" rx="1.2" fill="#b98a5e" />
      <rect x="9" y="89.4" width="3" height="8" fill="#a17448" />
      <rect x="44" y="89.4" width="3" height="8" fill="#a17448" />
      {/* アンテナ(1・2画目) */}
      <Bone char={CHAR} n={2} color="#9aa3ad" width={1.6} />
      <Bone char={CHAR} n={1} color="#9aa3ad" width={1.6} />
      <circle cx="28.2" cy="19" r="1.7" fill="#7d8791" />
      {/* 本体(3・4・5画目の 口) */}
      <rect x="13.5" y="61" width="29" height="25.4" rx="3.5" fill="#c9854a" />
      <rect x="13.5" y="61" width="29" height="25.4" rx="3.5" fill="none" stroke="#a96a35" strokeWidth="1.2" />
      {/* スピーカー */}
      <rect x="17" y="65" width="14.5" height="17.5" rx="2" fill="#e9d3a8" />
      {[68, 71, 74, 77, 80].map((y) => (
        <line key={y} x1="19" y1={y} x2="29.5" y2={y} stroke="#b89c68" strokeWidth="0.9" strokeLinecap="round" />
      ))}
      {/* ダイヤル と つまみ(ふるくて ほこり) */}
      <circle cx="37" cy="69" r="2.8" fill="#f1e6cf" />
      <circle cx="37" cy="69" r="1.2" fill="#8a6b45" />
      <rect x="34" y="76" width="6" height="2.6" rx="1.2" fill="#6b5a45" />
      <circle cx="37" cy="82" r="1.4" fill="#d8b36a" opacity="0.5" />
      {/* ちいさな ひび と さび */}
      <path d="M40.5 62.5 l-1.4 2.6 l1.2 1.4" fill="none" stroke="#7a4a22" strokeWidth="0.6" strokeLinecap="round" />
    </Layer>
  )
}

/** こんこん の たびに 0→1→0(ぼう が あたる しゅんかん) */
function tapPulse(t: number): number {
  if (t < RAISE + 0.3 || t > TAP_END) return 0
  const phase = ((t - RAISE - 0.3) % 0.75) / 0.75
  return phase < 0.2 ? Math.sin((phase / 0.2) * Math.PI) : 0
}

/** ぼう を ふりおろして たたく とき の 手と先: 0 = ふりあげ、1 = あたる */
function swing(t: number): number {
  if (t < RAISE) return 0
  const phase = ((t - RAISE) % 0.75) / 0.75
  if (t > TAP_END) return 0
  return phase < 0.3 ? easeOut(phase / 0.3) : 1 - easeInOut((phase - 0.3) / 0.7)
}

function Kid({ t }: SceneProps) {
  const walking = walk(t, { from: 126, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  const walkDone = t >= WALK_TO
  const left = walking.facing // 'left' で あるいてくる
  const touch = span(t, TOUCH, TOUCH + 0.4, easeInOut) * (1 - span(t, RAISE - 0.5, RAISE, easeInOut))
  const s = swing(t)
  const hasStick = t >= RAISE - 0.5
  const stickGrab = span(t, RAISE - 0.5, RAISE, easeInOut)
  const slump = span(t, TAP_END, TAP_END + 0.5, easeOut)

  // 手先: 空いてる 手 は ダイヤルへ、そのあと ぼう を もつ
  const reachKnob = { to: KNOB_SPOT }
  const down = { swing: 5, bend: 8 }
  const guard = mixLimb(down, reachKnob, touch)
  // 手の 高さ(たたく ときは ふりあげ → あたる)
  const handUp: readonly [number, number] = [55, 62]
  const handHit: readonly [number, number] = [53, 68]
  const hand = [mix(s, 0, 1, handUp[0], handHit[0]), mix(s, 0, 1, handUp[1], handHit[1])] as const
  const holding = mixLimb(down, { to: [hand[0], hand[1]] }, stickGrab)
  const tipUp: readonly [number, number] = [47, 47]
  const tip: readonly [number, number] = [mix(s, 0, 1, tipUp[0], HIT_SPOT[0] + 1), mix(s, 0, 1, tipUp[1], HIT_SPOT[1])]

  const face = t < TOUCH ? 'smile' : t < RAISE ? 'worried' : t < TAP_END ? 'strain' : 'sad'
  const gaze = 0
  const pose = walkDone
    ? { leftArm: down, rightArm: hasStick ? holding : guard, torso: 4 + slump * 6, head: 4 + slump * 10 }
    : { ...walking.pose, head: 0 }
  return (
    <Person
      {...walking}
      x={walkDone ? KID_X : walking.x}
      facing={left}
      y={GROUND}
      look={{ ...LOOKS.boy }}
      face={face}
      gaze={gaze}
      pose={pose}
      tools={hasStick ? { right: { kind: 'stick', tip } } : undefined}
    />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const hit = tapPulse(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const tapIndex = Math.floor((t - RAISE - 0.3) / 0.75)
  const dustP = hit > 0 ? 0 : t > RAISE + 0.3 && t <= TAP_END + 0.5 ? ((t - RAISE - 0.3) % 0.75) / 0.75 : 1
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Radio t={t} />
        <Kid t={t} />
        <Question x={52} y={56} show={during(t, TOUCH + 0.45, RAISE, 0.2)} t={t} size={9} />
        {tapIndex >= 0 && dustP < 1 ? <Dust x={HIT_SPOT[0] - 2} y={HIT_SPOT[1] - 8} p={dustP} reach={9} /> : null}
        <Sigh x={56} y={50} p={span(t, TAP_END + 0.1, TAP_END + 0.8, easeOut)} show={during(t, TAP_END + 0.1, INK, 0.2)} />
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
    { at: 0, label: 'ふるい ラジオ', sound: 'pop' },
    { at: WALK_FROM, label: '子が わくわく あるいてくる' },
    { at: TOUCH, label: '音が しない…?' },
    { at: RAISE, label: 'ぼうで こんこん', sound: 'pop' },
    { at: TAP_END, label: 'うごかない…' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '故 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
