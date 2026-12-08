/*
 * 典(てん): せんせいが、台の 上に ぶあつい 辞典を どすん と おく。
 *
 * ほね(画と絵の対応)
 *   1画目(丿)   … 辞典の 左がわ(せびょうし の ふとい 背)
 *   2画目(┐)   … 辞典の うえの ふち と みぎの ふち
 *   3・4画目(丨) … 辞典に はさんだ 2本の しおり(うえへ ちょっと はみ出す)
 *   5画目(一)   … 辞典の 表紙の まんなかの 金の おび
 *   6画目(一)   … 台の てんばん(辞典の 下)
 *   7・8画目(八) … 台の 左右の あし(ハの字に ひらく)
 *   (部位は 曲 = 辞典、八 = 台の あし)
 *
 * ながれ
 *   教室。つくえの 台の 上へ、せんせいが ぶあつい 辞典を おしながら あるいてくる(おもくて「ぐっ」、あせ)
 *   → 台の まんなかで ぴたり と とまる。どすん と 台が 少し ゆれて ほこりが ふわっ
 *   → せんせいが おでこの あせを ぬぐって、にっこり。小鳥が 辞典の 上に ちょん と とまる
 *   → ほね が ひかって、絵が うすくなり、字「典」が のこる
 *
 * 辞典は ほんとうは もっと 小さいけれど、字の 形に 合わせて 大きく 見せる ふしぎな 辞典
 * (せんせい は おとな の 背のまま。両手 で ぐっと おしている)。
 * 人は Person、あるきは walk。おす 手は { to } で 辞典の 左はし に そえる。
 */
import { during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, Room, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '典'

/** くぎり の時間(秒) */
const PUSH_FROM = 0.2
/** 辞典が 台の 上で とまる(どすん) */
const STOP = 2.8
const WIPE_FROM = 3.3
const WIPE_TO = 4.1
const BIRD_FROM = 3.9
const INK = 5.6
const DONE = 9.0
const DURATION = 9.8

const FLOOR = 96
/** せんせい(おとな)の こし の x。とまった とき 辞典の 左はし の すこし 左 */
const STOP_X = 8
const START_X = -40
const TEACHER_HEIGHT = 58
/** こし の x から 辞典の 左はし(背の おもて)までの きょり */
const BOOK_GAP = 19
/** 辞典 の 左はし の x(とまった とき) と おす 手の たかさ */
const BOOK_LEFT = 27
const BOOK_TOP = 29
const BOOK_BOTTOM = 69
const HAND_Y = 59

const COVER = '#3f5f9a'
const SPINE = '#2f4a7a'
const GOLD = '#f2c14e'
const TABLE = '#b98458'
const TABLE_DARK = '#8c5b3c'

/** 台(てんばん と 2本の あし) */
function Stand() {
  return (
    <>
      <ellipse cx="54" cy="97.5" rx="42" ry="2.4" fill="#000000" opacity="0.1" />
      {/* あし(ハの字): 7・8画目 */}
      <Bone char={CHAR} n={7} color={TABLE_DARK} width={4.6} />
      <Bone char={CHAR} n={8} color={TABLE_DARK} width={4.6} />
      {/* てんばん の まえ の はば(はばき) */}
      <rect x="31" y="74" width="45" height="4.4" rx="1" fill={TABLE_DARK} />
      {/* てんばん: 6画目 */}
      <rect x="13" y="69" width="85" height="5.6" rx="2" fill={TABLE} />
      <rect x="13" y="69" width="85" height="1.8" rx="1" fill="#d6a577" />
    </>
  )
}

/** ぶあつい 辞典(せびょうし・しおり・金の おび) */
function Dictionary() {
  return (
    <>
      <rect x="26.5" y={BOOK_TOP} width="55.5" height={BOOK_BOTTOM - BOOK_TOP} rx="2.2" fill={COVER} />
      {/* せびょうし: 1画目 */}
      <Bone char={CHAR} n={1} color={SPINE} width={5.4} />
      <rect x="26.5" y={BOOK_TOP} width="55.5" height="3.2" rx="1.4" fill={SPINE} opacity="0.55" />
      {/* しおり 2本: 3・4画目(うえの ふち から 少し はみ出す) */}
      <Bone char={CHAR} n={3} color={PALETTE.fruit} width={2.8} />
      <Bone char={CHAR} n={4} color={PALETTE.fruit} width={2.8} />
      {/* 金の おび: 5画目 */}
      <Bone char={CHAR} n={5} color={GOLD} width={3.2} />
    </>
  )
}

/** せんせいの かっこう(おして あるく → とまる → あせを ぬぐう → にっこり) */
function teacherAt(t: number) {
  const w = walk(t, { from: START_X, to: STOP_X, start: PUSH_FROM, end: STOP - 0.1, build: 'adult', height: TEACHER_HEIGHT, armSwing: 4 })
  const hand: [number, number] = [w.x + BOOK_GAP - 0.5, HAND_Y]
  const hand2: [number, number] = [w.x + BOOK_GAP - 0.5, HAND_Y + 3]
  const pushing = t < STOP
  const rest = span(t, STOP, STOP + 0.5, easeOut)
  const base = { x: w.x, y: FLOOR, facing: 'right', build: 'adult', height: TEACHER_HEIGHT } as const
  const look = { ...LOOKS.man, glasses: true }
  // とまった あとの 立ち すがた で、あたまの ばしょ を はかる
  const idleHead = personRig({ ...base, pose: {} }).world.head
  const brow: [number, number] = [idleHead[0] + 2.5, idleHead[1] - 1]
  const wipe = during(t, WIPE_FROM, WIPE_TO, 0.25)
  const down = { swing: 4, bend: 8 }
  const rightArm = pushing ? { to: hand } : mixLimb(mixLimb({ to: hand }, down, rest), { to: brow }, wipe)
  const leftArm = pushing ? { to: hand2 } : mixLimb({ to: hand2 }, down, rest)
  const pose: PersonPose = { ...(pushing ? w.pose : {}), rightArm, leftArm, torso: pushing ? 13 : mix(t, STOP, STOP + 0.5, 13, 0, easeOut), head: pushing ? 4 : 0 }
  const face = pushing ? 'strain' : t < WIPE_FROM ? 'worried' : 'smile'
  return { ...base, look, pose, face } as const
}

/** 辞典の よこ ずれ(せんせいが おした ぶん) */
function bookShift(t: number): number {
  return Math.min(0, walk(t, { from: START_X, to: STOP_X, start: PUSH_FROM, end: STOP - 0.1, build: 'adult', height: TEACHER_HEIGHT, armSwing: 4 }).x - STOP_X)
}

function Songbird({ t }: SceneProps) {
  const arrive = span(t, BIRD_FROM, BIRD_FROM + 0.8, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const hop = landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0
  return <Bird x={120 - arrive * 44} y={6 + arrive * (BOOK_TOP - 9.4) - Math.sin(arrive * Math.PI) * 10 - hop} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const teacher = teacherAt(t)
  const head = personRig(teacher).world.head
  // どすん: とまった しゅんかん に 辞典が ぐっと つぶれて、もどる
  const thud = Math.sin(span(t, STOP - 0.1, STOP + 0.45) * Math.PI)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={null} />
        <Stand />
        <Layer x={bookShift(t)} y={thud * 0.7} scaleY={1 - thud * 0.05} origin={[54, BOOK_BOTTOM]}>
          <Dictionary />
        </Layer>
        <Dust x={BOOK_LEFT + 1} y={BOOK_BOTTOM} p={span(t, STOP - 0.05, STOP + 0.7)} reach={7} />
        <Dust x={80} y={BOOK_BOTTOM} p={span(t, STOP - 0.05, STOP + 0.7)} reach={7} />
        <Person {...teacher} />
        <Sweat t={t} x={head[0] - 2} y={head[1] - 6} show={during(t, PUSH_FROM + 1.2, STOP + 0.2, 0.25)} dir={-1} />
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
    { at: 0, label: 'きょうしつの 台', sound: 'pop' },
    { at: PUSH_FROM, label: 'せんせいが ぶあつい 辞典を おしてくる' },
    { at: STOP, label: '台の 上に どすん', sound: 'pop' },
    { at: WIPE_FROM, label: 'ほっと ひといき。小鳥が とまる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '典 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

