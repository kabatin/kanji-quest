/*
 * 悪(わるい): こころに おもい 石が どすん。きもちが わるい。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(亜)  … 空から おちてきた おもい 石(はば の ある かたまり)と、くらい くも
 *   8〜11画目(心) … ねころんだ 子の むね(こころ)の まわり。石は その うえ に のる
 *   (石や 子は 字より 小さい。「だいたい 同じ 場所・同じ むき」で よしとする)
 *
 * ながれ
 *   子が くさの うえで あおむけに ねころんで ぽかぽか ごきげん
 *   → 小さな くろい くもが やってきて、子は ふあん な かお。くもが 石を ぽとり と おとす
 *   → むね の うえ に どすん。子は「ぐっ」と 石を おしあげようと するが うごかない
 *   → むねが くるしくて、おなかを おさえて きもちが わるい
 *   → ほね が ひかって、絵が うすくなり、字「悪」が のこる
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Cloud, Dust, lieDown, mixLimb, Person, personRig, Sigh, Sweat, type Expression, type LimbAngles, type Point } from '../sceneFigures'

const CHAR = '悪'

/** くぎり の時間(秒) */
const CLOUD_IN = 1.3
const DROP = 2.9
const LAND = 3.5
const PUSH = 3.9
const SICK = 5.4
const INK = 6.8
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** ねころぶ 子の こし の x(あたま は 左) */
const KID_X = 60
const KID_HEIGHT = 44
/** 石の おおきさ(はば・たかさ) */
const STONE_W = 30
const STONE_H = 22
/** くもの いち(石を おとす ところ) */
const CLOUD_Y = 12

const GRAY_DARK = '#6b6f80'
const GRAY_MID = '#8d91a3'
const GRAY_LIGHT = '#aeb2c2'
const ROCK_DARK = '#7a7d8a'
const ROCK = '#a3a6b3'
const ROCK_LIGHT = '#c4c7d1'

/** 子の 場所と かっこう(あおむけ)。ふつう は すぐ 手前 の 呼び出し で rig を とる */
function kidBase() {
  return lieDown({ x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, headTo: 'left' })
}

/** 石が のる むね の いち(てまえ の かた の あたり)と、むねの うえの 高さ */
function chestSpot(): { readonly x: number; readonly top: number } {
  const rig = personRig(kidBase())
  const shoulder = rig.world.arms.left.root
  return { x: shoulder[0] + 11, top: shoulder[1] - 4.5 }
}

function stoneRest() {
  const chest = chestSpot()
  return { x: chest.x, y: chest.top }
}

/** 子の かっこう: あおむけ → ふあん → どすん → おしあげる → おなかを おさえる */
function kidAt(t: number) {
  const base = kidBase()
  const worry = during(t, CLOUD_IN + 0.5, LAND, 0.3)
  const crushed = span(t, LAND, LAND + 0.25, easeOut)
  const pushing = during(t, PUSH, SICK, 0.2)
  const sick = span(t, SICK, SICK + 0.6, easeInOut)
  const chest = chestSpot()
  const pelvis = personRig(base).world.pelvis
  // おしあげる うで: 石の よこ の したから 上へ。ふるえる
  const shake = wave(t, 0.18) * 0.7 * pushing
  const pushHand: Point = [chest.x - STONE_W * 0.36 + shake, chest.top - STONE_H * 0.35]
  const holdTummy: Point = [pelvis[0] + 2, pelvis[1] - 3]
  const relaxed: LimbAngles = base.pose.leftArm
  const arm = mixLimb(mixLimb(relaxed, { to: pushHand }, span(t, LAND + 0.2, PUSH + 0.3, easeOut)), { to: holdTummy }, sick)
  const face: Expression = t < CLOUD_IN + 0.4 ? 'smile' : t < LAND ? (worry > 0.3 ? 'worried' : 'normal') : t < PUSH ? 'surprised' : t < SICK ? 'strain' : 'sad'
  // どすん の しゅんかん だけ ほんの すこし しずむ
  const sink = crushed * (1 - span(t, LAND + 0.25, LAND + 0.7)) * 1.2
  return { ...base, lift: base.lift - sink, pose: { ...base.pose, leftArm: arm }, face }
}

/** おもい 石(ごつごつ した かたまり)。cx は まんなか、y は そこ */
function Stone({ cx, y, squash = 0 }: { readonly cx: number; readonly y: number; readonly squash?: number }) {
  const w = STONE_W
  const h = STONE_H * (1 - squash * 0.1)
  return (
    <g transform={`translate(${cx} ${y})`}>
      <path d={`M${-w / 2} 0 Q${-w / 2 - 1} ${-h * 0.5} ${-w * 0.3} ${-h * 0.85} Q${-w * 0.05} ${-h * 1.05} ${w * 0.3} ${-h * 0.9} Q${w / 2 + 1} ${-h * 0.6} ${w / 2} 0 Z`} fill={ROCK} />
      <path d={`M${-w / 2} 0 Q${-w / 2 - 1} ${-h * 0.5} ${-w * 0.3} ${-h * 0.85} Q${-w * 0.2} ${-h * 0.95} ${-w * 0.1} ${-h * 0.95} Q${-w * 0.35} ${-h * 0.5} ${-w * 0.3} 0 Z`} fill={ROCK_LIGHT} />
      <path d={`M${w * 0.18} ${-h * 0.2} Q${w * 0.4} ${-h * 0.5} ${w * 0.32} ${-h * 0.82} Q${w / 2 + 1} ${-h * 0.6} ${w / 2} 0 L${w * 0.12} 0 Z`} fill={ROCK_DARK} />
      <path d={`M${-w * 0.05} ${-h * 0.55} l${w * 0.1} ${h * 0.18} M${w * 0.02} ${-h * 0.4} l${-w * 0.06} ${h * 0.12}`} fill="none" stroke={ROCK_DARK} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/** くらい 小さな くも。いきおいで ゆらゆら ゆれる */
function WorryCloud({ t }: SceneProps) {
  const come = span(t, CLOUD_IN - 0.9, CLOUD_IN + 0.6, easeOut)
  const gone = span(t, DROP + 0.7, DROP + 1.8, easeIn)
  const show = come * (1 - gone)
  if (show <= 0) return null
  const x = 60 + (1 - come) * 55 + gone * 40
  const y = CLOUD_Y - Math.max(0, wave(t, 1.6)) * 0.8
  return (
    <g opacity={Math.min(1, show * 1.4)}>
      <Cloud x={x} y={y} size={2.7} opacity={1} color={GRAY_DARK} />
      <Cloud x={x - 4} y={y + 1.6} size={1.7} opacity={0.9} color={GRAY_MID} />
      <Cloud x={x + 6} y={y + 3.4} size={1.3} opacity={0.7} color={GRAY_LIGHT} />
    </g>
  )
}

/** きもちが わるい しるし: おなか の まわり の うずまき(うずを まく 線) */
function Queasy({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#7fae6a" strokeWidth="1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset, i) => {
        const p = (((t / 1.4 + offset) % 1) + 1) % 1
        return <path key={i} d={`M${x + i * 6 - 6} ${y - p * 7} q2 -2 4 0 q2 2 4 0`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const rest = stoneRest()
  // 石: くも から おちて、むね に どすん(すこし はずんで とまる)
  const stoneShow = span(t, DROP - 0.4, DROP - 0.2)
  const bounce = Math.sin(span(t, LAND, LAND + 0.5) * Math.PI) * 1.6 * (1 - span(t, LAND, LAND + 0.5))
  const stoneY = mix(t, DROP, LAND, CLOUD_Y + 8, rest.y, easeIn) - bounce
  const stoneX = rest.x
  const squash = during(t, LAND, LAND + 0.3, 0.1)
  const quake = Math.sin(span(t, LAND, LAND + 0.5) * Math.PI * 4) * 0.6 * (1 - span(t, LAND, LAND + 0.5))
  const sick = span(t, SICK, SICK + 0.5)
  const pop = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[]} />
        <Layer x={quake} y={quake * 0.5}>
          <Person {...kid} />
        </Layer>
        {stoneShow > 0 && <Stone cx={stoneX + quake} y={stoneY} squash={squash} />}
        <WorryCloud t={t} />
        <Dust x={rest.x} y={GROUND} p={span(t, LAND, LAND + 0.7)} reach={16} />
        <Sweat t={t} x={head[0] - 3} y={head[1] - 6} show={during(t, PUSH, SICK + 1.6, 0.25)} dir={-1} />
        <Sigh x={head[0] + 3} y={head[1] + 3} p={span(t, SICK + 0.3, SICK + 1.5, easeOut)} show={during(t, SICK + 0.3, SICK + 1.8, 0.3)} dir={-1} />
        <Queasy t={t} x={head[0] + 6} y={head[1] - 6} show={sick * during(t, SICK + 0.2, INK, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + pop} origin={[54.5, 54.5]}>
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
    { at: 0, label: '子が くさの うえで ごろん', sound: 'pop' },
    { at: CLOUD_IN, label: 'くろい くもが やってくる' },
    { at: DROP, label: '石が ぽとり…', sound: 'pop' },
    { at: LAND, label: 'むねに どすん！', sound: 'pop' },
    { at: SICK, label: 'おもくて くるしい。きもちが わるい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '悪 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
