/*
 * 論(ろん): みんなの 意見を 札に 書いて、順に ならべる。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)
 *   1画目(てん)   … 「あ、そうだ!」と ひらめいた ひかり
 *   2・3・4画目   … ひらめいた 意見の 3ぎょう(ふきだしの 中の 文)
 *   5・6・7画目   … 意見を 書く つくえ(まえの いた)
 *   8・9画目      … 掲示板の 上に わたした 三角の かざり(旗ひも)
 *   10画目        … 掲示板の 上の 看板の いた
 *   11・14・15画目 … 札を つるす 3本の ひも(左から 1ばん・2ばん・3ばん)
 *   12画目        … 掲示板の わく
 *   13画目        … 札を おさえる よこの ひも
 *
 * ながれ
 *   教室。掲示板には 友だちの 札が 2まい ならんでいる(2ばん・3ばん)
 *   → 女の子が 席で「どう 言おう?」と 考え、ひらめく(「?」→ ひかり)
 *   → 意見を ふきだしに 思いうかべ、札に 書きうつす
 *   → 札を もって 立ち、掲示板へ あるいて、いちばん 左(1ばん)に ぴん と とめる
 *   → ならんだ 札を 見て にっこり → ほね が ひかって、絵が うすくなり、字「論」が のこる
 *
 * 人は Person。すわりは posture('sitChair')、いすは Chair、あるきは walk、ふりむきは turnAround。
 * 札・ふきだし・かざり・掲示板は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { ByDepth, Chair, LOOKS, mixColor, mixLimb, mixPose, PALETTE, Person, personRig, posture, Question, Room, shade, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '論'

const WOOD = PALETTE.furnitureLight
const WOOD_DARK = shade(WOOD, 0.25)
const CORK = '#ecd0a0'
const PAPER = '#fffdf4'
const PENCIL = '#4a4a4a'
const STRING = '#b8543f'
const FLAGS = ['#f0646e', '#ffd24a', '#6fc3f0', '#7ed08d'] as const

/** くぎり の時間(秒) */
const THINK = 0.9
const IDEA = 1.9
const WRITE = 2.5
const PACK = 4.7
const STAND = 4.9
const WALK_FROM = 5.5
const WALK_TO = 6.7
const PIN = 6.9
const SMILE = 7.6
const INK = 8.2
const DONE = 11
const DURATION = 12

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** 人の 場所 */
const DESK_X = 26
const SIT_Y = 90
const FLOOR = 96
const HEIGHT = 44
/** つくえ(5・6・7画目)の 上の 面 */
const DESK_TOP = 72
/** 札を ぴん と とめる ところ(いちばん 左の ひも 11画目) */
const BOARD_STAND_X = 38
/** 札を もつ 手の 高さ(むね)・ひもに とめた 札の まんなか */
const CARD_HAND_Y = 70
const BOARD_CARD: Pt = [47.6, 69.3]

const SEAT = posture('sitChair', 'front')
const STAND_POSE = posture('stand', 'front')

/** 札(ひもに ぶらさがる、小さな 紙。dots は 順番を あらわす 点) */
function Card({ x, y, dots, grow = 1 }: { readonly x: number; readonly y: number; readonly dots: number; readonly grow?: number }) {
  if (grow <= 0) return null
  return (
    <Layer scale={grow} origin={[x, y + 6]}>
      <rect x={x - 4.5} y={y} width="9" height="12.5" rx="1.2" fill={PAPER} stroke={shade(PAPER, 0.18)} strokeWidth="0.4" />
      <path d={`M${x - 2.6} ${y + 5.2} H${x + 2.6} M${x - 2.6} ${y + 7.6} H${x + 2.6} M${x - 2.6} ${y + 10} H${x + 1}`} stroke={PENCIL} strokeWidth="0.5" strokeLinecap="round" opacity="0.7" />
      {Array.from({ length: dots }, (_, i) => (
        <circle key={i} cx={x - (dots - 1) * 1.1 + i * 2.2} cy={y + 2.4} r="0.75" fill="#e5463b" />
      ))}
      <circle cx={x} cy={y - 0.2} r="1" fill="#e5463b" />
    </Layer>
  )
}

/** 掲示板: 看板・かざり・わく・ひも・先に ならんだ 札 2まい */
function Board({ t }: SceneProps) {
  const rise = span(t, 0, 0.6, backOut)
  const flagsGrow = span(t, 0.3, 0.9, easeOut)
  const sign = span(t, 0.2, 0.55, backOut)
  const flagPoints = (n: number): readonly Pt[] => (n === 8 ? FLAG_8 : FLAG_9)
  return (
    <>
      <Layer scale={rise} origin={[66, 96]}>
        <rect x="41" y="56" width="50" height="40" rx="1.5" fill={CORK} />
        <rect x="41" y="56" width="50" height="40" rx="1.5" fill="none" stroke={WOOD_DARK} strokeWidth="1" />
        <Bone char={CHAR} n={12} color={WOOD} width={2.4} />
        {[11, 14, 15].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={STRING} width={0.9} />
        ))}
        <Bone char={CHAR} n={13} color={STRING} width={0.9} />
      </Layer>
      {/* 先に ならんだ 友だちの 札(2ばん・3ばん) */}
      <Card x={61.3} y={62} dots={2} grow={span(t, 0.55, 0.85, backOut)} />
      <Card x={73.4} y={62} dots={3} grow={span(t, 0.7, 1.0, backOut)} />
      <Layer scale={sign} origin={[67, 45]}>
        <Bone char={CHAR} n={10} color={WOOD} width={5} />
      </Layer>
      {[8, 9].map((n) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={STRING} width={0.8} from={0} to={flagsGrow} />
          {flagPoints(n).map(([x, y], i) => {
            const k = span(flagsGrow, (i + 1) / 9, (i + 2) / 9, backOut)
            if (k <= 0) return null
            return <path key={i} d={`M${x - 2.3} ${y} H${x + 2.3} L${x} ${y + 5.2} Z`} fill={FLAGS[(i + n) % FLAGS.length]} transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} />
          })}
        </g>
      ))}
    </>
  )
}

/** 8・9画目の ひも の 上の 点(旗を つける ところ) */
const FLAG_8: readonly Pt[] = [[63.9, 20.3], [60.9, 26.3], [57.5, 32.1], [53.7, 37.7], [49.6, 42.9], [45, 47.9]]
const FLAG_9: readonly Pt[] = [[70.4, 22.1], [74.5, 26.3], [78.6, 30.5], [82.7, 34.7], [86.8, 38.8], [91.2, 42.8]]

/** つくえ の まえの いた(5・6・7画目) */
function DeskFront() {
  return (
    <>
      <rect x="15.5" y={DESK_TOP + 1.5} width="21.5" height="19" rx="1.4" fill={shade(WOOD, 0.06)} />
      <rect x="13.6" y={DESK_TOP - 1.4} width="25.4" height="3.4" rx="1.2" fill={mixColor(WOOD, '#ffffff', 0.25)} />
      <Bone char={CHAR} n={5} color={WOOD_DARK} width={1.8} />
      <Bone char={CHAR} n={6} color={WOOD_DARK} width={2.4} />
      <Bone char={CHAR} n={7} color={WOOD_DARK} width={1.8} />
      {/* ひきだしの とって */}
      <circle cx="26.5" cy="81" r="1" fill={WOOD_DARK} />
    </>
  )
}

/** 言いたい こと の ふきだし(2・3・4画目が 3ぎょう の 文)。思いついて 書きうつす とき だけ */
function Speech({ t }: SceneProps) {
  const pop = span(t, IDEA + 0.55, IDEA + 0.9, backOut)
  const shrink = span(t, PACK - 0.7, PACK - 0.1, easeInOut)
  if (pop <= 0 || shrink >= 1) return null
  const lines = [2, 3, 4].map((_n, i) => span(t, IDEA + 0.85 + i * 0.35, IDEA + 1.15 + i * 0.35))
  return (
    <Layer y={-10} scale={Math.max(0, pop * (1 - shrink * 0.9))} origin={[26, 67]} opacity={1 - shrink * 0.5}>
      <rect x="7" y="26" width="38" height="37" rx="5" fill="#ffffff" stroke="#dfe7ee" strokeWidth="0.6" />
      <path d="M22 62.5 L26 67 L29.5 62.5 Z" fill="#ffffff" />
      {[2, 3, 4].map((n, i) => (
        <Bone key={n} char={CHAR} n={n} color="#4d7fb8" width={2} from={0} to={lines[i]} />
      ))}
    </Layer>
  )
}

/** ひらめき の ひかり(1画目) */
function Idea({ t }: SceneProps) {
  const p = span(t, IDEA - 0.1, IDEA + 0.25, backOut)
  const gone = span(t, IDEA + 0.35, IDEA + 0.55)
  if (p <= 0 || gone >= 1) return null
  return (
    <g opacity={1 - gone}>
      <Layer scale={Math.max(0, p)} origin={[25, 20]}>
        <Bone char={CHAR} n={1} color="#fff1b8" width={6} />
        <Bone char={CHAR} n={1} color={PALETTE.sun} width={3} />
      </Layer>
    </g>
  )
}

/** 女の子の 場所と かっこう */
function girlAt(t: number): PersonProps {
  const walking = walk(t, { from: DESK_X, to: BOARD_STAND_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: HEIGHT })
  const rise = span(t, STAND, STAND + 0.45, easeInOut)
  const sitting = mixPose(SEAT, STAND_POSE, rise)
  const writing = span(t, WRITE, WRITE + 0.3) * (1 - span(t, PACK - 0.5, PACK - 0.2))
  const scribble = wave(t, 0.5) * 1.6
  const pencilHand: Limb = { to: [DESK_X + 2 + scribble, DESK_TOP - 2.4], depth: 5 }
  const lap: Limb = { swing: 8, bend: 40 }
  // 左手は 札を おさえる
  const holdHand: Limb = { to: [DESK_X - 6, DESK_TOP - 2.2], depth: 5 }
  const x = walking.x
  const cardHand: Limb = { to: [x + (t >= WALK_FROM ? 5.5 : 0), CARD_HAND_Y] }
  const pinHand: Limb = { to: [BOARD_CARD[0], BOARD_CARD[1] + 2] }
  const carrying = span(t, PACK, PACK + 0.25)
  const pinning = span(t, PIN - 0.25, PIN + 0.1, easeInOut) * (1 - span(t, PIN + 0.35, PIN + 0.75, easeInOut))
  const walkingNow = t >= WALK_FROM
  const pose =
    t < STAND
      ? {
          ...sitting,
          rightArm: mixLimb(mixLimb(lap, pencilHand, writing), cardHand, carrying),
          leftArm: mixLimb(mixLimb(lap, holdHand, writing), cardHand, carrying),
          head: 6 * writing - 4 * during(t, THINK, IDEA, 0.2),
        }
      : walkingNow && t < PIN - 0.25
        ? { ...walking.pose, rightArm: cardHand, leftArm: cardHand, torso: 2 }
        : { ...sitting, rightArm: mixLimb(cardHand, pinHand, pinning), leftArm: cardHand, torso: 2, head: 0 }
  const turn = t < STAND + 0.55 ? { facing: 'front' as const, squash: 1 } : turnAround(t, STAND + 0.55, 'front', 'right')
  const facing = t < WALK_FROM ? turn : { facing: walking.facing, squash: 1 }
  const afterWalk = t >= WALK_TO
  const face = t >= SMILE - 0.2 ? 'joy' : t >= PIN - 0.4 ? 'smile' : t >= IDEA ? 'smile' : t >= THINK ? 'worried' : 'normal'
  // つくえの うしろ(y が 小さい)から、あるき だすと まえへ でる
  const away = span(walking.x, DESK_X + 8, DESK_X + 12)
  const y = t < STAND ? SIT_Y : mix(away, 0, 1, SIT_Y, FLOOR)
  return {
    x: afterWalk ? BOARD_STAND_X : walking.x,
    y,
    build: 'child',
    height: HEIGHT,
    ...facing,
    look: LOOKS.girl,
    face,
    gazeY: writing > 0.5 ? 1 : 0,
    pose,
    hairSway: walking.moving ? wave(t, 0.4) * 6 : 0,
    opacity: span(t, 0.3, 0.55),
  }
}

/** 札(ひらめき を 書きうつした もの)。つくえに ねかせて 書く → むねの まえ → ひもに ぴん と とめる */
function HeldCard({ t, girl }: { readonly t: number; readonly girl: PersonProps }) {
  const show = span(t, WRITE, WRITE + 0.3)
  if (show <= 0) return null
  const lift = span(t, PACK - 0.2, PACK + 0.25, easeOut)
  const pin = span(t, PIN - 0.25, PIN + 0.1, easeInOut)
  const x = girl.x ?? DESK_X
  const inHand: Pt = [x + (t >= WALK_FROM ? 5.5 : 0), CARD_HAND_Y + 1]
  const onDesk: Pt = [DESK_X - 2, DESK_TOP - 1.5]
  const held: Pt = [lerp(onDesk[0], inHand[0], lift), lerp(onDesk[1], inHand[1], lift)]
  const at: Pt = [lerp(held[0], BOARD_CARD[0], pin), lerp(held[1], BOARD_CARD[1], pin)]
  const flat = 1 - lift
  return (
    <Layer scaleY={0.3 + 0.7 * (1 - flat)} origin={at}>
      <Card x={at[0]} y={at[1] - 6.25} dots={1} grow={show} />
    </Layer>
  )
}

/** 窓の そとを とぶ 小鳥(教室の にぎやかし) */
function Sweat2({ t }: SceneProps) {
  const p = span(t, 3.4, 5.2)
  if (p <= 0 || p >= 1) return null
  const x = 112 - p * 130
  return <path d={`M${x} ${14 - Math.sin(p * 9) * 1.5} q2 -2.4 4 0 q2 -2.4 4 0`} fill="none" stroke="#6a6a6a" strokeWidth="0.7" strokeLinecap="round" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const girl = girlAt(t)
  const head = personRig(girl).world.head
  const seatProps = { x: DESK_X, y: SIT_Y, facing: 'front', pose: SEAT, height: HEIGHT, build: 'child' } as const
  const seated = t < STAND
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const pencil = seated && t >= WRITE && t < PACK - 0.3 ? { right: { kind: 'pencil' as const, tip: [DESK_X + 1, DESK_TOP - 1.4] as Pt } } : undefined
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={78} window={null} />
        <Sweat2 t={t} />
        <Board t={t} />
        <Idea t={t} />
        <ByDepth
          items={[
            { key: 'chair', z: SIT_Y - 0.6, node: <Chair {...seatProps} /> },
            { key: 'girl', z: girl.y ?? SIT_Y, node: <Person {...girl} tools={pencil} /> },
            {
              key: 'desk',
              z: SIT_Y + 1,
              node: (
                <Layer scale={span(t, 0, 0.5, backOut)} origin={[26, 92]}>
                  <DeskFront />
                </Layer>
              ),
            },
          ]}
        />
        <HeldCard t={t} girl={girl} />
        <Speech t={t} />
        <Question x={head[0] + 8} y={head[1] - 10} show={during(t, THINK, IDEA - 0.1, 0.2)} t={t} />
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
    { at: 0, label: '教室。掲示板に 友だちの 札が ならぶ', sound: 'pop' },
    { at: THINK, label: '女の子が 考える' },
    { at: IDEA, label: 'ひらめいた! 意見を 札に 書く', sound: 'pop' },
    { at: STAND, label: '札を もって 立ちあがる' },
    { at: PIN, label: '掲示板の 1ばんに ぴん と とめる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '論 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
