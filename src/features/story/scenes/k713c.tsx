/*
 * 焼(やく): まきを たかく つんで 火を つけ、さつまいもを やく。
 *
 * ほね(画と絵の対応)
 *   火(1〜4画目) … 左の たき火の ほのお(ほのおが ゆらゆら のびて、火の粉が とぶ)
 *   尭(5〜12画目) … 右の、たかく つみあげた まき(上から まきの 山、下へ ひろがる すそ)
 *
 * ながれ
 *   おなかを すかせた 子が、さつまいもを やきたい と おもう(ふきだし)
 *   → まきを ひとつずつ かかえて、右の 山へ つみあげる(ふんっ と 力を いれる)
 *   → 山が たかく なったら、左の たき火へ いって しゃがみ、火を つける
 *   → ぱちぱち もえる ほのおで さつまいもを やく。いい いろに なって、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「焼」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Campfire, Flame, Hearts, LOOKS, mixColor, mixLimb, mixPose, PALETTE, Person, personRig, posture, turnAround, walk, type Expression, type LimbAngles, type PersonPose } from '../sceneFigures'

const CHAR = '焼'

/** くぎり の時間(秒) */
const BUBBLE = 0.4
const STACK = 1.4
/** まきを 1本 はこぶ のに かかる 時間 */
const TRIP = 1.05
const TRIPS = 4
const STACK_END = STACK + TRIPS * TRIP
const WALK = STACK_END + 0.5
const ARRIVE = WALK + 0.8
const LIGHT = ARRIVE
const FIRE_ON = LIGHT + 0.65
const STAND = LIGHT + 0.95
const ROAST = STAND + 0.1
const INK = 8.9
const DONE = 11.3
const DURATION = 12

const GROUND = 96
const KID_H = 44
/** 子が まきを はこぶ ときの 場所(こし の x)と、たき火の そばの 場所 */
const WORK_X = 62
const FIRE_KID_X = 43
/** たき火 の まんなか */
const FIRE_X = 20
const FIRE_SIZE = 1.5

/** まき 1本 の 大きさ と、山 の ようす */
const LOG_W = 18
const LOG_H = 6.2
const ROW_H = 6.4
const PILE_X = 84
/** 山 の 段ごと の よこ の ずれ(0段目は さいしょから ある) */
const ROW_SHIFT = [0, 2.5, -2.5, 2, -2, 1.5] as const
const BASE_ROWS = 2
/** はこぶ まきが おいてある すみの 場所(こし かけ) */
const HEAP_X = 44

const HANG: LimbAngles = { swing: 3, bend: 8 }

const rowY = (row: number) => GROUND - ROW_H * row - ROW_H / 2
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/** まき 1本。x, y は まんなか。右の はしが 切り口(年輪) */
function Log({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <rect x={x - LOG_W / 2} y={y - LOG_H / 2} width={LOG_W} height={LOG_H} rx={LOG_H / 2.4} fill={PALETTE.bark} />
      <path d={`M${x - LOG_W / 2 + 3} ${y - 1.2} h${LOG_W - 9} M${x - LOG_W / 2 + 5} ${y + 1.4} h${LOG_W - 11}`} stroke={PALETTE.barkDark} strokeWidth="0.6" strokeLinecap="round" fill="none" />
      <ellipse cx={x + LOG_W / 2 - 1.2} cy={y} rx="1.9" ry={LOG_H / 2 - 0.1} fill="#d9a877" />
      <ellipse cx={x + LOG_W / 2 - 1.2} cy={y} rx="0.8" ry="1.3" fill="#b5804f" />
    </g>
  )
}

/** なんぼん 目の まき かを きめる(0〜TRIPS-1)と、その まき を はこびはじめて からの 時間 */
function tripOf(t: number): { readonly i: number; readonly u: number } {
  const i = Math.min(TRIPS - 1, Math.max(0, Math.floor((t - STACK) / TRIP)))
  return { i, u: t - STACK - i * TRIP }
}

/** すみに ある まき の山 から とった 数 */
function pickedCount(t: number): number {
  let n = 0
  for (let i = 0; i < TRIPS; i += 1) if (t >= STACK + i * TRIP + 0.2) n += 1
  return n
}

/** 右の 山 の 上に のった 段 の 数(さいしょの 段 も ふくむ) */
function rowsDone(t: number): number {
  let n = BASE_ROWS
  for (let i = 0; i < TRIPS; i += 1) if (t >= STACK + i * TRIP + 0.9) n += 1
  return n
}

type Kid = {
  readonly x: number
  readonly facing: 'left' | 'right'
  readonly squash: number
  readonly pose: PersonPose
  readonly face: Expression
  readonly held: { readonly x: number; readonly y: number } | null
  readonly walking: ReturnType<typeof walk> | null
}

/** はこぶ とちゅう の 子。まきを とる(左むき)→ かかえる → ふりむく → 山に のせる → ふりむいて もどる */
function carrier(t: number): Kid {
  const { i, u } = tripOf(t)
  const t0 = STACK + i * TRIP
  const heapY = GROUND - 3 - ROW_H * (TRIPS - 1 - i)
  const target = { x: PILE_X + ROW_SHIFT[BASE_ROWS + i], y: rowY(BASE_ROWS + i) }
  const pickAt = { x: HEAP_X + (i % 2 === 0 ? 0 : 1), y: heapY }
  const carryAt = { x: WORK_X, y: 76 }
  // まきの まんなか
  let log: { x: number; y: number } | null = null
  if (t >= STACK && t < STACK_END + 0.0 && u < 0.9) {
    if (u < 0.2) log = pickAt
    else if (u < 0.4) log = { x: lerp(pickAt.x, carryAt.x, easeInOut(span(u, 0.2, 0.4))), y: lerp(pickAt.y, carryAt.y, easeInOut(span(u, 0.2, 0.4))) - Math.sin(span(u, 0.2, 0.4) * Math.PI) * 2 }
    else if (u < 0.7) log = carryAt
    else log = { x: lerp(carryAt.x, target.x, easeOut(span(u, 0.7, 0.9))), y: lerp(carryAt.y, target.y, easeInOut(span(u, 0.7, 0.9))) }
  }
  const inTrip = t >= STACK && t < STACK_END
  const turn = !inTrip ? { facing: 'left' as const, squash: 1 } : u >= 0.9 ? turnAround(t, t0 + 0.9, 'right', 'left', 0.15) : u >= 0.4 ? turnAround(t, t0 + 0.4, 'left', 'right', 0.3) : { facing: 'left' as const, squash: 1 }
  const facing = turn.facing === 'right' ? 'right' : 'left'
  // 手は まきの はし(左むきなら 右はし、右むきなら 左はし)を もつ
  const grip = (at: { x: number; y: number }, f: 'left' | 'right'): readonly [number, number] => [at.x + (f === 'left' ? LOG_W / 2 - 1.5 : -LOG_W / 2 + 1.5), at.y + 1]
  const ready = inTrip ? (u < 0.9 ? 1 : 1 - span(u, 0.9, 1.05)) : 0
  const fromHang = span(t, STACK - 0.3, STACK, easeOut)
  let pose: PersonPose = { rightArm: HANG, leftArm: HANG }
  if (log !== null) {
    const hand = grip(log, facing)
    const reach = u < 0.2 ? easeOut(span(u, 0, 0.2)) * fromHang : 1
    const arm = mixLimb(HANG, { to: hand }, reach)
    pose = { rightArm: arm, leftArm: arm, torso: 4 * ready, head: -2 }
  } else if (inTrip && u >= 0.9) {
    const back = span(u, 0.9, 1.05)
    const place = grip(target, 'right')
    const arm = mixLimb({ to: place }, HANG, easeOut(back))
    pose = { rightArm: arm, leftArm: arm }
  }
  const strain = inTrip && u >= 0.2 && u < 0.9
  const sad = t < STACK - 0.2
  const face: Expression = t >= STACK_END ? 'smile' : strain ? 'strain' : sad ? 'sad' : 'normal'
  return { x: WORK_X, facing, squash: turn.squash, pose, face, held: log, walking: null }
}

/** 火を つけて やく ときの 子(たき火の そば。左むき) */
function atFire(t: number): Kid {
  const squat = mix(t, LIGHT, LIGHT + 0.25, 0, 1, easeInOut) * (1 - span(t, STAND, STAND + 0.35, easeInOut))
  const stand: PersonPose = { rightArm: HANG, leftArm: HANG }
  const down: PersonPose = { ...posture('squat', 'left'), rightArm: { to: [FIRE_X + 12, GROUND - 7] }, leftArm: { swing: 20, bend: 40 } }
  // やく とき: ぼうを もった 手を たき火の ほうへ のばす
  const hold = span(t, STAND, STAND + 0.35, easeOut)
  const roasting = mixLimb({ swing: 3, bend: 8 }, { to: [FIRE_KID_X - 7, 79] }, hold)
  const base = mixPose(stand, down, squat)
  const pose: PersonPose = { ...base, rightArm: t < STAND ? base.rightArm : roasting, leftArm: t < STAND ? base.leftArm : mixLimb({ swing: 3, bend: 8 }, { swing: 25, bend: 50 }, hold) }
  const face: Expression = t < FIRE_ON ? 'normal' : t < ROAST + 1.1 ? 'surprised' : 'joy'
  return { x: FIRE_KID_X, facing: 'left', squash: 1, pose, face, held: null, walking: null }
}

function kidAt(t: number): Kid {
  if (t < WALK) return carrier(t)
  if (t < ARRIVE) {
    const w = walk(t, { from: WORK_X, to: FIRE_KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_H })
    return { x: w.x, facing: w.facing === 'right' ? 'right' : 'left', squash: 1, pose: w.pose, face: 'smile', held: null, walking: w }
  }
  return atFire(t)
}

function Pile({ t }: SceneProps) {
  const rows = rowsDone(t)
  const drops = []
  for (let r = 0; r < rows; r += 1) drops.push(<Log key={r} x={PILE_X + ROW_SHIFT[r]} y={rowY(r)} />)
  return <g>{drops}</g>
}

/** すみ に おいて ある まき */
function Heap({ t }: SceneProps) {
  const left = TRIPS - pickedCount(t)
  const logs = []
  for (let k = 0; k < left; k += 1) logs.push(<Log key={k} x={HEAP_X + (k % 2 === 0 ? 0 : 1)} y={GROUND - 3 - ROW_H * k} />)
  return <g>{logs}</g>
}

/** ふきだし: さつまいもを たべたい。あたまの 右ななめ上 */
function Craving({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, BUBBLE, STACK + 0.2, 0.25)
  if (show <= 0) return null
  const bob = wave(t, 1.6) * 0.8
  return (
    <g opacity={show}>
      <circle cx={x - 5} cy={y + 6} r="1" fill="#ffffff" />
      <circle cx={x - 8} cy={y + 3} r="1.7" fill="#ffffff" />
      <g transform={`translate(${x - 14} ${y - 8 + bob})`}>
        <ellipse cx="0" cy="0" rx="9" ry="7" fill="#ffffff" stroke="#c9d6e6" strokeWidth="0.6" />
        <Potato x={0} y={0} cook={0} size={0.9} />
      </g>
    </g>
  )
}

/** さつまいも。cook 0 = なま(むらさき)→ 1 = やけた(きんいろ) */
function Potato({ x, y, cook, size = 1 }: { readonly x: number; readonly y: number; readonly cook: number; readonly size?: number }) {
  const skin = mixColor('#a85a8e', '#c98a2a', cook)
  return (
    <g transform={`translate(${x} ${y}) scale(${size}) rotate(-12)`}>
      <ellipse cx="0" cy="0" rx="5.4" ry="3.2" fill={skin} />
      <ellipse cx="-1" cy="-1.2" rx="3" ry="0.9" fill={mixColor('#c47ab0', '#e8b45a', cook)} opacity="0.8" />
      <path d="M-5 0 l-1.6 0.4 M5 0.2 l1.5 0.5" stroke={mixColor('#7e3f6a', '#8c5a1a', cook)} strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** ひとかたまり の ゆげ */
function Steam({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.5].map((offset, i) => {
        const p = (((t * 0.9 + offset) % 1) + 1) % 1
        const dx = (i - 0.5) * 5 + Math.sin(p * 8) * 1.2
        return <path key={offset} d={`M${x + dx} ${y - p * 9} q1.4 -2 0 -4 q-1.4 -2 0 -4`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const base = { x: kid.x, y: GROUND, build: 'child' as const, height: KID_H, facing: kid.facing, squash: kid.squash, pose: kid.pose }
  const rig = personRig(base)
  const head = rig.world.head
  const walking = kid.walking
  const person = walking !== null ? { ...base, ...walking, y: GROUND } : base
  const cook = span(t, ROAST + 0.2, ROAST + 1.5)
  const potatoShow = span(t, ROAST - 0.05, ROAST + 0.2, backOut)
  // ぼう: 手から たき火の 上へ のびる。さきに さつまいも
  const tip: readonly [number, number] = [FIRE_X + 5, 83]
  const lit = span(t, FIRE_ON, FIRE_ON + 0.7, easeOut)
  const twig = during(t, LIGHT + 0.2, FIRE_ON + 0.3, 0.1)
  const twigTip: readonly [number, number] = [FIRE_X + 6, GROUND - 5]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 12]} />
        <Heap t={t} />
        <Pile t={t} />
        <Campfire t={t} x={FIRE_X} y={GROUND} size={FIRE_SIZE} lit={lit} />
        {/* 火が つく しゅんかん、ぱっと 大きな ほのお */}
        <Flame t={t} x={FIRE_X} y={GROUND - 2} size={Math.sin(span(t, FIRE_ON, FIRE_ON + 0.5) * Math.PI) * 0.6} glow={false} />
        <Person
          {...person}
          look={LOOKS.boy}
          face={kid.face}
          held={kid.held !== null ? <Log x={kid.held.x} y={kid.held.y} /> : undefined}
          tools={t >= STAND ? { right: { kind: 'stick', tip } } : t >= LIGHT + 0.25 && t < STAND ? { right: { kind: 'stick', tip: twigTip } } : undefined}
        />
        {twig > 0 && <Flame t={t} x={twigTip[0]} y={twigTip[1]} size={0.4 * twig} glow={false} />}
        {potatoShow > 0 && <Layer scale={potatoShow} origin={[tip[0], tip[1]]}><Potato x={tip[0]} y={tip[1]} cook={cook} /></Layer>}
        <Steam t={t} x={tip[0]} y={tip[1] - 5} show={span(t, ROAST + 0.7, ROAST + 1.0) * 0.9} />
        <Craving t={t} x={head[0] + 24} y={head[1] - 6} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - 9} show={during(t, ROAST + 1.6, INK - 0.1, 0.2)} />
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
    { at: 0, label: 'おなかが すいた。さつまいもを やきたい', sound: 'pop' },
    { at: STACK, label: 'まきを たかく つんでいく', sound: 'pop' },
    { at: WALK, label: 'たき火の ところへ' },
    { at: LIGHT, label: '火を つける', sound: 'pop' },
    { at: ROAST, label: 'ぱちぱち もえる 火で さつまいもを やく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '焼 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
