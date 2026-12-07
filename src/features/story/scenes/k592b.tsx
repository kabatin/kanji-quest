/*
 * 夫(おっと): かみを むすんだ 大人の おとこの人に、およめさんが かんざしを さしてあげる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … かみの たばに さした かんざし(あたまの 上の よこ線)
 *   2画目(一)  … 「うれしい!」と ひろげた りょううで(かたの たかさで よこむき)
 *   3画目(ノ)  … 人の 左がわ の どう と あし
 *   4画目(\)   … 人の 右がわ の あし
 *
 * ながれ
 *   かみを むすんだ おとこの人が、かんざしが なくて ちょっと そわそわ している
 *   → およめさんが かんざしを もって あるいてくる
 *   → 手を のばして、むすんだ かみに かんざしを さす
 *   → はっ! として、大よろこびで りょううでを ひろげる(およめさんは ハートを うかべて 先に かえる)
 *   → ほね が ひかって、絵が うすくなり、字「夫」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。
 * かんざしは ここで 描く(1回きりの 小物): およめさんの 手に もたれて、さされる とちゅうで あたまへ うつる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, Person, personRig, turnAround, walk, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '夫'

const GOLD = '#e8b83a'
const BEAD = '#e5463b'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STOP = 2.4
/** 手を のばして、かんざしを さす */
const REACH = 2.6
const PIN = 3.5
const TURN = 4.1
const LEAVE = 4.3
const CHEER = 4.9
const INK = 6.0
const DONE = 9.2
const DURATION = 10

const GROUND = 96
/** 夫の 人(こし)の x。どう と あし が 3・4画目に のる */
const MAN_X = 54
const MAN_HEIGHT = 58
const WIFE_HEIGHT = 54
const WIFE_STOP = 33

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** 夫: 正面で たっている。さいごに うでを よこへ ひろげる(2画目) */
function manProps(t: number): PersonProps {
  const open = span(t, CHEER, CHEER + 0.7, backOut)
  const hang = { swing: 4, bend: 6 }
  const pose: PersonPose = {
    rightArm: mixLimb(hang, { to: [24, 57] }, open),
    leftArm: mixLimb(hang, { to: [86, 55] }, open),
    head: -open * 3,
  }
  const face = t < REACH + 0.5 ? 'worried' : t < PIN + 0.7 ? 'surprised' : 'joy'
  return { x: MAN_X, y: GROUND, build: 'adult', height: MAN_HEIGHT, facing: 'front', look: { ...LOOKS.man, hairStyle: 'bun' }, face, gaze: t < PIN ? -0.8 : 0, pose }
}

/** およめさん: あるいてきて、かんざしを さし、ふりむいて かえる */
function wifeProps(t: number): PersonProps {
  const come = walk(t, { from: -16, to: WIFE_STOP, start: ARRIVE, end: STOP, build: 'adult', height: WIFE_HEIGHT })
  const go = walk(t, { from: WIFE_STOP, to: -18, start: LEAVE, end: LEAVE + 1.3, build: 'adult', height: WIFE_HEIGHT, armSwing: 20 })
  const man = personRig(manProps(t)).world.head
  const up = span(t, REACH, PIN - 0.3, easeInOut) * (1 - span(t, PIN + 0.2, PIN + 0.8, easeInOut))
  // 手は かみの たば の すこし よこ へ。わたし おわったら おろす
  const handGoal: Pt = [man[0] - 6, man[1] - 7]
  const base = t < TURN ? come : { ...go, ...turnAround(t, TURN, 'right', 'left') }
  const rest = base.pose
  const pose: PersonPose = t < TURN ? { ...rest, leftArm: mixLimb(rest.leftArm ?? { swing: 0, bend: 0 }, { to: handGoal }, up), torso: up * 4 } : rest
  return { ...base, y: GROUND, look: LOOKS.woman, face: t < PIN + 0.4 ? 'smile' : 'joy', pose }
}

/** かんざし: よこ に 長い ぼう と、りょうはしの 赤い たま。(x, y) が まんなか */
function Pin({ x, y, width, angle }: { readonly x: number; readonly y: number; readonly width: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <line x1={-width / 2} y1="0" x2={width / 2} y2="0" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={-width / 2} cy="0" r="1.9" fill={BEAD} />
      <circle cx={width / 2} cy="0" r="1.9" fill={BEAD} />
      <circle cx={-width / 2 - 0.5} cy="-0.6" r="0.6" fill="#ffffff" opacity="0.7" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const man = manProps(t)
  const wife = wifeProps(t)
  const manRig = personRig(man)
  const wifeRig = personRig(wife)
  const headR = manRig.body.headR * manRig.scale
  const [hx, hy] = manRig.world.head
  const hand = wifeRig.world.arms.left.end
  // かんざしの おちつく ばしょ: むすんだ かみの たば の あたり
  const target: Pt = [hx, hy - headR * 1.15]
  const fly = span(t, PIN - 0.35, PIN, easeInOut)
  const pinX = lerp(hand[0], target[0], fly)
  const pinY = lerp(hand[1], target[1], fly)
  const pinned = t >= PIN
  const pinWidth = lerp(8, headR * 2.6, fly)
  const pinAngle = lerp(-35, 0, fly)
  const pinShow = span(t, ARRIVE - 0.3, ARRIVE, easeOut)
  const wifeHead = wifeRig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flutter = mix(t, 0, 7, 118, -20)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bird x={flutter} y={14 + Math.sin(t * 1.6) * 3} t={t} flying facing="left" size={0.9} />
        <Person {...wife} />
        <Person {...man} />
        <g opacity={pinShow}>
          <Pin x={pinned ? target[0] : pinX} y={pinned ? target[1] : pinY} width={pinned ? headR * 2.6 : pinWidth} angle={pinned ? 0 : pinAngle} />
        </g>
        <Notice x={hx + headR * 1.6} y={hy - headR * 1.2} r={3.4} show={during(t, PIN, PIN + 0.8, 0.15)} dir={1} />
        <Hearts t={t} x={wifeHead[0] + 2} y={wifeHead[1] - 8} show={during(t, PIN + 0.2, LEAVE + 0.7, 0.25) * (0.6 + 0.4 * wave(t, 1))} />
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
    { at: 0, label: 'かみを むすんだ おとこの人が、かんざしが なくて そわそわ', sound: 'pop' },
    { at: ARRIVE, label: 'およめさんが かんざしを もって あるいてくる' },
    { at: REACH, label: 'かみに かんざしを さす', sound: 'pop' },
    { at: CHEER, label: 'おおよろこびで うでを ひろげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '夫 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
