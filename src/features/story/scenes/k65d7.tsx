/*
 * 旗(はた): うんどうかいで、かぜに ふかれて 旗が ぱたぱた。(「㫃」は はた、「其」は き の おと)
 *
 * ほね(画と絵の対応)
 *   1・2画目   … 大きな 旗ざお(たて)と、その上の よこぼう(はた を かける ぼう)
 *   3・4画目   … ぼう から ななめ 下へ のびる 旗の ひも・すそ(だいたい おなじ 場所・むき)
 *   5・6画目   … 台の上の 小さな 旗: ななめに さした さお(5) と、かぜに なびく 旗(6)
 *   7画目      … 台の いちばん上の 板
 *   8・9画目   … 台の 左右の はしら
 *   10・11画目 … 台の 中の 2だんの たな(たまいれの たまを のせる)
 *   12画目     … 台の 下の よこ板
 *   13・14画目 … 台の 2本の あし
 *
 * ながれ
 *   旗ざおの そばへ 子どもが あるいてくる → ざお を にぎるけれど 風が なくて 旗は だらり
 *   → しょんぼり(あせ・ためいき) → 風が ふいてきて 旗が ぱたぱた! 台の上の 旗も なびく
 *   → 子どもは 大よろこびで ぴょんぴょん → ほね が ひかって、絵が うすくなり、字「旗」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, Sigh, Sweat, walk, Wind } from '../sceneFigures'

const CHAR = '旗'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 2.0
const GRIP = 2.3
const WORRY = 2.6
const WIND = 4.0
const CHEER = 4.9
const INK = 6.4
const DONE = 9.3
const DURATION = 10

const GROUND = 96
/** 子ども(こし)の x と せ の高さ(体格 child の きまった 高さ) */
const KID_X = 17
const KID_HEIGHT = 44
/** 旗ざお の x。1画目の たて線 の上 */
const POLE_X = 29
/** 子どもの てまえの 手が にぎる ところ */
const GRIP_POINT: readonly [number, number] = [POLE_X, 68]
/** 旗を かける よこぼう(2画目) の たかさ と はば */
const BAR_Y = 33
const BAR_LEFT = 13
const BAR_RIGHT = 44
/** 台の上の 小さな 旗の さお(5画目): ねもと と てっぺん */
const MINI_BASE: readonly [number, number] = [48.5, 40]
const MINI_TOP: readonly [number, number] = [57.5, 17]

const CLOTH_RED = '#e8514a'
const CLOTH_RED_DARK = '#c23c37'
const POLE_WHITE = '#e3d3ac'
const POLE_SHADE = '#b59f72'
const BALL_WHITE = '#fbfbf4'

/** 風の つよさ(0〜1)。4.0 から ふきはじめる */
function windAt(t: number): number {
  return span(t, WIND, WIND + 0.6, easeOut)
}

/** 小さな 旗: 風が なければ さお から 下へ だらり、風で よこへ なびいて ぱたぱた */
function MiniFlag({ t, wind }: { readonly t: number; readonly wind: number }) {
  const angle = mix(wind, 0, 1, 78, 3) * (Math.PI / 180)
  const length = 31
  const width = 10.5
  const steps = 9
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  // むき に たいして ななめ(直角)の ほう
  const nx = -dy
  const ny = dx
  const centre = Array.from({ length: steps + 1 }, (_, i) => {
    const u = i / steps
    const flutter = Math.sin(u * 6.5 - t * 15) * (0.4 + 2.6 * u) * (0.15 + 0.85 * wind)
    const taper = 1 - u * 0.12
    return {
      x: MINI_TOP[0] + dx * length * u + nx * flutter,
      y: MINI_TOP[1] + 1.5 + dy * length * u + ny * flutter,
      half: (width / 2) * taper,
      nx,
      ny,
    }
  })
  const edge = (side: 1 | -1) => centre.map((p) => `${(p.x + p.nx * p.half * side).toFixed(2)} ${(p.y + p.ny * p.half * side).toFixed(2)}`)
  const top = edge(-1)
  const bottom = edge(1).reverse()
  const d = `M${top.join(' L')} L${bottom.join(' L')} Z`
  const mid = centre[Math.floor(steps / 2)]
  return (
    <g>
      <path d={d} fill={CLOTH_RED} />
      <circle cx={mid.x} cy={mid.y} r={2.4} fill={BALL_WHITE} />
    </g>
  )
}

/** 大きな 旗: よこぼう から たれる。風で すそ が ぱたぱた はねあがる */
function Banner({ t, wind }: { readonly t: number; readonly wind: number }) {
  const left = BAR_LEFT + 3
  const right = BAR_RIGHT - 3
  const top = BAR_Y + 1
  const steps = 10
  const bottomPoints = Array.from({ length: steps + 1 }, (_, i) => {
    const u = i / steps
    const x = left + (right - left) * u
    const hem = 15.5 - wind * 3.5 + Math.sin(u * 7 - t * 15) * wind * 2.2
    // かぜ上 の はし が もちあがる
    const lift = wind * (1 - u) * 3
    return `${x.toFixed(2)} ${(top + hem - lift).toFixed(2)}`
  }).reverse()
  const d = `M${left} ${top} L${right} ${top} L${bottomPoints.join(' L')} Z`
  const mid = (left + right) / 2
  return (
    <g>
      <path d={d} fill={CLOTH_RED} />
      <circle cx={mid} cy={top + 6.5 - wind * 1.5} r={3.2} fill={BALL_WHITE} />
      <path d={`M${left} ${top} L${right} ${top}`} stroke={CLOTH_RED_DARK} strokeWidth="1.1" />
    </g>
  )
}

/** 旗ざお(1画目 の たて線の 上)と よこぼう(2画目) */
function Pole({ rise }: { readonly rise: number }) {
  return (
    <Layer scaleY={rise} origin={[POLE_X, GROUND]}>
      <rect x={POLE_X - 1.3} y={15} width={2.6} height={GROUND + 1.5 - 15} rx="1.1" fill={POLE_WHITE} />
      <rect x={POLE_X + 0.3} y={15} width={1} height={GROUND + 1.5 - 15} fill={POLE_SHADE} />
      <circle cx={POLE_X} cy={14.4} r={2.6} fill={PALETTE.sun} />
      <rect x={BAR_LEFT} y={BAR_Y - 0.9} width={BAR_RIGHT - BAR_LEFT} height={1.8} rx="0.9" fill={POLE_WHITE} />
      <circle cx={BAR_LEFT} cy={BAR_Y} r={1.5} fill={PALETTE.sun} />
      <circle cx={BAR_RIGHT} cy={BAR_Y} r={1.5} fill={PALETTE.sun} />
    </Layer>
  )
}

/** たまいれの 台(7〜14画目)。板・はしら・2だんの たな・あし を ほね に する */
function Stand({ grow }: { readonly grow: number }) {
  const balls: readonly (readonly [number, number, string])[] = [
    [64, 49, CLOTH_RED],
    [69, 49.4, BALL_WHITE],
    [74, 49, CLOTH_RED],
    [65.5, 61, BALL_WHITE],
    [71, 61.4, CLOTH_RED],
  ]
  return (
    <Layer scaleY={grow} origin={[70, GROUND]}>
      <ellipse cx="71" cy="97.6" rx="29" ry="2.6" fill="#000000" opacity="0.1" />
      {[7, 8, 9, 10, 11, 12, 13, 14].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 7 || n === 12 ? 4.2 : 3.4} />
      ))}
      {balls.map(([x, y, color]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={2.5} fill={color} />
      ))}
    </Layer>
  )
}

/** 台の上の 小さな 旗の さお(5画目) */
function MiniPole({ grow }: { readonly grow: number }) {
  return (
    <Layer scale={grow} origin={MINI_BASE}>
      <line x1={MINI_BASE[0]} y1={MINI_BASE[1]} x2={MINI_TOP[0]} y2={MINI_TOP[1]} stroke={POLE_WHITE} strokeWidth="2" strokeLinecap="round" />
      <circle cx={MINI_TOP[0]} cy={MINI_TOP[1] - 0.5} r={1.6} fill={PALETTE.sun} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const wind = windAt(t)
  const build = span(t, 0, 0.8, easeOut)

  // 子ども: あるいてきて、ざお を にぎり、しょんぼり → 風で 大よろこび
  const w = walk(t, { from: KID_X - 38, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  const grip = span(t, GRIP, GRIP + 0.4, easeInOut)
  const droop = during(t, WORRY, WIND + 0.2, 0.2) > 0 ? 1 : 0
  const cheer = t >= CHEER
  const hop = cheer ? Math.max(0, Math.sin(((t - CHEER) / 0.62) * Math.PI)) * 3.2 : 0
  const kidPose = {
    ...w.pose,
    leftArm: mixLimb(w.pose.leftArm ?? { swing: 0, bend: 0 }, { to: GRIP_POINT }, grip),
    // ざお を もたない がわの うで: しょんぼり の ときは たらし、よろこぶと 上へ
    rightArm: t < WALK_TO ? w.pose.rightArm : cheer ? { swing: 160 + wave(t, 0.62) * 12, bend: 12 } : { swing: 4, bend: 10 },
    head: droop ? 10 : cheer ? -6 : w.pose.head,
    torso: droop ? 6 : 0,
  }
  const face = t < WORRY ? 'normal' : t < WIND ? 'worried' : t < CHEER ? 'surprised' : 'joy'

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stand grow={span(t, 0.1, 0.8, easeOut)} />
        <MiniPole grow={build} />
        <Wind t={t} x={-4} y={21} show={during(t, WIND - 0.1, CHEER + 1.6, 0.3)} reach={44} />
        <Layer opacity={build}>
          <MiniFlag t={t} wind={wind} />
        </Layer>
        <Pole rise={span(t, 0, 0.7, easeOut)} />
        <Layer opacity={build}>
          <Banner t={t} wind={wind} />
        </Layer>
        <Person {...w} y={GROUND} lift={hop} look={LOOKS.boy} face={face} pose={kidPose} />
        <Sweat t={t} x={KID_X - 6} y={GROUND - KID_HEIGHT + 2} show={during(t, WORRY, WIND, 0.2)} />
        <Sigh x={KID_X + 7} y={GROUND - KID_HEIGHT + 12} p={span(t, WORRY + 0.3, WIND, easeOut)} show={during(t, WORRY + 0.3, WIND, 0.2)} dir={1} />
        {cheer && <Bird x={-6 + span(t, CHEER, INK + 0.6) * 125} y={10 + Math.sin(t * 3) * 2.2} t={t} flying facing="right" size={0.85} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'うんどうかいの 旗ざおと たまいれの 台', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが 旗ざおの そばへ あるいてくる' },
    { at: WORRY, label: '風が なくて 旗は だらり。しょんぼり' },
    { at: WIND, label: '風が ふいて 旗が ぱたぱた!', sound: 'pop' },
    { at: CHEER, label: '大よろこびで ぴょんぴょん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '旗 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
