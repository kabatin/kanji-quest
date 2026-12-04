/*
 * 商(あきなう): お店の まど口に 立って、「いらっしゃい」と よぶ。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … 店の やねの 上に 立つ、のぼりの さお
 *   2画目(一)    … 店の ひさし(日よけ)の ふち
 *   3・4画目     … ひさしを ささえる 2本の うでぎ(ななめの ささえ)
 *   5画目(丨)    … まど口の 左の はしら
 *   6画目        … まど口の 上の よこ木 と 右の はしら
 *   7画目(ノ)    … 左の のれんの ななめの すそ
 *   8画目        … 右の のれんの すそ
 *   9〜11画目(口) … カウンターの 前に かざった、しょうひんの 絵の いた(りんご)
 *
 * ながれ
 *   店が できる(のぼり・ひさし・まど口)
 *   → 店の ひとが カウンターの 中から かおを 出す。道に だれも いなくて、ちょっと しょんぼり
 *   → 両手を 口に あてて、いっぱいに すって「いらっしゃーい!」と よぶ(声の わっか が ひろがる)
 *   → 男の子が 声に ひかれて やってくる。店の ひとも 男の子も にっこり
 *   → ほね が ひかって、絵が うすくなり、字「商」が のこる
 *
 * 人は Person。男の子の あるきは walk。店の ひとは 正面で、うで は { to, depth } で まえ へ。
 * のぼり・ひさし・のれん・いた は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '商'

const WALL = '#f6e7c8'
const INSIDE = '#8a5a3a'
const COUNTER = '#c58b52'
const COUNTER_TOP = '#d9a46a'
const AWNING_RED = '#e5574b'
const AWNING_WHITE = '#fff6e6'
const NOREN = '#3f6fb0'
const APPLE = '#e5463b'
const BOARD = '#fff3d6'

/** くぎり の時間(秒) */
const POP = 1.1
const SIGH = 1.7
const INHALE = 3.1
const CALL = 3.6
const BOY_FROM = 4.0
const BOY_TO = 5.9
const GLAD = 6.0
const INK = 6.7
const DONE = 9.7
const DURATION = 10.4

const GROUND = 97
/** 店の ひと(正面)。カウンターの 中に 立つ */
const KEEPER_X = 50
const KEEPER_HEIGHT = 46
/** カウンターの 上の面 の たかさ(ここから 下は 体が かくれる) */
const COUNTER_Y = 68
/** 声の でどころ(口の すこし 前) */
const REACH = 8

type Pt = readonly [number, number]

/** 店の ひと。はじめ カウンターの かげ、ぽん と 出て、しょんぼり → 両手を 口に あてて よぶ */
function keeperAt(t: number): PersonProps {
  const rise = span(t, 0.7, POP + 0.3, backOut)
  const base: PersonProps = { x: KEEPER_X, y: GROUND + (1 - rise) * 26, build: 'adult', height: KEEPER_HEIGHT, facing: 'front', look: LOOKS.man }
  const head = personRig(base).world.head
  const hang: Limb = { swing: 8, bend: 10 }
  // 口の よこ へ 両手(正面 なので、手は 体の まえ へ のばす)
  const cheekR: Limb = { to: [head[0] - 4.6, head[1] + 3.2], depth: REACH }
  const cheekL: Limb = { to: [head[0] + 4.6, head[1] + 3.2], depth: REACH }
  const raise = span(t, INHALE, INHALE + 0.4, easeInOut)
  const lower = span(t, BOY_FROM + 0.6, BOY_FROM + 1.1, easeInOut)
  const up = raise * (1 - lower)
  // よぶ ときは 上体を 少しそらし、よんだ あとは ぺこっと おじぎ
  const shout = during(t, CALL, CALL + 0.9, 0.2)
  const look = t < CALL ? mix(t, SIGH, SIGH + 0.6, 0, 1) * (1 - span(t, INHALE - 0.3, INHALE)) : 0
  const face = t < SIGH ? 'normal' : t < INHALE ? 'worried' : t < BOY_FROM + 0.3 ? 'joy' : t < BOY_TO ? 'surprised' : 'joy'
  return {
    ...base,
    face,
    // 道を きょろきょろ みる(だれも こない)。男の子が 来たら そちらへ
    gaze: t < INHALE ? Math.sin(t * 3.2) * 0.8 * look : mix(t, BOY_FROM, BOY_TO, 0, 1),
    gazeY: 0,
    pose: {
      leftArm: mixLimb(hang, cheekL, up),
      rightArm: mixLimb(hang, cheekR, up),
      torso: -2 * shout + (t > BOY_TO + 0.2 ? 3 * span(t, BOY_TO + 0.2, BOY_TO + 0.5) : 0),
      head: -3 * shout + (t < INHALE ? 5 * look : 0),
    },
  }
}

/** 男の子。右の 道から あるいてきて、まど口の 前で とまる。よろこんで ぴょん */
function boyAt(t: number): PersonProps {
  const w = walk(t, { from: 140, to: 97, start: BOY_FROM, end: BOY_TO, build: 'child', height: 40 })
  const hop = Math.abs(Math.sin(span(t, GLAD, GLAD + 0.9) * Math.PI * 2)) * 3 * (t > GLAD ? 1 : 0)
  return {
    ...w,
    y: 105,
    look: LOOKS.boy,
    face: t >= GLAD ? 'joy' : t >= BOY_TO - 0.7 ? 'smile' : 'surprised',
    lift: hop,
    // 立ちどまったら まど口(左上)を 見あげる
    pose: w.pose,
  }
}

/** 声の わっか。口から 外へ、うすく ひろがる(文字は つかわない) */
function Voice({ t, at }: { readonly t: number; readonly at: Pt }) {
  return (
    <>
      {[0, 0.28, 0.56].map((delay) => {
        const p = span(t, CALL + delay, CALL + delay + 0.8, easeOut)
        if (p <= 0 || p >= 1) return null
        const r = 3 + p * 14
        return <path key={delay} d={`M${at[0] + r * 0.5} ${at[1] - r * 0.85} A${r} ${r} 0 0 1 ${at[0] + r * 0.5} ${at[1] + r * 0.85}`} fill="none" stroke="#f2a93b" strokeWidth={1.4 * (1 - p * 0.5)} strokeLinecap="round" opacity={1 - p} />
      })}
    </>
  )
}

/** 店 ぜんたい。下から たちあがり、ひさしが おりてくる */
function Shop({ t }: SceneProps) {
  const posts = span(t, 0, 0.5, backOut)
  const roof = span(t, 0.25, 0.75, backOut)
  const flag = span(t, 0.5, 1.0, backOut)
  const flap = wave(t, 1.1) * 1.4
  return (
    <>
      <ellipse cx="55" cy="98.4" rx={36 * posts} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={posts} origin={[55, GROUND]}>
        {/* かべ と まど口の 中(くらい 店の 中) */}
        <rect x="16" y="26" width="78" height="71" rx="1.5" fill={WALL} />
        <rect x="24" y="47" width="63" height="50" fill={INSIDE} />
        <rect x="24" y="47" width="63" height="12" fill="#6d4228" opacity="0.5" />
      </Layer>
      {/* のぼり: 1画目の さおの てっぺんで はたはた ゆれる */}
      <Layer scale={flag} origin={[54, 24]}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={1.8} />
        <path d={`M54.6 12.6 L${64 + flap} ${15.2 + flap * 0.3} L54.6 19 Z`} fill={AWNING_RED} />
      </Layer>
      {/* ひさし(2画目が ふち)と うでぎ(3・4画目) */}
      <Layer scaleY={roof} origin={[55, 24]} opacity={span(t, 0.25, 0.4)}>
        {/* 3・4画目: ひさしから ぶらさがる ひもと ちょうちん */}
        <Bone char={CHAR} n={3} color={PALETTE.barkDark} width={0.8} />
        <Bone char={CHAR} n={4} color={PALETTE.barkDark} width={0.8} />
        <Lantern x={43.3} y={44.4} />
        <Lantern x={64.4} y={43.2} />
        <path d="M13 28 L19 21 H91 L97 28 Z" fill={AWNING_RED} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${13 + i * 14} 28 L${19 + i * 12} 21 H${31 + i * 12} L${27 + i * 14} 28 Z`} fill={i % 2 === 0 ? AWNING_RED : AWNING_WHITE} />
        ))}
        <Bone char={CHAR} n={2} color={shadeRed} width={2.4} />
      </Layer>
    </>
  )
}
const shadeRed = '#c4423a'

/** ちょうちん(ひもの さき に ぶらさがる) */
function Lantern({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <>
      <rect x={x - 1.6} y={y - 0.6} width="3.2" height="1.2" rx="0.4" fill={PALETTE.barkDark} />
      <ellipse cx={x} cy={y + 2.2} rx="2.4" ry="2.7" fill={AWNING_RED} />
      <ellipse cx={x - 0.7} cy={y + 1.5} rx="0.8" ry="1.1" fill="#ff8f84" />
    </>
  )
}

/** カウンター・のれん・まど口の わく・しょうひんの いた(カウンターの まえ。人の てまえ) */
function Front({ t }: SceneProps) {
  const pop = span(t, 0.8, 1.2, backOut)
  const sway = wave(t, 2.4) * 0.5
  return (
    <>
      <Layer scale={pop} origin={[55, GROUND]}>
        {/* のれん: 左右の すそ が 7・8画目 */}
        <path d={`M25 47 H46 L31 67 H25 Z`} fill={NOREN} />
        <path d={`M62 47 H86 V62 Q86 63 85 63 H66 Q62 63 62 59 Z`} fill={NOREN} />
        <Bone char={CHAR} n={7} color="#e8eefc" width={1.3} opacity={0.9} />
        <Bone char={CHAR} n={8} color="#e8eefc" width={1.3} opacity={0.9} />
        {/* カウンター */}
        <rect x="24" y={COUNTER_Y} width="63" height={GROUND - COUNTER_Y} fill={COUNTER} />
        <rect x="23" y={COUNTER_Y - 1.5} width="65" height="3.4" rx="1" fill={COUNTER_TOP} />
        {/* しょうひんの いた(9〜11画目) */}
        <rect x="38.6" y="71.4" width="30" height="18.4" rx="1.6" fill={BOARD} />
        <circle cx="50" cy="82" r="5" fill={APPLE} />
        <circle cx="53.6" cy="81.6" r="4.2" fill="#f0695d" />
        <path d="M51.6 76.4 Q52.6 74.4 54.4 74.2" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.8" strokeLinecap="round" />
        <path d="M53 76 q2.4 -1.8 4 -0.4 q-1.8 1.8 -4 0.4 Z" fill={PALETTE.leaf} />
        <Bone char={CHAR} n={9} color={PALETTE.barkDark} width={1.6} />
        <Bone char={CHAR} n={10} color={PALETTE.barkDark} width={1.6} />
        <Bone char={CHAR} n={11} color={PALETTE.barkDark} width={1.6} />
        {/* まど口の はしら と よこ木(5・6画目) */}
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={2.6} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={2.6} />
      </Layer>
      <g transform={`translate(0 ${sway})`} />
    </>
  )
}

/** 道に とまる 小鳥(店の ひとが よんだ あと 、ぴょん と とびたつ) */
function Sparrow({ t }: SceneProps) {
  const fly = span(t, CALL + 0.15, CALL + 0.9, easeInOut)
  if (fly >= 1) return null
  const hop = fly > 0 ? 0 : Math.max(0, wave(t, 1.3)) * 0.9
  return <Bird x={12 - fly * 30} y={101 - fly * 40 - hop} t={t} flying={fly > 0} facing="left" color="#a8743f" dark="#7d5230" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const keeper = keeperAt(t)
  const boy = boyAt(t)
  const head = personRig(keeper).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={99} clouds={[[96, 14, 0.7]]} tufts={[4, 104]} />
        <Shop t={t} />
        <Person {...keeper} opacity={span(t, 0.7, 0.85)} />
        <Front t={t} />
        <Sigh x={head[0] + 6} y={head[1] + 2} p={span(t, SIGH, INHALE - 0.2, easeOut)} show={during(t, SIGH, INHALE - 0.2, 0.2)} />
        <Voice t={t} at={[head[0] + 4, head[1] + 3]} />
        <Sparrow t={t} />
        <Person {...boy} opacity={span(t, BOY_FROM - 0.05, BOY_FROM + 0.1)} />
        <Hearts t={t} x={boy.x ?? 97} y={boy.y - 48} show={during(t, GLAD, GLAD + 1.1, 0.2)} />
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
    { at: 0, label: 'お店が できる', sound: 'pop' },
    { at: POP, label: '店の ひとが かおを 出す。だれも いなくて しょんぼり' },
    { at: CALL, label: '「いらっしゃーい!」と よぶ', sound: 'pop' },
    { at: BOY_FROM, label: '男の子が やってくる' },
    { at: GLAD, label: 'みんな にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '商 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
