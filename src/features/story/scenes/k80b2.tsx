/*
 * 育(そだつ): あかちゃんが ミルクを のんで、すくすく おおきく なる。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)       … ベビーベッドの 上から さがる ひも(モビール の つなぎめ)
 *   2画目(一)       … モビール の よこぼう
 *   3・4画目         … よこぼう から ぶらさがる おもちゃ(さいごは 字の ほうが だいたい 重なる)
 *   5〜8画目(月)     … 立った 子ども の からだ(あたま から あし の さき)。
 *                       まんなかの 2本の よこ線 は、おなか の あたり
 *
 * ながれ
 *   へや に モビール が さがる → あかちゃんが ふんわり あらわれて、ふええ と なく
 *   → おかあさんが ミルクを もって あるいてくる → あかちゃんは のんで、にっこり
 *   → ぐんぐん おおきく なって、じぶんの あしで 立つ(おかあさんは 大よろこび)
 *   → ほね が ひかって、絵が うすくなり、字「育」が のこる
 *
 * 人は Person。おかあさん の あるきは walk、あかちゃん の すわりは posture('sitFloor')。
 * ほにゅうびん・ざぶとん・モビール は この場面で 描く(1回きりの 物)。
 * あかちゃんは ずっと 1人 を 1か所で 描き、背 を 30 → 44 に のばす(体格 child の まま)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Room, walk, type PersonProps } from '../sceneFigures'

const CHAR = '育'

/** くぎり の時間(秒) */
const BORN = 0.9
const MOM_WALK = 1.8
const MOM_STOP = 3.2
const DRINK = 3.5
const DRINK_END = 5.0
const GROW = 5.2
const STANDING = 6.4
const INK = 7.2
const DONE = 10.0
const DURATION = 10.8

const FLOOR = 96
/** あかちゃん(こし)の x。立つと どう と あし が 月の 場所 */
const BABY_X = 57
const BABY_SIT = 29
const BABY_STAND = 44
const MOM_X = 33
const MOM_HEIGHT = 58

const MILK = '#fffaf0'
const BOTTLE = '#cfe8f7'
const BOTTLE_CAP = '#f0a0b4'
const BLANKET = '#f6c9d4'
const BLANKET_DARK = '#e8a9b9'

/** モビール: ひも(1画目)と よこぼう(2画目)は 画の線を そのまま つかう */
function Mobile({ t }: SceneProps) {
  const drop = span(t, 0, 0.7, backOut)
  const swing = wave(t, 2.6) * 4
  return (
    <Layer y={mix(t, 0, 0.7, -30, 0, backOut)} opacity={span(t, 0, 0.2)}>
      <path d="M52.6 -12 V11" stroke={PALETTE.bark} strokeWidth="0.9" fill="none" />
      <Bone char={CHAR} n={1} color="#d9b77a" width={1.1} />
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={2.6} />
      {/* おもちゃ は よこぼう の 左右の はしから ぶらさがる(ゆらゆら) */}
      <Layer rotate={swing} origin={[20, 24]} scale={drop}>
        <path d="M20 24 V34" stroke="#d9b77a" strokeWidth="0.7" />
        <path d="M20 34 l2 4.2 4.6 0.6 -3.4 3.1 0.9 4.5 -4.1 -2.3 -4.1 2.3 0.9 -4.5 -3.4 -3.1 4.6 -0.6 Z" fill={PALETTE.sun} />
      </Layer>
      <Layer rotate={-swing} origin={[90, 24]} scale={drop}>
        <path d="M90 24 V32" stroke="#d9b77a" strokeWidth="0.7" />
        <circle cx="90" cy="38" r="6" fill="#7cc4f2" />
        <circle cx="88" cy="36" r="2" fill="#ffffff" opacity="0.6" />
      </Layer>
    </Layer>
  )
}

/** あかちゃんの ざぶとん(ふんわり した ふとん) */
function Cushion({ t }: SceneProps) {
  const pop = span(t, BORN - 0.3, BORN + 0.2, backOut)
  return (
    <Layer scale={pop} origin={[BABY_X, FLOOR]}>
      <ellipse cx={BABY_X} cy="96.2" rx="19" ry="4" fill={BLANKET_DARK} />
      <ellipse cx={BABY_X} cy="95.2" rx="18" ry="3.4" fill={BLANKET} />
    </Layer>
  )
}

/** ほにゅうびん。手の 場所 から、さきを あかちゃんの ほうへ むける */
function Bottle({ x, y, level, tilt }: { readonly x: number; readonly y: number; readonly level: number; readonly tilt: number }) {
  return (
    <Layer x={x} y={y} rotate={tilt} origin={[0, 0]}>
      <rect x="-1.9" y="-6" width="3.8" height="9" rx="1.3" fill={BOTTLE} />
      <rect x="-1.5" y={-6 + 8 * (1 - level)} width="3" height={Math.max(0, 8 * level)} rx="1" fill={MILK} />
      <path d="M-1.6 -6 q1.6 -3.6 3.2 0 Z" fill={BOTTLE_CAP} />
    </Layer>
  )
}

/** あかちゃん: ふんわり あらわれる → なく → のむ → にっこり → 立って ぐんぐん おおきく */
function babyAt(t: number): PersonProps {
  const sit = posture('sitFloor', 'front')
  const stand = posture('stand', 'front')
  const up = span(t, GROW + 0.2, STANDING, easeInOut)
  const pose = mixPose(sit, stand, up)
  const height = mix(t, GROW, STANDING, BABY_SIT, BABY_STAND, easeInOut)
  const cry = t >= BORN + 0.3 && t < MOM_STOP + 0.2
  const drinking = t >= DRINK && t < DRINK_END
  const face = t < BORN + 0.3 ? 'normal' : cry ? 'cry' : drinking ? 'closed' : t < STANDING ? 'smile' : 'joy'
  const wobble = cry ? wave(t, 0.3) * 3 : 0
  const bow = t >= STANDING ? mix(t, STANDING, STANDING + 0.5, 0, 0, easeOut) : 0
  return {
    x: BABY_X,
    y: FLOOR - 1.4 * (1 - up),
    build: 'child',
    height,
    facing: 'front',
    look: LOOKS.baby,
    face,
    gaze: drinking ? -0.6 : 0,
    pose: { ...pose, torso: wobble + bow, head: drinking ? -4 : wobble * 0.5 },
    opacity: span(t, BORN, BORN + 0.25),
  }
}

/** おかあさん: ミルクを もって あるいてくる → あかちゃんに のませる → 大よろこび */
function momAt(t: number, bottleHand: readonly [number, number]): PersonProps {
  const walking = walk(t, { from: MOM_X - 50, to: MOM_X, start: MOM_WALK, end: MOM_STOP, build: 'adult', height: MOM_HEIGHT })
  const rest = { swing: 3, bend: 8 }
  // ミルクを もって あるく あいだ は うで を まげて むねの まえ
  const carry = { swing: 30, bend: 60 }
  const feed = span(t, MOM_STOP + 0.35, MOM_STOP + 0.65, easeInOut)
  // ミルクを のませる あいだは ひざを ついて あかちゃんの 高さに なる
  const kneel = span(t, MOM_STOP, MOM_STOP + 0.4, easeInOut) * (1 - span(t, DRINK_END + 0.2, DRINK_END + 0.6, easeInOut))
  const crouch = mixPose(posture('stand', 'right'), posture('kneel', 'right'), kneel)
  const cheer = span(t, GROW + 0.9, GROW + 1.3, easeOut) * (1 - span(t, STANDING + 0.9, STANDING + 1.2))
  const lowered = span(t, DRINK_END, DRINK_END + 0.4)
  const holding = mixLimb(mixLimb(carry, { to: bottleHand }, feed), rest, lowered)
  const leftArm = mixLimb(holding, { swing: 150, bend: 20 + wave(t, 0.5) * 8 }, cheer)
  const moving = t < MOM_STOP
  return {
    ...walking,
    y: FLOOR,
    look: LOOKS.woman,
    face: t < DRINK_END ? 'smile' : 'joy',
    gazeY: 0.6 * during(t, MOM_STOP, DRINK_END, 0.3),
    facing: 'right',
    pose: moving ? { ...walking.pose, leftArm } : { ...crouch, leftArm, rightArm: mixLimb(crouch.rightArm ?? rest, { swing: 150, bend: 20 }, cheer), torso: 3 * (1 - cheer), head: 4 },
    opacity: span(t, MOM_WALK - 0.05, MOM_WALK + 0.1),
  }
}

/** ぐんぐん のびる しるし(上むき の やじるし) */
function GrowMarks({ t }: SceneProps) {
  const show = during(t, GROW + 0.2, STANDING + 0.3, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#ffb02e" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
      {[-16, 16].map((dx, i) => {
        const p = ((t * 1.6 + i * 0.5) % 1)
        const y = 84 - p * 22
        return <path key={dx} d={`M${BABY_X + dx - 2.2} ${y + 2.4} l2.2 -2.8 l2.2 2.8`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** ミルクを のんで おなかが いっぱい: 小さな 「けぷ」 */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const baby = babyAt(t)
  const babyRig = personRig(baby)
  const head = babyRig.world.head
  // びん の 先 は あかちゃんの 口の 左がわ。おかあさん の 手 は その 少し 手前
  const mouth: readonly [number, number] = [head[0] - 4.2, head[1] + 3.2]
  const handSpot: readonly [number, number] = [mouth[0] - 5.5, mouth[1] + 2.5]
  const mom = momAt(t, handSpot)
  const momRig = personRig(mom)
  const hand = momRig.world.arms.left.end
  const bottleShown = t >= MOM_WALK && t < GROW + 0.4
  const level = 1 - 0.85 * span(t, DRINK, DRINK_END)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={74} window={[64, 20, 30, 26]} />
        <Mobile t={t} />
        <Cushion t={t} />
        <Person {...mom} />
        {bottleShown && <Bottle x={hand[0]} y={hand[1] - 1} level={level} tilt={62} />}
        <Person {...baby} />
        <Hearts t={t} x={head[0] + 6} y={head[1] - 6} show={during(t, DRINK + 0.5, DRINK_END + 0.3, 0.3)} />
        <GrowMarks t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={56} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'へや に モビール が さがる', sound: 'pop' },
    { at: BORN, label: 'あかちゃんが ふんわり あらわれる。ふええ と なく', sound: 'pop' },
    { at: MOM_WALK, label: 'おかあさんが ミルクを もって くる' },
    { at: DRINK, label: 'ミルクを ごくごく のむ' },
    { at: GROW, label: 'ぐんぐん おおきく なって、立つ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '育 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
