/*
 * 畑(はたけ): かれ草を 火で もやして、やさいの はたけに する。
 *
 * ほね(画と絵の対応)
 *   1・2画目(丶ノ) … 火の 左右に とびちる 火の粉
 *   3画目(ノ)     … 大きく もえあがる 火(ほのおの まんなか)
 *   4画目(丶)     … 火の 右がわの 小さな ほのお
 *   5〜9画目(田)   … はたけ。たがやして できた うね(土の もりあがり)が 田の かたちに ならぶ
 *
 * ながれ
 *   かれ草が いちめんに はえた ところへ、はたけを ほしい 人が 来て こまる
 *   → かれ草の やま に 火を つける。ごうごう もえあがり、火が かれ草を もやして すすむ
 *   → あとの 土を ぼうで たがやして うねを つくる → やさいの 芽が 出て 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「畑」が のこる
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flame, LOOKS, PALETTE, Person, Sweat, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '畑'

/** くぎり の時間(秒) */
const COME = 0.8
const STOP = 2.2
/** 火を つける */
const LIGHT = 2.5
/** 火が かれ草を もやして すすむ */
const SPREAD = 3.5
const SPREAD_END = 5.4
/** たがやす */
const TILL = 5.6
const TILL_END = 7.4
/** やさいの 芽が 出て、よろこぶ */
const SPROUT = 7.3
const INK = 8.8
const DONE = 11.6
const DURATION = 12

const GROUND = 97
/** 人の せたけ(おとなより 少し 小さめ) */
const HEIGHT = 52
/** 火を 見る ばしょ と、たがやす ばしょ(人の こし の x) */
const WATCH_X = 49
const FARM_X = 102

/** 火の もと の x と 地面 */
const FIRE_X = 26
const FIRE_Y = 96
const FIRE_SIZE = 3.8

/** はたけ の 四角(田 の そと わく) */
const PLOT = { x: 53, y: 31, w: 42, h: 51 } as const

const DRY = '#d8bb5a'
const DRY_DARK = '#b0913a'
const ASH = '#5a4a40'

/** かれ草 の 1ほん ぶんの はっぱ(根もと が 0,0) */
function dryBlades(x: number, y: number, size: number): string {
  const h = 7 * size
  const w = 2.4 * size
  return `M${x - w} ${y} Q${x - w * 1.2} ${y - h * 0.6} ${x - w * 2} ${y - h} Q${x - w * 0.2} ${y - h * 0.5} ${x} ${y} Z M${x - w * 0.3} ${y} Q${x - w * 0.1} ${y - h * 0.8} ${x + w * 0.3} ${y - h * 1.15} Q${x + w * 0.9} ${y - h * 0.5} ${x + w * 0.8} ${y} Z M${x + w * 0.6} ${y} Q${x + w * 1.4} ${y - h * 0.5} ${x + w * 2.3} ${y - h * 0.9} Q${x + w * 1.8} ${y - h * 0.3} ${x + w * 1.8} ${y} Z`
}

/** かれ草の やま(火の もと)。もえて だんだん ひくく なる */
function HayPile({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const burnt = span(t, LIGHT + 0.3, INK - 0.3)
  const k = grow * (1 - burnt * 0.75)
  if (k <= 0) return null
  return (
    <Layer scale={k} origin={[FIRE_X, GROUND - 0.5]}>
      <ellipse cx={FIRE_X} cy={GROUND - 0.5} rx="15" ry="2.6" fill={DRY_DARK} />
      {[-9, -5, -1, 3, 7].map((dx, i) => (
        <path key={dx} d={dryBlades(FIRE_X + dx, GROUND - 0.6, 1.5 + (i % 2) * 0.4)} fill={i % 2 ? DRY : DRY_DARK} />
      ))}
      {[-7, -2, 4].map((dx, i) => (
        <path key={dx} d={dryBlades(FIRE_X + dx, GROUND - 4, 1.7)} fill={i % 2 ? DRY_DARK : DRY} />
      ))}
    </Layer>
  )
}

/** はたけの ある おか。右へ せりあがる なだらかな 野原(はたけが 空に うかばない ように) */
function Hillside({ t }: SceneProps) {
  const appear = span(t, 0.05, 0.6)
  return (
    <g opacity={appear}>
      <path d="M44 99 Q47 52 60 33 Q78 22 109 24 V99 Z" fill="#b9e2a0" />
      <path d="M44 99 Q47 52 60 33 Q62 31 64 30 Q50 52 50 99 Z" fill="#a4d58b" />
    </g>
  )
}

/** かれ草の はたけ予定地。火が とおる ところ から、土(はい色 → 土)に かわる */
function Plot({ t }: SceneProps) {
  const appear = span(t, 0.1, 0.8)
  const front = span(t, SPREAD, SPREAD_END, easeInOut)
  const burntW = PLOT.w * front
  const tufts: readonly (readonly [number, number, number])[] = [
    [58, 44, 1.2], [70, 38, 1.0], [86, 40, 1.2], [78, 50, 1.0], [60, 58, 1.1], [90, 56, 1.0], [72, 64, 1.2], [84, 70, 1.1], [60, 74, 1.0], [92, 76, 1.0],
  ]
  const soil = mix(t, TILL, TILL_END, 0, 1)
  return (
    <g opacity={appear}>
      <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} rx="3" fill={DRY} />
      {/* もえた あと: はいいろ → たがやされて 土の いろ */}
      {burntW > 0 && <rect x={PLOT.x} y={PLOT.y} width={Math.max(0, burntW)} height={PLOT.h} rx="3" fill={soil > 0 ? PALETTE.soil : ASH} />}
      {burntW > 0 && soil > 0 && <rect x={PLOT.x} y={PLOT.y} width={Math.max(0, burntW)} height={PLOT.h} rx="3" fill={ASH} opacity={1 - soil} />}
      {tufts.map(([x, y, s]) => {
        // 火の さき が こえた 草 は きえる
        const gone = x - PLOT.x < burntW - 1
        if (gone) return null
        return <path key={`${x}-${y}`} d={dryBlades(x, y, s)} fill={DRY_DARK} />
      })}
    </g>
  )
}

/** 火が はたけ の かれ草 を もやして すすむ。小さな ほのお が ならんで 右へ */
function Spread({ t }: SceneProps) {
  const p = span(t, SPREAD, SPREAD_END, easeInOut)
  const show = during(t, SPREAD - 0.1, SPREAD_END + 0.3, 0.25)
  if (show <= 0) return null
  const fx = PLOT.x + PLOT.w * p
  return (
    <g opacity={show}>
      {[36, 47, 58, 69, 78].map((y, i) => (
        <Flame key={y} t={t + i * 0.13} x={Math.min(fx + (i % 2) * 1.5, PLOT.x + PLOT.w - 1)} y={y + 5} size={0.55 + (i % 2) * 0.12} glow={false} />
      ))}
    </g>
  )
}

/** 大きな 火。3画目 は ほのお の まんなか、4画目 は 右の 小さな ほのお、1・2画目 は 火の粉 */
function BigFire({ t }: SceneProps) {
  const lit = span(t, LIGHT, LIGHT + 0.9, backOut)
  const die = 1 - span(t, INK - 0.4, INK + 0.4)
  const k = Math.max(0, lit) * die
  if (k <= 0) return null
  const flick = wave(t, 0.5) * 0.04
  return (
    <>
      <circle cx={FIRE_X} cy={FIRE_Y - 26} r={24 * k} fill={PALETTE.flameCore} opacity="0.2" />
      <Flame t={t} x={FIRE_X} y={FIRE_Y} size={FIRE_SIZE * k * (1 + flick)} glow={false} />
      {/* 右の 小さな ほのお(4画目) */}
      <Flame t={t + 0.2} x={36.5} y={FIRE_Y - 12} size={1.5 * k} glow={false} />
      <Sparks t={t} k={k} />
    </>
  )
}

/** 火の粉 2つ(1・2画目 の あたり)。ふわっと うかんで きえる、をくりかえす */
function Sparks({ t, k }: { readonly t: number; readonly k: number }) {
  const spec = [
    { x: 13.4, y: 52, dx: 6.4, dy: -14, phase: 0, size: 1.4 },
    { x: 42.2, y: 47, dx: -9.6, dy: -17.7, phase: 0.45, size: 1.5 },
  ]
  return (
    <>
      {spec.map((s) => {
        const p = ((((t - LIGHT) * 0.7 + s.phase) % 1) + 1) % 1
        return (
          <g key={s.x} opacity={k * Math.sin(p * Math.PI)}>
            <circle cx={s.x + s.dx * p} cy={s.y + s.dy * p} r={s.size * (1 - p * 0.5)} fill={PALETTE.ember} />
            <circle cx={s.x + s.dx * p} cy={s.y + s.dy * p} r={s.size * 0.5 * (1 - p * 0.5)} fill={PALETTE.flameCore} />
          </g>
        )
      })}
    </>
  )
}

/** やさい の 芽(根もと が x, y)。ふたば と、土から のぞく だいこん */
function Sprout({ t, x, y, delay }: { readonly t: number; readonly x: number; readonly y: number; readonly delay: number }) {
  const g = span(t, SPROUT + delay, SPROUT + delay + 0.6, backOut)
  if (g <= 0) return null
  const sway = wave(t, 2.2, delay * 3) * 3
  return (
    <Layer x={x} y={y} scale={Math.max(0, g)} origin={[0, 0]}>
      <Layer rotate={sway} origin={[0, 0]}>
        <ellipse cx="0" cy="0.6" rx="2.2" ry="1.2" fill="#fff6e8" />
        <path d="M0 0 Q-1.2 -4 -4.4 -6.4 Q-1.4 -6.4 0 -3.4 Q0.4 -7 2 -9.4 Q3.2 -6 1 -3 Q3 -5.6 5 -5.6 Q3.4 -2.4 0 0 Z" fill={PALETTE.leaf} />
        <path d="M0 0 Q0 -3 -0.6 -5" fill="none" stroke={PALETTE.leafDark} strokeWidth="0.6" strokeLinecap="round" />
      </Layer>
    </Layer>
  )
}

/** うね(5〜9画目)。たがやすと 土が もりあがって、田の かたちに ならぶ */
function Ridges({ t }: SceneProps) {
  const order = [5, 6, 7, 8, 9]
  const per = (TILL_END - TILL) / order.length
  return (
    <>
      {order.map((n, i) => {
        const a = TILL + i * per * 0.9
        const p = span(t, a, a + per * 1.1)
        return (
          <g key={n}>
            <Bone char={CHAR} n={n} color={PALETTE.soilDark} width={3.6} to={p} />
            <Bone char={CHAR} n={n} color="#946440" width={1.6} to={p} />
          </g>
        )
      })}
    </>
  )
}

/** 人。1か所で 描く: 来る → 火を 見る → はたけの 横へ → たがやす → よろこぶ */
function Farmer({ t }: SceneProps) {
  const come = walk(t, { from: 130, to: WATCH_X, start: COME, end: STOP, build: 'adult', height: HEIGHT, armSwing: 14 })
  const go = walk(t, { from: WATCH_X, to: FARM_X, start: SPREAD - 0.1, end: SPREAD + 1.4, build: 'adult', height: HEIGHT })
  const watching = t < SPREAD - 0.1
  const base = t < SPREAD - 0.1 ? come : go
  const arrived = t >= SPREAD + 1.4
  // 立ちどまって 火を見る あいだは、おなじ 向き(ひだり)。はたけへ 行く ときは 右、ついたら ひだりへ ふりむく
  const turnL = turnAround(t, STOP, 'left', 'left')
  const turnBack = turnAround(t, SPREAD + 1.4, 'right', 'left')
  const place = !watching ? (arrived ? turnBack : {}) : t >= STOP ? turnL : {}
  const tilling = span(t, TILL, TILL + 0.3) * (1 - span(t, TILL_END, TILL_END + 0.3))
  const hit = Math.max(0, Math.sin(((t - TILL) * Math.PI * 2) / 0.9)) * tilling
  const joy = span(t, SPROUT + 0.5, SPROUT + 0.9)
  const hop = Math.abs(wave(t - SPROUT, 0.6)) * 2.2 * during(t, SPROUT + 0.5, INK - 0.2, 0.15)
  const face: Expression = t < STOP ? 'worried' : t < LIGHT + 0.8 ? 'surprised' : t < SPREAD + 1.4 ? 'smile' : t < SPROUT + 0.5 ? 'strain' : 'joy'
  let pose: PersonPose = base.pose
  if (t >= STOP && watching) {
    // 火を 見ながら、うで を ひたいの 前に かざして まぶしそう
    const shield = span(t, LIGHT + 0.2, LIGHT + 0.6)
    pose = { leftArm: { swing: 4, bend: 8 }, rightArm: { swing: 6 + 130 * shield, bend: 6 + 70 * shield }, head: -4 }
  } else if (arrived) {
    // ぼうを もって、うねの 上を たたく
        const lift = 1 - hit
    pose = joy > 0 ? { leftArm: { swing: 150 * joy, bend: 12 }, rightArm: { swing: 160 * joy, bend: 12 } } : { rightArm: { to: [95, 66 - 8 * lift] }, leftArm: { swing: 18, bend: 20 }, torso: 6 * hit }
  }
  const tools = arrived && joy <= 0 ? ({ right: { kind: 'stick', tip: [87, 72 + 5 * hit] } } as const) : undefined
  return <Person {...base} {...place} y={GROUND} build="adult" height={HEIGHT} look={{ ...LOOKS.man, top: '#4f8f6a' }} face={face} pose={pose} lift={hop} tools={tools} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[4, 100]} />
        <Hillside t={t} />
        <Plot t={t} />
        <Ridges t={t} />
        <Sprout t={t} x={63} y={48} delay={0} />
        <Sprout t={t} x={83} y={46} delay={0.2} />
        <Sprout t={t} x={64} y={72} delay={0.4} />
        <Sprout t={t} x={84} y={71} delay={0.6} />
        <Spread t={t} />
        <HayPile t={t} />
        <BigFire t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.1)}>
          <Farmer t={t} />
          <Sweat t={t} x={WATCH_X - 6} y={GROUND - HEIGHT - 1} show={during(t, LIGHT + 0.8, SPREAD, 0.2)} />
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
    { at: 0, label: 'かれ草が いちめんに はえる', sound: 'pop' },
    { at: COME, label: 'はたけに したい人が 来て こまる' },
    { at: LIGHT, label: 'かれ草に 火を つける', sound: 'pop' },
    { at: SPREAD, label: '火が かれ草を もやして すすむ' },
    { at: TILL, label: '土を たがやして うねを つくる' },
    { at: SPROUT, label: 'やさいの 芽が 出て 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '畑 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
