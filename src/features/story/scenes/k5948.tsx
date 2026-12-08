/*
 * 奈(な): 奈良の 鹿が、神さまの 台に ぺこり。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 鹿の せなか(よこに ながい せなかの 線)
 *   2画目(ノ)    … 鹿の くび(かたから あたまへ、ななめ下に のびる。おじぎの とき ひくくなる)
 *   3画目(＼)    … 鹿の おしり から うしろ あしへ つづく なだらかな 線
 *   4画目(一)    … 台の 上の おそなえの おぼん(おもちと みかんが のる)
 *   5画目(一)    … 台の 天板(よこに ながい 板)
 *   6画目(丨)    … 台の まんなかの 足(おぼんを ささえる 柱 が そのまま 下へ)
 *   7・8画目     … 台の 左右に ひらいた 足
 *   (大 = おおきな 鹿、示 = かみさまの 台。鹿の 姿は 字と だいたい 同じ ばしょ・同じ むき)
 *
 * ながれ
 *   のはらに 台が たちあがる → 大きな 鹿が 右から のそのそ あるいてくる
 *   → おぼんが ぽわっと ひかり、鹿が「はっ」と 気づく
 *   → 目を とじて、あたまを ふかく ぺこり(おじぎ)→ しずかに 顔を あげる
 *   → ひかりの つぶが ふわっと のぼり、鹿は にっこり(ハートが ふわふわ)
 *   → ほね が ひかって、絵が うすくなり、字「奈」が のこる
 *
 * 鹿は 部品に まだ 無いので、この場面の 中で 小さな 関数に して 描く(あるき は 足あと の きょり から 足を ふる)。
 * 台の 足と 天板は、本来 その形の ものなので Bone で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, Notice, PALETTE } from '../sceneFigures'

const CHAR = '奈'

/** くぎり の時間(秒) */
const ENTER_FROM = 0.9
const ENTER_TO = 3.1
const GLOW = 2.5
const NOTICE = 3.1
const BOW_DOWN = 3.9
const BOW_UP = 5.5
const JOY = 6.0
const INK = 6.8
const DONE = 10.0
const DURATION = 10.8

/* ───── 色 ───── */
const FUR = '#b9814b'
const FUR_DARK = '#9a6a3e'
const BELLY = '#ecd3a8'
const HOOF = '#4a3426'
const ANTLER = '#e3d2a8'
const WOOD_LIGHT = '#d9a96b'
const WOOD_MID = '#c18a52'
const WOOD_DARK = '#8c5b3c'
const MOCHI = '#fffaf0'
const MOCHI_SHADE = '#ecdfc9'
const MIKAN = '#f59b2e'
const GOLD = '#ffd24a'
const GLOW_COLOR = '#fff1b8'

/* ───── 場所 ───── */
/** 鹿が たつ 場所(台の うしろ。地面の y) */
const DEER_GROUND = 78
/** 鹿の どう の まんなか x(とまった とき)。せなか が 1画目 の y に のる */
const DEER_STOP_X = 71
const DEER_START_X = 142
/** 台の 地面 */
const ALTAR_GROUND = 97
/** 台の おぼん の まんなか(おそなえ と ひかり の ばしょ) */
const TRAY_C: readonly [number, number] = [58, 51]
/** 1歩 の 長さ(あるく ときの 足の ふり の しゅうき) */
const STRIDE = 15

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const f = (n: number): string => n.toFixed(2)

/* ───── 鹿 ───── */

/** 足 1本: つけね → ひざ(うしろ足は かかと) → あしさき。あしさき に ひづめ */
function Leg({ hip, foot, hind, far }: { readonly hip: Pt; readonly foot: Pt; readonly hind: boolean; readonly far: boolean }) {
  const knee: Pt = [(hip[0] + foot[0]) / 2 + (hind ? 1.8 : -1.4), hip[1] + (foot[1] - hip[1]) * 0.5]
  const upper = far ? FUR_DARK : FUR
  const lower = far ? '#86593a' : FUR_DARK
  return (
    <>
      <path d={`M${f(hip[0])} ${f(hip[1])} L${f(knee[0])} ${f(knee[1])}`} stroke={upper} strokeWidth="5.2" strokeLinecap="round" fill="none" />
      <path d={`M${f(knee[0])} ${f(knee[1])} L${f(foot[0])} ${f(foot[1] - 0.8)}`} stroke={lower} strokeWidth="3.1" strokeLinecap="round" fill="none" />
      <ellipse cx={foot[0]} cy={foot[1] - 0.4} rx="2" ry="1" fill={HOOF} />
    </>
  )
}

type Eyes = 'open' | 'wide' | 'closed' | 'happy'

/** 鹿の あたま(左むき。くびの つけね が 原点)。ぼうし の かわりに つの */
function DeerHead({ x, y, angle, eyes, ear }: { readonly x: number; readonly y: number; readonly angle: number; readonly eyes: Eyes; readonly ear: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(angle)})`}>
      {/* つの(あたまの うしろ から ななめ上。おじぎ すると まえへ たおれる) */}
      <path d="M-0.5 -3 Q1 -8 3.6 -13.5 M1.2 -7.2 L-2.4 -10.4 M2.6 -10.4 L5.8 -11.8" fill="none" stroke={ANTLER} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      {/* とおい がわの みみ */}
      <path d="M-1.4 -2.4 Q-0.6 -8.4 3.4 -7.4 Q3 -3.6 0.6 -1.6 Z" fill={FUR_DARK} transform={`rotate(${f(ear * 0.8 + 6)} -0.4 -2)`} />
      <ellipse cx="-3" cy="0" rx="5.6" ry="4.2" fill={FUR} />
      <ellipse cx="-8.6" cy="1.6" rx="3.8" ry="2.7" fill={FUR} />
      <ellipse cx="-8.2" cy="3.2" rx="3" ry="1.4" fill={BELLY} />
      <ellipse cx="-11.7" cy="1.1" rx="1" ry="0.8" fill={HOOF} />
      <ellipse cx="-5.8" cy="1.6" rx="1.5" ry="1" fill="#ff9d9d" opacity="0.55" />
      {/* てまえの みみ */}
      <path d="M-0.4 -2.8 Q0.6 -9.2 5 -7.8 Q4.4 -3.6 1.4 -1.4 Z" fill={FUR} transform={`rotate(${f(ear)} 0.2 -2)`} />
      <path d="M0.8 -3.6 Q1.6 -7 3.6 -6.6 Q3.2 -4.2 1.6 -3 Z" fill="#f0b9a4" transform={`rotate(${f(ear)} 0.2 -2)`} />
      <DeerEye eyes={eyes} />
      {eyes === 'happy' && <path d="M-10.3 3.6 q1.4 1 2.8 0" fill="none" stroke="#6b3a2c" strokeWidth="0.6" strokeLinecap="round" />}
    </g>
  )
}

/** 目(あたま の ざひょう の 中) */
function DeerEye({ eyes }: { readonly eyes: Eyes }) {
  if (eyes === 'closed') return <path d="M-5.2 -0.6 q1.5 1.5 3 0" fill="none" stroke={PALETTE.eye} strokeWidth="0.75" strokeLinecap="round" />
  if (eyes === 'happy') return <path d="M-5.2 0 q1.5 -1.8 3 0" fill="none" stroke={PALETTE.eye} strokeWidth="0.75" strokeLinecap="round" />
  const wide = eyes === 'wide'
  return (
    <>
      {wide && <circle cx="-3.7" cy="-0.6" r="1.7" fill="#ffffff" />}
      <circle cx="-3.7" cy="-0.6" r={wide ? 1.15 : 0.95} fill={PALETTE.eye} />
      <circle cx="-4" cy="-1" r="0.32" fill="#ffffff" />
    </>
  )
}

/** 鹿の 気もちを 目と みみ で。気づいた → はっ(目が 大きい)、おじぎ → 目を とじる、うれしい → にっこりの 目 */
function deerMood(t: number, bow: number): { readonly eyes: Eyes; readonly ear: number } {
  if (t >= JOY) return { eyes: 'happy', ear: -4 }
  if (bow > 0.45) return { eyes: 'closed', ear: 22 * bow }
  if (t >= NOTICE && t < NOTICE + 0.6) return { eyes: 'wide', ear: -8 }
  return { eyes: 'open', ear: 6 }
}

function Deer({ t }: SceneProps) {
  const walk = span(t, ENTER_FROM, ENTER_TO, easeOut)
  const cx = lerp(DEER_START_X, DEER_STOP_X, walk)
  // あるき は 進んだ きょり から 足の ふり を きめる(足が すべらない)。止まる まぎわ は ふりを 小さく
  const amt = t >= ENTER_FROM && t < ENTER_TO ? 1 - span(t, ENTER_TO - 0.5, ENTER_TO) : 0
  const phase = ((DEER_START_X - cx) / STRIDE) * Math.PI * 2
  // おじぎ: さがる → そのまま → あがる
  const bow = span(t, BOW_DOWN, BOW_DOWN + 0.55, easeInOut) * (1 - span(t, BOW_UP, BOW_UP + 0.6, easeInOut))
  // 気づいて、ひかる おぼんを ちらっと 見る(あたまが 少し さがる)
  const look = 0.22 * span(t, NOTICE, NOTICE + 0.4, easeOut) * (1 - span(t, BOW_UP, BOW_UP + 0.6))
  const q = Math.max(look, bow)
  const bob = Math.sin(phase * 2) * 2.2 * amt
  const neckTop = lerpPt([cx - 27, 17], [cx - 30, 40], q)
  const shoulder: Pt = [cx - 14, 33]
  const neckCtl = lerpPt([cx - 22, 22], [cx - 22, 30], q)
  const legAt = (hx: number, hind: boolean, far: boolean, shift: number): Pt => {
    const p = phase + shift
    const swing = Math.sin(p) * 5.5 * amt
    return [hx - swing + (far ? 3 : 0), DEER_GROUND - Math.max(0, Math.cos(p)) * 4 * amt - (hind ? 0 : 0)]
  }
  const hipFront = cx - 14
  const hipHind = cx + 14
  const mood = deerMood(t, bow)
  return (
    <>
      <ellipse cx={cx} cy={DEER_GROUND + 0.8} rx="22" ry="2.4" fill="#000000" opacity="0.12" />
      {/* とおい がわの 足 → 体 → てまえの 足 → くび → あたま */}
      <Leg hip={[hipFront + 3, 41]} foot={legAt(hipFront, false, true, Math.PI)} hind={false} far />
      <Leg hip={[hipHind + 3, 41]} foot={legAt(hipHind, true, true, 0)} hind far />
      <ellipse cx={cx + 20.5} cy="30.5" rx="2.1" ry="2.9" fill="#fffaf0" transform={`rotate(24 ${f(cx + 20.5)} 30.5)`} />
      <Layer y={bob * 0.25}>
        <ellipse cx={cx} cy="36" rx="20.5" ry="9.5" fill={FUR} />
        <ellipse cx={cx} cy="41.3" rx="17" ry="3.8" fill={BELLY} />
        {[[-7, 31], [-1, 29.6], [6, 30.4], [12, 33.6], [-12, 33], [2, 34]].map(([dx, y]) => (
          <circle key={`${dx}-${y}`} cx={cx + dx} cy={y} r="0.95" fill="#fff4dc" opacity="0.85" />
        ))}
      </Layer>
      <Leg hip={[hipFront, 41]} foot={legAt(hipFront, false, false, 0)} hind={false} far={false} />
      <Leg hip={[hipHind, 41]} foot={legAt(hipHind, true, false, Math.PI)} hind far={false} />
      <path d={`M${f(shoulder[0])} ${f(shoulder[1])} Q${f(neckCtl[0])} ${f(neckCtl[1])} ${f(neckTop[0])} ${f(neckTop[1] + 1)}`} fill="none" stroke={FUR} strokeWidth="8.4" strokeLinecap="round" />
      <path d={`M${f(shoulder[0] - 1)} ${f(shoulder[1] + 3)} Q${f(neckCtl[0])} ${f(neckCtl[1] + 3)} ${f(neckTop[0] + 1)} ${f(neckTop[1] + 4)}`} fill="none" stroke={BELLY} strokeWidth="2.6" strokeLinecap="round" opacity={1 - q * 0.6} />
      <DeerHead x={neckTop[0]} y={neckTop[1]} angle={lerp(10 + Math.sin(phase) * 3 * amt, -80, q)} eyes={mood.eyes} ear={mood.ear} />
      <Hearts t={t} x={neckTop[0] - 4} y={neckTop[1] - 15} show={during(t, JOY - 0.1, JOY + 1.2, 0.25)} />
      <Notice x={neckTop[0] - 3} y={neckTop[1] - 3} r={5} show={during(t, NOTICE, NOTICE + 0.55, 0.12)} />
    </>
  )
}

/* ───── 台(かみさまの おそなえの だい) ───── */

/** 台の ぜんぶ。足・天板・おぼん は 字の 画の 上に のる。おそなえは おぼんの 上 */
function Altar({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, backOut)
  const things = span(t, 0.7, 1.1, backOut)
  const sparkle = 1 + wave(t, 1.6) * 0.04
  return (
    <>
      <Layer scaleY={rise} scaleX={0.7 + 0.3 * Math.min(1, rise)} origin={[54.5, ALTAR_GROUND]} opacity={span(t, 0, 0.25)}>
        <ellipse cx="54.5" cy={ALTAR_GROUND + 0.6} rx="36" ry="2.6" fill="#000000" opacity="0.1" />
        {/* 左右に ひらいた 足と まんなかの 足 */}
        {[7, 8].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={4.6} />
        ))}
        <Bone char={CHAR} n={6} color={WOOD_MID} width={5} to={0.86} />
        {/* おぼんを ささえる 柱 */}
        <rect x="52.6" y="52" width="3.6" height="16" rx="1" fill={WOOD_MID} />
        <Bone char={CHAR} n={5} color={WOOD_LIGHT} width={5.4} />
        <path d="M26 71.6 Q55 70.4 83 70.8" fill="none" stroke={WOOD_MID} strokeWidth="1" strokeLinecap="round" />
        <Bone char={CHAR} n={4} color={WOOD_LIGHT} width={3} />
      </Layer>
      {/* おそなえ: おもち 2つ、みかん、さかきの 葉 */}
      <Layer scale={things * sparkle} origin={[TRAY_C[0], 53]}>
        <ellipse cx={TRAY_C[0]} cy="51.6" rx="5" ry="2.7" fill={MOCHI_SHADE} />
        <ellipse cx={TRAY_C[0]} cy="50.8" rx="5" ry="2.7" fill={MOCHI} />
        <ellipse cx={TRAY_C[0]} cy="48.2" rx="3.5" ry="2" fill={MOCHI} />
        <circle cx={TRAY_C[0]} cy="45.6" r="1.7" fill={MIKAN} />
        <path d={`M${TRAY_C[0]} 44.2 q1.4 -1.6 2.6 -0.8 q-1 1.6 -2.6 0.8 Z`} fill={PALETTE.leaf} />
        <path d="M63.4 52.4 q3 -2.4 4.4 -5.8 M64.6 50.6 q2.2 0 3 -1.6 M65.4 48.4 q1.2 0.4 2 -0.8" fill="none" stroke={PALETTE.leafDark} strokeWidth="0.9" strokeLinecap="round" />
      </Layer>
    </>
  )
}

/** おぼんの ぽわっと した ひかり。鹿が 気づく まえから ともり、おじぎの あいだ つよく なる */
function OfferingGlow({ t }: SceneProps) {
  const on = span(t, GLOW, GLOW + 0.5, easeOut)
  if (on <= 0) return null
  const strong = span(t, BOW_DOWN, BOW_DOWN + 0.5) * (1 - span(t, BOW_UP, BOW_UP + 0.8))
  const pulse = 1 + wave(t, 1.3) * 0.08
  const r = (9 + strong * 5) * pulse
  return (
    <g opacity={on}>
      <circle cx={TRAY_C[0]} cy="49" r={r + 5} fill={GLOW_COLOR} opacity={0.3 + strong * 0.2} />
      <circle cx={TRAY_C[0]} cy="49" r={r} fill={GLOW_COLOR} opacity={0.5 + strong * 0.2} />
    </g>
  )
}

/** 鹿が 顔を あげると、ひかりの つぶ が おぼんから ふわっと のぼる(うれしい しるし) */
function LightMotes({ t }: SceneProps) {
  const start = BOW_UP + 0.2
  if (t < start) return null
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const p = ((t - start) * 0.55 + i * 0.2) % 1
        const fade = Math.sin(p * Math.PI) * span(t, start, start + 0.4)
        const x = TRAY_C[0] - 6 + i * 3.4 + Math.sin(p * 6 + i) * 2
        const y = 47 - p * 20
        return <circle key={i} cx={x} cy={y} r={0.8 + (i % 2) * 0.5} fill={GOLD} opacity={fade} />
      })}
    </>
  )
}

/** はらっぱ の じめん。鹿が たつ 場所を ひろく とる(うしろは おか) */
function Ground() {
  return (
    <>
      <path d="M-2 74 Q28 70 55 72.5 Q84 70 112 74 V112 H-2 Z" fill={PALETTE.grass} />
      <path d="M-2 88 Q30 84.5 56 87 Q84 84.5 112 88 V112 H-2 Z" fill="#b9e29a" opacity="0.7" />
    </>
  )
}

/** さくらの 花びら が ひらひら おちる(奈良の はるの にぎやかし) */
function Petals({ t }: SceneProps) {
  return (
    <>
      {[0.4, 2.8, 5.2].map((start, i) => {
        const p = span(t, start, start + 3.6)
        if (p <= 0 || p >= 1) return null
        const x = 8 + i * 6 + p * (28 + i * 8) + Math.sin(p * 8 + i) * 4
        const y = 2 + p * 70
        return <ellipse key={start} cx="0" cy="0" rx="1.5" ry="0.9" fill="#f7b6c8" opacity={1 - p * 0.3} transform={`translate(${f(x)} ${f(y)}) rotate(${f(Math.sin(p * 9 + i) * 60 + 30)})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[94, 14]} clouds={[[-4, 40, 0.9]]} tufts={[6, 100]} ground={102} />
        <Ground />
        <OfferingGlow t={t} />
        <Deer t={t} />
        <Altar t={t} />
        <LightMotes t={t} />
        <Petals t={t} />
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
    { at: 0, label: 'のはらに 神さまの 台が たちあがる', sound: 'pop' },
    { at: ENTER_FROM, label: '大きな 鹿が あるいてくる' },
    { at: NOTICE, label: 'おそなえが ひかって、鹿が はっと 気づく', sound: 'pop' },
    { at: BOW_DOWN, label: '目を とじて、ぺこり' },
    { at: JOY, label: '顔を あげて にっこり。ひかりが のぼる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '奈 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
