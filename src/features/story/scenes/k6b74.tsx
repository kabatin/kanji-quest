/*
 * 歴(れき): がけの したの なみき道を、おじいちゃんと てくてく あるく。むかしから つづく みち。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … がけの うえの でっぱり(ひさし)
 *   2画目(ノ)    … がけの ひだりの かべ(上から ななめに おちる)
 *   3〜6画目     … ひだりの 木: 3 = よこに のびた えだ、4 = みき、5・6 = ななめの えだ
 *   7〜10画目    … みぎの 木: 7 = よこの えだ、8 = みき、9・10 = ななめの えだ
 *   11画目(丨)  … 子の からだ(あし まで)
 *   12画目(一)  … 子と おじいちゃんが つないだ 手(つないだ うで)
 *   13画目(丨)  … 道しるべの はしら(むかしから ある 道の しるし)
 *   14画目(一)  … 道の まっすぐな ふち(地面)
 *   (止 = あし。あるく ふたりの あしあと が 道に つづく)
 *
 * ながれ
 *   がけが そびえ、木が そだち、道しるべが たつ
 *   → おじいちゃんと 子が がけの したの 道を あるく(子は ちょっと つかれた かお)
 *   → とまって ふりむく。おじいちゃんが「むかしから ある がけだよ」と うえを ゆびさす
 *   → 子は びっくり して みあげ、やがて にっこり 手を つなぐ
 *   → ほね が ひかって、絵が うすくなり、字「歴」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, turnAround, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '歴'

/** くぎり の時間(秒) */
const WALK = 1.1
const STOP = 4.7
/** おじいちゃんが うえを ゆびさす */
const POINT = 5.2
/** 手を つなぐ */
const HOLD = 6.6
const INK = 7.6
const DONE = 10.6
const DURATION = 11.3

/** 道を あるく ふたりの 足もと(道の まんなか あたり) */
const GROUND = 91
/** 木の ねもと(道より すこし おく) */
const TREE_FOOT = 88
/** 立ちどまった ばしょ。子の からだ が 11画目、つないだ 手 が 12画目に のる */
const CHILD_X = 60
const ELDER_X = 84
const HAND: readonly [number, number] = [72, 70]
/** がけの うえを ゆびさす(うで は とどかなくても その むき を さす) */
const SKY_GOAL: readonly [number, number] = [56, 14]

const ROCK = '#a79b90'
const ROCK_DARK = '#8d8177'
const ROCK_LIGHT = '#c4b8ac'
const ROAD = '#ecd9b2'
const ROAD_EDGE = '#c4a876'

/** がけ: うえと ひだりに そびえる 大きな いわ。1画目(ひさし)と 2画目(かべ)が ふち */
function Cliff({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, backOut)
  return (
    <Layer y={-(1 - rise) * 40} opacity={span(t, 0, 0.25)}>
      {/* いわ の かたまり: うえの ひさし と ひだりの かべ */}
      <path d="M0 0 H109 V13 Q90 15 70 14.2 Q45 15.4 24 16.5 Q25.5 24 24.5 40 Q22 68 9 94 H0 Z" fill={ROCK} />
      {/* かげ: かべの おく がわ と ひさし の した */}
      <path d="M0 0 H12 Q12 40 6 94 H0 Z" fill={ROCK_DARK} />
      <path d="M0 0 H109 V6 Q70 9 30 8 Q12 9 0 8 Z" fill={ROCK_DARK} opacity="0.45" />
      {/* ふち(1画目・2画目): すこし あかるい いわ の かど */}
      <Bone char={CHAR} n={1} color={ROCK_LIGHT} width={4.2} />
      <Bone char={CHAR} n={2} color={ROCK_LIGHT} width={4.2} />
      {/* ひび と 地そう(ふち から はなして 小さく) */}
      <path d="M7 30 q4 1.6 8 0.4 M5 56 q4 1.4 6 0.2" fill="none" stroke={ROCK_DARK} strokeWidth="1" strokeLinecap="round" />
      <path d="M95 5 q4 2 8 0.4" fill="none" stroke={ROCK_LIGHT} strokeWidth="1.1" strokeLinecap="round" />
    </Layer>
  )
}

/** 道: よこに ずっと つづく。14画目が 道の ふち */
function Road({ t }: SceneProps) {
  const grow = span(t, 0.3, 1.0, easeOut)
  return (
    <Layer opacity={grow}>
      <path d="M0 89.4 Q54 88 109 89.4 V109 H0 Z" fill={ROAD} />
      <Bone char={CHAR} n={14} color={ROAD_EDGE} width={2.8} />
      <path d="M12 100 q6 1 12 0 M60 103 q7 1 13 0 M92 98 q5 1 9 0" fill="none" stroke={ROAD_EDGE} strokeWidth="1" strokeLinecap="round" />
    </Layer>
  )
}

/** 木: みき(4・8画目)が 下から のびて、えだ が ひろがり、葉が しげる。みき は 道の ほとり まで のびる */
function Row({ t, trunk, boughs, x, tint }: SceneProps & { readonly trunk: number; readonly boughs: readonly number[]; readonly x: number; readonly tint: number }) {
  const grow = span(t, 0.2 + tint, 0.8 + tint, backOut)
  const leaves = span(t, 0.5 + tint, 1.1 + tint, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx={x} cy={TREE_FOOT + 1.2} rx={14 * grow} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * grow} scaleY={grow} origin={[x, TREE_FOOT]}>
        {/* ねもと の ふくらみ と、字の みき の した まで のびた 幹 */}
        <path d={`M${x - 5} ${TREE_FOOT + 1} Q${x - 1.4} ${TREE_FOOT - 6} ${x - 2.8} ${TREE_FOOT - 12} L${x + 2.8} ${TREE_FOOT - 12} Q${x + 1.4} ${TREE_FOOT - 6} ${x + 5} ${TREE_FOOT + 1} Z`} fill={PALETTE.bark} />
        <path d={`M${x} 60 L${x} ${TREE_FOOT - 8}`} stroke={PALETTE.bark} strokeWidth="5.4" strokeLinecap="butt" />
        <Bone char={CHAR} n={trunk} color={PALETTE.bark} width={5.6} />
        <path d={`M${x - 1.2} 66 q1.2 4 0 8 M${x + 1.1} 76 q-1.1 3 0 6`} fill="none" stroke={PALETTE.barkDark} strokeWidth="1" strokeLinecap="round" />
      </Layer>
      <Layer scale={span(t, 0.3 + tint, 0.8 + tint, backOut)} origin={[x, 40]}>
        {boughs.map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={3.6} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[x, 30]} rotate={sway * 0.5}>
        <Canopy x={x} y={11} r={19} grow={leaves} sway={sway} />
      </Layer>
    </>
  )
}

/** 道しるべ: むかしから ある 道の しるし。はしら が 13画目 */
function Signpost({ t }: SceneProps) {
  const pop = span(t, 0.6, 1.2, backOut)
  if (pop <= 0) return null
  return (
    <Layer scale={pop} origin={[38.6, GROUND]}>
      <ellipse cx="38.8" cy={GROUND + 0.4} rx="4.4" ry="1.4" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={13} color={PALETTE.wood} width={2.6} />
      {/* ふだ: 右を さす やじるし の かたち */}
      <path d="M31.4 73.4 H41 L44.4 75.8 L41 78.2 H31.4 Z" fill="#d9a066" />
      <path d="M31.4 73.4 H41 L44.4 75.8 L41 78.2 H31.4 Z" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.5" strokeLinejoin="round" />
    </Layer>
  )
}

type Actor = Placement & { readonly face: Expression; readonly gaze: number; readonly gazeY: number }

/** おじいちゃん: 道を あるく → とまって まえむき → うえを ゆびさす → 子と 手を つなぐ */
function elderAt(t: number): Actor {
  const walking = walk(t, { from: -14, to: ELDER_X, start: WALK, end: STOP, build: 'elder', height: 54, armSwing: 22 })
  const turn = turnAround(t, STOP, 'right', 'front')
  const point = span(t, POINT, POINT + 0.5, easeInOut)
  const hold = span(t, HOLD, HOLD + 0.5, easeInOut)
  const hang = { swing: 6, bend: 8 }
  const rightArm = mixLimb(mixLimb(hang, { to: SKY_GOAL }, point), { to: HAND }, hold)
  const pose = t < STOP ? { ...walking.pose, torso: 4 } : { rightArm, leftArm: hang, head: -2 * point * (1 - hold) }
  const face: Expression = t < STOP ? 'normal' : 'smile'
  const looking = point * (1 - hold)
  return { ...walking, ...(t < STOP ? {} : turn), y: GROUND, pose, face, gaze: mix(t, HOLD, HOLD + 0.4, -0.6 * looking, -0.9), gazeY: mix(t, HOLD, HOLD + 0.4, -looking, 0.4) }
}

/** 子(主役): ちょっと つかれて ついていく → びっくり みあげる → うれしい */
function childAt(t: number): Actor {
  const walking = walk(t, { from: -40, to: CHILD_X, start: WALK, end: STOP + 0.1, build: 'child', height: 44, step: 17, armSwing: 14 })
  const turn = turnAround(t, STOP + 0.3, 'right', 'front')
  const look = span(t, POINT + 0.2, POINT + 0.7, easeOut)
  const hold = span(t, HOLD, HOLD + 0.5, easeInOut)
  const hang = { swing: 6, bend: 8 }
  // 画面の みぎ の うで(この子の 左うで)を おじいちゃんへ のばす
  const leftArm = mixLimb(hang, { to: HAND }, hold)
  const moving = t < STOP + 0.3
  const pose = moving ? { ...walking.pose, torso: 8, head: 8 } : { leftArm, rightArm: hang, head: 0 }
  const face: Expression = t < POINT + 0.2 ? 'worried' : t < HOLD + 0.2 ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - HOLD - 0.6, 0.5)) * 1.8 * during(t, HOLD + 0.6, INK - 0.3, 0.15)
  return { ...walking, ...(moving ? {} : turn), y: GROUND, pose, face, lift: hop, gaze: mix(t, POINT + 0.2, HOLD, -0.7 * look, 0.9), gazeY: mix(t, POINT + 0.2, HOLD, -look, 0) }
}

/** 小鳥が がけの うえを よこぎる(にぎやかし) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 2.4, 6.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={25 + Math.sin(p * 6) * 2.4} t={t} flying facing="left" size={0.9} />
}

/** あしあと(止): ふたりが あるいてきた 道に のこる。足の ところ に ならぶ */
function Prints({ t }: SceneProps) {
  const show = span(t, STOP - 0.3, STOP + 0.4)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.6} fill={ROAD_EDGE}>
      {[10, 20, 30, 40, 50].map((x, i) => (
        <ellipse key={x} cx={x} cy={GROUND + 3.6 + (i % 2) * 1.2} rx="2.2" ry="1" />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const elder = elderAt(t)
  const child = childAt(t)
  const childHead = personRig(child).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Cliff t={t} />
        <Road t={t} />
        <Prints t={t} />
        <Row t={t} x={45} trunk={4} boughs={[3, 5, 6]} tint={0.1} />
        <Row t={t} x={72.3} trunk={8} boughs={[7, 9, 10]} tint={0.3} />
        <Signpost t={t} />
        <PassingBird t={t} />
        <Layer opacity={span(t, WALK - 0.4, WALK - 0.1)}>
          <Person {...elder} look={LOOKS.elder} />
          <Person {...child} look={LOOKS.girl} />
          <Sweat t={t} x={childHead[0] - 7} y={childHead[1] - 5} show={during(t, WALK + 0.8, STOP, 0.2)} />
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
    { at: 0, label: 'がけが そびえ、木が そだつ', sound: 'pop' },
    { at: WALK, label: 'おじいちゃんと 子が がけの したの 道を あるく' },
    { at: STOP, label: 'とまって ふりむく', sound: 'pop' },
    { at: POINT, label: '「むかしから ある がけだよ」と うえを ゆびさす' },
    { at: HOLD, label: '子は にっこり、手を つなぐ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '歴 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
