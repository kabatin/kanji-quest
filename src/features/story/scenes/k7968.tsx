/*
 * 票(ひょう): 台の 上の 箱の あなに、紙を すとんと 入れる。(とうひょうの ひょう)
 *
 * ほね(画と絵の対応)
 *   覀(ふた) … 1〜6画目: 投票箱
 *     1画目 … 箱の ふたの 上の ふち
 *     2画目 … 箱の 左の かべ
 *     3画目 … ふたの 下の さかい線 と、箱の 右の かべ
 *     4・5画目 … 箱の 中ほどの 2本の つぎ目(あなは その 左がわの ふた の 面)
 *     6画目 … 箱の 底
 *   示(かみさま) … 7〜11画目: 箱を のせる 台
 *     7画目 … 箱の 足もとの 台座の 線
 *     8画目 … 台の いた(よこに ながい)
 *     9画目 … 台の まんなかの 足
 *     10・11画目 … 左右に ひらいた 台の 足
 *
 * ながれ
 *   台と 箱が できる → 紙を もった 子が 来て、箱の あなを 見あげて 「どうしよう?」
 *   → 「はっ」と ふみ台に 気づく → ぴょんと のって、手を のばして 紙を あなへ すとんと 入れる
 *   → ほっとして 大よろこび(箱が ぽん と はずむ) → ほね が ひかって、絵が うすくなり、字「票」が のこる
 *
 * 人は Person。あるきは walk。紙は 手の 先に ついて いく。あなに 入る ところは clipPath で 見せる。
 * ふみ台は 子の 足の 下に 場面で 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Dust, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Room, walk, type Limb, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '票'

/** くぎり の時間(秒) */
const STAND_UP = 0.9
const WALK_FROM = 0.9
const WALK_TO = 2.4
const WONDER_END = 3.3
const NOTICE = 3.25
const HOP = 3.6
const RAISE = 4.2
const PUSH = 4.85
const RELEASE = 5.4
const CHEER = 6.0
const INK = 7.0
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const FLOOR = 80
const KID_HEIGHT = 46
/** 歩いて 止まる ところ と、ふみ台に のった ところ(こし の x) */
const WAIT_X = 12
const STOOL_X = 31
const STOOL_W = 20
const STOOL_H = 16

/** 箱 と あな(あな は 1画目と 3画目の あいだ の ふたの 面) */
const SLOT: Point = [35.5, 23.4]
const SLOT_W = 13
/** 紙の 大きさ */
const PAPER_W = 6
const PAPER_H = 8

const WOOD = '#c98f57'
const WOOD_LIGHT = '#dfab74'
const WOOD_DARK = PALETTE.bark
const BOX = '#e0a05e'
const BOX_LID = '#f0be85'
const SLIT = '#3b2a20'
const MARK = '#e5463b'
const PAPER = '#fffdf5'

/** たらした うで と、紙を もって 胸の まえに 出した うで */
const HANG: Limb = { swing: 4, bend: 8 }
const CARRY: Limb = { swing: 38, bend: 92 }
/** あなの 下に 手を とどかせる ところ と、あなへ 紙を おしこんだ ところ */
const REACH_LOW: Limb = { to: [SLOT[0] - 1, SLOT[1] + 7] }
const REACH_HIGH: Limb = { to: [SLOT[0] - 0.5, SLOT[1] + 3.5] }
const BANZAI = { leftArm: { swing: 125, bend: 18 } as Limb, rightArm: { swing: 105, bend: 18 } as Limb }

/** こわれた 台と 箱が できる ところ: 箱は 上から ぽとん と おちる */
function Stand({ t }: SceneProps) {
  const legs = span(t, 0, 0.4, backOut)
  const top = span(t, 0.15, 0.55, backOut)
  const drop = span(t, 0.4, STAND_UP, backOut)
  // 紙が 入った とき と おわりの よろこびで、箱が ぽん と はずむ
  const bounce = Math.sin(span(t, RELEASE + 0.2, RELEASE + 0.6) * Math.PI) * 0.045 + Math.sin(span(t, CHEER + 0.2, CHEER + 0.55) * Math.PI) * 0.03
  const settle = Math.max(0, drop)
  return (
    <>
      <ellipse cx="55" cy="95.6" rx={36 * legs} ry="2.6" fill="#000000" opacity="0.1" />
      {/* 台の 足(9・10・11画目) */}
      <Layer scaleY={legs} origin={[54, 94]} opacity={Math.min(1, legs * 3)}>
        <Bone char={CHAR} n={9} color={WOOD_DARK} width={5} />
        <Bone char={CHAR} n={10} color={WOOD_DARK} width={4.6} />
        <Bone char={CHAR} n={11} color={WOOD_DARK} width={4.6} />
      </Layer>
      {/* 台の いた(8画目) */}
      <Layer scaleX={top} origin={[55, 66]} opacity={Math.min(1, top * 3)}>
        <rect x="18.5" y="62.6" width="72" height="7.4" rx="2.4" fill={WOOD} />
        <rect x="18.5" y="62.6" width="72" height="2.6" rx="1.3" fill={WOOD_LIGHT} />
      </Layer>
      {/* 箱: 台座(7画目の 線)の 上に のる */}
      <Layer y={(1 - settle) * -46} scaleY={1 + bounce} origin={[55, 63]} opacity={Math.min(1, drop * 4)}>
        <rect x="38" y="46" width="32.4" height="17.4" rx="1.6" fill={WOOD} />
        <rect x="38" y="52.6" width="32.4" height="4.6" fill={WOOD_DARK} opacity="0.55" />
        <Box />
      </Layer>
    </>
  )
}

/** 投票箱 本体(1〜6画目)。ふたの 面に あな が ある */
function Box() {
  return (
    <>
      <rect x="24.6" y="13.4" width="62" height="33" rx="3" fill={BOX} />
      <rect x="24.6" y="13.4" width="62" height="13.6" rx="3" fill={BOX_LID} />
      <rect x="24.6" y="24" width="62" height="3" fill="#000000" opacity="0.08" />
      {/* 中ほどの 2本の つぎ目(4・5画目) */}
      <Bone char={CHAR} n={4} color="#b87a44" width={1.8} />
      <Bone char={CHAR} n={5} color="#b87a44" width={1.8} />
      <rect x="25.4" y="42.4" width="60.4" height="3.2" rx="1.2" fill="#b87a44" opacity="0.7" />
      {/* あな */}
      <rect x={SLOT[0] - SLOT_W / 2} y={SLOT[1] - 1.5} width={SLOT_W} height="3" rx="1.5" fill={SLIT} />
    </>
  )
}

/** ふみ台(子の 足の 下) */
function Stool({ t }: SceneProps) {
  const grow = span(t, 0.8, 1.3, backOut)
  if (grow <= 0) return null
  const x0 = STOOL_X - STOOL_W / 2
  return (
    <Layer scaleY={grow} origin={[STOOL_X, GROUND]}>
      <ellipse cx={STOOL_X} cy={GROUND + 0.3} rx={STOOL_W * 0.62} ry="1.6" fill="#000000" opacity="0.12" />
      <rect x={x0 + 1.6} y={GROUND - STOOL_H} width="3.2" height={STOOL_H} fill="#a56e3f" />
      <rect x={x0 + STOOL_W - 4.8} y={GROUND - STOOL_H} width="3.2" height={STOOL_H} fill="#a56e3f" />
      <rect x={x0} y={GROUND - STOOL_H - 1.2} width={STOOL_W} height="4.2" rx="1.6" fill="#e6b27a" />
      <rect x={x0} y={GROUND - STOOL_H - 1.2} width={STOOL_W} height="1.6" rx="0.8" fill="#f3cc9c" />
    </Layer>
  )
}

interface Kid {
  readonly props: {
    readonly x: number
    readonly y: number
    readonly lift: number
    readonly build: 'child'
    readonly height: number
    readonly facing: 'right'
    readonly pose: PersonPose
    readonly look: typeof LOOKS.boy
  }
  readonly face: 'worried' | 'surprised' | 'smile' | 'normal' | 'strain' | 'joy'
  /** ふみ台に のってからの たかさ */
  readonly hop: number
}

/** 子の ばしょ と かっこう */
function kidAt(t: number): Kid {
  const w = walk(t, { from: -16, to: WAIT_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 16 })
  const hop = span(t, HOP, HOP + 0.55, easeInOut)
  const x = t < HOP ? w.x : WAIT_X + (STOOL_X - WAIT_X) * hop
  const y = GROUND - STOOL_H * hop
  // 「やったあ」の ちいさな ジャンプ
  const jump = Math.abs(Math.sin(span(t, CHEER, CHEER + 1.1) * Math.PI * 2)) * 4 * (1 - span(t, CHEER + 0.9, CHEER + 1.1))
  const lift = Math.sin(hop * Math.PI) * 9 + jump

  // 左の うで(てまえ の うで)が 紙を もつ
  const carry = t < WALK_TO ? CARRY : mixLimb(CARRY, { swing: 28, bend: 100 }, span(t, WONDER_END - 0.5, WONDER_END))
  const up = mixLimb(carry, REACH_LOW, span(t, RAISE, PUSH - 0.1, easeInOut))
  const push = mixLimb(up, REACH_HIGH, span(t, PUSH, RELEASE - 0.1, easeInOut))
  const down = mixLimb(push, HANG, span(t, RELEASE + 0.2, RELEASE + 0.7, easeInOut))
  const left = mixLimb(down, BANZAI.leftArm, span(t, CHEER, CHEER + 0.35, easeOut))
  const rightArm = mixLimb(t < WALK_TO ? (w.pose.rightArm ?? HANG) : HANG, BANZAI.rightArm, span(t, CHEER, CHEER + 0.35, easeOut))

  const wonder = span(t, WALK_TO, WALK_TO + 0.3) * (1 - span(t, NOTICE, NOTICE + 0.2))
  const look = -10 * wonder + 2 * span(t, RAISE, PUSH) * (1 - span(t, PUSH, PUSH + 0.3))
  const pose: PersonPose = {
    ...(t < WALK_TO ? w.pose : {}),
    leftArm: left,
    rightArm,
    torso: t < WALK_TO ? 3 : mix(t, RAISE, PUSH, 0, -6) * (1 - span(t, RELEASE, RELEASE + 0.5)),
    head: t < WALK_TO ? 4 : look,
  }
  const face: Kid['face'] =
    t < WALK_TO + 0.2 ? 'worried' : t < NOTICE ? 'worried' : t < HOP ? 'surprised' : t < PUSH ? 'smile' : t < RELEASE + 0.1 ? 'strain' : t < CHEER ? 'smile' : 'joy'
  return {
    props: { x, y, lift, build: 'child', height: KID_HEIGHT, facing: 'right', pose, look: LOOKS.boy },
    face,
    hop,
  }
}

/** 紙: 手に もたれ、あなの ふち から 中へ きえる(あなより 上は clipPath で かくす) */
function Paper({ t, hand }: { readonly t: number; readonly hand: Point }) {
  const gone = span(t, RELEASE, RELEASE + 0.45, easeIn)
  if (t < WALK_FROM - 0.4 || gone >= 1) return null
  // 手を はなれて あなの 中へ すべりこむ ぶん
  const slide = gone * (PAPER_H + 3)
  const px = hand[0]
  const py = hand[1] - 3.4 - slide
  // あな の 高さ より 上は 見せない
  return (
    <>
      <clipPath id="k7968-slot-clip">
        <rect x="0" y={SLOT[1] + 0.2} width="109" height={109 - SLOT[1]} />
      </clipPath>
      <g clipPath="url(#k7968-slot-clip)">
        <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${(-8 * span(t, WALK_TO, RAISE)).toFixed(1)})`}>
          <rect x={-PAPER_W / 2} y={-PAPER_H / 2} width={PAPER_W} height={PAPER_H} rx="0.6" fill={PAPER} stroke="#d9d3c0" strokeWidth="0.4" />
          <circle cx="0" cy="-0.6" r="1.7" fill="none" stroke={MARK} strokeWidth="0.7" />
          <path d={`M${-PAPER_W / 2 + 1} ${PAPER_H / 2 - 1.4} h${PAPER_W - 2}`} stroke="#c9c3b0" strokeWidth="0.45" strokeLinecap="round" />
        </g>
      </g>
    </>
  )
}

/** あなの そばの 「ここだよ」: 気づいた とき に ふちが ひかる */
function SlotGlow({ t }: SceneProps) {
  const show = during(t, NOTICE - 0.55, HOP + 0.2, 0.2) * (0.6 + 0.4 * wave(t, 0.5))
  if (show <= 0) return null
  return <rect x={SLOT[0] - SLOT_W / 2 - 1.6} y={SLOT[1] - 3.1} width={SLOT_W + 3.2} height="6.2" rx="3" fill="none" stroke="#ffd24a" strokeWidth="1.2" opacity={Math.max(0, show)} />
}

function easeIn(p: number): number {
  return p * p
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig(kid.props)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const joy = during(t, CHEER + 0.1, INK, 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} window={null} />
        <Stand t={t} />
        <Stool t={t} />
        <SlotGlow t={t} />
        <Dust x={STOOL_X} y={GROUND} p={span(t, HOP + 0.5, HOP + 0.95)} reach={9} />
        <Dust x={55} y={64} p={span(t, STAND_UP - 0.1, STAND_UP + 0.5)} reach={22} />
        <Layer opacity={span(t, WALK_FROM - 0.4, WALK_FROM - 0.2)}>
          <Person {...kid.props} face={kid.face} />
          <Paper t={t} hand={hand} />
          <Question x={head[0] + 7} y={head[1] - 12} show={during(t, WALK_TO + 0.1, NOTICE, 0.2)} t={t} size={9} />
          <Notice x={head[0] + 1} y={head[1] - 2} r={5} show={during(t, NOTICE, NOTICE + 0.45, 0.1)} dir={1} />
          <Hearts t={t} x={head[0] + 6} y={head[1] - 8} show={joy} />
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
    { at: 0, label: '台と 箱が できる', sound: 'pop' },
    { at: WALK_FROM, label: '紙を もった 子が 来る' },
    { at: WALK_TO, label: '箱の あなが 高くて「どうしよう?」' },
    { at: NOTICE, label: '「はっ」ふみ台に 気づく', sound: 'pop' },
    { at: HOP, label: 'ふみ台に のる' },
    { at: PUSH, label: '紙を あなへ すとんと 入れる', sound: 'pop' },
    { at: CHEER, label: 'ほっとして 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '票 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
