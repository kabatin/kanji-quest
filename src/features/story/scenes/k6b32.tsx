/*
 * 欲(ほしい): 谷の むこうの りんごを 見て、くちを あーん。ほしい!
 *
 * ほね(画と絵の対応)
 *   1・2画目(ハ)  … 山の 上の 木の えだ(りんごが ぶらさがる あたり)
 *   3・4画目(ハ)  … 山の 左の すそ と 右の すそ(「/」と「\」で 谷を つくる)
 *   5〜7画目(口)  … 山の ふもとの 谷の くち(いわで ふちどった ほらあな。水が わく)
 *   8・9画目      … 子の あたまの あたり(くちを あけた 顔)
 *   10・11画目    … 子の からだ と あし(10画目 は 左へ のびる 足)
 *   (子の まえに 谷、むこうに りんご。字の 右がわと 子は だいたい 同じ 場所)
 *
 * ながれ
 *   山と 丘が できる → 山の てっぺんの 木に りんごが ぽん と みのる
 *   → 子が 丘の 上を あるいてきて、りんごに 気づく(はっ)
 *   → くちを あーんと あけて じっと 見る(よだれ が たれる、おなか が ぐう)
 *   → 谷が あって とどかない。手を のばして、つま先で ぴょん、ぴょん「ほしい!」
 *   → ほね が ひかって、絵が うすくなり、字「欲」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '欲'

/** くぎり の時間(秒) */
const MOUNTAIN = 0.9
const APPLE = 1.0
const COME = 1.5
const STOP = 3.3
/** 「はっ」と 気づく */
const NOTICE = 3.4
/** くちを あーん */
const AAN = 4.2
/** 手を のばして ぴょんぴょん */
const REACH = 5.2
const INK = 7.3
const DONE = 10.4
const DURATION = 11

const GROUND = 76
/** 子が とまる x(こし)。丘の 上 */
const KID_X = 82
const KID_HEIGHT = 44
/** りんごの 場所(山の 木の 右がわ。子から 見て 左ななめ上) */
const APPLE_AT: readonly [number, number] = [43.5, 29.5]

const ROCK = PALETTE.rock
const ROCK_DARK = PALETTE.rockDark
const ROCK_LIGHT = PALETTE.rockLight
const APPLE_RED = '#e8453c'
const APPLE_DARK = '#c92f2a'
const SOIL = '#c49a6c'
const GRASS = '#8fd07f'

/** 山(左)・丘(右)・谷の くち。山 は ぽん と せりあがる */
function Land({ t }: SceneProps) {
  const rise = span(t, 0, MOUNTAIN, backOut)
  const spring = span(t, MOUNTAIN - 0.3, MOUNTAIN + 0.5, easeOut)
  return (
    <>
      {/* むこうの 丘(右)。てまえに 子が たつ */}
      <rect x="0" y="94" width="109" height="8" fill={GRASS} />
      <Layer scaleY={Math.max(0.01, span(t, 0, 0.7, backOut))} origin={[80, 100]}>
        <path d="M109 101 L109 76 L68 76 Q62 77 61 88 L60 101 Z" fill={SOIL} />
        <path d="M109 76 L68 76 Q62 77 61 85 L109 85 Z" fill={GRASS} />
      </Layer>
      {/* 山(左)。てっぺん(34, 38) から 左右へ すそが ひろがる */}
      <Layer scaleY={Math.max(0.01, rise)} origin={[30, 100]}>
        <path d="M-2 101 L-2 76 Q4 71 10 64 Q22 52 34 38 Q40 45 48 55 Q54 64 54 80 L52 101 Z" fill={ROCK} />
        {/* ひかげ(右がわ) */}
        <path d="M34 38 Q40 45 48 55 Q54 64 54 80 L52 101 L36 101 Q35 70 34 38 Z" fill={ROCK_DARK} />
        {/* てっぺんの 草 */}
        <path d="M25 44.5 Q34 36 43.5 45 Q34 42.5 25 44.5 Z" fill={PALETTE.leaf} />
        <path d="M6 70 q3 -1 5 1 M12 88 q4 -1 6 1 M44 62 q2 2 1 4" fill="none" stroke={ROCK_LIGHT} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer opacity={span(t, MOUNTAIN - 0.2, MOUNTAIN + 0.3)}>
        <Spring t={t} grow={spring} />
      </Layer>
    </>
  )
}

/** 谷の くち: ふもとの ほらあな。いわの ふち(5〜7画目)から 水が わいて ながれ出る */
function Spring({ t, grow }: { readonly t: number; readonly grow: number }) {
  return (
    <>
      <rect x="19.5" y="66" width="26" height="22" rx="4" fill="#4b3d44" />
      <rect x="19.5" y="80" width="26" height="8" rx="3" fill={PALETTE.waterDark} opacity="0.85" />
      <Bone char={CHAR} n={5} color={ROCK_LIGHT} width={3} />
      <Bone char={CHAR} n={6} color={ROCK_LIGHT} width={3} />
      <Bone char={CHAR} n={7} color={ROCK_LIGHT} width={3} />
      {/* ながれ出る 水 */}
      <path d="M36 88 Q40 93 47 94.5 Q52 95.5 57 96.5 L57 99 Q48 99 41 97 Q36 95 33 90 Z" fill={PALETTE.water} opacity={grow} />
      <path d={`M${40 + wave(t, 1.4) * 1.5} 94 l3 0.6 M${48 - wave(t, 1.4) * 1.5} 97 l3 0.4`} stroke={PALETTE.waterLight} strokeWidth="0.9" strokeLinecap="round" fill="none" opacity={grow} />
    </>
  )
}

/** 山の てっぺんの 木。りんごが ぽん と みのる */
function AppleTree({ t }: SceneProps) {
  const grow = span(t, 0.5, 1.2, backOut)
  const sway = wave(t, 3.2) * 0.9
  const pop = Math.max(0, span(t, APPLE, APPLE + 0.5, backOut))
  const swing = wave(t, 1.3) * 3.5 * pop
  const shine = (Math.sin(t * 5) + 1) / 2
  return (
    <>
      <Layer scale={Math.max(0.01, grow)} origin={[34, 42]}>
        <path d="M31.8 43 Q33.4 40 33 30 L36 30 Q35.6 40 37.2 43 Z" fill={PALETTE.bark} />
        <Layer rotate={sway * 0.7} origin={[34, 30]}>
          <circle cx="34" cy="19" r="10" fill={PALETTE.leafDark} />
          <circle cx="27.5" cy="23" r="6.8" fill={PALETTE.leafDark} />
          <circle cx="41" cy="23" r="6.8" fill={PALETTE.leafDark} />
          <circle cx="32" cy="16.5" r="6.6" fill={PALETTE.leaf} />
          <circle cx="38.5" cy="21" r="4.4" fill={PALETTE.leaf} />
          <circle cx="27" cy="21" r="3.6" fill={PALETTE.leafLight} />
        </Layer>
      </Layer>
      {/* りんご: えだ から ぶらさがって ゆらゆら。ぴかっと ひかる */}
      <Layer rotate={swing} origin={[APPLE_AT[0], APPLE_AT[1] - 5.2]} scale={pop}>
        <path d={`M${APPLE_AT[0]} ${APPLE_AT[1] - 5.2} v2.6`} stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" />
        <circle cx={APPLE_AT[0] - 1.5} cy={APPLE_AT[1] + 0.4} r="3.3" fill={APPLE_RED} />
        <circle cx={APPLE_AT[0] + 1.5} cy={APPLE_AT[1] + 0.4} r="3.3" fill={APPLE_RED} />
        <circle cx={APPLE_AT[0] + 2} cy={APPLE_AT[1] + 1.2} r="2.3" fill={APPLE_DARK} opacity="0.55" />
        <path d={`M${APPLE_AT[0]} ${APPLE_AT[1] - 2.4} q3 -3.2 5 -1.4 q-2 2.4 -5 1.4 Z`} fill={PALETTE.leaf} />
        <ellipse cx={APPLE_AT[0] - 2.2} cy={APPLE_AT[1] - 0.8} rx="0.9" ry="1.5" fill="#ffffff" opacity={0.6 + 0.3 * shine} />
      </Layer>
      <AppleShine t={t} />
    </>
  )
}

/** りんごの まわりの きらきら。子が 見つめている ことを 目立たせる */
function AppleShine({ t }: SceneProps) {
  const show = during(t, APPLE + 0.4, INK - 0.1, 0.3)
  if (show <= 0) return null
  const [x, y] = APPLE_AT
  const p = (t * 1.6) % 1
  return (
    <g opacity={show * (0.5 + 0.5 * Math.sin(p * Math.PI))} stroke="#ffe27a" strokeWidth="0.9" strokeLinecap="round">
      <path d={`M${x - 6} ${y - 6} l-1.6 -1.6 M${x + 6.2} ${y - 5} l1.6 -1.6 M${x + 6.6} ${y + 5} l1.6 1.6`} />
    </g>
  )
}

/** 子の ようす。あるく → 気づく → あーん → のびあがる */
function kidAt(t: number) {
  const w = walk(t, { from: 126, to: KID_X, start: COME, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  const notice = span(t, NOTICE, NOTICE + 0.25, easeOut)
  const reach = span(t, REACH, REACH + 0.7, easeInOut)
  // ぴょん ぴょん: つまさきで のびあがる(とどかない)
  const hop = Math.abs(wave(t - REACH - 0.7, 0.9)) * 2.6 * during(t, REACH + 0.7, INK - 0.4, 0.15)
  const hang = { swing: 4, bend: 10 }
  const walking = t < STOP
  const pose: PersonPose = walking
    ? { ...w.pose, head: 3 }
    : {
        // この子は ひだりを むく ので、てまえの うでは みぎうで
        rightArm: mixLimb(hang, { to: [APPLE_AT[0] + 4, APPLE_AT[1] + 4] }, reach),
        leftArm: mixLimb(hang, { swing: 28, bend: 30 }, reach),
        torso: 5 * reach,
        head: -14 * notice - 4 * reach,
      }
  const face: Expression = t < NOTICE ? 'normal' : t < AAN ? 'surprised' : 'joy'
  return { ...w, y: GROUND, pose, face, lift: hop, lean: 6 * reach, build: 'child' as const, height: KID_HEIGHT, look: LOOKS.boy, facing: 'left' as const }
}

/** よだれ と おなかの ぐう。くちの あたり から ぽとん */
function Drool({ t, mouth }: { readonly t: number; readonly mouth: readonly [number, number] }) {
  const show = during(t, AAN + 0.2, INK - 0.3, 0.2)
  if (show <= 0) return null
  const p = ((t - AAN) * 0.9) % 1
  return (
    <g opacity={show}>
      <path d={`M${mouth[0]} ${mouth[1] + 0.5} q-0.2 ${3 * p + 1} 0 ${3 * p + 2}`} stroke={PALETTE.water} strokeWidth="1" strokeLinecap="round" fill="none" />
      <path d="M0 -1.5 Q1.3 0.4 0 1.3 Q-1.3 0.4 0 -1.5 Z" fill={PALETTE.water} transform={`translate(${mouth[0]} ${mouth[1] + 5 + p * 9})`} opacity={1 - p * 0.8} />
    </g>
  )
}

/** 空を ゆっくり とおる 雲(にぎやかし) */
function Cloudlet({ t }: SceneProps) {
  const x = 120 - ((t * 3.2) % 150)
  return (
    <g opacity="0.9">
      <ellipse cx={x} cy="10" rx="9" ry="3.4" fill="#ffffff" />
      <ellipse cx={x - 4} cy="8.2" rx="5" ry="3.2" fill="#ffffff" />
      <ellipse cx={x + 3.6} cy="8.6" rx="4.4" ry="2.8" fill="#ffffff" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // 左むき の くち は あたまの まんなか から 左 ななめ下
  const mouth: readonly [number, number] = [head[0] - headR * 0.78, head[1] + headR * 0.42]
  const growl = during(t, AAN + 0.3, REACH + 1.5, 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Cloudlet t={t} />
        <Land t={t} />
        <AppleTree t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.2)}>
          <Person {...kid} />
          <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.7, 0.1)} dir={-1} />
          <Drool t={t} mouth={mouth} />
          {/* おなかが ぐう: こしの よこの ちいさな ゆれ線 */}
          <g opacity={growl * (0.6 + 0.4 * Math.abs(wave(t, 0.5)))} stroke={PALETTE.notice} strokeWidth="0.9" strokeLinecap="round" fill="none">
            <path d={`M${kid.x + 8} ${GROUND - 18} q2 -1.4 0 -2.8 M${kid.x + 11} ${GROUND - 19} q2.4 -1.8 0 -3.6`} />
          </g>
          <Hearts t={t} x={head[0] - 3} y={head[1] - headR - 4} show={during(t, REACH + 0.2, INK - 0.2, 0.3)} />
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
    { at: 0, label: '山と 丘が できる', sound: 'pop' },
    { at: APPLE, label: '山の 木に りんごが みのる', sound: 'pop' },
    { at: COME, label: '子が 丘を あるいてくる' },
    { at: NOTICE, label: 'りんごに 気づく', sound: 'pop' },
    { at: AAN, label: 'くちを あーん。よだれ が たれる' },
    { at: REACH, label: '谷の むこう。とどかない ほしい!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '欲 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
