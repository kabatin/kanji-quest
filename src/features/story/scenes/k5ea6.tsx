/*
 * 度(はかる): 手を ひろげて、一つ 二つ と 長さを はかる。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)  ※ 分けない字。絵は 字と だいたい 同じ 場所に あるだけ で よい
 *   2・4・7画目(よこ線) … 台の 上に のせた 長い 板と、はかった しるし
 *   5・6画目(たて線)   … 板を はさんで ひろげた 子どもの うで の あたり
 *   8・9画目(又)       … 台の あし と、子どもの どう・あし
 *
 * ながれ
 *   男の子が あるいてくる → 台の 上に 長い 板が どさっと おちてくる(はっ! 「どれくらい かな?」)
 *   → 手を ひろげて 板に おき、もう かた手を ぱっと ひろげて おく。かわりばんこに、
 *      ひとつ、ふたつ、みっつ と 長さを はかる(しるし と 玉が ふえていく)
 *   → 「みっつぶん!」と わかって 大よろこび。小鳥も とんできて 板に とまる
 *   → ほね が ひかって、絵が うすくなり、字「度」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。
 * 板に 手を おく うでは { to, depth } で まえへ のばす(板は 子どもの held)。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Question, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '度'

const WOOD = '#d9a76a'
const WOOD_TOP = '#ecc48c'
const WOOD_DARK = '#a5764b'
const MARK = '#e5463b'
const BEAD = '#4f9be0'

/** くぎり の時間(秒) */
const WALK_FROM = 0.3
const ARRIVE = 1.7
const TURN = 1.8
const TRESTLE = 2.0
const DROP = 2.3
const LAND = 2.6
const PUZZLE = 3.2
const SPAN1 = 4.0
const SPAN2 = 4.9
const SPAN3 = 5.8
const CHEER = 6.5
const INK = 7.6
const DONE = 11.0
const DURATION = 11.8

const FLOOR = 96
const KID_X = 52
const KID_HEIGHT = 44

/** 板: よこから 見た 正面。上の 面 が y = PLANK_TOP - 1.8 〜 PLANK_TOP */
const PLANK_LEFT = 35
const PLANK_RIGHT = 69
const PLANK_TOP = 68
const PLANK_THICK = 7
/** はかる 手の はば(1つぶん)と、しるし の x */
const SPAN_W = 9.5
const MARKS = [38, 38 + SPAN_W, 38 + SPAN_W * 2, 38 + SPAN_W * 3] as const
/** 手を おく 高さ(板の 上の 面) */
const HAND_Y = PLANK_TOP - 0.8
const REACH = 6

/** 数えた 玉(板の 右がわ に ならぶ) */
const BEADS: readonly (readonly [number, number])[] = [[78, 62], [85, 62], [92, 62]]

const HANG: Limb = { swing: 3, bend: 8 }
const CHEER_ARM: Limb = { swing: 158, bend: 14 }

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const onPlank = (x: number): Limb => ({ to: [x, HAND_Y], depth: REACH })

/* ───── 子ども ───── */

/** 子どもの 場所と かっこう。あるいてきて 正面を むき、板を はかって、よろこぶ */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'front')
  const cheer = span(t, CHEER, CHEER + 0.4, easeInOut)
  const jump = span(t, CHEER + 0.1, CHEER + 0.6)
  // 右手(画面の 左): 左はし → 3つめの しるし へ とびこえる。左手(画面の 右): 1つめ → 3つめ
  const right = keyed<Limb>(t, [[PUZZLE - 0.4, HANG], [PUZZLE, onPlank(MARKS[0])], [SPAN2 - 0.4, onPlank(MARKS[0])], [SPAN2, onPlank(MARKS[2])]], mixLimb)
  const left = keyed<Limb>(t, [[SPAN1 - 0.4, HANG], [SPAN1, onPlank(MARKS[1])], [SPAN3 - 0.4, onPlank(MARKS[1])], [SPAN3, onPlank(MARKS[3])]], mixLimb)
  const measuring = t >= PUZZLE - 0.4 && t < CHEER
  const face = t < LAND ? 'smile' : t < PUZZLE ? 'surprised' : t < SPAN3 + 0.1 ? 'normal' : 'joy'
  return {
    ...walking,
    ...turn,
    y: FLOOR,
    look: LOOKS.boy,
    face,
    // 板を よく 見る あいだ は 目線を 下げる
    gazeY: measuring ? 1 * (1 - cheer) : 0,
    lift: Math.sin(jump * Math.PI) * 3,
    pose: t < TURN ? walking.pose : { rightArm: mixLimb(right, CHEER_ARM, cheer), leftArm: mixLimb(left, CHEER_ARM, cheer), torso: measuring ? 4 : 0, head: measuring ? 6 : 0 },
  }
}

/* ───── 台と 板 ───── */

/** 台(あしが ひらいた 2つ)と 板。しるし と 玉の 数は 手を おいた かず */
function Plank({ t }: SceneProps) {
  const legs = span(t, TRESTLE, TRESTLE + 0.3, backOut)
  const fall = span(t, DROP, LAND, easeIn)
  const bounce = Math.sin(span(t, LAND, LAND + 0.3) * Math.PI) * 0.8
  const dy = -40 * (1 - fall) - bounce
  const marks = MARKS.map((_, i) => span(t, i === 0 ? PUZZLE : [PUZZLE, SPAN1, SPAN2, SPAN3][i] - 0.12, [PUZZLE, SPAN1, SPAN2, SPAN3][i] + 0.1))
  return (
    <>
      <Layer scaleY={legs} origin={[52, FLOOR]}>
        {[41, 63].map((x) => (
          <path key={x} d={`M${x - 1.6} ${PLANK_TOP + PLANK_THICK} L${x - 5} ${FLOOR} L${x - 2.6} ${FLOOR} L${x} ${PLANK_TOP + PLANK_THICK + 5} L${x + 2.6} ${FLOOR} L${x + 5} ${FLOOR} L${x + 1.6} ${PLANK_TOP + PLANK_THICK} Z`} fill={WOOD_DARK} />
        ))}
      </Layer>
      <g opacity={span(t, DROP - 0.05, DROP + 0.05)} transform={`translate(0 ${dy.toFixed(2)})`}>
        <rect x={PLANK_LEFT} y={PLANK_TOP} width={PLANK_RIGHT - PLANK_LEFT} height={PLANK_THICK} rx="1" fill={WOOD} />
        <path d={`M${PLANK_LEFT + 1} ${PLANK_TOP} L${PLANK_LEFT + 3} ${PLANK_TOP - 1.8} L${PLANK_RIGHT - 3} ${PLANK_TOP - 1.8} L${PLANK_RIGHT - 1} ${PLANK_TOP} Z`} fill={WOOD_TOP} />
        <path d={`M${PLANK_LEFT + 4} ${PLANK_TOP + 2.6} q8 -1 16 0 M${PLANK_LEFT + 22} ${PLANK_TOP + 3.4} q6 -0.8 10 0`} fill="none" stroke={WOOD_DARK} strokeWidth="0.5" strokeLinecap="round" opacity="0.6" />
        {/* はかった ぶん: 手の はば ごと に いろが のびる(ひとつ・ふたつ・みっつ) */}
        {[SPAN1, SPAN2, SPAN3].map((at, i) => (
          <rect key={at} x={MARKS[i] + 0.6} y={PLANK_TOP + 3.6} width={Math.max(0, (SPAN_W - 1.2) * span(t, at - 0.35, at))} height="2" rx="1" fill={i % 2 === 0 ? '#f2a93b' : BEAD} />
        ))}
        {MARKS.map((x, i) => (
          <path key={x} d={`M${x} ${PLANK_TOP - 1.7} V${PLANK_TOP + PLANK_THICK - 0.8}`} stroke={MARK} strokeWidth="0.9" strokeLinecap="round" opacity={marks[i]} />
        ))}
      </g>
    </>
  )
}

/** 数えた 玉。手を おくたびに、ぽん と ひとつ ふえる */
function Beads({ t }: SceneProps) {
  return (
    <>
      {[SPAN1, SPAN2, SPAN3].map((at, i) => {
        const pop = Math.max(0, span(t, at + 0.15, at + 0.45, backOut))
        if (pop <= 0) return null
        const [x, y] = BEADS[i]
        return (
          <g key={at}>
            <circle cx={x} cy={y} r={3 * pop} fill={BEAD} />
            <circle cx={x - 0.9} cy={y - 0.9} r={1 * pop} fill="#ffffff" opacity="0.7" />
          </g>
        )
      })}
    </>
  )
}

/** 小鳥: 板の 右はしに とんできて とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, CHEER + 0.2, CHEER + 1.1, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const perch = [PLANK_RIGHT - 5, PLANK_TOP - 5.4] as const
  const x = lerp(118, perch[0], arrive)
  const y = lerp(10, perch[1], arrive) - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.max(0, wave(t, 0.9)) * 0.8 : 0)
  return <Bird x={x} y={y} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const headR = personRig(kid).body.headR * personRig(kid).scale
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Person {...kid} held={<Plank t={t} />} />
        <Beads t={t} />
        <Dust x={52} y={FLOOR + 0.5} p={span(t, LAND, LAND + 0.7)} reach={22} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, LAND, PUZZLE - 0.1, 0.15)} />
        <Question x={head[0] + 11} y={head[1] - 9} show={during(t, PUZZLE - 0.3, SPAN1 + 0.2, 0.2)} t={t} size={9} />
        <Hearts t={t} x={head[0] + 9} y={head[1] - 6} show={during(t, SPAN3 + 0.4, CHEER + 2, 0.25)} />
        <Songbird t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '男の子が あるいてくる', sound: 'pop' },
    { at: DROP, label: '長い 板が おちてくる', sound: 'pop' },
    { at: PUZZLE, label: '手を ひろげて、板の 長さを はかる' },
    { at: SPAN1, label: 'ひとつ' },
    { at: SPAN2, label: 'ふたつ' },
    { at: SPAN3, label: 'みっつ!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '度 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
