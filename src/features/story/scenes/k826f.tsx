/*
 * 良(よい): おばあちゃんと 子どもが、ざるで お米を ふって、ごみを おとし、よい つぶだけを のこす。
 *
 * ほね(画と絵の対応)
 *   分けない字。ざる と お米の つぶ が、1つの絵として 字の ぜんたいに ゆるく かさなる。
 *   (1画目の てん = ぽん と はねあがる 米つぶ、2〜4画目の はこ と よこ線 = ざる と その 中の よい つぶ)
 *
 * ながれ
 *   のはらの そばで、おばあちゃんが ざるを もっている。中は ごみ まじりの お米
 *   → 子どもが あるいてきて、ざるの はしを いっしょに もつ(中を 見て ちょっと こまった かお)
 *   → ふたりで ゆさゆさ ふる。かるい ごみが ぽん ぽん とびだして、むしろの 上に おちる
 *   → ごみが ぜんぶ おちて、まっしろな つぶだけが ぴかぴか のこる。ふたりで にっこり
 *   → ほね が ひかって、絵が うすくなり、字「良」が のこる
 *
 * 人は Person(おばあちゃん は elder・LOOKS.grandma、子どもは child・LOOKS.girl)。あるきは walk。
 * ざる は おばあちゃんの held に わたして、手 の あいだに 描く。ざる・お米・ごみ・むしろ・米ぶくろ は ここで 描く。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '良'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.5
const ARRIVE_TO = 1.9
/** 子どもが ざるの はしを もつ */
const GRAB = 2.0
const GRABBED = 2.6
/** ゆさゆさ ふる あいだ */
const SHAKE = 2.8
const SHAKE_END = 5.7
/** ごみが とびだす 時刻(1こ目 と、そのあと の まのび) */
const FIRST_CHAFF = 3.0
const CHAFF_GAP = 0.2
const CHAFF_FLIGHT = 1.0
/** よい つぶだけ に なって、ふたりで よろこぶ */
const CLEAN = 5.7
const INK = 7.0
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const GRANNY_X = 36
const GRANNY_HEIGHT = 54
const KID_X = 77
const KID_HEIGHT = 44
/** ざる の ふち の 半分の はば と、ふち の 高さ(手 の たかさ) */
const SIEVE_R = 12
const SIEVE_Y = 72
/** 子どもが 来るまで、ざるは おばあちゃんの 手前に よる */
const SIEVE_X_ALONE = 51
const SIEVE_X = 56
/** ごみ の こ数 */
const CHAFF_COUNT = 12

const GRAIN = '#fffaf0'
const GRAIN_SHADE = '#e9dcc0'
const BAMBOO = '#d6a661'
const BAMBOO_DARK = '#a87a3f'
const BAMBOO_INSIDE = '#e3bd7e'
const CHAFF = ['#8a6a3c', '#c9a45c'] as const
const MAT = '#dcc58e'
const MAT_LINE = '#bfa56a'
const SACK = '#e6d3a6'
const SACK_SHADE = '#c9b387'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
/** 0〜1 の かたよらない ばらつき(場面ごと おなじ 値) */
const frac = (n: number): number => n - Math.floor(n)

/* ───── ざる(まんなか の たかさ・よこ の ゆれ) ───── */

interface SieveSpot {
  readonly x: number
  readonly y: number
  /** ゆさゆさ の よこ ゆれ(+ が 右) */
  readonly shake: number
}

function sieveAt(t: number): SieveSpot {
  const amp = span(t, SHAKE, SHAKE + 0.3) * (1 - span(t, SHAKE_END - 0.4, SHAKE_END))
  const shake = wave(t, 0.55) * 2.2 * amp
  const base = lerp(SIEVE_X_ALONE, SIEVE_X, span(t, GRAB, GRABBED, easeInOut))
  // よい つぶが できたら、ふたりで 少し もちあげて 見せる
  const show = span(t, CLEAN, CLEAN + 0.5, easeInOut) * (1 - span(t, CLEAN + 1.6, CLEAN + 2.1, easeInOut))
  return { x: base + shake, y: SIEVE_Y - show * 4 + Math.abs(wave(t, 1.1)) * 0.2 * (1 - amp), shake }
}

/** ごみ 1こ の「ざる の 中の 場所」(ざる の まんなか が 0,0)と 飛んでいく さき */
function chaffSpec(i: number) {
  const lx = -6.4 + 12.8 * frac(i * 0.382 + 0.13)
  // 山の 高さ の うち に おさまる ように、よこの はし ほど ひくく
  const height = 5.2 * (1 - (lx / 9.4) ** 2)
  return {
    local: [lx, 1.2 - height * (0.35 + 0.6 * frac(i * 0.77 + 0.2))] as Pt,
    launch: FIRST_CHAFF + i * CHAFF_GAP,
    land: [42 + 29 * frac(i * 0.73 + 0.2), 96.2 + 1.2 * frac(i * 0.51)] as Pt,
    spin: 120 + 160 * frac(i * 0.43),
    color: CHAFF[i % 2],
  }
}

function Chaff({ x, y, rotate, color }: { readonly x: number; readonly y: number; readonly rotate: number; readonly color: string }) {
  return <ellipse cx="0" cy="0" rx="1.7" ry="0.9" fill={color} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotate.toFixed(1)})`} />
}

/** ざる: うしろの ふち → 中の あみ → 米の 山 と ごみ → てまえの ふち の じゅん */
function Sieve({ t }: SceneProps) {
  const spot = sieveAt(t)
  // ゆれて、米の 山が 少し はねる
  const hop = Math.abs(wave(t, 0.55)) * 0.8 * span(t, SHAKE, SHAKE + 0.3) * (1 - span(t, SHAKE_END - 0.4, SHAKE_END))
  const pile = span(t, 0.3, 0.8, backOut)
  return (
    <Layer x={spot.x} y={spot.y}>
      <ellipse cx="0" cy="0" rx={SIEVE_R} ry="2.4" fill={BAMBOO_DARK} />
      <ellipse cx="0" cy="0.5" rx={SIEVE_R - 1} ry="1.9" fill={BAMBOO_INSIDE} />
      <Layer y={-hop} scaleY={pile} origin={[0, 1.5]}>
        <path d="M-9 1.05 Q-8 -4.4 -2.4 -5.4 Q3 -6.6 9 1.05 Q0 3.75 -9 1.05 Z" fill={GRAIN} />
        <path d="M-9 1.05 Q0 3.75 9 1.05 Q0 1.6 -9 1.05 Z" fill={GRAIN_SHADE} />
        {/* つぶ の つぶつぶ */}
        {[[-5, -1.4], [-1.6, -3.4], [2.6, -2.2], [5.2, -0.4], [-3, 0.4], [1, -0.2]].map(([gx, gy]) => (
          <ellipse key={`${gx}-${gy}`} cx={gx} cy={gy} rx="1" ry="0.55" fill={GRAIN_SHADE} transform={`rotate(${gx * 9} ${gx} ${gy})`} />
        ))}
        {/* まだ とびださない ごみ は 山の 中 */}
        {Array.from({ length: CHAFF_COUNT }, (_, i) => {
          const c = chaffSpec(i)
          if (t >= c.launch) return null
          return <Chaff key={i} x={c.local[0]} y={c.local[1]} rotate={c.spin * 0.3} color={c.color} />
        })}
      </Layer>
      <path d="M-12 0 Q0 4.8 12 0 Q11.4 5.6 0 6.4 Q-11.4 5.6 -12 0 Z" fill={BAMBOO} />
      <path d="M-12 0 Q0 4.8 12 0" fill="none" stroke={BAMBOO_DARK} strokeWidth="0.7" strokeLinecap="round" />
      <path d="M-7 2.4 V5.6 M-3.4 3.4 V6.1 M0 3.7 V6.3 M3.4 3.4 V6.1 M7 2.4 V5.6" stroke={BAMBOO_DARK} strokeWidth="0.45" opacity="0.6" />
    </Layer>
  )
}

/** ふるい おとされた ごみ: ざる から ぽんと はねて、むしろ の 上へ おちる */
function FlyingChaff({ t }: SceneProps) {
  return (
    <>
      {Array.from({ length: CHAFF_COUNT }, (_, i) => {
        const c = chaffSpec(i)
        const p = span(t, c.launch, c.launch + CHAFF_FLIGHT)
        if (p <= 0) return null
        const from = sieveAt(c.launch)
        const sx = from.x + c.local[0]
        const sy = from.y + c.local[1]
        // はじめ に ぽん と はねあがり(山なり)、おちて くる
        const x = lerp(sx, c.land[0], p)
        const y = sy - 15 * p + (c.land[1] - sy + 15) * p * p
        return <Chaff key={i} x={x} y={y} rotate={c.spin * p} color={c.color} />
      })}
    </>
  )
}

/** ざる の 下の むしろ(ごみ が おちる ばしょ)。かるく ふくらんで 出る */
function Mat({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.7, backOut)
  return (
    <Layer scaleX={grow} origin={[56, GROUND]}>
      <rect x="39" y="95.6" width="34" height="2.6" rx="1.1" fill={MAT} />
      <path d="M43 96.4 H69 M41 97.4 H71" stroke={MAT_LINE} strokeWidth="0.4" strokeLinecap="round" />
    </Layer>
  )
}

/** 米ぶくろ(おばあちゃん の うしろ。口 が あいて、米が 少し 見える) */
function Sack({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.6, backOut)
  return (
    <Layer scale={pop} origin={[12, GROUND]}>
      <path d="M4.4 96.6 Q3.4 88.4 6.6 82.8 L18 82.8 Q21.2 88.4 19.8 96.6 Q12 98.4 4.4 96.6 Z" fill={SACK} />
      <path d="M6.6 82.8 Q12 85.6 18 82.8 L17.2 80.8 Q12 82.2 7.4 80.8 Z" fill={SACK_SHADE} />
      <path d="M7.6 81.2 Q12 78.8 16.6 81.2 Q12 82.4 7.6 81.2 Z" fill={GRAIN} />
      <path d="M19.8 96.6 Q21.2 88.4 18 82.8 L16 83.6 Q18.2 89 17.4 97.2 Z" fill={SACK_SHADE} opacity="0.7" />
    </Layer>
  )
}

/** よい つぶ の ぴかぴか(ごみ が おちた あと、山の 上で ひかる) */
function Twinkles({ t }: SceneProps) {
  const spot = sieveAt(t)
  const show = during(t, CLEAN, INK - 0.4, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#fff4a8">
      {[[-5, -4], [1, -6.8], [6, -2.4]].map(([dx, dy], i) => {
        const r = (0.9 + 1.2 * Math.abs(wave(t + i * 0.37, 0.8))) * 1.1
        const x = spot.x + dx
        const y = spot.y + dy
        return <path key={i} d={`M${x} ${y - r * 2} Q${x + r * 0.3} ${y - r * 0.3} ${x + r * 2} ${y} Q${x + r * 0.3} ${y + r * 0.3} ${x} ${y + r * 2} Q${x - r * 0.3} ${y + r * 0.3} ${x - r * 2} ${y} Q${x - r * 0.3} ${y - r * 0.3} ${x} ${y - r * 2} Z`} />
      })}
    </g>
  )
}

/* ───── 人 ───── */

const HANG: Limb = { swing: 3, bend: 8 }

/** おばあちゃん: ざるの 左はし を りょう手で もつ。ふるとき は 体が 前後に ゆれる */
function grannyAt(t: number): PersonProps {
  const s = sieveAt(t)
  const happy = t >= CLEAN
  const left: Limb = { to: [s.x - SIEVE_R + 1, s.y + 1.4] }
  const right: Limb = { to: [s.x - SIEVE_R + 2.4, s.y + 0.4] }
  return {
    x: GRANNY_X,
    y: GROUND,
    build: 'elder',
    height: GRANNY_HEIGHT,
    facing: 'right',
    look: LOOKS.grandma,
    face: happy ? 'joy' : 'smile',
    gazeY: 0.4,
    pose: { leftArm: left, rightArm: right, torso: 4 + s.shake * 1.4, head: 2 },
  }
}

/** 子ども: あるいて きて、ざるの 右はし を つかむ。ごみ まじりを 見て こまり、ごみが おちると びっくり → にっこり */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 122, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT })
  const s = sieveAt(t)
  const reach = span(t, GRAB, GRABBED, easeInOut)
  const near: Limb = { to: [s.x + SIEVE_R - 1, s.y + 1.4] }
  const far: Limb = { to: [s.x + SIEVE_R - 2.4, s.y + 0.4] }
  const done = t >= CLEAN
  const face = done ? 'joy' : t >= FIRST_CHAFF + 0.5 ? 'surprised' : t >= GRAB ? 'worried' : 'smile'
  // 下の ざる を のぞきこむ。ごみが とびだす あいだは 目で おう
  const down = t >= GRAB && t < CLEAN ? 0.8 : 0.1
  const pose = t < ARRIVE_TO
    ? walking.pose
    : { rightArm: mixLimb(HANG, near, reach), leftArm: mixLimb(HANG, far, reach), torso: 3 - s.shake * 1.4, head: 4 }
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gazeY: down,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + (done ? wave(t, 0.5) * 3 : 0),
    pose,
  }
}

/** 空を ゆっくり とおる 小鳥(にぎやかし) */
function Passing({ t }: SceneProps) {
  const p = span(t, 1.2, 6.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 6) * 2.4} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const granny = grannyAt(t)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Sack t={t} />
        <Mat t={t} />
        <Passing t={t} />
        <Person {...granny} held={<Sieve t={t} />} />
        <Person {...kid} />
        <FlyingChaff t={t} />
        <Twinkles t={t} />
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
    { at: 0, label: 'おばあちゃんが ごみ まじりの お米を ざるに のせている', sound: 'pop' },
    { at: ARRIVE_FROM, label: '子どもが あるいてくる' },
    { at: GRAB, label: 'ざるの はしを いっしょに もつ', sound: 'pop' },
    { at: SHAKE, label: 'ゆさゆさ ふると、ごみが とびだして おちる' },
    { at: CLEAN, label: 'よい つぶだけが のこって、にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '良 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
