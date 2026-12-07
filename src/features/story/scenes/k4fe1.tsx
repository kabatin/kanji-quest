/*
 * 信(しんじる): ともだちの 「かならず いくよ」を しんじて、じっと まつ。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … まっている 子の うで(ぱっと かけだす ときに、うしろへ ふった 手)
 *   2画目(丨)   … まっている 子の どう と あし
 *   3画目(丶)   … ふきだしの てっぺんで ぴかっと ひかる しるし
 *   4・5・6画目 … ふきだしの 中の、ことば の 3ぎょう(ともだちの やくそく)
 *   7・8・9画目 … 「まちあわせ」の 木の ふだ(わく と 足もと)
 *
 * ながれ
 *   ともだちが かけてきて、「かならず いくよ!」と やくそく(ふきだし)→ いったん かえっていく
 *   → 子は ひとり まつ。日が かたむき、「ほんとに くるかな」と ふあんに なる
 *   → でも やくそくの ことば(ふきだし)を おもいだして、むねに 手を あてて しんじる
 *   → ともだちが はしって もどってくる。子は うれしくて かけだす
 *   → ほね が ひかって、絵が うすくなり、字「信」が のこる
 *
 * 人は Person。あるきは walk、はしりは run、ふりむきは turnAround。
 * まつ子は 1画目・2画目に あわせて x=28 に 立つ(背は teen)。ともだちは child。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sigh, turnAround, walk, run, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '信'

/** くぎり の時間(秒) */
const FRIEND_IN = 0.3
const PROMISE = 1.5
const FRIEND_TURN = 3.2
const FRIEND_OUT = 3.4
const WAITING = 4.3
const DOUBT = 5.2
const BELIEVE = 6.1
const FRIEND_BACK = 6.8
const ARRIVED = 8.0
const INK = 9.0
const DONE = 11.5
const DURATION = 12

const GROUND = 96
/** まつ子(こし)の x。どう と あし が 2画目に のる */
const WAIT_X = 28
const WAIT_HEIGHT = 52
/** ともだちが やくそくを する 場所 */
const FRIEND_X = 97
const FRIEND_HEIGHT = 42
/** 1画目の 書きおわり(かけだす ときに ふった 手の 先) */
const HAND_GOAL: readonly [number, number] = [11.5, 62.5]

const BUBBLE_FILL = '#ffffff'
const BUBBLE_EDGE = '#cfd8e3'
const TEXT_LINE = '#8d98a8'
const WOOD = '#c99a62'
const WOOD_DARK = '#a5764b'
const WOOD_LIGHT = '#e0b883'

/** まつ子の 場所と かっこう */
function waiterAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'smile' | 'worried' | 'joy' | 'sad' } {
  const sway = wave(t, 2.6)
  const idle = t >= WAITING && t < BELIEVE ? sway : 0
  // 「ほんとかな」: うつむいて、かたを おとす
  const doubt = during(t, DOUBT, BELIEVE, 0.35)
  // しんじる: 手を むねに あてる
  const trust = span(t, BELIEVE, BELIEVE + 0.5, easeOut) * (1 - span(t, ARRIVED - 0.1, ARRIVED + 0.3))
  // かけだす: まえへ かたむき、うしろへ ふった うで が 1画目に のびる
  const dash = span(t, ARRIVED, ARRIVED + 0.5, backOut)
  const hang = { swing: 3, bend: 8 }
  const chest: PersonPose['leftArm'] = { to: [WAIT_X + 5, 68] }
  const nod = during(t, FRIEND_TURN - 0.2, FRIEND_OUT + 0.3, 0.2) * 9
  const pose: PersonPose = {
    rightArm: mixLimb(hang, { to: HAND_GOAL }, dash),
    leftArm: mixLimb(hang, chest, trust),
    torso: idle * 0.8 + dash * 8,
    head: nod + doubt * 14 + idle * 1.2 - dash * 3,
  }
  const face = t < PROMISE ? 'normal' : t < PROMISE + 0.8 ? 'surprised' : t < DOUBT ? 'smile' : t < BELIEVE ? 'worried' : t < FRIEND_BACK ? 'smile' : 'joy'
  const jump = t >= ARRIVED + 0.3 ? Math.abs(Math.sin((t - ARRIVED - 0.3) * 6)) * 2.2 * (1 - span(t, ARRIVED + 0.9, ARRIVED + 1.1)) : 0
  return { x: WAIT_X, y: GROUND, facing: 'right', lean: dash * 6, lift: jump, pose, face }
}

/** ともだちの 場所と かっこう(かけてくる → やくそく → かえる → はしって もどる) */
function friendAt(t: number): Placement {
  const inn = walk(t, { from: 125, to: FRIEND_X, start: FRIEND_IN, end: PROMISE - 0.2, build: 'child', height: FRIEND_HEIGHT, step: 14, armSwing: 40 })
  const out = walk(t, { from: FRIEND_X, to: 125, start: FRIEND_OUT, end: WAITING - 0.2, build: 'child', height: FRIEND_HEIGHT })
  const back = run(t, { from: 125, to: 54, start: FRIEND_BACK, end: ARRIVED - 0.1, build: 'child', height: FRIEND_HEIGHT })
  if (t < FRIEND_TURN) {
    // やくそくの あいだは 手を ふって はなす
    const talk = during(t, PROMISE, FRIEND_TURN - 0.2, 0.2)
    const gesture: PersonPose = { ...inn.pose, rightArm: mixLimb(inn.pose.rightArm ?? { swing: 3, bend: 8 }, { swing: 80, bend: 30 }, talk * (0.6 + 0.4 * wave(t, 0.5))) }
    return { ...inn, y: GROUND, pose: gesture }
  }
  if (t < FRIEND_OUT) return { ...inn, ...turnAround(t, FRIEND_TURN, 'left', 'right'), y: GROUND }
  if (t < FRIEND_BACK) return { ...out, y: GROUND }
  return { ...back, y: GROUND }
}

/** ふきだし(ともだちの ことば / おもいだした ことば)。ほね の 3ぎょう と しるし つき */
function Bubble({ t }: SceneProps) {
  const spoken = span(t, PROMISE, PROMISE + 0.45, backOut)
  const gone = 1 - span(t, FRIEND_TURN + 0.1, FRIEND_OUT + 0.4)
  const recall = span(t, BELIEVE - 0.3, BELIEVE + 0.3, backOut)
  const shown = Math.max(0, spoken) * gone + (t >= BELIEVE - 0.3 ? Math.max(0, recall) : 0)
  if (shown <= 0) return null
  const thinking = t >= BELIEVE - 0.3
  const scale = Math.min(1, shown)
  // ことば の 3ぎょう は 左から じゅんに あらわれる
  const lineAt = (k: number) => span(t, (thinking ? BELIEVE : PROMISE + 0.3) + k * 0.18, (thinking ? BELIEVE : PROMISE + 0.3) + k * 0.18 + 0.4)
  return (
    <Layer scale={scale} origin={[68, 66]}>
      <rect x="38" y="20" width="62" height="48" rx="9" fill={BUBBLE_FILL} stroke={BUBBLE_EDGE} strokeWidth="1.2" />
      {thinking ? (
        <>
          <circle cx="37" cy="66" r="2.6" fill={BUBBLE_FILL} stroke={BUBBLE_EDGE} strokeWidth="1" />
          <circle cx="33.5" cy="72" r="1.7" fill={BUBBLE_FILL} stroke={BUBBLE_EDGE} strokeWidth="1" />
        </>
      ) : (
        <path d="M86 66 L96 70 L93 58 Z" fill={BUBBLE_FILL} stroke={BUBBLE_EDGE} strokeWidth="1.2" strokeLinejoin="round" />
      )}
      {/* 3画目: ふきだしの てっぺんの ぴかっ(たいせつな ことば の しるし) */}
      <Bone char={CHAR} n={3} color={PALETTE.sun} width={3} opacity={Math.min(1, lineAt(0) * 2)} />
      {[4, 5, 6].map((n, i) => (
        <Bone key={n} char={CHAR} n={n} color={TEXT_LINE} width={2.4} to={lineAt(i)} />
      ))}
    </Layer>
  )
}

/** まちあわせの 木の ふだ。わく が 7・8・9画目 */
function Signboard({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  return (
    <Layer scaleY={grow} origin={[68, 96]}>
      <rect x="56" y="90" width="3.2" height="7" rx="1" fill={WOOD_DARK} />
      <rect x="77" y="90" width="3.2" height="7" rx="1" fill={WOOD_DARK} />
      <rect x="52" y="72" width="32" height="20" rx="2.4" fill={WOOD} />
      <rect x="54.6" y="74.6" width="26.8" height="14.8" rx="1.4" fill={WOOD_LIGHT} />
      {/* 木の め */}
      <path d="M58 80 q4 -1.6 8 0 M68 85 q5 1.4 10 0" fill="none" stroke={WOOD} strokeWidth="0.9" strokeLinecap="round" />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const waiter = waiterAt(t)
  const friend = friendAt(t)
  const head = personRig(waiter).world.head
  const dusk = mix(t, WAITING - 0.3, BELIEVE, 0, 1, easeInOut) * (1 - span(t, ARRIVED, ARRIVED + 1.2) * 0.6)
  const friendFace = t < PROMISE ? 'normal' : t < FRIEND_TURN ? 'joy' : t < FRIEND_BACK ? 'smile' : 'joy'
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={dusk} sun={[14, mix(t, WAITING - 0.3, BELIEVE, 13, 52, easeInOut)]} />
        <Signboard t={t} />
        <Person {...waiter} build="teen" height={WAIT_HEIGHT} look={LOOKS.boy} />
        <Bubble t={t} />
        <Person {...friend} y={GROUND} build="child" look={LOOKS.girl} face={friendFace} />
        <Question x={head[0] + 8} y={head[1] - 10} show={during(t, DOUBT + 0.1, BELIEVE - 0.1, 0.2)} t={t} />
        <Sigh x={head[0] + 5} y={head[1] + 5} p={span(t, DOUBT + 0.5, BELIEVE, easeOut)} show={during(t, DOUBT + 0.5, BELIEVE, 0.2)} dir={1} />
        <Hearts t={t} x={head[0] + 4} y={head[1] - 6} show={during(t, ARRIVED, INK - 0.2, 0.3)} />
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
    { at: 0, label: 'まちあわせの ふだ', sound: 'pop' },
    { at: PROMISE, label: 'ともだちが「かならず いくよ」と やくそく', sound: 'pop' },
    { at: WAITING, label: 'ひとり まつ。日が かたむく' },
    { at: DOUBT, label: 'ほんとうに くるかな…' },
    { at: BELIEVE, label: 'やくそくを おもいだして、しんじる', sound: 'pop' },
    { at: FRIEND_BACK, label: 'ともだちが はしって くる!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '信 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
