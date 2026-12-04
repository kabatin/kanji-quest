/*
 * 柱(はしら): ろうそくの ように じっと 立つ 木の はしら。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 木の はしら の よこに のびた えだ
 *   2画目(丨)  … 木の はしら(みき)
 *   3・4画目   … 左右に のびた えだ
 *   5画目(丶)  … ろうそくの ほのお
 *   6画目(一)  … ろうそくの ろうを うける 大きな さら(上)
 *   7画目(丨)  … ろうそく の ほんたい
 *   8画目(一)  … ろうそく立ての かざりの わ
 *   9画目(一)  … ろうそく立ての 土台
 *
 * ながれ
 *   夕ぐれ、木の はしら が 立つ → くらくなって、子が ひとり こころぼそそうに あるいてくる
 *   → ながい ぼうで ろうそくに ひを つける → ほのお が ともり、子は ほっと ほほえむ
 *   → ほのお は ゆらがず じっと、はしら も じっと 立っている のを ながめる(ちょうが よってくる)
 *   → ほね が ひかって、絵が うすくなり、字「柱」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, Flame, LOOKS, mixLimb, PALETTE, Person, personRig, walk, type Expression } from '../sceneFigures'

const CHAR = '柱'

/** くぎり の時間(秒) */
const WALK = 1.0
const ARRIVE = 3.0
/** ながい ぼうを ろうそくへ のばす */
const REACH = 3.0
/** ほのお が ともる */
const LIGHT = 3.9
/** ぼうを おろす */
const LOWER = 4.4
const INK = 7.4
const DONE = 10.5
const DURATION = 11.2

/** 子の 足もと(ろうそく立ての てまえ) */
const KID_X = 54
const KID_FEET = 98
const KID_HEIGHT = 44
/** ぼうの 長さ と、ほのおの ねもと(ろうそくの しん) */
const TAPER_LENGTH = 26
const TAPER_UP = -60
const WICK: readonly [number, number] = [70.6, 27]

/** 火を つけるとき の 手の 位置(ぼうの 先が しんに とどく ところ) */
const HAND_UP: readonly [number, number] = [
  WICK[0] - TAPER_LENGTH * Math.cos((TAPER_UP * Math.PI) / 180),
  WICK[1] - TAPER_LENGTH * Math.sin((TAPER_UP * Math.PI) / 180),
]

/** 木の はしら。みき が のびて、えだ が ひろがり、葉が しげる */
function Pillar({ t, sway }: { readonly t: number; readonly sway: number }) {
  const trunk = span(t, 0, 0.6, backOut)
  const boughs = span(t, 0.3, 0.85, backOut)
  const leaves = span(t, 0.5, 1.05, backOut)
  return (
    <>
      <ellipse cx="32.4" cy="97.6" rx={17 * trunk} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[32.4, 96]}>
        <path d="M23.4 97 Q29.4 91 28.4 83 L36.6 83 Q36 91 42 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9} />
        <path d="M30.4 50 q1.6 5 0 11 M34.6 66 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[32.4, 40]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5.6 : 5} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[32.4, 40]} rotate={sway * 0.6}>
        <circle cx="14.4" cy="40" r="4.6" fill={PALETTE.leafDark} />
        <circle cx="16" cy="37.6" r="3.2" fill={PALETTE.leaf} />
        <circle cx="42.6" cy="38" r="4.2" fill={PALETTE.leafDark} />
        <circle cx="44" cy="35.8" r="3" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={32.4} y={13} r={24} grow={span(t, 0.5, 1.05)} sway={sway} />
    </>
  )
}

const WAX = '#fdf1d6'
const WAX_SHADE = '#ecd9ae'
const BRASS = '#d9a441'
const BRASS_DARK = '#b8812c'

/** ろうそく と ろうそく立て。したから ぽん と 立つ。ほのおは まだ ない */
function Candle({ t }: SceneProps) {
  const rise = span(t, 0.4, 1.1, backOut)
  const wickHeight = 9
  return (
    <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[71.5, 90]}>
      <ellipse cx="72" cy="91.5" rx="30" ry="2.4" fill="#000000" opacity="0.12" />
      {/* 7画目: ほんたい(右がわ に 少し かげ) */}
      <Bone char={CHAR} n={7} color={WAX} width={8.4} />
      <path d="M73.6 40 L73.6 88" stroke={WAX_SHADE} strokeWidth="2.4" strokeLinecap="round" />
      {/* しん */}
      <path d={`M71.5 38 L${WICK[0]} ${38 - wickHeight}`} stroke="#4a3a30" strokeWidth="0.9" strokeLinecap="round" />
      {/* 6画目: ろうを うける さら */}
      <Bone char={CHAR} n={6} color={BRASS} width={3.2} />
      <Bone char={CHAR} n={6} color={BRASS_DARK} width={1} />
      {/* 8画目: かざりの わ */}
      <Bone char={CHAR} n={8} color={BRASS} width={3} />
      {/* 9画目: 土台 */}
      <Bone char={CHAR} n={9} color={BRASS_DARK} width={4} />
      <Bone char={CHAR} n={9} color={BRASS} width={2.2} />
    </Layer>
  )
}

/** 子の ようす。さいごまで 1か所 だけで 描く */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const reach = span(t, REACH, REACH + 0.7, easeInOut) * (1 - span(t, LOWER, LOWER + 0.7, easeInOut))
  const hang = { swing: 4, bend: 8 }
  // 火を つける ときは、つまさきで のびあがる
  const lift = 1.6 * reach
  const arriving = t < ARRIVE
  const relief = span(t, LIGHT + 0.2, LIGHT + 1.0, easeOut)
  const face: Expression = t < REACH ? 'worried' : t < LIGHT ? 'strain' : t < LOWER + 0.6 ? 'surprised' : 'joy'
  const near = arriving ? w.pose.leftArm ?? hang : mixLimb(hang, { to: HAND_UP }, reach)
  const pose = arriving ? { ...w.pose, torso: 4, head: 6 } : { leftArm: near, rightArm: hang, torso: -2 * reach + 2 * relief, head: -10 * reach + 2 }
  const angle = mix(t, LOWER, LOWER + 0.7, TAPER_UP, 95, easeInOut)
  const tools = t < ARRIVE || t > LOWER + 0.8 ? undefined : ({ left: { kind: 'stick', angle, length: TAPER_LENGTH } } as const)
  const props = { ...w, y: KID_FEET, build: 'child', height: KID_HEIGHT, look: LOOKS.girl, face, lift, pose, tools, gaze: 0 } as const
  const rig = personRig(props)
  const hand = rig.world.arms.left.end
  const rad = (angle * Math.PI) / 180
  const tip: readonly [number, number] = [hand[0] + TAPER_LENGTH * Math.cos(rad), hand[1] + TAPER_LENGTH * Math.sin(rad)]
  // ぼうの 先の ちいさな ひ。ろうそくに うつったら きえる
  const taperFire = t >= REACH + 0.5 ? 1 - span(t, LIGHT, LIGHT + 0.5) : 0
  return (
    <>
      <Person {...props} />
      {taperFire > 0 && <Flame t={t} x={tip[0]} y={tip[1]} size={0.34 * taperFire} glow={false} />}
    </>
  )
}

/** ほのおの まわりを とぶ ちょう(ほのおが 立っている あいだ ゆらゆら) */
function Moth({ t }: SceneProps) {
  const show = during(t, LIGHT + 1.4, INK - 0.2, 0.3)
  if (show <= 0) return null
  const p = t * 1.6
  const x = WICK[0] + 11 * Math.cos(p) + 2
  const y = WICK[1] - 6 + 6 * Math.sin(p * 1.3)
  const flap = 0.5 + Math.abs(wave(t, 0.18)) * 0.5
  return (
    <g opacity={show} transform={`translate(${x} ${y})`}>
      <ellipse cx="-1.6" cy="-0.8" rx={1.8 * flap} ry="1.1" fill="#f4ebd8" transform="rotate(-20 -1.6 -0.8)" />
      <ellipse cx="1.6" cy="-0.8" rx={1.8 * flap} ry="1.1" fill="#f4ebd8" transform="rotate(20 1.6 -0.8)" />
      <ellipse cx="0" cy="0.4" rx="0.6" ry="1.4" fill="#8a7a62" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const sway = wave(t, 3.4) * 1.2
  // 夕ぐれ から 夜へ だんだん くらくなる
  const time = mix(t, 0, LIGHT, 0.9, 2)
  const flame = span(t, LIGHT, LIGHT + 0.6, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={time} sun={[92, 72]} moon={[96, 10]} clouds={[[-4, 52, 0.9]]} />
        <Pillar t={t} sway={sway} />
        <Candle t={t} />
        <Flame t={t} x={WICK[0]} y={WICK[1]} size={Math.max(0, flame) * 0.75} />
        <Moth t={t} />
        <Layer opacity={span(t, WALK - 0.3, WALK)}>
          <Kid t={t} />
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
    { at: 0, label: '木の はしら が 立つ', sound: 'pop' },
    { at: WALK, label: 'くらい 夕ぐれ、子が ひとり あるいてくる' },
    { at: REACH, label: 'ぼうで ろうそくに ひを つける' },
    { at: LIGHT, label: 'ほのお が ともる', sound: 'pop' },
    { at: LOWER + 0.6, label: 'ろうそくも はしらも じっと 立っている' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '柱 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
