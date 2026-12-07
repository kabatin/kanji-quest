/*
 * 覚(おぼえる): こくばんに 書いてある 学んだ ことを、よく 見て、あたまに しっかり おぼえる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(ひかり) … おぼえた! の ひかり。こくばんの 上から ぱっと さす 3本
 *   4画目             … こくばんの 上の はり から さがる 左の 木(かざり の ささえ)
 *   5画目             … こくばんの 上の はり(よこ)
 *   6・7画目          … こくばんの わく(左 と、上・右・下)
 *   8・9・10画目      … こくばんに 書いてある 3ぎょうの 文字(白い チョーク)
 *   11・12画目        … こくばんを ささえる 足(11 は 左の 足。12 は 右の 足の ほうこう)
 *   (見る = こくばん を 目で よく 見る こと。子どもの 目 は あたま に ある)
 *
 * ながれ
 *   こくばんが できる(学んだ ことが 書いてある)→ 子どもが あるいてきて、「あれ?」と こまる
 *   → こくばんを よく 見る → 目を とじて、あたまの 中で くりかえす(文字が ひかって あたまへ すいこまれる)
 *   → おぼえた! と にっこり、あたまを ゆびさす。ひかり が さす
 *   → ほね が ひかって、絵が うすくなり、字「覚」が のこる
 *
 * 人は Person(あるきは walk)。こくばん は ここで 描く(足つきの 小さな こくばん)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Question, walk, type PersonProps } from '../sceneFigures'

const CHAR = '覚'

const BOARD_GREEN = '#3f7a5a'
const BOARD_GREEN_LIGHT = '#4f8f6c'
const CHALK = '#f4f4ec'
const WOOD = PALETTE.bark
const WOOD_LIGHT = '#a5764b'
const RAY = '#ffd24a'
const RAY_GLOW = '#fff1b8'

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const WALK_TO = 2.5
/** 「あれ?」と こまる */
const PUZZLED = 2.5
/** こくばんを よく 見る */
const LOOK = 3.3
/** 目を とじて、あたまの 中で くりかえす */
const MEMORIZE = 4.6
/** おぼえた! */
const GOT_IT = 6.0
const INK = 7.0
const DONE = 10.3
const DURATION = 11.2

const GROUND = 96
const KID_X = 90
const KID_HEIGHT = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** こくばんに 書いてある 3ぎょうの 文字(8・9・10画目)の まんなか あたり */
const LINE_MIDS: readonly Pt[] = [[54, 53], [54.5, 62.7], [54, 73.5]]

/** こくばん: 木の わく と 緑の ばん、上の はり、足。ほね の 線 そのまま が 本来の 形 */
function Blackboard({ t }: SceneProps) {
  const build = span(t, 0, 0.6, backOut)
  const chalk = span(t, 0.5, 1.3)
  // 3ぎょう の 文字 は 上から じゅんに 書かれた あとの すがた(はじめから 書いてある)
  const glow = during(t, LOOK + 0.2, MEMORIZE + 0.2, 0.3)
  return (
    <Layer scaleY={build} origin={[54, 98]} opacity={span(t, 0, 0.2)}>
      {/* 足: 左は 11画目、右は ひらいた 足 */}
      <Bone char={CHAR} n={11} color={WOOD} width={3} />
      <path d="M59.2 76 L80 99" fill="none" stroke={WOOD} strokeWidth="3" strokeLinecap="round" />
      {/* ばん と わく */}
      <rect x="35" y="41" width="37" height="36.5" rx="2.5" fill={BOARD_GREEN} />
      <rect x="35" y="41" width="37" height="9" rx="2.5" fill={BOARD_GREEN_LIGHT} opacity="0.35" />
      <Bone char={CHAR} n={6} color={WOOD_LIGHT} width={2.4} />
      <Bone char={CHAR} n={7} color={WOOD_LIGHT} width={2.4} />
      {/* 上の はり と かざり の ささえ */}
      <Bone char={CHAR} n={5} color={WOOD} width={3.4} />
      <Bone char={CHAR} n={4} color={WOOD} width={2.6} />
      {/* チョークの 文字 */}
      {[8, 9, 10].map((n, i) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={RAY_GLOW} width={3.6} opacity={glow * 0.8} from={0} to={span(chalk, i * 0.25, i * 0.25 + 0.5)} />
          <Bone char={CHAR} n={n} color={CHALK} width={1.5} to={span(chalk, i * 0.25, i * 0.25 + 0.5)} />
        </g>
      ))}
    </Layer>
  )
}

/** 子どもの 場所と かっこう。左へ あるいてきて、こくばんを むいて 立つ */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 38, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  // あれ?: 首を かしげる → こくばんを よく 見る(上体を まえへ) → 目を とじる → おぼえた
  const puzzled = during(t, PUZZLED, LOOK, 0.2)
  const closer = span(t, LOOK, LOOK + 0.5, easeInOut) * (1 - span(t, MEMORIZE - 0.2, MEMORIZE + 0.2))
  const eyesShut = t >= MEMORIZE && t < GOT_IT - 0.3
  const gotIt = span(t, GOT_IT - 0.3, GOT_IT + 0.3, easeInOut)
  const rigBase = personRig({ ...walking, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left' })
  const head = rigBase.world.head
  // おぼえた! あたまを ゆびさす(ゆびさす 手 は こくばん がわ の てまえ の 手)
  const point = { to: [head[0] - 4, head[1] + 3] as Pt }
  const hang = { swing: 3, bend: 8 }
  const arm = mixLimb(hang, point, gotIt)
  const torso = 6 * closer - 3 * puzzled
  const headTilt = 8 * closer + puzzled * -6 + (eyesShut ? -4 : 0) - 4 * gotIt
  const joyBounce = Math.max(0, Math.sin(span(t, GOT_IT, GOT_IT + 0.5) * Math.PI)) * 2
  const face = t < PUZZLED ? 'normal' : t < LOOK ? 'worried' : t < MEMORIZE ? 'normal' : eyesShut ? 'closed' : t < GOT_IT + 0.8 ? 'joy' : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: joyBounce,
    gaze: 0,
    gazeY: t >= LOOK && t < MEMORIZE ? 0.2 : 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + joyBounce * wave(t, 0.36) * 4,
    opacity: span(t, WALK_FROM - 0.05, WALK_FROM + 0.1),
    pose: { ...walking.pose, rightArm: t < WALK_TO ? walking.pose.rightArm : arm, torso: t < WALK_TO ? walking.pose.torso : torso, head: t < WALK_TO ? walking.pose.head : headTilt },
  }
}

/** こくばん の 文字 から、ひかりの つぶ が あたまへ すいこまれる */
function Motes({ t, head }: { readonly t: number; readonly head: Pt }) {
  return (
    <>
      {LINE_MIDS.map(([x, y], i) => {
        const p = span(t, MEMORIZE + 0.1 + i * 0.35, MEMORIZE + 0.9 + i * 0.35, easeInOut)
        if (p <= 0 || p >= 1) return null
        const px = lerp(x, head[0], p)
        const py = lerp(y, head[1], p) - Math.sin(p * Math.PI) * 12
        return (
          <g key={i} transform={`translate(${px.toFixed(2)} ${py.toFixed(2)})`}>
            <circle r="2.6" fill={RAY_GLOW} opacity="0.7" />
            <circle r="1.3" fill={RAY} />
          </g>
        )
      })}
    </>
  )
}

/** あたまの まわり に ぱっと はじける きらきら(おぼえた しるし) */
function HeadSparks({ t, head }: { readonly t: number; readonly head: Pt }) {
  const p = span(t, GOT_IT - 0.2, GOT_IT + 0.7, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p} stroke={RAY} strokeWidth="1" strokeLinecap="round">
      {[-60, -20, 20, 60, 100].map((a) => {
        const r = (a * Math.PI) / 180
        const r0 = 6 + p * 4
        const r1 = 9 + p * 6
        return <path key={a} d={`M${(head[0] + Math.sin(r) * r0).toFixed(2)} ${(head[1] - Math.cos(r) * r0).toFixed(2)} L${(head[0] + Math.sin(r) * r1).toFixed(2)} ${(head[1] - Math.cos(r) * r1).toFixed(2)}`} />
      })}
    </g>
  )
}

/** おぼえた ひかり: 3本(1・2・3画目)。こくばんの 上から さす */
function Rays({ t }: SceneProps) {
  const beam = span(t, GOT_IT + 0.1, GOT_IT + 0.6, easeOut)
  if (beam <= 0) return null
  return (
    <>
      {[1, 2, 3].map((n) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={RAY_GLOW} width={5.4} opacity={0.75} to={beam} />
          <Bone char={CHAR} n={n} color={RAY} width={2.4} to={beam} />
        </g>
      ))}
    </>
  )
}

/** 空を とぶ 小鳥(にぎやかし) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 0.8, 4.5)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 125} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Songbird t={t} />
        <Blackboard t={t} />
        <Person {...kid} />
        <Question x={head[0] + 3} y={head[1] - 11} show={during(t, PUZZLED + 0.1, LOOK, 0.2)} t={t} />
        <Motes t={t} head={head} />
        <HeadSparks t={t} head={head} />
        <Rays t={t} />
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
    { at: 0, label: '学んだ ことを 書いた こくばんが できる', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが あるいてくる' },
    { at: PUZZLED, label: 'あれ? なんだっけ' },
    { at: LOOK, label: 'こくばんを よく 見る' },
    { at: MEMORIZE, label: '目を とじて、あたまの 中で くりかえす', sound: 'pop' },
    { at: GOT_IT, label: 'おぼえた! ひかりが さす', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '覚 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
