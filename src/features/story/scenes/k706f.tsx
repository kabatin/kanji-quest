/*
 * 灯(ひ・とう): くらい へやで、ランプを くぎに かけて ひを ともす。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … 左がわに たらした うで(火の 左の はね)
 *   2画目(ノ)   … ランプに むかって のばした うで(かた から 右上へ)
 *   3画目(丿)   … 人の どう と あし(火の まんなかの 長い 線)
 *   4画目(、)   … ひを ともした とき、右あしの さき
 *   5画目(一)   … かべに うった 木の うで(ランプかけ)。左はしに くぎ
 *   6画目(亅)   … かべに たてた ランプかけの はしら(下は 土台)
 *
 * ながれ
 *   くらい よる。ランプを もった 人が あるいてきて、まわりが 見えず こまる
 *   → ランプかけの くぎに、うーんと のびて ランプを かける
 *   → マッチを すって、ランプに ひを ともす → ぱっと へやが あかるくなって にっこり
 *   → ほね が ひかって、絵が うすくなり、字「灯」が のこる
 *
 * 人は Person。あるきは walk。ランプ・マッチ・くぎ・ガの 羽 は ここで 描く。
 * 人は 昼の 色の まま(くらい 中でも 顔と 気持ちが 見える ように)、くらさ の 板は 人の うしろに かさねる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flame, LOOKS, mixLimb, PALETTE, Person, personRig, Room, Sigh, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '灯'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.5
/** まわりを 見まわす → ランプを かけに のびる */
const REACH = 3.0
const HUNG = 4.0
/** マッチを すって ひを ともす */
const STRIKE = 4.4
const LIGHT = 5.2
const BRIGHT = 5.9
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const PERSON_X = 36
const HEIGHT = 58
/** くぎ の 場所(5画目の 左はし)と、ランプの わっか の 位置 */
const NAIL: readonly [number, number] = [55, 27.2]
/** ランプを もって あるく ときの 手の 位置(こし の 横) */
const CARRY_DY = -26

const IRON = '#5b5f6a'
const IRON_LIGHT = '#8d93a1'
const GLASS = '#fff3c4'
const OIL = '#a5764b'
const NIGHT = '#101a3a'
const WARM = '#ffd77a'

type Pt = readonly [number, number]

/** ランプ(ひもの わっか が 上)。x, y は わっかの 中心。lit で ひ が 大きく なる */
function Lamp({ x, y, t, lit }: { readonly x: number; readonly y: number; readonly t: number; readonly lit: number }) {
  return (
    <g data-part="lamp">
      <circle cx={x} cy={y} r="1.6" fill="none" stroke={IRON} strokeWidth="0.7" />
      <path d={`M${x - 3.2} ${y + 4.2} Q${x} ${y + 0.8} ${x + 3.2} ${y + 4.2} Z`} fill={IRON} />
      <path d={`M${x - 3.4} ${y + 4.2} L${x + 3.4} ${y + 4.2} L${x + 3.9} ${y + 12.4} L${x - 3.9} ${y + 12.4} Z`} fill={GLASS} stroke="#e8d79a" strokeWidth="0.4" />
      <rect x={x - 4.4} y={y + 12} width="8.8" height="3.4" rx="1.1" fill={OIL} />
      <path d={`M${x - 3.4} ${y + 6} l-0.6 5`} stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.7" />
      <Flame t={t} x={x} y={y + 12.2} size={0.4 * lit} glow={false} />
    </g>
  )
}

/** マッチ。手(end)から 先(tip)へ。火が ついている あいだは 先に ほのお */
function Match({ end, t, burn }: { readonly end: Pt; readonly t: number; readonly burn: number }) {
  const tip: Pt = [end[0] + 3, end[1] - 4.2]
  return (
    <g data-part="match">
      <line x1={end[0] - 0.8} y1={end[1] + 1.1} x2={tip[0]} y2={tip[1]} stroke="#d9a76a" strokeWidth="0.8" strokeLinecap="round" />
      <circle cx={tip[0]} cy={tip[1]} r="0.8" fill="#c8423a" />
      <Flame t={t} x={tip[0]} y={tip[1] + 0.4} size={0.28 * burn} glow={false} />
    </g>
  )
}

/** ランプの ひ に よってくる ガ(ちいさな 羽) */
function Moth({ t, cx, cy }: { readonly t: number; readonly cx: number; readonly cy: number }) {
  const show = span(t, BRIGHT + 0.2, BRIGHT + 0.7)
  if (show <= 0) return null
  const a = (t - BRIGHT) * 3.1
  const x = cx + Math.cos(a) * 12 * (1.2 - show * 0.2)
  const y = cy + Math.sin(a * 1.3) * 7
  const flap = 0.4 + Math.abs(wave(t, 0.18)) * 0.6
  return (
    <g opacity={show} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} fill="#fdf6e0">
      <ellipse cx="-1.4" cy="-0.6" rx="1.6" ry={1.3 * flap} />
      <ellipse cx="1.4" cy="-0.6" rx="1.6" ry={1.3 * flap} />
      <ellipse cx="0" cy="0.2" rx="0.55" ry="1.2" fill="#8a7a62" />
    </g>
  )
}

/** ランプかけ(かべに 木を うった 腕と はしら)と くぎ */
function Hanger({ t }: SceneProps) {
  const post = span(t, 0.1, 0.8, backOut)
  return (
    <Layer opacity={span(t, 0.05, 0.4)} scale={0.7 + 0.3 * post} origin={[79, 96]}>
      <ellipse cx="78" cy="97.6" rx="12" ry="2.4" fill="#000000" opacity="0.12" />
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={4.6} />
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.2} />
      <circle cx={NAIL[0] + 0.2} cy={NAIL[1] - 0.2} r="1.4" fill={IRON} />
      <circle cx={NAIL[0] - 0.3} cy={NAIL[1] - 0.6} r="0.5" fill={IRON_LIGHT} />
    </Layer>
  )
}

/** 人の 場所と かっこう */
function personAt(t: number): Placement & { readonly face: 'worried' | 'surprised' | 'normal' | 'smile' | 'joy'; readonly pose: PersonPose } {
  const w = walk(t, { from: -22, to: PERSON_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: HEIGHT, armSwing: 14 })
  const carry = { to: [w.x + 7, GROUND + CARRY_DY] as Pt }
  const lampHand: Pt = [NAIL[0] - 0.4, NAIL[1] + 1.2]
  // ランプを かけに のびる → かけたら うでを おろす
  const up = span(t, REACH, HUNG - 0.3, easeInOut)
  const down = span(t, HUNG, HUNG + 0.6, easeInOut)
  const reachArm = mixLimb(mixLimb(carry, { to: lampHand }, up), { swing: 4, bend: 10 }, down)
  // マッチの うで(てまえ)は、すって ランプの 下へ → おろす
  const strike = span(t, STRIKE - 0.2, STRIKE + 0.5, easeInOut)
  const away = span(t, BRIGHT + 0.1, BRIGHT + 0.8, easeInOut)
  const matchPlace: Pt = [NAIL[0] - 2, NAIL[1] + 19.5]
  const matchArm = mixLimb(mixLimb({ swing: 6, bend: 12 }, { to: matchPlace }, strike), { swing: 4, bend: 10 }, away)
  const walking = t < WALK_TO
  const pose: PersonPose = walking
    ? { ...w.pose, rightArm: carry, torso: 3, head: 4 }
    : { rightArm: reachArm, leftArm: matchArm, torso: -up * 4 * (1 - down), head: -up * 12 * (1 - down) + (t > HUNG ? -4 * (1 - away) : 0) }
  const face = t < HUNG + 0.3 ? (t < REACH ? 'worried' : 'normal') : t < LIGHT ? 'normal' : t < BRIGHT ? 'surprised' : t < BRIGHT + 0.6 ? 'smile' : 'joy'
  return { ...w, y: GROUND, pose, face }
}

/** へやの くらさ。ランプが ともると、ランプの まわり から あかるく なる */
function Darkness({ lit }: { readonly lit: number }) {
  return (
    <g data-part="darkness" pointerEvents="none">
      <defs>
        <radialGradient id="k706f-light" cx={NAIL[0] / 109} cy={(NAIL[1] + 10) / 109} r="0.75">
          <stop offset="0" stopColor={NIGHT} stopOpacity="0" />
          <stop offset="0.35" stopColor={NIGHT} stopOpacity="0.04" />
          <stop offset="1" stopColor={NIGHT} stopOpacity="0.36" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="109" height="109" fill={NIGHT} opacity={0.64 * (1 - lit)} />
      <rect x="0" y="0" width="109" height="109" fill="url(#k706f-light)" opacity={lit} />
      <circle cx={NAIL[0]} cy={NAIL[1] + 10} r={30 * lit} fill={WARM} opacity={0.2 * lit} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const person = personAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  const rightHand = rig.world.arms.right.end
  const lit = span(t, LIGHT, BRIGHT, easeOut)
  // ランプ: はじめは 手に もたれ、かけたら くぎで ゆれる
  const hung = t >= HUNG - 0.3
  const lampPos: Pt = hung ? NAIL : [rightHand[0], rightHand[1] - 1.2]
  const swing = hung ? Math.sin((t - HUNG) * 7) * 9 * Math.max(0, 1 - (t - HUNG) / 1.1) : 0
  const lampShow = span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)
  const matchBurn = span(t, STRIKE, STRIKE + 0.3) * (1 - span(t, BRIGHT, BRIGHT + 0.25))
  const matchShow = during(t, STRIKE - 0.3, BRIGHT + 0.5, 0.15)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const matchHand = rig.world.arms.left.end
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} time={0} window={null} />
        <Hanger t={t} />
        <Darkness lit={lit} />
        <Person {...person} look={LOOKS.man} />
        <Sigh x={head[0] - 5} y={head[1] + 4} p={span(t, WALK_TO + 0.1, REACH, easeOut)} show={during(t, WALK_TO + 0.1, REACH, 0.2)} />
        <Layer opacity={lampShow} rotate={swing} origin={hung ? NAIL : lampPos}>
          <Lamp x={lampPos[0]} y={lampPos[1]} t={t} lit={lit} />
        </Layer>
        <Layer opacity={matchShow}>
          <Match end={matchHand} t={t} burn={matchBurn} />
        </Layer>
        <Moth t={t} cx={NAIL[0]} cy={NAIL[1] + 10} />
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
    { at: 0, label: 'くらい よる', sound: 'pop' },
    { at: WALK_FROM, label: 'ランプを もって あるいてくる' },
    { at: REACH, label: 'ランプを くぎに かける', sound: 'pop' },
    { at: STRIKE, label: 'マッチを すって ひを ともす' },
    { at: LIGHT, label: 'ぱっと あかるい', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '灯 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
