/*
 * 宣(せん): うんどうかいの あさ、テントの 下の ぶたいで、朝日を あびて 大きく 宣言(せんげん)。
 *
 * ほね(画と絵の対応)
 *   1画目      … テントの てっぺんの しま(まんなかの 白い すじ)と、はたの ぼう
 *   2画目      … テントの 左の はしら
 *   3画目      … テントの やね(ふち かざり)の 下がわ
 *   4画目      … はしら と はしら の あいだに わたした、ちいさな はた の ひも
 *   5・6画目   … 朝日(まるい お日さま)の 左がわ と 外がわ
 *   7画目      … 左右に ひろげた 男の子の りょううで(かた の たかさ)
 *   8画目      … 朝日の 下がわ
 *   9画目      … ぶたいの いた(ゆか)
 *   (宀 = テントの やね、亘 = ぶたいの 上の 朝日。お日さまは まるいので、字の 四角と だいたい 同じ 場所)
 *
 * ながれ
 *   朝。テントと ぶたいが できる(お日さまは まだ おかの うしろ)
 *   → 男の子が あるいてきて、まんなかに 立つ。みんなの まえで きんちょう(あせ・こまった 顔)
 *   → ふうっと 大きく いきを すう。そのとき お日さまが おかの 上に ぐんぐん のぼる
 *   → 男の子は はっと 見上げて、ひかりを あびて 元気が わく
 *   → りょううでを ひろげて 「がんばります!」と 大きな こえ。とまっていた 小鳥が おどろいて とびたつ
 *   → ほね が ひかって、絵が うすくなり、字「宣」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hills, LOOKS, Meadow, mixLimb, PALETTE, Person, personRig, Notice, Sigh, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '宣'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const TURN = 2.7
const NERVOUS = 3.1
/** ふうっと いきを すう */
const BREATH = 4.0
/** 見上げて、はっと する */
const NOTICE = 4.6
/** りょううでを ひろげて 大きな こえ */
const SHOUT = 5.3
const INK = 6.9
const DONE = 10.0
const DURATION = 10.8

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── 場所 ───── */
const STAGE_TOP = 93
const STAGE_X = 14
const STAGE_W = 82
const CENTER_X = 55
const KID_HEIGHT = 44
/** はしら の x(ひだり = 2画目) */
const POST_L = 17.5
const POST_R = 92
/** テントの やね */
const ROOF_APEX: Pt = [54.5, 13]
const ROOF_LEFT = 15
const ROOF_RIGHT = 94
const ROOF_BASE = 23.5
const STRIPES = 9
/** 朝日 */
const SUN_X = 55
const SUN_Y = 64
const SUN_R = 17

const RED = '#e5573f'
const CANVAS = '#fff8ea'
const WOOD = '#c98f5a'
const WOOD_DARK = '#a5764b'
const FLAGS = ['#e5573f', '#ffd24a', '#4f9be0', '#55b86e']

/* ───── テント ───── */

/** やね の しま(まんなかの 1本 が 1画目)と、ふち かざり(下がわが 3画目) */
function Roof() {
  const w = (ROOF_RIGHT - ROOF_LEFT) / STRIPES
  const bx = (i: number): number => ROOF_LEFT + w * i
  return (
    <>
      <polygon points={`${ROOF_LEFT},${ROOF_BASE} ${ROOF_APEX[0]},${ROOF_APEX[1]} ${ROOF_RIGHT},${ROOF_BASE}`} fill={RED} />
      {Array.from({ length: STRIPES }, (_, i) =>
        i % 2 === 0 ? <polygon key={i} points={`${ROOF_APEX[0]},${ROOF_APEX[1]} ${bx(i)},${ROOF_BASE} ${bx(i + 1)},${ROOF_BASE}`} fill={CANVAS} /> : null,
      )}
      {/* ふち かざり: まるく たれた ぬの */}
      {Array.from({ length: STRIPES }, (_, i) => {
        const x0 = bx(i)
        const x1 = bx(i + 1)
        const r = w / 2
        return <path key={i} d={`M${x0} ${ROOF_BASE - 1.2} H${x1} V${ROOF_BASE + 2.4} A${r} ${r} 0 0 1 ${x0} ${ROOF_BASE + 2.4} Z`} fill={i % 2 === 0 ? CANVAS : RED} />
      })}
      <rect x={ROOF_LEFT} y={ROOF_BASE - 1.8} width={ROOF_RIGHT - ROOF_LEFT} height="1.2" fill="#00000014" />
    </>
  )
}

/** てっぺん の はた(ぼう は 1画目の はじまり) */
function Finial({ t }: SceneProps) {
  const flap = wave(t, 0.8) * 0.8
  return (
    <>
      <line x1={ROOF_APEX[0]} y1="6" x2={ROOF_APEX[0]} y2={ROOF_APEX[1] + 0.6} stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" />
      <path d={`M${ROOF_APEX[0] + 0.5} 6.2 Q${ROOF_APEX[0] + 4} ${6 + flap} ${ROOF_APEX[0] + 7} ${7.6 + flap * 1.4} Q${ROOF_APEX[0] + 4} ${9.4 + flap} ${ROOF_APEX[0] + 0.5} 9.4 Z`} fill="#4f9be0" />
    </>
  )
}

/** はしら と はた の ひも(ひもが 4画目) */
function Posts({ t }: SceneProps) {
  const sway = wave(t, 1.3)
  return (
    <>
      {[POST_L, POST_R].map((x) => (
        <g key={x}>
          <rect x={x - 1.1} y={ROOF_BASE + 4} width="2.2" height={STAGE_TOP - ROOF_BASE - 4} rx="1" fill={PALETTE.barkDark} />
          <rect x={x - 0.5} y={ROOF_BASE + 4} width="0.7" height={STAGE_TOP - ROOF_BASE - 4} rx="0.35" fill="#ffffff" opacity="0.3" />
        </g>
      ))}
      {/* ひもに ならべた 小さな はた(かぜで ゆれる) */}
      <path d={`M${POST_L} 34.6 Q${(POST_L + POST_R) / 2} 36.2 ${POST_R} 34.6`} fill="none" stroke="#7d6a58" strokeWidth="0.5" />
      {Array.from({ length: 11 }, (_, i) => {
        const k = (i + 0.5) / 11
        const x = lerp(POST_L, POST_R, k)
        const y = 34.6 + 1.6 * 4 * k * (1 - k) * 0.5 + 0.3
        const flutter = sway * 0.5 * (i % 2 === 0 ? 1 : -1)
        return <path key={i} d={`M${x - 2} ${y} L${x + 2} ${y} L${x + flutter} ${y + 4.6}Z`} fill={FLAGS[i % FLAGS.length]} />
      })}
    </>
  )
}

/** ぶたい: 木の いた(上の ふちが 9画目) */
function Stage() {
  return (
    <>
      <rect x={STAGE_X} y={STAGE_TOP - 0.3} width={STAGE_W} height="3" rx="0.8" fill={WOOD} />
      <rect x={STAGE_X} y={STAGE_TOP + 2.6} width={STAGE_W} height="8" fill={WOOD_DARK} />
      {[28, 48, 68, 86].map((x) => (
        <line key={x} x1={x} y1={STAGE_TOP + 3.6} x2={x} y2={STAGE_TOP + 9.4} stroke="#00000022" strokeWidth="0.6" />
      ))}
    </>
  )
}

/** 朝日: おかの うしろから のぼる。のぼると まわりが あかるくなる */
function Dawn({ t }: SceneProps) {
  const rise = span(t, 2.4, SHOUT + 0.5, easeOut)
  const cy = lerp(SUN_Y + 44, SUN_Y, rise)
  const shimmer = 1 + wave(t, 0.7) * 0.03
  return (
    <>
      <circle cx={SUN_X} cy={cy} r={(SUN_R + 9) * shimmer} fill="#fff1b8" opacity={0.35 * rise} />
      <circle cx={SUN_X} cy={cy} r={(SUN_R + 4) * shimmer} fill="#fff1b8" opacity={0.6 * rise} />
      <circle cx={SUN_X} cy={cy} r={SUN_R} fill={PALETTE.sun} />
    </>
  )
}

/* ───── 男の子 ───── */

/** りょううでを ひろげた かっこう(かた の たかさ で よこ。手先が 7画目の 線に のる) */
const SPREAD: Limb = { swing: 92, bend: 4 }
const HANG: Limb = { swing: 3, bend: 8 }

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: CENTER_X, start: ARRIVE, end: TURN - 0.05, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'right', 'front')
  // きんちょうして 手を むねの まえで もじもじ
  const clasp = (x: number): Limb => ({ to: [x, 72.5], depth: 5 })
  const right = keyed<Limb>(t, [[TURN + 0.3, HANG], [NERVOUS, clasp(52.5)], [BREATH - 0.2, clasp(52.5)], [BREATH + 0.4, HANG], [SHOUT - 0.1, HANG], [SHOUT + 0.45, SPREAD]], mixLimb)
  const left = keyed<Limb>(t, [[TURN + 0.3, HANG], [NERVOUS, clasp(57.5)], [BREATH - 0.2, clasp(57.5)], [BREATH + 0.4, HANG], [SHOUT - 0.1, HANG], [SHOUT + 0.45, SPREAD]], mixLimb)
  const fidget = t > NERVOUS && t < BREATH - 0.2 ? wave(t, 0.5) * 1.2 : 0
  // ふうっと いきを すうとき むねを そらし、はき だして 少し しずむ
  const breathe = during(t, BREATH - 0.3, BREATH + 0.5, 0.25)
  const shout = span(t, SHOUT, SHOUT + 0.35, easeOut)
  const face = t >= SHOUT ? 'joy' : t >= NOTICE ? 'smile' : t >= NERVOUS ? 'worried' : 'sad'
  const looking = during(t, NOTICE - 0.3, SHOUT - 0.1, 0.2)
  const hop = Math.sin(span(t, SHOUT + 0.1, SHOUT + 0.55) * Math.PI) * 2.2
  return {
    ...walking,
    ...turn,
    y: STAGE_TOP,
    look: LOOKS.boy,
    lift: hop,
    face,
    // いきを すうとき 見上げ、お日さまに はっと する
    gaze: 0,
    gazeY: -0.9 * looking,
    pose: t < TURN ? walking.pose : { rightArm: right, leftArm: left, torso: -breathe * 2 - shout * 2 + fidget, head: -looking * 5 - shout * 3 },
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.1),
  }
}

/** 大きな こえ: あたまの よこへ、とびだす 線 */
function ShoutMarks({ t, head, r }: { readonly t: number; readonly head: Pt; readonly r: number }) {
  const show = during(t, SHOUT + 0.1, SHOUT + 1.5, 0.15)
  if (show <= 0) return null
  const pulse = 0.5 + 0.5 * Math.abs(wave(t, 0.5))
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="1.2" strokeLinecap="round">
      {[-1, 1].flatMap((side) =>
        [-38, -6, 26].map((a) => {
          const rad = (a * Math.PI) / 180
          const from = r * (1.45 + 0.1 * pulse)
          const to = from + 4.2
          return <path key={`${side}${a}`} d={`M${head[0] + side * Math.cos(rad) * from} ${head[1] - 1 + Math.sin(rad) * from} L${head[0] + side * Math.cos(rad) * to} ${head[1] - 1 + Math.sin(rad) * to}`} />
        }),
      )}
    </g>
  )
}

/** テントの ふちに とまった 小鳥。大きな こえに おどろいて とびたつ */
function Sparrow({ t }: SceneProps) {
  const arrive = span(t, ARRIVE + 0.6, ARRIVE + 1.2, easeOut)
  const leave = span(t, SHOUT + 0.1, SHOUT + 0.9, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Pt = [31, 22]
  const x = arrive < 1 ? lerp(-8, perch[0], arrive) : lerp(perch[0], -10, leave)
  const y = arrive < 1 ? lerp(2, perch[1], arrive) - Math.sin(arrive * Math.PI) * 4 : lerp(perch[1], -4, leave)
  const flying = arrive < 1 || leave > 0
  const hop = flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.8
  return <Bird x={x} y={y - hop} t={t} flying={flying} facing={arrive < 1 ? 'right' : 'left'} color="#a8743f" dark="#7d5230" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // テントと ぶたいは、はしらが 立ってから やねが ぽん と のる
  const posts = span(t, 0, 0.5, backOut)
  const roofDrop = mix(t, 0.3, 0.8, -22, 0, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[[-2, 52, 0.8], [96, 56, 0.7]]} time={mix(t, 0, SHOUT + 0.5, 0.75, 0)} />
        <Dawn t={t} />
        <Hills />
        <Meadow y={98} />
        {/* ぶたいの 下の じめん(のぼる前の お日さまを かくす) */}
        <rect x="-2" y="99" width="113" height="12" fill={PALETTE.grass} />
        <Layer scaleY={posts} origin={[CENTER_X, STAGE_TOP + 10]}>
          <Stage />
        </Layer>
        <Layer scaleY={posts} origin={[CENTER_X, STAGE_TOP]} opacity={span(t, 0.1, 0.3)}>
          <Posts t={t} />
        </Layer>
        <Layer y={roofDrop} opacity={span(t, 0.3, 0.45)}>
          <Roof />
          <Finial t={t} />
        </Layer>
        <Sparrow t={t} />
        <Person {...kid} />
        <Sweat t={t} x={head[0] + 8} y={head[1] - 4} show={during(t, TURN + 0.1, BREATH - 0.3, 0.2)} dir={1} />
        <Sigh x={head[0] + 5} y={head[1] + 5} p={span(t, BREATH, BREATH + 0.7, easeOut)} show={during(t, BREATH, BREATH + 0.7, 0.2)} dir={1} />
        <Notice x={head[0] + 7} y={head[1] - 3} r={headR} show={during(t, NOTICE, NOTICE + 0.5, 0.15)} dir={1} />
        <ShoutMarks t={t} head={head} r={headR} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={56} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '朝。テントと ぶたいが できる', sound: 'pop' },
    { at: ARRIVE, label: '男の子が ぶたいに あがる' },
    { at: NERVOUS, label: 'みんなの まえで どきどき' },
    { at: BREATH, label: 'ふうっと いきを すう。朝日が のぼる', sound: 'pop' },
    { at: SHOUT, label: '「がんばります!」と 大きな こえで 宣言', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '宣 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
