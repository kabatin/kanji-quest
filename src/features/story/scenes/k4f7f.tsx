/*
 * 使(つかう): おかあさんが こどもに おつかいを たのむ。ひとに しごとを してもらう。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … おつかいに でかける こどもの、あたま から まえへ のばした うで(かご を もつ 手)
 *   2画目(丨)  … こども の どう と あし
 *   3画目(一)  … おうち の ひさし(のき)
 *   4・5・6画目(口) … おうち の まど
 *   7画目(丿)  … おかあさん の せなか と あし(だいたい おなじ むき)
 *   8画目(乀)  … おかあさん の ちかくの のきした から のびる 道
 *
 * ながれ
 *   おうち が できる → おかあさん が でてくる → こどもが あるいてくる
 *   → おかあさん「これ おつかい おねがいね」と かご を わたす → こども は はっと して、うれしそうに うけとる
 *   → くるっと むきを かえ、「いってきまーす!」と かごを かかげる → ほね が ひかって、絵が うすくなり、字「使」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Hearts, LOOKS, mixLimb, Notice, Person, personRig, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '使'

/** くぎり の時間(秒) */
const MOTHER = 0.7
const COME = 1.0
const MEET = 2.3
/** おかあさん が かご を さし出す */
const OFFER = 2.5
const TAKE = 3.5
const TURN = 4.5
const CHEER = 5.0
const INK = 6.0
const DONE = 8.8
const DURATION = 9.6

const GROUND = 97
const KID_X = 26
const KID_HEIGHT = 44
const MOM_X = 66
const MOM_HEIGHT = 58

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** かご を わたす ばしょ(ふたりの あいだ) */
const HANDOVER: Pt = [45, 71]
/** 1画目の かきおわり(かごを かかげた 手先) */
const HAND_GOAL: Pt = [10.5, 60]

/** おうち: かべ・ひさし・まど・とびら。やね の した の ひさし が 3画目、まど が 4〜6画目 */
function House({ t }: SceneProps) {
  const rise = span(t, 0, 0.6, backOut)
  const roof = span(t, 0.25, 0.7, backOut)
  return (
    <>
      <Layer scaleY={rise} origin={[66, GROUND]}>
        <rect x="40" y="30" width="52" height={GROUND - 30 + 2} rx="1.5" fill="#f3e2c0" />
        <rect x="40" y="82" width="52" height="17" fill="#e6cf9f" />
        {/* まど(4・5・6画目の 口) */}
        <rect x="44" y="41" width="42" height="19" rx="1.4" fill="#fffaf0" />
        <rect x="46" y="43" width="38" height="15" rx="1" fill="#bfe3f7" />
        <path d="M65 43 V58" stroke="#fffaf0" strokeWidth="1.4" />
      </Layer>
      <Layer scale={roof} origin={[66, 28]}>
        {/* ひさし(3画目) */}
        <path d="M38 31 L45 20 H87 L94 31 Z" fill="#d8674d" />
        <path d="M38 31 H94" stroke="#a84a37" strokeWidth="1.6" strokeLinecap="round" />
        <Bone char={CHAR} n={3} color="#a84a37" width={1.4} />
      </Layer>
    </>
  )
}

/** おかあさん の でかたと かっこう。かご を さし出して わたし、にこにこ みおくる */
function motherAt(t: number): PersonProps {
  const give = span(t, OFFER, OFFER + 0.4, easeOut) * (1 - span(t, TAKE + 0.1, TAKE + 0.5, easeInOut))
  const reach: Limb = { to: HANDOVER }
  const rest: Limb = { swing: 4, bend: 10 }
  const wave2 = wave(t, 0.5) * 12
  // うけとったあと、もう 片方の 手を ふって みおくる
  const bye = span(t, CHEER, CHEER + 0.3)
  const far: Limb = mixLimb({ swing: 4, bend: 8 }, { swing: 120 + wave2, bend: 25 }, bye)
  const talking = during(t, MEET, TAKE, 0.2)
  return {
    x: MOM_X,
    y: GROUND,
    build: 'adult',
    height: MOM_HEIGHT,
    facing: 'left',
    look: LOOKS.woman,
    face: t > TAKE + 0.4 ? 'joy' : 'smile',
    gaze: 0,
    gazeY: 0.3 * talking,
    opacity: span(t, MOTHER, MOTHER + 0.15),
    // ひとつ の うで で かご を さし出す(ふたりの うち、てまえ の うで)
    pose: { rightArm: mixLimb(rest, reach, give), leftArm: far, head: -3 * talking },
  }
}

/** こども: あるいてきて、おつかいを たのまれ、かごを もって むきを かえる */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -22, to: KID_X, start: COME, end: MEET, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'left')
  const take = span(t, TAKE - 0.2, TAKE + 0.2, easeOut)
  const holdHand: Limb = { to: HANDOVER }
  const down: Limb = { swing: 4, bend: 8 }
  // うけとった かご を、むきを かえたら たかく かかげる(1画目の 先)
  const cheer = span(t, CHEER, CHEER + 0.5, easeInOut)
  const carry: Limb = { swing: 25, bend: 50 }
  // むきを かえる まえに かごを 体の ちかくへ ひきよせ、むいた ほうへ かかげる
  const pull = span(t, TURN - 0.45, TURN, easeInOut)
  const nearArm = mixLimb(mixLimb(mixLimb(down, holdHand, take), carry, pull), { to: HAND_GOAL }, cheer)
  const hop = Math.sin(span(t, CHEER + 0.1, CHEER + 0.5) * Math.PI) * 2.5
  const face = t >= CHEER ? 'joy' : t >= TAKE + 0.3 ? 'smile' : t >= OFFER ? 'surprised' : 'normal'
  const facingNow = t < TURN ? { facing: 'right' as const } : turn
  return {
    ...walking,
    ...facingNow,
    y: GROUND,
    look: LOOKS.girl,
    lift: hop,
    face,
    gaze: 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + Math.sin(span(t, CHEER, CHEER + 0.5) * Math.PI) * wave(t, 0.36) * 10,
    opacity: span(t, COME - 0.05, COME + 0.1),
    pose: t < MEET ? walking.pose : { leftArm: nearArm, rightArm: down, head: t < TURN ? 2 : -4 },
  }
}

/** こども が かご を もって いるか。うけとる まえ は おかあさん の 手 */
function Carried({ kid, mom, t }: { readonly kid: PersonProps; readonly mom: PersonProps; readonly t: number }) {
  if (t < OFFER) return null
  const momHand = personRig(mom).world.arms.right.end
  const kidHand = personRig(kid).world.arms.left.end
  const at = lerpPt(momHand, kidHand, span(t, TAKE - 0.15, TAKE + 0.25, easeInOut))
  return <Basket x={at[0]} y={at[1] + 2.5} width={9} />
}

/** 「はっ」と おどろく しるし と、よろこびの ハート */
function Feelings({ kid, t }: { readonly kid: PersonProps; readonly t: number }) {
  const head = personRig(kid).world.head
  return (
    <>
      <Notice x={head[0] + 7} y={head[1] - 9} r={4} show={during(t, OFFER + 0.2, TAKE, 0.15)} dir={1} />
      <Hearts t={t} x={head[0] + 8} y={head[1] - 6} show={during(t, CHEER + 0.2, INK, 0.2)} />
    </>
  )
}

/** のきの 上の すずめ。ちゅんちゅん ひとやすみ */
function Sparrow({ t }: SceneProps) {
  const arrive = span(t, 1.0, 1.7, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 28} y={4 + arrive * 14 - Math.sin(arrive * Math.PI) * 5 - (landed ? Math.max(0, wave(t, 1.1)) * 0.8 : 0)} t={t} flying={!landed} facing="left" color="#a8743f" dark="#7d5230" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const mom = motherAt(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 14]} clouds={[[24, 14, 0.7]]} />
        <House t={t} />
        <Sparrow t={t} />
        <Person {...mom} />
        <Person {...kid} />
        <Carried kid={kid} mom={mom} t={t} />
        <Feelings kid={kid} t={t} />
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
    { at: 0, label: 'おうち が できる', sound: 'pop' },
    { at: MOTHER, label: 'おかあさん が でてくる' },
    { at: COME, label: 'こども が あるいてくる' },
    { at: OFFER, label: '「おつかい おねがいね」と かご を わたす', sound: 'pop' },
    { at: TURN, label: 'かご を もって「いってきまーす!」' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '使 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
