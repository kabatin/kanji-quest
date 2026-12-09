/*
 * 尊(とうとい): おまつりの日、大事な つぼを 手で そっと ささげる。
 *
 * ほね(画と絵の対応)
 *   1・2画目  … つぼから ゆらゆら のぼる 湯気(おさけの においが ふわっと)
 *   3画目(一)  … つぼの ふた(よこに ひろい わらの ふた)
 *   4・5画目   … つぼの 胴(まるい おなか)
 *   6・7画目   … つぼの つや(光の すじ)
 *   8・9画目   … つぼに まいた 赤い なわ
 *   10画目(一) … つぼを のせる 台の 天板(ささげる 手の 高さ)
 *   11・12画目 … 台の あし(11画目は 手の たて線、12画目は 点)
 *   (部位: 酋=つぼ が 1〜9画目、寸=て が 10〜12画目)
 *
 * ながれ
 *   台の上に 大きな つぼ。湯気が のぼる → 子どもが きんちょうして あるいてくる(あせ)
 *   → 台の まえで せいざ して、ふかく おじぎ → 両手を そっと さしあげて ささげる
 *   → 子どもが ほっと にっこり、湯気が ふえる
 *   → ほね が ひかって、絵が うすくなり、字「尊」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '尊'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.6
/** おじぎ → ささげる */
const BOW = 3.3
const RISE = 4.2
const OFFER = 4.7
const INK = 6.6
const DONE = 9.5
const DURATION = 10.4

const GROUND = 96
const CHILD_X = 19
/** 子どもが 手を のばす 先(つぼを のせた 台の 手前の かど) */
const HAND_GOAL: readonly [number, number] = [32, 70.5]

const CLAY = '#c98a4e'
const CLAY_DARK = '#a96f3a'
const CLAY_LIGHT = '#e8b57c'
const ROPE = '#d6483f'
const STRAW = '#e2c374'
/** 空が うすい 色なので、湯気は 少し 青みの ある 白 */
const STEAM = '#b9d3e6'

/** 台(ざぶとん みたいな 天板 と あし)。10〜12画目の 線の まま */
function Stand({ t }: SceneProps) {
  const pop = span(t, 0, 0.5, backOut)
  return (
    <Layer scaleY={pop} origin={[55, GROUND]}>
      <ellipse cx="56" cy="97.4" rx="38" ry="2.6" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={11} color={PALETTE.barkDark} width={4.4} />
      <Bone char={CHAR} n={12} color={PALETTE.barkDark} width={4} />
      <Bone char={CHAR} n={10} color={PALETTE.bark} width={4.8} />
    </Layer>
  )
}

/** 大きな つぼ。台の 天板(y 74)の 上に のる */
function Jar({ t }: SceneProps) {
  const pop = span(t, 0.15, 0.8, backOut)
  const glow = during(t, OFFER + 0.2, INK, 0.5)
  return (
    <Layer scale={pop} origin={[54, 74]}>
      {/* ささげた とき、つぼが ほんのり あたたかく ひかる */}
      <ellipse cx="54" cy="54" rx="34" ry="30" fill="#ffe08a" opacity={glow * 0.35} />
      {/* くび と 胴 */}
      <rect x="40" y="27" width="28" height="9" rx="2" fill={CLAY_DARK} />
      <path d="M34 35 L74 35 Q81 54 76.5 66 Q74.5 74 68 74 L40 74 Q33.5 74 31.5 66 Q27 54 34 35 Z" fill={CLAY} />
      {/* 胴の かげ(右がわ) */}
      <path d="M68 36 Q76 54 71.5 66 Q70 73 65 74 L68 74 Q74.5 74 76.5 66 Q81 54 74 35 Z" fill={CLAY_DARK} opacity="0.6" />
      {/* 光の すじ(6・7画目) */}
      <Bone char={CHAR} n={6} color={CLAY_LIGHT} width={2} />
      <Bone char={CHAR} n={7} color={CLAY_LIGHT} width={1.8} />
      {/* 赤い なわ(8・9画目) */}
      <Bone char={CHAR} n={8} color={ROPE} width={2.2} />
      <Bone char={CHAR} n={9} color={ROPE} width={2.2} />
      {/* わらの ふた(3画目) */}
      <Bone char={CHAR} n={3} color={STRAW} width={5} />
      <circle cx="54" cy="21.5" r="2.6" fill={STRAW} />
    </Layer>
  )
}

/** ふたの すき間から ゆらゆら のぼる 湯気(1・2画目の あたり)。ささげる ころ ふえる */
function Steam({ t }: SceneProps) {
  const show = span(t, 0.9, 1.6)
  if (show <= 0) return null
  const rich = 0.55 + 0.45 * span(t, OFFER, OFFER + 1.2)
  return (
    <g opacity={show * rich} fill="none" stroke={STEAM} strokeWidth="2.6" strokeLinecap="round">
      <path d={`M${33 + wave(t, 2.2) * 1.2} 22 q${3 + wave(t, 1.6, 1) * 1.6} -4 ${1.5} -8 q-1.5 -3 ${2} -5`} />
      <path d={`M${66 - wave(t, 2.4, 2) * 1.2} 22 q${-3 - wave(t, 1.8) * 1.6} -4 ${-1.5} -8 q1.5 -3 ${-2} -5`} />
    </g>
  )
}

/** 子ども(主役)。あるく → せいざ → おじぎ → 両手を さしあげる */
function childAt(t: number): PersonProps {
  const w = walk(t, { from: -16, to: CHILD_X, start: WALK, end: ARRIVE, build: 'child', height: 44, armSwing: 12 })
  const seat = span(t, ARRIVE, ARRIVE + 0.7, easeInOut)
  const bow = span(t, BOW, BOW + 0.7, easeInOut) * (1 - span(t, RISE, RISE + 0.6, easeInOut))
  const lift = span(t, OFFER, OFFER + 1.0, easeInOut)
  // あるく とちゅうは おなかの まえで 両手を そろえる(きんちょう)
  const base = mixPose(w.pose, posture('seiza', 'right'), seat)
  const arm = mixLimb({ swing: 30, bend: 50 }, { to: HAND_GOAL }, lift)
  const pose = t < ARRIVE ? { ...w.pose, torso: 4 } : { ...base, leftArm: arm, rightArm: arm, torso: 4 + bow * 40 - lift * 3, head: 6 + bow * 8 - lift * 14 }
  const face = t < ARRIVE ? 'worried' : t < RISE ? 'closed' : t < OFFER + 0.6 ? 'normal' : 'smile'
  return { ...w, y: GROUND, look: LOOKS.girl, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const child = childAt(t)
  const head = personRig(child).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const birdFly = span(t, 0.2, 2.6)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[88, 16]} />
        <Stand t={t} />
        <Jar t={t} />
        <Steam t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...child} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 6} show={during(t, WALK + 0.3, ARRIVE, 0.2)} />
        </Layer>
        {birdFly > 0 && birdFly < 1 ? <Bird x={112 - birdFly * 120} y={10 + Math.sin(birdFly * 5) * 3} t={t} flying /> : null}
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
    { at: 0, label: '台の 上に 大きな つぼ', sound: 'pop' },
    { at: WALK, label: '子どもが きんちょうして あるいてくる' },
    { at: ARRIVE, label: '台の まえで せいざ' },
    { at: BOW, label: 'ふかく おじぎ' },
    { at: OFFER, label: '両手を そっと さしあげて ささげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '尊 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
