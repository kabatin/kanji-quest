/*
 * 許(ゆるす): こわしてしまって「ごめんなさい」と いうと、おかあさんが「いいよ」と ゆるして くれる。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(言) … 子どもが 言った「ごめんなさい」の ことば(ふきだしの 中の ことばの 線)
 *   8画目(ノ)   … おかあさんが ゆるした しゅんかん、まどから さしこむ あたたかい ひかり
 *   9画目(一)   … かべの たな(上に 小さな はちうえ)
 *   10画目(一)  … おかあさんが 「おいで」と ひろげた りょううで
 *   11画目(丨)  … おかあさんの どう と あし
 *
 * ながれ
 *   くらい へや。コップが われて、おかあさんが こまった 顔。子どもが しょんぼり あるいてくる
 *   → 子どもが おじぎして「ごめんなさい」(ことばの ふきだしが ぽん と出る)
 *   → おかあさんが にっこり。まどから ひかりが さして、へやが あかるくなる
 *   → りょううでを ひろげて「いいよ」。子どもは 顔を あげて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「許」が のこる
 *
 * 人は Person。あるきは walk、おじぎは posture('bow')。コップ・ふきだし・たな・ひかり は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, mixPose, PALETTE, Person, posture, Room, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '許'

/** くぎり の時間(秒) */
const ENTER = 0.9
const ARRIVED = 2.3
const BOW = 2.6
const SORRY = 3.2
const FORGIVE = 5.0
const OPEN = 5.4
const INK = 7.6
const DONE = 10.4
const DURATION = 11.2

const FLOOR_Y = 88
const GROUND = 96
/** 子どもの こし の x と、おかあさんの こし の x(11画目の 線の 上) */
const KID_X = 34
const MOM_X = 72
const KID_HEIGHT = 44
const MOM_HEIGHT = 58
/** おかあさんの 手先(10画目の 左はし と 右はし) */
const HAND_LEFT: readonly [number, number] = [45, 57]
const HAND_RIGHT: readonly [number, number] = [99, 54.5]

const STAND = posture('stand', 'right')
const BOWED = posture('bow', 'right')
const MOM_HANG: Limb = { swing: 4, bend: 10 }

/** へや。まどは 上の まんなか(ひかり の 出どころ) */
function Home({ t }: SceneProps) {
  const pop = span(t, 0, 0.5, easeOut)
  return (
    <Layer opacity={pop}>
      <Room floor={FLOOR_Y} window={[55, 1, 17, 11]} />
    </Layer>
  )
}

/** かべの たな(9画目)と はちうえ */
function Shelf({ t }: SceneProps) {
  const grow = span(t, 0.3, 0.8, backOut)
  const leafGrow = span(t, FORGIVE + 0.4, FORGIVE + 1.0, backOut)
  return (
    <Layer scale={grow} origin={[74, 34]}>
      {/* たなを ささえる 2本の うけ(かべ から) */}
      <path d="M60.5 34.6 V41 Q60.5 42 61.5 42 H63.5 M88 31.6 V38 Q88 39 87 39 H85" fill="none" stroke={PALETTE.furnitureDark} strokeWidth="1.3" strokeLinecap="round" />
      <Bone char={CHAR} n={9} color={PALETTE.furnitureDark} width={3.4} />
      <path d="M80 31.8 L81 26.6 H86.4 L87.4 31.2 Z" fill="#d9825b" />
      <Layer scale={leafGrow} origin={[83.7, 26.6]}>
        <path d="M83.7 26.6 Q80.4 22 82.2 19.2 Q84.6 21 83.7 26.6 Z M83.7 26.6 Q87.6 22.8 86.4 19.6 Q83.8 21.4 83.7 26.6 Z" fill={PALETTE.leaf} />
      </Layer>
    </Layer>
  )
}

/** 8画目: まどから さす ひかり。おかあさんが ゆるした しゅんかん に さす */
function Beam({ t }: SceneProps) {
  const beam = span(t, FORGIVE, FORGIVE + 0.5, easeOut)
  if (beam <= 0) return null
  const shimmer = 1 + wave(t, 0.9) * 0.08
  return (
    <>
      <Bone char={CHAR} n={8} color="#fff1b8" width={13 * shimmer} opacity={0.5} from={0} to={beam} />
      <Bone char={CHAR} n={8} color={PALETTE.sun} width={5} opacity={0.9} from={0} to={beam} />
    </>
  )
}

/** われた コップ: ゆか に 2つに われて、ミルクが こぼれている */
function BrokenCup({ t }: SceneProps) {
  const pop = span(t, 0.15, 0.5, backOut)
  const crash = during(t, 0.15, 0.6, 0.15)
  return (
    <Layer scale={pop} origin={[56, 94.5]}>
      <ellipse cx="56" cy="94.6" rx="7" ry="1.6" fill="#ffffff" opacity="0.9" />
      <path d="M50.6 91.6 L53.4 91 L53.8 94.8 L51.2 94.8 Z" fill="#7fb7e6" />
      <path d="M58.4 93.2 L62 92 L63 94.6 L59.6 95.2 Z" fill="#6aa5d6" transform="rotate(14 60 94)" />
      <path d="M56.4 95 l1.4 -1.6 l1.2 1.6 Z" fill="#7fb7e6" />
      <g opacity={crash} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
        <path d="M52 87 l-2 -3 M56 86 v-3.6 M60 87 l2 -3" />
      </g>
    </Layer>
  )
}

/** ごめんなさい の ふきだし(1〜7画目 が ことば)。子どもの くち もと から ぽん と ひろがる */
function SpeechBubble({ t }: SceneProps) {
  const pop = span(t, SORRY, SORRY + 0.45, backOut)
  const words = span(t, SORRY + 0.15, SORRY + 1.0)
  if (pop <= 0) return null
  const scale = Math.max(0, pop)
  return (
    <Layer scale={scale} origin={[38, 62]}>
      <path d="M12 8 H44 Q50 8 50 14 V86 Q50 92 44 92 H12 Q6 92 6 86 V14 Q6 8 12 8 Z" fill="#ffffff" opacity="0.93" />
      <path d="M40 90 L45 96.5 L48 89 Z" fill="#ffffff" opacity="0.93" />
      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#6b5b95" width={2.2} from={0} to={Math.min(1, Math.max(0, words * 7 - (n - 1)))} />
      ))}
    </Layer>
  )
}

/** 子どもの 場所と かっこう。しょんぼり あるいてきて、おじぎ → 顔を あげて よろこぶ */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X - 46, to: KID_X, start: ENTER, end: ARRIVED, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const bow = span(t, BOW, BOW + 0.4, easeInOut) * (1 - span(t, FORGIVE, FORGIVE + 0.4, easeInOut))
  const head = mix(t, FORGIVE + 0.1, FORGIVE + 0.5, 0, -10, easeInOut)
  const pose = t < ARRIVED ? { ...walking.pose, torso: 8, head: 10 } : { ...mixPose(STAND, BOWED, bow), head }
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face: t >= FORGIVE + 0.3 ? 'joy' : t >= BOW ? 'worried' : 'sad',
    opacity: span(t, ENTER - 0.05, ENTER + 0.1),
    pose,
  }
}

/** おかあさん: こまった 顔 → にっこり → りょううでを ひろげて「いいよ」 */
function momAt(t: number): PersonProps {
  const open = span(t, OPEN, OPEN + 0.5, easeInOut)
  const lookDown = during(t, 0.4, FORGIVE - 0.2, 0.3)
  return {
    x: MOM_X,
    y: GROUND,
    build: 'adult',
    height: MOM_HEIGHT,
    facing: 'front',
    look: LOOKS.woman,
    face: t >= OPEN ? 'joy' : t >= FORGIVE ? 'smile' : 'worried',
    gaze: mix(t, ENTER, ARRIVED, 0, -0.8),
    gazeY: 0.5 * lookDown,
    pose: {
      ...posture('stand', 'front'),
      rightArm: mixLimb(MOM_HANG, { to: HAND_LEFT }, open),
      leftArm: mixLimb(MOM_HANG, { to: HAND_RIGHT }, open),
      head: 0,
    },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const bright = span(t, FORGIVE, FORGIVE + 0.8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Home t={t} />
        {/* はじめは くらい へや。ゆるされると あかるく なる */}
        <rect x="-2" y="-2" width="113" height="113" fill="#4a5a8a" opacity={0.26 * (1 - bright) * span(t, 0, 0.5)} />
        <Shelf t={t} />
        <Beam t={t} />
        <BrokenCup t={t} />
        <SpeechBubble t={t} />
        <Layer opacity={span(t, 0.3, 0.6)}>
          <Person {...momAt(t)} />
        </Layer>
        <Person {...kidAt(t)} />
        <Hearts t={t} x={52} y={44} show={during(t, OPEN + 0.5, INK, 0.3)} />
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
    { at: 0, label: 'くらい へや。コップが われて、おかあさんは こまった 顔', sound: 'pop' },
    { at: ENTER, label: '子どもが しょんぼり あるいてくる' },
    { at: SORRY, label: '「ごめんなさい」と おじぎ', sound: 'pop' },
    { at: FORGIVE, label: 'おかあさんが にっこり。ひかりが さす', sound: 'pop' },
    { at: OPEN, label: '「いいよ」と りょううでを ひろげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '許 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
