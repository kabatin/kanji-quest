/*
 * 災(わざわい): ぼうさい くんれん。男の子が ホースの 水を かけて、火を 消す。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(巛) … ホースから 3本に ひろがって、たかく とんで おちてくる 水(かわの ように ながれる)
 *   4・5画目        … 火の まわりに とびちる 火の こ(左と右)
 *   6・7画目        … もえあがる 大きな 火(左と右へ のびる ほのお)
 *
 * ながれ
 *   くんれん用の 火が もえあがる → 通学ぼうの 男の子が ホースを ひいて あるいてくる(ちょっと こわい)
 *   → ぐっと 力を 入れて ノズルを むけると、水が 3本 たかく とんで 火に かかる
 *   → 火が だんだん 小さくなり、白い 湯気を のこして 消える
 *   → 男の子は 両手を あげて 大よろこび → ほね が ひかって、絵が うすくなり、字「災」が のこる
 *
 * 人は Person(あるきは walk)。火は Flame、背景は Backdrop。ホース・水・火の パン・三角コーンは ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flame, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '災'

/** くぎり の時間(秒) */
const FIRE_UP = 0.15
const WALK_FROM = 0.8
const WALK_TO = 2.3
/** ノズルを あげる → 水が でる */
const AIM = 2.4
const SPRAY = 3.1
const OUT_FROM = 3.9
const OUT_TO = 6.0
const SPRAY_END = 5.9
const CHEER = 6.1
const INK = 7.0
const DONE = 9.7
const DURATION = 10.5

const GROUND = 96
const KID_X = 11
const KID_HEIGHT = 44
/** 火の パン(火を たく くんれん用の 浅い 入れもの)の まんなか と はば */
const PAN_X = 54
const PAN_HALF = 25
/** 水が 火に あたる 高さ。3本の おちる x(1・2・3画目の 下の ほう) */
const LAND_Y = 70
const LAND_X: readonly number[] = [38, 58, 84]
/** 水の いちばん 高い ところ(1〜3画目の 書きはじめの 高さ) */
const PEAK_Y = 12

type Pt = readonly [number, number]

/** 水の 通り道。o から とびだし、おなじ 高さまで のぼって、x が ちがう ところへ おちる(3本 とも 同じ 高さ・とどく きょりが ちがう) */
function jetPoint(o: Pt, endX: number, s: number): Pt {
  const rise = o[1] - PEAK_Y
  return [o[0] + (endX - o[0]) * s, o[1] + (LAND_Y - o[1]) * s - 4 * rise * s * (1 - s)]
}

/** 水の 1本。s の ここから ここまで を つなぐ(あたまが のびて、おわると しっぽが おいかける) */
function Jet({ t, origin, endX, head, tail }: { readonly t: number; readonly origin: Pt; readonly endX: number; readonly head: number; readonly tail: number }) {
  if (head <= tail) return null
  const steps = 26
  const d = Array.from({ length: steps + 1 }, (_, i) => {
    const s = tail + ((head - tail) * i) / steps
    const [x, y] = jetPoint(origin, endX, s)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }).join(' ')
  return (
    <>
      <path d={d} fill="none" stroke={PALETTE.waterDark} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={PALETTE.water} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.6" strokeLinecap="round" strokeDasharray="2.4 3.4" strokeDashoffset={-t * 14} />
    </>
  )
}

/** 水が 火に あたって、しぶきが はねる */
function Splash({ t, x, show }: { readonly t: number; readonly x: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.waterLight}>
      {[-1, -0.35, 0.35, 1].map((dir, i) => {
        const p = (((t * 2.6 + i * 0.27) % 1) + 1) % 1
        return <circle key={dir} cx={x + dir * (2 + p * 5)} cy={LAND_Y - 1 - Math.sin(p * Math.PI) * 5} r={0.9 + (1 - p) * 0.5} />
      })}
    </g>
  )
}

/** 火を たく パン と まき。火が きえると まきは くろく しめる */
function FirePan({ t }: SceneProps) {
  const char = span(t, OUT_FROM + 1, OUT_TO)
  const wood = char > 0 ? '#5a4636' : PALETTE.bark
  const puddle = span(t, OUT_FROM + 0.4, OUT_TO + 0.4, easeOut)
  return (
    <>
      <ellipse cx={PAN_X} cy={97.4} rx={PAN_HALF + 3} ry="2.4" fill="#000000" opacity="0.1" />
      <ellipse cx={PAN_X} cy={97.6} rx={PAN_HALF * puddle * 1.25} ry={2.2 * puddle} fill={PALETTE.water} opacity="0.7" />
      <path d={`M${PAN_X - PAN_HALF} 91.6 L${PAN_X + PAN_HALF} 91.6 L${PAN_X + PAN_HALF - 3} 97 L${PAN_X - PAN_HALF + 3} 97 Z`} fill="#6c7280" />
      <rect x={PAN_X - PAN_HALF - 1} y="90.6" width={PAN_HALF * 2 + 2} height="2" rx="1" fill="#8a91a0" />
      <g stroke={wood} strokeWidth="3.2" strokeLinecap="round">
        <path d={`M${PAN_X - 18} 90.4 L${PAN_X + 12} 87.6`} />
        <path d={`M${PAN_X + 18} 90.4 L${PAN_X - 12} 87.6`} />
        <path d={`M${PAN_X - 8} 90.2 L${PAN_X + 8} 90.2`} />
      </g>
    </>
  )
}

/** ほのお。いきおい f(0〜1)。3つ ならべて 大きな 火に する */
function BigFire({ t, f }: { readonly t: number; readonly f: number }) {
  if (f <= 0) return null
  const base = 90.5
  return (
    <>
      <Flame t={t + 0.2} x={PAN_X - 15} y={base} size={1.7 * f} glow={false} />
      <Flame t={t + 0.5} x={PAN_X + 15} y={base} size={1.9 * f} glow={false} />
      <Flame t={t} x={PAN_X} y={base} size={2.75 * f} />
    </>
  )
}

/** 火の こ。火の 左と右から とびちる(4・5画目) */
function Embers({ t, f }: { readonly t: number; readonly f: number }) {
  if (f <= 0.15) return null
  const sides = [
    { x0: 40, dx: -11, key: 'l' },
    { x0: 68, dx: 12, key: 'r' },
  ] as const
  return (
    <>
      {sides.map(({ x0, dx, key }, side) =>
        [0, 0.34, 0.67].map((offset, i) => {
          const p = (((t * 0.75 + offset + side * 0.17) % 1) + 1) % 1
          return <circle key={`${key}${i}`} cx={x0 + dx * p + Math.sin(p * 9 + i) * 0.8} cy={73 - 21 * p} r={1.15 * (1 - p * 0.5)} fill={PALETTE.ember} opacity={Math.sin(p * Math.PI) * Math.min(1, f * 1.6)} />
        }),
      )}
    </>
  )
}

/** 湯気。火が きえていく あいだ、白い けむりが もくもく のぼる */
function Steam({ t }: SceneProps) {
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const start = OUT_FROM + 0.6 + i * 0.3
        const p = span(t, start, start + 1.7)
        if (p <= 0 || p >= 1) return null
        return <circle key={i} cx={PAN_X - 14 + i * 5.6 + Math.sin(p * 4 + i) * 3} cy={82 - p * 38} r={3 + p * 5} fill="#eef1f5" opacity={Math.sin(p * Math.PI) * 0.7} />
      })}
    </>
  )
}

/** くんれんの 目じるし の 三角コーン */
function Cone({ x }: { readonly x: number }) {
  return (
    <>
      <rect x={x - 4.2} y="95.4" width="8.4" height="1.8" rx="0.6" fill="#d8631f" />
      <path d={`M${x - 3.2} 95.6 L${x - 0.9} 85.6 Q${x} 84.8 ${x + 0.9} 85.6 L${x + 3.2} 95.6 Z`} fill="#f28a2e" />
      <path d={`M${x - 2.4} 91.2 L${x + 2.4} 91.2 L${x + 2.7} 92.9 L${x - 2.7} 92.9 Z`} fill="#ffffff" />
    </>
  )
}

/** 男の子の 場所と かっこう。ホースを ひいて あるく → ノズルを ひとつ かまえる → 両手を あげて よろこぶ */
function kidAt(t: number): PersonProps & { readonly hand: Pt } {
  const walking = walk(t, { from: KID_X - 26, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const aim = span(t, AIM, AIM + 0.55, easeInOut)
  const cheer = span(t, CHEER, CHEER + 0.45, backOut)
  const carry: Limb = walking.pose.rightArm ?? { swing: 4, bend: 8 }
  const carryLeft: Limb = walking.pose.leftArm ?? { swing: 4, bend: 8 }
  // ノズルは 両手で もつ(右手が さき、左手は すこし うしろ)
  const nozzleRight: Limb = { to: [KID_X + 12.5, 67.5] }
  const nozzleLeft: Limb = { to: [KID_X + 9, 68.5] }
  const up: Limb = { swing: 140, bend: 10 }
  const rightArm = mixLimb(mixLimb(carry, nozzleRight, aim), up, Math.min(1, cheer))
  const leftArm = mixLimb(mixLimb(carryLeft, nozzleLeft, aim), up, Math.min(1, cheer))
  const spraying = t >= SPRAY && t < SPRAY_END
  const base: PersonProps = {
    ...walking,
    y: GROUND,
    look: { ...LOOKS.boy, hat: 'school' },
    face: t >= CHEER ? 'joy' : t >= AIM ? 'strain' : 'worried',
    pose: { ...walking.pose, rightArm, leftArm, torso: spraying ? -4 : t >= CHEER ? -6 * cheer : 0, head: t >= CHEER ? -8 : 0 },
    lift: Math.sin(cheer * Math.PI) * 2.2,
  }
  return { ...base, hand: personRig(base).world.arms.right.end }
}

/** ホース。ノズルの 手から じめんへ おりて、左の そとへ のびる */
function Hose({ hand }: { readonly hand: Pt }) {
  const gx = hand[0] - 7
  return (
    <>
      <path d={`M${hand[0] - 1} ${hand[1] + 1} Q${gx + 2} ${hand[1] + 6} ${gx} 94.6 L-20 94.6`} fill="none" stroke="#c9382f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${hand[0] - 1} ${hand[1] + 0.2} Q${gx + 2} ${hand[1] + 5.2} ${gx} 93.8 L-20 93.8`} fill="none" stroke="#ec7469" strokeWidth="0.5" strokeLinecap="round" />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const { hand, ...kidProps } = kid
  const head = personRig(kid).world.head
  // 火は もえあがり、水が かかると だんだん 小さくなって きえる
  const f = span(t, FIRE_UP, FIRE_UP + 1.1, easeOut) * (1 - span(t, OUT_FROM, OUT_TO, easeInOut))
  const nozzle: Pt = [hand[0] + 3.6, hand[1] - 1.2]
  const aimed = t >= AIM + 0.4
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const jets = LAND_X.map((endX, i) => {
    // 3本は すこし ずつ おくれて のびる
    const head01 = span(t, SPRAY + i * 0.1, SPRAY + i * 0.1 + 0.55, easeOut)
    const tail01 = span(t, SPRAY_END + i * 0.05, SPRAY_END + i * 0.05 + 0.3)
    return { endX, head01, tail01 }
  })
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[[96, 15, 0.7]]} />
        <Cone x={96} />
        <Layer scale={span(t, 0, 0.35, backOut)} origin={[PAN_X, 97]}>
          <FirePan t={t} />
        </Layer>
        <BigFire t={t} f={f} />
        <Embers t={t} f={f} />
        <Hose hand={hand} />
        <Person {...kidProps} />
        {aimed && (
          <g stroke="#4a4f5c" strokeLinecap="round">
            <path d={`M${hand[0] - 1} ${hand[1]} L${nozzle[0]} ${nozzle[1]}`} strokeWidth="2.2" />
            <path d={`M${nozzle[0] - 0.6} ${nozzle[1] + 0.2} L${nozzle[0] + 0.4} ${nozzle[1] - 0.1}`} strokeWidth="3" />
          </g>
        )}
        {jets.map(({ endX, head01, tail01 }) => (
          <Jet key={endX} t={t} origin={nozzle} endX={endX} head={head01} tail={tail01} />
        ))}
        {jets.map(({ endX, head01, tail01 }) => (
          <Splash key={endX} t={t} x={endX} show={head01 >= 1 ? 1 - tail01 : 0} />
        ))}
        <Steam t={t} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 4} show={during(t, WALK_FROM + 0.3, WALK_TO + 0.2, 0.2)} />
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
    { at: 0, label: 'くんれんの 火が もえあがる', sound: 'pop' },
    { at: WALK_FROM, label: '男の子が ホースを ひいて やってくる' },
    { at: SPRAY, label: 'ホースの 水が 3本 とんで 火に かかる', sound: 'pop' },
    { at: OUT_FROM, label: '火が だんだん 小さくなって きえる' },
    { at: CHEER, label: 'やった! 火が きえた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '災 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
