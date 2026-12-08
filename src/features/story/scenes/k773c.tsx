/*
 * 眼(がん): 目の お医者さんで、目を じっと 見て もらう。
 *
 * ほね(画と絵の対応)
 *   1・2画目     … 左の 視力ひょう(めの ひょう)の わく(左の たて線と、上・右・下の ふち)
 *   3・4・5画目  … ひょう の 3だんの 文字の 列(うえ から 大・中・小)
 *   6〜8画目     … 右の お医者さんの 頭の あたり(診察の 光が あたる 目の まわり)
 *   9〜11画目    … お医者さんの どう と、のばした うで・あし の あたり
 *   (どれも「だいたい 同じ 場所・同じ むき」。人の 体は ゆがめない)
 *
 * ながれ
 *   視力ひょう が たつ → 目が ごろごろ する 子どもが あるいてきて いすに すわる(こまった 顔)
 *   → お医者さんが やってくる → 子どもが ひょう を 見る → ライトで 目を じっと 見て もらう
 *   → 「だいじょうぶ」と うなずく → 子どもは ほっと にっこり
 *   → ほね が ひかって、絵が うすくなり、字「眼」が のこる
 *
 * 人は Person。あるきは walk、すわるのは posture('sitChair')、いす は Chair。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Chair, LOOKS, mixLimb, mixPose, Person, personRig, posture, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '眼'

/** くぎり の時間(秒) */
const KID_WALK = 0.9
const KID_SIT = 2.5
const DOC_WALK = 2.9
const DOC_STOP = 4.0
const LOOK_CHART = 4.2
const LIGHT_ON = 5.0
const NOD = 6.3
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const KID_X = 64
const DOC_X = 92
const KID_HEIGHT = 44
const DOC_HEIGHT = 58

const BOARD = '#fbfaf3'
const BOARD_EDGE = '#8a95a3'
const LETTER = '#3a4350'
const COAT = '#f4f1ea'

type Pt = readonly [number, number]

/** 視力ひょう(めの ひょう)。わく が 1・2画目、3だん の 文字の 列 が 3・4・5画目 */
function EyeChart({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  const rows = span(t, 0.4, 0.9, easeOut)
  // ひょう の 文字 を 「見て」と いう あいず に、ようすを 見る あいだ やわらかく ひかる
  const glow = during(t, LOOK_CHART, NOD, 0.3) * 0.5
  return (
    <Layer scale={grow} origin={[27, GROUND]}>
      <path d="M17 86 L15 96 M37 86 L39 96" stroke={BOARD_EDGE} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="11" y="24" width="32" height="64" rx="2.4" fill={BOARD} stroke="#c9d2dc" strokeWidth="1" />
      <rect x="11" y="24" width="32" height="64" rx="2.4" fill="#ffe27a" opacity={glow} />
      <Bone char={CHAR} n={1} color={BOARD_EDGE} width={1.6} />
      <Bone char={CHAR} n={2} color={BOARD_EDGE} width={1.6} />
      <Layer opacity={rows}>
        <Bone char={CHAR} n={3} color={LETTER} width={4.4} />
        <Bone char={CHAR} n={4} color={LETTER} width={3} />
        <Bone char={CHAR} n={5} color={LETTER} width={1.8} />
      </Layer>
    </Layer>
  )
}

const SIT_POSE = posture('sitChair', 'left')

/** 子ども: 目を こすりながら あるいてきて、いすに すわる。ひょうを 見て、さいごに ほっと する */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 132, to: KID_X, start: KID_WALK, end: KID_SIT - 0.1, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const sit = span(t, KID_SIT, KID_SIT + 0.5, easeInOut)
  const rub = during(t, KID_WALK + 0.2, KID_SIT + 0.3, 0.25)
  const relief = t >= NOD + 0.2
  const rubArm: Limb = { swing: 140, bend: 130 }
  const walkPose = { ...walking.pose, leftArm: mixLimb(walking.pose.leftArm ?? { swing: 0, bend: 0 }, rubArm, rub) }
  const seated = mixPose(walkPose, SIT_POSE, sit)
  const face = relief ? 'joy' : t >= LIGHT_ON ? 'strain' : t >= LOOK_CHART ? 'normal' : 'worried'
  return {
    ...walking,
    y: GROUND,
    face,
    // ひょうを 見る(左を むく) → ライトの あいだは まっすぐ
    pose: t < KID_SIT ? walkPose : { ...seated, head: -2 * during(t, LOOK_CHART, LIGHT_ON, 0.2) },
    opacity: span(t, KID_WALK - 0.05, KID_WALK + 0.1),
  }
}

/** お医者さん: あるいてきて 子どもの まえに 立ち、ライトで 目を 見て、うなずく */
function doctorAt(t: number, eye: Pt): PersonProps & { readonly lightTip: Pt } {
  const walking = walk(t, { from: 140, to: DOC_X, start: DOC_WALK, end: DOC_STOP, build: 'adult', height: DOC_HEIGHT, armSwing: 14 })
  const reach = span(t, DOC_STOP + 0.3, LIGHT_ON, easeInOut) * (1 - span(t, NOD - 0.4, NOD, easeInOut))
  const target: Pt = [eye[0] + 6, eye[1] + 0.5]
  const restArm: Limb = { swing: 8, bend: 14 }
  // ライトを もつ 手 は むねの まえ(てまえの うで = 右)
  const rightArm: Limb = mixLimb(walking.pose.rightArm ?? restArm, { to: target }, reach)
  const nod = Math.max(0, Math.sin(span(t, NOD, NOD + 0.9) * Math.PI * 2)) * 8
  const lean = reach * 6
  return {
    ...walking,
    y: GROUND,
    look: { ...LOOKS.woman, top: COAT, glasses: true },
    face: t >= NOD ? 'smile' : 'normal',
    gazeY: 0.2,
    pose: t < DOC_STOP ? walking.pose : { rightArm, leftArm: { swing: 6, bend: 12 }, torso: lean + nod * 0.4, head: 4 + reach * 4 + nod },
    tools: reach > 0.05 || (t >= DOC_STOP && t < NOD + 0.3) ? { right: { kind: 'stick', tip: [target[0] - 0.5, target[1]] } } : undefined,
    opacity: span(t, DOC_WALK - 0.05, DOC_WALK + 0.1),
    lightTip: target,
  }
}

/** ライト の ひかり。目の まえ で ぽっと ひかる */
function LightBeam({ t, at }: { readonly t: number; readonly at: Pt }) {
  const show = during(t, LIGHT_ON, NOD - 0.2, 0.25)
  if (show <= 0) return null
  const flick = 1 + wave(t, 0.5) * 0.08
  return (
    <g opacity={show}>
      <circle cx={at[0] - 1.5} cy={at[1]} r={4.2 * flick} fill="#fff4b0" opacity="0.55" />
      <circle cx={at[0] - 1.5} cy={at[1]} r={2 * flick} fill="#ffffff" />
    </g>
  )
}

/** まどの そと の 小鳥(にぎやかし)。ひょうの うえ を よこぎる */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.2, 4.2)
  if (p <= 0 || p >= 1) return null
  return (
    <g transform={`translate(${-8 + p * 130} ${14 - Math.sin(p * Math.PI) * 5 + wave(t, 0.4) * 1})`}>
      <ellipse cx="0" cy="0" rx="2.6" ry="1.6" fill="#7aa6d8" />
      <path d={`M-0.5 0 Q1 ${-3 + wave(t, 0.25) * 2.4} 2.6 -0.6`} fill="none" stroke="#5d88bd" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="2.4" cy="-0.3" r="0.4" fill="#222" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const eye: Pt = [head[0] - rig.body.headR * rig.scale * 0.7, head[1]]
  const doc = doctorAt(t, eye)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const chairPop = span(t, 0.5, 0.9, backOut)
  const chairProps = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left', pose: SIT_POSE } as const
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 22]} tufts={[4, 100]} />
        <Songbird t={t} />
        <EyeChart t={t} />
        <Layer scale={chairPop} origin={[KID_X, GROUND]}>
          <Chair {...chairProps} />
        </Layer>
        <Person {...kid} />
        <Sweat t={t} x={head[0] + 5} y={head[1] - 6} show={during(t, KID_WALK + 0.3, KID_SIT, 0.2)} />
        <Person {...doc} />
        <LightBeam t={t} at={eye} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '目の ひょう が たつ', sound: 'pop' },
    { at: KID_WALK, label: '目が ごろごろ する 子が やってくる' },
    { at: DOC_WALK, label: '目の お医者さんが きて、ひょう を 見る' },
    { at: LIGHT_ON, label: 'ライトで 目を じっと 見て もらう', sound: 'pop' },
    { at: NOD, label: 'だいじょうぶ! ほっと にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '眼 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
