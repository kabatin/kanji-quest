/*
 * 納(おさめる): おった 布を、雨が ふるまえに くらへ しまう。
 *
 * ほね(画と絵の対応)
 *   糸(1〜6画目)  … 左の ほしざおに かけた 布と、その したに たれた 糸の ふさ(いとで おった 布)
 *   7画目(丨)     … くらの 左の はしら(かべの ふち)
 *   8画目(冂)     … くらの やね と、右の かべ(外がわを かこう 形)
 *   9・10画目(人) … くらの 入口で、布を わたす 人の まえ(人が しまう ところ)
 *
 * ながれ
 *   ほしざおに おった 布が かかる → 女の人が にこにこ ながめに くる
 *   → 空が くもって 雨つぶ。あわてて 布を とりこむ
 *   → くらの 入口へ はこび、たなに きちんと おく → ほっと ひといき
 *   → 戸が しまって、雨は そとだけ → ほね が ひかって、絵が うすくなり、字「納」が のこる
 *
 * 人は Person(あるきは walk)。くらは ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, holdPose, Notice, Rain, Sigh, TiledRoof, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '納'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.9
const ARRIVE_TO = 2.5
/** 空が くもって 雨が おちはじめる */
const CLOUDY = 3.2
/** 布に 手を のばす → つかんで もつ */
const REACH = 3.7
const GRAB = 4.3
const CARRY_FROM = 4.8
const CARRY_TO = 6.0
/** たなに おく */
const PLACE_TO = 6.55
const DOOR_FROM = 7.0
const DOOR_TO = 7.5
const INK = 7.9
const DONE = 10.9
const DURATION = 11.7

const GROUND = 96
const HEIGHT = 56
const START_X = 14
/** くらの 入口の まえ(やねの のきの 下) */
const DOOR_X = 49

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── ほしざお と 布 ───── */
const ROD_Y = 32
const CLOTH_X = 33
const CLOTH_W = 14
const CLOTH_H = 26
const CLOTH_BLUE = '#5b8fd9'
const CLOTH_DARK = '#3f6fb8'
const THREAD = '#f2d27a'
/** 布を つかむ ところ(ほしざおの したの はし) */
const GRAB_POINT: Pt = [CLOTH_X - 3, ROD_Y + 14]

/* ───── くら ───── */
const KURA_LEFT = 51
const KURA_RIGHT = 95
const KURA_TOP = 31
const KURA_FLOOR = 92
const DOOR_LEFT = 55
const DOOR_W = 16
const DOOR_TOP = 52
const SHELF_Y = 70
const SHELF_POINT: Pt = [63, SHELF_Y - 3.4]
const PLASTER = '#f3ead6'
const PLASTER_SHADE = '#e2d4b8'
const WOOD_DARK = '#8a5f3b'
const WOOD = '#a5764b'
const INSIDE = '#4a3426'

/** 折りたたんだ布(中心 x,y)。はしの 糸が ふさに なる */
function FoldedCloth({ x, y, width = 14 }: { readonly x: number; readonly y: number; readonly width?: number }) {
  const h = width * 0.42
  return (
    <g>
      <rect x={x - width / 2} y={y - h / 2} width={width} height={h} rx="1.2" fill={CLOTH_BLUE} />
      <path d={`M${x - width / 2 + 1} ${y - h / 4} H${x + width / 2 - 1} M${x - width / 2 + 1} ${y + h / 4} H${x + width / 2 - 1}`} stroke="#ffffff" strokeWidth="0.7" opacity="0.7" />
      <path d={`M${x - width / 2} ${y + h / 2 - 1} H${x + width / 2}`} stroke={CLOTH_DARK} strokeWidth="1" />
    </g>
  )
}

/** ほしざお に かかった 布。したから 糸の ふさが たれる */
function HangingCloth({ t }: SceneProps) {
  const take = span(t, GRAB - 0.25, GRAB, easeOut)
  if (take >= 1) return null
  const sway = wave(t, 2.6) * 0.8 * (1 - take)
  // ほしざおが できて から かかる
  const appear = span(t, 0.45, 0.65)
  if (appear <= 0) return null
  const x0 = CLOTH_X - CLOTH_W / 2
  return (
    <Layer scaleY={1 - take * 0.5} origin={[CLOTH_X, ROD_Y]} x={sway} opacity={appear}>
      <rect x={x0} y={ROD_Y} width={CLOTH_W} height={CLOTH_H} rx="1" fill={CLOTH_BLUE} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${x0} ${ROD_Y + 6 + i * 7} H${x0 + CLOTH_W}`} stroke="#ffffff" strokeWidth="0.8" opacity="0.65" />
      ))}
      <path d={`M${x0 + 2} ${ROD_Y + 1} V${ROD_Y + CLOTH_H} M${x0 + CLOTH_W - 2} ${ROD_Y + 1} V${ROD_Y + CLOTH_H}`} stroke={CLOTH_DARK} strokeWidth="0.6" opacity="0.5" />
      {/* したに たれた 糸の ふさ */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${x0 + 1 + i * 2} ${ROD_Y + CLOTH_H} q${i % 2 ? 0.6 : -0.6} 2.5 0 5`} fill="none" stroke={THREAD} strokeWidth="0.7" strokeLinecap="round" />
      ))}
    </Layer>
  )
}

function Rack({ t }: SceneProps) {
  const grow = span(t, 0, 0.55, backOut)
  return (
    <Layer scaleY={grow} origin={[33, GROUND]}>
      <rect x="22" y={ROD_Y - 1} width="2.4" height={GROUND - ROD_Y + 1} rx="1" fill={PALETTE.bark} />
      <rect x="42" y={ROD_Y - 1} width="2.4" height={GROUND - ROD_Y + 1} rx="1" fill={PALETTE.bark} />
      <rect x="20.5" y={ROD_Y - 2} width="25.4" height="2.4" rx="1.1" fill={WOOD_DARK} />
    </Layer>
  )
}

/** くら: 白い かべ、かわらの やね、入口(中は くらい)、たな、すべる 戸 */
function Kura({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const door = mix(t, DOOR_FROM, DOOR_TO, DOOR_LEFT + DOOR_W + 1, DOOR_LEFT, easeInOut)
  return (
    <Layer scaleY={grow} origin={[73, GROUND]}>
      <rect x={KURA_LEFT} y={KURA_TOP} width={KURA_RIGHT - KURA_LEFT} height={KURA_FLOOR - KURA_TOP + 4} fill={PLASTER} />
      <rect x={KURA_LEFT} y={KURA_FLOOR - 4} width={KURA_RIGHT - KURA_LEFT} height="8" fill={PLASTER_SHADE} />
      <Bone char={CHAR} n={7} color={WOOD_DARK} width={2.6} />
      {/* 入口の 中と たな */}
      <rect x={DOOR_LEFT} y={DOOR_TOP} width={DOOR_W} height={KURA_FLOOR - DOOR_TOP} fill={INSIDE} />
      <rect x={DOOR_LEFT} y={SHELF_Y} width={DOOR_W} height="2" fill={WOOD} />
      <rect x={DOOR_LEFT - 1.5} y={DOOR_TOP - 2} width={DOOR_W + 3} height="2" rx="0.8" fill={WOOD_DARK} />
      {/* しまった 布(戸の うしろ) */}
      {t >= PLACE_TO && <FoldedCloth x={SHELF_POINT[0]} y={SHELF_POINT[1]} width={11} />}
      {/* 右がわの まど */}
      <rect x="80" y="46" width="9" height="8" rx="1" fill={INSIDE} />
      <path d="M84.5 46 V54 M80 50 H89" stroke={PLASTER} strokeWidth="0.8" />
      {/* すべる 戸(はじめは 右へ あけて ある) */}
      <rect x={door} y={DOOR_TOP} width={DOOR_W} height={KURA_FLOOR - DOOR_TOP} rx="0.8" fill={WOOD} />
      <path d={`M${door + 5.3} ${DOOR_TOP + 1} V${KURA_FLOOR - 1} M${door + 10.6} ${DOOR_TOP + 1} V${KURA_FLOOR - 1}`} stroke={WOOD_DARK} strokeWidth="0.8" />
      <circle cx={door + 3} cy={72} r="0.9" fill={WOOD_DARK} />
      <TiledRoof x={73} y={KURA_TOP + 1} width={56} height={13} />
    </Layer>
  )
}

/** 空: 雲が だんだん くらく なる(Backdrop の overcast) */
function Weather({ t }: SceneProps) {
  const overcast = span(t, CLOUDY, CLOUDY + 1.1, easeInOut) * (1 - span(t, DOOR_TO, INK))
  const rain = span(t, CLOUDY + 0.6, CLOUDY + 1.4) * (1 - span(t, DOOR_TO + 0.2, INK - 0.1))
  return (
    <>
      <Backdrop t={t} overcast={overcast} tufts={[6, 100]} />
      <Rain t={t} amount={rain * 0.8} ground={GROUND} />
    </>
  )
}

/* ───── 女の人 ───── */

const DOWN: Limb = { swing: 3, bend: 8 }
const REACH_ARM: Limb = { to: GRAB_POINT }

function womanAt(t: number): { readonly person: PersonProps; readonly carrying: boolean; readonly holdAt: Pt } {
  const first = walk(t, { from: -20, to: START_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'adult', height: HEIGHT, armSwing: 14 })
  const second = walk(t, { from: START_X, to: DOOR_X, start: CARRY_FROM, end: CARRY_TO, build: 'adult', height: HEIGHT, armSwing: 6 })
  const w = t < CARRY_FROM - 0.1 ? first : second
  const place = { ...w, y: GROUND }
  const hold = holdPose(place, 'chest', 14)
  const holdL = hold.pose.leftArm ?? DOWN
  const holdR = hold.pose.rightArm ?? DOWN

  // 布を うけとる ほう(右がわ へ のばす)と、たなへ おく ほう
  const placeK = span(t, CARRY_TO + 0.05, PLACE_TO, easeInOut)
  const releaseK = span(t, PLACE_TO + 0.05, PLACE_TO + 0.5, easeInOut)
  const shelfHand = (dx: number): Limb => ({ to: [lerp(hold.at[0], SHELF_POINT[0], placeK) + dx, lerp(hold.at[1], SHELF_POINT[1], placeK) + 1] })

  let pose = w.pose
  if (t >= REACH && t < GRAB) {
    const k = span(t, REACH, GRAB - 0.1, easeInOut)
    pose = { ...w.pose, leftArm: mixLimb(DOWN, REACH_ARM, k), rightArm: mixLimb(DOWN, REACH_ARM, k) }
  } else if (t >= GRAB && t < CARRY_FROM) {
    const k = span(t, GRAB, CARRY_FROM - 0.1, easeInOut)
    pose = { ...w.pose, leftArm: mixLimb(REACH_ARM, holdL, k), rightArm: mixLimb(REACH_ARM, holdR, k) }
  } else if (t >= CARRY_FROM && t < CARRY_TO + 0.05) {
    pose = { ...w.pose, ...hold.pose }
  } else if (t >= CARRY_TO + 0.05) {
    const back = span(t, PLACE_TO + 0.5, PLACE_TO + 0.95, easeInOut)
    const lefty = mixLimb(shelfHand(-1), DOWN, back)
    const righty = mixLimb(shelfHand(1), DOWN, back)
    pose = { ...w.pose, leftArm: releaseK > 0 ? mixLimb(shelfHand(-1), lefty, releaseK) : lefty, rightArm: releaseK > 0 ? mixLimb(shelfHand(1), righty, releaseK) : righty }
  }
  // 布を ながめる あいだは 見あげる。ひといき の あとは おじぎの ように 下を むく
  const look = t < GRAB ? -8 * span(t, ARRIVE_TO, ARRIVE_TO + 0.3) : 4
  const face: PersonProps['face'] = t < CLOUDY + 0.3 ? 'smile' : t < PLACE_TO + 0.3 ? 'worried' : 'joy'
  const person: PersonProps = { ...w, y: GROUND, look: LOOKS.woman, face, pose: { ...pose, head: look } }
  return { person, carrying: t >= GRAB && t < CARRY_TO + 0.05, holdAt: hold.at }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const { person, carrying, holdAt } = womanAt(t)
  const placing = t >= CARRY_TO + 0.05
  const placeK = span(t, CARRY_TO + 0.05, PLACE_TO, easeInOut)
  const clothAt: Pt = [lerp(holdAt[0], SHELF_POINT[0], placeK), lerp(holdAt[1], SHELF_POINT[1], placeK)]
  const headTop = 96 - HEIGHT
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Weather t={t} />
        <Rack t={t} />
        <HangingCloth t={t} />
        <Kura t={t} />
        <Layer opacity={span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.1)}>
          <Person {...person} held={carrying ? <FoldedCloth x={holdAt[0]} y={holdAt[1]} /> : undefined} />
          {placing && t < PLACE_TO && <FoldedCloth x={clothAt[0]} y={clothAt[1]} width={placeK < 1 ? 14 - placeK * 3 : 11} />}
          <Notice x={person.x + 5} y={headTop + 4} r={4} show={during(t, CLOUDY + 0.5, CLOUDY + 1.4, 0.2)} dir={-1} />
          <Sigh x={person.x - 4} y={headTop + 10} p={span(t, PLACE_TO + 0.3, PLACE_TO + 1.0, easeOut)} show={during(t, PLACE_TO + 0.3, PLACE_TO + 1.0, 0.2)} />
        </Layer>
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
    { at: 0, label: 'くらと ほしざお が できる。おった 布が かかっている', sound: 'pop' },
    { at: ARRIVE_FROM, label: '女の人が 布を ながめに くる' },
    { at: CLOUDY, label: 'くもって 雨が ふりだす。あわてて 布を とる', sound: 'pop' },
    { at: CARRY_FROM, label: '布を くらへ はこぶ' },
    { at: CARRY_TO, label: 'たなに きちんと おさめる', sound: 'pop' },
    { at: DOOR_FROM, label: 'ほっと ひといき。戸が しまる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '納 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
