/*
 * 忠(ちゅう): 犬の ポチが、まいにち げんかんで 大すきな人を まつ。こころの まんなかには いつも その人。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … 家の 大きな まど の わく(中 の 「口」)
 *   4画目(丨)  … まど の まんなか を つらぬく 木の はしら(さきに ランタン)
 *   5・6・7・8画目 … 心。ポチが すわって まつ 足もと の あたり(さいごに 字の 心が かさなる)
 *                  すわった ポチ の あたまの 上に「ハートの なかの 大すきな人」を うかべる
 *
 * ながれ
 *   げんかんの まえで ポチが ひとり、ぺたんと すわって まつ(ハートの なかに 大すきな人)
 *   → 日が くれて、まど に あかり。かなしそうに 耳 が たれる
 *   → 道の むこうから つかれた人が かえってくる → ポチ「あっ!」 耳が ぴん、かけだす
 *   → 人は ひざを ついて 頭を なでる。ポチは しっぽを ふって 大よろこび(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「忠」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixColor, mixPose, mixLimb, Notice, PALETTE, Person, personRig, posture, Sigh, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '忠'

/** くぎり の時間(秒) */
const DOG_IN = 0.8
/** 大すきな人 を おもう(ハート が うかぶ) */
const THINK = 1.2
/** 日が くれて、耳が たれる */
const SAD = 2.4
/** 人が あるいて 出てくる */
const WALK = 3.4
const WALK_END = 5.4
/** ポチ が 気づく */
const NOTICE = 4.5
/** ポチ が たちあがって かけだす */
const RUN = 4.9
const ARRIVE = 5.7
/** 人が ひざを つく */
const KNEEL = 5.4
const PAT = 6.2
const INK = 8.0
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
/** ポチ が まつ ばしょ(げんかん の まえ) と 出あう ばしょ */
const DOG_WAIT_X = 74
const DOG_MEET_X = 50
const DOG_SIZE = 0.85
/** 人 が とまる ところ(ひざ を つく) */
const MASTER_X = 28

const DOG = '#d9a05b'
const DOG_DARK = '#b57a35'
const DOG_CREAM = '#f8e6c4'
const NOSE = '#3e2c22'
const TONGUE = '#f08a9a'

/** 夕方 に むかって いろ を かえる(0 = 昼, 1 = 夕方) */
const eveningAt = (t: number) => mix(t, 0.5, 4.8, 0, 1)

/** 家の まえ。かべ・やね・げんかん の とびら・まど の わく と はしら */
function House({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, easeOut)
  const eve = eveningAt(t)
  const lit = span(t, SAD - 0.4, SAD + 0.8)
  const wall = mixColor('#f6e2c0', '#ebbf92', eve)
  const glass = mixColor('#bfe3f6', '#ffd98a', Math.max(eve * 0.5, lit))
  return (
    <Layer opacity={grow}>
      {/* かべ・やね・じめん */}
      <rect x="0" y="12" width="109" height="84" fill={wall} />
      <rect x="0" y="0" width="109" height="13" fill={mixColor('#c0684a', '#9c4f3d', eve)} />
      <rect x="0" y="11" width="109" height="2.4" fill="#000000" opacity="0.12" />
      <rect x="0" y="91" width="109" height="5" fill="#b9a58a" opacity="0.8" />
      <rect x="0" y="96" width="109" height="13" fill={mixColor('#e6d7b8', '#d3b48a', eve)} />
      {/* げんかん の とびら(おとなが 通れる たかさ) */}
      <rect x="82" y="34" width="24" height="62" rx="2" fill="#7e4c2c" />
      <rect x="85" y="38" width="18" height="26" rx="1.5" fill={mixColor('#a8673c', '#c07a46', lit)} />
      <rect x="85" y="68" width="18" height="24" rx="1.5" fill="#a8673c" />
      <circle cx="87.4" cy="66" r="1.3" fill="#f2c94c" />
      {/* げんかん マット */}
      <rect x="60" y="95.6" width="30" height="3.6" rx="1.4" fill="#d1604f" />
      {/* まど: 1〜3画目 の わく と 4画目 の はしら。ガラス は 夕方に あかるく */}
      <polygon points="27,30.5 80,26.5 82,36 79.5,47 31.5,50.5" fill={glass} />
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={3.4} />
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.4} />
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.4} />
      <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.4} />
      {/* はしら の さきの ランタン */}
      <circle cx="54.2" cy="68" r={9 * lit} fill="#ffe29a" opacity="0.5" />
      <path d="M54.2 61 v2" stroke={PALETTE.barkDark} strokeWidth="0.8" />
      <rect x="51.7" y="63" width="5" height="7" rx="1.4" fill={mixColor('#f2e4b8', '#ffd25a', lit)} stroke={PALETTE.barkDark} strokeWidth="0.8" />
    </Layer>
  )
}

interface DogProps {
  readonly x: number
  readonly sit: boolean
  /** あしの ふり(0 = とまる) */
  readonly gait: number
  /** 耳: 0 = ぴん, 1 = ぺたん */
  readonly droop: number
  readonly wag: number
  readonly joy: boolean
  readonly lift: number
}

/** ポチ(左むき)。すわる と たつ の 2つの かっこう。足は 地面に つく */
function Dog({ x, sit, gait, droop, wag, joy, lift }: DogProps) {
  const earAngle = 18 + droop * 125
  const head = (hx: number, hy: number) => (
    <g transform={`translate(${hx} ${hy})`}>
      <circle r="4.6" fill={DOG} />
      <ellipse cx="-4.4" cy="1.5" rx="3.4" ry="2.3" fill={DOG_CREAM} />
      <circle cx="-7.4" cy="0.7" r="1.1" fill={NOSE} />
      <circle cx="-1.6" cy="-1" r="0.85" fill={NOSE} />
      {droop > 0.5 && !joy && <path d="M-3 -2.6 L-0.6 -2.2" stroke={NOSE} strokeWidth="0.5" strokeLinecap="round" />}
      {joy ? (
        <>
          <path d="M-7 3 Q-4.6 5.2 -2.4 3.2" fill={TONGUE} stroke={NOSE} strokeWidth="0.45" />
        </>
      ) : (
        <path d="M-6.4 3 Q-4.8 3.8 -3 3.2" fill="none" stroke={NOSE} strokeWidth="0.45" strokeLinecap="round" />
      )}
      <g transform={`translate(1 -3.4) rotate(${earAngle})`}>
        <path d="M-1.6 0 Q-1.2 -7 1.6 -1 Q1.8 0.6 0 0.9 Z" fill={DOG_DARK} />
      </g>
    </g>
  )
  const leg = (lx: number, angle: number, color: string) => (
    <g transform={`rotate(${angle} ${lx} -9)`}>
      <line x1={lx} y1="-9" x2={lx} y2="-1.4" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx={lx - 0.8} cy="-0.9" rx="2.2" ry="1" fill={color} />
    </g>
  )
  return (
    <g transform={`translate(${x} ${GROUND - lift}) scale(${DOG_SIZE})`}>
      <ellipse cx="0" cy={0.4 + lift / DOG_SIZE} rx="12" ry="1.6" fill="#000000" opacity="0.12" />
      {sit ? (
        <>
          {/* すわる: こし を おとして、まえ足 を のばす。しっぽ は 地面を はく */}
          <g transform={`rotate(${wag * 0.8} 7 -2)`}>
            <path d="M7 -2.4 Q13 -2.6 15 -5.4" fill="none" stroke={DOG} strokeWidth="2.6" strokeLinecap="round" />
          </g>
          <ellipse cx="4.5" cy="-5.4" rx="6.4" ry="5.2" fill={DOG} />
          <ellipse cx="-1.2" cy="-1.1" rx="4.4" ry="1.4" fill={DOG} />
          <ellipse cx="-1.5" cy="-12.5" rx="5.6" ry="9.2" fill={DOG} transform="rotate(-18 -1.5 -12.5)" />
          <ellipse cx="-3.4" cy="-10" rx="3" ry="6" fill={DOG_CREAM} transform="rotate(-18 -3.4 -10)" />
          <g stroke={DOG_DARK} strokeLinecap="round" strokeWidth="3">
            <line x1="-3" y1="-11" x2="-3" y2="-1.4" />
          </g>
          <line x1="-6.4" y1="-11" x2="-6.4" y2="-1.4" stroke={DOG} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="-7.2" cy="-0.9" rx="2.2" ry="1" fill={DOG} />
          <ellipse cx="-3.8" cy="-0.9" rx="2.2" ry="1" fill={DOG_DARK} />
          {head(-7.4, -24)}
        </>
      ) : (
        <>
          {/* たつ: 4本足。しっぽ を ふる */}
          {leg(-4, Math.sin(gait + 2.6) * 38, DOG_DARK)}
          {leg(7, Math.sin(gait + 1.4) * 38, DOG_DARK)}
          <g transform={`rotate(${wag} 8.5 -13)`}>
            <path d="M8.5 -13 Q13 -14 13.4 -20" fill="none" stroke={DOG} strokeWidth="2.7" strokeLinecap="round" />
          </g>
          <ellipse cx="0" cy="-10.5" rx="9.8" ry="5.2" fill={DOG} />
          <ellipse cx="-1" cy="-8" rx="6.6" ry="2.2" fill={DOG_CREAM} />
          {leg(-6, Math.sin(gait) * 38, DOG)}
          {leg(5, Math.sin(gait + 1.2) * 38, DOG)}
          <line x1="-6.5" y1="-12" x2="-10.5" y2="-17" stroke={DOG} strokeWidth="6.5" strokeLinecap="round" />
          {head(-11.5, -18)}
        </>
      )}
    </g>
  )
}

/** ポチ の ようす を 時間で きめる */
function Pochi({ t }: SceneProps) {
  const enter = span(t, DOG_IN - 0.3, DOG_IN + 0.3)
  if (enter <= 0) return null
  const sit = t < RUN
  const run = span(t, RUN, ARRIVE, easeOut)
  const x = DOG_WAIT_X + (DOG_MEET_X - DOG_WAIT_X) * run
  const running = t >= RUN && t < ARRIVE
  const arrived = t >= ARRIVE
  // 耳: まつ あいだ は だんだん たれる。気づくと ぴん
  const droop = t < NOTICE ? span(t, THINK, SAD + 0.6) : 0
  const happy = arrived ? 1 : 0
  const wagSpeed = happy ? 0.28 : t < NOTICE ? 1.6 : 0.3
  const wagSize = happy ? 24 : t < NOTICE ? 5 : 16
  const wag = wave(t, wagSpeed) * wagSize
  const hop = arrived ? Math.abs(wave(t - ARRIVE, 0.5)) * 2.2 * during(t, ARRIVE, DONE - 1.0, 0.2) : running ? Math.abs(Math.sin((t - RUN) * 14)) * 1.6 : t >= NOTICE && t < RUN ? Math.sin(span(t, RUN - 0.25, RUN) * Math.PI) * 2 : 0
  return (
    <Layer opacity={enter}>
      <Dog x={x} sit={sit} gait={(t - RUN) * 14} droop={droop} wag={wag} joy={arrived} lift={hop} />
    </Layer>
  )
}

/** ポチ の 頭の 上の「大すきな人」。ハート の なかに 人が いる */
function Longing({ t }: SceneProps) {
  const appear = span(t, THINK, THINK + 0.5, backOut)
  const pop = span(t, NOTICE - 0.2, NOTICE + 0.35)
  if (appear <= 0 || pop >= 1) return null
  const cx = 60
  const cy = 50
  const size = Math.max(0, appear) * (1 + pop * 0.5) * (1 + wave(t, 1.4) * 0.03)
  return (
    <g opacity={1 - pop}>
      <circle cx="68" cy="73" r={1.2 * appear} fill="#ffffff" stroke={PALETTE.heart} strokeWidth="0.6" />
      <circle cx="66" cy="68" r={2 * appear} fill="#ffffff" stroke={PALETTE.heart} strokeWidth="0.6" />
      <g transform={`translate(${cx} ${cy}) scale(${size * 1.3})`}>
        <path d="M0 9 C-16 -2 -9 -14 0 -6 C9 -14 16 -2 0 9 Z" fill="#fff4f6" stroke={PALETTE.heart} strokeWidth="1" strokeLinejoin="round" />
      </g>
      <Layer scale={size} origin={[cx, cy]}>
        <Person x={cx} y={cy + 8} facing="front" build="adult" height={14} look={LOOKS.man} face="smile" />
      </Layer>
    </g>
  )
}

/** 人: 道の むこうから つかれて かえってくる → ひざを ついて 頭を なでる */
function Master({ t }: SceneProps) {
  if (t < WALK - 0.2) return null
  const w = walk(t, { from: -22, to: MASTER_X, start: WALK, end: WALK_END, build: 'adult', height: 58, armSwing: 16 })
  const kneel = span(t, KNEEL, KNEEL + 0.6, easeInOut)
  const tired = 1 - span(t, NOTICE + 0.2, KNEEL)
  const dogHead: readonly [number, number] = [DOG_MEET_X - 11.5 * DOG_SIZE, GROUND - 18 * DOG_SIZE]
  const patK = span(t, PAT - 0.4, PAT + 0.2, easeOut)
  const pat = wave(t, 0.5) * 1.2 * patK
  const hang = { swing: 3, bend: 8 }
  const leftArm = mixLimb(hang, { to: [dogHead[0] + 1, dogHead[1] - 5 + pat] }, patK)
  const walking: PersonPose = { ...w.pose, torso: 6 * tired, head: 8 * tired }
  const pose: PersonPose = t < KNEEL ? walking : { ...mixPose(walking, posture('kneel', 'right'), kneel), leftArm, torso: 4 * (1 - kneel) + 6 * kneel }
  const face = t < NOTICE + 0.4 ? 'sad' : t < PAT ? 'surprised' : 'joy'
  const head = personRig({ ...w, y: GROUND, pose }).world.head
  return (
    <>
      <Person {...w} y={GROUND} pose={pose} face={face} look={LOOKS.man} pack="rucksack" />
      <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, WALK + 0.2, NOTICE + 0.2, 0.2)} />
      <Sigh x={head[0] + 6} y={head[1] + 5} p={span(t, WALK + 0.8, WALK + 1.6, easeOut)} show={during(t, WALK + 0.8, WALK + 1.6, 0.2) * (t < NOTICE ? 1 : 0)} dir={1} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <House t={t} />
        <Longing t={t} />
        <Pochi t={t} />
        <Master t={t} />
        <Notice x={70} y={62} r={4} show={during(t, NOTICE + 0.15, RUN + 0.25, 0.12)} />
        <Hearts t={t} x={42} y={66} show={during(t, PAT, DONE - 1.0, 0.3)} />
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
    { at: 0, label: 'げんかん の まえ', sound: 'pop' },
    { at: THINK, label: 'ポチは 大すきな人を まっている', sound: 'pop' },
    { at: SAD, label: '日が くれて、耳が たれる' },
    { at: WALK, label: 'つかれた人が かえってくる' },
    { at: NOTICE, label: 'あっ! ポチが かけだす', sound: 'pop' },
    { at: PAT, label: 'なでてもらって 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '忠 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
