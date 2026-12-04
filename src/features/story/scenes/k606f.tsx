/*
 * 息(いき): はなから すった くうきが、むねまで はいる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(自) … 「はな」。子の あたま(はな)の まわりを くうきが とおる。
 *                  (はな の かたち を そのまま 大きく 描くと 人が ゆがむので、
 *                   字の「自」は 絵の あたま の あたり に かさなる ように 字にする)
 *   7〜10画目(心) … むねの なかの「こころ(しんぞう)」。すった くうきで ぽっと ひかる ハート
 *
 * ながれ
 *   子が はしって きて、ぜえぜえ くるしそう(あせ・ためいき)
 *   → 花の いい におい に きづいて、目を とじて 上を むき、はなから すうーっと すう
 *   → 水いろの くうきが はな から むね へ はいって、むねの ハートが ぽっと ひかる
 *   → ふう と はいて にっこり → ほね が ひかって、絵が うすくなり、字「息」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, LOOKS, mixLimb, Person, personRig, run, Sigh, Sweat, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '息'

/** くぎり の時間(秒) */
const RUN_START = 0.7
const RUN_END = 2.0
/** はぁはぁ して くるしい */
const PANT = 2.0
/** においに きづく */
const NOTICE = 3.5
/** すう */
const INHALE = 4.0
const INHALE_END = 5.4
/** はく・にっこり */
const EXHALE = 5.6
const INK = 6.9
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const CHILD_X = 38
const CHILD_H = 44
/** 花の ばしょ */
const FLOWER_X = 78

const AIR = '#9fdcf7'
const AIR_DARK = '#6cc0ec'
const HEART = '#ff6f8f'

type Pt = readonly [number, number]

function face(t: number): Expression {
  if (t < RUN_END) return 'strain'
  if (t < NOTICE) return 'worried'
  if (t < NOTICE + 0.4) return 'surprised'
  if (t < EXHALE) return 'closed'
  return 'smile'
}

/** 子の ばしょ と かっこう。はしって きて、とまって、すって、はく */
function childAt(t: number) {
  const r = run(t, { from: -14, to: CHILD_X, start: RUN_START, end: RUN_END, build: 'child', height: CHILD_H })
  const panting = span(t, RUN_END, RUN_END + 0.3) * (1 - span(t, NOTICE, NOTICE + 0.4))
  const pant = wave(t, 0.5) * panting
  const inhale = span(t, INHALE, INHALE_END, easeInOut) * (1 - span(t, EXHALE, EXHALE + 0.7, easeInOut))
  // ひざに 手を つく → きおつけ → すうとき うで を ひろげて むね を はる
  const knees: PersonPose = { rightArm: { swing: 40, bend: 20 }, leftArm: { swing: 40, bend: 20 } }
  const open = { swing: 6 + 26 * inhale, bend: 6 }
  const settled = mixLimb({ swing: 40, bend: 20 }, open, span(t, NOTICE, NOTICE + 0.6, easeInOut))
  const stand: PersonPose = t < NOTICE ? { ...knees, torso: 14 * panting + pant * 3, head: 4 + pant * 3 } : { rightArm: settled, leftArm: settled, torso: -5 * inhale, head: -10 * inhale }
  const pose: PersonPose = t < RUN_END ? r.pose : stand
  return { ...r, y: GROUND, pose }
}

/** 花。いい におい の もと */
function Flowers({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  return (
    <>
      <Flower x={FLOWER_X} y={GROUND} color="#ff8fb1" grow={grow} sway={wave(t, 2.6) * 1.5} />
      <Flower x={FLOWER_X + 9} y={GROUND + 1} color="#ffd24a" grow={grow} sway={wave(t, 2.9, 1) * 1.5} />
      <Flower x={FLOWER_X - 8} y={GROUND + 1.5} color="#ffffff" grow={grow} sway={wave(t, 3.1, 2) * 1.5} />
    </>
  )
}

/** くうき の すじ。花 → はな → のどを とおって → むね へ ながれる(ぜんぶ t から) */
function Air({ t, from, nose, chest }: { readonly t: number; readonly from: Pt; readonly nose: Pt; readonly chest: Pt }) {
  const show = during(t, INHALE - 0.1, INHALE_END + 0.9, 0.2)
  if (show <= 0) return null
  const mid: Pt = [(from[0] + nose[0]) / 2 + 2, from[1] - 6]
  const path = `M${from[0]} ${from[1]} Q${mid[0]} ${mid[1]} ${nose[0]} ${nose[1]} L${chest[0]} ${chest[1]}`
  const flow = (t - INHALE) * 38
  return (
    <g opacity={show} fill="none" strokeLinecap="round">
      <path d={path} stroke={AIR} strokeWidth="2.6" strokeDasharray="5 5" strokeDashoffset={-flow} />
      <path d={path} stroke="#ffffff" strokeWidth="1" strokeDasharray="3 7" strokeDashoffset={-flow - 3} opacity="0.9" />
    </g>
  )
}

/** むねの ハート。くうきが とどくと ぽっと ひかって どきどき */
function ChestHeart({ t, at }: { readonly t: number; readonly at: Pt }) {
  const pop = span(t, INHALE + 0.9, INHALE + 1.5, backOut)
  if (pop <= 0) return null
  const beat = 1 + Math.max(0, wave(t, 0.7)) * 0.16
  const size = Math.max(0, pop) * 3.4 * beat
  const glow = during(t, INHALE + 0.9, INK + 0.2, 0.3)
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${size})`}>
      <circle r="1.9" fill={AIR} opacity={0.5 * glow} />
      <path d="M0 1.2 C-1.9 -0.1 -1.3 -1.6 0 -0.6 C1.3 -1.6 1.9 -0.1 0 1.2 Z" fill={HEART} />
    </g>
  )
}

/** すう ときの くうき が はいる と、むね が ふくらむ ように 見える 小さな 輪 */
function Ripple({ t, at }: { readonly t: number; readonly at: Pt }) {
  const p = span(t, INHALE + 1.0, INHALE_END + 0.6)
  if (p <= 0 || p >= 1) return null
  return <circle cx={at[0]} cy={at[1]} r={3 + p * 6} fill="none" stroke={AIR_DARK} strokeWidth="0.8" opacity={(1 - p) * 0.7} />
}

/** はいた いき。ふうっと ちいさな くも */
function Puff({ t, at }: { readonly t: number; readonly at: Pt }) {
  const p = span(t, EXHALE, EXHALE + 1.0, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={(1 - p) * 0.9} fill="#ffffff" stroke={AIR} strokeWidth="0.5">
      <circle cx={at[0] + p * 9} cy={at[1] - p * 3} r={1.2 + p * 1.8} />
      <circle cx={at[0] + p * 14} cy={at[1] - p * 5} r={0.8 + p * 1.6} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const child = childAt(t)
  const rig = personRig({ ...child, build: 'child', height: CHILD_H })
  const head = rig.world.head
  const r = rig.body.headR * rig.scale
  const nose: Pt = [head[0] + r * 0.95, head[1] + r * 0.15]
  const chest: Pt = [head[0] + 1, head[1] + r * 2.6]
  const walkIn = t < RUN_END
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flowers t={t} />
        <Layer opacity={span(t, RUN_START - 0.3, RUN_START)}>
          <Person {...child} build="child" height={CHILD_H} look={LOOKS.boy} face={face(t)} />
        </Layer>
        <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, RUN_END - 0.3, NOTICE, 0.2)} />
        <Sigh x={head[0] - 9} y={head[1] + 3} p={span(t, RUN_END + 0.3, NOTICE, easeOut)} show={during(t, RUN_END + 0.3, NOTICE, 0.2)} />
        {!walkIn && (
          <>
            <Air t={t} from={[FLOWER_X - 1, GROUND - 14]} nose={nose} chest={chest} />
            <ChestHeart t={t} at={chest} />
            <Ripple t={t} at={chest} />
            <Puff t={t} at={[head[0] + r, head[1] + r * 0.7]} />
          </>
        )}
        <Butterfly x={mix(t, 3, 9, 96, 70)} y={mix(t, 3, 9, 54, 62) + wave(t, 1.4) * 4} t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '花が さく', sound: 'pop' },
    { at: RUN_START, label: '子が はしって くる' },
    { at: PANT, label: 'ぜえぜえ、くるしい' },
    { at: NOTICE, label: 'いい においに きづく', sound: 'pop' },
    { at: INHALE, label: 'はなから すうーっと すう' },
    { at: INHALE + 1, label: 'くうきが むねまで はいる' },
    { at: EXHALE, label: 'ふう。にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '息 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
