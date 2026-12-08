/*
 * 適(てき): キャンプの ひ。みちを すすんで、テントに ちょうど いい ばしょを みつけた。
 *
 * ほね(画と絵の対応)
 *   12画目(丶)   … 山の うえの ほうの 細い 山道
 *   13画目       … 山を おりる、まがりくねった 山道(⻌の「みち」)
 *   14画目       … 山道から つづく、のぼりくだりの 道(⻌の「すすむ」)。子は この道を あるく
 *   1画目(丨)    … テントの てっぺんの はた の ぼう
 *   2画目(一)    … テントの やねの むね(いちばん上の 線)
 *   3・4画目     … やねの ぬいめ(2本)
 *   5・6画目     … テントの かべの わく
 *   7・8画目     … まどの 十字の さん
 *   9〜11画目    … まどの 下に つるした ランタン
 *
 * ながれ
 *   山から おりてくる 道が のびる → リュックを せおった 子が、あせを かいて あるいてくる
 *   → 立ちどまって「どこが いいかな?」ときょろきょろ → 広い ばしょを みつけて「はっ」
 *   → 「ここだ!」と ばんざい。テントが ぽんと 立ち、ランタンに あかりが ともる
 *   → 子は にっこりして ぴょんぴょん → ほね が ひかって、絵が うすくなり、字「適」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Flower, LOOKS, mixLimb, Notice, Person, personRig, posture, Question, Sweat, turnAround, Tuft, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '適'

/** くぎり の時間(秒) */
const WALK = 0.9
const STOP = 3.5
/** きょろきょろ しはじめ / 「はっ」 / 「ここだ!」 */
const LOOK = 3.9
const FOUND = 5.0
const CHEER = 5.5
const POP = 5.7
const INK = 7.6
const DONE = 10.7
const DURATION = 11.4

/** 子が とまる ばしょ(こし の x)。テントの てまえ、左がわ */
const KID_X = 31
const KID_HEIGHT = 44

/** 14画目の 道すじ(x, y)。子の 足もとの 高さ を ここから きめる */
const ROAD: readonly (readonly [number, number])[] = [
  [-6, 84.3],
  [14, 84.3],
  [25.2, 83.6],
  [36.2, 85.3],
  [47, 88],
  [57.8, 90.9],
  [68.6, 93.8],
  [79.6, 96],
  [92, 96.8],
]

/** 道の x から 地面の y を 出す */
function roadY(x: number): number {
  const i = ROAD.findIndex(([px]) => px >= x)
  if (i <= 0) return ROAD[0][1]
  const [x0, y0] = ROAD[i - 1]
  const [x1, y1] = ROAD[i]
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
}

/** 山 と 山道。山の みぎがわ(ふもと)に 12・13画目の 道が のびる */
function Mountain({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, easeOut)
  const trail = span(t, 0.2, 0.95)
  return (
    <>
      <Layer scaleY={rise} origin={[0, 84]}>
        <path d="M-2 3 Q14 5 24 17 Q36 30 39 50 Q41 66 44 85 L-2 85 Z" fill="#9fd4a4" />
        <path d="M-2 22 Q10 24 18 34 Q30 48 32 66 Q34 76 36 85 L-2 85 Z" fill="#7cc58a" />
        <path d="M-2 3 Q14 5 24 17 Q30 23 33 31" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      </Layer>
      {[12, 13].map((n) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color="#c49d6c" width={3.6} to={trail} />
          <Bone char={CHAR} n={n} color="#ecd4a8" width={2.1} to={trail} />
        </g>
      ))}
    </>
  )
}

/** 14画目の 道。左の はし(山道の おわり)から みぎへ のびる */
function Road({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.95)
  return (
    <>
      <path d="M-6 84.3 H14" fill="none" stroke="#c49d6c" strokeWidth="6" strokeLinecap="round" opacity={grow} />
      <path d="M-6 84.3 H14" fill="none" stroke="#ecd4a8" strokeWidth="4" strokeLinecap="round" opacity={grow} />
      <Bone char={CHAR} n={14} color="#c49d6c" width={6} to={grow} />
      <Bone char={CHAR} n={14} color="#ecd4a8" width={4} to={grow} />
    </>
  )
}

/** テントを たてる ひろい ばしょ。みつけたあと、ほんのり あかるく ひかる */
function Clearing({ t }: SceneProps) {
  const glow = during(t, FOUND - 0.2, POP, 0.2)
  return (
    <>
      <ellipse cx="66" cy="83" rx="31" ry="5.4" fill="#b9e29a" />
      <ellipse cx="66" cy="83" rx="31" ry="5.4" fill="#fff6b8" opacity={glow * 0.7} />
      <Tuft x={42} y={86} />
      <Tuft x={92} y={86} />
    </>
  )
}

/** テント。ぽんと ふくらんで 立つ。ひとまわり はずんで おちつく */
function Tent({ t }: SceneProps) {
  const pop = span(t, POP, POP + 0.7, backOut)
  if (pop <= 0) return null
  const flag = wave(t, 0.8) * 1.2
  const lit = span(t, POP + 0.6, POP + 1.3)
  return (
    <Layer scaleX={0.55 + 0.45 * pop} scaleY={pop} origin={[66, 82]}>
      {/* かげ と、地面に とめる ひも(ペグ) */}
      <path d="M44 40 L40.5 82 M90 40 L97 82" stroke="#8c5b3c" strokeWidth="0.7" fill="none" />
      <circle cx="40.5" cy="82" r="1.2" fill="#6b4a36" />
      <circle cx="97" cy="82" r="1.2" fill="#6b4a36" />
      <ellipse cx="66" cy="82.4" rx="25" ry="2.6" fill="#000000" opacity="0.1" />
      {/* かべ(5・6画目が わく) */}
      <path d="M45.5 38 H88 V80 H45.5 Z" fill="#ffe9a8" />
      <path d="M45.5 74 H88 V80 H45.5 Z" fill="#e3cd86" />
      <path d="M66 61 L58 80 H74 Z" fill="none" />
      <Bone char={CHAR} n={5} color="#b97b4e" width={2.2} />
      <Bone char={CHAR} n={6} color="#b97b4e" width={2.2} />
      {/* やね(2画目が むね、3・4画目が ぬいめ) */}
      <path d="M43.5 24 Q66 21 89.5 20 L92 39 L42 41 Z" fill="#4f9be0" />
      <path d="M43.5 24 Q66 21 89.5 20 L90 24 Q66 25 43.8 28 Z" fill="#3b7fc4" />
      <Bone char={CHAR} n={2} color="#2f6aa8" width={2.6} />
      <Bone char={CHAR} n={3} color="#e8f3ff" width={1.6} />
      <Bone char={CHAR} n={4} color="#e8f3ff" width={1.6} />
      {/* はた(1画目が ぼう) */}
      <Bone char={CHAR} n={1} color="#8c5b3c" width={1.5} />
      <path d={`M65 11 Q${70 + flag} ${9.4} ${74 + flag * 1.4} ${12.4} Q${70 + flag} ${13} 65.2 ${15}`} fill="#ff6f91" />
      {/* まど(7・8画目が 十字の さん) */}
      <rect x="51" y="41.5" width="30" height="18.5" rx="2" fill="#bfe6ff" />
      <rect x="51" y="41.5" width="30" height="18.5" rx="2" fill="#fff3b0" opacity={lit * 0.75} />
      <Bone char={CHAR} n={7} color="#ffffff" width={1.5} />
      <Bone char={CHAR} n={8} color="#ffffff" width={1.5} />
      {/* ランタン(9〜11画目が わく) */}
      <path d="M55.6 62 L58.8 75 L75 71.8 L74.5 60.5 Z" fill="#ffd96a" opacity={0.55 + 0.45 * lit} />
      <Bone char={CHAR} n={9} color="#6b4a36" width={1.5} />
      <Bone char={CHAR} n={10} color="#6b4a36" width={1.5} />
      <Bone char={CHAR} n={11} color="#6b4a36" width={1.5} />
    </Layer>
  )
}

/** 子の 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'worried' | 'normal' | 'surprised' | 'joy' | 'smile'; readonly gaze: number; readonly squash?: number; readonly lift: number } {
  const w = walk(t, { from: -14, to: KID_X, start: WALK, end: STOP - 0.1, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  if (t < STOP) {
    return { ...w, y: roadY(w.x), pose: { ...w.pose, torso: 7, head: 8 }, face: 'worried', gaze: 0, lift: 0 }
  }
  const turn = turnAround(t, STOP, 'right', 'front')
  const hang: PersonPose = { leftArm: { swing: 6, bend: 6 }, rightArm: { swing: 6, bend: 6 } }
  // きょろきょろ(左 → 右)、みつけて ばんざい、ぴょんぴょん
  const cheer = span(t, CHEER, CHEER + 0.5, backOut)
  const banzai = posture('banzai', 'front')
  const pose = mixPose(hang, banzai, cheer)
  const looking = t >= LOOK && t < FOUND
  const gaze = t < LOOK ? 0 : t < FOUND ? Math.sin((t - LOOK) * 3.2) : 1
  const hop = Math.abs(wave(t - POP - 0.5, 0.6)) * 2.2 * during(t, POP + 0.5, INK + 0.2, 0.15)
  const face = t < FOUND ? (looking ? 'worried' : 'normal') : t < CHEER ? 'surprised' : 'joy'
  return { ...w, ...turn, x: KID_X, y: roadY(KID_X), pose: { ...pose, head: looking ? 4 : 0 }, face, gaze, lift: hop }
}

/** 2つの ポーズを 手足ごとに まぜる */
function mixPose(a: PersonPose, b: PersonPose, k: number): PersonPose {
  return {
    leftArm: mixLimb(a.leftArm ?? { swing: 6, bend: 6 }, b.leftArm ?? { swing: 6, bend: 6 }, k),
    rightArm: mixLimb(a.rightArm ?? { swing: 6, bend: 6 }, b.rightArm ?? { swing: 6, bend: 6 }, k),
  }
}

/** ちいさな にぎやかし: 小さな 花 と ちょうちょ みたいに 道ばたの 花 */
function Flowers({ t }: SceneProps) {
  const grow = span(t, 0.5, 1.2, backOut)
  return (
    <>
      <Flower x={8} y={92} color="#ff9fc2" grow={grow} sway={wave(t, 2.8)} />
      <Flower x={96} y={93} color="#ffd24a" grow={grow} sway={wave(t, 3.1)} />
      <Flower x={104} y={99} color="#ff9fc2" grow={grow} sway={wave(t, 2.6)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: "child", height: KID_HEIGHT })
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 1, DONE - 0.5) * Math.PI) * 0.06
  const settle = Math.max(0, mix(t, POP - 0.1, POP, 0, 1))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={92} clouds={[[62, 6, 0.8]]} sun={[98, 11]} />
        <Mountain t={t} />
        <Clearing t={t} />
        <Tent t={t} />
        <Road t={t} />
        <Flowers t={t} />
        <Layer opacity={span(t, WALK - 0.2, WALK + 0.05)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={{ ...LOOKS.boy, hat: 'straw' }} pack="rucksack" />
          <Sweat t={t} x={head[0] - 6} y={head[1] - 6} show={during(t, WALK + 0.4, STOP, 0.2)} />
          <Question x={head[0] + 6} y={head[1] - 10} show={during(t, LOOK, FOUND - 0.1, 0.2)} t={t} />
          <Notice x={head[0]} y={head[1]} r={9} show={during(t, FOUND, FOUND + 0.6, 0.1)} dir={1} />
        </Layer>
        <Dust x={66} y={82} p={span(t, POP + 0.1, POP + 0.8)} reach={22 + settle} />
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
    { at: 0, label: '山から おりてくる 道が のびる', sound: 'pop' },
    { at: WALK, label: 'キャンプの 子が あるいてくる' },
    { at: STOP, label: 'どこが いいかな?', sound: 'pop' },
    { at: FOUND, label: '広い ばしょを みつけた' },
    { at: POP, label: 'ここだ! テントが 立つ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '適 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
