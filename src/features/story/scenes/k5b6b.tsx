/*
 * 孫(まご): おじいさん → こども → そのこども。あかい いとの ように つながる。
 *
 * ほね(画と絵の対応)
 *   子(1〜3画目) … ひだりはしの ちいさな 子ども(まご)。ひろげた うで・からだ の あたり
 *   系(4〜10画目) … おじいさん と おとなを つなぐ あかい いと。
 *                    (だいたい 同じ 場所・むき。字の 画は <Ink> が ぜんぶ 書く)
 *
 * ながれ
 *   おじいさんが ひとり、いとの はしを もって さびしそう(葉が おちる)
 *   → おとなが ちいさな 子の 手を ひいて あるいてくる → おじいさん びっくり、にっこり
 *   → おじいさんが いとの はしを さし出し、おとなが うけとる
 *   → おじいさん → おとな → ちいさな 子 と いとで つながって、みんな うれしい(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「孫」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, walk, type Expression, type LimbAngles, type PersonProps } from '../sceneFigures'

const CHAR = '孫'

/** くぎり の時間(秒) */
const COME = 1.2
/** あるき おわり(おじいさんの まえに つく) */
const ARRIVE = 3.6
/** おじいさんが いとを さし出す */
const OFFER = 3.9
/** おとなが いとを うけとる */
const TAKE = 4.5
/** いとが ぴんと はって みんな よろこぶ */
const JOY = 5.5
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const GRANDPA_X = 87
const PARENT_X = 52
/** おとなと 子の あいだ(手を つなぐ ぶん) */
const KID_GAP = 24
/** おじいさんの さし出す 手 / おとなの うけとる 手 */
const OFFER_HAND: readonly [number, number] = [75, 66]
const TAKE_HAND: readonly [number, number] = [64, 69]
/** いとの たま(おじいさんの あしもと) */
const BALL: readonly [number, number] = [77, 93.4]
const THREAD = '#e5484d'

type Pt = readonly [number, number]

/** 2点の あいだの いと。sag だけ したへ たるむ */
function Thread({ a, b, sag, width = 1.1 }: { readonly a: Pt; readonly b: Pt; readonly sag: number; readonly width?: number }) {
  const mx = (a[0] + b[0]) / 2
  const my = (a[1] + b[1]) / 2 + sag
  return <path d={`M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`} fill="none" stroke={THREAD} strokeWidth={width} strokeLinecap="round" />
}

/** 3人の かっこう と いとの 場所 */
function stage(t: number) {
  const startX = -20
  const parentWalk = walk(t, { from: startX, to: PARENT_X, start: COME, end: ARRIVE, build: 'adult', height: 58, armSwing: 14 })
  const kidWalk = walk(t, { from: startX - KID_GAP, to: PARENT_X - KID_GAP, start: COME, end: ARRIVE, build: 'toddler', height: 32 })
  const take = span(t, TAKE, TAKE + 0.7, easeInOut)
  const offer = span(t, OFFER, OFFER + 0.6, easeInOut)
  const taut = span(t, JOY, JOY + 0.9, easeOut)
  const happy = t >= TAKE + 0.5

  // 手をつなぐ 場所(おとなの うしろがわ、こしより少し上)
  const link: Pt = [parentWalk.x - 14, 75]

  // おじいさん: たらした うで → いとを さし出す
  const idle: LimbAngles = { swing: 6, bend: 12 }
  const grandpaFace: Expression = t < 2.5 ? 'sad' : t < ARRIVE + 0.3 ? 'surprised' : happy ? 'joy' : 'smile'
  const grandpa: PersonProps = {
    x: GRANDPA_X,
    y: GROUND,
    build: 'elder',
    height: 54,
    facing: 'left',
    look: LOOKS.elder,
    face: grandpaFace,
    lift: happy ? Math.abs(wave(t - TAKE, 0.8)) * 0.8 * during(t, JOY, DONE, 0.3) : 0,
    pose: { rightArm: mixLimb(idle, { to: OFFER_HAND }, offer), head: t < 2.5 ? 6 : 0 },
  }

  // おとな: あるきながら 子の 手を ひく。ついたら いとを うけとる
  const walkingLeft = parentWalk.pose.leftArm ?? { swing: 4, bend: 8 }
  const parent: PersonProps = {
    ...parentWalk,
    y: GROUND,
    look: { ...LOOKS.man },
    face: happy ? 'joy' : t >= ARRIVE ? 'smile' : 'normal',
    pose: {
      ...parentWalk.pose,
      torso: t < ARRIVE ? 3 : 0,
      leftArm: mixLimb(walkingLeft, { to: TAKE_HAND }, take),
      rightArm: { to: link },
    },
  }

  // ちいさな 子: おとなの 手に つかまって あるく
  const kid: PersonProps = {
    ...kidWalk,
    y: GROUND,
    build: 'toddler',
    look: LOOKS.baby,
    face: happy ? 'joy' : 'smile',
    lift: happy ? Math.abs(wave(t - TAKE, 0.55)) * 1.6 * during(t, JOY, DONE, 0.3) : 0,
    pose: { ...kidWalk.pose, leftArm: { to: link } },
  }
  return { grandpa, parent, kid, offer, take, taut, link }
}

/** ひとりの あいだ、葉が 1まい ひらひら おちる(さびしさ) */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 0.4, 3.3)
  if (p <= 0 || p >= 1) return null
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${70 + p * 8 + Math.sin(p * 9) * 5} ${14 + p * 70}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const s = stage(t)
  const grandHand = personRig(s.grandpa).world.arms.right.end
  const parentHand = personRig(s.parent).world.arms.left.end
  const kidHand = personRig(s.kid).world.arms.left.end
  const parentRear = personRig(s.parent).world.arms.right.end
  // いとの はし: はじめは てから ぶらさがる → おとなの 手に うつる
  const dangling: Pt = [grandHand[0] - 1.5, grandHand[1] + 13]
  const end: Pt = [mix(s.take, 0, 1, dangling[0], parentHand[0]), mix(s.take, 0, 1, dangling[1], parentHand[1])]
  const shown = span(t, 0.3, 0.7)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 14]} clouds={[[40, 8, 0.8]]} tufts={[6, 52, 66, 102]} />
        <FallingLeaf t={t} />
        <g opacity={shown}>
          <circle cx={BALL[0]} cy={BALL[1]} r="3.4" fill={THREAD} />
          <path d={`M${BALL[0] - 2.4} ${BALL[1] - 1} Q${BALL[0]} ${BALL[1] + 1.6} ${BALL[0] + 2.6} ${BALL[1] - 1.4}`} fill="none" stroke="#b9343a" strokeWidth="0.7" strokeLinecap="round" />
        </g>
        <Person {...s.kid} />
        <Person {...s.grandpa} />
        <Person {...s.parent} />
        {/* いと: たまから おじいさんの 手、手から おとなの 手、おとなの 手から 子の 手 */}
        <g opacity={shown}>
          <Thread a={[BALL[0], BALL[1] - 2]} b={grandHand} sag={3} />
          <Thread a={grandHand} b={end} sag={(1 - s.taut) * (s.take > 0 ? 6 : 0)} />
          <Thread a={parentRear} b={kidHand} sag={0.5} width={1} />
        </g>
        <Sigh x={GRANDPA_X - 4} y={51} p={span(t, 1.0, 2.2, easeOut)} show={during(t, 1.0, 2.2, 0.25)} dir={-1} />
        <Hearts t={t} x={(GRANDPA_X + PARENT_X) / 2} y={44} show={during(t, TAKE + 0.5, INK - 0.2, 0.3)} />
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
    { at: 0, label: 'おじいさんが ひとり、いとの はしを もつ', sound: 'pop' },
    { at: COME, label: 'おとなが 小さな 子の 手を ひいて くる' },
    { at: OFFER, label: 'おじいさんが いとを さし出す', sound: 'pop' },
    { at: TAKE, label: 'いとが つながる' },
    { at: JOY, label: 'いとで つながって、みんな にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '孫 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
