/*
 * 難(むずかしい): 小鳥が かたい 土を つんつん。なかなか うまく いかない。
 *
 * ほね(画と絵の対応)
 *   隹(11〜18画目) … 右がわの 小鳥。11画目は 小鳥の せなか から おなか への ながれ、
 *                    12画目は 小鳥の 立つ すがた、13〜18画目は 羽や おなかの すじ に あたる
 *   𦰩(1〜10画目)  … 左がわの かわいた 土と 草。かたくて ひびの入った 土が ひろがっている
 *   (ぴったり は 重ねない。小鳥と 土の ある 場所 だけ そろえる)
 *
 * ながれ
 *   小鳥が とんできて、かたい 土に おりる → くちばしで つんつん。でも はねかえされる
 *   → しょんぼり(あせ・ためいき) → 「よし」と ぐっと 力を入れて つんつん
 *   → 土に ひび が入って、むしが ひょっこり → ぱくっ と つかまえて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「難」が のこる
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, PALETTE, Sigh, Sweat } from '../sceneFigures'

const CHAR = '難'

/** くぎり の時間(秒) */
const LAND = 1.25
/** やさしい つんつん(はねかえされる) */
const SOFT_PECKS = [1.7, 2.15, 2.6, 3.0] as const
const SAD_FROM = 3.2
const SAD_TO = 4.3
/** ぐっと 力を入れた つんつん */
const HARD_PECKS = [4.6, 5.0] as const
const WORM_FROM = 5.3
/** むしを つかまえる */
const GRAB = 6.0
const CARRY = 6.2
const INK = 6.9
const DONE = 9.8
const DURATION = 10.4

/** 土の おもて(足もと の y) */
const GROUND = 94
/** 小鳥の 足もと の x(いちど おりたら うごかない) */
const BIRD_X = 74
/** ひびわれ の はじまり。くちばしが とどく あたり */
const CRACK: readonly [number, number] = [56.5, 94.5]

const SOIL = '#c9a36b'
const SOIL_DARK = '#a9824d'
const SOIL_LIGHT = '#dcbb85'
const WORM = '#e58a8a'
const WORM_DARK = '#c96a6a'
const LEG = '#e8a13a'

/** 首の つけね と くび+あたま の ながさ(小鳥の ローカル座標。左むき・足もと が 0,0) */
const SHOULDER: readonly [number, number] = [-8, -19]
const NECK = 8
const HIP: readonly [number, number] = [0, -8]

type Face = 'normal' | 'sad' | 'strain' | 'joy'

interface BirdPose {
  /** 首の むき(度)。0 = まっすぐ 左、+ = 下へ、- = 上へ */
  readonly a: number
  /** ぜんたい の まえのめり(度) */
  readonly pitch: number
}

/** つんつん 1回: ふりおろして はねかえる(0〜1〜0)。あてた しゅんかん に ちょっと はずむ */
function dip(t: number, at: number): number {
  const down = span(t, at - 0.14, at, easeIn)
  const up = span(t, at, at + 0.22, easeOut)
  return down * (1 - up)
}

function biggestDip(t: number, times: readonly number[]): number {
  return times.reduce((max, at) => Math.max(max, dip(t, at)), 0)
}

function birdPose(t: number): BirdPose {
  const sad = during(t, SAD_FROM, SAD_TO, 0.35)
  const soft = biggestDip(t, SOFT_PECKS)
  const hard = biggestDip(t, HARD_PECKS)
  const grab = dip(t, GRAB)
  // ふだんは くびを すこし まえに。しょんぼり の ときは うなだれる
  const rest = 14 + sad * 26 + wave(t, 0.5) * 1.5
  // むしを くわえたら 顔を 上げて とくいげ
  const proud = span(t, CARRY, CARRY + 0.5, easeOut)
  const a = mix(t, CARRY, CARRY + 0.5, rest + 52 * Math.max(soft, hard, grab), -14, easeOut) * proud + (rest + 52 * Math.max(soft, hard, grab)) * (1 - proud)
  return { a, pitch: 12 * Math.max(soft, hard, grab) * (1 - proud) }
}

function faceAt(t: number): Face {
  if (t >= GRAB + 0.1) return 'joy'
  if (t >= HARD_PECKS[0] - 0.3) return 'strain'
  if (t >= SAD_FROM && t < SAD_TO + 0.3) return 'sad'
  return 'normal'
}

/** 小鳥の ローカル点 → 画面の 点(まえのめり を ふくむ) */
function toWorld(p: readonly [number, number], pitch: number, x: number, y: number): readonly [number, number] {
  const r = (-pitch * Math.PI) / 180
  const dx = p[0] - HIP[0]
  const dy = p[1] - HIP[1]
  return [x + HIP[0] + dx * Math.cos(r) - dy * Math.sin(r), y + HIP[1] + dx * Math.sin(r) + dy * Math.cos(r)]
}

/** あたま の まんなか(小鳥の ローカル点) */
function headLocal(a: number): readonly [number, number] {
  const r = (a * Math.PI) / 180
  return [SHOULDER[0] - NECK * Math.cos(r), SHOULDER[1] + NECK * Math.sin(r)]
}

/** くちばし の さき(小鳥の ローカル点) */
function beakLocal(a: number): readonly [number, number] {
  const r = (a * Math.PI) / 180
  const [hx, hy] = headLocal(a)
  return [hx - 10 * Math.cos(r) + 0.6 * Math.sin(r), hy + 10 * Math.sin(r) + 0.6 * Math.cos(r)]
}

function Eye({ face }: { readonly face: Face }) {
  const ink = PALETTE.eye
  if (face === 'joy') return <path d="M-3.4 -1.2 q1.6 -2.4 3.2 0" fill="none" stroke={ink} strokeWidth="0.8" strokeLinecap="round" />
  if (face === 'strain') return <path d="M-3.4 -2.6 l2.6 1.2 l-2.6 1.2 M-3.4 -3.6 l3 -0.2" fill="none" stroke={ink} strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
  return (
    <>
      <circle cx="-1.8" cy="-1.5" r="1.05" fill={ink} />
      {face === 'sad' && <path d="M-3.8 -4.2 L0.2 -2.9" stroke={ink} strokeWidth="0.7" strokeLinecap="round" />}
    </>
  )
}

/** 小鳥。左むき、足もと が (x, y)。体の つくり: 足 → しっぽ → 体 → 羽 → くび → あたま → くちばし */
function Bird({ x, y, pose, face, flying, flap }: { readonly x: number; readonly y: number; readonly pose: BirdPose; readonly face: Face; readonly flying: boolean; readonly flap: number }) {
  const [hx, hy] = headLocal(pose.a)
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* 足: とんでいる ときは おなかに たたむ */}
      {flying ? (
        <path d="M-1 -8 l-1.5 3 M4 -8 l1 3" stroke={LEG} strokeWidth="1.4" strokeLinecap="round" />
      ) : (
        <>
          <path d="M-1 -9 L-2 -0.6 M4 -9 L3 -0.6" stroke={LEG} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-2 -0.6 l-3.4 0.2 M3 -0.6 l-3.4 0.2" stroke={LEG} strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}
      <g transform={`rotate(${-pose.pitch} ${HIP[0]} ${HIP[1]})`}>
        <path d="M9 -17 L22 -24 L21.5 -15.5 L10 -11.5 Z" fill={PALETTE.birdDark} strokeLinejoin="round" />
        <ellipse cx="0" cy="-14" rx="12" ry="9" fill={PALETTE.bird} />
        <ellipse cx="-2.5" cy="-11" rx="8" ry="5.2" fill="#fff0d0" />
        {/* 羽: せなか の かたの あたりから うしろへ。とぶ ときは 上へ ひらく */}
        <g transform={`rotate(${flap} 0 -19)`}>
          <path d="M-2 -18 Q5 -24 13 -17 Q6 -11 -2 -18 Z" fill={PALETTE.birdDark} />
        </g>
        <path d={`M${SHOULDER[0]} ${SHOULDER[1]} L${hx} ${hy}`} stroke={PALETTE.bird} strokeWidth="7.4" strokeLinecap="round" />
        <g transform={`translate(${hx} ${hy}) rotate(${-pose.a})`}>
          <circle cx="0" cy="0" r="5.6" fill={PALETTE.bird} />
          <path d="M-4.6 -1.4 L-10 0.6 L-4.6 2.4 Z" fill={PALETTE.beak} strokeLinejoin="round" />
          <circle cx="-0.4" cy="1.8" r="1.2" fill="#f4a0a0" opacity="0.7" />
          <Eye face={face} />
        </g>
      </g>
    </g>
  )
}

/** かわいた 土の じめん(足もとから したは ぜんぶ 土) */
function Soil({ t }: SceneProps) {
  const crack = span(t, HARD_PECKS[0], HARD_PECKS[0] + 0.55, easeOut)
  const sway = wave(t, 3.1) * 1.2
  return (
    <>
      <path d={`M0 ${GROUND + 1} Q18 ${GROUND - 1.4} 36 ${GROUND + 0.4} T76 ${GROUND - 0.6} T109 ${GROUND + 1} V110 H0 Z`} fill={SOIL} />
      <path d="M0 101 Q30 99 60 102 T109 100 V110 H0 Z" fill={SOIL_DARK} opacity="0.45" />
      {/* かわいた ひびわれ(もとから ある 小さな もの) */}
      <path d="M12 98 l5 3 l-1 4 M82 98 l-4 3 l2 4 M30 101 l4 2" fill="none" stroke={SOIL_DARK} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="22" cy={GROUND + 0.6} rx="3.4" ry="1.2" fill={SOIL_LIGHT} />
      <ellipse cx="94" cy={GROUND + 0.4} rx="3" ry="1" fill={SOIL_LIGHT} />
      {/* かれた 草 */}
      <g stroke="#a3a05a" strokeWidth="1.1" strokeLinecap="round" fill="none">
        <path d={`M14 ${GROUND + 0.6} q${-1 + sway * 0.3} -6 ${-3 + sway} -11 M16 ${GROUND + 0.6} q${0.4 + sway * 0.3} -7 ${1 + sway} -14 M18 ${GROUND + 0.6} q${1 + sway * 0.3} -5 ${3 + sway} -9`} />
        <path d={`M100 ${GROUND + 0.4} q${-1 + sway * 0.3} -5 ${-2 + sway} -9 M102 ${GROUND + 0.4} q${1 + sway * 0.3} -6 ${2 + sway} -11`} />
      </g>
      {/* ぐっと 力を入れて できた ひび */}
      {crack > 0 && (
        <path d={`M${CRACK[0]} ${CRACK[1]} l-3.6 4.6 l2.4 3.4 l-3.4 4.2 M${CRACK[0]} ${CRACK[1]} l3.2 3.4`} pathLength={1} strokeDasharray={`${crack} 2`} fill="none" stroke={SOIL_DARK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </>
  )
}

/** つんつん の あたった しゅんかん の 小さな ちりと「はねかえり」の すじ */
function Impacts({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const hits: readonly number[] = [...SOFT_PECKS, ...HARD_PECKS]
  return (
    <>
      {hits.map((at) => {
        const p = span(t, at, at + 0.35, easeOut)
        if (p <= 0 || p >= 1) return null
        const len = 2.4 + p * 3
        return (
          <g key={at} opacity={1 - p} stroke="#fff6df" strokeWidth="1" strokeLinecap="round">
            <path d={`M${x} ${y - 1 - p * 2} l${-len} ${-len} M${x} ${y - 1 - p * 2} l0 ${-len * 1.3} M${x} ${y - 1 - p * 2} l${len} ${-len}`} />
          </g>
        )
      })}
    </>
  )
}

/** 土の 中から ひょっこり 出てくる むし。つかまると くちばしに ぶらさがる */
function Worm({ t, tip }: { readonly t: number; readonly tip: readonly [number, number] }) {
  const out = span(t, WORM_FROM, WORM_FROM + 0.5, easeOut)
  if (out <= 0) return null
  const carried = t >= CARRY
  const wig = wave(t, 0.5)
  if (carried) {
    const [tx, ty] = tip
    return (
      <path d={`M${tx} ${ty} q${2.4 * wig} 3.6 ${-1 + 2 * wig} 7 q${-2 * wig} 2.4 ${1 - wig} 4.4`} fill="none" stroke={WORM} strokeWidth="2.2" strokeLinecap="round" />
    )
  }
  // 土の あなから のびて、くねくね。つかまえる しゅんかん に もちあがる
  const h = 11 * out
  const [cx, cy] = [CRACK[0] - 2.4, CRACK[1] + 1]
  return (
    <g>
      <path d={`M${cx} ${cy} q${3 * wig} ${-h * 0.4} ${-1 + 2 * wig} ${-h * 0.6} q${-3 * wig} ${-h * 0.3} ${1 + wig} ${-h * 0.4}`} fill="none" stroke={WORM} strokeWidth="2.4" strokeLinecap="round" />
      <path d={`M${cx - 0.6} ${cy - h * 0.55} h2.4`} stroke={WORM_DARK} strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
      <ellipse cx={cx} cy={cy} rx="2.6" ry="1" fill={SOIL_DARK} />
    </g>
  )
}

/** とんできて おりる とちゅうの すがた と、おりた あとの すがた を 1つに(1ぴきは 1か所 で描く) */
function birdPlace(t: number): { readonly x: number; readonly y: number; readonly flying: boolean } {
  const e = span(t, 0.15, LAND, easeInOut)
  return { x: 118 + (BIRD_X - 118) * e, y: 12 + (GROUND - 12) * e - Math.sin(e * Math.PI) * 10, flying: t < LAND }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const place = birdPlace(t)
  const pose = birdPose(t)
  const face = faceAt(t)
  const flap = place.flying ? 14 + wave(t, 0.16) * 38 : 0
  // 着地の ちょっとだけ ひろげた 羽 (おりる しゅんかん)
  const settle = place.flying ? 0 : -6 * during(t, LAND, LAND + 0.5, 0.2)
  const head = toWorld(headLocal(pose.a), pose.pitch, place.x, place.y)
  const tip = toWorld(beakLocal(pose.a), pose.pitch, place.x, place.y)
  const beakHit = toWorld(beakLocal(52 + 14), 12, BIRD_X, GROUND)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Soil t={t} />
        <Impacts t={t} x={beakHit[0] + 1} y={GROUND} />
        <Worm t={t} tip={tip} />
        <Bird x={place.x} y={place.y} pose={pose} face={face} flying={place.flying} flap={flap + settle} />
        <Sweat t={t} x={head[0] + 3} y={head[1] - 6} show={during(t, SAD_FROM + 0.1, SAD_TO, 0.2)} />
        <Sigh x={head[0] - 2} y={head[1] + 2} p={span(t, SAD_FROM + 0.3, SAD_TO + 0.1, easeOut)} show={during(t, SAD_FROM + 0.3, SAD_TO + 0.1, 0.2)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '小鳥が とんでくる', sound: 'pop' },
    { at: SOFT_PECKS[0], label: 'つんつん。でも 土が かたい' },
    { at: SAD_FROM, label: 'なかなか むずかしい…', sound: 'pop' },
    { at: HARD_PECKS[0], label: 'ぐっと 力を入れて つんつん' },
    { at: GRAB, label: 'むしを つかまえた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '難 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
