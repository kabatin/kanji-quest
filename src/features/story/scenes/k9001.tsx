/*
 * 送(おくる): ゆうびんやさんが みちを とおって、にもつを とどける。
 *
 * ほね(画と絵の対応)
 *   7画目(丶)    … ゆうびんやさんの あたまの ひだりうえ(だいたい の いち。字の画は <Ink> が書く)
 *   8・9画目(辶) … ゆうびんやさんが あるいてきた ながい みち
 *   1〜6画目(关) … さし出した にもつ と、ふたりの うで の あたり
 *
 * ながれ
 *   家の まえで 子が「まだかな」と まっている → にもつを もった ゆうびんやさんが みちを あるいてくる
 *   → 子が 気づいて びっくり → にもつを さし出して わたす → 子は だいよろこび(ハートが ぽん)
 *   → ゆうびんやさんは 手を ふる → ほね が ひかって、絵が うすくなり、字「送」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Crate, Hearts, holdPose, House, LOOKS, mixLimb, Person, personRig, Question, Sweat, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '送'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 3.3
/** にもつを さし出す */
const OFFER = 3.4
/** にもつが 子の 手に わたる */
const HAND = 4.1
const BYE = 5.0
const INK = 7.4
const DONE = 10.6
const DURATION = 11.2

const GROUND = 93
const POSTMAN_X = 56
const KID_X = 84
const POSTMAN_HEIGHT = 56
const KID_HEIGHT = 40
const CRATE_WIDTH = 12

const POSTMAN_LOOK = { ...LOOKS.man, hat: 'cap', hatColor: '#3b6fb6' } as const
const KID_LOOK = LOOKS.girl

/** ゆうびんやさんの 場所と かっこう。あるく → にもつを さし出す → 手を ふる */
function postmanAt(t: number) {
  const w = walk(t, { from: -16, to: POSTMAN_X, start: WALK, end: ARRIVE, build: 'adult', height: POSTMAN_HEIGHT, armSwing: 8 })
  const place: Placement = { ...w, y: GROUND }
  const chest = holdPose(place, 'chest', CRATE_WIDTH)
  const offer = holdPose(place, 'offer', CRATE_WIDTH)
  // さし出して、わたしたら ひっこめる
  const give = span(t, OFFER, OFFER + 0.5, easeInOut) * (1 - span(t, HAND, HAND + 0.5, easeInOut))
  const bye = span(t, BYE, BYE + 0.4, easeOut)
  const hang = { swing: 4, bend: 8 }
  const arm = (side: 'leftArm' | 'rightArm') => mixLimb(chest.pose[side] ?? hang, offer.pose[side] ?? hang, give)
  const waving = { swing: 150, bend: 20 + wave(t, 0.45) * 14 }
  // 手を ふるのは てまえの 手(むきが みぎ なので ひだりうで)
  const left = bye > 0 ? mixLimb(hang, waving, bye) : arm('leftArm')
  const right = bye > 0 ? hang : arm('rightArm')
  const at: readonly [number, number] = [chest.at[0] + (offer.at[0] - chest.at[0]) * give, chest.at[1] + (offer.at[1] - chest.at[1]) * give]
  const walking = t < ARRIVE
  const pose = { ...w.pose, leftArm: left, rightArm: right, head: walking ? 4 : 0 }
  const face: Expression = t < ARRIVE ? 'normal' : 'smile'
  return { place: { ...place, pose }, face, crateAt: at, hasCrate: t < HAND }
}

/** 子の 場所と かっこう。まっている → びっくり → うけとって だいよろこび */
function kidAt(t: number, crateAt: readonly [number, number]) {
  const hop = Math.abs(wave(t - HAND, 0.55)) * 2.4 * during(t, HAND + 0.2, BYE + 1.6, 0.15)
  const base: Placement = { x: KID_X, y: GROUND, facing: 'left', build: 'child', height: KID_HEIGHT }
  const hold = holdPose(base, 'chest', CRATE_WIDTH)
  const hang = { swing: 4, bend: 6 }
  const reach = span(t, OFFER + 0.2, OFFER + 0.65, easeOut)
  const take = span(t, HAND, HAND + 0.35, easeOut)
  const arm = (side: 'leftArm' | 'rightArm') => {
    const holding = hold.pose[side] ?? hang
    return mixLimb(mixLimb(hang, { to: crateAt }, reach), holding, take)
  }
  const face: Expression = t < ARRIVE - 0.6 ? 'sad' : t < HAND ? 'surprised' : 'joy'
  const wait = t < ARRIVE - 0.6 ? wave(t, 1.6) * 3 : 0
  return { base, hold, face, hop, pose: { leftArm: arm('leftArm'), rightArm: arm('rightArm'), head: wait }, hasCrate: t >= HAND, crateAt: slideTo(postmanAt(HAND).crateAt, hold.at, take) }
}

/** にもつが 手から 手へ うつる とちゅう の いち */
function slideTo(a: readonly [number, number], b: readonly [number, number], k: number): readonly [number, number] {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
}

/** みち。9画目の すじに そって、右へ ゆるく さがる */
function Road() {
  return (
    <>
      <path d="M0 90 H109 V99 H0 Z" fill="#e8d3a2" />
      <path d="M0 90 H109" stroke="#d3b982" strokeWidth="0.8" />
      <path d="M8 96 h6 M32 97 h5 M58 96.6 h6 M92 97 h5" stroke="#d3b982" strokeWidth="0.9" strokeLinecap="round" />
    </>
  )
}

/** はじめ から ゆうびんやさん が つくまで、小鳥が よこぎる */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 1.2, 4.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 5) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const postman = postmanAt(t)
  const kid = kidAt(t, postman.crateAt)
  const kidPlace: Placement = { ...kid.base, lift: kid.hop, pose: kid.pose }
  const kidHead = personRig(kidPlace).world.head
  const manHead = personRig(postman.place).world.head
  const heldCrate = (at: readonly [number, number]) => <Crate x={at[0]} y={at[1]} width={CRATE_WIDTH} />
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Road />
        <House x={97} y={91} width={20} grow={span(t, 0, 0.6, backOut)} />
        <PassingBird t={t} />
        <Person
          {...kidPlace}
          look={KID_LOOK}
          face={kid.face}
          held={kid.hasCrate ? heldCrate(kid.crateAt) : undefined}
        />
        <Question x={kidHead[0] - 4} y={kidHead[1] - 9} show={during(t, 0.5, ARRIVE - 0.6, 0.25)} t={t} />
        <Hearts t={t} x={kidHead[0] + 2} y={kidHead[1] - 8} show={during(t, HAND + 0.2, BYE + 1.4, 0.25)} />
        <Person
          {...postman.place}
          look={POSTMAN_LOOK}
          face={postman.face}
          pack={{ kind: 'rucksack', color: '#c9473d' }}
          held={postman.hasCrate ? heldCrate(postman.crateAt) : undefined}
        />
        <Sweat t={t} x={manHead[0] - 7} y={manHead[1] - 4} show={during(t, WALK + 0.3, ARRIVE, 0.2)} />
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
    { at: 0, label: '子が にもつを まっている', sound: 'pop' },
    { at: WALK, label: 'ゆうびんやさんが みちを あるいてくる' },
    { at: OFFER, label: 'にもつを さし出す', sound: 'pop' },
    { at: HAND, label: 'にもつが とどいて だいよろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '送 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
