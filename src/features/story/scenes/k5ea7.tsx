/*
 * 座(すわる): おまつりの テントの したで、ふたりが ならんで じめんに すわる。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … テントの てっぺんの はた(さお)
 *   2画目(一)    … テントの やね(ひさし)の よこせん
 *   3画目(ノ)    … テントの 左の はしら(絵では まっすぐ 立てる。字では 下で 左へ はらう)
 *   4・5画目     … 左の 子(人)。からだ と あし が 4画目、おなじ 子の ひざ が 5画目あたり
 *   6・7画目     … 右の 子(人)。おなじ つくり
 *   8画目(丨)    … ふたりの あいだの まんなかの はしら
 *   9画目(一)    … はしらに わたした 小さな はた飾り(ガーランド)
 *   10画目(一)   … ふたりが すわる ござ(じめん)
 *
 * ながれ
 *   テントが たつ → あつくて つかれた 女の子が、あせを かきながら あるいてくる
 *   → テントの かげで ほっと ひといき → おいかけてきた 男の子に「こっち!」と てを ふる
 *   → ふたりで ならんで、じめんに ぺたんと すわる → にっこり(小鳥も とまる)
 *   → ほね が ひかって、絵が うすくなり、字「座」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixPose, PALETTE, Person, personRig, posture, Sigh, Sweat, turnAround, walk, type Look, type Placement, type PersonPose, type Expression } from '../sceneFigures'

const CHAR = '座'

/** くぎり の時間(秒) */
const GIRL_WALK = 0.9
const GIRL_STOP = 2.9
const BOY_WALK = 3.6
const BOY_STOP = 5.0
/** ふたりが すわる */
const SIT = 5.5
const SAT = 6.4
const INK = 7.4
const DONE = 10.4
const DURATION = 11

const GROUND = 93
const GIRL_X = 44
const BOY_X = 74
const KID = 44

/** テント: やね(ひさし)の 線は y=27、はしら は 左 24.5・右 90、まんなか 58.8 */
const EAVE_Y = 27
const POLE_L = 24.5
const POLE_R = 90
const APEX: readonly [number, number] = [54, 19]

function Tent({ t }: SceneProps) {
  const poles = span(t, 0, 0.55, backOut)
  const roof = span(t, 0.35, 0.95, backOut)
  const stripes = Array.from({ length: 8 }, (_, i) => {
    const x0 = 18 + i * 9.25
    return <path key={i} d={`M${APEX[0]} ${APEX[1]} L${x0} ${EAVE_Y} L${x0 + 9.25} ${EAVE_Y} Z`} fill={i % 2 === 0 ? '#e5574f' : '#fff6e6'} />
  })
  const scallops = Array.from({ length: 8 }, (_, i) => {
    const x0 = 18 + i * 9.25
    return <path key={i} d={`M${x0} ${EAVE_Y} A4.625 4.4 0 0 0 ${x0 + 9.25} ${EAVE_Y} Z`} fill={i % 2 === 0 ? '#c9403a' : '#f0e2c8'} />
  })
  return (
    <>
      <ellipse cx="54" cy={GROUND + 3} rx={40 * poles} ry="2.6" fill="#000000" opacity="0.08" />
      {/* はしら(左・右)と、まんなかの はしら(8画目) */}
      <Layer scaleY={poles} origin={[54, GROUND + 1]}>
        <rect x={POLE_L - 1.2} y={EAVE_Y} width="2.4" height={GROUND - EAVE_Y + 1} rx="1.1" fill={PALETTE.bark} />
        <rect x={POLE_R - 1.2} y={EAVE_Y} width="2.4" height={GROUND - EAVE_Y + 1} rx="1.1" fill={PALETTE.bark} />
        <rect x="57.5" y={EAVE_Y} width="2.6" height="9" fill={PALETTE.bark} />
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={2.6} />
      </Layer>
      {/* てっぺんの はた(1画目) */}
      <Layer scale={roof} origin={[54, EAVE_Y]}>
        <Bone char={CHAR} n={1} color="#8c5b3c" width={1.4} />
        <path d="M55.3 14 L62 16.4 L55.3 19 Z" fill="#ffd24a" />
        {stripes}
        {scallops}
        {/* ひさし の ふち(2画目の あたり) */}
        <path d={`M18 ${EAVE_Y} H92.5`} stroke="#b83a34" strokeWidth="1" strokeLinecap="round" />
      </Layer>
    </>
  )
}

/** はしら に わたした はた飾り(9画目)。ひもは ゆるく たれる */
function Garland({ t }: SceneProps) {
  const show = span(t, 0.7, 1.2, easeOut)
  if (show <= 0) return null
  const colors = ['#f0a43c', '#4f9be0', '#e5574f', '#55b86e', '#f07f9e']
  const flags = Array.from({ length: 5 }, (_, i) => {
    const x = 29 + i * 6.3
    const y = 72.7 + Math.sin(((x - 25) / 33.6) * Math.PI) * 2.4
    return <path key={i} d={`M${x - 1.6} ${y} L${x + 1.6} ${y} L${x} ${y + 3.8} Z`} fill={colors[i]} />
  })
  const sway = wave(t, 2.6) * 0.3
  return (
    <g opacity={show}>
      <path d={`M${POLE_L} 71.2 Q41.6 ${77 + sway} 58.8 72.2`} fill="none" stroke="#8c6a4a" strokeWidth="0.7" />
      {flags}
    </g>
  )
}

/** 地面に しく ござ(10画目の あたり)。ふたりは この上に すわる */
function Mat({ t }: SceneProps) {
  const p = span(t, 0.9, 1.5, easeOut)
  if (p <= 0) return null
  return (
    <g opacity={p}>
      <path d="M26 88.6 H91 L95 94.6 H22 Z" fill="#4f9be0" />
      <path d="M26 88.6 H91 L92.2 90.4 H24.8 Z" fill="#7cc4f2" />
      <path d="M32 91.8 H86 M30 93.2 H88" stroke="#ffffff" strokeWidth="0.5" opacity="0.7" />
    </g>
  )
}

interface KidSpec {
  readonly x: number
  readonly look: Look
  readonly walkStart: number
  readonly walkEnd: number
  readonly from: number
}

const GIRL: KidSpec = { x: GIRL_X, look: LOOKS.girl, walkStart: GIRL_WALK, walkEnd: GIRL_STOP, from: -16 }
const BOY: KidSpec = { x: BOY_X, look: LOOKS.boy, walkStart: BOY_WALK, walkEnd: BOY_STOP, from: 124 }

/** すわる ときの からだ。立つ → しゃがむ → じめんに ぺたん */
function sitDown(t: number, delay: number): PersonPose {
  const down = span(t, SIT + delay, SIT + delay + 0.45, easeInOut)
  const flat = span(t, SIT + delay + 0.4, SAT + delay, easeInOut)
  return mixPose(mixPose(posture('stand', 'front'), posture('squat', 'front'), down), posture('sitFloor', 'front'), flat)
}

type KidState = Placement & { readonly face: Expression }

function girlAt(t: number): KidState {
  const walking = walk(t, { from: GIRL.from, to: GIRL.x, start: GIRL.walkStart, end: GIRL.walkEnd, build: 'child', height: KID, armSwing: 14 })
  if (t < GIRL.walkEnd) return { ...walking, y: GROUND, face: 'sad', pose: { ...walking.pose, torso: 7, head: 8 } }
  const turn = turnAround(t, GIRL.walkEnd, 'right', 'front')
  // かげで ほっと ひといき → 男の子に「こっち!」と 右手を ふる → すわる
  const wave1 = span(t, BOY_WALK + 0.2, BOY_WALK + 0.6, easeOut) * (1 - span(t, BOY_STOP + 0.4, SIT, easeInOut))
  const hello = { swing: 18 + 128 * wave1, bend: 8 + 14 * wave1 + wave(t, 0.45) * 16 * wave1 }
  const base = sitDown(t, 0.05)
  const pose: PersonPose = { ...base, leftArm: wave1 > 0 && t < SIT ? hello : base.leftArm }
  const face: Expression = t < GIRL.walkEnd + 0.5 ? 'sad' : t < SAT + 0.1 ? 'smile' : 'joy'
  return { ...walking, ...turn, y: GROUND, face, pose }
}

function boyAt(t: number): KidState {
  const walking = walk(t, { from: BOY.from, to: BOY.x, start: BOY.walkStart, end: BOY.walkEnd, build: 'child', height: KID, armSwing: 20 })
  if (t < BOY.walkEnd) return { ...walking, y: GROUND, face: 'smile', pose: walking.pose }
  const turn = turnAround(t, BOY.walkEnd, 'left', 'front')
  return { ...walking, ...turn, y: GROUND, face: t < SAT + 0.1 ? 'smile' : 'joy', pose: sitDown(t, 0.2) }
}

function Kids({ t }: SceneProps) {
  const girl = girlAt(t)
  const boy = boyAt(t)
  const girlHead = personRig({ ...girl, build: 'child', height: KID }).world.head
  const happy = span(t, SAT, SAT + 0.4)
  return (
    <>
      <Layer opacity={span(t, GIRL_WALK - 0.1, GIRL_WALK + 0.2)}>
        <Person {...girl} build="child" height={KID} look={LOOKS.girl} gaze={t > BOY_WALK && t < SAT ? 0.8 : 0} />
        <Sweat t={t} x={girlHead[0] - 8} y={girlHead[1] - 5} show={during(t, GIRL_WALK + 0.2, GIRL_STOP + 0.3, 0.2)} />
        <Sigh dir={1} x={girlHead[0] + 5} y={girlHead[1] + 4} p={span(t, GIRL_STOP + 0.3, GIRL_STOP + 0.9, easeOut)} show={during(t, GIRL_STOP + 0.3, GIRL_STOP + 0.9, 0.15)} />
      </Layer>
      <Layer opacity={span(t, BOY_WALK - 0.1, BOY_WALK + 0.2)}>
        <Person {...boy} build="child" height={KID} look={BOY_LOOK} gaze={0} />
      </Layer>
      {happy > 0 && <Notes t={t} x={(GIRL_X + BOY_X) / 2} y={57} show={happy} />}
    </>
  )
}

const BOY_LOOK = { ...LOOKS.boy, hat: 'cap' as const }

/** ふたりの たのしい きもち(おんぷ) */
function Notes({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  const bob = wave(t, 0.9) * 1.2
  return (
    <g opacity={show * (1 - span(t, INK - 0.1, INK + 0.4))} fill="#f07f9e" stroke="#f07f9e" strokeWidth="0.8" strokeLinecap="round">
      <path d={`M${x - 3} ${y + bob} v-5 l3 -1 v5`} fill="none" />
      <ellipse cx={x - 4} cy={y + bob} rx="1.3" ry="1" stroke="none" />
      <ellipse cx={x - 1} cy={y - 1 + bob} rx="1.3" ry="1" stroke="none" />
    </g>
  )
}

/** すわった あとで、小鳥が はたの よこ へ とんできて とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, SAT - 0.3, SAT + 0.8, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 28} y={6 + arrive * 14.5 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 12]} />
        <Tent t={t} />
        <Mat t={t} />
        <Garland t={t} />
        <Kids t={t} />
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
    { at: 0, label: 'おまつりの テントが たつ', sound: 'pop' },
    { at: GIRL_WALK, label: 'あつくて つかれた 女の子が あるいてくる' },
    { at: GIRL_STOP, label: 'かげで ほっと ひといき', sound: 'pop' },
    { at: BOY_WALK, label: '男の子が きたので「こっち!」' },
    { at: SIT, label: 'ならんで じめんに すわる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '座 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

