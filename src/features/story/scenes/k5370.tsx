/*
 * 印(しるし): すわって まつ 子どもの カードに、おとなが 手で スタンプを ぽん。
 *
 * ほね(画と絵の対応)
 *   1・2・3・4画目(𠀉 = 手) … 左がわ。スタンプを もった おとなの 手と うで、
 *                              ひざを ついた からだ(ひだりの たて線)と、ゆびの ように のびる よこ線
 *   5・6画目(卩 = ひと)     … 右がわ。ちょこんと すわって まつ 子ども(あたま から せなか、ひざ)
 *   (絵と 字の かさなりは だいたい。人の かたちを ゆがめない ほうを えらんだ)
 *
 * ながれ
 *   ひくい つくえに 白い カード → 子どもが あるいてきて、ちょこんと すわる(まだ なにも ない カードを じっと みる)
 *   → おとなが スタンプを もって あるいてきて、つくえの むこうに ひざを つく
 *   → スタンプを たかく あげて、ぽん! 赤い 印が カードに つく
 *   → 子どもは はっと おどろいて、りょうてを あげて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「印」が のこる
 *
 * 人は Person。あるきは walk、すわる・ひざを つく のは posture('seiza' / 'kneel')、つくえは LowTable。
 * スタンプ は ここで 描く(手の 先の 点 を personRig で もらって、その 上に のせる)。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, LOOKS, LowTable, mixLimb, mixPose, Notice, Person, personRig, posture, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '印'

const STAMP_RED = '#e5463b'
const STAMP_WOOD = '#b57a45'
const STAMP_WOOD_DARK = '#8a5a30'
const CARD = '#fffdf6'

/** くぎり の時間(秒) */
const KID_IN = 0.7
const KID_SIT = 2.0
const ADULT_IN = 1.8
const ADULT_KNEEL = 3.0
const RAISE = 3.4
const BANG = 4.35
const LIFT = 4.7
const CHEER = 4.85
const INK = 6.0
const DONE = 8.7
const DURATION = 9.4

const FLOOR = 96
const KID_X = 87
const KID_HEIGHT = 44
const ADULT_X = 36
const ADULT_HEIGHT = 58

/** ひくい つくえ(うえの 面 は y = 80〜84)と カード */
const TABLE_X = 60
const TABLE_H = 12
const TABLE_TOP = 4
const CARD_C: Pt = [TABLE_X, 82]
/** スタンプの 手先 の たかさ: もちあげた とき と、カード に おした とき */
const HAND_UP: Pt = [TABLE_X - 1, 63]
const HAND_DOWN: Pt = [TABLE_X - 1, 75.6]
/** 手先 から スタンプの そこ まで */
const STAMP_DROP = 6.4

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const SEIZA = posture('seiza', 'left')
const STAND_LEFT = posture('stand', 'left')
const KNEEL = posture('kneel', 'right')
const STAND_RIGHT = posture('stand', 'right')
const GLAD: Limb = { swing: 62, bend: 95 }

/** 子どもの 場所と かっこう。あるいてきて、ちょこんと すわり、ぽん! で 大よろこび */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 46, to: KID_X, start: KID_IN, end: KID_SIT - 0.3, build: 'child', height: KID_HEIGHT })
  const sit = span(t, KID_SIT - 0.3, KID_SIT + 0.3, easeInOut)
  const base = mixPose(STAND_LEFT, SEIZA, sit)
  const cheer = span(t, CHEER, CHEER + 0.35, easeInOut)
  const stamped = t >= BANG
  const surprised = t >= BANG && t < CHEER
  // カードを みつめて まつ(まだ なにも ない)ので、すこし 首を かしげる
  const wait = during(t, KID_SIT + 0.2, BANG, 0.2)
  const bounce = Math.abs(wave(t - CHEER, 0.5)) * span(t, CHEER + 0.2, CHEER + 0.4) * (t > CHEER ? 1 : 0)
  return {
    ...walking,
    y: FLOOR,
    look: LOOKS.boy,
    lift: bounce * 1.4,
    face: stamped ? (surprised ? 'surprised' : 'joy') : t < KID_SIT ? 'smile' : 'normal',
    gazeY: 0.8 * wait,
    opacity: span(t, KID_IN - 0.05, KID_IN + 0.1),
    pose:
      t < KID_SIT - 0.3
        ? walking.pose
        : {
            ...base,
            leftArm: mixLimb(base.leftArm ?? SEIZA.leftArm ?? { swing: 24, bend: 50 }, GLAD, cheer),
            rightArm: mixLimb(base.rightArm ?? SEIZA.rightArm ?? { swing: 24, bend: 50 }, GLAD, cheer),
            head: wait * 6,
          },
  }
}

/** スタンプを もつ 手の 位置(手先)。あるく あいだ は むねの まえ、あげる → おす → もどす */
function stampHand(t: number): Pt {
  const raise = span(t, ADULT_KNEEL, RAISE + 0.35, easeInOut)
  const press = span(t, BANG - 0.28, BANG, easeInOut)
  const back = span(t, LIFT, LIFT + 0.4, easeInOut)
  const up = lerp(HAND_UP[1] + 4, HAND_UP[1], raise)
  const down = lerp(up, HAND_DOWN[1], press)
  return [HAND_UP[0], lerp(down, HAND_UP[1] + 2, back)]
}

/** おとなの 場所と かっこう。スタンプを もって あるいてきて、ひざを ついて、ぽん と おす */
function adultAt(t: number): PersonProps & { readonly kneel: number } {
  const walking = walk(t, { from: ADULT_X - 52, to: ADULT_X, start: ADULT_IN, end: ADULT_KNEEL - 0.4, build: 'adult', height: ADULT_HEIGHT, armSwing: 14 })
  const kneel = span(t, ADULT_KNEEL - 0.4, ADULT_KNEEL + 0.2, easeInOut)
  const base = mixPose(STAND_RIGHT, KNEEL, kneel)
  const carry: Limb = { swing: 38, bend: 72 }
  const hand = stampHand(t)
  const reaching = span(t, ADULT_KNEEL, RAISE + 0.3, easeInOut)
  // ぽん で からだを すこし まえへ たおす
  const press = span(t, BANG - 0.28, BANG, easeInOut) * (1 - span(t, LIFT, LIFT + 0.4))
  const left: Limb = mixLimb(carry, { to: hand }, reaching)
  const smiling = t >= BANG
  return {
    ...walking,
    y: FLOOR,
    look: LOOKS.man,
    face: smiling ? 'joy' : 'smile',
    opacity: span(t, ADULT_IN - 0.05, ADULT_IN + 0.1),
    pose: t < ADULT_KNEEL - 0.4 ? { ...walking.pose, leftArm: carry } : { ...base, leftArm: left, torso: 6 + press * 14, head: 4 + press * 4 },
    kneel,
  }
}

/** スタンプ: 手先 から したへ。もち手(木)・ほそい えだ・ゴムの そこ */
function Stamp({ hand, t }: { readonly hand: Pt; readonly t: number }) {
  const [x, y] = hand
  const bottom = y + STAMP_DROP
  const squash = span(t, BANG - 0.04, BANG) * (1 - span(t, BANG, LIFT))
  return (
    <g>
      <rect x={x - 1.1} y={y - 0.6} width="2.2" height={STAMP_DROP - 2.2} rx="0.6" fill={STAMP_WOOD} />
      <circle cx={x} cy={y - 1.4} r="1.9" fill={STAMP_WOOD} />
      <rect x={x - 3.2 - squash * 0.5} y={bottom - 2.6} width={6.4 + squash} height="2.6" rx="0.8" fill={STAMP_WOOD_DARK} />
      <rect x={x - 3.4 - squash * 0.5} y={bottom - 0.9} width={6.8 + squash} height="0.9" rx="0.4" fill={STAMP_RED} />
    </g>
  )
}

/** つくえ・カード・赤い 印(ぽん で つく) */
function TableAndCard({ t }: SceneProps) {
  const mark = span(t, BANG, BANG + 0.18, backOut)
  return (
    <>
      <LowTable x={TABLE_X} y={FLOOR} width={24} height={TABLE_H} top={TABLE_TOP} paper />
      <rect x={CARD_C[0] - 7.5} y={CARD_C[1] - 1.9} width="15" height="3.8" rx="0.8" fill={CARD} stroke="#d9d2c0" strokeWidth="0.35" />
      <rect x={CARD_C[0] - 6} y={CARD_C[1] - 0.8} width="3.4" height="0.5" rx="0.25" fill="#d9d2c0" />
      <rect x={CARD_C[0] - 6} y={CARD_C[1] + 0.5} width="2.4" height="0.5" rx="0.25" fill="#d9d2c0" />
      {mark > 0 && (
        <g transform={`translate(${CARD_C[0] - 1} ${CARD_C[1]}) scale(${Math.max(0, mark)})`}>
          <ellipse cx="0" cy="0" rx="3.4" ry="1.5" fill={STAMP_RED} />
          <ellipse cx="0" cy="0" rx="2.2" ry="0.8" fill="none" stroke={CARD} strokeWidth="0.45" />
        </g>
      )}
    </>
  )
}

/** 小鳥(にぎやかし)。空を よこぎって とんでいく。ぽん の ころ ちょうど 子どもの 上を とおる */
function Sparrow({ t }: SceneProps) {
  const p = span(t, 2.4, 6.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={124 - p * 140} y={22 + Math.sin(p * 7) * 3 + p * 6} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const adult = adultAt(t)
  const adultHand = personRig(adult).world.arms.left.end
  const kidHead = personRig(kid).world.head
  const hasStamp = t >= ADULT_IN && t < ADULT_KNEEL + 3
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const tablePop = span(t, 0.1, 0.5, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[18, 22]} clouds={[[70, 14, 0.7]]} tufts={[6, 100]} />
        <Sparrow t={t} />
        <Layer scale={tablePop} origin={[TABLE_X, FLOOR]}>
          <TableAndCard t={t} />
        </Layer>
        <Person {...adult} />
        {hasStamp && <Stamp hand={adultHand} t={t} />}
        <Person {...kid} />
        <Dust x={CARD_C[0] - 1} y={CARD_C[1] + 1} p={span(t, BANG, BANG + 0.5)} reach={7} />
        <Notice x={kidHead[0]} y={kidHead[1]} r={9} show={during(t, BANG, CHEER, 0.1)} dir={-1} />
        <Hearts t={t} x={kidHead[0] - 4} y={kidHead[1] - 8} show={during(t, CHEER + 0.2, INK - 0.3, 0.25)} />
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
    { at: 0, label: 'ひくい つくえに、白い カード', sound: 'pop' },
    { at: KID_IN, label: '子どもが きて、ちょこんと すわる' },
    { at: ADULT_IN, label: 'おとなが スタンプを もって くる' },
    { at: RAISE, label: 'スタンプを たかく あげる' },
    { at: BANG, label: 'ぽん! 赤い 印が つく', sound: 'pop' },
    { at: CHEER, label: '子どもは 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '印 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
