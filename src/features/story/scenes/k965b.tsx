/*
 * 陛(へい): おかの 上の お城へ、土を つんだ 高い 階段を のぼる。(陛下 の「へい」)
 *
 * ほね(画と絵の対応)
 *   1・2画目(⻖)  … お城の 門の 旗(はた)。ながい 旗が ひらひら ゆれる
 *   3画目(丨)    … 旗ざお(地面から 旗の てっぺんまで)
 *   4画目(一)    … 2つの とうを つなぐ、門の 上の はり
 *   5画目(亅)    … 左の とう(かべ)
 *   6画目(ノ)    … 右の とうから ななめに のびた 旗ざお
 *   7画目(乚)    … 右の とう と、よこへ つづく かべ
 *   8画目(一)    … 土を つんだ 2だんめの ふち
 *   9画目(丨)    … 階段の よこの てすり
 *   10画目(一)   … いちばん 下の 土の だんの ふち
 *
 * ながれ
 *   土が だんに つみあがり、お城と 旗が できる → 子どもが あるいて きて、高い 階段を 見上げて 「ふう」
 *   → 階段を 一歩ずつ のぼる(あせ) → 門の 前に ついて ふりかえり、ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「陛」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Sigh, Sweat, turnAround, walk, walkDepth, type PersonPose } from '../sceneFigures'

const CHAR = '陛'

/** くぎり の時間(秒) */
const WALK_START = 1.5
const WALK_END = 3.0
/** 階段の 下で 見上げる → うしろむきに なる */
const TURN_BACK = 3.7
const CLIMB_START = 4.1
const CLIMB_END = 6.5
/** 門の 前で ふりかえる・ばんざい */
const TURN_FRONT = 6.6
const CHEER = 7.1
const INK = 7.8
const DONE = 11.2
const DURATION = 12

const GROUND = 97
/** 階段の まんなかの x と、のぼった さきの 床の y */
const STAIR_X = 60.3
const TOP_Y = 49

const EARTH = '#c9955c'
const EARTH_DARK = '#a9774a'
const EARTH_TOP = '#e3bf86'
const STONE = '#e2ddd0'
const STONE_SHADE = '#c4bdad'
const ROOF = '#d4583f'
const DARK_GATE = '#4d3b31'
const BANNER = '#e5553d'

/** 土の だん。下から ぽん と せりあがる */
function Terrace({ t, from, x, y, w, h }: { readonly t: number; readonly from: number; readonly x: number; readonly y: number; readonly w: number; readonly h: number }) {
  const rise = Math.max(0, span(t, from, from + 0.5, backOut))
  return (
    <Layer scaleY={rise} origin={[x + w / 2, y + h]} opacity={span(t, from, from + 0.12)}>
      <rect x={x} y={y} width={w} height={h} rx="1.2" fill={EARTH} />
      <rect x={x} y={y + h * 0.58} width={w} height={h * 0.42} fill={EARTH_DARK} opacity="0.35" />
      {/* つみかさねた 土の すじ */}
      <path d={`M${x + 3} ${y + h * 0.42} h${w * 0.3} M${x + w * 0.55} ${y + h * 0.7} h${w * 0.28}`} fill="none" stroke={EARTH_DARK} strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
    </Layer>
  )
}

/** 土の 階段。てまえ から 門まで、9だん */
function Stairs() {
  const steps = 9
  const stepH = (GROUND - TOP_Y) / steps
  return (
    <>
      {Array.from({ length: steps }, (_, i) => {
        const top = GROUND - (i + 1) * stepH
        return (
          <g key={i}>
            <rect x={STAIR_X - 6.3} y={top} width="12.6" height={stepH + 0.2} fill={EARTH_DARK} />
            <rect x={STAIR_X - 6.3} y={top} width="12.6" height={stepH * 0.45} fill={EARTH_TOP} />
          </g>
        )
      })}
    </>
  )
}

/** お城: 2つの とう、門、かべ、旗 */
function Castle({ t }: SceneProps) {
  const grow = Math.max(0, span(t, 1.1, 1.8, backOut))
  const flutter = wave(t, 1.3) * 1.2
  return (
    <Layer scaleY={grow} origin={[62, TOP_Y]} opacity={span(t, 1.1, 1.3)}>
      {/* 右へ つづく かべ(7画目の よこ) */}
      <rect x="72" y="40" width="23" height="9.2" rx="0.8" fill={STONE} />
      <path d="M72 40 h3 v-2 h3 v2 h3 v-2 h3 v2 h3 v-2 h3 v2 h3 v-2 h3 v2" fill="none" stroke={STONE} strokeWidth="2" />
      {/* 門の 上の かべ と はり(4画目) */}
      <rect x="53.6" y="24.5" width="14.6" height="12.5" fill={STONE_SHADE} />
      <Bone char={CHAR} n={4} color={EARTH_DARK} width={3} />
      {/* 左の とう(5画目) */}
      <rect x="44.8" y="17" width="9" height="32.4" fill={STONE} />
      <rect x="49.8" y="17" width="4" height="32.4" fill={STONE_SHADE} />
      <path d="M43 17.3 L49.3 5.5 L55.6 17.3 Z" fill={ROOF} />
      <rect x="48" y="24" width="2.8" height="4.4" rx="1.2" fill={DARK_GATE} />
      {/* 右の とう(7画目) */}
      <rect x="67.9" y="15" width="9" height="34.4" fill={STONE} />
      <rect x="72.9" y="15" width="4" height="34.4" fill={STONE_SHADE} />
      <path d="M66.1 15.3 L72.4 3.2 L78.7 15.3 Z" fill={ROOF} />
      <rect x="70.6" y="23" width="2.8" height="4.4" rx="1.2" fill={DARK_GATE} />
      {/* 門 */}
      <path d="M54.8 49.4 V41 Q60.5 32.5 66.4 41 V49.4 Z" fill={DARK_GATE} />
      {/* 右の とう から ななめに のびた 旗ざお と 旗(6画目) */}
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={1.5} />
      <path d={`M89.4 20.4 Q${93 + flutter} ${18.6} ${98} ${19.6 + flutter * 0.5} Q${95.5} 23.2 ${98.4} 26.8 Q${93 - flutter * 0.4} 26 ${88.6} 25 Z`} fill={BANNER} />
    </Layer>
  )
}

/** 旗ざお と ながい 旗(1・2・3画目)。風で ひらひら */
function Banner({ t }: SceneProps) {
  const rise = Math.max(0, span(t, 1.3, 2.0, backOut))
  const f = wave(t, 1.2) * 1.6
  return (
    <Layer scaleY={rise} origin={[20, GROUND]} opacity={span(t, 1.3, 1.5)}>
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={1.9} />
      <circle cx="19.2" cy="21.6" r="1.7" fill="#f0c24a" />
      <path d={`M20.4 23.5 Q27 ${19.6 + f} 34.4 ${20.4 + f * 0.5} Q${38 + f * 0.6} 25 28 38.5 Q${40 + f * 0.8} 51 30 62.5 L20.4 62.5 Z`} fill={BANNER} />
      <path d={`M22 28 Q27 ${26 + f * 0.6} 31 ${27 + f * 0.3}`} fill="none" stroke="#fff4e0" strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
    </Layer>
  )
}

/** 主役の 子ども。あるく → 見上げる → のぼる → ふりかえって ばんざい */
function childAt(t: number) {
  const side = walk(t, { from: -14, to: STAIR_X, start: WALK_START, end: WALK_END, build: 'child', height: 44 })
  const climb = walkDepth(t, { from: [STAIR_X, GROUND], to: [STAIR_X, TOP_Y + 2], start: CLIMB_START, end: CLIMB_END, height: 44, toHeight: 33 })
  const cheer = span(t, CHEER, CHEER + 0.45, easeOut)
  const hang = { swing: 6, bend: 8 }
  const banzai = posture('banzai', 'front')
  const up = (limb: 'leftArm' | 'rightArm') => mixLimb(hang, banzai[limb] as typeof hang, cheer)
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 2.2 * during(t, CHEER + 0.3, INK + 0.8, 0.15)

  if (t < TURN_BACK) {
    const looking = span(t, WALK_END, WALK_END + 0.4, easeInOut)
    const pose: PersonPose = t < WALK_END ? { ...side.pose, head: 3 } : { rightArm: { swing: 4, bend: 6 }, leftArm: { swing: 4, bend: 6 }, head: -16 * looking, torso: -3 * looking }
    return { ...side, y: GROUND, pose, face: t < WALK_END ? ('normal' as const) : ('worried' as const) }
  }
  if (t < CLIMB_START) {
    return { ...side, y: GROUND, ...turnAround(t, TURN_BACK, 'right', 'back'), pose: {}, face: 'strain' as const }
  }
  if (t < TURN_FRONT) return { ...climb, pose: climb.pose, face: 'strain' as const }
  return {
    ...climb,
    ...turnAround(t, TURN_FRONT, 'back', 'front', 0.3, 'right'),
    lift: hop,
    pose: t < TURN_FRONT + 0.6 ? {} : ({ leftArm: up('leftArm'), rightArm: up('rightArm'), head: 0 } as PersonPose),
    face: t < CHEER ? ('surprised' as const) : ('joy' as const),
  }
}

/** てっぺんを とぶ 小鳥(にぎやかし) */
function Flyer({ t }: SceneProps) {
  const p = span(t, 2.2, 6.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={112 - p * 125} y={10 + Math.sin(p * 6) * 2.2} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const child = childAt(t)
  const head = personRig(child).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[8, 9]} />
        <Terrace t={t} from={0.1} x={28} y={92.5} w={76} h={6} />
        <Terrace t={t} from={0.5} x={40} y={70.5} w={58} h={22.5} />
        <Terrace t={t} from={0.9} x={44} y={TOP_Y} w={54} h={21.8} />
        <Layer opacity={span(t, 0.9, 1.4)}>
          <Bone char={CHAR} n={10} color={EARTH_TOP} width={2.6} />
          <Bone char={CHAR} n={8} color={EARTH_TOP} width={2.6} />
          <rect x="44.5" y={TOP_Y - 1} width="53.5" height="2.4" rx="1" fill={EARTH_TOP} />
          <Stairs />
          {/* 階段の よこの てすり(9画目) */}
          <Bone char={CHAR} n={9} color={PALETTE.bark} width={2} />
        </Layer>
        <Castle t={t} />
        <Banner t={t} />
        <Flyer t={t} />
        <Person {...child} look={LOOKS.boy} />
        <Sigh x={head[0] - 4} y={head[1] + 3} p={span(t, 3.0, 3.6, easeOut)} show={during(t, 3.0, 3.6, 0.15)} />
        <Sweat t={t} x={head[0] + 7} y={head[1] - 3} show={during(t, 4.9, 6.4, 0.25)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.25) * 0.85} />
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
    { at: 0, label: '土を つんで、だんが できる', sound: 'pop' },
    { at: 1.1, label: '丘の 上に お城と 旗が できる' },
    { at: WALK_START, label: '子どもが あるいてくる' },
    { at: WALK_END, label: '高い 階段を 見上げて ふう', sound: 'pop' },
    { at: CLIMB_START, label: '階段を のぼる' },
    { at: TURN_FRONT, label: '門の 前に ついて ばんざい', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '陛 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
