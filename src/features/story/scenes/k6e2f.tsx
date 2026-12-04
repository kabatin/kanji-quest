/*
 * 港(みなと): ふねが うみを すすんで、きしに とまる。
 *
 * ほね(画と絵の対応)
 *   氵(1・2・3画目)  … ふねが かきわけた なみの しぶき(ふねの まわりの みず)
 *   4画目(一)         … ほばしらの うえの よこぎ(上の ほ を つるす)
 *   5・6画目(丨)      … ふたつの ほばしら
 *   7画目(一)         … ほの したの よこぎ(ほを たたむ とき ここに あつまる)
 *   8・9画目(ノ・ヽ)  … ほばしら から ふねの りょうはし へ はる ロープ
 *   10・11・12画目    … ふねの せんしつ(きゃびん) と、ふねの そこの まるみ
 *
 * ながれ
 *   きしに ついた おじさんが、うみを みて ふねを まつ。ふねの こども せんちょう は
 *   ながい たびで つかれて、手を かざして みなとを さがす。
 *   → きしの 人に きづいて だいよろこび。ふねが ゆっくり すすんで、ほを たたんで きしに とまる。
 *   → ふたりが 手を ふる(かもめも とぶ)
 *   → ほね が ひかって、絵が うすくなり、字「港」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Hills, Hearts, LOOKS, Notice, PALETTE, Person, personRig, Sigh, Sun, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '港'

/** くぎり の時間(秒) */
const SAIL_START = 0.5
const SAIL_END = 4.6
const NOTICE = 1.9
const FURL = 3.7
const INK = 7.0
const DONE = 10.3
const DURATION = 11

/** うみの 水面、きしの うえ、ふねの かんぱん(y) */
const SEA_Y = 88
const QUAY_TOP = 84
const QUAY_RIGHT = 20
const DECK_Y = 75
/** ふねが はじめに いる 場所(ついた とき より 右へ ずれて いる ぶん) */
const START_OFFSET = 46

const HULL = '#b8774a'
const HULL_DARK = '#8f5733'
const SAIL = '#ffffff'
const SAIL_SHADE = '#e6d3ad'
const QUAY = '#b9b2a6'
const QUAY_DARK = '#8f887c'
const ROPE = '#7a5a3e'

/** 海の なみ。左右に ゆれる 線で、y が 水面 */
function wavePath(t: number, y: number, amp: number, phase: number): string {
  const pts: string[] = []
  for (let x = -2; x <= 111; x += 3) {
    pts.push(`${x} ${Math.round((y + Math.sin(x * 0.28 + t * 2.2 + phase) * amp) * 100) / 100}`)
  }
  return `M${pts.join(' L')} L111 112 L-2 112 Z`
}

/** ほ。たたむ とき は したの へり が うえの よこぎ まで あがる */
function SailCloth({ x0, x1, furl, billow }: { readonly x0: number; readonly x1: number; readonly furl: number; readonly billow: number }) {
  const top = 28.6
  const bottom = 45 - 14.5 * furl
  const mid = (x0 + x1) / 2
  const belly = (1 - furl) * (2.4 + billow)
  return (
    <>
      <path d={`M${x0} ${top} L${x1} ${top} L${x1} ${bottom} Q${mid} ${bottom + belly} ${x0} ${bottom} Z`} fill={SAIL} stroke="#d9c49a" strokeWidth="0.6" strokeLinejoin="round" />
      <path d={`M${mid} ${top} L${x1} ${top} L${x1} ${bottom} Q${(mid + x1) / 2} ${bottom + belly} ${mid} ${bottom + belly * 0.6} Z`} fill={SAIL_SHADE} opacity="0.7" />
    </>
  )
}

/** ふね ぜんたい(ついた ときの 場所が 基準。かんぱん の たかさ が DECK_Y) */
function Ship({ t, furl, speed }: { readonly t: number; readonly furl: number; readonly speed: number }) {
  const flap = wave(t, 0.5) * 1.2
  return (
    <>
      {/* ほ(ほばしらの うしろ) */}
      <SailCloth x0={43} x1={61} furl={furl} billow={speed * 1.4} />
      <SailCloth x0={62} x1={80} furl={furl} billow={speed * 1.4} />
      {/* よこぎ: 4画目(うえ)と 7画目(した) */}
      <Bone char={CHAR} n={4} color={PALETTE.barkDark} width={1.7} />
      <Bone char={CHAR} n={7} color={PALETTE.barkDark} width={1.7} />
      {/* ふたつの ほばしら(5・6画目)。かんぱん まで のびる */}
      <path d="M52.3 15 L52.3 75" stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M70.3 14 L70.3 75" stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" />
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={2.4} />
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={2.4} />
      {/* ほばしらの さきの はた */}
      <path d={`M70.8 14.4 L${79 + flap} ${16.4 + flap * 0.3} L70.8 19 Z`} fill={PALETTE.heart} />
      {/* ロープ(8・9画目): ほばしら から ふねの りょうはし へ */}
      <Bone char={CHAR} n={8} color={ROPE} width={0.9} />
      <Bone char={CHAR} n={9} color={ROPE} width={0.9} />
      {/* せんしつ(10・11・12画目) */}
      <rect x="47.5" y="61" width="26" height="14.5" rx="1.6" fill="#f2e2c4" />
      <path d="M47 61.5 L74 61.5 L72.6 59 L48.4 59 Z" fill={PALETTE.roof} />
      <rect x="51" y="64.5" width="7" height="6" rx="1" fill={PALETTE.windowLight} />
      <rect x="62" y="64.5" width="7" height="6" rx="1" fill={PALETTE.windowLight} />
      {/* ふなぞこ(まるい 船体) */}
      <path d="M28 74 L100 74 Q99 91 86 94.4 L44 94.4 Q31 90 28 74 Z" fill={HULL} />
      <path d="M29 82 Q64 85.5 99.2 82 Q98.4 88 95 90.6 Q64 92.5 33 90.6 Q30 87 29 82 Z" fill={HULL_DARK} opacity="0.6" />
      <rect x="28" y="73.2" width="72" height="3" rx="1.4" fill="#e1a36f" />
      {/* まる まど */}
      <circle cx="40" cy="83" r="2" fill={PALETTE.windowLight} />
      <circle cx="88" cy="83" r="2" fill={PALETTE.windowLight} />
    </>
  )
}

/** きしの 石がき と、ロープを むすぶ くい */
function Quay() {
  return (
    <>
      <rect x="-2" y={QUAY_TOP} width={QUAY_RIGHT + 2} height="30" fill={QUAY} />
      <rect x="-2" y={QUAY_TOP} width={QUAY_RIGHT + 2} height="2.4" fill="#d6d0c4" />
      <path d={`M${QUAY_RIGHT} ${QUAY_TOP} L${QUAY_RIGHT} 112 L${QUAY_RIGHT - 2.6} 112 L${QUAY_RIGHT - 2.6} ${QUAY_TOP} Z`} fill={QUAY_DARK} opacity="0.5" />
      <path d="M-2 94 H17 M-2 104 H17 M7 86.4 V94 M12 94 V104 M3 94 V104" stroke={QUAY_DARK} strokeWidth="0.5" fill="none" opacity="0.7" />
      {/* くい */}
      <rect x="15.6" y="80.2" width="3.2" height="4.4" rx="1" fill="#5d5a55" />
      <rect x="15" y="79.4" width="4.4" height="1.8" rx="0.9" fill="#77746e" />
    </>
  )
}

/** きしの おじさん: 左から あるいて きて、うみを みて、ふねに きづいて 手を ふる */
function dockman(t: number) {
  const w = walk(t, { from: -12, to: 9, start: 0.3, end: 1.6, build: 'adult', height: 56, armSwing: 16 })
  const arrived = t >= 1.6
  const see = span(t, 1.6, 2.0)
  const waving = span(t, NOTICE + 0.5, NOTICE + 0.9)
  // 手を かざして さがす → 手を ふる
  const wavePose = { swing: 135 + wave(t, 0.7) * 18, bend: 30 }
  const shade: PersonPose = { leftArm: { swing: 118, bend: 78 } }
  const pose: PersonPose = arrived ? { leftArm: waving > 0 ? wavePose : shade.leftArm } : w.pose
  const face = !arrived ? 'normal' : t < NOTICE + 0.5 ? 'normal' : 'joy'
  return { ...w, y: QUAY_TOP, pose, face, see } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const sail = span(t, SAIL_START, SAIL_END, easeOut)
  const offset = START_OFFSET * (1 - sail)
  const speed = Math.max(0, 1 - span(t, FURL - 0.4, SAIL_END))
  const furl = span(t, FURL, FURL + 1.1, easeInOut)
  // ふねの ゆれ(とまると おだやかに)
  const bob = wave(t, 2.1) * (0.5 + 0.8 * speed)
  const pitch = wave(t, 2.9) * (0.7 + 1.2 * speed)

  // こども せんちょう: ふねの へさき に 立つ。かんぱん の 上
  const capX = 38.5
  const capFace = t < NOTICE ? 'worried' : t < NOTICE + 0.5 ? 'surprised' : 'joy'
  const capBase = { x: capX, y: DECK_Y, build: 'child', height: 44, facing: 'left' } as const
  const capHead = personRig({ ...capBase, pose: {} }).world.head
  // さがす とき は 手を かざす。きづいた あと は 手を ふる
  const search = 1 - span(t, NOTICE - 0.1, NOTICE + 0.2)
  const shadeHand = { to: [capHead[0] - 5.5, capHead[1] - 1.2] as readonly [number, number] }
  const capPose: PersonPose = {
    rightArm: t < NOTICE + 0.3 ? shadeHand : { to: [capHead[0] - 17, capHead[1] - 8 + wave(t, 0.62) * 4] },
    leftArm: t > NOTICE + 1.2 ? { to: [capHead[0] - 3 + wave(t, 0.62, 0.3) * 3, capHead[1] - 14] } : { swing: 4, bend: 8 },
    head: t < NOTICE ? -5 + wave(t, 1.6) * 3 : 0,
    torso: search * 3,
  }
  const man = dockman(t)
  const manHead = personRig({ x: man.x, y: man.y, build: 'adult', height: 56, facing: man.facing, pose: man.pose }).world.head

  const gull = span(t, 4.8, 6.8)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={95} y={13} r={6} />
        <Clouds t={t} at={[[18, 22, 1], [72, 8, 0.8]]} speed={1.2} />
        <Hills y={-2} />
        {/* うみ(うしろ) */}
        <path d={wavePath(t, SEA_Y, 0.5, 0)} fill={PALETTE.water} />
        <path d={wavePath(t, SEA_Y + 5, 0.4, 2)} fill={PALETTE.waterDark} opacity="0.55" />
        {/* ふね */}
        <Layer x={offset} y={bob} rotate={pitch * 0.25} origin={[64, 90]}>
          <Ship t={t} furl={furl} speed={speed} />
          <Person {...capBase} pose={capPose} face={capFace} look={{ ...LOOKS.boy, hat: 'cap' }} />
        </Layer>
        {/* うみ(ふねの まえ)。ふねの そこが みずに つかる */}
        <path d={wavePath(t, SEA_Y + 1.6, 0.7, 1)} fill={PALETTE.water} opacity="0.85" />
        <path d={wavePath(t, SEA_Y + 8, 0.6, 3.5)} fill={PALETTE.waterDark} opacity="0.5" />
        {/* へさき の しぶき(1・2・3画目の あたり)。すすんでいる ときだけ */}
        <g opacity={speed}>
          {[0, 1, 2].map((i) => {
            const p = (t * 1.6 + i / 3) % 1
            return <circle key={i} cx={27 + offset - p * 7} cy={SEA_Y - 1 - Math.sin(p * Math.PI) * 5} r={1.3 * (1 - p * 0.4)} fill={PALETTE.waterLight} opacity={1 - p} />
          })}
          <path d={`M${100 + offset} ${SEA_Y + 0.5} q4 -1 8 0 M${106 + offset} ${SEA_Y + 2.8} q4 -1 8 0`} stroke={PALETTE.waterLight} strokeWidth="0.9" fill="none" strokeLinecap="round" />
        </g>
        <Quay />
        <Person {...man} />
        <Sweat t={t} x={capX + offset - 8} y={capHead[1] - 4 + bob} show={during(t, 0.5, NOTICE, 0.2)} />
        <Sigh x={capX + offset - 8} y={capHead[1] + 4 + bob} p={span(t, 0.9, NOTICE)} show={during(t, 0.9, NOTICE, 0.2)} dir={-1} />
        <Notice x={manHead[0] + 5} y={manHead[1] - 8} r={4.4} show={during(t, 1.6, 2.5, 0.15)} dir={1} />
        <Hearts t={t} x={capX + offset + 4} y={capHead[1] - 8 + bob} show={during(t, NOTICE + 0.9, INK - 0.4, 0.3)} />
        {/* かもめ */}
        <Bird x={112 - gull * 80} y={12 + Math.sin(gull * 6) * 3} t={t} flying facing="left" size={0.9} />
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
    { at: 0, label: 'きしで ふねを まつ', sound: 'pop' },
    { at: SAIL_START, label: 'ふねが うみの 上を すすむ' },
    { at: NOTICE, label: 'きしの 人に きづいて だいよろこび', sound: 'pop' },
    { at: FURL, label: 'ほを たたんで、きしに とまる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '港 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
