/*
 * 耕(たがやす): のうかの人が、くわを ふりおろして、はたけを「井」の字の かたちに たがやす。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … はたけの 左がわに ほられた 3本の うね(くわの あと)
 *   4画目(丨)  … 地面に ふりおろした くわの え(まっすぐ 立った ところ)
 *   5・6画目   … (絵の 点は とくに 作らない。字の 点は <Ink> が書く)
 *   7・8画目   … はたけの 右がわに ほられた 2本の よこの うね
 *   9・10画目  … おなじ はたけの たての うね(井の字の「井」)
 *
 * ながれ
 *   はたけが あらわれる → のうかの人が くわを かついで やってくる(かたい 土に こまった かお)
 *   → くわを ふりあげて、えいっ と ふりおろす たびに うねが 1本ずつ のびる(あせ・つちけむり)
 *   → さいごの 1本で「井」の かたちが でき、土が ふかふかに → 芽が ぴょこんと 出て にっこり
 *   → ほね が ひかって、絵が うすくなり、字「耕」が のこる
 */
import { backOut, during, easeIn, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Dust, LOOKS, mixColor, PALETTE, Person, Sweat, walk, type Expression, type Point } from '../sceneFigures'

const CHAR = '耕'

/** くぎり の時間(秒) */
const ARRIVE_START = 0.5
const ARRIVE_END = 1.9
/** さいしょの ふりおろし の しゅんかん。あとは PERIOD ごと */
const FIRST_HIT = 2.7
const PERIOD = 0.6
/** うねの じゅん(字の 画番号)。1つ ふりおろすたびに 1本 のびる */
const FURROWS = [1, 2, 3, 7, 8, 9, 10] as const
const LAST_HIT = FIRST_HIT + PERIOD * (FURROWS.length - 1)
/** できあがり: 土が ふかふかに なって、芽が出る */
const SPROUT = LAST_HIT + 0.5
const INK = 8.2
const DONE = 11.0
const DURATION = 11.8

const GROUND = 93
/** のうかの人(こし)の x。くわ の え が 4画目(x = 32.8)に のる */
const STAND_X = 23.5
const HEIGHT = 58

/** くわ の え の 長さ(手から ブレードの つけねまで)と 手の うしろへ はみだす ぶん */
const HANDLE = 28
const HANDLE_TAIL = 3
/** ふりあげた とき の え の 角度(ま下 から うしろへ 何度) */
const RAISED = -100

const FIELD_DRY = '#c9a87a'
const FIELD_RICH = '#94673f'
const HANDLE_COLOR = '#b98757'
const BLADE_COLOR = '#8e9aa8'

/** はたけ の 土(うえから 見た 1まい の ばしょ)。かたい 土 から ふかふかの 土へ */
function FieldSoil({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, easeOut)
  const rich = span(t, LAST_HIT, SPROUT + 0.6)
  const soil = mixColor(FIELD_DRY, FIELD_RICH, rich)
  return (
    <g opacity={grow}>
      <rect x="5" y="19" width="98" height="78" rx="7" fill={mixColor(soil, '#000000', 0.12)} />
      <rect x="5" y="17.5" width="98" height="77" rx="7" fill={soil} />
      {/* かたい 土の ひび と 小石(たがやす まえ だけ 目立つ) */}
      <g opacity={1 - rich} stroke="#a98a5f" strokeWidth="0.7" strokeLinecap="round" fill="none">
        <path d="M70 24 l3 3 l-1 3 M92 70 l-3 2 l1 3 M14 90 l3 -2 l2 1 M56 88 l2 -2" />
      </g>
      <g opacity={1 - rich} fill="#b49a76">
        <ellipse cx="88" cy="26" rx="1.6" ry="1.1" />
        <ellipse cx="44" cy="22" rx="1.3" ry="0.9" />
        <ellipse cx="96" cy="88" rx="1.5" ry="1" />
      </g>
    </g>
  )
}

/** うね。ふりおろしの しゅんかん から、画の線に そって のびる */
function Furrows({ t }: SceneProps) {
  return (
    <>
      {FURROWS.map((n, k) => {
        const hit = FIRST_HIT + PERIOD * k
        const p = span(t, hit - 0.05, hit + 0.5, easeOut)
        return (
          <g key={n}>
            <Bone char={CHAR} n={n} color={PALETTE.soilDark} width={3.4} to={p} />
            <Bone char={CHAR} n={n} color={mixColor(PALETTE.soil, '#ffffff', 0.12)} width={1.1} to={p} opacity={0.8} />
          </g>
        )
      })}
    </>
  )
}

/** 芽が ぴょこんと 出る。うねの 上に ならぶ */
const SPROUTS: readonly Point[] = [
  [58, 41],
  [70, 39],
  [83, 37],
  [57, 61],
  [72, 58],
  [90, 55],
  [62, 28],
  [81, 28],
  [81, 70],
  [61, 72],
  [14, 31],
  [26, 29],
  [40, 27],
  [14, 57],
  [42, 53],
]

function Sprouts({ t }: SceneProps) {
  return (
    <>
      {SPROUTS.map(([x, y], i) => {
        const p = Math.max(0, span(t, SPROUT + (i % 5) * 0.12, SPROUT + 0.5 + (i % 5) * 0.12, backOut))
        if (p <= 0) return null
        const sway = wave(t + i, 2.6) * 6
        return (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${p})`}>
            <path d={`M0 0 Q${sway * 0.1} -2.4 ${sway * 0.2} -4`} fill="none" stroke={PALETTE.leafDark} strokeWidth="0.9" strokeLinecap="round" />
            <path d={`M${sway * 0.2} -4 q-3.6 -0.4 -4 -3 q3.2 -0.4 4 3 Z`} fill={PALETTE.leaf} />
            <path d={`M${sway * 0.2} -4 q3.6 -0.4 4 -3 q-3.2 -0.4 -4 3 Z`} fill={PALETTE.leafLight} />
          </g>
        )
      })}
    </>
  )
}

/** くわ の かたむき(ま下 から)。ふりあげ → ふりおろし の くりかえし */
function hoeAngle(t: number): number {
  const n = Math.ceil((t - FIRST_HIT) / PERIOD)
  // あるいて くる あいだ は かたに かつぐ
  if (n < 0) return RAISED
  if (n >= FURROWS.length) return 0
  const untilHit = FIRST_HIT + PERIOD * n - t
  if (untilHit < 0.2) return RAISED * (1 - easeIn(1 - untilHit / 0.2))
  if (n === 0) return RAISED
  return RAISED * easeOut(1 - (untilHit - 0.2) / (PERIOD - 0.2))
}

/** 手の いち。ふりあげる ほど 高く、まえの うでが 体に ちかく */
function handsAt(x: number, angle: number): { readonly top: Point; readonly low: Point; readonly dir: Point; readonly joint: Point } {
  const up = Math.min(1, Math.max(0, angle / RAISED))
  const rad = (angle * Math.PI) / 180
  const dir: Point = [Math.sin(rad), Math.cos(rad)]
  const top: Point = [x + 9 - 5 * up, 59 - 13 * up]
  const low: Point = [top[0] + dir[0] * 8, top[1] + dir[1] * 8]
  const joint: Point = [top[0] + dir[0] * HANDLE, top[1] + dir[1] * HANDLE]
  return { top, low, dir, joint }
}

/** くわ。え と ブレード(かたい 金ぞく)。人の 手の あいだに はさむ */
function Hoe({ top, dir, joint, angle }: { readonly top: Point; readonly dir: Point; readonly joint: Point; readonly angle: number }) {
  const tail: Point = [top[0] - dir[0] * HANDLE_TAIL, top[1] - dir[1] * HANDLE_TAIL]
  return (
    <>
      <path d={`M${tail[0]} ${tail[1]} L${joint[0]} ${joint[1]}`} stroke={HANDLE_COLOR} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <g transform={`translate(${joint[0]} ${joint[1]}) rotate(${-angle})`}>
        <path d="M-1.2 -1.6 L1.6 -2 L8 3.6 L7 5.6 L-1.2 1.4 Z" fill={BLADE_COLOR} />
        <path d="M2 -1.2 L8 3.6 L7.4 4.4 L1.4 0 Z" fill="#c4ccd6" />
      </g>
    </>
  )
}

function Farmer({ t }: SceneProps) {
  const walking = walk(t, { from: -14, to: STAND_X, start: ARRIVE_START, end: ARRIVE_END, build: 'adult', height: HEIGHT, armSwing: 12 })
  const angle = hoeAngle(t)
  const { top, low, dir, joint } = handsAt(walking.x, angle)
  const hitting = t >= FIRST_HIT - 0.5 && t < LAST_HIT + 0.35
  const done = t >= LAST_HIT + 0.35
  const face: Expression = done ? 'joy' : hitting ? 'strain' : 'worried'
  // 小さく ひざ を まげて 体ごと うつ。ふりおろしの しゅんかん に 少し おじぎ
  const bow = angle === 0 || !hitting ? 0 : 12 * (1 - angle / RAISED)
  const pose = {
    rightArm: { to: top },
    leftArm: { to: low },
    leftLeg: walking.pose.leftLeg,
    rightLeg: walking.pose.rightLeg,
    torso: (done ? -2 : 5) + bow,
    head: done ? -4 : 6,
  }
  const hop = done ? Math.abs(wave(t - LAST_HIT - 0.4, 0.7)) * 1.6 * during(t, LAST_HIT + 0.45, SPROUT + 1.6, 0.15) : 0
  return (
    <Person
      {...walking}
      y={GROUND}
      look={{ ...LOOKS.man, hat: 'straw', top: CLOTHES.yellow.top }}
      face={face}
      lift={hop}
      pose={pose}
      held={<Hoe top={top} dir={dir} joint={joint} angle={angle} />}
    />
  )
}

/** ふりおろす たびに 土が とびちる。ブレードの ちかく */
function Strikes({ t }: SceneProps) {
  return (
    <>
      {FURROWS.map((n, k) => {
        const hit = FIRST_HIT + PERIOD * k
        const p = span(t, hit, hit + 0.4)
        if (p <= 0 || p >= 1) return null
        return <Dust key={n} x={handsAt(STAND_X, 0).joint[0] + 6} y={GROUND + 1.5} p={p} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const head = GROUND - HEIGHT
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flyIn = span(t, 0.2, 3.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <FieldSoil t={t} />
        <Furrows t={t} />
        <Sprouts t={t} />
        <Layer opacity={span(t, ARRIVE_START - 0.1, ARRIVE_START + 0.2)}>
          <Farmer t={t} />
          <Strikes t={t} />
          <Sweat t={t} x={STAND_X + 7} y={head + 4} show={during(t, FIRST_HIT + 0.6, LAST_HIT, 0.25)} />
        </Layer>
        {/* うねが できた ころ、小鳥が とんでくる */}
        <Bird x={118 - flyIn * 70} y={10 + flyIn * 6 - Math.sin(flyIn * Math.PI) * 5} t={t} flying facing="left" />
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
    { at: 0, label: 'かたい はたけが あらわれる', sound: 'pop' },
    { at: ARRIVE_START, label: 'のうかの人が くわを かついで くる' },
    { at: FIRST_HIT, label: 'えいっ と くわを ふりおろす', sound: 'pop' },
    { at: FIRST_HIT + PERIOD * 3, label: 'うねが 1本ずつ のびる' },
    { at: SPROUT, label: '井の かたちに たがやせた。芽が出る', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '耕 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
