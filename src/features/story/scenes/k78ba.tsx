/*
 * 確(たしかめる): つるが 大きな 石を こつこつ つついて、かたいか たしかめる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(石) … ひだりの 大きな 石(うえの よこ線 = 石の てっぺん、ノ = 石の ひだりがわ、
 *                    口 = 石の めん)
 *   6〜15画目(寉) … みぎの つる(たてに 長い 線 = 首 と 足、よこ線 = からだ の はね)
 *                    首を 石の ほうへ のばして つつく
 *
 * ながれ
 *   石が ある → つるが あるいてきて、石を 見つける(「?」)
 *   → 首を のばして こつこつ(3かい) → かたい! と わかって、ほっとして よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「確」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, Question } from '../sceneFigures'

const CHAR = '確'

/** くぎり の時間(秒) */
const WALK = 0.8
const ARRIVE = 2.4
const REACH = 3.0
/** こつこつ の 1かい の 長さ と、さいしょの 時刻 */
const PECK = 0.4
const PECK_AT = 3.2
const PECKS = 3
const RELAX = PECK_AT + PECK * PECKS
const INK = 6.1
const DONE = 9.2
const DURATION = 10

const GROUND = 96
const CRANE_FAR = 66
/** くちばし の さき が 石に とどく ところ */
const STONE_FACE_X = 45
const NECK_BASE: readonly [number, number] = [63, 59]
const HEAD_UP: readonly [number, number] = [62, 33]
const HEAD_READY: readonly [number, number] = [60, 58.5]
const BEAK_LEN = 8

const CRANE_WHITE = '#f4f4ee'
const CRANE_SHADE = '#d9d9d0'
const CRANE_DARK = '#3a3a44'
const CRANE_CROWN = '#e0453a'
const BEAK = '#d9a441'
const LEG = '#5b5560'
const STONE = '#a9a7b0'
const STONE_LIGHT = '#c4c2cb'
const STONE_SHADE = '#8a8893'
const SPARK = '#ffd24a'

/** 大きな 石: 地面から そびえる。みぎの めん が かげ */
function Stone({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  const glint = during(t, RELAX + 0.1, RELAX + 0.9, 0.25)
  return (
    <Layer scaleY={grow} scaleX={0.85 + 0.15 * grow} origin={[28, GROUND + 1]}>
      <ellipse cx="28" cy="97.5" rx="22" ry="3" fill="#000000" opacity="0.1" />
      <path d="M11 97 Q9 62 14 42 Q17 29 29 28 Q42 28 44.5 42 Q47 68 45 97 Z" fill={STONE} />
      <path d="M36 28.4 Q42.5 29.5 44.5 42 Q47 68 45 97 L35 97 Q38 60 36 28.4 Z" fill={STONE_SHADE} opacity="0.75" />
      <path d="M16 44 Q18.5 33 28 31.5 Q22 36 20.5 48 Z" fill={STONE_LIGHT} />
      <path d="M22 62 q3 2 2.5 6 M30 50 q-2 3 0 6" fill="none" stroke={STONE_SHADE} strokeWidth="1" strokeLinecap="round" />
      {/* かたい!の ひかり */}
      <g opacity={glint} transform={`translate(27 46) scale(${0.6 + glint * 0.5})`}>
        <path d="M0 -6 Q1 -1 6 0 Q1 1 0 6 Q-1 1 -6 0 Q-1 -1 0 -6 Z" fill="#ffffff" />
      </g>
    </Layer>
  )
}

/** つるの 頭と くび の いち(はしるのでは なく、時間で きまる) */
function headAt(t: number): readonly [number, number] {
  const raise = span(t, REACH - 0.1, REACH + 0.3, easeInOut)
  const ready = [mix(t, REACH, REACH + 0.3, HEAD_UP[0], HEAD_READY[0], easeInOut), mix(t, REACH, REACH + 0.3, HEAD_UP[1], HEAD_READY[1], easeInOut)] as const
  const inPeck = t >= PECK_AT && t < RELAX
  // こつこつ: 0 = ひいた、1 = 石に あたった
  const k = inPeck ? (1 - Math.cos(((t - PECK_AT) / PECK) * Math.PI * 2)) / 2 : 0
  // つつき おわって ほっと 首を おこす
  const up = span(t, RELAX + 0.1, RELAX + 0.7, easeInOut)
  const nod = Math.sin(span(t, RELAX + 0.9, RELAX + 1.5) * Math.PI) * 2.2
  const baseX = mix(raise, 0, 1, HEAD_UP[0], ready[0])
  const x = mix(up, 0, 1, baseX - 7 * k, HEAD_UP[0])
  const y = mix(up, 0, 1, mix(raise, 0, 1, HEAD_UP[1], ready[1]) + 2 * k, HEAD_UP[1]) + nod
  return [x, y]
}

/** つるの 足。ひとあし ごと に かたほう ずつ あがる */
function Legs({ ox }: { readonly ox: number }) {
  const moving = Math.min(1, ox / 3)
  const phase = (CRANE_FAR - ox) * 0.55
  const hips = [70, 79]
  return (
    <>
      {hips.map((hx, i) => {
        const a = phase + i * Math.PI
        const fx = hx + Math.sin(a) * 4.5 * moving
        const lift = Math.max(0, Math.cos(a)) * 3.4 * moving
        const fy = GROUND - lift
        const kx = (hx + fx) / 2 - 1.2
        return (
          <g key={hx} opacity={i === 0 ? 0.8 : 1}>
            <path d={`M${hx} 68 L${kx} ${(68 + fy) / 2} L${fx} ${fy}`} fill="none" stroke={LEG} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M${fx + 1.5} ${fy} L${fx - 2.8} ${fy}`} stroke={LEG} strokeWidth="1.3" strokeLinecap="round" />
          </g>
        )
      })}
    </>
  )
}

/** つる。左を むいて、石に むかって 首を のばす */
function Crane({ t }: SceneProps) {
  const ox = mix(t, WALK, ARRIVE, CRANE_FAR, 0, easeOut)
  const walking = ox > 0.05 && t < ARRIVE
  const hop = Math.abs(Math.sin(span(t, RELAX + 1.6, RELAX + 2.8) * Math.PI * 2)) * 3 * (t > RELAX + 1.6 && t < RELAX + 2.8 ? 1 : 0)
  const bob = walking ? Math.abs(wave(t, 0.5)) * 0.8 : 0
  const [hx, hy] = headAt(t)
  const happy = t >= RELAX + 0.5
  const curious = during(t, ARRIVE - 0.2, REACH + 0.1, 0.2)
  const tilt = curious * -14
  const ctrl: readonly [number, number] = [NECK_BASE[0] + 5 + (hx - NECK_BASE[0]) * 0.4, (NECK_BASE[1] + hy) / 2 - 6]
  return (
    <Layer x={ox} y={-hop - bob}>
      <ellipse cx="76" cy="97.5" rx="17" ry="2.6" fill="#000000" opacity="0.1" />
      <Legs ox={ox} />
      {/* おび(しっぽの 黒い はね) */}
      <path d="M86 58 Q99 55 104 64 Q96 68 86 68 Z" fill={CRANE_DARK} />
      {/* からだ */}
      <ellipse cx="76" cy="63" rx="15" ry="9.5" transform="rotate(-6 76 63)" fill={CRANE_WHITE} />
      <path d="M62 66 Q76 76 90 66 Q84 72.5 76 72.5 Q68 72.5 62 66 Z" fill={CRANE_SHADE} />
      {/* たたんだ はね */}
      <path d="M68 60 Q80 55 92 60 Q86 69 72 68 Q66 66 68 60 Z" fill={CRANE_SHADE} />
      {/* くび */}
      <path d={`M${NECK_BASE[0]} ${NECK_BASE[1]} Q${ctrl[0]} ${ctrl[1]} ${hx} ${hy}`} fill="none" stroke={CRANE_SHADE} strokeWidth="4.4" strokeLinecap="round" />
      <path d={`M${NECK_BASE[0]} ${NECK_BASE[1]} Q${ctrl[0]} ${ctrl[1]} ${hx} ${hy}`} fill="none" stroke={CRANE_WHITE} strokeWidth="3.4" strokeLinecap="round" />
      {/* あたま */}
      <Layer rotate={tilt} origin={[hx, hy]}>
        <path d={`M${hx - 2.4} ${hy - 1} L${hx - BEAK_LEN} ${hy + 1.4} L${hx - 2.2} ${hy + 1.8} Z`} fill={BEAK} />
        <circle cx={hx} cy={hy} r="3.3" fill={CRANE_WHITE} />
        <ellipse cx={hx - 0.6} cy={hy - 2.7} rx="2" ry="1.1" fill={CRANE_CROWN} />
        {happy ? (
          <path d={`M${hx - 1.9} ${hy - 0.3} q1 -1.4 2 0`} fill="none" stroke={CRANE_DARK} strokeWidth="0.7" strokeLinecap="round" />
        ) : (
          <circle cx={hx - 0.7} cy={hy - 0.5} r="0.75" fill={CRANE_DARK} />
        )}
      </Layer>
    </Layer>
  )
}

/** くちばしが 石に あたった しゅんかん の 火花 */
function Impact({ t }: SceneProps) {
  const pulses = Array.from({ length: PECKS }, (_, i) => during(t, PECK_AT + PECK * (i + 0.5) - 0.04, PECK_AT + PECK * (i + 0.5) + 0.16, 0.04))
  const show = Math.max(...pulses)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke={SPARK} strokeWidth="1.1" strokeLinecap="round">
      <path d={`M${STONE_FACE_X - 1.5} 57.5 l-1.8 -3.2`} />
      <path d={`M${STONE_FACE_X + 1} 56.5 l0.6 -3.6`} />
      <path d={`M${STONE_FACE_X + 3.5} 58 l2.6 -2.6`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const [hx, hy] = headAt(t)
  const ox = mix(t, WALK, ARRIVE, CRANE_FAR, 0, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stone t={t} />
        <Crane t={t} />
        <Impact t={t} />
        <Question x={hx + ox + 5} y={hy - 7} show={during(t, ARRIVE - 0.1, REACH + 0.1, 0.2)} t={t} size={9} />
        <Hearts t={t} x={hx + 6} y={hy - 6} show={during(t, RELAX + 0.7, RELAX + 2.9, 0.3)} />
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
    { at: 0, label: '大きな 石が ある', sound: 'pop' },
    { at: WALK, label: 'つるが あるいてくる' },
    { at: REACH, label: '首を のばして…' },
    { at: PECK_AT, label: 'こつこつ つついて たしかめる', sound: 'pop' },
    { at: RELAX + 0.5, label: 'かたい! と わかって ほっと' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '確 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
