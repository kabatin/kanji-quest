/*
 * 砂(すな): 大きな 石が くだけて 小さな つぶ(すな)に なり、その すなで おしろを つくる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(石)  … 浜に ある 大きな 石(左がわ)。ひだりの かどが 2画目、中の くぼみ が 3〜5画目の あたり
 *   6〜9画目(少)  … 石が くだけて できた、小さな つぶ。たて に ならんだ つぶ(6画目)と、ちらばる つぶ(7〜9画目)の
 *                    あたりに、子と、すなの おしろ が たつ
 *
 * ながれ
 *   浜に 大きな 石が ある → 子が バケツ を もって あるいてきて「すなが ほしい」と こまる
 *   → 木の ぼうで こんこん たたくと ひびが はいる → ぱらぱら くだけて、すなの やま に なる
 *   → びっくり →「すなだ!」 しゃがんで おしろ を つくる → できた! ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「砂」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Bucket, Notice, PALETTE, Person, LOOKS, Question, Seashore, mixPose, posture, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '砂'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.4
/** 木の ぼうで たたく 3回(あたった しゅんかん) */
const HITS = [3.5, 4.1, 4.7] as const
/** 石が くだけて すなに なる */
const CRUMBLE = 4.7
const PILE = 6.2
/** しゃがんで おしろを つくる */
const BUILD = 6.4
const CASTLE_DONE = 8.2
const CHEER = 8.3
const INK = 8.8
const DONE = 11.4
const DURATION = 12

const GROUND = 96
/** 石と すなの やま の 足もと(はまの すこし おく) */
const ROCK_BASE = 86
const ROCK_X = 29
/** 子(こし)の x */
const KID_X = 63
const KID_HEIGHT = 44

const SAND = '#e6bd75'
const SAND_DARK = '#c4964f'

/** 大きな 石。ひだりが たかく、右へ なだらか。くだけると うえから なくなる */
function BigRock({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const crumble = span(t, CRUMBLE, PILE - 0.4, easeIn)
  if (grow <= 0 || crumble >= 1) return null
  // たたかれた とき ほんの すこし ゆれる
  const shake = HITS.reduce((sum, h) => sum + Math.sin(span(t, h, h + 0.22) * Math.PI * 3) * (1 - span(t, h, h + 0.22)), 0) * 0.7
  const topCut = 22 + crumble * 66
  const cracks = HITS.map((h) => span(t, h, h + 0.12))
  return (
    <Layer scale={grow} origin={[ROCK_X, ROCK_BASE]} x={shake}>
      <clipPath id="k7802-rock-clip">
        <rect x="0" y={topCut} width="109" height="109" />
      </clipPath>
      <ellipse cx={ROCK_X} cy={ROCK_BASE + 0.8} rx="20" ry="3" fill="#000000" opacity="0.1" />
      <g clipPath="url(#k7802-rock-clip)">
        <path d="M11 86 Q8 66 14 47 Q18 30 30 26 Q42 25 45 40 Q50 62 47 86 Z" fill={PALETTE.rock} />
        {/* 日の あたる 面 と、下の かげ */}
        <path d="M15 62 Q14 46 19 38 Q24 30 31 29 Q25 36 24 48 Q23 58 15 62 Z" fill={PALETTE.rockLight} />
        <path d="M11 86 Q8 78 9 74 Q28 82 47 74 Q49 80 47 86 Z" fill={PALETTE.rockDark} opacity="0.7" />
        {/* ひび: たたく たびに ふえる */}
        <g fill="none" stroke={PALETTE.rockDark} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 40 L37 47 L40 53" opacity={cracks[0]} />
          <path d="M37 47 L31 52 L33 60 L28 66" opacity={cracks[1]} />
          <path d="M40 53 L44 60 M31 52 L24 50 L20 56" opacity={cracks[2]} />
        </g>
      </g>
    </Layer>
  )
}

/** たたいた しゅんかん に、かけらが とぶ */
function Chips({ t }: SceneProps) {
  return (
    <>
      {HITS.map((h, k) => {
        const p = span(t, h, h + 0.5)
        if (p <= 0 || p >= 1) return null
        return [0, 1, 2].map((i) => {
          const vx = 7 + i * 4 + k
          const vy = -12 - i * 3
          const x = 47 + vx * p
          const y = 66 + k * -3 + vy * p + 30 * p * p
          return <path key={`${k}-${i}`} d="M-1.4 0.8 L0 -1.5 L1.5 0.9 Z" fill={PALETTE.rock} opacity={1 - p * p} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(p * 260 + i * 70).toFixed(1)})`} />
        })
      })}
      {/* あたった しゅんかん の ぱっ */}
      {HITS.map((h) => {
        const s = during(t, h, h + 0.18, 0.05)
        if (s <= 0) return null
        return (
          <g key={h} opacity={s} stroke="#fff4b8" strokeWidth="1" strokeLinecap="round">
            <path d="M45 62 l-3 -3 M45 66 l-4 0 M45 70 l-3 3" />
          </g>
        )
      })}
    </>
  )
}

/** くだけた つぶ。石の あちこち から おちて、すなの やま に つもる */
function Grains({ t }: SceneProps) {
  const count = 34
  const items = []
  for (let i = 0; i < count; i++) {
    const start = CRUMBLE + 0.15 + (i % 17) * 0.065
    const p = span(t, start, start + 0.55 + (i % 5) * 0.05, easeIn)
    if (p <= 0 || p >= 1) continue
    const x0 = 14 + ((i * 37) % 32)
    const y0 = 36 + ((i * 53) % 34)
    const x1 = 12 + ((i * 29) % 36)
    const y1 = ROCK_BASE - 2 - ((i * 7) % 5)
    items.push(<circle key={i} cx={(x0 + (x1 - x0) * p).toFixed(2)} cy={(y0 + (y1 - y0) * p).toFixed(2)} r={0.9 + (i % 3) * 0.3} fill={i % 2 ? SAND_DARK : '#b9bdc6'} />)
  }
  return <>{items}</>
}

/** くだけた すなの やま。おしろの ど台 に なる */
function SandPile({ t }: SceneProps) {
  const up = span(t, CRUMBLE + 0.3, PILE, easeOut)
  if (up <= 0) return null
  return (
    <Layer scaleY={up} origin={[ROCK_X, ROCK_BASE + 1]}>
      <path d="M7 87 Q14 80 22 77 Q29 74 36 77 Q44 80 51 87 Z" fill={SAND} />
      <path d="M7 87 Q29 85 51 87 L50 88 Q29 90 8 88 Z" fill={SAND_DARK} />
      <path d="M16 82 Q22 79 28 78 Q22 82 18 84 Z" fill="#f7dca0" />
    </Layer>
  )
}

/** すなの おしろ。ど台 の うえに、かべ と 3つの とう。下から つみあがる */
function Castle({ t }: SceneProps) {
  const up = span(t, BUILD + 0.3, CASTLE_DONE, easeOut)
  if (up <= 0) return null
  const flag = span(t, CASTLE_DONE - 0.5, CASTLE_DONE, backOut)
  const flap = wave(t, 0.5) * 0.8
  const base = 80
  return (
    <Layer scaleY={up} origin={[ROCK_X, base]}>
      {/* うしろの とう(まんなか) */}
      <rect x="24" y="56" width="10" height={base - 56} fill={SAND} />
      <rect x="24" y="56" width="3" height={base - 56} fill="#f7dca0" />
      <path d="M24 56 v-2.4 h2.4 v1.4 h1.8 v-1.4 h2.4 v1.4 h1.8 v-1.4 h1.6 v2.4 Z" fill={SAND} />
      <rect x="27.5" y="62" width="3" height="5" rx="1.5" fill={SAND_DARK} />
      {/* かべ */}
      <rect x="12" y="68" width="34" height={base - 68} fill={SAND} />
      <rect x="12" y={base - 3} width="34" height="3" fill={SAND_DARK} opacity="0.6" />
      <path d="M12 68 v-2.4 h2.6 v1.4 h2 v-1.4 h2.6 v1.4 h2 v-1.4 h1.2 M46 68 v-2.4 h-2.6 v1.4 h-2 v-1.4 h-2.6 v1.4 h-2 v-1.4" fill="none" stroke={SAND} strokeWidth="2.4" />
      <path d="M26.5 80 v-6 a2.5 2.5 0 0 1 5 0 v6 Z" fill={SAND_DARK} />
      {/* ひだり・みぎの とう */}
      <rect x="9" y="62" width="7" height={base - 62} fill={SAND} />
      <rect x="42" y="62" width="7" height={base - 62} fill={SAND} />
      <path d="M8 62 h9 l-4.5 -6 Z M41 62 h9 l-4.5 -6 Z" fill={SAND_DARK} />
      {/* はた */}
      <g opacity={flag}>
        <path d="M29 54 V45" stroke="#8c5b3c" strokeWidth="0.9" strokeLinecap="round" />
        <path d={`M29.4 45 Q${33 + flap} 44 ${35.5 + flap} 46.6 Q${33 + flap} 48.6 29.4 49 Z`} fill="#e8505b" />
      </g>
    </Layer>
  )
}

/** 木の ぼう を ふる。r = 1 で ふりあげ、0 で あたる */
function swingRaise(t: number): number {
  return HITS.reduce((best, h) => Math.max(best, span(t, h - 0.5, h - 0.15, easeOut) * (1 - span(t, h - 0.15, h, easeIn))), 0)
}

const REST_HAND: readonly [number, number] = [55, 68]
const UP_HAND: readonly [number, number] = [56, 50]
const HIT_HAND: readonly [number, number] = [52, 65]

/** 主役の 子 */
function Kid({ t }: SceneProps) {
  const walking = walk(t, { from: 118, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const hitting = t >= ARRIVE + 0.2 && t < CRUMBLE + 0.4
  const raise = swingRaise(t)
  const hand: readonly [number, number] = [HIT_HAND[0] + (UP_HAND[0] - HIT_HAND[0]) * raise, HIT_HAND[1] + (UP_HAND[1] - HIT_HAND[1]) * raise]
  const ready = span(t, ARRIVE + 0.3, ARRIVE + 0.9, easeInOut)
  const restHand: readonly [number, number] = [REST_HAND[0] + (hand[0] - REST_HAND[0]) * ready, REST_HAND[1] + (hand[1] - REST_HAND[1]) * ready]
  const tip: readonly [number, number] = [restHand[0] - (9 - 4 * raise), restHand[1] + (raise > 0.02 ? -8 * raise : 1) + 0]
  const squat = span(t, BUILD - 0.2, BUILD + 0.3, easeInOut)
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 2.2 * during(t, CHEER, INK + 0.4, 0.1)

  // かお
  const face: Expression = t < ARRIVE ? 'worried' : t < HITS[0] - 0.6 ? 'normal' : t < CRUMBLE ? 'strain' : t < PILE ? 'surprised' : t < CASTLE_DONE ? 'smile' : 'joy'

  // かっこう
  const stand: PersonPose = t < ARRIVE ? { ...walking.pose, torso: 4 } : hitting ? { rightArm: { to: [restHand[0], restHand[1]] }, leftArm: { swing: -12, bend: 20 }, torso: 4 * (1 - raise) + 2, head: 3 } : { rightArm: { swing: 6, bend: 12 }, leftArm: { swing: -6, bend: 10 }, head: 0 }
  const pat = wave(t, 0.5) * 6
  const sitting: PersonPose = { ...posture('squat', 'left'), rightArm: { to: [47, 83 + pat] }, leftArm: { to: [46, 87 - pat] } }
  const cheering = posture('banzai', 'front')
  let pose: PersonPose = stand
  if (t >= BUILD - 0.2) pose = mixPose(stand, sitting, squat)
  if (t >= CHEER) pose = mixPose(posture('stand', 'front'), cheering, cheer)

  const tools = hitting ? { right: { kind: 'stick' as const, tip: [tip[0], tip[1]] as [number, number] } } : undefined
  const place = t < ARRIVE ? walking : { x: KID_X, ...(t >= CHEER ? turnAround(t, CHEER - 0.05, 'left', 'front') : { facing: 'left' as const }) }
  return <Person {...place} y={GROUND} build="child" height={KID_HEIGHT} look={LOOKS.boy} face={face} pose={pose} lift={hop} tools={tools} />
}

/** うみの うえを とぶ カモメ(にぎやかし) */
function Gulls({ t }: SceneProps) {
  const p = span(t, 0.3, 6.5)
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 6) * 3} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const castleSpark = span(t, CASTLE_DONE - 0.2, CASTLE_DONE + 0.6)
  const bump = Math.sin(span(t, DONE - 1.0, DONE - 0.5) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Seashore t={t} horizon={34} shore={52} tide={0.6} />
        <Gulls t={t} />
        {/* バケツ は 足もとに おいて ある(すなを いれる ために もってきた) */}
        <Bucket x={84} y={93} width={9} />
        <SandPile t={t} />
        <BigRock t={t} />
        <Grains t={t} />
        <Chips t={t} />
        <Castle t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Kid t={t} />
        </Layer>
        <Question x={KID_X - 6} y={GROUND - KID_HEIGHT - 10} show={during(t, ARRIVE + 0.05, HITS[0] - 0.5, 0.2)} t={t} />
        <Notice x={KID_X - 8} y={GROUND - KID_HEIGHT - 6} r={4} show={during(t, CRUMBLE + 0.3, PILE - 0.4, 0.1)} />
        {castleSpark > 0 && castleSpark < 1 && (
          <g opacity={Math.sin(castleSpark * Math.PI)} fill="#fff4b8">
            <circle cx="13" cy="56" r="1.2" />
            <circle cx="46" cy="58" r="1" />
            <circle cx="30" cy="42" r="1.3" />
          </g>
        )}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'はまに 大きな 石が ある', sound: 'pop' },
    { at: WALK, label: '子が あるいてきて「すなが ほしいな」' },
    { at: HITS[0], label: 'ぼうで こんこん たたく', sound: 'pop' },
    { at: CRUMBLE, label: '石が くだけて、ちいさな つぶ に' },
    { at: BUILD, label: 'すなで おしろを つくる' },
    { at: CHEER, label: 'できた!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '砂 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
