/*
 * 礼(れい): かみさまの まえで、ぺこりと ふかく おじぎ。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … おやしろの 軒から さがる 紙の かざり(しで)
 *   2画目      … おやしろの よこ はり(と ななめに さがる はしら)
 *   3画目(丨)  … おやしろの まんなかの はしら
 *   4画目(丶)  … おさいせん ばこの よこの かざり(はしらの わき)
 *   5画目(乙)  … おまいりの 子の からだ(あたま から あし)。おじぎから 立ちあがった とき 1本の線に そろう
 *
 * ながれ
 *   おやしろが たつ → おまいりに きた子が あるいてくる → おさいせんを ぽん と なげて、手を あわせる
 *   → ちりん と すず が なる → ふかく ぺこり と おじぎ(しばらく じっと)
 *   → 顔を あげて にっこり → ほね が ひかって、絵が うすくなり、字「礼」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, personRig, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '礼'

/** くぎり の時間(秒) */
const SHRINE = 0.9
const STOP = 3.0
const TOSS = 3.2
const RING = 4.0
const BOW = 4.6
const RISE = 5.9
const INK = 7.0
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** 子の こし の x。からだ が 5画目に のる */
const KID_X = 69.5
const KID_HEIGHT = 56
/** おさいせん ばこ(はしら の そば) */
const BOX = { x: 36.5, top: 84, width: 20 }
/** お金を なげる 手もと と、はこ の 口 */
const COIN_FROM: readonly [number, number] = [56, 62]
const COIN_TO: readonly [number, number] = [BOX.x + 2, BOX.top - 1]

const WOOD = '#a8714a'
const WOOD_DARK = '#7a4f33'
const PAPER = '#ffffff'
const GOLD = '#ffd24a'
const BELL = '#f0b43c'

/** おやしろ: 木の はしら と よこ はり。紙の かざり が さがる */
function Shrine({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const sway = wave(t, 2.6) * 3
  return (
    <>
      <ellipse cx="36" cy="97.4" rx={22 * rise} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[36, 96]}>
        {/* ひくい いし の だい */}
        <rect x="16" y="93" width="40" height="4.4" rx="1.6" fill="#b9b5ad" />
        <Bone char={CHAR} n={3} color={WOOD} width={7.4} />
        <Bone char={CHAR} n={2} color={WOOD} width={5.6} />
        <path d="M33.4 62 q1.2 4 0 9 M33.6 76 q1 3 0 7" fill="none" stroke={WOOD_DARK} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      {/* しめなわ: しで が ぶらさがる もと */}
      <path d="M6 9 Q29 15 58 8" fill="none" stroke="#d9c58a" strokeWidth="2.2" strokeLinecap="round" opacity={span(t, 0.5, 1.0)} />
      {/* 1画目: 軒から さがる しで(紙の かざり) */}
      <Layer opacity={span(t, 0.6, 1.1)} rotate={sway} origin={[29, 14]}>
        <Bone char={CHAR} n={1} color="#cbbfa6" width={6.2} />
        <Bone char={CHAR} n={1} color={PAPER} width={4.4} />
        <circle cx="29.1" cy="14.1" r="2" fill={WOOD_DARK} />
      </Layer>
      {/* 4画目: はしら の よこの ちいさな ななめ ばり */}
      <Layer opacity={span(t, 0.5, 1.0)}>
        <Bone char={CHAR} n={4} color={WOOD} width={4.2} />
      </Layer>
      {/* おさいせん ばこ */}
      <g opacity={span(t, 0.5, 1.0)}>
        <rect x={BOX.x - 6} y={BOX.top} width={BOX.width} height={12} rx="1.4" fill="#8c5b3c" />
        <rect x={BOX.x - 6} y={BOX.top} width={BOX.width} height="3" rx="1.2" fill="#6e4528" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={BOX.x - 4 + i * 3.6} y1={BOX.top + 1.2} x2={BOX.x - 4 + i * 3.6} y2={BOX.top + 1.9} stroke="#2e1a0e" strokeWidth="0.7" strokeLinecap="round" />
        ))}
      </g>
    </>
  )
}

/** すず(はしら から さがる) */
function Bell({ t }: SceneProps) {
  const ring = during(t, RING, RING + 1.0, 0.1)
  const swing = Math.sin((t - RING) * 16) * 10 * ring
  return (
    <Layer rotate={swing} origin={[46, 38]} opacity={span(t, 0.6, 1.1)}>
      <line x1="46" y1="35.4" x2="46" y2="43" stroke="#d94a4a" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="46" cy="46" r="3.4" fill={BELL} />
      <line x1="42.8" y1="46.4" x2="49.2" y2="46.4" stroke="#b07a1c" strokeWidth="0.6" />
    </Layer>
  )
}

/** なげた お金。ゆみなりに とんで、はこ の 口に すいこまれる */
function Coin({ t }: SceneProps) {
  const p = span(t, TOSS, TOSS + 0.7)
  if (p <= 0 || p >= 1) return null
  const x = COIN_FROM[0] + (COIN_TO[0] - COIN_FROM[0]) * p
  const y = COIN_FROM[1] + (COIN_TO[1] - COIN_FROM[1]) * p - Math.sin(p * Math.PI) * 14
  return (
    <g transform={`translate(${x} ${y}) rotate(${p * 540})`}>
      <ellipse cx="0" cy="0" rx="2" ry="2" fill={GOLD} />
      <circle cx="0" cy="0" r="0.7" fill="#f0b43c" />
    </g>
  )
}

/** すず の ひびき(耳に 聞こえる「ちりん」を 小さな ひろがり で) */
function Chime({ t }: SceneProps) {
  const p = span(t, RING, RING + 0.9, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill="none" stroke={GOLD} strokeWidth="1" strokeLinecap="round" opacity={1 - p}>
      <path d={`M${51 + p * 3} ${43 - p * 2} q${2 + p * 2} 3 0 6`} />
      <path d={`M${41 - p * 3} ${43 - p * 2} q${-2 - p * 2} 3 0 6`} />
      <path d={`M${46} ${38 - p * 4} q0 -2 0 -3`} />
    </g>
  )
}

/** 子の 場所と かっこう。あるく → 手を あわせる → おじぎ → 顔を あげる */
function kidAt(t: number): Placement & { readonly face: Expression } {
  const walking = walk(t, { from: 128, to: KID_X, start: SHRINE, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  // おじぎ: こし から うえ が ふかく まえへ。うで は おもさで ま下に たれる
  const bow = span(t, BOW, BOW + 0.9, easeInOut) * (1 - span(t, RISE, RISE + 0.8, easeInOut))
  // 手を あわせる: むねの まえ へ うでを あげる(お金を なげた あと)
  const pray = span(t, TOSS + 0.7, TOSS + 1.2, easeOut) * (1 - span(t, RISE - 0.1, RISE + 0.4))
  const throwing = during(t, TOSS - 0.2, TOSS + 0.35, 0.1)
  const hang = { swing: 6, bend: 8 }
  const joined = { swing: 38, bend: 100 }
  const toss = { swing: 80, bend: 40 }
  const arm = mixLimb(mixLimb(hang, toss, throwing), joined, pray)
  const resting: PersonPose = {
    rightArm: arm,
    leftArm: mixLimb(hang, joined, pray),
    torso: bow * 58,
    head: bow * 12,
  }
  const face: Expression = t < STOP ? 'normal' : t < BOW ? 'normal' : t < RISE ? 'closed' : 'smile'
  return { ...walking, y: GROUND, pose: t < STOP ? { ...walking.pose, head: 3 } : resting, face }
}

/** 小鳥: おじぎの あいだ えだ に とまって、見まもる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.4, 2.4, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 52} y={6 + arrive * 18 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidAt(t)
  const head = personRig({ ...kid, build: "child" }).world.head
  // おじぎ が おわる ころ、からだ は 5画目の 位置に もどる
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const glow = during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shrine t={t} />
        <Bell t={t} />
        <Chime t={t} />
        <Songbird t={t} />
        <Coin t={t} />
        <Layer opacity={span(t, SHRINE - 0.1, SHRINE + 0.2)}>
          <Person {...kid} build="child" look={LOOKS.boy} gaze={0} />
        </Layer>
        {/* おじぎ の あいだ、あたまの 上に ちいさな あせ ではなく 気もち の ひかり */}
        <g opacity={during(t, BOW + 0.8, RISE, 0.3) * 0.9} fill={GOLD}>
          <circle cx={head[0] - 4} cy={head[1] - 14} r="1.1" />
          <circle cx={head[0] + 2} cy={head[1] - 18} r="0.8" />
        </g>
      </Layer>
      <BoneGlow char={CHAR} opacity={glow} />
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
    { at: 0, label: 'おやしろが たつ', sound: 'pop' },
    { at: SHRINE, label: 'おまいりに きた子が あるいてくる' },
    { at: TOSS, label: 'おさいせんを ぽん と なげて 手を あわせる', sound: 'pop' },
    { at: RING, label: 'ちりん と すずが なる' },
    { at: BOW, label: 'かみさまの まえで ふかく おじぎ' },
    { at: RISE, label: '顔を あげて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '礼 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
