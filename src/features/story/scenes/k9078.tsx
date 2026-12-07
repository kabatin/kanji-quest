/*
 * 選(えらぶ): だいの 上に ならんだ ふたりの 中から、せんせいが リレーの 走る人を えらぶ。
 *
 * ほね(画と絵の対応)
 *   1〜3画目   … 左の 子の あたま(はこ の形の かみ と かお)
 *   4〜6画目   … 右の 子の あたま
 *   7〜10画目  … ふたりが 立つ だい(10画目 が だいの 上の 面)と、ふたりの あいだ
 *   11・12画目 … だいの 下の ハの字(だいの あし)
 *   13〜15画目 … せんせいの 立つ 地面の 道(リレーの はしる みち)
 *   (字の 形に 絵を ぴったり は 合わせない。人と だい の 場所が だいたい 同じなら よい)
 *
 * ながれ
 *   だいが できて、ふたりの 子が ぴょんと のぼって ならぶ
 *   → バトンを もった せんせいが あるいてきて「どっちが はしるかな?」と 見くらべる(ふたりとも「はい!」)
 *   → せんせいが 左の 子に バトンを さし出す。左の 子は 大よろこび、右の 子は ちょっと がっかり
 *   → でも 右の 子も 気を とりなおして はくしゅ。左の 子は バトンを たかく かかげる
 *   → ほね が ひかって、絵が うすくなり、字「選」が のこる
 *
 * 人は Person。あるきは walk。バトンは Tool で、手の 場所(personRig)に あわせて 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Person, personRig, posture, Question, Sweat, Tool, walk, type PersonProps } from '../sceneFigures'

const CHAR = '選'

/** くぎり の時間(秒) */
const STEP_UP = 0.7
const COME = 1.5
const STOP = 3.0
const LOOK_AROUND = 3.1
const OFFER = 4.7
const TAKE = 5.4
const INK = 7.2
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const DAI_TOP = 66
const DAI_LEFT = 38
const DAI_RIGHT = 97
const KID_HEIGHT = 44
const TEACHER_HEIGHT = 58
/** ふたりの 子の x(こし) */
const LEFT_X = 52
const RIGHT_X = 80
const TEACHER_X = 22
/** バトンを わたす ばしょ(だいの 左はし の 上、手が とどく 高さ) */
const HANDOFF: readonly [number, number] = [40.5, 50]
const BATON_LENGTH = 11

type Pt = readonly [number, number]

const BATON_RED = '#e5463b'

/** だい: 下から ぽんと 立ちあがる。上の 面 は 明るく、まえの かべ に 板の すじ */
function Dai({ t }: SceneProps) {
  const grow = Math.max(0.001, span(t, 0, 0.55, backOut))
  const wood = '#c99358'
  const woodDark = '#a5764b'
  return (
    <Layer scaleY={grow} origin={[(DAI_LEFT + DAI_RIGHT) / 2, GROUND + 1]}>
      <ellipse cx={(DAI_LEFT + DAI_RIGHT) / 2} cy={GROUND + 1.4} rx={(DAI_RIGHT - DAI_LEFT) / 2 + 3} ry="2.6" fill="#000000" opacity="0.1" />
      <rect x={DAI_LEFT} y={DAI_TOP + 2.6} width={DAI_RIGHT - DAI_LEFT} height={GROUND + 1 - DAI_TOP - 2.6} rx="1" fill={woodDark} />
      <path d={`M${DAI_LEFT + 6} ${DAI_TOP + 6} V${GROUND - 2} M${DAI_RIGHT - 6} ${DAI_TOP + 6} V${GROUND - 2}`} stroke="#8d6238" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <rect x={DAI_LEFT - 1.5} y={DAI_TOP} width={DAI_RIGHT - DAI_LEFT + 3} height="3.4" rx="1.4" fill={wood} />
    </Layer>
  )
}

/** ふたりの 子が だいに ぴょんと のぼる(のぼったあとは ならんで 立つ) */
function stepUp(t: number, delay: number): { readonly y: number; readonly lift: number } {
  const k = span(t, STEP_UP + delay, STEP_UP + delay + 0.6, easeInOut)
  return { y: GROUND + (DAI_TOP + 1 - GROUND) * k, lift: Math.sin(k * Math.PI) * 6 }
}

const HANG = { swing: 3, bend: 8 } as const

/** 「はい!」と 手を あげる ゆれ(すこし ずらして) */
const raised = (t: number, phase: number) => ({ swing: 158 + wave(t - phase, 0.8) * 7, bend: 12 })

/** 左の 子: えらばれる 子 */
function leftKid(t: number): PersonProps {
  const up = stepUp(t, 0)
  const hands = span(t, STOP - 0.1, LOOK_AROUND + 0.3, easeOut) * (1 - span(t, OFFER - 0.2, OFFER + 0.2))
  const grab = span(t, OFFER + 0.15, TAKE - 0.1, easeInOut)
  const cheer = span(t, TAKE, TAKE + 0.5, easeOut)
  const jump = Math.max(0, wave(t - TAKE - 0.4, 0.9)) * 4 * cheer
  const idle = t < TAKE ? mixLimb(HANG, raised(t, 0), hands) : HANG
  const takeArm = mixLimb(idle, { to: [HANDOFF[0] + 0.5, HANDOFF[1] + 0.5] }, grab)
  const rightArm = t < OFFER + 0.15 ? idle : mixLimb(takeArm, { swing: 150, bend: 14 }, cheer)
  const base = posture('stand', 'front')
  return {
    ...base,
    x: LEFT_X,
    y: up.y,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'front',
    lift: up.lift + jump,
    look: LOOKS.boy,
    face: t < OFFER ? (hands > 0.5 ? 'smile' : 'normal') : 'joy',
    gaze: t < OFFER ? -0.8 : 0,
    pose: { ...base, rightArm, leftArm: t < OFFER ? HANG : mixLimb(HANG, { swing: 150, bend: 14 }, cheer) },
  }
}

/** 右の 子: おしくも えらばれず、ちょっと がっかり → はくしゅ */
function rightKid(t: number): PersonProps {
  const up = stepUp(t, 0.18)
  const hands = span(t, STOP - 0.1, LOOK_AROUND + 0.3, easeOut) * (1 - span(t, OFFER, OFFER + 0.5))
  const clap = span(t, TAKE + 0.5, TAKE + 0.9, easeOut)
  const clapWave = Math.abs(wave(t, 0.55)) * 3
  const base = posture('stand', 'front')
  const handsUp = raised(t, 0.4)
  const clapR = { to: [RIGHT_X - 2.2 + clapWave * 0.3, 52] as Pt }
  const clapL = { to: [RIGHT_X + 2.2 - clapWave * 0.3, 52] as Pt }
  const sad = t >= OFFER && t < TAKE + 0.5
  return {
    ...base,
    x: RIGHT_X,
    y: up.y,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'front',
    lift: up.lift,
    look: LOOKS.girl,
    face: sad ? 'sad' : t >= TAKE + 0.5 ? 'smile' : hands > 0.5 ? 'smile' : 'normal',
    gaze: t < OFFER ? 0.8 : 0.5,
    pose: {
      ...base,
      leftArm: mixLimb(mixLimb(HANG, handsUp, hands), clapL, clap),
      rightArm: mixLimb(HANG, clapR, clap),
    },
    gazeY: sad ? 0.8 : 0,
  }
}

/** せんせい: バトンを もって あるいてくる → 見くらべる → 左の 子に さし出す */
function teacher(t: number): PersonProps {
  const w = walk(t, { from: -16, to: TEACHER_X, start: COME, end: STOP, build: 'adult', height: TEACHER_HEIGHT, armSwing: 14 })
  const holding = { swing: 24, bend: 68 }
  const offer = span(t, OFFER - 0.2, OFFER + 0.35, easeInOut)
  const back = span(t, TAKE - 0.1, TAKE + 0.5, easeInOut)
  const farArm = back > 0 ? mixLimb({ to: HANDOFF }, HANG, back) : mixLimb(holding, { to: HANDOFF }, offer)
  const nearArm = t < STOP ? w.pose.leftArm : mixLimb(HANG, { swing: 40, bend: 50 }, span(t, LOOK_AROUND, LOOK_AROUND + 0.4) * (1 - offer))
  // 右と 左の 子を 見くらべる(あたま を ゆらす)
  const nod = t >= LOOK_AROUND && t < OFFER ? Math.sin(span(t, LOOK_AROUND, OFFER) * Math.PI * 2) : 0
  return {
    ...w,
    y: GROUND,
    face: t < OFFER - 0.2 ? 'normal' : 'smile',
    pose: { ...w.pose, rightArm: farArm, leftArm: nearArm, head: nod * 5 },
    gaze: nod,
  }
}

/** バトン: せんせいの 手 → 左の 子の 手 */
function Baton({ t, giver, taker }: { readonly t: number; readonly giver: PersonProps; readonly taker: PersonProps }) {
  const given = t >= TAKE - 0.1
  const hand = given ? personRig(taker).world.arms.right.end : personRig(giver).world.arms.right.end
  const tilt: Pt = given ? [0, -1] : [0.2, -1]
  const end: Pt = [hand[0], hand[1] + 2]
  const tip: Pt = [end[0] + tilt[0] * BATON_LENGTH, end[1] + tilt[1] * BATON_LENGTH]
  return <Tool kind="stick" end={end} tip={tip} width={2.4} ink={BATON_RED} />
}

/** かざりの 旗(だいの 左うしろの ポール) は 描かず、空を 小鳥が よこぎる */
function Songbird({ t }: SceneProps) {
  const p = span(t, 0.6, 3.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={13 + Math.sin(p * 6) * 3} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kidL = leftKid(t)
  const kidR = rightKid(t)
  const sensei = teacher(t)
  const senseiHead = personRig(sensei).world.head
  const leftHead = personRig(kidL).world.head
  const rightHead = personRig(kidR).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Dai t={t} />
        <Person {...kidL} />
        <Person {...kidR} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.1)}>
          <Person {...sensei} />
          <Baton t={t} giver={sensei} taker={kidL} />
        </Layer>
        <Question x={senseiHead[0] + 5} y={senseiHead[1] - 11} show={during(t, LOOK_AROUND, OFFER - 0.1, 0.25)} t={t} />
        <Sweat t={t} x={rightHead[0] + 7} y={rightHead[1] - 4} show={during(t, OFFER + 0.2, TAKE + 0.5, 0.2)} />
        <Hearts t={t} x={leftHead[0]} y={leftHead[1] - 8} show={during(t, OFFER + 0.3, TAKE + 1.6, 0.3)} />
        <Songbird t={t} />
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
    { at: 0, label: 'だいが できる。ふたりが のぼって ならぶ', sound: 'pop' },
    { at: COME, label: 'バトンを もった せんせいが くる' },
    { at: LOOK_AROUND, label: 'どっちが はしるかな? ふたりとも「はい!」' },
    { at: OFFER, label: '左の 子に バトンを さし出す', sound: 'pop' },
    { at: TAKE, label: 'えらばれた! バトンを かかげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '選 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
