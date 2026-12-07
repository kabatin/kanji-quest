/*
 * 滋(しげる): 水を もらって、草が しげる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … 水。左の 池の ほとりの、水の しずく と ゆれる 水面
 *   4・5画目        … 草の いちばん上の ふたつの 若葉
 *   6画目(一)       … 草の よこに のびた 大きな えだ
 *   7・8・10・11画目 … えだ から たれさがる つる(さきが くるんと まがる)
 *   9・12画目       … つるの さきの 小さな 葉
 *   (まんなかの くき は 字の 画では ない。えだ を 下から ささえる)
 *
 * ながれ
 *   ひからびた 小さな なえ。子が ふくろう しょんぼり(あつくて 水が ない)
 *   → くるっと むきを かえて 池へ あるき、バケツに 水を くむ
 *   → 水を はこんで、なえの うえで バケツを かたむける
 *   → 草が ぐんぐん のびて しげり、子は 大よろこび(ちょうちょも くる)
 *   → ほね が ひかって、絵が うすくなり、字「滋」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bucket, Butterfly, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Pond, Sweat, Tuft, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '滋'

/** くぎり の時間(秒) */
const LOOK_END = 1.1
const WALK_A = 1.4
const WALK_A_END = 2.3
const DIP = 2.4
const TURN_BACK = 3.5
const WALK_B = 3.9
const WALK_B_END = 4.9
const POUR = 5.0
const GROW = 5.5
const JOY = 6.3
const INK = 8.0
const DONE = 10.8
const DURATION = 11.4

const GROUND = 96
const CHILD_HEIGHT = 44
/** 子が はじめに 立つ ところ と、池の ほとり と、なえの そば */
const START_X = 52
const POND_SIDE_X = 32
const POUR_X = 51
/** なえ(草)の ねもと。まんなかの くき の x */
const PLANT_X = 66
const BUCKET_WIDTH = 8
/** バケツの とって を 手に もつ ので、バケツの まんなか は 手の すこし 下 */
const BUCKET_DROP = BUCKET_WIDTH * 0.9 * 0.95
/** 池の水面に バケツを いれる とき の 手の いち */
const DIP_HAND: readonly [number, number] = [24, 84]
/** バケツを かたむける とき の 手の いち(なえの 少し 上) */
const POUR_HAND: readonly [number, number] = [61.5, 72]
const HANG = { swing: 6, bend: 12 }

const DRY_LEAF = '#b9ae6c'
const DRY_STEM = '#a89a5c'
const STEM = '#6aa65a'

/** 草。ねもと を じく に、ちいさな なえ から ぐんぐん のびる。水を もらうまで は しおれて 黄色い */
function Plant({ t }: SceneProps) {
  const alive = span(t, GROW - 0.1, GROW + 1.1)
  const grown = span(t, GROW, GROW + 2.1, backOut)
  const size = 0.16 + 0.84 * grown
  const droop = (1 - alive) * 24
  const leaf = mixColor(DRY_LEAF, PALETTE.leaf, alive)
  const leafDark = mixColor(DRY_LEAF, PALETTE.leafDark, alive)
  const stem = mixColor(DRY_STEM, STEM, alive)
  const sway = wave(t, 3) * 1.2 * alive
  return (
    <Layer scale={Math.max(0.01, size)} origin={[PLANT_X, GROUND + 1]} rotate={droop + sway}>
      <path d={`M${PLANT_X} 97 Q${PLANT_X - 2} 70 ${PLANT_X} 38`} fill="none" stroke={stem} strokeWidth="3.4" strokeLinecap="round" />
      <Bone char={CHAR} n={6} color={stem} width={3.6} />
      {/* えだ の うえの わかば(4・5画目) */}
      {[4, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={leaf} width={6} />
      ))}
      {/* えだ から たれる つる(7・8・10・11画目) と、さきの 葉(9・12画目) */}
      {[7, 8, 10, 11].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={leafDark} width={3.2} />
      ))}
      {[9, 12].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={leaf} width={5.4} />
      ))}
      {/* えだ の しげみ */}
      {[
        [44, 37],
        [57, 37.5],
        [76, 36.5],
        [90, 36.5],
      ].map(([cx, cy]) => (
        <g key={cx} opacity={alive}>
          <circle cx={cx} cy={cy} r="4.4" fill={leafDark} />
          <circle cx={cx - 1} cy={cy - 1.4} r="3" fill={leaf} />
        </g>
      ))}
    </Layer>
  )
}

/** バケツを もつ 手 の がわ(横むき の てまえ) */
const nearArm = (facing: string) => (facing === 'left' ? 'rightArm' : 'leftArm')

/** 子の いち・向き・うで・かお。バケツの もちかた で うで が きまる */
function childAt(t: number) {
  const stand = { x: START_X, facing: 'right' as const, squash: 1, moving: false }
  const a = walk(t, { from: START_X, to: POND_SIDE_X, start: WALK_A, end: WALK_A_END, build: 'child', height: CHILD_HEIGHT, armSwing: 14 })
  const b = walk(t, { from: POND_SIDE_X, to: POUR_X, start: WALK_B, end: WALK_B_END, build: 'child', height: CHILD_HEIGHT, armSwing: 14 })
  const base = t < LOOK_END ? { ...stand, pose: {} as PersonPose } : t < TURN_BACK ? { ...a, ...turnAround(t, LOOK_END, 'right', 'left') } : { ...b, ...turnAround(t, TURN_BACK, 'left', 'right') }
  const dip = span(t, DIP, DIP + 0.45, easeInOut) * (1 - span(t, DIP + 0.85, DIP + 1.2, easeInOut))
  const pour = span(t, POUR, POUR + 0.5, easeInOut) * (1 - span(t, POUR + 1.1, POUR + 1.5, easeInOut))
  const joy = span(t, JOY, JOY + 0.3)
  const key = nearArm(base.facing)
  const carry = mixLimb(mixLimb(HANG, { to: DIP_HAND }, dip), { to: POUR_HAND }, pour)
  const hop = Math.abs(wave(t - JOY, 0.5)) * 2.6 * during(t, JOY, DONE - 0.4, 0.15)
  const face: Expression = t < DIP ? 'sad' : t < POUR ? 'normal' : t < GROW + 0.4 ? 'worried' : t < JOY ? 'surprised' : 'joy'
  const pose: PersonPose = {
    ...base.pose,
    [key]: carry,
    torso: (t < DIP + 1.3 && t >= DIP ? 36 * dip : 0) + pour * 6,
    head: t < LOOK_END ? 10 : dip * 8 + pour * 6,
  }
  // よろこび: 手の バケツを おろして りょうて を あげる
  const cheer = joy > 0 ? { leftArm: mixLimb(HANG, { swing: 150, bend: 10 + wave(t, 0.5) * 10 }, joy), rightArm: mixLimb(HANG, { swing: 150, bend: 10 - wave(t, 0.5) * 10 }, joy) } : {}
  return { ...base, y: GROUND, build: 'child' as const, height: CHILD_HEIGHT, look: LOOKS.girl, face, lift: hop, pose: joy > 0 ? { ...pose, ...cheer } : pose, dip, pour, joy }
}

/** バケツ。手に ぶらさげ、池で 水を くみ、なえの うえで かたむける */
function PailAndStream({ t, hand, dip, pour, joy }: { readonly t: number; readonly hand: readonly [number, number]; readonly dip: number; readonly pour: number; readonly joy: number }) {
  if (joy > 0.5) return null
  const tilt = 80 * pour
  const filled = t > DIP + 0.55 && pour < 0.55
  // かたむけた バケツの ふち(みず が こぼれる ところ)
  const rad = (tilt * Math.PI) / 180
  const rimX = (BUCKET_WIDTH / 2) * Math.cos(rad) - BUCKET_WIDTH * 0.405 * Math.sin(rad)
  const rimY = (BUCKET_WIDTH / 2) * Math.sin(rad) + BUCKET_WIDTH * 0.405 * Math.cos(rad)
  const lip: readonly [number, number] = [hand[0] + rimX, hand[1] + rimY]
  const flow = span(t, POUR + 0.35, POUR + 0.55) * (1 - span(t, POUR + 1.0, POUR + 1.2))
  const fall = Math.max(1, 92 - lip[1])
  return (
    <>
      <Layer rotate={tilt} origin={hand}>
        <Bucket x={hand[0]} y={hand[1] + BUCKET_DROP} width={BUCKET_WIDTH} water={filled} />
      </Layer>
      {flow > 0 && (
        <g opacity={flow}>
          <path d={`M${lip[0]} ${lip[1]} Q${lip[0] - 1.2} ${lip[1] + fall * 0.5} ${lip[0] - 0.4} 92`} fill="none" stroke={PALETTE.water} strokeWidth="1.8" strokeLinecap="round" />
          {[0, 0.5].map((offset) => {
            const p = (((t * 2.4 + offset) % 1) + 1) % 1
            return <ellipse key={offset} cx={lip[0] - 0.8} cy={lip[1] + p * fall} rx="0.9" ry="1.3" fill={PALETTE.waterLight} />
          })}
          <ellipse cx={lip[0] - 0.4} cy="92.6" rx={2.4 + Math.abs(wave(t, 0.3)) * 1.2} ry="0.8" fill={PALETTE.waterLight} opacity="0.8" />
        </g>
      )}
      {dip > 0.4 && t < DIP + 1 && <ellipse cx={hand[0] - 0.5} cy={hand[1] + BUCKET_DROP - 3.2} rx={2 + dip * 2.5} ry="0.9" fill="none" stroke={PALETTE.waterLight} strokeWidth="0.7" />}
    </>
  )
}

/** くさ が しげった あと、ちょうちょ が とんで くる(うれしさ を 出す) */
function Flutter({ t }: SceneProps) {
  const p = span(t, GROW + 2.2, INK + 0.2)
  if (p <= 0 || p >= 1) return null
  return <Butterfly x={106 - p * 40 + Math.sin(p * 11) * 4} y={26 + p * 12 + Math.sin(p * 7) * 4} t={t} />
}

/** なえの まわりに、水を もらって 草が ぽつぽつ はえる */
function Tufts({ t }: SceneProps) {
  const show = span(t, GROW + 1.2, GROW + 2.2, backOut)
  if (show <= 0) return null
  return (
    <Layer scale={show} origin={[76, 97]}>
      <Tuft x={72} y={97.5} />
      <Tuft x={98} y={97} size={1.1} />
      <Tuft x={84} y={98} size={0.9} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = childAt(t)
  const { dip, pour, joy, ...props } = kid
  const rig = personRig(props)
  const hand = rig.world.arms[props.facing === 'left' ? 'right' : 'left'].end
  const head = rig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 13]} clouds={[[56, 5, 0.75]]} tufts={[4, 40, 100]} />
        <Pond t={t} x={16} y={89} rx={13} ry={4.6} fill={span(t, 0, 0.6, easeOut)} />
        <Tufts t={t} />
        <Plant t={t} />
        <Person {...props} />
        <PailAndStream t={t} hand={hand} dip={dip} pour={pour} joy={joy} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 4} show={during(t, 0.5, LOOK_END + 0.2, 0.2)} />
        <Flutter t={t} />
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
    { at: 0, label: 'かれかけた なえ と、しょんぼりした 子', sound: 'pop' },
    { at: WALK_A, label: '池へ 水を くみに いく' },
    { at: DIP, label: 'バケツに 水を くむ', sound: 'pop' },
    { at: WALK_B, label: '水を はこぶ' },
    { at: POUR, label: 'なえに 水を かける', sound: 'pop' },
    { at: GROW, label: '草が ぐんぐん しげる' },
    { at: JOY, label: '子は 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '滋 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
