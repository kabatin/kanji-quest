/*
 * 媛(ひめ): おひめさまが、ころんだ 子に そっと 手を さしのべる。
 *
 * ほね(画と絵の対応)
 *   1〜3画(女)  … 左がわ。ころんで ないている 子(子の すわった 体が 女の かたち に だいたい 重なる)
 *   4〜7画(爪)  … おひめさまの 王かんの かざり(かんむりの 上)
 *   8・9画(一)  … おひめさまが 子へ さしのべた 手(よこに のびる うで)
 *   10〜12画    … おひめさまの ひざまずいた 体と すそ
 *
 * ながれ
 *   子が はしって くる → 石に つまずいて ころぶ → ひざを かかえて ないてしまう
 *   → おひめさまが 気づいて、いそいで あるいてくる → ひざまずいて、そっと 手を さしのべる
 *   → 子が 手を とって にっこり(ハートが ふわり) → ほね が ひかって、絵が うすくなり、字「媛」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Flower, Hearts, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Rock, Tuft, walk, type PersonPose } from '../sceneFigures'

const CHAR = '媛'

/** くぎり の時間(秒) */
const KID_FROM = 0.4
const TRIP = 2.0
const CRY = 2.5
/** おひめさまが あるいてくる */
const PRINCESS_FROM = 2.6
const PRINCESS_TO = 5.2
const KNEEL = 5.2
const REACH = 5.8
const GRASP = 6.4
const INK = 7.9
const DONE = 10.7
const DURATION = 11.7

const GROUND = 96
const KID_HEIGHT = 44
const PRINCESS_HEIGHT = 58
/** 子が ころんだ あとに すわる ところ(こし の x) */
const KID_SIT_X = 25
const KID_WALK_END = 30
const PRINCESS_X = 62
/** ふたりの 手が かさなる ところ */
const MEET: readonly [number, number] = [42, 76]
const ROCK_X = 38

/** 子の かっこう。はしって きて、石に つまずき、ころんで すわり、ないて、手を とる */
function kidAt(t: number) {
  const walking = walk(t, { from: -14, to: KID_WALK_END, start: KID_FROM, end: TRIP, build: 'child', height: KID_HEIGHT, step: 14, armSwing: 40 })
  const fall = span(t, TRIP, TRIP + 0.45, easeIn)
  const sit = posture('sitFloor', 'right')
  const grasp = span(t, REACH + 0.3, GRASP, easeInOut)
  // ないている あいだ、手で 目を こする
  const rub = wave(t, 0.5) * 8
  const wipe = { swing: 75, bend: 115 + rub }
  const down = { swing: 18, bend: 20 }
  const cryArm = mixLimb(down, wipe, span(t, CRY, CRY + 0.4))
  const sitting: PersonPose = { ...sit, leftArm: mixLimb(cryArm, { to: MEET }, grasp), rightArm: down, head: 12 - grasp * 14 }
  const pose: PersonPose = fall <= 0 ? walking.pose : mixPose(walking.pose, sitting, fall)
  // つまずく しゅんかん だけ まえへ のめり、すわる ころには おきる
  const lean = fall <= 0 ? 0 : Math.sin(fall * Math.PI) * 28
  const lift = fall <= 0 ? 0 : Math.sin(fall * Math.PI) * 2
  const face = t < TRIP ? 'smile' : t < CRY ? 'surprised' : t < REACH + 0.8 ? 'cry' : t < GRASP + 0.6 ? 'smile' : 'joy'
  return {
    ...walking,
    x: walking.x - (KID_WALK_END - KID_SIT_X) * fall,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gaze: 0,
    gazeY: t >= REACH + 0.3 ? -0.4 : 0.5,
    lean,
    lift,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0),
    pose,
  } as const
}

/** おひめさまの かっこう。あるいてきて、ひざまずき、手を さしのべる */
function princessAt(t: number, kidHand: readonly [number, number]) {
  const walking = walk(t, { from: 126, to: PRINCESS_X, start: PRINCESS_FROM, end: PRINCESS_TO, build: 'adult', height: PRINCESS_HEIGHT, step: 22, armSwing: 20 })
  const kneel = span(t, KNEEL, KNEEL + 0.5, easeInOut)
  const rest = mixPose(posture('stand', 'left'), posture('kneel', 'left'), kneel)
  const reach = span(t, REACH, REACH + 0.5, easeOut)
  const base = rest.rightArm ?? { swing: 4, bend: 8 }
  const offer = mixLimb(base, { to: [kidHand[0] + 1.5, kidHand[1] - 0.5] }, reach)
  const pose: PersonPose = t < PRINCESS_TO ? { ...walking.pose, torso: 2 } : { ...rest, rightArm: offer, torso: 8 * reach, head: 6 * reach }
  return {
    ...walking,
    y: GROUND,
    look: { ...LOOKS.woman, top: '#f08fc0', bottom: '#f08fc0', bottomKind: 'dress', hairStyle: 'bun' },
    face: t < KNEEL ? 'worried' : 'smile',
    gazeY: 0.4,
    pose,
  } as const
}

/** 王かんの かざり(あたま の まんなか が 0,0、半径 1。4〜7画目の あたり) */
const CROWN = (
  <g>
    <path d="M-0.62 -0.78 L-0.7 -1.5 L-0.32 -1.15 L0 -1.62 L0.32 -1.15 L0.7 -1.5 L0.62 -0.78 Z" fill={PALETTE.sun} stroke="#d99a1e" strokeWidth="0.08" strokeLinejoin="round" />
    <circle cx="0" cy="-1.5" r="0.14" fill="#e5463b" />
  </g>
)

/** 石: ころぶ もと。つまずくと すこし ころがる */
function Stone({ t }: SceneProps) {
  const roll = span(t, TRIP, TRIP + 0.6, easeOut)
  return <Rock x={ROCK_X + roll * 5} y={GROUND + 1} size={4} grow={span(t, 0.1, 0.5)} />
}

/** 小鳥: おひめさまが ついた ころ、えだの 上から ようすを 見る */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, KNEEL, KNEEL + 0.9, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 28} y={10 + arrive * 14 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} />
}

/** はるの 花びら が ふわり と おちてくる */
function Petals({ t }: SceneProps) {
  return (
    <>
      {[0.6, 3.6, 6.0].map((start, i) => {
        const p = span(t, start, start + 3.4)
        if (p <= 0 || p >= 1) return null
        const x = 90 - i * 22 - p * 20 + Math.sin(p * 8 + i) * 4
        return <ellipse key={start} rx="1.4" ry="0.85" fill="#f7b6c8" opacity={1 - p * 0.3} transform={`translate(${x} ${p * 70}) rotate(${Math.sin(p * 9 + i) * 60 + 30})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const kidHand = personRig(kid).world.arms.left.end
  const princess = princessAt(t, kidHand)
  const kidHead = personRig(kid).world.head
  const pHead = personRig(princess).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[20, 18]} clouds={[[70, 12, 0.7]]} />
        <Flower x={12} y={GROUND + 5} grow={span(t, 0.2, 0.6, backOut)} sway={wave(t, 2.6)} />
        <Flower x={98} y={GROUND + 6} color="#f7b6c8" grow={span(t, 0.3, 0.7, backOut)} sway={wave(t, 3)} />
        <Tuft x={60} y={GROUND + 3} />
        <Stone t={t} />
        <Layer opacity={span(t, KID_FROM - 0.05, KID_FROM + 0.1)}>
          <Person {...kid} />
        </Layer>
        <Dust x={ROCK_X - 2} y={GROUND} p={span(t, TRIP + 0.1, TRIP + 0.7)} />
        <Notice x={kidHead[0] + 6} y={kidHead[1] - 10} r={3} show={during(t, TRIP, TRIP + 0.5, 0.1)} dir={1} />
        <Layer opacity={span(t, PRINCESS_FROM + 0.2, PRINCESS_FROM + 0.4)}>
          <Person {...princess} headwear={CROWN} />
        </Layer>
        <Notice x={pHead[0] - 7} y={pHead[1] - 12} r={3} show={during(t, PRINCESS_FROM + 0.7, PRINCESS_FROM + 1.4, 0.15)} dir={-1} />
        <Hearts t={t} x={(kidHead[0] + pHead[0]) / 2} y={Math.min(kidHead[1], pHead[1]) - 8} show={during(t, GRASP + 0.4, INK, 0.3)} />
        <Songbird t={t} />
        <Petals t={t} />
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
    { at: 0, label: 'はるの のはら', sound: 'pop' },
    { at: TRIP, label: '子が 石に つまずいて ころぶ', sound: 'pop' },
    { at: CRY, label: 'いたくて ないてしまう' },
    { at: PRINCESS_FROM, label: 'おひめさまが 気づいて やってくる' },
    { at: REACH, label: 'ひざまずいて、そっと 手を さしのべる' },
    { at: GRASP, label: '手を とって にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '媛 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
