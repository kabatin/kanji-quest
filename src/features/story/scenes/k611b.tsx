/*
 * 愛(あい): おかあさんが、あかちゃんを りょうてで そっと だきしめる。こころが ぽかぽか。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … おかあさんの あたまの 上に ひろがる やさしい ひかり(4本の ひかりの すじ)
 *   5・6画目   … ひろげた おかあさんの りょううで(5画目は 小さな ひかり、6画目は よこに ひらいた うで)
 *   7〜10画目  … ふたりの あいだに うかぶ ハート(こころ)
 *   11〜13画目 … ひざを ついた おかあさんの からだと すそ(だきしめる ところ)
 *   (絵の 形は 現実を まもる。画は「だいたい 同じ 場所」に かさなればよい)
 *
 * ながれ
 *   ひとりぼっちの あかちゃんが、えーん と なく
 *   → おかあさんが あるいてきて、ひざを ついて りょううでを ひろげる
 *   → あかちゃんが よちよち あるいて、むねに とびこむ
 *   → そっと だきしめると、なきがおが にっこりに。ハートが ぽかぽか ふくらむ
 *   → ほね が ひかって、絵が うすくなり、字「愛」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, Hearts, LOOKS, mixLimb, Person, personRig, posture, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '愛'

/** くぎり の時間(秒) */
const MOTHER_WALK_FROM = 0.9
const MOTHER_ARRIVE = 2.8
const KNEEL = 3.0
const OPEN = 3.4
const BABY_WALK_FROM = 3.6
const BABY_ARRIVE = 5.0
const HUG = 5.2
const INK = 6.8
const DONE = 9.8
const DURATION = 10.8

const GROUND = 96
const MOTHER_HEIGHT = 58
const BABY_HEIGHT = 32
/** おかあさんが ひざを ついて とまる x(こし) */
const MOTHER_X = 34
/** あかちゃんが とまる x(おかあさんの むねの まえ) */
const BABY_STOP_X = 56
const BABY_START_X = 94
/** ハートの まんなか(あいだの 上。7〜10画目の あたり) */
const HEART: readonly [number, number] = [68, 46]

const PINK = '#f5849c'
const PINK_LIGHT = '#fbb5c4'

const KNEEL_POSE = posture('kneel', 'right')

/** おかあさん: あるいてきて ひざを つき、りょううでを ひらく → あかちゃんを だきしめる */
function motherAt(t: number, baby: PersonProps): PersonProps {
  const walking = walk(t, { from: -22, to: MOTHER_X, start: MOTHER_WALK_FROM, end: MOTHER_ARRIVE, build: 'adult', height: MOTHER_HEIGHT })
  const down = span(t, KNEEL, KNEEL + 0.4, easeInOut)
  const open = span(t, OPEN, OPEN + 0.45, easeOut)
  const hug = span(t, HUG, HUG + 0.55, easeInOut)
  const babyRig = personRig(baby).world
  // だきしめる: りょうてが あかちゃんの せなかへ まわる
  const around: Limb = { to: [babyRig.head[0] + 3.2, babyRig.head[1] + 8] }
  const spread: Limb = { swing: 78, bend: 14 }
  const reach = mixLimb(mixLimb({ swing: 6, bend: 10 }, spread, open), around, hug)
  const still = t < KNEEL
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.woman,
    face: t >= HUG + 0.2 ? 'joy' : t >= OPEN ? 'smile' : 'normal',
    gazeY: 0,
    pose: still
      ? { ...walking.pose }
      : { ...KNEEL_POSE, leftArm: reach, rightArm: reach, torso: 6 * down + hug * 4, head: 4 + hug * 8 },
    lift: 0,
    opacity: span(t, MOTHER_WALK_FROM - 0.1, MOTHER_WALK_FROM + 0.1),
  }
}

/** あかちゃん: なく → おかあさんを みつけて よちよち → むねに とびこみ にっこり */
function babyAt(t: number): PersonProps {
  const walking = walk(t, { from: BABY_START_X, to: BABY_STOP_X, start: BABY_WALK_FROM, end: BABY_ARRIVE, build: 'toddler', height: BABY_HEIGHT, armSwing: 20 })
  const cry = Math.abs(wave(t, 0.5)) * 6
  const hug = span(t, HUG, HUG + 0.5, easeInOut)
  // だきつく: 右手(てまえ)を おかあさんの かたへ
  const cling: Limb = { swing: 140, bend: 20 }
  const face = t >= HUG + 0.15 ? 'joy' : t >= BABY_WALK_FROM - 0.3 ? 'smile' : 'cry'
  const crying = t < BABY_WALK_FROM - 0.3
  const base = t < BABY_ARRIVE ? walking.pose : { leftArm: { swing: 6, bend: 8 }, rightArm: { swing: 6, bend: 8 } }
  return {
    ...walking,
    ...(t < BABY_WALK_FROM - 0.6 ? turnAround(t, 0, 'left', 'left') : {}),
    y: GROUND,
    facing: 'left',
    look: LOOKS.baby,
    face,
    pose: {
      ...base,
      rightArm: mixLimb(base.rightArm ?? { swing: 6, bend: 8 }, cling, hug),
      leftArm: mixLimb(base.leftArm ?? { swing: 6, bend: 8 }, cling, hug),
      // なくとき は 手を かおへ(めを こする)
      ...(crying ? { rightArm: { swing: 150 + cry, bend: 120 } } : {}),
      head: crying ? 8 : 0,
    },
  }
}

/** ふくらむ ハート(こころが ぽかぽか)。ふたりの あいだの 上に うかぶ */
function Heart({ t }: SceneProps) {
  const p = Math.max(0, span(t, HUG + 0.3, HUG + 1.1, backOut))
  if (p <= 0) return null
  const beat = 1 + wave(t, 0.7) * 0.06
  const s = p * beat * 0.55
  return (
    <>
      <circle cx={HEART[0]} cy={HEART[1] + 2} r={Math.max(0, 22 * p)} fill={PINK_LIGHT} opacity={0.28 * p} />
      <g transform={`translate(${HEART[0]} ${HEART[1] + 6}) scale(${s})`}>
        <path d="M0 14 C-20 0 -16 -18 -7 -17 C-3 -17 0 -13 0 -10 C0 -13 3 -17 7 -17 C16 -18 20 0 0 14 Z" fill={PINK} />
        <path d="M-9 -11 C-12 -9 -12 -4 -10 -1" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      </g>
    </>
  )
}

/** あかちゃんの なみだ(ないている あいだ ぽろぽろ) */
function Tears({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, 0.1, BABY_WALK_FROM - 0.3, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#7cc4f2">
      {[0, 0.5].map((o) => {
        const p = ((t * 1.6 + o) % 1)
        return <ellipse key={o} cx={x - 1 + o * 3} cy={y + p * 7} rx="0.7" ry="1" opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const baby = babyAt(t)
  const mother = motherAt(t, baby)
  const babyHead = personRig(baby).world.head
  
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const grow = span(t, 0, 0.8, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[88, 22]} clouds={[[24, 16, 0.7]]} />
        <Layer scale={grow} origin={[14, 98]}>
          <Flower x={12} y={98} grow={span(t, 0.2, 1)} />
          <Flower x={100} y={99} color="#f7b6c8" grow={span(t, 0.3, 1.1)} />
        </Layer>
        <Butterfly x={78 + Math.sin(t * 1.3) * 8} y={50 + Math.cos(t * 1.7) * 5} t={t} />
        <Person {...mother} />
        <Person {...baby} />
        <Tears t={t} x={babyHead[0] - 3} y={babyHead[1] + 1} />
        <Heart t={t} />
        <Hearts t={t} x={HEART[0]} y={HEART[1] - 14} show={during(t, HUG + 1.0, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'あかちゃんが ひとりで えーんと なく', sound: 'pop' },
    { at: MOTHER_WALK_FROM, label: 'おかあさんが あるいてくる' },
    { at: OPEN, label: 'ひざを ついて、りょううでを ひろげる', sound: 'pop' },
    { at: BABY_WALK_FROM, label: 'あかちゃんが よちよち かけよる' },
    { at: HUG, label: 'そっと だきしめる。こころが ぽかぽか', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '愛 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
