/*
 * 留(とどまる): 外国から きた 留学生が、とびらを あけて、田んぼの ある いえに とどまる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(卯の ひだり) … ひらく とびらの ひだりの 1まい(とびら の わく と おもて)
 *   4・5画目(卯の みぎ)   … ひらく とびらの みぎの 1まい
 *   6〜10画目(田)         … 田んぼ の あぜ(まわり の 4本 と、まんなかの たて・よこ)
 *
 * ながれ
 *   いえ と 田んぼが できる → 遠くから きた 子が、つかれて ふあんそうに あるいてくる
 *   → とびらの まえで トントン → ぎい と とびらが ひらき、あかるい へや が みえる
 *   → ふりむいて にっこり。「ここに いても いいんだ」 と うれしくて ぴょんぴょん
 *   → ほね が ひかって、絵が うすくなり、字「留」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, PALETTE, Person, turnAround, walk, Sweat, type Expression, type Placement } from '../sceneFigures'

const CHAR = '留'

/** くぎり の時間(秒) */
const WALK = 0.9
const FACE_DOOR = 2.8
const KNOCK = 3.1
const OPEN = 3.9
const TURN = 4.8
const HAPPY = 5.4
const INK = 6.7
const DONE = 9.6
const DURATION = 10.2

/** 人の 足もと(いえ の まえ の 道)と、とびらの まえ の x */
const GROUND = 57
const DOOR_X = 54.5
const HEIGHT = 44
/** とびら(なかの あかり が見える あな) */
const DOOR_TOP = 12
const HINGE_L = 24
const HINGE_R = 86

const WOOD = '#b9794b'
const WOOD_DARK = '#9a5f38'
const WATER = '#9bd3f0'

/** いえ。かべ・やね・とびら の あな。まえ が わで 人が たつ 道 */
function HouseFront({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  const lit = span(t, OPEN, OPEN + 0.5)
  return (
    <Layer scaleY={grow} origin={[55, 57]}>
      <path d="M2 11 L55 -6 L107 11 Z" fill="#d9674f" />
      <path d="M2 11 L107 11 L107 14 L2 14 Z" fill="#b9513c" />
      <rect x="8" y="12" width="93" height="45" fill="#fbe7c6" />
      {/* とびら の あな: しめている あいだは くらい、ひらくと あかるい へや */}
      <rect x={HINGE_L} y={DOOR_TOP} width={HINGE_R - HINGE_L} height={GROUND - DOOR_TOP} fill={lit > 0 ? '#ffe9a8' : '#6b4a35'} />
      <rect x={HINGE_L} y={DOOR_TOP} width={HINGE_R - HINGE_L} height={GROUND - DOOR_TOP} fill="#fff6d0" opacity={lit * 0.9} />
      <rect x={HINGE_L + 3} y="36" width={HINGE_R - HINGE_L - 6} height="21" fill="#e8b878" opacity={lit} />
      <rect x={HINGE_L - 2} y={DOOR_TOP - 2} width={HINGE_R - HINGE_L + 4} height="2.4" fill={WOOD_DARK} />
    </Layer>
  )
}

/** とびら 1まい。ちょうつがい を じくに、よこはばが ちぢんで ひらく */
function DoorLeaf({ side, open }: { readonly side: 'left' | 'right'; readonly open: number }) {
  const left = side === 'left'
  const hinge = left ? HINGE_L : HINGE_R
  const w = (HINGE_R - HINGE_L) / 2
  const x = left ? hinge : hinge - w
  return (
    <Layer scaleX={1 - 0.8 * open} origin={[hinge, 34]}>
      <rect x={x} y={DOOR_TOP} width={w} height={GROUND - DOOR_TOP} fill={open > 0.5 ? WOOD_DARK : WOOD} />
      <rect x={x + 3} y={DOOR_TOP + 3} width={w - 6} height="15" rx="1.5" fill={WOOD_DARK} opacity="0.55" />
      <rect x={x + 3} y={DOOR_TOP + 22} width={w - 6} height="16" rx="1.5" fill={WOOD_DARK} opacity="0.55" />
      <circle cx={left ? hinge + w - 4 : hinge - w + 4} cy="36" r="1.5" fill="#ffd24a" />
    </Layer>
  )
}

/** 田んぼ。あぜ(6〜10画目)が 土の もりあがりで、まんなかに 水 と なえ */
function Paddy({ t }: SceneProps) {
  const fill = span(t, 0.2, 0.9)
  const ridge = span(t, 0.1, 0.7, backOut)
  const sway = wave(t, 2.6)
  return (
    <>
      <rect x="31" y="64" width="46" height="29" fill={WATER} opacity={fill} />
      {/* なえ(あぜの わく の 中) */}
      {[34, 44, 62, 72].map((x) =>
        [68, 85].map((y) => (
          <g key={`${x}-${y}`} opacity={span(t, 0.7, 1.3)} transform={`translate(${x} ${y}) rotate(${sway * 5})`}>
            <path d="M0 4 Q-1 0 -2.4 -2.6 M0 4 Q0 -1 0.4 -4 M0 4 Q1 0 2.6 -2.4" fill="none" stroke={PALETTE.leaf} strokeWidth="1.1" strokeLinecap="round" />
          </g>
        )),
      )}
      <Layer scale={ridge} origin={[54, 79]}>
        {[6, 7, 8, 9, 10].map((n) => (
          <Bone key={n} char={CHAR} n={n} color="#8a6a45" width={3.6} />
        ))}
      </Layer>
    </>
  )
}

/** 主役の 留学生。あるく → とびらに むかう → トントン → ふりむいて にっこり */
function personAt(t: number): Placement & { readonly face: Expression } {
  const walking = walk(t, { from: -14, to: DOOR_X, start: WALK, end: FACE_DOOR, build: 'child', height: HEIGHT, armSwing: 14 })
  const toDoor = turnAround(t, FACE_DOOR, 'right', 'back')
  const toViewer = turnAround(t, TURN, 'back', 'front', 0.3, 'right')
  const knockP = during(t, KNOCK, OPEN, 0.1)
  const knock = Math.abs(wave(t, 0.4)) * knockP
  const reach = span(t, FACE_DOOR + 0.1, KNOCK, easeOut)
  const happy = during(t, HAPPY, INK - 0.2, 0.15)
  const hop = Math.abs(wave(t - HAPPY, 0.55)) * 2.2 * happy
  const wave1 = span(t, TURN + 0.4, TURN + 0.8)
  if (t < FACE_DOOR) return { ...walking, y: GROUND, pose: { ...walking.pose, torso: 4, head: 6 }, face: 'worried' }
  if (t < TURN) {
    const handUp = mixLimb({ swing: 4, bend: 8 }, { to: [DOOR_X + 6, 37 + knock * 2.5] }, reach)
    return { ...walking, ...toDoor, y: GROUND, pose: { rightArm: handUp, leftArm: { swing: 4, bend: 8 } }, face: 'normal' }
  }
  const hello = mixLimb({ swing: 4, bend: 8 }, { swing: 150, bend: 20 + wave(t, 0.45) * 14 }, wave1)
  const face: Expression = t < HAPPY ? 'surprised' : 'joy'
  return { ...walking, ...toViewer, y: GROUND, lift: hop, pose: { leftArm: hello, rightArm: { swing: 8, bend: 8 } }, face }
}

/** あるいている あいだの あせ と、ためいき のかわり の ふあん */
function Student({ t }: SceneProps) {
  const p = personAt(t)
  if (t < WALK - 0.2) return null
  return (
    <>
      <Person {...p} look={{ ...LOOKS.girl }} pack="rucksack" gaze={t >= TURN ? 0 : undefined} />
      <Sweat t={t} x={p.x + 7} y={GROUND - HEIGHT + 4} show={during(t, WALK + 0.3, FACE_DOOR, 0.2)} />
      <Hearts t={t} x={p.x + 9} y={GROUND - HEIGHT - 2} show={during(t, HAPPY, INK - 0.1, 0.2)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const open = span(t, OPEN, OPEN + 0.7, easeInOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <rect x="0" y="52" width="109" height="9" fill="#e4cfa0" opacity={span(t, 0, 0.5)} />
        <Paddy t={t} />
        <HouseFront t={t} />
        <Layer opacity={span(t, 0.4, 0.7)}>
          <DoorLeaf side="left" open={open} />
          <DoorLeaf side="right" open={open} />
        </Layer>
        <Student t={t} />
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
    { at: 0, label: 'いえ と 田んぼが できる', sound: 'pop' },
    { at: WALK, label: '遠くから きた 子が あるいてくる' },
    { at: KNOCK, label: 'とびらを トントン', sound: 'pop' },
    { at: OPEN, label: 'とびらが ひらく', sound: 'pop' },
    { at: HAPPY, label: 'ここに とどまれて うれしい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '留 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
