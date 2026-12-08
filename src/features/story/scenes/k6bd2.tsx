/*
 * 毒(どく): 野山で みつけた おいしそうな 草の め。たべちゃ だめ、どく が あるよ。
 *
 * ほね(画と絵の対応)
 *   1・3・4画目(一) … 草の 葉。上から 3だん に ひらいた 葉(いちばん 下の 葉の はし に 赤い 実)
 *   2画目(丨)       … 草の くき(「龶=め」。草の め の ところ)
 *   5・6・7・8画目   … おかあさん の「だめ」。両手を よこに ひろげて とおせんぼ(8画目 = ひろげた 両うで)
 *                      (絵の 5・6・7画目は とくに 作らない。字の 画は <Ink> が書く)
 *
 * ながれ
 *   草の め が のびる → おなかを すかせた 子が とぼとぼ あるいてくる
 *   → 赤い 実を みつけて にっこり、手を のばす
 *   → おかあさん が かけつけて、両手を ひろげて「だめ!」 → 子は びっくり して 手を ひっこめる
 *   → 「どく が あるのよ」と わかって うなずく → ほね が ひかって、絵が うすくなり、字「毒」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, Notice, Sigh, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '毒'

/** くぎり の時間(秒) */
const CHILD_START = 0.7
const CHILD_STOP = 2.3
/** 実を みつけて よろこぶ */
const SPOT = 2.5
/** 手を のばす */
const REACH = 3.0
/** おかあさん が かけつける */
const MOM_START = 3.4
const MOM_STOP = 4.6
/** 両手を ひろげて「だめ」 */
const NO = 4.9
/** 子が 手を ひっこめる */
const PULL = 5.1
/** わかって うなずく */
const NOD = 6.3
const INK = 7.5
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const CHILD_X = 11
const MOM_X = 63
/** 子の 手の とどく ところ(4画目の 左はし の 赤い 実) */
const BERRY: readonly [number, number] = [20.5, 48.5]
/** おかあさん の 両手の さき(8画目の りょうはし の あたり) */
const HAND_L: readonly [number, number] = [31, 66]
const HAND_R: readonly [number, number] = [95, 65.5]
const BERRY_COLOR = '#d6455d'

/** 草。くき が のびて、葉が ひらき、さいごに 実が ぽん と なる */
function Plant({ t }: SceneProps) {
  const stem = span(t, 0.1, 0.7, backOut)
  const leaves = span(t, 0.45, 1.0, backOut)
  const berries = span(t, 0.9, 1.4, backOut)
  const sway = wave(t, 3.2) * 0.9
  return (
    <>
      <ellipse cx="55.3" cy="97.4" rx={9 * stem} ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleY={stem} origin={[55.3, 96]} rotate={sway * 0.3}>
        {/* 2画目の したへ つづく くき */}
        <path d="M55.3 44 L55.7 96" fill="none" stroke={PALETTE.leafDark} strokeWidth="3.2" strokeLinecap="round" />
        <Bone char={CHAR} n={2} color={PALETTE.leafDark} width={3.2} />
        {/* 下の ほうの 小さな 葉 */}
        <path d="M55.6 84 Q46 80 41 86 Q48 90 55.6 86 Z" fill={PALETTE.leaf} />
        <path d="M55.6 76 Q65 72 70 78 Q63 82 55.6 78 Z" fill={PALETTE.leaf} />
      </Layer>
      <Layer scale={leaves} origin={[55.3, 40]} rotate={sway}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.leaf} width={n === 4 ? 5.6 : 4.8} />
        ))}
        {/* 葉の うえ の しゅうしょく(かげ) */}
        <path d="M24 49.4 Q55 45 86 45.2" fill="none" stroke={PALETTE.leafDark} strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
      </Layer>
      <Layer scale={berries} origin={[55.3, 40]} rotate={sway}>
        <circle cx="19.6" cy="49.6" r="3.2" fill={BERRY_COLOR} />
        <circle cx="18.7" cy="48.6" r="1" fill="#ffffff" opacity="0.6" />
        <circle cx="89.4" cy="45" r="3" fill={BERRY_COLOR} />
        <circle cx="36" cy="24.6" r="2.4" fill={BERRY_COLOR} />
        <circle cx="76.4" cy="21.2" r="2.4" fill={BERRY_COLOR} />
        <circle cx="53.7" cy="9.8" r="2.8" fill="#a56bd6" />
      </Layer>
    </>
  )
}

/** 主役の 子。はらぺこ → 実を みつけて にっこり → びっくり → しょんぼり → わかって にっこり */
function Child({ t }: SceneProps) {
  const w = walk(t, { from: -16, to: CHILD_X, start: CHILD_START, end: CHILD_STOP, build: 'child', height: 44, armSwing: 14 })
  const hang = { swing: 3, bend: 8 }
  const reach = span(t, REACH, REACH + 0.55, easeOut) * (1 - span(t, PULL, PULL + 0.4, easeInOut))
  const arm = mixLimb(w.pose.leftArm ?? hang, { to: BERRY }, reach)
  const nod = Math.max(0, Math.sin(span(t, NOD, NOD + 0.9) * Math.PI * 2)) * 9
  const startled = during(t, NO - 0.05, NO + 0.9, 0.05)
  const face: Expression = t < SPOT ? 'sad' : t < NO ? 'joy' : startled > 0 ? 'surprised' : t < NOD ? 'worried' : 'smile'
  const pose: PersonPose = { ...w.pose, leftArm: arm, head: t < CHILD_STOP ? 6 : t < SPOT ? 8 : t < NO ? -14 : nod }
  return <Person {...w} y={GROUND} look={LOOKS.boy} face={face} pose={pose} />
}

/** おかあさん。右から かけつけて、体を まえむきに かえ、両手を よこへ ひろげて とおせんぼ */
function Mom({ t }: SceneProps) {
  if (t < MOM_START - 0.1) return null
  const w = walk(t, { from: 135, to: MOM_X, start: MOM_START, end: MOM_STOP, build: 'adult', height: 58, step: 24, armSwing: 40 })
  const turn = turnAround(t, MOM_STOP, 'left', 'front')
  const wide = span(t, NO, NO + 0.5, backOut)
  const shake = Math.sin(span(t, NO + 0.6, NOD + 0.6) * Math.PI * 4) * 5 * (1 - span(t, NOD - 0.3, NOD + 0.6))
  const hang = { swing: 3, bend: 8 }
  const pose: PersonPose =
    t < MOM_STOP + 0.3
      ? w.pose
      : { rightArm: mixLimb(hang, { to: HAND_L }, Math.min(1, wide)), leftArm: mixLimb(hang, { to: HAND_R }, Math.min(1, wide)), head: shake, torso: 0 }
  const face: Expression = t < MOM_STOP + 0.3 ? 'worried' : t < NOD ? 'angry' : 'smile'
  return <Person {...w} {...(t < MOM_STOP ? {} : turn)} y={GROUND} look={LOOKS.woman} face={face} pose={pose} />
}

/** 手を のばした ところ で、子の ためいき(はらぺこ) */
function Hungry({ t }: SceneProps) {
  return <Sigh x={22} y={60} p={span(t, CHILD_STOP, SPOT, easeOut)} show={during(t, CHILD_STOP, SPOT, 0.1)} />
}

/** 野山の 小鳥。ちゅんちゅん と ひかえめに とぶ */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.0, 3.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const head = 96 - 58 * 0.92
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Plant t={t} />
        <Layer opacity={span(t, CHILD_START - 0.1, CHILD_START + 0.15)}>
          <Child t={t} />
          <Hungry t={t} />
        </Layer>
        <Songbird t={t} />
        <Notice x={CHILD_X + 6} y={52} r={3.4} show={during(t, SPOT, REACH + 0.2, 0.1)} dir={1} />
        <Mom t={t} />
        <Notice x={MOM_X} y={head - 2 + mix(t, NO, NO + 0.3, 3, 0)} r={3.6} show={during(t, NO + 0.1, NO + 1.1, 0.1)} dir={-1} />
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
    { at: 0, label: '草の め が のびる', sound: 'pop' },
    { at: CHILD_START, label: 'おなかを すかせた 子が あるいてくる' },
    { at: SPOT, label: '赤い 実を みつけて にっこり', sound: 'pop' },
    { at: MOM_START, label: 'おかあさん が かけつける' },
    { at: NO, label: '「だめ!」両手を ひろげて とめる', sound: 'pop' },
    { at: NOD, label: '「どく が あるのよ」わかって うなずく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '毒 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
