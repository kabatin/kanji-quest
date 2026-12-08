/*
 * 提(さしだす・ていしゅつ): てに しゅくだいを もって、せんせいに わたす。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(扌) … 子どもの 「手」。3画目(ななめ上へ) は、しゅくだいを さしだす うで
 *                       (2画目 の たて線 は 子どもの どう、1画目 は むね の ところ)
 *   4〜7画目(日)   … 黒板(四角い わく の 中に 線 が 2本)に あたる ところ
 *   8画目(一)      … せんせいの 手 と しゅくだい の たかさ
 *   9〜12画目(止)  … せんせい の どう と あし
 *   (だいたい の 場所 と むき。体の 形 を ゆがめて 合わせては いない)
 *
 * ながれ
 *   あさ の きょうしつ → 子どもが しゅくだい の ノート を もって あるいてくる(ちょっと しんぱい)
 *   → せんせいが 気づく → 子どもが りょうてで ノート を さしだす
 *   → せんせいが 手を のばして うけとる → 子どもが ほっと して にっこり、せんせいも にっこり
 *   → ほね が ひかって、絵が うすくなり、字「提」が のこる
 *
 * 人は Person。あるきは walk、ノートを もつ・さしだす は holdPose('chest' → 'offer')。
 * ノート は この 場面だけ の 物なので ここで 描く。子どもの held → せんせいの held に わたす。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Blackboard, Hearts, HANG_ARM, holdPose, LOOKS, mixLimb, Notice, Person, Room, Sweat, Window, walk, type Limb, type Placement, type Point } from '../sceneFigures'

const CHAR = '提'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const STOP = 2.5
/** せんせいが 気づく */
const NOTICE = 2.7
/** さしだす */
const OFFER = 3.1
/** せんせいが うけとる */
const TAKE = 4.0
const INK = 5.9
const DONE = 9.0
const DURATION = 9.8

const FLOOR = 96
const KID_X = 44
const KID_HEIGHT = 44
const TEACHER_X = 76
const TEACHER_HEIGHT = 58
/** せんせいが ノートを 見る とき の ノートの まんなか */
const CHECK_AT: Point = [TEACHER_X - 14, 68]
const BOOK_WIDTH = 11

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** しゅくだい の ノート(あおい 表紙 に 白い 名まえ らん) */
function Notebook({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(-6)`}>
      <rect x={-BOOK_WIDTH / 2} y="-4" width={BOOK_WIDTH} height="8" rx="0.9" fill="#4f86d6" />
      <rect x={-BOOK_WIDTH / 2} y="-4" width="1.7" height="8" rx="0.7" fill="#3a68b0" />
      <rect x="-2.2" y="-2.6" width="6.4" height="3.2" rx="0.5" fill="#ffffff" />
      <path d="M-1.2 -1.2 h4.4 M-1.2 -0.1 h3" stroke="#9db4d6" strokeWidth="0.45" strokeLinecap="round" />
    </g>
  )
}

/** 子どもの 場所 と かっこう。ノートを むねに もって あるき、とまって りょうてで さしだす */
function kidAt(t: number) {
  const w = walk(t, { from: -18, to: KID_X, start: WALK_FROM, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const place: Placement = { ...w, y: FLOOR }
  const chest = holdPose(place, 'chest', BOOK_WIDTH)
  const offer = holdPose(place, 'offer', BOOK_WIDTH)
  const give = span(t, OFFER, OFFER + 0.55, easeInOut)
  const relax = span(t, TAKE + 0.15, TAKE + 0.6, easeInOut)
  const arm = (side: 'leftArm' | 'rightArm'): Limb => {
    const held = mixLimb(chest.pose[side] ?? HANG_ARM, offer.pose[side] ?? HANG_ARM, give)
    return mixLimb(held, { swing: 3, bend: 8 }, relax)
  }
  const at: Point = [lerp(chest.at[0], offer.at[0], give), lerp(chest.at[1], offer.at[1], give)]
  const jump = span(t, TAKE + 0.5, TAKE + 0.95)
  const face = t >= TAKE + 0.2 ? 'joy' : 'worried'
  return {
    place,
    at,
    props: {
      ...place,
      look: LOOKS.boy,
      face,
      lift: Math.sin(jump * Math.PI) * 2.4,
      // ふみきる とき ちょっと うつむく。さしだす とき は せんせいを 見る
      pose: { ...w.pose, leftArm: arm('leftArm'), rightArm: arm('rightArm'), torso: t < STOP ? 2 : 2 + 4 * give * (1 - relax), head: t < STOP ? 6 : 6 - 8 * give * (1 - relax) },
    } as const,
  }
}

/** せんせい の 場所 と かっこう。ずっと 立って、ノートを うけとり、うなずく */
function teacherAt(t: number, bookAt: Point) {
  const reach = span(t, OFFER + 0.25, TAKE - 0.05, easeInOut)
  // ノートの 右はし を つかむ(せんせい は 左むき。てまえ の うで は 右)
  const grip: Point = [bookAt[0] + BOOK_WIDTH * 0.42, bookAt[1] + 0.8]
  const rightArm = mixLimb({ swing: 3, bend: 8 }, { to: grip }, reach)
  // うけとった あと は うなずく(ノートを 見る → にっこり)
  const check = span(t, TAKE + 0.3, TAKE + 0.7)
  const nod = Math.max(0, wave(t - TAKE - 0.8, 1.2)) * check
  const lean = mix(t, OFFER + 0.2, TAKE, 0, 7) * (1 - span(t, TAKE + 0.3, TAKE + 0.8))
  return {
    x: TEACHER_X,
    y: FLOOR,
    build: 'adult',
    height: TEACHER_HEIGHT,
    facing: 'left',
    look: { ...LOOKS.woman, glasses: true },
    face: t >= TAKE - 0.15 ? 'joy' : t >= NOTICE ? 'smile' : 'normal',
    pose: { rightArm, leftArm: { swing: 3, bend: 8 }, torso: lean, head: 4 * check + nod * 8 },
  } as const
}

/** 教室 の かざり: まど・黒板。ゆっくり でてくる */
function Classroom({ t }: SceneProps) {
  const pop = span(t, 0, 0.55, backOut)
  return (
    <>
      <Room floor={80} window={null} />
      <Layer scale={pop} origin={[54, 80]}>
        <Window x={10} y={18} width={22} height={22} />
        <Blackboard x={36} y={18} width={32} height={24} lines={3} />
      </Layer>
    </>
  )
}

/** まどの そとを とぶ 小鳥 の かげ ではなく、あさ の ひかり の 四角(ゆかに うつる) */
function SunPatch({ t }: SceneProps) {
  const a = span(t, 0.2, 0.9)
  return <path d="M10 96 L30 96 L38 104 L16 104 Z" fill="#fff6c9" opacity={0.35 * a} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  // ノートは、うけとる まで 子どもの て の あいだ。うけとると せんせい の ところ へ ひきよせる
  const take = span(t, TAKE - 0.05, TAKE + 0.45, easeInOut)
  const bookAt: Point = [lerp(kid.at[0], CHECK_AT[0], take), lerp(kid.at[1], CHECK_AT[1], take)]
  const teacher = teacherAt(t, bookAt)
  const held = <Notebook x={bookAt[0]} y={bookAt[1]} />
  const taken = t >= TAKE + 0.1
  const kidHead: Point = [kid.place.x, FLOOR - KID_HEIGHT]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Classroom t={t} />
        <SunPatch t={t} />
        <Person {...teacher} opacity={span(t, 0.3, 0.6)} held={taken ? held : undefined} />
        <Person {...kid.props} held={taken ? undefined : held} opacity={span(t, WALK_FROM - 0.05, WALK_FROM + 0.1)} />
        <Sweat t={t} x={kidHead[0] - 7} y={kidHead[1] + 2} show={during(t, WALK_FROM + 0.5, OFFER + 0.3, 0.2)} dir={-1} />
        <Notice x={TEACHER_X + 6} y={FLOOR - TEACHER_HEIGHT - 6} r={3} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
        <Hearts t={t} x={kidHead[0] - 9} y={kidHead[1] - 3} show={during(t, TAKE + 0.5, INK - 0.2, 0.3)} />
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
    { at: 0, label: 'あさ の きょうしつ', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが しゅくだい を もって あるいてくる' },
    { at: NOTICE, label: 'せんせい が 気づく', sound: 'pop' },
    { at: OFFER, label: 'りょうてで さしだす' },
    { at: TAKE, label: 'せんせい が うけとる。にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '提 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
