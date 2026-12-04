/*
 * 寒(さむい): すきま風の ふく 家の 中で、草を かぶって さむさを しのぐ。
 *
 * ほね(画と絵の対応)
 *   1画目(てん)     … やねの 上に のびた えんとつ
 *   2画目(ノ)       … 家の 左の かどの はしら
 *   3画目(わかんむり) … やね(わらぶき)
 *   4・7画目        … たなに つんだ 草の たば(上と 下)
 *   5・6画目        … たなを ささえる 2本の はしら
 *   8画目           … 草を かぶった 子どもの かた の あたり(草の ふくの うえの ふち)
 *   9・10画目       … 草の ふくが 左右へ すそを ひろげて 地面に とどく ところ
 *   11・12画目      … 風に のって ふきこむ こおりの かけら(ななめに とぶ)
 *
 * ながれ
 *   風の つよい 日。わらぶきの 家が できる
 *   → さむそうな 子どもが 風の中を あるいてきて、家に 入る(ひゅうひゅう、こおりの かけらも とんでくる)
 *   → 正面を むいて ぶるぶる。ためいき が しろい
 *   → たなの 草に 気づいて、手を のばして ひっぱる
 *   → 草が どさっと かたに かぶさって、ぽかぽか。にっこり
 *   → ほね が ひかって、絵が うすくなり、字「寒」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。草の ふくは 人の まえに かさねて 描く(うで は 中に かくれる)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, Notice, PALETTE, Person, personRig, Sigh, turnAround, walk, Wind, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '寒'

/** くぎり の時間(秒) */
const WALK = 0.9
const TURN = 2.5
const NOTICE = 3.3
const PULL = 3.8
const COVER = 4.4
const WARM = 5.2
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 54
const KID_HEIGHT = 44

const HAY = '#e6c04f'
const HAY_DARK = '#c79a34'
const HAY_LIGHT = '#f3dc86'
const ROOF = '#b8864a'
const ROOF_DARK = '#8f6535'
const ICE = '#cfeaf8'
const ICE_DARK = '#8fc7e6'

type Pt = readonly [number, number]

/** うごかない 家(やね・かべ・ゆか)。下から たちあがり、やねが のる */
function House({ t }: SceneProps) {
  const walls = span(t, 0, 0.5, backOut)
  const roof = span(t, 0.3, 0.8, backOut)
  return (
    <>
      <Layer scaleY={walls} origin={[55, GROUND + 3]}>
        <rect x="26" y="26" width="58" height="72" fill={PALETTE.wallRoom} />
        <rect x="26" y="84" width="58" height="12" fill="#f3e3bd" />
        <rect x="24" y={GROUND} width="62" height="4" rx="1.4" fill={PALETTE.floorWood} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={2.6} />
        <path d="M82 28 V96" stroke={PALETTE.barkDark} strokeWidth="2.4" strokeLinecap="round" />
      </Layer>
      <Layer scale={roof} origin={[55, 24]} opacity={span(t, 0.3, 0.45)}>
        {/* えんとつ(1画目) */}
        <Bone char={CHAR} n={1} color={PALETTE.barkDark} width={4} />
        {/* わらぶきの やね(3画目) */}
        <path d="M20 30 Q22 22 36 20 L74 17 Q86 17 90 30 Z" fill={ROOF} />
        <Bone char={CHAR} n={3} color={ROOF_DARK} width={4.6} />
        <path d="M26 27 H84" stroke={ROOF_DARK} strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
      </Layer>
    </>
  )
}

/** たなの 草: はしら 2本(5・6画目)と、草の たば 2だん(4・7画目) */
function HayRack({ t }: SceneProps) {
  const pop = span(t, 0.6, 1.0, backOut)
  return (
    <Layer scale={pop} origin={[53, 58]}>
      {[5, 6].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={2.4} />
      ))}
      {[4, 7].map((n) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={HAY_DARK} width={7} />
          <Bone char={CHAR} n={n} color={HAY} width={5.4} />
        </g>
      ))}
      <path d="M33 37 l2 -1.4 M41 36.4 l2 1.2 M50 36 l2 -1.2 M66 34.6 l2 1.2 M73 34.4 l1.6 -1 M34 48 l2 -1.2 M52 46.6 l2 1.2 M68 45.6 l2 -1.2" stroke={HAY_LIGHT} strokeWidth="0.8" strokeLinecap="round" fill="none" />
    </Layer>
  )
}

/** 草の ふく: かたから すそへ ひろがる。わらの すじ と ふさ つき */
function HayCape({ show }: { readonly show: number }) {
  if (show <= 0) return null
  const top = 65
  return (
    <g>
      <path d={`M44 ${top + 1} Q54 ${top - 3} 64 ${top + 1} Q72 78 82 ${GROUND} Q54 ${GROUND + 3.4} 26 ${GROUND} Q36 78 44 ${top + 1} Z`} fill={HAY} />
      <path d={`M54 ${top - 1} Q57 80 70 ${GROUND + 1} Q62 ${GROUND + 2.6} 54 ${GROUND + 2.6} Z`} fill={HAY_DARK} opacity="0.55" />
      {[
        'M47 66 Q43 80 33 93',
        'M52 64.5 Q50 80 46 95',
        'M57 64.5 Q58 80 62 95',
        'M61 66 Q65 80 75 93',
      ].map((d) => (
        <path key={d} d={d} fill="none" stroke={HAY_LIGHT} strokeWidth="1" strokeLinecap="round" opacity="0.9" />
      ))}
      <path d={`M44 ${top + 1} Q54 ${top - 3} 64 ${top + 1}`} fill="none" stroke={HAY_DARK} strokeWidth="1.6" strokeLinecap="round" />
      {[28, 38, 48, 60, 70, 80].map((x) => (
        <path key={x} d={`M${x} ${GROUND} l-0.8 2.6 M${x + 2.4} ${GROUND + 0.6} l0.4 2.4`} stroke={HAY_DARK} strokeWidth="0.9" strokeLinecap="round" />
      ))}
    </g>
  )
}

/** 子どもの 場所と かっこう。あるいて 入ってきて 正面を むき、ぶるぶる → 草を ひっぱる → あったかい */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -16, to: KID_X, start: WALK, end: TURN, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const cold = 1 - span(t, COVER + 0.2, WARM)
  const shiver = wave(t, 0.1) * cold
  // だきしめる うで(さむくて 体を かかえる)
  const hugR: Limb = { to: [KID_X + 3, 76], depth: 6 }
  const hugL: Limb = { to: [KID_X - 3, 77], depth: 6 }
  // たなの 草へ のばす うで(画面の 左の たな)
  const reach: Limb = { to: [45, 54], depth: 4 }
  const pullIn = span(t, NOTICE + 0.2, PULL, easeInOut)
  const pullOut = span(t, PULL, COVER, easeInOut)
  const armA = mixLimb(mixLimb(hugR, reach, pullIn), hugR, pullOut)
  const standing = { rightArm: armA, leftArm: hugL, torso: shiver * 1.2, head: 0 }
  const face = t < TURN ? 'worried' : t < NOTICE ? 'sad' : t < COVER ? 'surprised' : t < WARM ? 'normal' : 'smile'
  const look = during(t, NOTICE - 0.1, PULL + 0.3, 0.15)
  return {
    ...walking,
    ...(t < TURN ? {} : turn),
    x: t < TURN ? walking.x : KID_X + shiver * 0.7,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT,
    face,
    gazeY: -0.9 * look,
    gaze: 0,
    pose: t < TURN ? { ...walking.pose, torso: 8, head: 6 } : standing,
    lean: t < TURN ? 0 : 0,
  }
}

/** 風に のって ふきこむ こおりの かけら(11・12画目の むき: 左上から 右下へ) */
function IceShards({ t }: SceneProps) {
  const show = span(t, 1.2, 1.8) * (1 - span(t, COVER, COVER + 0.7))
  if (show <= 0) return null
  const shards: readonly (readonly [number, number])[] = [
    [0, 0],
    [0.33, 1],
    [0.66, 2],
    [0.16, 3],
    [0.5, 4],
  ]
  return (
    <g opacity={show}>
      {shards.map(([offset, i]) => {
        const p = (((t * 0.55 + offset) % 1) + 1) % 1
        const x = 28 + p * 62
        const y = 56 + p * 36 + i * 3 - 6
        const grow = Math.sin(p * Math.PI)
        const s = 1.5 + (i % 2) * 0.7
        return (
          <g key={i} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(35) scale(${(grow * s).toFixed(3)})`}>
            <path d="M0 -3.4 L1.7 0 L0 3.4 L-1.7 0 Z" fill={ICE} stroke={ICE_DARK} strokeWidth="0.5" />
          </g>
        )
      })}
    </g>
  )
}

/** ぶるぶる の しるし: あたまの よこで 小さく ふるえる たてせん */
function ShiverMarks({ t, head, show }: { readonly t: number; readonly head: Pt; readonly show: number }) {
  if (show <= 0) return null
  const dx = wave(t, 0.1) * 0.7
  return (
    <g opacity={show} stroke="#6fa8d6" strokeWidth="0.9" strokeLinecap="round" fill="none">
      <path d={`M${head[0] - 9.5 + dx} ${head[1] - 3} v6 M${head[0] - 12 - dx} ${head[1] - 2} v4`} />
      <path d={`M${head[0] + 9.5 - dx} ${head[1] - 3} v6 M${head[0] + 12 + dx} ${head[1] - 2} v4`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const kidIn = span(t, WALK - 0.1, WALK + 0.15)
  const cold = during(t, TURN, COVER + 0.3, 0.2)
  // 草が たなから おちて かたに かぶさる
  const fall = span(t, PULL, COVER, easeOut)
  const settle = span(t, COVER, COVER + 0.35, backOut)
  const capeY = mix(t, PULL, COVER, -12, 0, easeIn2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} overcast={1} />
        <Wind t={t} x={-6} y={46} show={during(t, 0.4, COVER, 0.5)} reach={50} />
        <House t={t} />
        <HayRack t={t} />
        <Layer opacity={kidIn}>
          <Person {...kid} />
          <Layer y={capeY} scaleY={0.55 + 0.45 * fall} scaleX={0.7 + 0.3 * settle} origin={[54, 65]} opacity={span(t, PULL, PULL + 0.2)}>
            <HayCape show={fall} />
          </Layer>
          <Notice x={head[0]} y={head[1] - 6} r={7} show={during(t, NOTICE, PULL, 0.15)} dir={1} />
          <Sigh x={head[0] + 3} y={head[1] + 4} p={(t * 0.9) % 1} show={during(t, TURN + 0.2, COVER, 0.2)} dir={1} />
          <ShiverMarks t={t} head={head} show={cold * (t < NOTICE ? 1 : 0.5)} />
        </Layer>
        <IceShards t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** 草が おちる ときの はやさ(さいしょ ゆっくり、だんだん はやく) */
function easeIn2(x: number): number {
  return x * x
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '風の つよい 日。わらぶきの 家が できる', sound: 'pop' },
    { at: WALK, label: 'さむそうな 子が 家に 入ってくる' },
    { at: TURN, label: 'ぶるぶる。こおりの かけらが ふきこむ' },
    { at: NOTICE, label: 'たなの 草に 気づく', sound: 'pop' },
    { at: COVER, label: '草を かぶる。あったかい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '寒 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
