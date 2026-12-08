/*
 * 仮(かり・かめん): こどもが お面を くるりと うらがえすと、べつの 顔に へんしん。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … こども(ひと)。2画目は こどもの どう と あし、1画目は かた から うでの ほうへ
 *   3〜6画目(反) … ひっくりかえされる お面。3画目は お面の うえ、4〜6画目は お面の まんなか から
 *                  うらがえる(はんたいに なる)かたち。お面は こどもの まえで 字の 右がわ に くる
 *
 * ながれ
 *   こどもが お面を もって あるいてくる → お面を 目の まえに かかげる(にこにこの きつね)
 *   → くるりと うらがえす → うらは こわい 青い おに!「はっ」と びっくり
 *   → すぐに わらいだして 大よろこび → ほね が ひかり、絵が うすくなって 字「仮」になる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Notice, Person, personRig, walk, type Limb } from '../sceneFigures'

const CHAR = '仮'

/** くぎり の時間(秒) */
const WALK_START = 0.4
const WALK_END = 2.0
const RAISE_START = 2.1
const RAISE_END = 3.0
const FLIP_START = 3.5
const FLIP_END = 4.2
const INK = 6.0
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
/** こども(こし)の x。どう と あし が 2画目に のる */
const STAND_X = 26.5
const KID_HEIGHT = 46
/** お面を かかげた ときの 手の 場所 */
const HAND_UP: readonly [number, number] = [43, 59]
/** 手から お面の まんなかまで(ぼうを とおして もつ) */
const MASK_OFFSET_UP: readonly [number, number] = [11, -16]
const MASK_OFFSET_CARRY: readonly [number, number] = [4, -6]
const MASK_R_UP = 15
const MASK_R_CARRY = 7.5

const FOX_FACE = '#fff6e4'
const FOX_RIM = '#e6d3b0'
const FOX_RED = '#e8574f'
const ONI_BLUE = '#4c8fdc'
const ONI_RIM = '#3769ad'
const ONI_HORN = '#ffd24a'
const INK_DARK = '#4a3328'

const CARRY_ARM: Limb = { swing: 12, bend: 28 }

/** お面の おもて: にこにこ きつね。まんなか が 0,0、はんけい 1 */
function FoxFace() {
  return (
    <>
      <path d="M-0.82 -0.5 L-0.95 -1.25 L-0.3 -0.88 Z M0.82 -0.5 L0.95 -1.25 L0.3 -0.88 Z" fill={FOX_RIM} />
      <circle r="1" fill={FOX_RIM} />
      <circle r="0.9" fill={FOX_FACE} />
      <path d="M-0.28 -0.9 Q0 -0.55 0.28 -0.9 Q0 -0.75 -0.28 -0.9 Z" fill={FOX_RED} />
      <circle cx="-0.55" cy="0.28" r="0.2" fill="#f59aa0" />
      <circle cx="0.55" cy="0.28" r="0.2" fill="#f59aa0" />
      <path d="M-0.58 -0.08 Q-0.4 -0.34 -0.2 -0.08 M0.2 -0.08 Q0.4 -0.34 0.58 -0.08" fill="none" stroke={INK_DARK} strokeWidth="0.1" strokeLinecap="round" />
      <path d="M-0.3 0.36 Q0 0.7 0.3 0.36" fill="none" stroke={FOX_RED} strokeWidth="0.11" strokeLinecap="round" />
    </>
  )
}

/** お面の うら: こわい 青い おに */
function OniFace() {
  return (
    <>
      <path d="M-0.62 -0.7 L-0.52 -1.3 L-0.2 -0.85 Z M0.62 -0.7 L0.52 -1.3 L0.2 -0.85 Z" fill={ONI_HORN} />
      <circle r="1" fill={ONI_RIM} />
      <circle r="0.9" fill={ONI_BLUE} />
      <path d="M-0.68 -0.42 L-0.15 -0.18 M0.68 -0.42 L0.15 -0.18" stroke={INK_DARK} strokeWidth="0.15" strokeLinecap="round" />
      <circle cx="-0.38" cy="-0.02" r="0.17" fill="#ffffff" />
      <circle cx="0.38" cy="-0.02" r="0.17" fill="#ffffff" />
      <circle cx="-0.36" cy="0" r="0.08" fill={INK_DARK} />
      <circle cx="0.36" cy="0" r="0.08" fill={INK_DARK} />
      <path d="M-0.44 0.42 Q0 0.2 0.44 0.42 Q0 0.78 -0.44 0.42 Z" fill={INK_DARK} />
      <path d="M-0.26 0.34 L-0.18 0.52 L-0.08 0.34 M0.08 0.34 L0.18 0.52 L0.26 0.34" fill="#ffffff" stroke="#ffffff" strokeWidth="0.03" strokeLinejoin="round" />
    </>
  )
}

/** ぼう つきの お面。flip 0 = おもて、1 = うら(よこ から 見て 細くなって 入れかわる) */
function Mask({ x, y, r, flip, tilt }: { readonly x: number; readonly y: number; readonly r: number; readonly flip: number; readonly tilt: number }) {
  const width = Math.max(0.03, Math.abs(Math.cos(flip * Math.PI)))
  const back = flip >= 0.5
  return (
    <g>
      <line x1={x - MASK_OFFSET_UP[0] * (r / MASK_R_UP)} y1={y - MASK_OFFSET_UP[1] * (r / MASK_R_UP)} x2={x} y2={y} stroke="#b98a52" strokeWidth="1.6" strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${r * width} ${r})`}>{back ? <OniFace /> : <FoxFace />}</g>
    </g>
  )
}

/** うらがえる しゅんかん の きらっ(まわりに 3本) */
function FlipFlash({ x, y, r, show }: { readonly x: number; readonly y: number; readonly r: number; readonly show: number }) {
  if (show <= 0) return null
  const rays = [-60, -90, -120]
  return (
    <g opacity={show} stroke="#ffd24a" strokeWidth="1.3" strokeLinecap="round">
      {rays.map((deg) => {
        const rad = (deg * Math.PI) / 180
        const near = r + 3
        const far = r + 3 + 3.5 * show
        return <line key={deg} x1={x + Math.cos(rad) * near} y1={y + Math.sin(rad) * near} x2={x + Math.cos(rad) * far} y2={y + Math.sin(rad) * far} />
      })}
    </g>
  )
}

/** こども の 場所・ポーズ・顔(あるく → お面を かかげる → うらがえす → 大よろこび) */
function kidAt(t: number) {
  const w = walk(t, { from: STAND_X - 42, to: STAND_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const raise = span(t, RAISE_START, RAISE_END, easeInOut)
  const walking = t < WALK_END
  // うらがえす とき ちょっと ひじを ひく(手首で ひねる つもり)
  const twist = Math.sin(span(t, FLIP_START, FLIP_END) * Math.PI)
  const hand: readonly [number, number] = [HAND_UP[0] - twist * 1.5, HAND_UP[1] + twist * 1.5]
  const arm = mixLimb(CARRY_ARM, { to: hand }, raise)
  const joy = span(t, FLIP_END + 0.5, FLIP_END + 0.9)
  const hop = Math.abs(Math.sin(span(t, FLIP_END + 0.7, FLIP_END + 1.9) * Math.PI * 2)) * 2.2 * joy * (1 - span(t, FLIP_END + 1.5, FLIP_END + 1.9))
  const face = t < FLIP_START + 0.35 ? 'smile' : t < FLIP_END + 0.5 ? 'surprised' : 'joy'
  return { ...w, y: GROUND, lift: hop, pose: { ...w.pose, leftArm: walking && raise <= 0 ? { ...CARRY_ARM, swing: 12 } : arm }, face, look: LOOKS.boy } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const raise = span(t, RAISE_START, RAISE_END, easeInOut)
  const flip = span(t, FLIP_START, FLIP_END, easeInOut)
  const offX = mix(t, RAISE_START, RAISE_END, MASK_OFFSET_CARRY[0], MASK_OFFSET_UP[0], easeInOut)
  const offY = mix(t, RAISE_START, RAISE_END, MASK_OFFSET_CARRY[1], MASK_OFFSET_UP[1], easeInOut)
  const maskR = (MASK_R_CARRY + (MASK_R_UP - MASK_R_CARRY) * raise) * (1 + Math.sin(flip * Math.PI) * 0.08)
  const mx = hand[0] + offX
  const my = hand[1] + offY
  const tilt = Math.sin(flip * Math.PI) * -10
  const bounce = backOut(span(t, WALK_START - 0.3, WALK_START + 0.2))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={Math.min(1, bounce)}>
          <Person {...kid} />
          <Mask x={mx} y={my} r={Math.max(0, maskR)} flip={flip} tilt={tilt} />
        </Layer>
        <FlipFlash x={mx} y={my} r={maskR} show={during(t, FLIP_START + 0.3, FLIP_END + 0.4, 0.15)} />
        <Notice x={head[0] + 1} y={head[1] - 11} r={4} show={during(t, FLIP_END - 0.1, FLIP_END + 0.7, 0.12)} />
        <Bird x={mix(t, 0, DONE, 112, 70, easeOut)} y={11 + Math.sin(t * 2) * 1.5} t={t} flying />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'こどもが お面を もって あるいてくる', sound: 'pop' },
    { at: RAISE_START, label: 'お面を かかげる(にこにこ きつね)' },
    { at: FLIP_START, label: 'くるりと うらがえす', sound: 'pop' },
    { at: FLIP_END, label: 'うらは こわい おに! でも 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '仮 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

