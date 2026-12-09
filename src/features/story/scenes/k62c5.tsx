/*
 * 担(たん・かつぐ/うけもつ): 朝日の なか、手で 金魚に えさ。ぼくの たんとう。
 *
 * ほね(画と絵の対応)
 *   扌(て)
 *     1画目(一)  … 金魚ばちの ほうへ のばした 手と うで(えさを あげる 手)
 *     2画目(丨)  … 男の子の どう と あし(ふみ台に のって 立つ)
 *     3画目(ノ)  … ふみ台の よこに のびた もう一方の うで
 *   旦(ひので)
 *     4・5・6・7画目 … 金魚ばち(わく と、水めん と、水の そこ)。朝日が のぼる 日の 形 とも かさなる
 *     8画目(一)  … 金魚ばちを のせた たなの 下の ゆか(朝日の のぼる 地平線 と おなじ 横の線)
 *
 * ながれ
 *   まだ うす暗い 朝。ねむい 男の子が 目を こする
 *   → まどに 朝日が のぼって、へやが あかるくなる。金魚が おなかを すかせて 水めんに あつまってくる
 *   → 「はっ」 ぼくの かかり だった!  ふみ台に のって 手を のばし、えさを ぱらぱら
 *   → 金魚が ぱくぱく。男の子は にっこり
 *   → ほね が ひかり、絵が うすくなって 字「担」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixColor, mixLimb, Notice, PALETTE, Person, personRig, Room, type PersonPose } from '../sceneFigures'

const CHAR = '担'

/** くぎり の時間(秒) */
const RUB = 0.3 // 目を こする
const SUN_UP = 0.6 // 朝日が のぼりはじめる
const SUN_FULL = 3.4 // 朝日が のぼりきる
const HUNGRY = 2.6 // 金魚が 水めんに あつまる
const NOTICE = 3.0 // 「はっ」
const REACH = 3.6 // 手を のばす
const FEED = 4.9 // えさを まく
const JOY = 6.6 // うれしい
const INK = 8.0
const DONE = 11
const DURATION = 12

const FLOOR = 84 // かべ と ゆか の さかい
const BASE = 90 // たな と ふみ台 の 足もと
const KID_X = 36
const STOOL_TOP = 76 // ふみ台の 上の 面。男の子の 足が つく
const HAND_UP: readonly [number, number] = [53, 31] // えさを まく 手

/** 金魚ばち(4〜7画目の わく) */
const TANK = { x: 53, top: 23, width: 32, bottom: 70, water: 46 } as const

const KID = { x: KID_X, y: STOOL_TOP, build: 'child', height: 44, facing: 'right', look: LOOKS.boy } as const
/** 頭の 場所(体が かたむかない ときの もの) */
const HEAD0 = personRig(KID).world.head

const hang = { swing: 3, bend: 8 } as const

/** 男の子の かっこう と 気持ち */
function kidAt(t: number): { readonly pose: PersonPose; readonly face: 'sleepy' | 'surprised' | 'worried' | 'normal' | 'smile' | 'joy'; readonly head: number } {
  const dawn = span(t, SUN_UP, SUN_FULL)
  // 目を こする → おろす
  const rub = span(t, RUB, RUB + 0.5) * (1 - span(t, 1.9, 2.5))
  const eye: readonly [number, number] = [HEAD0[0] + 4 + wave(t, 0.45) * 1.1, HEAD0[1] + 1.5]
  const first = mixLimb(hang, { to: eye }, rub)
  // えさを まく 手: のばして、ぱらぱら ふる。まいたら おろす
  const reach = span(t, REACH, REACH + 0.9, easeInOut)
  const shake = during(t, FEED, FEED + 1.6, 0.2)
  const target: readonly [number, number] = [HAND_UP[0] + wave(t, 0.32) * 1.1 * shake, HAND_UP[1] + wave(t, 0.32, 0.25) * 0.9 * shake]
  const lowered = mixLimb(mixLimb(first, { to: HAND_UP }, reach), hang, span(t, FEED + 1.9, FEED + 2.6, easeInOut))
  const holding = reach > 0 && t < FEED + 1.9 ? mixLimb(first, { to: target }, reach) : lowered
  const nod = t < 2.4 ? 6 + wave(t, 1.6) * 3 * (1 - dawn) : t < REACH ? 0 : -6 * reach * (1 - span(t, FEED + 1.9, FEED + 2.6))
  const face = t < 2.5 ? 'sleepy' : t < REACH + 0.4 ? 'surprised' : t < FEED ? 'worried' : t < FEED + 0.9 ? 'normal' : t < JOY ? 'smile' : 'joy'
  return { pose: { leftArm: holding, rightArm: { swing: -6, bend: 14 }, torso: t < 2.4 ? 3 : 0, head: nod }, face, head: nod }
}

/** 金魚 1ぴき(右むき の 形を かいて、dir で むきを かえる) */
function Goldfish({ x, y, dir, t, open, size = 1 }: { readonly x: number; readonly y: number; readonly dir: number; readonly t: number; readonly open: number; readonly size?: number }) {
  const wag = wave(t, 0.55, x * 0.05) * 16
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(dir * size).toFixed(2)} ${size})`}>
      <g transform={`rotate(${wag.toFixed(1)} -3 0)`}>
        <path d="M-3 0 L-7.8 -3.2 Q-6.2 0 -7.8 3.2 Z" fill="#ff7a2e" opacity="0.9" />
      </g>
      <path d="M-1.4 -2.5 Q0.4 -5 2.2 -2.4 Z" fill="#ff7a2e" />
      <ellipse cx="0" cy="0" rx="4.4" ry="3" fill="#ff8a3d" />
      <ellipse cx="0.4" cy="1.1" rx="2.7" ry="1.1" fill="#ffb877" />
      {open > 0.05 && <ellipse cx="4.2" cy="0.3" rx={0.6 + open * 0.5} ry={0.5 + open * 0.8} fill="#a8421a" />}
      <circle cx="2.4" cy="-0.7" r="0.75" fill="#2a1a12" />
      <circle cx="2.6" cy="-0.95" r="0.25" fill="#ffffff" />
    </g>
  )
}

/** 金魚の いち。ふだんは ゆっくり およぎ、おなかが すくと 水めんに あつまり、えさを たべる */
function fishState(t: number, i: number) {
  const home = [[66, 58], [75, 61], [62, 63]][i]
  const gather = [[58.5, 49.5], [66, 51.5], [74, 49.5]][i]
  const swim = (tt: number) => [home[0] + wave(tt, 3.2 + i * 0.7, i * 0.3) * 6, home[1] + wave(tt, 2.3 + i * 0.4, i * 0.2) * 2.4]
  const up = span(t, HUNGRY + i * 0.15, HUNGRY + 1 + i * 0.15, easeInOut) * (1 - span(t, FEED + 2.4, FEED + 3.2, easeInOut))
  const now = swim(t)
  const next = swim(t + 0.06)
  const x = mix(up, 0, 1, now[0], gather[0] + wave(t, 0.9, i) * 0.8 * up)
  const y = mix(up, 0, 1, now[1], gather[1] + wave(t, 0.7, i * 0.4) * 0.5)
  const dir = up > 0.5 ? -1 : next[0] >= now[0] ? 1 : -1
  const eating = during(t, FEED + 0.5, FEED + 2.4, 0.15)
  const hungry = during(t, HUNGRY + 1, FEED + 0.5, 0.2)
  const open = Math.max(eating, hungry * 0.7) * (0.5 + 0.5 * wave(t, 0.42, i * 0.3))
  return { x, y, dir, open }
}

function Tank({ t }: SceneProps) {
  const { x, top, width, bottom, water } = TANK
  const fishes = [0, 1, 2].map((i) => ({ i, ...fishState(t, i) }))
  const weed = (px: number, h: number, phase: number) => `M${px} ${bottom - 3} q${(wave(t, 2.6, phase) * 1.4 - 1.6).toFixed(2)} ${-h / 2} ${(wave(t, 2.6, phase) * 2).toFixed(2)} ${-h}`
  return (
    <>
      {/* ガラス の おく と 水 */}
      <rect x={x} y={top} width={width} height={bottom - top} rx="1.5" fill="#eaf6fb" opacity="0.55" />
      <rect x={x + 0.8} y={water} width={width - 1.6} height={bottom - water - 0.8} fill={PALETTE.water} opacity="0.8" />
      <rect x={x + 0.8} y={bottom - 4} width={width - 1.6} height="3.2" fill="#ead7a2" />
      <path d={weed(x + 5, 14, 0)} fill="none" stroke={PALETTE.leafDark} strokeWidth="1.4" strokeLinecap="round" />
      <path d={weed(x + 8, 10, 1)} fill="none" stroke={PALETTE.leaf} strokeWidth="1.2" strokeLinecap="round" />
      <path d={weed(x + width - 6, 12, 2)} fill="none" stroke={PALETTE.leafDark} strokeWidth="1.4" strokeLinecap="round" />
      {fishes.map((f) => (
        <Goldfish key={f.i} x={f.x} y={f.y} dir={f.dir} t={t} open={f.open} size={0.92} />
      ))}
      <Bubbles t={t} x={fishes[0].x - 4.6} y={fishes[0].y - 1} />
      <Flakes t={t} />
      {/* 水めん の ひかり と ガラス の ふち */}
      <path d={`M${x + 0.8} ${water} H${x + width - 0.8}`} stroke="#d6f0ff" strokeWidth="0.9" />
      <rect x={x} y={top} width={width} height={bottom - top} rx="1.5" fill="none" stroke="#9fc3d4" strokeWidth="1.2" />
      <path d={`M${x + 3} ${top + 4} V${top + 16}`} stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
    </>
  )
}

/** 金魚が 「ぱくぱく」 した あとの あわ */
function Bubbles({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, HUNGRY + 1, FEED + 2.4, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#ffffff" strokeWidth="0.5">
      {[0, 0.5].map((off) => {
        const p = ((t * 0.9 + off) % 1)
        const by = y - p * (y - TANK.water - 1)
        return <circle key={off} cx={x + Math.sin(p * 6 + off * 9) * 0.7} cy={by} r={0.6 + (1 - p) * 0.7} />
      })}
    </g>
  )
}

/** えさ(小さな つぶ)。手から ぱらぱら おちて、水めんで うき、金魚に たべられる */
function Flakes({ t }: SceneProps) {
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const t0 = FEED + i * 0.2
        if (t < t0) return null
        const fall = span(t, t0, t0 + 0.5)
        const sink = span(t, t0 + 0.5, t0 + 1.6)
        const eaten = 1 - span(t, t0 + 1.2, t0 + 1.7)
        const x = HAND_UP[0] + 2.6 + (i % 4) * 2.4 + sink * 1.2
        const y = HAND_UP[1] + 2 + fall * (TANK.water - HAND_UP[1] - 1.5) + sink * 4.5
        return <circle key={i} cx={x} cy={y} r="0.85" fill={i % 2 ? '#e4a23a' : '#c9742a'} opacity={eaten} />
      })}
    </>
  )
}

/** 地平線(sill)より 上に 出ている 円の 部分(clipPath を つかわずに のぼる ようすを 見せる) */
function risenSun(cx: number, cy: number, r: number, sill: number): string {
  if (cy - r >= sill) return ''
  if (cy + r <= sill) return `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`
  const dy = sill - cy
  const half = Math.sqrt(r * r - dy * dy)
  return `M${(cx - half).toFixed(2)} ${sill} A${r} ${r} 0 ${dy > 0 ? 1 : 0} 1 ${(cx + half).toFixed(2)} ${sill} Z`
}

/** まどの 朝日。のぼるにつれて そらが あかるくなる */
function SunWindow({ t }: SceneProps) {
  const dawn = span(t, SUN_UP, SUN_FULL, easeOut)
  const win = { x: 91, y: 18, w: 15, h: 26 }
  const sky = mixColor(mixColor('#2c3a6b', '#f6a9a0', Math.min(1, dawn * 2)), '#cfe9fb', Math.max(0, dawn * 2 - 1))
  const sunY = win.y + win.h + 7 - dawn * 21
  const rays = span(t, SUN_UP + 1.2, SUN_FULL)
  const sill = win.y + win.h - 3 // 地平線(これより下は 見えない)
  return (
    <g>
      <rect x={win.x - 1.4} y={win.y - 1.4} width={win.w + 2.8} height={win.h + 2.8} rx="0.8" fill={PALETTE.furniture} />
      <rect x={win.x} y={win.y} width={win.w} height={win.h} fill={sky} />
      <circle cx={win.x + win.w / 2} cy={sunY} r="7" fill="#ffe27a" opacity={0.3 * rays} />
      <path d={risenSun(win.x + win.w / 2, sunY, 5.2, sill)} fill="#ffd24a" />
      <rect x={win.x} y={sill} width={win.w} height={win.y + win.h - sill} fill="#7fae7a" />
      <path d={`M${win.x + win.w / 2} ${win.y} v${win.h} M${win.x} ${win.y + win.h / 2} h${win.w}`} stroke={PALETTE.furniture} strokeWidth="1" />
      <rect x={win.x - 2.4} y={win.y + win.h + 1.2} width={win.w + 4.8} height="1.6" rx="0.6" fill={PALETTE.furnitureDark} />
    </g>
  )
}

/** たな(金魚ばちを のせる)と ふみ台。4〜7画目の 下、8画目の 上 */
function Cabinet() {
  return (
    <>
      <ellipse cx="69" cy={BASE + 0.8} rx="22" ry="2.2" fill="#000000" opacity="0.1" />
      <rect x="50" y="70" width="38" height={BASE - 70} rx="1.6" fill={PALETTE.furnitureLight} />
      <rect x="50" y="70" width="38" height="2.2" rx="1" fill={PALETTE.furniture} />
      <path d={`M69 73 V${BASE - 1.5}`} stroke={PALETTE.furnitureDark} strokeWidth="0.7" />
      <circle cx="66.6" cy="80" r="0.9" fill={PALETTE.furnitureDark} />
      <circle cx="71.4" cy="80" r="0.9" fill={PALETTE.furnitureDark} />
    </>
  )
}

function Stool() {
  return (
    <>
      <ellipse cx={KID_X} cy={BASE + 0.6} rx="13" ry="1.8" fill="#000000" opacity="0.1" />
      <path d={`M${KID_X - 10} ${STOOL_TOP + 2} L${KID_X - 11.5} ${BASE} M${KID_X + 10} ${STOOL_TOP + 2} L${KID_X + 11.5} ${BASE}`} stroke={PALETTE.furnitureDark} strokeWidth="1.8" strokeLinecap="round" />
      <rect x={KID_X - 13} y={STOOL_TOP} width="26" height="3" rx="1.2" fill={PALETTE.furnitureLight} />
      <rect x={KID_X - 13} y={STOOL_TOP + 2} width="26" height="1.1" rx="0.5" fill={PALETTE.furniture} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const dawn = span(t, SUN_UP, SUN_FULL, easeOut)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const headR = personRig({ ...KID, pose: kid.pose }).body.headR * personRig(KID).scale
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} time={mix(t, SUN_UP, SUN_FULL, 1.7, 0, easeOut)} window={null} floorColor={PALETTE.floorWood} />
        <Cabinet />
        <Tank t={t} />
        {/* うす暗い 朝は へや ぜんたい を 少し くらく する(男の子 と まど は あかるい まま) */}
        <rect x="-2" y="-2" width="113" height="113" fill="#1d2550" opacity={0.3 * (1 - dawn)} />
        <SunWindow t={t} />
        <Stool />
        <Person {...KID} pose={kid.pose} face={kid.face} />
        <Notice x={HEAD0[0] + 1} y={HEAD0[1] - 3} r={headR} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
        <Hearts t={t} x={HEAD0[0] + 4} y={HEAD0[1] - headR - 3} show={during(t, JOY + 0.2, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'ねむい 朝。男の子が 目を こする', sound: 'pop' },
    { at: SUN_UP, label: '朝日が のぼって、へやが あかるくなる' },
    { at: HUNGRY, label: '金魚が おなかを すかせて あつまる' },
    { at: NOTICE, label: 'はっ! ぼくの かかり だった', sound: 'pop' },
    { at: REACH, label: '手を のばして えさを あげる' },
    { at: FEED, label: 'ぱらぱら、金魚が ぱくぱく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '担 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
