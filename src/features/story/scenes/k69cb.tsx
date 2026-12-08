/*
 * 構(かまえる): 木の えだを くみあわせて、もりに ひみつきちを かまえる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木)   … ひだりの 木。よこの えだ・みき・左右の えだ
 *   5〜14画目(冓)  … みぎに くみあがる ひみつきち。えだ(丸太)を たてよこに くみあわせた わく
 *                      たてばしら(6・7・10・12)、よこの はり(5・8・9・13・14)、まんなかの はこ形(11)
 *
 * ながれ
 *   木が そだつ → 女の子が あるいてきて「どこで あそぼう?」ときょろきょろ
 *   → 男の子も やってくる → 「はっ」と ひみつきちを おもいつく
 *   → 2人で えだを もちあげて、たてばしら → よこの はり の じゅんに くみあわせる
 *   → 葉っぱで かくして できあがり、2人で ばんざい → ほね が ひかって、絵が うすくなり、字「構」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, Notice, PALETTE, Person, Question, walk, LOOKS, mixLimb, type Expression } from '../sceneFigures'

const CHAR = '構'

/** くぎり の時間(秒) */
const GIRL_COME = 0.5
const IDEA = 2.9
/** えだ を くみはじめる */
const BUILD = 3.3
/** くみおわって よろこぶ */
const CHEER = 6.3
const INK = 7.5
const DONE = 10.4
const DURATION = 11

const GROUND = 96
const GIRL_X = 43
const BOY_X = 98
const KID_HEIGHT = 44

/** ひみつきち の えだ。画の番号 と、おちてくる じゅん(たてばしら が さき) */
const LOGS = [
  { n: 10, at: BUILD, width: 3.8 },
  { n: 6, at: BUILD + 0.3, width: 3.4 },
  { n: 7, at: BUILD + 0.6, width: 3.4 },
  { n: 12, at: BUILD + 0.9, width: 3.4 },
  { n: 14, at: BUILD + 1.2, width: 4 },
  { n: 11, at: BUILD + 1.5, width: 3.6 },
  { n: 13, at: BUILD + 1.8, width: 3.4 },
  { n: 9, at: BUILD + 2.1, width: 3.6 },
  { n: 8, at: BUILD + 2.4, width: 3.4 },
  { n: 5, at: BUILD + 2.7, width: 3.6 },
] as const

/** えだ が おちる たかさ */
const DROP = 46
const DROP_TIME = 0.45

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="30" cy="97.4" rx={18 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[30, 96]}>
        <path d="M22 97 Q28 91 27 83 L34 83 Q33 91 39 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7.5} />
      </Layer>
      <Layer scale={boughs} origin={[30, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5 : 4.4} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[30, 38]} rotate={sway * 0.6}>
        <circle cx="12.5" cy="73" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="14" cy="71" r="3.2" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={29} y={14} r={22} grow={span(t, 0.5, 1)} sway={sway} fruit />
    </>
  )
}

/** ひみつきち の えだ。2人が もちあげて、ぽん と おく */
function Hideout({ t }: SceneProps) {
  return (
    <>
      {LOGS.map((log) => {
        const p = span(t, log.at, log.at + DROP_TIME, easeOut)
        if (p <= 0) return null
        // ついた しゅんかん、ほんの すこし はずむ
        const land = Math.sin(span(t, log.at + DROP_TIME, log.at + DROP_TIME + 0.2) * Math.PI) * 1.2
        return (
          <Layer key={log.n} y={-(1 - p) * DROP + land} opacity={span(t, log.at, log.at + 0.12)}>
            <Bone char={CHAR} n={log.n} color={PALETTE.bark} width={log.width} />
            <Bone char={CHAR} n={log.n} color={PALETTE.barkDark} width={log.width * 0.28} opacity={0.55} />
          </Layer>
        )
      })}
      {/* 葉っぱで かくす(ひみつ) */}
      <Layer scale={span(t, CHEER - 0.3, CHEER + 0.3, backOut)} origin={[68, 20]}>
        {[
          [49, 18.5, 3.6],
          [63, 17.5, 4.2],
          [80, 16.5, 4],
          [90, 18, 3.2],
        ].map(([x, y, r]) => (
          <g key={x}>
            <circle cx={x} cy={y} r={r} fill={PALETTE.leafDark} />
            <circle cx={x - 0.8} cy={y - 1} r={r * 0.7} fill={PALETTE.leaf} />
          </g>
        ))}
      </Layer>
    </>
  )
}

/** 2人の ひみつ きち づくり。えだを もちあげている あいだ、うで を 上へ */
function Kids({ t }: SceneProps) {
  const girlWalk = walk(t, { from: -14, to: GIRL_X, start: GIRL_COME, end: 1.8, build: 'child', height: KID_HEIGHT })
  const boyWalk = walk(t, { from: 124, to: BOY_X, start: 1.0, end: 2.2, build: 'child', height: KID_HEIGHT })
  const lifting = during(t, BUILD - 0.2, CHEER, 0.25)
  const cheer = span(t, CHEER, CHEER + 0.35, easeOut)
  const hop = Math.abs(wave(t - CHEER, 0.55)) * 2.6 * during(t, CHEER, INK + 0.2, 0.15)
  const heave = wave(t, 0.6) * 6

  const girlFace: Expression = t < IDEA - 0.9 ? 'normal' : t < IDEA ? 'worried' : t < IDEA + 0.35 ? 'surprised' : t < BUILD + 0.2 ? 'smile' : t < CHEER ? 'strain' : 'joy'
  const boyFace: Expression = t < 2.2 ? 'normal' : t < BUILD + 0.2 ? 'smile' : t < CHEER ? 'strain' : 'joy'

  // えだ を もちあげる うで(ぐっと 上へ)と、ばんざい
  const lift = (side: number) => ({ swing: 148 + heave * side * lifting, bend: 8 })
  const banzai = { swing: 160, bend: 12 }
  const arm = (side: number) => mixLimb(mixLimb({ swing: 4, bend: 8 }, lift(side), lifting), banzai, cheer)

  const girlPose = t < 1.8 ? girlWalk.pose : { rightArm: arm(1), leftArm: arm(-1), head: t < IDEA ? 6 : -4 }
  const boyPose = t < 2.2 ? boyWalk.pose : { rightArm: arm(-1), leftArm: arm(1), head: -4 }
  // きょろきょろ(男の子が くるまで)
  return (
    <>
      <Person {...girlWalk} y={GROUND} look={LOOKS.girl} face={girlFace} lift={hop} pose={girlPose} />
      {t > 1.0 && <Person {...boyWalk} y={GROUND} look={LOOKS.boy} face={boyFace} lift={hop} pose={boyPose} />}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 10]} tufts={[8, 56, 76, 104]} />
        <Tree t={t} />
        <Hideout t={t} />
        <Kids t={t} />
        <Question x={GIRL_X + 8} y={44} show={during(t, 1.9, IDEA, 0.2)} t={t} size={8} />
        <Notice x={GIRL_X + 8} y={46} r={5} show={during(t, IDEA, IDEA + 0.5, 0.1)} dir={1} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: GIRL_COME, label: '子どもたちが あつまる' },
    { at: IDEA, label: '「ひみつきち、つくろう!」', sound: 'pop' },
    { at: BUILD, label: 'えだを くみあわせる', sound: 'pop' },
    { at: CHEER, label: 'ひみつきちが できた!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '構 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
