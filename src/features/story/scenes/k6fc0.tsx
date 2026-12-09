/*
 * 激(はげしい): かわくだりの ボートが いわに ぶつかって、しろい しぶきが ばしゃーん。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵)   … みず。しぶきの いきおいで 左へ とんでくる みずの つぶ(だいたい 左の はし)
 *   4〜12画目      … ボート と ぶつかった ところの なみ(まん中)
 *   13〜16画目     … いわ から 高く 上がる しろい しぶき(右がわの おおきな 水の柱)
 *   (字の画に ぴったり 重ならなくて よい。「みずが はげしく とびちる」ことを 見せる)
 *
 * ながれ
 *   かわを ボートで くだる こどもが にこにこ → むこうに いわ!「はっ」
 *   → ごつん と ぶつかって、しろい しぶきが ばしゃーん → あたまから びしょぬれ
 *   → びっくり したあと、「はげしいね!」と 大よろこび → ほね が ひかって、絵が うすくなり、字「激」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, posture, River, Rock, Notice, type Expression } from '../sceneFigures'

const CHAR = '激'

/** くぎり の時間(秒) */
const SAIL = 0.5
/** いわに きづく */
const NOTICE = 2.0
/** ぶつかる */
const HIT = 3.1
/** しぶき を あびて びっくり */
const SOAKED = 4.0
/** よろこぶ */
const CHEER = 5.0
const INK = 6.4
const DONE = 9.5
const DURATION = 10.2

/** 川の 水面(上の はし)と 幅 */
const RIVER_TOP = 58
const RIVER_WIDTH = 42
/** ボートの 水に つかる 高さ(地面 の かわり) */
const WATER_LINE = 85
/** いわ の 場所 */
const ROCK_X = 74
const ROCK_Y = 86
const ROCK_SIZE = 10
/** ぶつかる とき の ボート の 中心 x(へさき が いわの 左はしに ふれる) */
const HIT_X = 44
/** しぶき の でる 場所(いわ の 左がわ) */
const SPLASH_X = 66
const SPLASH_Y = 82

/** こども の 場所(ボート の 中の ざひょう。中心 が 0) */
const SEAT_X = -5
const SEAT_Y = 82
const CHILD_HEIGHT = 40

function boatX(t: number): number {
  if (t < HIT) return mix(t, SAIL, HIT, -28, HIT_X, (k) => k * (0.6 + 0.4 * k))
  // ぶつかって すこし はね かえされ、そのあと ながれに のって ゆるゆる すすむ
  return HIT_X - 6 * easeOut(span(t, HIT, HIT + 0.5)) + 4 * span(t, HIT + 0.5, HIT + 3)
}

/** ボート の かたむき(度)。ぶつかった とき へさき が はねあがり、ゆれながら おさまる */
function boatTilt(t: number): number {
  const dt = t - HIT
  const bump = dt > 0 ? -15 * Math.exp(-dt * 1.7) * Math.cos(dt * 7.5) : 0
  return bump + wave(t, 1.9) * 1.6
}

/** こども の 顔 */
function faceAt(t: number): Expression {
  if (t < NOTICE) return 'smile'
  if (t < HIT) return 'surprised'
  if (t < SOAKED) return 'strain'
  if (t < CHEER) return 'surprised'
  return 'joy'
}

function Boat({ t }: SceneProps) {
  const x = boatX(t)
  const bob = wave(t, 1.3) * 0.9
  const tilt = boatTilt(t)
  const cheer = span(t, CHEER, CHEER + 0.5, backOut)
  // 手は ふなばた を にぎる → よろこんで りょうてを あげる
  const grip = { to: [SEAT_X + 12, 75.5] as const }
  const upFar = { swing: 125, bend: 30 }
  const upNear = { swing: 80, bend: 45 }
  const pose = { ...posture('sitFloor', 'right'), rightArm: mixLimb(grip, upFar, cheer), leftArm: mixLimb(grip, upNear, cheer) }
  const childProps = { x: SEAT_X, y: SEAT_Y, build: 'child', height: CHILD_HEIGHT, facing: 'right', pose, face: faceAt(t) } as const
  const head = personRig(childProps).world.head
  const drip = (i: number) => {
    const p = span(t, SOAKED + 0.2 + i * 0.35, SOAKED + 1.1 + i * 0.35)
    return p <= 0 || p >= 1 ? null : <ellipse key={i} cx={head[0] - 3 + i * 3} cy={head[1] + 4 + p * 9} rx="0.7" ry="1.1" fill={PALETTE.water} opacity={1 - p} />
  }
  return (
    <g transform={`translate(${x.toFixed(2)} ${bob.toFixed(2)}) rotate(${tilt.toFixed(2)} 0 86)`}>
      {/* ボート の なか(おく の ふち) */}
      <path d="M-16.5 76 Q2 78.4 19.5 73 L19.5 74.6 Q2 80 -16.5 77.6 Z" fill="#8f3a32" />
      <Person {...childProps} look={{ ...LOOKS.boy, top: '#f2c14e' }} />
      {/* ボート の まえがわ(こども の 下はんしん は ふね の 中) */}
      <path d="M-18 75.4 Q-16 88.5 -6 89.4 L8 89.4 Q16.5 86.5 21 72 Q2 78.4 -18 75.4 Z" fill="#e5584b" />
      <path d="M-17 79 Q2 82 19.2 76.6 L18.2 79 Q2 84.4 -16.6 81.4 Z" fill="#ffffff" opacity="0.9" />
      <path d="M-18 75.4 Q2 78.4 21 72" fill="none" stroke="#f6a08f" strokeWidth="1.1" strokeLinecap="round" />
      <Notice x={head[0] + 7} y={head[1] - 7} r={4} show={during(t, NOTICE, HIT - 0.2, 0.15)} />
      {[0, 1, 2].map(drip)}
    </g>
  )
}

/** かわ の 上の しろい なみ。ボート の まわり に ひろがる */
function Foam({ t }: SceneProps) {
  const x = boatX(t)
  const k = span(t, SAIL, SAIL + 0.5)
  return (
    <g opacity={k * 0.9} fill="#ffffff">
      <ellipse cx={x + 20} cy={WATER_LINE + 3.4 + wave(t, 0.5) * 0.4} rx={5 + wave(t, 0.7) * 1} ry="1.2" />
      <ellipse cx={x - 19} cy={WATER_LINE + 4} rx="6" ry="1.1" opacity="0.7" />
    </g>
  )
}

/** しぶき の つぶ(いきおい の むき・はやさ・大きさ) */
const DROPS: readonly { readonly angle: number; readonly speed: number; readonly r: number }[] = [
  { angle: -78, speed: 52, r: 2.2 },
  { angle: -62, speed: 62, r: 2.8 },
  { angle: -46, speed: 70, r: 3 },
  { angle: -30, speed: 78, r: 3.4 },
  { angle: -16, speed: 84, r: 3.8 },
  { angle: -4, speed: 88, r: 3.4 },
  { angle: 10, speed: 82, r: 3.6 },
  { angle: 24, speed: 74, r: 3 },
  { angle: 40, speed: 64, r: 2.8 },
  { angle: 56, speed: 54, r: 2.2 },
]
const GRAVITY = 62

/** ぶつかって、水が ばしゃーん と 高く 上がり、つぶ に なって ふってくる */
function Splash({ t }: SceneProps) {
  const dt = t - HIT
  if (dt <= 0) return null
  // 水の 柱: いきおいよく たち上がって、くずれる
  const rise = Math.sin(span(t, HIT, HIT + 1.5) * Math.PI)
  const spurt = easeOut(span(t, HIT, HIT + 0.45))
  return (
    <g fill="#ffffff" stroke={PALETTE.waterLight} strokeWidth="0.45">
      <g opacity={Math.min(1, rise * 1.4)}>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={SPLASH_X + 4 + i * 1.8 - rise * 2} cy={SPLASH_Y - spurt * rise * (6 + i * 8)} r={Math.max(0, 8 - i * 1.1)} />
        ))}
      </g>
      {DROPS.map((d, i) => {
        const a = (d.angle * Math.PI) / 180
        const x = SPLASH_X + Math.sin(a) * d.speed * dt * 0.8
        const y = SPLASH_Y - Math.cos(a) * d.speed * dt + 0.5 * GRAVITY * dt * dt
        const fade = Math.min(1, Math.max(0, (WATER_LINE + 2 - y) / 6))
        if (y > WATER_LINE + 2 || fade <= 0) return null
        return <circle key={i} cx={x} cy={y} r={d.r * 1.35 * (0.85 + 0.15 * Math.sin(dt * 5 + i))} opacity={fade} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <River t={t} y={RIVER_TOP} width={RIVER_WIDTH} />
        <Rock x={ROCK_X} y={ROCK_Y} size={ROCK_SIZE} grow={span(t, 0, 0.6, backOut)} />
        <Layer opacity={span(t, SAIL - 0.1, SAIL + 0.3)}>
          <Boat t={t} />
          <Foam t={t} />
        </Layer>
        <Splash t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer origin={[54.5, 54.5]} scale={1 + Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05}>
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
    { at: 0, label: 'かわを ボートで くだる', sound: 'pop' },
    { at: NOTICE, label: 'むこうに いわが ある!' },
    { at: HIT, label: 'ごつん! しろい しぶきが ばしゃーん', sound: 'pop' },
    { at: CHEER, label: 'びしょぬれで 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '激 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
