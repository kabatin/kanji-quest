/*
 * 神(かみ): いなずまが ぴかっ。かみさまの ほこらに 手を あわせて おいのり。
 *
 * ほね(画と絵の対応)
 *   礻(かみさま)
 *   1画目 … ほこらの やねの てっぺんの かざり
 *   2画目 … ほこらの やねの ひさし と、そこから さがる しめなわ
 *   3画目 … ほこらを ささえる 太い はしら
 *   4画目 … はしら から ななめに でた うで木(おさいせん の はこを のせる)
 *   申(しん = いなずま)
 *   5・6・7・8画目 … 空に わいた 黒い くも(はこの かたち に もくもく)
 *   9画目 … くも の まんなかを つらぬいて じめんに おちる いなずま
 *
 * ながれ
 *   ほこらが たつ → 心ぼそそうな 女の子が あるいてくる
 *   → 空が くらくなり、ぴかっ と いなずまが おちる。女の子は びっくり
 *   → 気を とりなおして、ほこらに 手を あわせて 目を とじる
 *   → くもが はれて、にっこり → ほね が ひかって、絵が うすくなり、字「神」が のこる
 *
 * 人は Person(あるきは walk)。手を あわせるのは、りょううで を むね の まえへ { to } で のばす。
 * ほこら・くも・いなずま・ほこりは ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, Person, personRig, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '神'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const STOP = 2.9
const DARK = 2.4
const STRIKE = 3.5
const PRAY = 4.4
const CLEAR = 5.8
const INK = 6.6
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 58
const KID_HEIGHT = 44
/** てを あわせる ところ(むね の まえ) */
const PRAY_HAND: readonly [number, number] = [51, 70]

const SHRINE_WOOD = '#9a6a43'
const SHRINE_DARK = '#7a5232'
const ROPE = '#e9d29a'
const ROPE_DARK = '#c9ae6c'
const STONE = '#b8bcc4'
const STONE_DARK = '#9aa0aa'
const STORM = '#6b7388'
const STORM_DARK = '#4d5468'
const STORM_LIGHT = '#8a93a8'
const BOLT = '#ffe45c'
const BOLT_CORE = '#ffffff'

/** いなずまの ぎざぎざ(9画目の ぞば を まっすぐ 通る。x のずれ だけ) */
const BOLT_POINTS: readonly (readonly [number, number])[] = [
  [72.9, 12],
  [76.6, 26],
  [71.6, 38],
  [77, 52],
  [71.8, 66],
  [76.4, 80],
  [73.4, 90],
  [74.4, 98],
]

/** ほこら: はしら(3画目)の 上に 小さな はこ と やね。やね の ひさし から しめなわ が さがる */
function Shrine({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const rope = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 2.4) * 1.5
  return (
    <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[28, GROUND]}>
      {/* 土台の 石 */}
      <rect x="19" y="92.5" width="28" height="5" rx="1.6" fill={STONE} />
      <rect x="19" y="92.5" width="28" height="1.8" rx="0.9" fill={STONE_DARK} opacity="0.5" />
      {/* はしら(3画目) */}
      <Bone char={CHAR} n={3} color={STONE} width={6.4} />
      {/* 小さな やしろ(はこ)。はしら の 上 */}
      <rect x="19.5" y="36" width="26" height="14" rx="1.6" fill={SHRINE_DARK} />
      <rect x="23" y="39" width="19" height="11" rx="1" fill="#3b2a1e" />
      {/* うで木(4画目) */}
      <Bone char={CHAR} n={4} color={STONE_DARK} width={4} />
      {/* やね の ひさし(2画目の よこ の ぶぶん)と やね */}
      <path d="M13 37 Q26 24 39 29 Q45 31 48 37 Z" fill="#c9ad8b" />
      <path d="M12.6 37 Q26 32 40 33.4 Q46 34 48 38.4" fill="none" stroke={SHRINE_WOOD} strokeWidth="2.4" strokeLinecap="round" />
      {/* てっぺん の かざり(1画目) */}
      <Bone char={CHAR} n={1} color="#e9c24a" width={2.6} />
      {/* しめなわ: ひさし から ななめに さがる(2画目の おわり の ほう) */}
      <Layer scale={rope} origin={[26, 40]} rotate={sway}>
        <path d="M14 39.4 Q10.6 54 10.4 69" fill="none" stroke={ROPE} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M13.4 45 l2.4 -1 M12.4 52 l2.6 -0.6 M11.6 59 l2.6 -0.4" stroke={ROPE_DARK} strokeWidth="0.8" strokeLinecap="round" />
        <path d="M10.4 68 l-2.2 5 M10.4 68 l0 5.6 M10.4 68 l2.2 5" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
    </Layer>
  )
}

/** くも: 申の はこ の かたちに 黒く もくもく。いなずまの あとに すこし はれる */
function Storm({ t }: SceneProps) {
  const grow = span(t, DARK, DARK + 0.9, easeOut)
  if (grow <= 0) return null
  const fade = 1 - span(t, CLEAR, CLEAR + 1.0)
  const flash = during(t, STRIKE - 0.02, STRIKE + 0.3, 0.1)
  const shade = flash > 0.3 ? STORM_LIGHT : STORM
  const drift = wave(t, 3) * 0.8
  return (
    <Layer scale={grow} origin={[74, 46]} opacity={Math.max(0, fade)}>
      <g transform={`translate(${drift} 0)`}>
        <circle cx="74" cy="22" r="10" fill={STORM_DARK} />
        <circle cx="58" cy="42" r="11" fill={STORM_DARK} />
        <circle cx="90" cy="42" r="10.5" fill={STORM_DARK} />
        <circle cx="60" cy="58" r="9" fill={STORM_DARK} />
        <circle cx="90" cy="57" r="9" fill={STORM_DARK} />
        <rect x="53" y="28" width="43" height="38" rx="9" fill={shade} />
        <circle cx="66" cy="31" r="9" fill={shade} />
        <circle cx="84" cy="31" r="9" fill={shade} />
        <path d="M56 60 Q74 68 94 60" fill="none" stroke={STORM_DARK} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      </g>
    </Layer>
  )
}

/** いなずま(9画目): くも から じめんまで ぴかっ と おちて、すぐ きえる */
function Lightning({ t }: SceneProps) {
  const drop = span(t, STRIKE, STRIKE + 0.14, easeOut)
  const show = during(t, STRIKE, STRIKE + 0.55, 0.05) * (1 - span(t, STRIKE + 0.3, STRIKE + 0.55))
  if (drop <= 0 || show <= 0) return null
  const last = BOLT_POINTS.length - 1
  const count = drop * last
  const pts = BOLT_POINTS.filter((_, i) => i <= Math.floor(count))
  const base = BOLT_POINTS[Math.floor(count)]
  const next = BOLT_POINTS[Math.min(last, Math.floor(count) + 1)]
  const k = count - Math.floor(count)
  const tip: readonly [number, number] = [base[0] + (next[0] - base[0]) * k, base[1] + (next[1] - base[1]) * k]
  const d = [...pts, tip].map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ')
  return (
    <g opacity={show} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={BOLT} strokeWidth="5.4" opacity="0.55" />
      <path d={d} stroke={BOLT} strokeWidth="2.8" />
      <path d={d} stroke={BOLT_CORE} strokeWidth="1.1" />
    </g>
  )
}

/** ぴかっ の しゅんかん、空ぜんたいが 白く ひかる */
function Flash({ t }: SceneProps) {
  const a = during(t, STRIKE, STRIKE + 0.28, 0.04) * 0.55
  if (a <= 0) return null
  return <rect x="0" y="0" width="109" height="109" fill="#fffbe0" opacity={a} />
}

/** 空が くらく なる(くもが わく あいだ だけ。うすい かげ) */
function Gloom({ t }: SceneProps) {
  const a = span(t, DARK, DARK + 0.9) * (1 - span(t, CLEAR, CLEAR + 1.0)) * 0.22
  if (a <= 0) return null
  return <rect x="0" y="0" width="109" height="109" fill="#2f3650" opacity={a} />
}

/** 女の子の 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'worried' | 'surprised' | 'closed' | 'smile' | 'normal'; readonly pose: PersonPose } {
  const walking = walk(t, { from: KID_X + 62, to: KID_X, start: WALK_FROM, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const startle = span(t, STRIKE, STRIKE + 0.12, easeOut) * (1 - span(t, STRIKE + 0.5, STRIKE + 1.0, easeInOut))
  const together = span(t, PRAY, PRAY + 0.55, easeInOut)
  const bow = Math.sin(span(t, PRAY + 0.7, PRAY + 1.5) * Math.PI) * 14
  const breath = t > PRAY + 1.5 && t < CLEAR ? wave(t, 1.8) * 0.8 : 0
  const afraid = { swing: 30 + startle * 40, bend: 50 }
  const hang = { swing: 6, bend: 8 }
  const hand = { to: PRAY_HAND }
  const arm = together > 0 ? { to: [PRAY_HAND[0] + (1 - together) * 4, PRAY_HAND[1] + (1 - together) * 12] as const } : startle > 0 ? afraid : hang
  const pose: PersonPose =
    t < STOP
      ? { ...walking.pose, head: 6, torso: 3 }
      : { leftArm: arm, rightArm: together > 0 ? hand : startle > 0 ? afraid : hang, torso: -startle * 6 + bow * together + breath, head: -startle * 8 + (bow * 0.6 + 4) * together }
  const face = t < DARK + 0.3 ? 'worried' : t < PRAY ? 'surprised' : t < CLEAR ? 'closed' : 'smile'
  return { ...walking, y: GROUND, lean: 0, pose, face }
}

/** ばしょ の にぎやかし: くもが はれた あと、小鳥が とんでくる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, CLEAR + 0.2, CLEAR + 0.95, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 66} y={14 + arrive * 14 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.7)) * 0.8 : 0)} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const head = personRig({ ...kid, build: 'child', height: KID_HEIGHT }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Gloom t={t} />
        <Shrine t={t} />
        <Storm t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={{ ...LOOKS.girl }} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 6} show={during(t, DARK + 0.1, STRIKE, 0.2)} />
        </Layer>
        <Lightning t={t} />
        <Dust x={74.4} y={97} p={span(t, STRIKE + 0.12, STRIKE + 0.8)} />
        <Flash t={t} />
        <Songbird t={t} />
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
    { at: 0, label: 'ほこらが たつ', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が あるいてくる' },
    { at: DARK, label: '空が くらくなる' },
    { at: STRIKE, label: 'ぴかっ! いなずまが おちる', sound: 'pop' },
    { at: PRAY, label: 'かみさまに 手を あわせる' },
    { at: CLEAR, label: 'くもが はれて、にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '神 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
