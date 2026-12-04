/*
 * 泳(およぐ): 水の 中を、子が 手と あしを のばして すいすい およぐ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … 水。ひだりの きしから とびこんだ ときの 水しぶき(3つぶ)
 *   4画目(丶)       … およぐ 子の あたまの 上の 水の つぶ
 *   5画目(亅)       … 子の からだ(せなか から あし へ)
 *   6画目(ノ)       … あしの バタあし
 *   7・8画目        … のばした うでと かいた 水の すじ
 *   (どれも 字と ぴったりは 重ならない。子の 形を まげず、だいたい 同じ 場所・向き)
 *
 * ながれ
 *   水 を まえに、きしで 子が ためらう(こまった 顔)→ ぎゅっと 力を 入れて とびこむ(しぶき)
 *   → うつぶせで バタあし。ひだり みぎ と うでを のばして すいすい すすむ(あわが のぼる)
 *   → 向こうまで ながく およいで、にっこり → ほね が ひかって、絵が うすくなり、字「泳」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '泳'

/** くぎり の時間(秒) */
const HESITATE = 0.9
const GATHER = 2.6
const DIVE = 3.2
const SPLASH_END = DIVE + 1.3
const SWIM_START = DIVE + 0.8
const SWIM_END = 7.0
const INK = 7.4
const DONE = 10.6
const DURATION = 11.2

/** 水面 の 高さ と、きし(地面)の 高さ */
const WATER_Y = 58
const BANK_Y = 58
const BANK_EDGE = 22
const KID_HEIGHT = 46
/** 子の 足もと(うつぶせ の ときは しっぽ)の x */
const FEET_START = 13
const FEET_EDGE = 19
const FEET_SWIM_FROM = 26
const FEET_SWIM_TO = 58
/** うつぶせ の とき、体が 水面 の すぐ下 に 浮く 高さ */
const SWIM_Y = WATER_Y - 0.6

/** 子の 場所と かっこう。足もと を じく に、まえへ たおれて うつぶせに なる */
function kidAt(t: number): Placement & { readonly face: Expression; readonly pose: PersonPose } {
  const dive = span(t, DIVE - 0.45, DIVE + 0.5, easeInOut)
  const swimming = span(t, SWIM_START, SWIM_END)
  const feetX = t < DIVE - 0.45 ? mix(t, GATHER, DIVE - 0.45, FEET_START, FEET_EDGE, easeInOut) : t < SWIM_START ? mix(t, DIVE - 0.45, SWIM_START, FEET_EDGE, FEET_SWIM_FROM, easeOut) : FEET_SWIM_FROM + (FEET_SWIM_TO - FEET_SWIM_FROM) * easeInOut(swimming)
  // 足は きしに のっている ところから、ぽん と とんで 水に はいる
  const feetY = mix(t, DIVE - 0.45, DIVE + 0.5, BANK_Y, SWIM_Y, easeInOut)
  const arc = Math.sin(span(t, DIVE - 0.2, DIVE + 0.7) * Math.PI) * 9
  const lean = 90 * dive
  const kick = wave(t, 0.34)
  const crawl = swimming > 0 ? wave(t, 1.1) : 0
  const mouth = span(t, DIVE + 0.8, SWIM_START + 0.6)
  // うで: たっている ときは たらす。うつぶせ では まえ(あたま の ほう)へ のばし、かたほうずつ かく
  const hang = { swing: 4, bend: 8 }
  const reachRight = { swing: 178 - 10 * crawl, bend: 6 }
  const reachLeft = { swing: 178 + 10 * crawl, bend: 6 }
  const flutter = Math.min(1, dive * 2) * (t >= DIVE + 0.3 ? 1 : 0)
  const pose: PersonPose = {
    rightArm: mixLimb(hang, reachRight, span(t, DIVE - 0.2, DIVE + 0.5, easeOut)),
    leftArm: mixLimb(hang, reachLeft, span(t, DIVE - 0.2, DIVE + 0.5, easeOut)),
    leftLeg: { swing: -kick * 16 * flutter, bend: 6 + Math.abs(kick) * 10 * flutter },
    rightLeg: { swing: kick * 16 * flutter, bend: 6 + Math.abs(kick) * 10 * flutter },
    head: -50 * mouth,
  }
  const face: Expression = t < GATHER ? 'worried' : t < DIVE + 0.5 ? 'strain' : t < SWIM_END - 0.6 ? 'smile' : 'joy'
  return { x: feetX, y: feetY, build: 'child', height: KID_HEIGHT, facing: 'right', lean, lift: arc, pose, face }
}

/** 水の おく(そこ と 水そう の かべ)。水面 より 下 は あとで うすく かさねる */
function PoolBack({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, easeOut)
  return (
    <g opacity={rise}>
      <rect x="0" y={WATER_Y} width="109" height={109 - WATER_Y} fill={PALETTE.waterDark} />
      {/* きし(ひだり) */}
      <path d={`M-2 ${BANK_Y} H${BANK_EDGE} Q${BANK_EDGE + 3} ${BANK_Y} ${BANK_EDGE + 3} ${BANK_Y + 4} V112 H-2 Z`} fill="#b78b5e" />
      <path d={`M-2 ${BANK_Y} H${BANK_EDGE} Q${BANK_EDGE + 1.6} ${BANK_Y} ${BANK_EDGE + 1.8} ${BANK_Y + 2.2} H-2 Z`} fill={PALETTE.grass} />
    </g>
  )
}

/** 水面 より 下 に かさねる 水。体が すこし すけて 見える。水面 には ちいさな なみ */
function PoolFront({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, easeOut)
  const surface = Array.from({ length: 8 }, (_, i) => {
    const x = BANK_EDGE + 3 + i * 12
    return `Q${(x + 3).toFixed(1)} ${(WATER_Y - 1.1 + wave(t + i * 0.3, 1.6) * 0.9).toFixed(1)} ${(x + 6).toFixed(1)} ${WATER_Y} T${(x + 12).toFixed(1)} ${WATER_Y}`
  }).join(' ')
  return (
    <g opacity={rise}>
      <path d={`M${BANK_EDGE + 3} ${WATER_Y} ${surface} V112 H${BANK_EDGE + 3} Z`} fill={PALETTE.water} opacity="0.38" />
      <path d={`M${BANK_EDGE + 3} ${WATER_Y} ${surface}`} fill="none" stroke={PALETTE.waterLight} strokeWidth="1" strokeLinecap="round" />
      <g stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round" opacity="0.8">
        {[0, 1, 2, 3].map((i) => {
          const sx = 34 + i * 18 + ((t * 4 + i * 5) % 9)
          return <path key={i} d={`M${sx} ${80 + (i % 2) * 8} h5`} />
        })}
      </g>
    </g>
  )
}

/** とびこんだ ときの 水しぶき。つぶが ぽんぽん と 上がって おちる(氵の 3つぶ の あたり) */
function Splash({ t }: SceneProps) {
  const p = span(t, DIVE + 0.35, SPLASH_END + 0.3)
  if (p <= 0 || p >= 1) return null
  const drops = [
    { dx: -2, v: 26, vx: -5 },
    { dx: 3, v: 34, vx: 1 },
    { dx: 7, v: 22, vx: 9 },
    { dx: 11, v: 28, vx: 15 },
  ]
  return (
    <g fill={PALETTE.waterLight} opacity={Math.min(1, (1 - p) * 2)}>
      {drops.map((d) => {
        const sec = p * 1.0
        const y = WATER_Y - d.v * sec * 1.6 + 36 * sec * sec * 1.6
        return <ellipse key={d.dx} cx={FEET_EDGE + 14 + d.dx + d.vx * sec} cy={y} rx="1.5" ry="2.1" />
      })}
    </g>
  )
}

/** あわ: くち の あたり から ふわふわ のぼる */
function Bubbles({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  const show = during(t, SWIM_START + 0.3, SWIM_END, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#ffffff" strokeWidth="0.6">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (((t * 0.7 + offset) % 1) + 1) % 1
        return <circle key={offset} cx={from[0] + p * 2 + Math.sin(p * 9 + offset * 7) * 1.2} cy={from[1] + 2 - p * 9} r={0.8 + p * 1.3} opacity={1 - p} />
      })}
    </g>
  )
}

/** およいだ あとの すじ: 水を かいた あとに ながい すじが のこる */
function Wake({ t }: SceneProps) {
  const swimming = span(t, SWIM_START, SWIM_END)
  if (swimming <= 0) return null
  const tail = FEET_SWIM_FROM + (FEET_SWIM_TO - FEET_SWIM_FROM) * easeInOut(swimming)
  return (
    <g fill="none" stroke="#ffffff" strokeLinecap="round" opacity="0.8">
      <path d={`M${tail - 3} ${WATER_Y + 1.6} H${Math.max(FEET_SWIM_FROM - 4, tail - 14)}`} strokeWidth="0.9" />
      <path d={`M${tail - 6} ${WATER_Y + 4.6} H${Math.max(FEET_SWIM_FROM - 6, tail - 16)}`} strokeWidth="0.7" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const pop = span(t, 0.3, HESITATE, backOut)
  const rig = personRig(kid)
  const head = rig.world.head
  const underwater = t >= DIVE + 0.5
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 12]} clouds={[[52, 8, 0.8]]} tufts={[]} />
        <PoolBack t={t} />
        <Layer opacity={Math.min(1, pop)} scale={Math.max(0.01, pop)} origin={[kid.x, kid.y]}>
          <Person {...kid} look={LOOKS.boy} gaze={0.5} shadow={!underwater} />
        </Layer>
        <PoolFront t={t} />
        <Wake t={t} />
        <Bubbles t={t} from={[head[0] + 3, head[1]]} />
        <Splash t={t} />
        <Sigh x={kid.x + 1} y={kid.y - KID_HEIGHT + 6} p={span(t, HESITATE + 0.2, GATHER, easeOut)} show={during(t, HESITATE + 0.2, GATHER, 0.25)} />
        <Bird x={mix(t, 0, SWIM_END, 112, 30)} y={24 + Math.sin(t * 2) * 2} t={t} flying />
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
    { at: 0, label: '水と きし', sound: 'pop' },
    { at: HESITATE, label: '子が 水を 見て ためらう' },
    { at: GATHER, label: 'ぎゅっと 力を 入れる' },
    { at: DIVE, label: 'とびこむ', sound: 'pop' },
    { at: SWIM_START, label: 'のばして すいすい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '泳 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
