/*
 * 研(とぐ): おじいさんが、かたい いし(といし)で ほうちょうを ごしごし とぐ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … いわやま の てっぺん(ひさし の ように でた ところ)
 *   2画目(ノ)  … いわやま の ななめの がけ(左がわ)
 *   3画目(丨)  … といし の だい(左の あし)
 *   4画目(口)  … といし(大きな 四角い いし)
 *   5画目(一)  … といし を のせた だい の いた
 *   6・7画目   … ほうちょうを かける たな の 上の よこぼう と まんなかの よこぼう
 *   8・9画目   … たな の 左右の はしら
 *   (石 = いわやま と といし、开 = ほうちょう かけ の たな)
 *
 * ながれ
 *   いわやま・といし・たな が できる → おじいさんが かたい ほうちょうを もって きて こまった かお
 *   → といし に みず を かけて ごしごし(あせ・みず の しぶき) → ぴかぴかに なって にっこり
 *   → たな に ほうちょうを かける → ほね が ひかって、絵が うすくなり、字「研」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixColor, PALETTE, Person, personRig, Sweat, turnAround, walk, type PersonProps, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '研'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
const SCRUB = 3.3
const SHINE = 5.9
const TURN = 6.6
const HANG = 7.4
const INK = 8.6
const DONE = 11.3
const DURATION = 12

const GROUND = 96
/** おじいさん の 立つ x(といし と たな の まんなか) */
const STAND_X = 54
const HEIGHT = 56

/** ほうちょう を かける ところ(よこぼう 7画目 の 上) */
const HOOK: Point = [71, 47]
/** といし の 上の面(ここで とぐ) */
const STONE_TOP = 52.5

const BLADE_LEN = 15
const HANDLE_LEN = 6

/** いわやま: 1・2画目 の 線で かこむ */
function CliffRock({ t }: SceneProps) {
  const rise = span(t, 0, 0.6, backOut)
  return (
    <Layer scaleY={rise} origin={[28, GROUND]}>
      <path d="M15 27.6 L45.2 25.3 L48 45 L48 98 L8 98 L12.8 67.8 L26 30.2 Z" fill="#9b9588" stroke="#9b9588" strokeWidth="3" strokeLinejoin="round" />
      <path d="M26 31 L13.8 67 L11 98 L20 98 L21 68 Z" fill="#847e72" />
      <path d="M17 27.8 L45 25.8 L46.4 29.5 L19 31 Z" fill="#b7b1a3" />
      <path d="M36 36 q3 4 1 9 M32 80 q4 2 6 6" fill="none" stroke="#847e72" strokeWidth="1.1" strokeLinecap="round" />
    </Layer>
  )
}

/** といし と だい */
function Whetstone({ t }: SceneProps) {
  const grow = span(t, 0.25, 0.85, backOut)
  const wet = span(t, SCRUB, SCRUB + 0.4)
  return (
    <Layer scaleY={grow} origin={[34, GROUND]}>
      {/* だい の あし(3画目 が 左の あし) */}
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={2.6} from={0.35} />
      <rect x="39.5" y="76" width="2.8" height="20" rx="1" fill={PALETTE.bark} />
      <rect x="23" y="73" width="22" height="3.6" rx="1.4" fill={PALETTE.barkDark} />
      {/* といし(4画目 の 四角) */}
      <rect x="24.2" y="52.5" width="19.4" height="20.6" rx="2.6" fill="#c3c9d1" />
      <rect x="24.2" y="52.5" width="19.4" height="4" rx="2" fill="#e0e5ea" />
      <rect x="40" y="56.5" width="3.6" height="16.6" rx="1.4" fill="#a9b0ba" />
      <ellipse cx="33.6" cy={STONE_TOP + 1.2} rx={8 * wet} ry="0.9" fill={PALETTE.water} opacity="0.85" />
    </Layer>
  )
}

/** ほうちょう かけ の たな(开: 6・7画目 の よこぼう、8・9画目 の はしら) */
function Rack({ t }: SceneProps) {
  const grow = span(t, 0.4, 1.1, backOut)
  return (
    <Layer scaleY={grow} origin={[70, GROUND]}>
      <Bone char={CHAR} n={8} color={PALETTE.bark} width={3.4} />
      <Bone char={CHAR} n={9} color={PALETTE.bark} width={3.4} />
      <Bone char={CHAR} n={6} color={PALETTE.barkDark} width={3} />
      <Bone char={CHAR} n={7} color={PALETTE.barkDark} width={3} />
      {/* かけ て ある くぎ */}
      <circle cx={HOOK[0]} cy={HOOK[1] - 0.2} r="1.1" fill="#6b6b72" />
    </Layer>
  )
}

/** ほうちょう。(hx, hy) が にぎる ところ。angle: 0 = 右、90 = 下、180 = 左 へ 刃が むく */
function Knife({ x, y, angle, sharp, flash }: { readonly x: number; readonly y: number; readonly angle: number; readonly sharp: number; readonly flash: number }) {
  const blade = mixColor('#a39f98', '#eef6fc', sharp)
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      {/* にぎり(手の うしろ) */}
      <rect x={-HANDLE_LEN} y="-1.2" width={HANDLE_LEN + 1} height="2.4" rx="1.1" fill="#7a4b2c" />
      {/* 刃(うえ が みね、した が は) */}
      <path d={`M1 -1.6 L${BLADE_LEN} -1.2 Q${BLADE_LEN + 1.6} 0.2 ${BLADE_LEN - 1} 1.9 L1 1.9 Z`} fill={blade} />
      <path d={`M2 1.1 L${BLADE_LEN - 1.5} 1.1`} stroke="#ffffff" strokeWidth="0.5" strokeLinecap="round" opacity={0.3 + 0.6 * sharp} />
      <g opacity={flash}>
        <path d={`M${BLADE_LEN - 4} -3.6 v5.4 M${BLADE_LEN - 6.7} -0.9 h5.4`} stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" />
      </g>
    </g>
  )
}

/** といし の うえ で すべる ほうちょう の しぶき */
function Splash({ t }: SceneProps) {
  const show = during(t, SCRUB + 0.3, SHINE - 0.2, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.water}>
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t * 2.2 + offset) % 1)
        return <circle key={offset} cx={44.5 + p * 4.5} cy={STONE_TOP - 1 - Math.sin(p * Math.PI) * 4.5 + p * 3} r={0.9 * (1 - p * 0.4)} opacity={1 - p * 0.6} />
      })}
    </g>
  )
}

/** といし に みず を かける ところ から、ごしごし まで の おじいさん */
function elderAt(t: number): PersonProps & { readonly hand: Point; readonly bladeAt: Point; readonly angle: number; readonly sharp: number } {
  const walking = walk(t, { from: 118, to: STAND_X, start: WALK, end: ARRIVE, build: 'elder', height: HEIGHT, armSwing: 14 })
  const scrubbing = during(t, SCRUB, SHINE, 0.15)
  const scrubX = wave(t - SCRUB, 0.55) * 3.2
  const turned = t >= TURN
  const sharp = span(t, SCRUB + 0.3, SHINE - 0.2)
  // かたい ほうちょう を まえに だして まじまじ 見る → とぐ → かかげて 見る → たなへ
  const lift = span(t, SHINE - 0.3, SHINE + 0.2, easeInOut)
  const hangReach = span(t, TURN + 0.3, HANG, easeInOut)
  const sharpenHand: Point = [44 + scrubX, 51]
  const heldUp: Point = [47, 41]
  const hookHand: Point = [HOOK[0] - 2, HOOK[1] + 1]
  const waiting: Point = [49, 60]
  const stoneHand = mixPoint(waiting, sharpenHand, span(t, ARRIVE + 0.6, SCRUB))
  const raised = mixPoint(stoneHand, heldUp, lift)
  const hand = t < TURN ? raised : mixPoint([53, 55], hookHand, hangReach)
  const angle = t < TURN ? (t < SHINE - 0.3 ? mix(t, ARRIVE, SCRUB, 100, 180) : mix(t, SHINE - 0.3, SHINE + 0.2, 180, 120)) : mix(t, TURN + 0.3, HANG, 120, 90, easeInOut)
  const near = turned ? 'leftArm' : 'rightArm'
  const free = turned ? 'rightArm' : 'leftArm'
  const held = t >= ARRIVE - 0.3
  const holding = { to: hand }
  const idle = { swing: 6, bend: 12 }
  const pose: PersonPose =
    t < ARRIVE
      ? { ...walking.pose, [near]: walking.pose[near] }
      : {
          [near]: held ? holding : idle,
          // あいて の て: ほうちょうの せ を おさえる
          [free]: scrubbing > 0 || (t > ARRIVE + 0.6 && t < TURN) ? { to: [hand[0] - 8 + (turned ? 0 : 0), hand[1] + 0.5] as Point } : idle,
          torso: mix(t, SCRUB - 0.4, SCRUB, 0, 7) * (1 - lift) + mixTurnLean(t),
          head: mix(t, ARRIVE, ARRIVE + 0.4, 4, 8) * (1 - lift),
        }
  const face = t < ARRIVE ? 'worried' : t < SCRUB ? 'worried' : t < SHINE ? 'strain' : 'smile'
  const gazeY = t < SHINE - 0.3 ? 1 : 0
  const turn = turnAround(t, TURN, 'left', 'right')
  const base = t < TURN ? { ...walking, facing: 'left' as const } : { ...walking, ...turn }
  return { ...base, y: GROUND, pose, face, gazeY, look: LOOKS.elder, bladeAt: hand, hand, angle, sharp, build: 'elder', height: HEIGHT, held: undefined } as never
}

function mixPoint(a: Point, b: Point, k: number): Point {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
}

function mixTurnLean(t: number): number {
  return -span(t, TURN, TURN + 0.5) * 14 * (1 - span(t, TURN + 0.5, TURN + 1))
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const { hand, angle, sharp, bladeAt, ...person } = elderAt(t)
  void bladeAt
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const hung = t >= HANG + 0.25
  const rig = personRig(person as PersonProps)
  const head = rig.world.head
  const flash = during(t, SHINE - 0.1, SHINE + 0.6, 0.15)
  const walkHand = rig.world.arms[t < TURN ? 'right' : 'left'].end as Point
  const knifePos: Point = hung ? [HOOK[0], HOOK[1] + 1.5] : t < ARRIVE ? walkHand : hand
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <CliffRock t={t} />
        <Whetstone t={t} />
        <Rack t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...(person as PersonProps)} />
          <Sweat t={t} x={head[0] + (t < TURN ? 8 : -8)} y={head[1] - 6} show={during(t, SCRUB + 0.6, SHINE - 0.2, 0.2)} />
        </Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}><Knife x={knifePos[0]} y={knifePos[1]} angle={hung ? 90 : angle} sharp={hung ? 1 : sharp} flash={hung ? during(t, HANG + 0.25, HANG + 0.9, 0.15) : flash} /></Layer>
        <Splash t={t} />
        <Bird x={118 - span(t, 1.5, 4.5, easeOut) * 30} y={14 + Math.sin(t * 2) * 1.2} t={t} flying size={0.8} />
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
    { at: 0, label: 'いわと といし と たな が できる', sound: 'pop' },
    { at: WALK, label: 'おじいさんが かたい ほうちょうを もってくる' },
    { at: SCRUB, label: 'といしで ごしごし とぐ', sound: 'pop' },
    { at: SHINE, label: 'ぴかぴかに なって にっこり' },
    { at: HANG, label: 'たなに かける' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '研 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
