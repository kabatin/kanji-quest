/*
 * 器(うつわ): いぬが、4つの お皿を まもる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(㗊の うえ 2つ)   … たなの うえの お皿 2つ(ひだりの 口・みぎの 口)
 *   10〜15画目(㗊の した 2つ) … ゆかに おいた お皿 2つ
 *   7画目(一)                … いぬが ひろげた りょうほうの まえあし
 *   8・9画目(ノ・丶)         … 立ちあがった いぬの あし(まんなかから ななめに ひろがる)
 *   (大の かたち = まんなかで 立ちあがって りょうてを ひろげた いぬ)
 *
 * ながれ
 *   お皿が ならぶ → いぬは ぐうぐう ねている → ねずみが こっそり お皿に ちかづく
 *   → いぬが 目をさまし、ぱっと 立ちあがって ワン! → ねずみは にげていく
 *   → いぬは むねを はって にっこり(りょうてを ひろげて、お皿を まもる)
 *   → ほね が ひかって、絵が うすくなり、字「器」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Notice, PALETTE, Room, Sweat } from '../sceneFigures'

const CHAR = '器'

/** くぎり の時間(秒) */
const SNEAK = 1.5
const SNIFF = 3.0
const WAKE = 3.3
const RISE = 3.7
const BARK = 4.3
const PROUD = 5.6
const INK = 6.6
const DONE = 10.4
const DURATION = 11

const GROUND = 97
const CX = 54.5
/** いぬの いろ */
const FUR = '#d9a066'
const FUR_DARK = '#b07a44'
const CREAM = '#f6e4c4'
const NOSE = '#3a2a24'

/** お皿 1つ。x は まんなか、base は 底の y。ふちの うえに ごはん */
function Dish({ x, base, w, h, color, rim, food, grow }: { readonly x: number; readonly base: number; readonly w: number; readonly h: number; readonly color: string; readonly rim: string; readonly food: string; readonly grow: number }) {
  const s = Math.max(0, grow)
  const top = base - h
  return (
    <Layer scale={s} origin={[x, base]}>
      <ellipse cx={x} cy={base} rx={w * 0.5} ry="1.6" fill="#000000" opacity="0.1" />
      <path d={`M${x - w / 2} ${top + 2} Q${x - w * 0.46} ${base - 1} ${x - w * 0.28} ${base} L${x + w * 0.28} ${base} Q${x + w * 0.46} ${base - 1} ${x + w / 2} ${top + 2} Z`} fill={color} />
      <ellipse cx={x} cy={top + 2} rx={w / 2} ry="3" fill={rim} />
      <ellipse cx={x} cy={top + 2.4} rx={w * 0.4} ry="2" fill={food} />
      <path d={`M${x - w * 0.4} ${top + h * 0.5} Q${x} ${top + h * 0.62} ${x + w * 0.4} ${top + h * 0.5}`} fill="none" stroke={rim} strokeWidth="1.2" strokeLinecap="round" />
    </Layer>
  )
}

/** たな: 上の 2つの お皿の 下 */
function Shelf({ grow }: { readonly grow: number }) {
  return (
    <Layer opacity={grow}>
      <path d="M22 38 L22 46 L30 38 Z M80 38 L80 46 L88 38 Z" fill={PALETTE.barkDark} />
      <rect x="12" y="34.6" width="84" height="3.6" rx="1.4" fill={PALETTE.bark} />
    </Layer>
  )
}

function Dishes({ t }: SceneProps) {
  const g = (from: number) => span(t, from, from + 0.5, backOut)
  return (
    <>
      <Shelf grow={span(t, 0, 0.4)} />
      <Dish x={36} base={34.6} w={22} h={18} color="#f4f1ea" rim="#6fa6e0" food="#f0c36a" grow={g(0.2)} />
      <Dish x={73} base={34.6} w={24} h={17} color="#f2a65a" rim="#e07a3a" food="#f6e7a8" grow={g(0.4)} />
      <Dish x={36.5} base={GROUND} w={23} h={20} color="#8fd08a" rim="#55b86e" food="#f08a8a" grow={g(0.6)} />
      <Dish x={68} base={GROUND - 1} w={25} h={20} color="#f3a0b8" rim="#e0708f" food="#f6e7a8" grow={g(0.8)} />
    </>
  )
}

/** いぬ。r = 0 で すわって ねている、1 で 立ちあがって りょうてを ひろげる */
function Dog({ t }: SceneProps) {
  const r = span(t, RISE, RISE + 0.6, backOut)
  const awake = t >= WAKE
  const barking = t >= BARK && t < PROUD
  const proud = t >= PROUD
  const mouthOpen = barking ? (Math.sin((t - BARK) * 16) > -0.2 ? 1 : 0.15) : proud ? 0.5 : 0
  const bob = barking ? -Math.abs(Math.sin((t - BARK) * 8)) * 1.3 : 0
  const breath = !awake ? wave(t, 1.8) * 0.5 : 0
  const hy = mix(r, 0, 1, 53, 31) + bob + breath
  const bodyTop = mix(r, 0, 1, 58, 40)
  const bodyBottom = mix(r, 0, 1, 96, 68)
  const bodyRx = mix(r, 0, 1, 12.5, 11.5)
  const hipY = mix(r, 0, 1, 90, 63)

  // あし: 4ほん。すわって いるときは まえあしを まっすぐ 下に、立つと ひろげる
  const pawX = (side: number) => CX + side * mix(r, 0, 1, 5.5, 25)
  const pawY = mix(r, 0, 1, 95, 47.5)
  const shoulderX = (side: number) => CX + side * 8
  const shoulderY = mix(r, 0, 1, 68, 46)
  const elbow = (side: number) => `${CX + side * mix(r, 0, 1, 9, 17)} ${mix(r, 0, 1, 82, 53)}`
  const tailWag = wave(t, 0.5) * 12 * (1 - r) * (awake ? 1 : 0.2)

  const eyeY = hy - 1
  return (
    <>
      <ellipse cx={CX} cy={GROUND + 0.5} rx={mix(r, 0, 1, 15, 17)} ry="2.2" fill="#000000" opacity="0.12" />
      {/* しっぽ(すわって いるとき だけ みえる) */}
      <g opacity={1 - r}>
        <path d={`M${CX + 9} 93 Q${CX + 18} ${88 + tailWag * 0.3} ${CX + 16 + tailWag * 0.3} ${80}`} fill="none" stroke={FUR_DARK} strokeWidth="4.2" strokeLinecap="round" />
      </g>
      {/* うしろあし */}
      {[-1, 1].map((side) => (
        <g key={`hind${side}`}>
          <path d={`M${CX + side * 5} ${hipY} Q${CX + side * mix(r, 0, 1, 7, 8)} ${mix(r, 0, 1, 90, 80)} ${CX + side * mix(r, 0, 1, 8, 13)} ${GROUND - 2}`} fill="none" stroke={FUR} strokeWidth="8" strokeLinecap="round" />
          <ellipse cx={CX + side * mix(r, 0, 1, 10, 8)} cy={mix(r, 0, 1, 88, hipY + 4)} rx={mix(r, 0, 1, 6.5, 7)} ry={mix(r, 0, 1, 8, 11)} fill={FUR} />
          <ellipse cx={CX + side * mix(r, 0, 1, 8.6, 13.4)} cy={GROUND - 1} rx="4.4" ry="2.4" fill={FUR_DARK} />
        </g>
      ))}
      {/* どう */}
      <ellipse cx={CX} cy={(bodyTop + bodyBottom) / 2} rx={bodyRx} ry={(bodyBottom - bodyTop) / 2} fill={FUR} />
      <ellipse cx={CX} cy={(bodyTop + bodyBottom) / 2 + 3} rx={bodyRx * 0.6} ry={(bodyBottom - bodyTop) * 0.36} fill={CREAM} />
      {/* まえあし(りょうてを ひろげる) */}
      {[-1, 1].map((side) => (
        <g key={`fore${side}`}>
          <path d={`M${shoulderX(side)} ${shoulderY} Q${elbow(side)} ${pawX(side)} ${pawY}`} fill="none" stroke={FUR} strokeWidth="5.6" strokeLinecap="round" />
          <circle cx={pawX(side)} cy={pawY} r="3.5" fill={FUR_DARK} />
        </g>
      ))}
      {/* あたま */}
      <g transform={`translate(${CX} ${hy})`}>
        <ellipse cx="-7.4" cy={awake && !proud ? -2 : 1} rx="3.4" ry="6" fill={FUR_DARK} transform={`rotate(${awake && !proud ? 8 : 22} -7.4 -2)`} />
        <ellipse cx="7.4" cy={awake && !proud ? -2 : 1} rx="3.4" ry="6" fill={FUR_DARK} transform={`rotate(${awake && !proud ? -8 : -22} 7.4 -2)`} />
        <circle cx="0" cy="0" r="8.4" fill={FUR} />
        <ellipse cx="0" cy="4" rx="4.8" ry="3.8" fill={CREAM} />
        <ellipse cx="0" cy="2" rx="1.8" ry="1.2" fill={NOSE} />
        <circle cx="-5.5" cy="2.2" r="1.3" fill="#f5a1a1" opacity="0.7" />
        <circle cx="5.5" cy="2.2" r="1.3" fill="#f5a1a1" opacity="0.7" />
        {mouthOpen > 0.3 ? (
          <>
            <ellipse cx="0" cy={5.6 + mouthOpen * 0.6} rx="2.5" ry={0.6 + mouthOpen * 2.2} fill="#7a2f3a" />
            <ellipse cx="0" cy={6.6 + mouthOpen * 1.2} rx="1.5" ry={0.8 * mouthOpen + 0.2} fill="#f08a9a" />
          </>
        ) : (
          <path d="M0 3.2 q-1.6 2.4 -3.2 0.8 M0 3.2 q1.6 2.4 3.2 0.8" fill="none" stroke={NOSE} strokeWidth="0.6" strokeLinecap="round" />
        )}
      </g>
      {/* 目 */}
      <g transform={`translate(${CX} ${eyeY})`} fill="none" stroke={NOSE} strokeWidth="0.9" strokeLinecap="round">
        {!awake ? (
          <path d="M-5 0 q1.6 1.4 3.2 0 M1.8 0 q1.6 1.4 3.2 0" />
        ) : proud ? (
          <path d="M-5 0.6 q1.6 -1.8 3.2 0 M1.8 0.6 q1.6 -1.8 3.2 0" />
        ) : (
          <>
            <circle cx="-3.3" cy="0" r="1.15" fill={NOSE} stroke="none" />
            <circle cx="3.3" cy="0" r="1.15" fill={NOSE} stroke="none" />
            {barking ? <path d="M-5.6 -2.8 L-1.6 -1.6 M5.6 -2.8 L1.6 -1.6" /> : null}
          </>
        )}
      </g>
    </>
  )
}

/** ごはんを ねらう ねずみ。ひだりから そっと ちかづき、びっくりして にげる */
function Mouse({ t }: SceneProps) {
  const sneak = span(t, SNEAK, SNIFF, easeInOut)
  const flee = span(t, BARK - 0.1, BARK + 1.2, (v) => v * v)
  const startled = span(t, BARK - 0.5, BARK - 0.1, easeOut)
  const x = flee > 0 ? 21 - flee * 36 : -12 + sneak * 33
  const hop = flee > 0 ? Math.abs(Math.sin(flee * 18)) * 2.2 : sneak > 0 && sneak < 1 ? Math.abs(Math.sin(sneak * 22)) * 0.9 : 0
  const jump = Math.sin(startled * Math.PI) * 6 * (flee > 0 ? 0 : 1)
  const sniff = t >= SNIFF && t < BARK - 0.5 ? wave(t, 0.3) * 1.2 : 0
  if (x < -14) return null
  const facing = flee > 0 || startled >= 1 ? -1 : 1
  return (
    <g transform={`translate(${x} ${GROUND - hop - jump}) scale(${facing} 1)`}>
      <ellipse cx="0" cy={hop + jump} rx="6.4" ry="1.2" fill="#000000" opacity="0.12" />
      <path d="M-5 -2.6 Q-11 -2 -10 -7.6" fill="none" stroke="#e8a9b0" strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="-0.4" cy="-3.2" rx="5.6" ry="3.5" fill="#b8bcc6" />
      <ellipse cx="-0.2" cy="-1.8" rx="3.8" ry="1.8" fill="#e5e7ee" />
      <path d={`M3 -4 L${9 + sniff} -3 L3.6 -0.8 Z`} fill="#b8bcc6" />
      <circle cx={9.2 + sniff} cy="-3" r="0.9" fill="#e87a90" />
      <circle cx="2.2" cy="-6.4" r="2.2" fill="#b8bcc6" />
      <circle cx="2.2" cy="-6.4" r="1.2" fill="#f0b3bd" />
      <circle cx="4.9" cy="-3.7" r="0.7" fill={NOSE} />
      <ellipse cx="-2" cy="-0.2" rx="1.4" ry="0.9" fill="#9a9ea8" />
      <ellipse cx="2.6" cy="-0.2" rx="1.4" ry="0.9" fill="#9a9ea8" />
    </g>
  )
}

/** ねている あいだの「ぐうぐう」 */
function Snore({ t }: SceneProps) {
  const show = during(t, 0.9, WAKE, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={63 + p * 9 + Math.sin(p * 7)} y={50 - p * 13} fontSize={4 + i * 1.2 + p * 2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

/** ワン! の おとの なみ。くちの よこ から ひろがる */
function BarkWaves({ t }: SceneProps) {
  const show = during(t, BARK, PROUD - 0.1, 0.1)
  if (show <= 0) return null
  const p = ((t - BARK) % 0.5) / 0.5
  return (
    <g opacity={show * (1 - p)} fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round">
      <path d={`M${CX - 11 - p * 4} ${37 - p * 2} q-2.6 3 0 6`} />
      <path d={`M${CX + 11 + p * 4} ${37 - p * 2} q2.6 3 0 6`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const scared = during(t, BARK - 0.5, BARK + 0.9, 0.1)
  const mouseX = 21 - span(t, BARK - 0.1, BARK + 1.2, (v) => v * v) * 36
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={GROUND - 1} window={null} />
        <Dishes t={t} />
        <Snore t={t} />
        <Mouse t={t} />
        <Notice x={mouseX + 4} y={GROUND - 6} r={2.6} show={during(t, BARK - 0.45, BARK + 0.1, 0.1)} dir={1} />
        <Sweat t={t} x={mouseX + 2} y={GROUND - 9} show={scared > 0 && t > BARK ? scared : 0} dir={-1} />
        <Dog t={t} />
        <BarkWaves t={t} />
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
    { at: 0, label: '4つの お皿が ならぶ', sound: 'pop' },
    { at: SNEAK, label: 'いぬが ねている。ねずみが そっと ちかづく' },
    { at: WAKE, label: 'いぬが 目をさまして、立ちあがる', sound: 'pop' },
    { at: BARK, label: 'ワン! ねずみは にげていく' },
    { at: PROUD, label: 'お皿を まもった!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '器 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
