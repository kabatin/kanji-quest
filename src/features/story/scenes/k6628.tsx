/*
 * 昨(きのう): ひめくりカレンダーを 1まい もどすと、きのうの ひ。
 *
 * ほね(画と絵の対応)
 *   1・2・3・4画目(日) … かべの ひめくりカレンダー。わく(左・上・右)と、まんなかの しきり、した の ふち
 *   5画目(ノ)         … かべの くぎ から ぶらさがった えんぴつ(ひもつき)。ページを もどした かぜで 左へ ゆれる
 *   6・8・9画目        … かべの たな の 3まいの いた(上・まんなか・した。ぜんぶ すこし 右あがり)
 *   7画目(丨)         … たなの まえに 立つ 女の人の どう と あし
 *
 * ながれ
 *   へやが できる(カレンダー・たな が ぽん と出る)
 *   → 女の人が「あれ? きょうは いつ だっけ」と くびを かしげて あるいてくる
 *   → カレンダーの ページの ふち を つまんで、1まい した へ もどす(とけいの はり も くるくる もどる)
 *   → 出てきた のは 赤い ハート の しるし の ついた「きのう」。「はっ」と 気づいて、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「昨」が のこる
 *
 * 人は Person(あるきは walk)。たな・カレンダー・とけい・えんぴつ は ここで 描く。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Room, Tool, walk, type Limb, type PersonProps } from '../sceneFigures'
import type { ReactNode } from 'react'

const CHAR = '昨'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.4
const REACH = 2.6
const PULL_FROM = 3.3
const PULL_TO = 4.3
const NOTICE = 4.3
const SMILE = 4.9
const RELEASE = 5.1
const INK = 6.6
const DONE = 10.0
const DURATION = 11

const FLOOR = 90
const GROUND = 96
const WOMAN_X = 61
const WOMAN_HEIGHT = 58

/* ───── カレンダー(日): わく は 1〜4画目、ページ は わくの 中 ───── */
const PAGE_L = 17
const PAGE_R = 37.3
const PAGE_TOP = 31.4
const PAGE_BOTTOM = 74
/** もどす まえ、きのうの ページが まきあがって いる ふち の たかさ(ここを つまんで ひきおろす) */
const PAGE_FOLDED = 49
const FRAME_BROWN = '#8c5b3c'
const PAPER = '#fffaf0'
const RED = '#e5463b'
const SUN_YELLOW = PALETTE.sun

/** ページの ふち(した はし)が いま どこか */
function pageEdge(t: number): number {
  return mix(t, PULL_FROM, PULL_TO, PAGE_FOLDED, PAGE_BOTTOM, easeInOut)
}

function Heart({ x, y, size, color }: { readonly x: number; readonly y: number; readonly size: number; readonly color: string }) {
  const s = size
  return <path d={`M${x} ${y + s * 0.9} C${x - s * 1.5} ${y - s * 0.1} ${x - s * 0.7} ${y - s * 1.1} ${x} ${y - s * 0.3} C${x + s * 0.7} ${y - s * 1.1} ${x + s * 1.5} ${y - s * 0.1} ${x} ${y + s * 0.9} Z`} fill={color} />
}

/** カレンダー(まるごと)。きょうの ページ(おひさま)の 上に、きのうの ページ(ハート)が おりてくる */
function Calendar({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0.2, 0.7, backOut))
  const edge = pageEdge(t)
  const centerX = (PAGE_L + PAGE_R) / 2
  const heartBeat = 1 + Math.max(0, Math.sin(span(t, PULL_TO, PULL_TO + 0.5) * Math.PI)) * 0.25
  const lines = [40, 45].map((y) => <path key={y} d={`M${PAGE_L + 2.5} ${y} H${PAGE_R - 2.5}`} stroke="#d9b8b0" strokeWidth="0.7" strokeLinecap="round" opacity={span(edge, y, y + 3)} />)
  return (
    <Layer scale={pop} origin={[26, 53]}>
      {/* かべ に かけた ことが わかる かげ */}
      <rect x={PAGE_L - 1} y={PAGE_TOP - 0.2} width={PAGE_R - PAGE_L + 3} height={PAGE_BOTTOM - PAGE_TOP + 4} rx="1" fill="#000000" opacity="0.08" />
      {/* きょうの ページ: おひさま の しるし */}
      <rect x={PAGE_L} y={PAGE_TOP} width={PAGE_R - PAGE_L} height={PAGE_BOTTOM - PAGE_TOP} fill={PAPER} />
      <circle cx={centerX} cy="61.5" r="3.6" fill={SUN_YELLOW} />
      <g stroke={SUN_YELLOW} strokeWidth="0.9" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const r = (a * Math.PI) / 180
          return <path key={a} d={`M${(centerX + Math.cos(r) * 5.3).toFixed(2)} ${(61.5 + Math.sin(r) * 5.3).toFixed(2)} L${(centerX + Math.cos(r) * 7).toFixed(2)} ${(61.5 + Math.sin(r) * 7).toFixed(2)}`} />
        })}
      </g>
      {/* きのう の ページ: ふち が おりてくる ほど ひろがり、ハート と 線は ふち が とおりすぎてから 見える */}
      <rect x={PAGE_L} y={PAGE_TOP} width={PAGE_R - PAGE_L} height={Math.max(0.1, edge - PAGE_TOP)} fill="#fff0ec" />
      <g opacity={span(edge, 60, 66)}>
        <g transform={`translate(${centerX} 61.5) scale(${heartBeat}) translate(${-centerX} -61.5)`}>
          <Heart x={centerX} y={61.5} size={4.2} color={RED} />
        </g>
      </g>
      {lines}
      {/* ページの ふち(まきあがった ところ。つまむ ところ) */}
      <rect x={PAGE_L} y={edge - 0.2} width={PAGE_R - PAGE_L + 0.4} height="1.7" rx="0.8" fill="#e3d2b4" />
      {/* わく(1〜4画目)。しきり は 日づけ と しるし の さかい */}
      {[1, 2, 3, 4].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={FRAME_BROWN} width={n <= 2 ? 2.2 : 1.6} />
      ))}
    </Layer>
  )
}

/* ───── たな(6・8・9画目)。3まいの いた は ぜんぶ すこし 右あがり ───── */
type Board = { readonly x: number; readonly y: number; readonly angle: number }
const BOARD_TOP: Board = { x: 55.4, y: 33.7, angle: -7.2 }
const BOARD_MIDDLE: Board = { x: 70.6, y: 51.7, angle: -7.6 }
const BOARD_LOW: Board = { x: 70, y: 69.4, angle: -6.4 }

/** いた の 上に 物を のせる ざひょう(いたの はし が 0,0。右が u、上が マイナスの y) */
function OnBoard({ board, children }: { readonly board: Board; readonly children: ReactNode }) {
  return <g transform={`translate(${board.x} ${board.y}) rotate(${board.angle})`}>{children}</g>
}

function Shelves({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0.35, 0.85, backOut))
  const sway = wave(t, 2.6) * 1.2
  // とけいの はり: ページを もどす あいだ、くるくる もどる
  const minute = mix(t, PULL_FROM, PULL_TO, 0, -540, easeInOut)
  const hour = minute / 12
  return (
    <Layer scale={pop} origin={[76, 50]}>
      {/* いた 3まい(ほね の 線 そのまま)と、かべに とめる 小さな うけ */}
      {[6, 8, 9].map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#a5764b" width={2.2} />
      ))}
      {[6, 8, 9].map((n) => (
        <Bone key={`under${n}`} char={CHAR} n={n} color="#7d5230" width={0.8} />
      ))}
      <OnBoard board={BOARD_TOP}>
        {/* はちうえ */}
        <path d="M5 -0.8 L5.8 -5 H11.2 L12 -0.8 Z" fill="#d9764b" />
        <Layer rotate={sway} origin={[8.5, -5]}>
          <path d="M8.5 -5 Q8.2 -9 6.5 -11" fill="none" stroke={PALETTE.leafDark} strokeWidth="0.8" strokeLinecap="round" />
          <path d="M8.5 -5 Q9 -9 11 -11.5" fill="none" stroke={PALETTE.leafDark} strokeWidth="0.8" strokeLinecap="round" />
          <ellipse cx="6.2" cy="-11.4" rx="2.4" ry="1.3" transform="rotate(-40 6.2 -11.4)" fill={PALETTE.leaf} />
          <ellipse cx="11.4" cy="-12" rx="2.4" ry="1.3" transform="rotate(40 11.4 -12)" fill={PALETTE.leafLight} />
        </Layer>
        {/* ほん */}
        <rect x="22" y="-6" width="3" height="5.2" rx="0.4" fill="#5b8fd8" />
        <rect x="25.2" y="-7.2" width="3" height="6.4" rx="0.4" fill="#e5774b" />
        <rect x="28.4" y="-5.6" width="3" height="4.8" rx="0.4" fill="#5cb87a" />
      </OnBoard>
      <OnBoard board={BOARD_MIDDLE}>
        {/* おき どけい */}
        <circle cx="11" cy="-6.4" r="5.6" fill="#f2a93b" />
        <circle cx="11" cy="-6.4" r="4.4" fill="#fffaf0" />
        <g stroke="#3b3b3b" strokeLinecap="round">
          <path d={`M11 -6.4 L${(11 + Math.sin((hour * Math.PI) / 180) * 2.2).toFixed(2)} ${(-6.4 - Math.cos((hour * Math.PI) / 180) * 2.2).toFixed(2)}`} strokeWidth="0.9" />
          <path d={`M11 -6.4 L${(11 + Math.sin((minute * Math.PI) / 180) * 3.4).toFixed(2)} ${(-6.4 - Math.cos((minute * Math.PI) / 180) * 3.4).toFixed(2)}`} strokeWidth="0.6" />
        </g>
        <rect x="6.6" y="-1.4" width="1.6" height="1.4" fill="#d98a1f" />
        <rect x="13.8" y="-1.4" width="1.6" height="1.4" fill="#d98a1f" />
      </OnBoard>
      <OnBoard board={BOARD_LOW}>
        {/* かご と ほん */}
        <path d="M4 -0.8 L5 -7 H13 L14 -0.8 Z" fill="#c9a66b" />
        <path d="M4.6 -4 H13.4 M4.9 -5.8 H13.1" stroke="#a5824a" strokeWidth="0.6" />
        <rect x="17.5" y="-4" width="5.5" height="3.2" rx="0.4" fill="#e8647a" />
        <rect x="18" y="-6.8" width="4.6" height="2.8" rx="0.4" fill="#5b8fd8" />
      </OnBoard>
    </Layer>
  )
}

/* ───── えんぴつ(5画目): くぎ から ひもで ぶらさがる。かぜで 左へ ゆれる ───── */
const NAIL: readonly [number, number] = [60.5, 12.8]
const STRING_LENGTH = 31
const PENCIL_LENGTH = 8
/** ゆれの 大きさ(度)。ほね の 線は、ひもが この だけ かたむいた ところ */
const SWING_MAX = 25.4
const SWING_PERIOD = 3.4

function PencilOnString({ t }: SceneProps) {
  const pop = span(t, 0.6, 0.9, backOut)
  if (pop <= 0) return null
  // ページを もどした ときの かぜ で ゆれはじめる。さいごに 左へ いっぱい ふれた ところで 字になる
  const amount = span(t, PULL_FROM + 0.2, PULL_TO + 0.1)
  const angle = ((SWING_MAX * amount * Math.cos(((t - INK) / SWING_PERIOD) * Math.PI * 2)) * Math.PI) / 180
  const dx = -Math.sin(angle)
  const dy = Math.cos(angle)
  const end: readonly [number, number] = [NAIL[0] + dx * STRING_LENGTH, NAIL[1] + dy * STRING_LENGTH]
  const tip: readonly [number, number] = [end[0] + dx * PENCIL_LENGTH, end[1] + dy * PENCIL_LENGTH]
  return (
    <g opacity={Math.min(1, pop)}>
      <path d={`M${NAIL[0]} ${NAIL[1]} L${end[0].toFixed(2)} ${end[1].toFixed(2)}`} stroke="#8a7f70" strokeWidth="0.6" strokeLinecap="round" />
      <circle cx={NAIL[0]} cy={NAIL[1]} r="1.1" fill="#8a7f70" />
      <Tool kind="pencil" end={end} tip={tip} width={1.8} />
    </g>
  )
}

/* ───── 女の人 ───── */
const HANG: Limb = { swing: 3, bend: 8 }

/** 女の人の 場所と かっこう。あるいてくる → カレンダーの ふち を つまんで ひきおろす → 気づいて にっこり */
function womanAt(t: number): PersonProps {
  const walking = walk(t, { from: WOMAN_X + 72, to: WOMAN_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: WOMAN_HEIGHT })
  // つまむ 手 は、ページの ふち(右はし)。ふち が おりる のに あわせて 手も さがる
  const grip: Limb = { to: [PAGE_R + 3.4, pageEdge(t) + 0.6] }
  const reach = mixLimb(HANG, grip, span(t, REACH, REACH + 0.6, easeInOut))
  const arm = mixLimb(reach, HANG, span(t, RELEASE, RELEASE + 0.6, easeInOut))
  const pulling = during(t, PULL_FROM, PULL_TO, 0.05)
  const joy = span(t, SMILE, SMILE + 0.3)
  const face = t < NOTICE ? 'worried' : t < SMILE ? 'surprised' : 'joy'
  const looking = t >= WALK_TO
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.woman,
    face,
    // くびを かしげて カレンダーを 見あげる。さいごは うれしくて まっすぐ
    gazeY: looking ? -0.4 * (1 - joy) : 0,
    pose:
      t < WALK_TO
        ? { ...walking.pose, head: 4 }
        : { rightArm: arm, leftArm: HANG, torso: 2 + pulling * 3 - joy * 2, head: looking ? -4 + joy * 6 : 0 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const woman = womanAt(t)
  const rig = personRig(woman)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} window={null} />
        <Calendar t={t} />
        <Shelves t={t} />
        <PencilOnString t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.05, WALK_FROM + 0.1)}>
          <Person {...woman} />
        </Layer>
        <Question x={head[0] - 9} y={head[1] - headR - 3} show={during(t, WALK_TO + 0.1, NOTICE, 0.2)} t={t} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, SMILE + 0.2, 0.1)} dir={-1} />
        <Hearts t={t} x={head[0] - 8} y={head[1] - headR + 2} show={during(t, SMILE + 0.1, INK - 0.1, 0.25)} />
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
    { at: 0, label: 'へやに カレンダーと たなが できる', sound: 'pop' },
    { at: WALK_FROM, label: '女の人が「きょうは いつ だっけ」と やってくる' },
    { at: PULL_FROM, label: 'ひめくりを 1まい もどす', sound: 'pop' },
    { at: NOTICE, label: '赤い ハート の「きのう」! はっと 気づく' },
    { at: SMILE, label: 'にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '昨 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
