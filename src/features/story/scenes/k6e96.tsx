/*
 * 準(じゅん): はやぶさが 水あびして、とびたつ じゅんび。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … 氵(みず)。はやぶさが ぶるっと ふるった 水の しずく 3つ
 *                  (1・2画目 は ななめに おちる しずく、3画目 は はねあがる しずく)
 *   4・5画目   … はやぶさ(隼)の むね と せなか の 左がわ(あたま から むね へ)
 *   6〜11画目  … はやぶさの あたま・はね・むねの もよう(だいたい の 場所)
 *   12画目(一) … とまり木の よこぼう
 *   13画目(丨) … とまり木の たてぼう(はやぶさが 足で つかまる ところ)
 *
 * ながれ
 *   どろで よごれた はやぶさが つかれて とんでくる → 池で ばしゃばしゃ 水あび(しぶきが とぶ)
 *   → ぴかぴか に なって、ぐるっと まわって とまり木へ → ぶるぶるっと 水を ふるう(しずくが 左へ とぶ)
 *   → はねを ひらいて、とびたつ じゅんび → ほね が ひかって、絵が うすくなり、字「準」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixColor, PALETTE, Pond, Sigh, Sweat } from '../sceneFigures'

const CHAR = '準'

/** くぎり の時間(秒) */
const FLY_IN = 0.3
const BATH = 1.7
const BATH_END = 3.5
const APEX = 4.4
const DESCEND = APEX + 0.3
const PERCH = 5.3
const SHAKE = 5.4
const SHAKE_END = 6.5
const INK = 7.0
const DONE = 10.2
const DURATION = 11

/** 池の まんなか。はやぶさは ここで 水あびする */
const POND = { x: 22, y: 92 } as const
const BATH_AT: readonly [number, number] = [23, 84]
/** とび上がって ぐるっと まわる ところ */
const APEX_AT: readonly [number, number] = [92, 32]
/** はやぶさの 大きさ と、とまっている ときの かたむき(あたまが 上) */
const SIZE = 1.15
const PERCH_ANGLE = 62
/** 足の つけね(体の まんなか から)。足の ながさ */
const LEG_ROOT: readonly [number, number] = [3, 7]
const LEG_LENGTH = 8
/** 足が つかまる ところ(よこぼう の 上) */
const PERCH_FOOT: readonly [number, number] = [64, 73]

const MUD = '#8f7a62'
const FEATHER = { back: '#6d7f93', dark: '#4d5c6e', hood: '#434e5e', belly: '#f4efe6', bar: '#98a2ae', beak: '#f2c14e', leg: '#e8b64a' }

const rad = (deg: number) => (deg * Math.PI) / 180
const r2 = (n: number) => Math.round(n * 100) / 100

type Eye = 'tired' | 'happy' | 'open' | 'squint' | 'wide'

interface FalconPose {
  readonly x: number
  readonly y: number
  /** 1 = ひだり むき、-1 = みぎ むき(ふりむく とき は 0 を 通る) */
  readonly sx: number
  /** あたまが 上 へ むく 角度(度) */
  readonly angle: number
  /** てまえ の はね の 角度(度)。-105 = 上、6 = たたむ、61 = 下 */
  readonly wing: number
  /** 足 を おろす 度合い(0 = たたむ) */
  readonly legs: number
  /** どろ の よごれ(1 = どろどろ) */
  readonly dirt: number
  readonly eye: Eye
}

/** はやぶさ の 体 の 点(あたま など)を 画面の 場所 に する */
function toWorld(p: FalconPose, [lx, ly]: readonly [number, number]): readonly [number, number] {
  const a = rad(p.angle)
  return [p.x + p.sx * SIZE * (lx * Math.cos(a) - ly * Math.sin(a)), p.y + SIZE * (lx * Math.sin(a) + ly * Math.cos(a))]
}

/** とまった とき、足が よこぼう に つく ように 体の まんなか を きめる */
function perchCenter(): readonly [number, number] {
  const a = rad(PERCH_ANGLE)
  const hipX = SIZE * (LEG_ROOT[0] * Math.cos(a) - LEG_ROOT[1] * Math.sin(a))
  const hipY = SIZE * (LEG_ROOT[0] * Math.sin(a) + LEG_ROOT[1] * Math.cos(a))
  return [PERCH_FOOT[0] - hipX, PERCH_FOOT[1] - hipY - LEG_LENGTH * SIZE]
}

const HEAD_LOCAL: readonly [number, number] = [-15.5, -3.5]

/** はね の 形。かた(S)から 先(角度 a、ながさ L)へ のびる くさび形 */
function wingPath(a: number, length: number): string {
  const shoulder = [-3, -5] as const
  const pt = (len: number, deg: number) => `${r2(shoulder[0] + len * Math.cos(rad(deg)))} ${r2(shoulder[1] + len * Math.sin(rad(deg)))}`
  return `M${shoulder[0]} ${shoulder[1]} Q${pt(0.55 * length, a - 20)} ${pt(length, a)} Q${pt(0.6 * length, a + 26)} ${shoulder[0] + 5} ${shoulder[1] + 5} Z`
}

/**
 * はやぶさ。よこむき(ひだり むき)で 体の まんなか が 0,0。
 * 上へ かたむけると とまっている すがた に なる(あたまが 上、しっぽ が 下)。
 */
function Falcon({ pose }: { readonly pose: FalconPose }) {
  const dirt = pose.dirt * 0.72
  const tone = (clean: string) => mixColor(clean, MUD, dirt)
  const farWing = pose.wing * 0.85 + 9
  // 足は 体の かたむき に かかわらず ま下へ(体の 外 に 世界の 座標で 描く)
  const legLen = (0.3 + 0.7 * pose.legs) * LEG_LENGTH * SIZE
  const facing = -pose.sx
  return (
    <>
      {pose.legs > 0.02 &&
        ([0, 4.5] as const).map((dx) => {
          const [hx, hy] = toWorld(pose, [LEG_ROOT[0] + dx, LEG_ROOT[1] - dx * 0.2])
          return (
            <g key={dx} stroke={FEATHER.leg} strokeWidth="1.5" strokeLinecap="round" fill="none">
              <path d={`M${r2(hx)} ${r2(hy)} L${r2(hx)} ${r2(hy + legLen)} m${r2(facing * 2.6)} 0 l${r2(-facing * 3.4)} 0 m0 0`} />
            </g>
          )
        })}
      <g transform={`translate(${r2(pose.x)} ${r2(pose.y)}) scale(${r2(pose.sx * SIZE)} ${SIZE}) rotate(${r2(pose.angle)})`}>
        {/* むこうの はね → しっぽ → 体 → むね → あたま → くちばし → てまえの はね */}
        <path d={wingPath(farWing, 29)} fill={tone(FEATHER.dark)} />
        <path d="M10 -4 L30 -5.5 Q34 0 30.5 6 L10 6 Z" fill={tone(FEATHER.dark)} />
        <path d="M24 -4 L31 -4.4 M24 1 L32 1 M24 4.4 L31 4.6" stroke={tone(FEATHER.bar)} strokeWidth="0.8" strokeLinecap="round" fill="none" />
        <ellipse cx="0" cy="0" rx="17" ry="10" fill={tone(FEATHER.back)} />
        <ellipse cx="-2.4" cy="4.2" rx="13" ry="6" fill={tone(FEATHER.belly)} />
        <path d="M-9 3.6 l2.4 1.8 M-4 5 l2.6 1.8 M1 5.4 l2.6 1.6 M6 5 l2.4 1.4" stroke={tone(FEATHER.bar)} strokeWidth="0.9" strokeLinecap="round" fill="none" />
        {/* あたまは 体が かたむいても、まえを むく(くびで 起こす) */}
        <g transform={`rotate(${r2(-pose.angle * 0.9)} -12 -2)`}>
        <circle cx="-15.5" cy="-3.5" r="6.5" fill={tone(FEATHER.hood)} />
        <ellipse cx="-16.8" cy="-0.8" rx="3.7" ry="2.9" fill={tone('#fbfaf6')} />
        <path d="M-17 0.2 q0.6 3.4 1.8 4.6" stroke={tone(FEATHER.hood)} strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <FalconEye eye={pose.eye} />
        <path d="M-21 -6.4 Q-27.4 -5.2 -26 -0.6 Q-25 -2.8 -21.4 -2.6 Z" fill={FEATHER.beak} />
        <circle cx="-23.8" cy="-4.4" r="0.45" fill="#8a6a1f" />
        </g>
        <path d={wingPath(pose.wing, 30)} fill={tone(FEATHER.back)} />
        <path d={wingPath(pose.wing, 30)} fill="none" stroke={tone(FEATHER.dark)} strokeWidth="1" strokeLinejoin="round" opacity="0.55" />
        {/* どろの よごれ */}
        {dirt > 0.02 && (
          <g fill={MUD} opacity={r2(Math.min(1, dirt * 1.3))}>
            <circle cx="-4" cy="-3" r="2.2" />
            <circle cx="7" cy="2" r="2.6" />
            <circle cx="-10" cy="3" r="1.6" />
            <circle cx="14" cy="-2" r="2" />
            <circle cx="-14" cy="-8" r="1.4" />
            <circle cx="3" cy="-9" r="1.8" />
          </g>
        )}
      </g>
    </>
  )
}

/** はやぶさの 目。つかれ・にっこり・ふつう・ぎゅっ・かっと */
function FalconEye({ eye }: { readonly eye: Eye }) {
  const ex = -18.6
  const ey = -5.1
  if (eye === 'happy') return <path d={`M${ex - 1.6} ${ey + 0.6} q1.6 -2.4 3.2 0`} stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" fill="none" />
  if (eye === 'squint') return <path d={`M${ex - 1.6} ${ey - 0.6} l3.2 1.2 M${ex - 1.6} ${ey + 1.8} l3.2 -1.2`} stroke="#ffffff" strokeWidth="1" strokeLinecap="round" fill="none" />
  const r = eye === 'wide' ? 1.9 : 1.4
  return (
    <>
      {eye === 'wide' && <circle cx={ex} cy={ey} r="2.6" fill="#ffffff" />}
      <circle cx={ex} cy={ey} r={r} fill="#ffe27a" />
      <circle cx={ex} cy={ey} r={r * 0.62} fill="#1c1c1c" />
      <circle cx={ex - 0.3} cy={ey - 0.4} r="0.35" fill="#ffffff" />
      {/* つかれた まぶた(目の 上 を おおう) */}
      {eye === 'tired' && <path d={`M${ex - 2} ${ey + 0.1} Q${ex} ${ey - 1.6} ${ex + 2} ${ey + 0.5} L${ex + 2} ${ey - 3} L${ex - 2} ${ey - 3} Z`} fill={FEATHER.hood} />}
    </>
  )
}

/** はやぶさの うごき: とんでくる → 水あび → とびあがる → まわる → とまる → ぶるぶる → はねを ひらく */
function falconAt(t: number): FalconPose {
  const [perchX, perchY] = perchCenter()
  const dirt = 1 - span(t, BATH + 0.3, BATH_END - 0.3)
  const flip = Math.cos(Math.PI * (span(t, BATH_END - 0.3, BATH_END, easeInOut) + span(t, APEX, APEX + 0.25, easeInOut)))
  const base = { dirt, sx: flip, legs: 0 }

  if (t < BATH) {
    // つかれて、ふらふら とんでくる
    const k = span(t, FLY_IN, BATH, easeInOut)
    const x = mix(t, FLY_IN, BATH, 128, BATH_AT[0], easeOut)
    const y = mix(t, FLY_IN, BATH, 8, BATH_AT[1] - 4, easeInOut) + wave(t, 0.9) * 2 * k
    return { ...base, x, y, angle: -16 + wave(t, 0.9) * 4, wing: -24 + wave(t, 0.42) * 46, eye: 'tired' }
  }
  if (t < BATH_END) {
    // 池の上で ばしゃばしゃ。はねを はげしく うごかす
    const bob = Math.abs(wave(t, 0.34)) * -3
    return { ...base, x: BATH_AT[0] + wave(t, 0.8) * 1.5, y: BATH_AT[1] + bob, angle: 10 + wave(t, 0.34) * 3, wing: -22 - wave(t, 0.34, 0.1) * 83, eye: t < BATH_END - 0.6 ? 'happy' : 'open' }
  }
  if (t < DESCEND) {
    // ぱっと とびあがって、右へ。てっぺんで ぐるっと まわる
    const x = mix(t, BATH_END, APEX, BATH_AT[0], APEX_AT[0], easeInOut)
    const y = mix(t, BATH_END, APEX, BATH_AT[1], APEX_AT[1], easeInOut) - Math.sin(span(t, BATH_END, APEX) * Math.PI) * 10
    return { ...base, x, y, angle: 18, wing: -24 + wave(t, 0.3) * 56, eye: 'open' }
  }
  if (t < PERCH) {
    // とまり木へ ふわっと おりる。足を おろし、はねを ばたつかせて ブレーキ
    const k = span(t, DESCEND, PERCH, easeOut)
    const x = mix(t, DESCEND, PERCH, APEX_AT[0], perchX, easeOut)
    const y = mix(t, DESCEND, PERCH, APEX_AT[1], perchY, easeInOut) - Math.sin(k * Math.PI) * 5
    const fold = span(t, PERCH - 0.35, PERCH)
    const flap = -50 + wave(t, 0.26) * 55
    return { ...base, x, y, angle: mix(t, DESCEND, PERCH, 18, PERCH_ANGLE, easeInOut), wing: flap + (6 - flap) * fold, legs: span(t, DESCEND + 0.1, PERCH - 0.25), eye: 'open' }
  }
  // とまって ぶるぶる。そのあと はねを ひらいて とびたつ じゅんび
  const shake = during(t, SHAKE, SHAKE_END - 0.2, 0.12)
  const w = wave(t, 0.13)
  const spread = span(t, SHAKE_END, INK - 0.3, easeInOut)
  return {
    ...base,
    legs: 1,
    x: perchX + w * 1.1 * shake,
    y: perchY,
    angle: PERCH_ANGLE + w * 6 * shake + spread * 4,
    wing: 6 - Math.abs(w) * 12 * shake - spread * 46,
    eye: shake > 0.3 ? 'squint' : spread > 0.5 ? 'wide' : 'open',
  }
}

/** しずく(上が とがった なみだ形)。rot は とがった さきが むく 角度 */
function Drop({ x, y, rot, scale, opacity = 1 }: { readonly x: number; readonly y: number; readonly rot: number; readonly scale: number; readonly opacity?: number }) {
  if (scale <= 0 || opacity <= 0) return null
  return <path d="M0 -3.4 Q2.6 0.8 0 2.6 Q-2.6 0.8 0 -3.4 Z" fill={PALETTE.water} stroke={PALETTE.waterLight} strokeWidth="0.5" opacity={r2(opacity)} transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(rot)}) scale(${r2(scale)})`} />
}

/** 水あびの しぶき。はねの はばたき に あわせて とびちり、また おちる */
function Splash({ t }: SceneProps) {
  const show = during(t, BATH + 0.1, BATH_END - 0.1, 0.2)
  if (show <= 0) return null
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = (((t * 1.6 + i * 0.17) % 1) + 1) % 1
        const spread = (i - 2.5) * 6.4 + (p - 0.5) * (i % 2 === 0 ? 7 : -7)
        const rise = 4 * p * (1 - p)
        return <Drop key={i} x={BATH_AT[0] + spread} y={90 - rise * (22 + (i % 3) * 5)} rot={(i - 2.5) * 22 + (p - 0.5) * 50} scale={0.85 * (0.7 + rise * 0.4)} opacity={show * (0.4 + rise * 0.6)} />
      })}
    </>
  )
}

/** ふるった 水が、字の 氵(1・2・3画目)の 場所へ とんで いく */
const SHAKE_DROPS = [
  { to: [33.5, 16.2] as const, rot: -49, lift: 9 },
  { to: [26.5, 30.7] as const, rot: -52, lift: 6 },
  { to: [28.6, 53.4] as const, rot: 53, lift: 4 },
]

function ShakenDrops({ t }: SceneProps) {
  const from = toWorld({ ...falconAt(SHAKE), angle: PERCH_ANGLE }, [-17, -3])
  return (
    <>
      {SHAKE_DROPS.map((drop, i) => {
        const start = SHAKE + 0.1 + i * 0.28
        const p = span(t, start, start + 0.85)
        if (p <= 0) return null
        const e = easeOut(p)
        const x = from[0] + (drop.to[0] - from[0]) * e
        const y = from[1] + (drop.to[1] - from[1]) * e - Math.sin(e * Math.PI) * drop.lift
        const flying = p < 1 ? Math.atan2(drop.to[0] - from[0], -(drop.to[1] - from[1])) * (180 / Math.PI) : drop.rot
        return <Drop key={i} x={x} y={y} rot={mix(p, 0, 1, flying, drop.rot)} scale={0.8 + e * 0.95} opacity={Math.min(1, p * 6)} />
      })}
    </>
  )
}

/** 水あびの あとの ぴかぴか。4つの とがった ひかり */
function Glints({ t }: SceneProps) {
  const spots = [
    [-14, -22, 0],
    [16, -16, 0.25],
    [-4, 12, 0.5],
  ] as const
  return (
    <>
      {spots.map(([dx, dy, delay], i) => {
        const p = span(t, BATH_END - 0.8 + delay, BATH_END + 0.3 + delay)
        if (p <= 0 || p >= 1) return null
        const s = Math.sin(p * Math.PI) * 1.2
        return <path key={i} d="M0 -3 L0.8 -0.8 L3 0 L0.8 0.8 L0 3 L-0.8 0.8 L-3 0 L-0.8 -0.8 Z" fill="#fff6b0" transform={`translate(${BATH_AT[0] + dx} ${BATH_AT[1] + dy}) scale(${r2(s)})`} />
      })}
    </>
  )
}

/** とまり木。たてぼう(13画目)と よこぼう(12画目) */
function PerchPost({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  return (
    <>
      <ellipse cx="54.5" cy="99" rx={r2(8 * Math.min(1, grow))} ry="1.8" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} origin={[54, 100]}>
        <Bone char={CHAR} n={13} color={PALETTE.bark} width={5.4} />
        <path d="M52.6 70 q1.2 3 0 6 M55.6 84 q-1 3 0 6" stroke={PALETTE.barkDark} strokeWidth="1" strokeLinecap="round" fill="none" />
      </Layer>
      <Layer scaleX={span(t, 0.3, 1.0, backOut)} origin={[54, 75]}>
        <Bone char={CHAR} n={12} color={PALETTE.bark} width={5} />
        <path d="M30 74.4 q3 1.2 6 0 M72 73.8 q3 1.2 6 0" stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" fill="none" />
      </Layer>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const pose = falconAt(t)
  const head = toWorld(pose, HEAD_LOCAL)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Pond t={t} x={POND.x} y={POND.y} rx={19} ry={5.5} fill={span(t, 0, 0.6, easeOut)} ripple={0.9} />
        <PerchPost t={t} />
        <Falcon pose={pose} />
        <Splash t={t} />
        <Glints t={t} />
        <ShakenDrops t={t} />
        <Sweat t={t} x={head[0] + 7} y={head[1] - 5} show={during(t, FLY_IN + 0.3, BATH, 0.2)} dir={1} />
        <Sigh x={head[0] + 3} y={head[1] + 6} p={span(t, FLY_IN + 0.6, BATH - 0.1, easeOut)} show={during(t, FLY_IN + 0.6, BATH - 0.1, 0.2)} dir={1} />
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
    { at: 0, label: '池と とまり木が できる', sound: 'pop' },
    { at: FLY_IN, label: 'どろで よごれた はやぶさが とんでくる' },
    { at: BATH, label: '池で ばしゃばしゃ 水あび', sound: 'pop' },
    { at: BATH_END, label: 'ぴかぴかに なって、ぐるっと まわる' },
    { at: PERCH, label: 'とまり木に とまって、ぶるぶるっと 水を ふるう', sound: 'pop' },
    { at: SHAKE_END, label: 'はねを ひらいて、とびたつ じゅんび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '準 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
