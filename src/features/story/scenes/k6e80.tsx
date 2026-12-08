/*
 * 満(みちる): こどもが おけに みずを どんどん いれて、ふちまで いっぱいに する。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵) … こどもが はこぶ みず(おけの ひだり がわ。みずの しぶき と こども の からだの あたり)
 *   4画目(一)    … おけの ふち(いちばん うえ)と、みずの ふち
 *   5・6画目     … ふち に とびはねる みずの しずく(いっぱいに なって あふれる)
 *   7画目(一)    … みずの おもて(みずが ふちまで きたところ)
 *   8画目(丨)    … おけの ひだり がわ
 *   9画目(乙)    … おけの そこ と みぎ がわ
 *   10〜12画目   … おけの なかの みず(みずの あわ)
 *
 * ながれ
 *   からっぽの おけ → こどもが バケツで みずを はこんできて「ざばー」と いれる(まだ はんぶん)
 *   → 「もっと いるな」と もう一ど くみに いく → もどって また「ざばー」
 *   → みずが ふちまで きて、こぼれそう!(よろこぶ)→ ほね が ひかって、絵が うすくなり、字「満」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bucket, holdPose, mixLimb, PALETTE, Person, Sweat, turnAround, walk, type Placement } from '../sceneFigures'

const CHAR = '満'

/** くぎり の時間(秒) */
const COME = 0.7
const ARRIVE = 1.8
const POUR1 = 2.0
const TURN = 3.1
const LEAVE = 3.4
const AWAY = 4.2
const BACK = 4.3
const BACK_ARRIVE = 5.1
const POUR2 = 5.2
const FULL = 6.4
const INK = 7.0
const DONE = 10.2
const DURATION = 10.8

const GROUND = 96
/** こども(こし)の x。おけの すぐ ひだり */
const KID_X = 26.5
const KID_HEIGHT = 44
const OUT_X = -16

/** おけ。ふち の たかさ・ひだり の はし・みぎ の はし(4・8・9画目の あたり) */
const RIM_Y = 55
const TUB_L = 41
const TUB_R = 93
const TUB_BOTTOM = 91.5
const WATER_BOTTOM = TUB_BOTTOM - 2

/** みずの たかさ(0 〜 1)。「ざばー」の あいだに ふえる */
function waterLevel(t: number): number {
  return 0.46 * span(t, POUR1 + 0.35, POUR1 + 1.0, easeInOut) + 0.5 * span(t, POUR2 + 0.35, FULL, easeInOut)
}

function Tub({ t }: SceneProps) {
  const pop = span(t, 0, 0.5, backOut)
  const level = waterLevel(t)
  const surface = WATER_BOTTOM - (WATER_BOTTOM - RIM_Y - 1.5) * level
  const wobble = wave(t, 0.7) * 0.5 * Math.min(1, level * 3)
  return (
    <Layer scaleX={0.7 + 0.3 * pop} scaleY={pop} origin={[67, GROUND]}>
      <ellipse cx="67" cy="97.4" rx="30" ry="3" fill="#000000" opacity="0.1" />
      {/* おけの うしろ がわ(うちがわ の かべ) */}
      <path d={`M${TUB_L} ${RIM_Y} H${TUB_R} L${TUB_R - 1.5} ${TUB_BOTTOM} H${TUB_L + 1.5} Z`} fill={PALETTE.barkDark} />
      {/* みず(おけの なかが すけて みえる つくり) */}
      <clipPath id="tub-inside">
        <path d={`M${TUB_L + 0.8} ${RIM_Y} H${TUB_R - 0.8} L${TUB_R - 2} ${TUB_BOTTOM - 0.6} H${TUB_L + 2} Z`} />
      </clipPath>
      <g clipPath="url(#tub-inside)" opacity={level > 0.01 ? 1 : 0}>
        <rect x={TUB_L} y={surface + wobble} width={TUB_R - TUB_L} height={TUB_BOTTOM - surface + 2} fill={PALETTE.water} />
        <path d={`M${TUB_L} ${surface + wobble} q${(TUB_R - TUB_L) / 8} -1.6 ${(TUB_R - TUB_L) / 4} 0 t${(TUB_R - TUB_L) / 4} 0 t${(TUB_R - TUB_L) / 4} 0 t${(TUB_R - TUB_L) / 4} 0`} fill="none" stroke={PALETTE.waterLight} strokeWidth="1" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={52 + i * 15} cy={surface + 7 + ((t * 5 + i * 4) % 9)} r="0.9" fill={PALETTE.waterLight} opacity={level > 0.2 ? 0.7 : 0} />
        ))}
      </g>
      {/* おけの まえ がわ。みずが すけるよう うすい */}
      <path d={`M${TUB_L} ${RIM_Y} H${TUB_R} L${TUB_R - 1.5} ${TUB_BOTTOM} H${TUB_L + 1.5} Z`} fill="#b9824f" opacity="0.42" />
      <g stroke="#9a6a3e" strokeWidth="0.8" opacity="0.8">
        {[0.2, 0.4, 0.6, 0.8].map((k) => (
          <path key={k} d={`M${TUB_L + (TUB_R - TUB_L) * k} ${RIM_Y} L${TUB_L + 1.5 + (TUB_R - TUB_L - 3) * k} ${TUB_BOTTOM}`} />
        ))}
      </g>
      {/* ふち と たが */}
      <rect x={TUB_L - 1} y={RIM_Y - 1.4} width={TUB_R - TUB_L + 2} height="2.8" rx="1.2" fill="#8c5b3c" />
      <path d={`M${TUB_L + 0.6} 70 H${TUB_R - 0.6} M${TUB_L + 1.1} 83 H${TUB_R - 1.1}`} stroke="#6f4a2d" strokeWidth="1.8" />
    </Layer>
  )
}

/** こども の 場所。バケツ を もって くる → ざばー → からの バケツ で もどる → また もってくる */
function kidAt(t: number): Placement & { readonly carry: boolean; readonly pour: number } {
  const inn = walk(t, { from: OUT_X, to: KID_X, start: COME, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const out = walk(t, { from: KID_X, to: OUT_X, start: LEAVE, end: AWAY, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.4, armSwing: 8 })
  const back = walk(t, { from: OUT_X, to: KID_X, start: BACK, end: BACK_ARRIVE, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.42, armSwing: 8 })
  if (t < TURN) return { ...inn, y: GROUND, carry: true, pour: 0 }
  if (t < LEAVE) return { ...inn, ...turnAround(t, TURN, 'right', 'left'), y: GROUND, carry: false, pour: 0 }
  if (t < BACK) return { ...out, y: GROUND, carry: false, pour: 0 }
  return { ...back, y: GROUND, carry: true, pour: 0 }
}

/** バケツ を もちあげて かたむける 大きさ(0 〜 1) */
function tilt(t: number, start: number): number {
  return span(t, start, start + 0.45, easeOut) * (1 - span(t, start + 1.0, start + 1.25, easeInOut))
}

function Kid({ t }: SceneProps) {
  const base = kidAt(t)
  const lift = Math.max(tilt(t, POUR1), tilt(t, POUR2))
  const pouring = Math.max(span(t, POUR1 + 0.3, POUR1 + 0.5) * (1 - span(t, POUR1 + 0.85, POUR1 + 1.05)), span(t, POUR2 + 0.3, POUR2 + 0.5) * (1 - span(t, POUR2 + 0.85, POUR2 + 1.05)))
  const bucketIsFull = t < POUR1 + 0.45 || (t >= BACK && t < POUR2 + 0.45)
  const waist = holdPose({ ...base, pose: base.pose }, 'waist', 9)
  const high = holdPose({ ...base, facing: 'right', pose: undefined }, 'overhead', 9)
  const at: readonly [number, number] = [mix(lift, 0, 1, waist.at[0], high.at[0]), mix(lift, 0, 1, waist.at[1], high.at[1])]
  const right = mixLimb(waist.pose.rightArm ?? { swing: 20, bend: 20 }, high.pose.rightArm ?? { swing: 150, bend: 20 }, lift)
  const left = mixLimb(waist.pose.leftArm ?? { swing: 20, bend: 20 }, high.pose.leftArm ?? { swing: 150, bend: 20 }, lift)
  const holdingBucket = base.carry
  const emptyBucketCarried = !holdingBucket && t >= LEAVE && t < BACK
  const happy = t >= FULL
  const face = happy ? 'joy' : t < POUR1 ? 'worried' : lift > 0.3 ? 'strain' : t >= TURN && t < BACK_ARRIVE ? 'worried' : 'normal'
  const angle = 100 * pouring + 8 * Math.sin(lift * 3)
  const bucket = (
    <Layer rotate={angle} origin={at}>
      <Bucket x={at[0]} y={at[1]} width={9} water={bucketIsFull && pouring < 0.5} />
    </Layer>
  )
  const showBucket = (holdingBucket || emptyBucketCarried || (t >= POUR1 && t < LEAVE)) && t > COME - 0.1
  const pose = holdingBucket || emptyBucketCarried || t < LEAVE ? { ...base.pose, rightArm: right, leftArm: left, torso: 4 + pouring * 3 } : base.pose
  return (
    <Person {...base} pose={t >= TURN && t < BACK ? { ...base.pose, rightArm: waist.pose.rightArm, leftArm: waist.pose.leftArm } : pose} face={face} lift={0} held={showBucket ? bucket : undefined} />
  )
}

/** バケツ の ふちから おけ へ おちる みず。かたむく ほど たくさん */
function Stream({ t }: SceneProps) {
  const pours = [POUR1, POUR2]
  return (
    <>
      {pours.map((p) => {
        const flow = span(t, p + 0.3, p + 0.5) * (1 - span(t, p + 0.85, p + 1.05))
        if (flow <= 0) return null
        const level = waterLevel(t)
        const surface = WATER_BOTTOM - (WATER_BOTTOM - RIM_Y - 1.5) * level
        const lipX = 36.5
        const lipY = 47
        const sway = wave(t, 0.3) * 0.5
        return (
          <g key={p} opacity={flow}>
            <path d={`M${lipX} ${lipY} Q${lipX + 4} ${lipY + 2} ${lipX + 5.5 + sway} ${surface}`} fill="none" stroke={PALETTE.water} strokeWidth="2.6" strokeLinecap="round" />
            <path d={`M${lipX} ${lipY} Q${lipX + 4} ${lipY + 2} ${lipX + 5.5 + sway} ${surface}`} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round" />
            {[0, 1, 2].map((i) => {
              const k = (t * 3 + i * 0.34) % 1
              return <circle key={i} cx={lipX + 6 + (i - 1) * 3 + k * (i - 1) * 3} cy={surface - 1 - Math.sin(k * Math.PI) * 4} r={0.9 * (1 - k * 0.4)} fill={PALETTE.waterLight} />
            })}
          </g>
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const head = 60
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tub t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.1)}>
          <Kid t={t} />
          <Stream t={t} />
        </Layer>
        <Sweat t={t} x={KID_X - 8} y={head - 3} show={during(t, POUR1 + 0.6, TURN + 0.2, 0.2) + during(t, BACK_ARRIVE, FULL - 0.3, 0.2)} />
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
    { at: 0, label: 'からっぽの おけ', sound: 'pop' },
    { at: COME, label: 'こどもが みずを はこんでくる' },
    { at: POUR1, label: 'ざばー', sound: 'pop' },
    { at: BACK, label: 'もういっぱい くんで もどる' },
    { at: POUR2, label: 'ざばー', sound: 'pop' },
    { at: FULL, label: 'ふちまで いっぱい!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '満 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
