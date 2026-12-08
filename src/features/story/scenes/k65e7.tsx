/*
 * 旧(きゅう): ぼうを 1本 立てた、むかしの 日時計。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)    … 子が 地面に 立てた ぼう(日時計の ぼう)
 *   2〜5画目(日) … おひさま(ぼうの よこで ひかる)。まわりの わく は 「日」の かたち
 *
 * ながれ
 *   子が ぼうを かついで あるいてくる → 地面に ずん と 立てる
 *   → おひさま が のぼると、ぼうの かげ が うごいて みじかく なる
 *   → 「あれ?」と ふしぎそうに かげを 見る → 「かげで じかんが わかる!」と 気づいて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「旧」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, Notice, PALETTE, Person, Question, walk, type PersonPose } from '../sceneFigures'

const CHAR = '旧'

/** くぎり の時間(秒) */
const ARRIVE = 2.4
/** ぼうを 地面へ ずん と 立てる */
const PLANT = 2.5
const PLANTED = 2.85
/** 手を はなして、かげ を 見る */
const LOOK = 3.2
/** 気づく → よろこぶ */
const NOTICE = 5.4
const JOY = 6.0
const INK = 7.5
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
/** 1画目: ぼう の x、足もと(地面に さす ところ)、てっぺん */
const POLE_X = 24.7
const POLE_FOOT = 93
/** 子 の x。ぼう の すぐ よこ に たつ */
const KID_X = 34
/** ぼうを かついで いる あいだ、地面から うかせる 高さ */
const CARRY_LIFT = 8
/** おひさま の おおきさ。2〜5画目の「日」の わく の なか に おさまる */
const SUN_R = 19

/** おひさま の のぼりぐあい(0 = 朝、1 = ひる) */
function sunRise(t: number): number {
  return span(t, 0.4, 6.8, easeInOut)
}

/** ぼうの かげ の ながさ。おひさま が たかい ほど みじかい */
function shadowLength(t: number): number {
  return 21 - 13 * sunRise(t)
}

function Sun({ t }: SceneProps) {
  const rise = sunRise(t)
  const x = mix(t, 0.4, 6.8, 104, 66, easeInOut)
  const y = mix(t, 0.4, 6.8, 80, 56, easeInOut)
  const spin = t * 14
  return (
    <Layer x={x} y={y}>
      <circle r={SUN_R + 6 + rise * 2} fill="#fff1a8" opacity={0.35} />
      <g transform={`rotate(${spin})`} stroke="#ffc83d" strokeWidth="2.2" strokeLinecap="round">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path key={i} d={`M${SUN_R + 2.2} 0 L${SUN_R + 5} 0`} transform={`rotate(${i * 45})`} />
        ))}
      </g>
      <circle r={SUN_R} fill="#ffd24a" />
      <circle cx={-3} cy={-3} r={SUN_R - 5} fill="#ffe27d" />
    </Layer>
  )
}

/** ぼうの かげ。ぼうの 足もとから ひだり へ のびる(おひさま は みぎ) */
function Shadow({ t }: SceneProps) {
  const grow = span(t, PLANTED - 0.1, PLANTED + 0.3)
  if (grow <= 0) return null
  const tx = POLE_X - shadowLength(t) * grow
  return <path d={`M${POLE_X + 1.7} ${POLE_FOOT + 0.8} L${POLE_X - 1.7} ${POLE_FOOT + 1} L${tx} 96.6 L${tx + 1.2} 97.8 L${POLE_X + 1.5} 97.2 Z`} fill="#2a3a2a" opacity={0.34} />
}

/** かげ の さき に ころがる 小石。さっきは ここ だった、と わかる しるし */
function Pebble({ t, at }: { readonly t: number; readonly at: number }) {
  const show = span(t, at, at + 0.3, backOut)
  if (show <= 0) return null
  const tip = POLE_X - shadowLength(at)
  return (
    <>
      <ellipse cx={tip - 1.4} cy={97.9} rx={2.6 * show} ry={1.3 * show} fill="#8a8f98" />
      <ellipse cx={tip - 1.9} cy={97.4} rx={1.5 * show} ry={0.7 * show} fill="#b9bec6" />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  // 子: おくの みぎ から ぼうを かついで あるいてくる
  const w = walk(t, { from: 125, to: KID_X, start: 0.2, end: ARRIVE, build: 'child', height: 44, armSwing: 14 })
  const planting = span(t, PLANT, PLANTED, easeIn)
  const lift = CARRY_LIFT * (1 - planting)
  // ぼう は 子の 手の ところ(子の すこし ひだり)に ある
  const poleDx = w.x - KID_X
  const grip: readonly [number, number] = [POLE_X + poleDx + 0.3, 72 - lift]

  const hang = { swing: 3, bend: 10 }
  const pointing = span(t, JOY, JOY + 0.5, easeInOut)
  const afterPlant = mixLimb(hang, { to: [14, 86] }, pointing)
  const release = span(t, PLANTED, PLANTED + 0.3, easeOut)
  const rightArm = t < PLANTED ? { to: grip } : t < PLANTED + 0.3 ? mixLimb({ to: grip }, hang, release) : afterPlant
  const pose: PersonPose = { ...(t < PLANTED ? w.pose : {}), rightArm, ...(t >= LOOK && t < NOTICE ? { head: 4 } : {}) }
  const face = t < PLANT ? 'normal' : t < PLANTED ? 'strain' : t < LOOK + 0.3 ? 'smile' : t < NOTICE ? 'normal' : t < JOY ? 'surprised' : 'joy'
  const looking = t >= LOOK && t < JOY
  const headTop = 96 - 44 - 4

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[[96, 16, 0.8]]} />
        <Sun t={t} />
        <Shadow t={t} />
        <Pebble t={t} at={3.5} />
        <Pebble t={t} at={5.0} />
        {/* 1画目: ぼう。かついでいる あいだは 地面から うく */}
        <Layer x={poleDx} y={-lift}>
          <Bone char={CHAR} n={1} color={PALETTE.bark} width={4.4} />
          <circle cx={POLE_X - 0.6} cy={25} r="2.7" fill={PALETTE.barkDark} />
        </Layer>
        <Dust x={POLE_X} y={POLE_FOOT + 2} p={span(t, PLANTED - 0.05, PLANTED + 0.6)} reach={5} />
        <Person {...w} y={GROUND} look={LOOKS.boy} face={face} gazeY={looking ? 1 : 0} pose={pose} />
        <Question x={KID_X + 6} y={headTop - 4} show={during(t, LOOK + 0.4, NOTICE, 0.25)} t={t} size={8} />
        <Notice x={KID_X} y={headTop + 2} r={9} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
        <Bird x={mix(t, 3.8, 9, 122, -12)} y={14 + wave(t, 1.3) * 2} t={t} flying size={0.9} />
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
    { at: 0, label: '子が ぼうを かついで あるいてくる', sound: 'pop' },
    { at: PLANT, label: 'ぼうを 地面に ずん と 立てる', sound: 'pop' },
    { at: LOOK, label: 'おひさま が のぼって、かげ が うごく' },
    { at: NOTICE, label: 'かげで じかんが わかる! と 気づく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '旧 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
