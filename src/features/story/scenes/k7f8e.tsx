/*
 * 美(うつくしい): おまつりの ひ。ひつじの つのの かざりを つけて、ひとが おどる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ハ)  … かざりの 2本の つの(ひつじの つの)
 *   3画目(一)    … つの を のせた 横いた
 *   4画目(丨)    … 横いた を あたまに とめる 柱
 *   5・6画目(一) … あたまに まく 赤い おび と、そこから たれる ひも(だいたい)
 *   7画目(一)    … おどる人の りょうてを 左右に ひろげた うで
 *   8・9画目     … 左右に ひらいた りょうあし(「大」の かたち)
 *
 * ながれ
 *   おまつりの はた が かかる → おどり手が あるいてきて、ちょっと ふあん
 *   → 子が つの の かざりを かかげて はしってくる → 背のびして あたまに のせてあげる
 *   → おどり手は びっくり → うれしくなって おどりだす(子は 手を たたいて おうえん)
 *   → りょうてと りょうあしを ひろげて ぴたっと きまる
 *   → ほね が ひかって、絵が うすくなり、字「美」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, turnAround, walk, type Expression, type LimbAngles, type PersonPose, type Placement, type Point } from '../sceneFigures'

const CHAR = '美'

/** くぎり の時間(秒) */
const DANCER_COME = 0.2
const TURN = 1.6
const CHILD_COME = 1.7
const CHILD_ARRIVE = 3.1
/** かざりを あたまに のせる(とどけはじめ → のった) */
const GIVE = 3.5
const LAND = 4.3
const DANCE = 5.0
const SETTLE = 7.0
const INK = 8.0
const DONE = 10.9
const DURATION = 11.5

const GROUND = 97
const DANCER_X = 54
const DANCER_HEIGHT = 62
const CHILD_X = 35
const CHILD_HEIGHT = 44

const RED = '#e8534a'
const GOLD = '#f4c542'
const HORN = '#f6e7bd'
const HORN_RIDGE = '#cfae6a'

/** かざり(つの・横いた・柱・おび・ひも)。原点 = あたまの てっぺん。r = あたまの 半径 */
function Headdress({ x, y, scale, rotate, r, t }: { readonly x: number; readonly y: number; readonly scale: number; readonly rotate: number; readonly r: number; readonly t: number }) {
  const flutter = wave(t, 0.9) * 1.6
  const horn = (
    <>
      <path d="M-4 -9.5 C-8 -11 -12.5 -14 -14 -21.5 C-14.6 -24 -17.2 -24.4 -17.4 -22" fill="none" stroke={HORN} strokeWidth="3.6" strokeLinecap="round" />
      <path d="M-8.4 -11.4 l-1.3 2.4 M-11.3 -14.6 l-1.8 2 M-13.4 -18.4 l-2 1.4" fill="none" stroke={HORN_RIDGE} strokeWidth="0.8" strokeLinecap="round" />
    </>
  )
  // おびから たれる ひも(あたまの よこ)。さきに きんいろの たま
  const cord = (side: 1 | -1) => (
    <g key={side}>
      <path d={`M${side * (r - 0.6)} 3 q${side * 2.2} 6 ${side * 1.2 + flutter * side} 14.5`} fill="none" stroke={RED} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx={side * (r + 0.6) + flutter * side} cy="18.2" r="1.6" fill={GOLD} />
    </g>
  )
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {cord(-1)}
      {cord(1)}
      <rect x="-1.4" y="-10.5" width="2.8" height="11.5" rx="1.2" fill={PALETTE.wood} />
      {horn}
      <g transform="scale(-1 1)">{horn}</g>
      <rect x="-12" y="-11.8" width="24" height="3.2" rx="1.6" fill="#c8553d" />
      <circle cx="-8" cy="-10.2" r="0.9" fill={GOLD} />
      <circle cx="0" cy="-10.2" r="0.9" fill={GOLD} />
      <circle cx="8" cy="-10.2" r="0.9" fill={GOLD} />
      <rect x={-r - 0.6} y="0.8" width={2 * r + 1.2} height="3.6" rx="1.8" fill={RED} />
      <path d={`M${-r + 1} 2.6 H${r - 1}`} fill="none" stroke="#ffffff" strokeWidth="0.7" strokeDasharray="1.2 1.6" strokeLinecap="round" />
    </g>
  )
}

/** おまつりの はた(ひもに ぶらさがる さんかく)と ちょうちん。ひだり から じゅんに かかる */
function Festival({ t }: SceneProps) {
  const colors = [RED, GOLD, '#59b88a', '#5aa9e6']
  const flags = Array.from({ length: 10 }, (_, i) => {
    const x = 4 + i * 11.4
    const u = (x - 54.5) / 54.5
    return { x, y: 3 + 3 * (1 - u * u), color: colors[i % colors.length], pop: span(t, 0.1 + i * 0.06, 0.45 + i * 0.06, backOut) }
  })
  const sway = wave(t, 2.6) * 2
  return (
    <>
      <path d="M0 3 Q54.5 9 109 3" fill="none" stroke="#7d5435" strokeWidth="0.6" />
      {flags.map((f) => (
        <Layer key={f.x} x={f.x} y={f.y} scale={f.pop} origin={[0, 0]} rotate={sway * 0.4}>
          <path d="M-2.6 0 H2.6 L0 5 Z" fill={f.color} />
        </Layer>
      ))}
      {[8, 100].map((x, i) => (
        <Layer key={x} x={x} y={5} rotate={sway * (i === 0 ? 1 : -1)} origin={[0, 0]} scale={span(t, 0.5 + i * 0.1, 0.9 + i * 0.1, backOut)}>
          <path d="M0 0 V3" stroke="#7d5435" strokeWidth="0.6" />
          <ellipse cx="0" cy="7.4" rx="3.6" ry="4.4" fill={RED} />
          <path d="M-2.4 5 Q0 6.4 2.4 5 M-3.2 8.2 Q0 9.6 3.2 8.2" fill="none" stroke="#b83a33" strokeWidth="0.6" />
          <rect x="-2" y="2.6" width="4" height="1.2" rx="0.5" fill={GOLD} />
          <rect x="-2" y="11" width="4" height="1.2" rx="0.5" fill={GOLD} />
        </Layer>
      ))}
    </>
  )
}

/** おどり手の 場所と かっこう。あるいてきて ふりむき、かざりを もらって おどり、ぴたっと きまる */
function dancerAt(t: number): Placement & { readonly face: Expression; readonly gaze: number } {
  const walking = walk(t, { from: 126, to: DANCER_X, start: DANCER_COME, end: TURN - 0.1, build: 'adult', height: DANCER_HEIGHT, armSwing: 20 })
  const ready = t >= TURN
  const turn = turnAround(t, TURN, 'left', 'front')
  const amt = span(t, DANCE, DANCE + 0.4) * (1 - span(t, SETTLE, SETTLE + 0.5))
  const settle = span(t, SETTLE, SETTLE + 0.8, easeInOut)
  const sway = wave(t, 1.2)
  const hang: LimbAngles = { swing: 4, bend: 6 }
  const armDance = (side: 1 | -1): LimbAngles => ({ swing: 85 + 45 * sway * side, bend: 12 })
  const legDance = (side: 1 | -1): LimbAngles => ({ swing: 5 + 9 * Math.max(0, sway * side), bend: 0 })
  const armEnd: LimbAngles = { swing: 74, bend: 6 }
  const legEnd: LimbAngles = { swing: 22, bend: 0 }
  const pose: PersonPose = ready
    ? {
        rightArm: mixLimb(mixLimb(hang, armDance(1), amt), armEnd, settle),
        leftArm: mixLimb(mixLimb(hang, armDance(-1), amt), armEnd, settle),
        rightLeg: mixLimb(mixLimb({ swing: 0, bend: 0 }, legDance(1), amt), legEnd, settle),
        leftLeg: mixLimb(mixLimb({ swing: 0, bend: 0 }, legDance(-1), amt), legEnd, settle),
      }
    : walking.pose
  const face: Expression = t < TURN ? 'normal' : t < LAND ? 'worried' : t < LAND + 0.7 ? 'surprised' : 'joy'
  return {
    ...walking,
    ...(ready ? turn : {}),
    y: GROUND,
    lean: sway * 3 * amt,
    lift: Math.abs(wave(t, 0.6)) * 2.4 * amt,
    pose,
    face,
    gaze: t < LAND + 0.3 ? -0.9 : 0,
  }
}

/** 子の あるき(かざりを かかげて はしってくる) */
function childWalk(t: number) {
  return walk(t, { from: -26, to: CHILD_X, start: CHILD_COME, end: CHILD_ARRIVE, build: 'child', height: CHILD_HEIGHT, step: CHILD_HEIGHT * 0.4 })
}

/** 子の 場所と かっこう。かざりを かかげて はしってきて、あたまに のせて、手を たたく */
function childAt(t: number, anchor: Point): Placement & { readonly face: Expression } {
  const w = childWalk(t)
  const give = span(t, GIVE, LAND, easeInOut)
  const cheer = span(t, LAND + 0.1, LAND + 0.4)
  const turn = turnAround(t, LAND + 0.1, 'right', 'front')
  const clap = Math.abs(wave(t, 0.5))
  const holding = mixLimb({ to: [anchor[0] - 3, anchor[1] + 1.5] }, { to: [anchor[0] + 3, anchor[1] + 1.5] }, 0.5)
  const hand = (side: 1 | -1): LimbAngles | { readonly to: Point; readonly depth: number } => ({ to: [CHILD_X + side * (1.2 + 3.6 * clap), 69], depth: 4 })
  const hands = (side: 1 | -1) => mixLimb(holding, hand(side), cheer)
  const pose: PersonPose = t < CHILD_ARRIVE
    ? { ...w.pose, leftArm: { to: [anchor[0] - 3, anchor[1] + 1.5] }, rightArm: { to: [anchor[0] + 3, anchor[1] + 1.5] } }
    : { ...w.pose, leftArm: hands(1), rightArm: hands(-1) }
  const hop = Math.abs(wave(t, 0.5)) * 1.8 * during(t, LAND + 0.4, SETTLE + 0.8, 0.2)
  const face: Expression = t < GIVE ? 'smile' : t < LAND ? 'strain' : 'joy'
  return { ...w, ...(t >= LAND + 0.1 ? turn : {}), y: GROUND, lift: Math.sin(give * Math.PI) * 5 + hop, pose, face }
}

/** おんぷ。おどりの あいだ、手びょうし から ふわふわ のぼる */
function Notes({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, LAND + 0.5, SETTLE + 0.5, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 1, 2].map((i) => {
        const p = (t * 0.7 + i / 3) % 1
        const nx = x + Math.sin(p * 6 + i * 2) * 3
        const ny = y - p * 22
        return (
          <g key={i} opacity={Math.sin(p * Math.PI)} fill="#f07f9e" stroke="#f07f9e" strokeWidth="0.8">
            <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8`} fill="none" />
            <ellipse cx={nx - 0.8} cy={ny} rx="1.2" ry="0.9" stroke="none" />
          </g>
        )
      })}
    </g>
  )
}

/** かみふぶき。おどりの あいだ ひらひら ふる */
function Confetti({ t }: SceneProps) {
  const show = during(t, DANCE - 0.2, INK + 0.3, 0.3)
  if (show <= 0) return null
  const colors = [RED, GOLD, '#59b88a', '#5aa9e6', '#f07f9e']
  return (
    <g opacity={show * 0.9}>
      {Array.from({ length: 11 }, (_, i) => {
        const p = ((t * 0.16 + i * 0.37) % 1)
        const x = 6 + i * 9.4 + Math.sin(p * 11 + i) * 4
        return <rect key={i} x={-1} y={-0.6} width="2" height="1.2" rx="0.3" fill={colors[i % colors.length]} transform={`translate(${x} ${6 + p * 88}) rotate(${p * 540 + i * 40})`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const dancer = dancerAt(t)
  const rig = personRig(dancer)
  const headR = rig.body.headR * rig.scale
  const top: Point = [rig.world.head[0], rig.world.head[1] - headR]
  // かざりの いち: 子が かかげる → あたまの上へ とどく → のったあとは あたまについていく
  const carried: Point = [childWalk(t).x + 7, 47]
  const give = span(t, GIVE, LAND, easeInOut)
  const arc = Math.sin(give * Math.PI) * 5
  const anchor: Point = t < GIVE ? carried : t < LAND ? [mix(give, 0, 1, carried[0], top[0]), mix(give, 0, 1, carried[1], top[1]) - arc] : top
  const child = childAt(t, anchor)
  const size = t < LAND ? 0.8 + 0.2 * give : 1 + Math.sin(span(t, LAND, LAND + 0.3) * Math.PI) * 0.12
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Festival t={t} />
        <Confetti t={t} />
        <Person {...dancer} build="adult" look={{ ...LOOKS.man, top: CLOTHES.yellow.top, bottom: '#c8553d' }} />
        <Person {...child} look={LOOKS.girl} />
        <Headdress x={anchor[0]} y={anchor[1]} scale={size} rotate={t < LAND ? 0 : dancer.lean ?? 0} r={headR} t={t} />
        <Notes t={t} x={CHILD_X + 6} y={GROUND - CHILD_HEIGHT - 4} />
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
    { at: 0, label: 'おまつりの はた が かかる', sound: 'pop' },
    { at: DANCER_COME, label: 'おどり手が あるいてくる' },
    { at: CHILD_COME, label: '子が つの の かざりを もってくる' },
    { at: GIVE, label: 'あたまに かざりを のせてあげる', sound: 'pop' },
    { at: DANCE, label: 'うれしくて おどりだす' },
    { at: SETTLE, label: 'ぴたっと きまる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '美 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
