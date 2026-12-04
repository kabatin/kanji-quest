/*
 * 命(いのち): ひざまずく 子に、雲の 上の 神さまが 口で「だいじに いきなさい」と つげる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ・ヽ) … 神さまの あたまの 上から ななめ下へ ひろがる 光の すじ(ひだりと みぎ)
 *   3画目(一)       … 神さまが のっている 雲
 *   4・5・6画目      … 神さまの 口から とんでくる「ことば」の ふきだし(口)。ひざまずく 子の 目の まえへ とどく
 *   7画目(ㄣ)       … 耳を かたむけて ひざまずく 子の あたま から せなか
 *   8画目(丨)       … その子の からだ
 *
 * ながれ
 *   うつむいた 子が とぼとぼ あるいてきて、ひざまずく(ふあん)
 *   → 雲が わいて 光が さし、神さまが あらわれる → 子は 見上げて びっくり
 *   → 神さまの 口から ふきだしが とんで、中に 大きな ハート(いのち)。「だいじに いきなさい」
 *   → 子は うれしくて おじぎ。ハートが ふわり → ほね が ひかって、絵が うすくなり、字「命」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixPose, PALETTE, Person, personRig, posture, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '命'

/** くぎり の時間(秒) */
const COME = 0.0
const ARRIVE_KID = 2.0
const KNEEL = 2.2
const GOD = 3.0
const SPEAK = 3.9
const LAND = 5.0
const HAPPY = 5.3
const INK = 6.6
const DONE = 9.6
const DURATION = 10.3

const GROUND = 96
/** ひざまずく 子の こし の x(あたま と せなか が 7・8画目に のる) */
const KID_X = 66
const KID_HEIGHT = 44
/** 神さまの 足もと(雲の 上)・まんなか の x */
const GOD_X = 53
const GOD_Y = 40.6
const GOD_HEIGHT = 34
/** ふきだし(口)の おちつく 場所 と 大きさ(4〜6画目の わく) */
const BUBBLE_AT: readonly [number, number] = [33, 65.6]
const BUBBLE_W = 24
const BUBBLE_H = 23

const GOD_LOOK = { ...LOOKS.man, hair: PALETTE.hairGray, top: '#fffaf0', bottom: '#f3e6c4' }
const HALO = '#ffd24a'

/** 神さまの 光: 1・2画目の あいだ に ひろがる すじ。うすく ゆれる */
function Light({ t }: SceneProps) {
  const grow = span(t, GOD - 0.3, GOD + 0.6, easeOut)
  if (grow <= 0) return null
  const glow = 0.3 + wave(t, 2.4) * 0.04
  return (
    <>
      <Layer scaleY={grow} scaleX={0.5 + 0.5 * grow} origin={[51.5, 10]}>
        <path d="M51.5 10 L11 54 Q54 62 94 49 Z" fill="#fff1a8" opacity={glow * grow} />
        <path d="M51.5 10 L30 56 Q54 60 74 54 Z" fill="#fff8d0" opacity={glow * 0.7 * grow} />
      </Layer>
      {/* 光の つぶ が ゆっくり おりてくる */}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = ((t * 0.35 + i * 0.21) % 1)
        const x = 52 + (i - 2) * 11 * p + Math.sin(t * 2 + i) * 1.2
        const y = 14 + p * 44
        return <circle key={i} cx={x} cy={y} r={0.9 + (i % 2) * 0.5} fill="#ffffff" opacity={grow * Math.sin(p * Math.PI) * 0.8} />
      })}
    </>
  )
}

/** 神さまの のる 雲(3画目の あたり)。わいて ふくらむ */
function GodCloud({ t }: SceneProps) {
  const grow = span(t, GOD - 0.5, GOD + 0.2, backOut)
  if (grow <= 0) return null
  return (
    <Layer scale={Math.max(0, grow)} origin={[GOD_X, 42]}>
      <ellipse cx={GOD_X} cy="43" rx="17" ry="3.8" fill={PALETTE.cloud} />
      <circle cx="44" cy="41" r="3.6" fill={PALETTE.cloud} />
      <circle cx="53" cy="40" r="4.4" fill={PALETTE.cloud} />
      <circle cx="62" cy="41" r="3.6" fill={PALETTE.cloud} />
      <ellipse cx={GOD_X} cy="45" rx="14" ry="1.6" fill="#dbe7f5" opacity="0.7" />
    </Layer>
  )
}

/** 神さまの 場所と かっこう */
function godPlace(t: number) {
  const pop = Math.max(0, span(t, GOD, GOD + 0.6, backOut))
  const speaking = during(t, SPEAK, LAND, 0.1)
  const arms = 28 + wave(t, 1.6) * 3
  const pose: PersonPose = { leftArm: { swing: arms, bend: 14 }, rightArm: { swing: arms, bend: 14 }, head: 2 }
  const face: Expression = t < SPEAK ? 'smile' : t < LAND ? (Math.floor(t * 4) % 2 === 0 ? 'joy' : 'smile') : 'smile'
  return { pop, speaking, props: { x: GOD_X, y: GOD_Y, build: 'adult', height: GOD_HEIGHT, facing: 'front', pose, shadow: false, face, gazeY: 0.6 } as const }
}

/** あたまの うえの わ(光の わ) */
const HALO_RING = <ellipse cx="0" cy="-1.3" rx="0.62" ry="0.17" fill="none" stroke={HALO} strokeWidth="0.14" />

/** 神さまの 口から ひろがる「こえ」の すじ */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SPEAK, LAND - 0.2, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="0.8" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - SPEAK + offset) % 1) / 1
        const r = 3 + p * 7
        const a = 0.9
        return <path key={offset} d={`M${x - Math.sin(a) * r} ${y + Math.cos(a) * r} A${r} ${r} 0 0 0 ${x + Math.sin(a) * r} ${y + Math.cos(a) * r}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** ことばの ふきだし(口)。中に 大きな ハート(いのち)。神さまの 口から とんで、子の 目の まえに おちつく */
function Bubble({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  const born = Math.max(0, span(t, SPEAK + 0.1, SPEAK + 0.6, backOut))
  if (born <= 0) return null
  const p = span(t, SPEAK + 0.5, LAND, easeInOut)
  const x = from[0] + (BUBBLE_AT[0] - from[0]) * p
  const y = from[1] + (BUBBLE_AT[1] - from[1]) * p - Math.sin(p * Math.PI) * 6
  const size = born * (0.28 + 0.72 * p)
  const beat = 1 + Math.max(0, Math.sin(Math.max(0, t - LAND) * 5)) * 0.1 * during(t, LAND, INK, 0.2)
  const hw = BUBBLE_W / 2
  const hh = BUBBLE_H / 2
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d={`M${hw - 7} ${-hh + 1} L${hw + 2} ${-hh - 8} L${hw - 1} ${-hh + 4} Z`} fill="#fffdf5" />
      <rect x={-hw - 1} y={-hh - 1} width={BUBBLE_W + 2} height={BUBBLE_H + 2} rx="7" fill="#f2cf6e" />
      <rect x={-hw} y={-hh} width={BUBBLE_W} height={BUBBLE_H} rx="6.2" fill="#fffdf5" />
      <path d="M0 3.3 C-6 -1.2 -3.2 -6 0 -2.9 C3.2 -6 6 -1.2 0 3.3 Z" fill={PALETTE.heart} transform={`scale(${beat * 1.5})`} />
    </g>
  )
}

/** 子 の 場所と かっこう: とぼとぼ あるく → ひざまずく → 見上げる → おじぎ */
function kidPlace(t: number) {
  const walking = walk(t, { from: 106, to: KID_X, start: COME, end: ARRIVE_KID, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const kneel = span(t, KNEEL, KNEEL + 0.6, easeInOut)
  const look = span(t, GOD + 0.3, GOD + 0.9, easeOut)
  const bow = Math.sin(span(t, HAPPY, HAPPY + 0.9) * Math.PI)
  const hands: PersonPose = { leftArm: { swing: 26, bend: 48 }, rightArm: { swing: 22, bend: 52 } }
  const kneeling: PersonPose = { ...posture('kneel', 'left'), ...hands, torso: 4 + bow * 24, head: 12 - look * 26 + bow * 12 }
  const pose: PersonPose = t < KNEEL ? { ...walking.pose, torso: 5, head: 10 } : mixPose({ torso: 5, head: 10 }, kneeling, kneel)
  const face: Expression = t < KNEEL + 0.4 ? 'worried' : t < GOD + 0.4 ? 'worried' : t < LAND ? 'surprised' : t < HAPPY + 0.5 ? 'smile' : 'joy'
  const gazeY = t < GOD + 0.3 ? 0.9 : mix(t, GOD + 0.3, GOD + 0.9, 0.9, -0.6)
  return { ...walking, y: GROUND, pose, face, gazeY: bow > 0.2 ? 0.8 : gazeY } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidPlace(t)
  const god = godPlace(t)
  const kidHead = personRig(kid).world.head
  const godRig = personRig({ ...god.props, build: 'adult' })
  const mouth: readonly [number, number] = [godRig.world.head[0], godRig.world.head[1] + godRig.body.headR * godRig.scale * 0.55]
  const chest: readonly [number, number] = [mouth[0], mouth[1] + 9]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[88, 20, 0.8]]} tufts={[6, 52, 82, 102]} />
        <Light t={t} />
        <GodCloud t={t} />
        {god.pop > 0 && (
          <Layer scale={god.pop} origin={[GOD_X, GOD_Y]} opacity={Math.min(1, god.pop * 1.4)}>
            <Person {...god.props} look={GOD_LOOK} headwear={HALO_RING} />
          </Layer>
        )}
        <Voice t={t} x={mouth[0]} y={mouth[1]} />
        <Person {...kid} look={LOOKS.boy} />
        <Sweat t={t} x={kidHead[0] + 7} y={kidHead[1] - 5} show={during(t, ARRIVE_KID - 1, KNEEL + 0.9, 0.2)} />
        <Bubble t={t} from={chest} />
        <Hearts t={t} x={kidHead[0] - 2} y={kidHead[1] - 8} show={during(t, HAPPY + 0.4, INK + 0.4, 0.3)} />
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
    { at: COME, label: 'うつむいた 子が あるいてきて、ひざまずく', sound: 'pop' },
    { at: GOD, label: '光が さして、雲の 上に 神さま', sound: 'pop' },
    { at: SPEAK, label: '神さまが 口で つげる「だいじに いきなさい」' },
    { at: HAPPY, label: '子は うれしくて おじぎ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '命 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
