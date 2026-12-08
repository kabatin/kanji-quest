/*
 * 率(りつ): 大きな つなで つな引き。5回で 3回 かった(しょうりつ)。
 *
 * ほね(画と絵の対応)
 *   10画目(一)   … 大きな つな(まんなかの 太い 横の 線)
 *   11画目(丨)   … つなの まんなかに 立てた 目じるしの ぼう(つなが こえた ほうが かち)
 *   1〜9画目     … つなの 上の ぶぶん。点数ばん の 上に ならぶ しるし(5回の けっか)
 *                    (字の 上の ほうは 絵では 点数ばん と そら。ほね が ひかる ときに 字の 形に そろう)
 *
 * ながれ
 *   赤ぐみ(主役の 女の子 と 男の子)と 青ぐみ(上級生 2人)が あるいてきて むかいあう
 *   → 大きな つなを にぎり、ぼうの 上で まんなかの 赤い りぼん を 見はる
 *   → 5回 しょうぶ。赤ぐみ は かち・まけ・かち・まけ・かち と、りぼん が ぼう を こえるたび 点数ばん に しるし
 *   → 3回 かって、女の子は 大よろこびで つなを はなし、りょううで を あげて とびはねる(青ぐみ も はくしゅ)
 *   → 絵が うすくなって 字「率」が のこる
 *
 * 人は Person。あるきは walk。つなを にぎる うで は { to } で 手先を つなの 上へ。
 * ひっぱる ときは 足もとを じくに うしろへ かたむく(lean)。かった ほうへ 少し ずれる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixPose, Person, personRig, posture, Sweat, turnAround, walk, type Look, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '率'

/** くぎり の時間(秒) */
const ARRIVE = 1.4
const GRIP = 1.8
/** 5回 しょうぶ。1回 は RD 秒 */
const ROUND0 = 2.1
const RD = 0.8
const ROUNDS_END = ROUND0 + RD * 5
const CHEER = ROUNDS_END + 0.1
const INK = 7.7
const DONE = 10.2
const DURATION = 10.9

const GROUND = 96
/** つな の 高さ(10画目 の 線 の あたり) */
const ROPE_Y = 73
/** ぼう(11画目)の x */
const POLE_X = 54.6
/** かった ほう へ ずれる 大きさ */
const SLIDE = 5

/** 赤ぐみ の かち(1)・まけ(0)。5回で 3回 かつ */
const WINS: readonly number[] = [1, 0, 1, 0, 1]

const RED = CLOTHES.red.top
const BLUE = CLOTHES.blue.top
const ROPE = '#d2a45f'
const ROPE_DARK = '#a97b3f'
const RIBBON = '#e8534a'

type Team = 'red' | 'blue'

interface Member {
  readonly key: string
  readonly team: Team
  /** つなを にぎる ときの こし の x */
  readonly x: number
  /** あるいてくる はじまりの x(わくの 外) */
  readonly from: number
  readonly start: number
  readonly build: 'child' | 'teen'
  readonly height: number
  readonly look: Look
}

/** 赤ぐみ は 左、青ぐみ は 右。かならず 手前の 人 が 先頭(つなの まんなか に 近い) */
const MEMBERS: readonly Member[] = [
  { key: 'redBack', team: 'red', x: 25, from: -16, start: 0.2, build: 'child', height: 44, look: { ...LOOKS.boy, top: RED } },
  { key: 'hero', team: 'red', x: 38, from: -6, start: 0.35, build: 'child', height: 44, look: { ...LOOKS.girl, top: RED } },
  { key: 'blueFront', team: 'blue', x: 76, from: 116, start: 0.35, build: 'teen', height: 50, look: { ...LOOKS.student, top: BLUE } },
  { key: 'blueBack', team: 'blue', x: 91, from: 126, start: 0.2, build: 'teen', height: 50, look: { ...LOOKS.studentGirl, top: BLUE, accent: BLUE } },
]

/** 何回目の しょうぶ の 何秒め か(しょうぶ の 外 は null) */
function roundAt(t: number): { readonly i: number; readonly u: number } | null {
  if (t < ROUND0 || t >= ROUNDS_END) return null
  const i = Math.floor((t - ROUND0) / RD)
  return { i, u: t - ROUND0 - i * RD }
}

/** つな が 赤ぐみ がわ(左)へ ずれた 量。かち = 左へ、まけ = 右へ。さいごの かちは そのまま */
function slide(t: number): number {
  let s = 0
  WINS.forEach((win, i) => {
    const a = ROUND0 + i * RD
    const go = easeInOut(span(t, a + 0.2, a + 0.5))
    const back = i === WINS.length - 1 ? 0 : easeInOut(span(t, a + 0.62, a + 0.8))
    s += (win ? -SLIDE : SLIDE) * go * (1 - back)
  })
  return s
}

/** 人 ごとの かお。ひっぱる あいだ は ぐっと、けっか が 出たら かち=にっこり まけ=がっかり */
function faceOf(t: number, team: Team): PersonProps['face'] {
  if (t < GRIP) return 'normal'
  const r = roundAt(t)
  if (t >= CHEER) return team === 'red' ? 'joy' : t >= CHEER + 1.3 ? 'smile' : 'sad'
  if (!r) return 'worried'
  if (r.u < 0.45) return 'strain'
  const redWon = WINS[r.i] === 1
  const won = team === 'red' ? redWon : !redWon
  return won ? 'joy' : team === 'red' ? 'worried' : 'sad'
}

/** つなを にぎる かっこう(手先を つなの 上の 点へ) */
function gripPose(m: Member, ropeY: number): PersonPose {
  const dir = m.team === 'red' ? 1 : -1
  const hx = m.x + dir * 10
  // てまえ の うで が 少し 先、むこう の うで が すこし うしろ
  const near = { to: [hx, ropeY] as const }
  const far = { to: [hx - dir * 3, ropeY - 0.3] as const }
  return m.team === 'red' ? { leftArm: near, rightArm: far, head: -3 } : { rightArm: near, leftArm: far, head: -3 }
}

/** 人 1人 ぶん の しょうぶ 中の すがた(位置・向き・かっこう)。かならず JSX の 1か所 で 描く */
function memberProps(t: number, m: Member): PersonProps {
  const s = slide(t)
  const w = walk(t, { from: m.from, to: m.x, start: m.start, end: ARRIVE, build: m.build, height: m.height, step: m.height * 0.42, armSwing: 26 })
  const grip = span(t, ARRIVE, GRIP, easeInOut)
  const cheer = span(t, CHEER, CHEER + 0.45, backOut)
  const gripped = mixPose(w.pose, gripPose(m, ROPE_Y), grip)
  const raised = mixPose(gripped, posture(m.team === 'red' ? 'banzai' : 'stand', 'front'), Math.min(1, cheer))
  // かった ほうの ぎゃくへ ひっぱられ、まけそうな ほうは まえへ のめる
  const edge = (-s / SLIDE) * (m.team === 'red' ? 1 : -1)
  const pull = grip * (1 - Math.min(1, cheer)) * -(9 + 6 * edge)
  const hop = m.team === 'red' ? Math.abs(wave(t - CHEER, 0.55)) * 4 * Math.min(1, cheer) : 0
  return {
    x: w.x + s * grip,
    y: GROUND,
    ...turnAround(t, CHEER, w.facing, 'front', 0.35, w.facing),
    build: m.build,
    height: m.height,
    look: m.look,
    face: faceOf(t, m.team),
    pose: raised,
    lean: pull,
    lift: hop,
  }
}

/** 点数ばん: 5つの まる。しょうぶ の けっかが 出ると、かった ぐみ の 色に なる */
function ScoreBoard({ t }: SceneProps) {
  const pop = span(t, 1.5, 2.0, backOut)
  return (
    <Layer scale={Math.max(0, pop)} origin={[54.5, 12]}>
      <rect x="27" y="5" width="55" height="13" rx="5" fill="#fff8e6" />
      <rect x="27" y="5" width="55" height="13" rx="5" fill="none" stroke="#d9c9a0" strokeWidth="0.8" />
      {WINS.map((win, i) => {
        const done = t >= ROUND0 + i * RD + 0.5
        const bump = done ? 1 + Math.max(0, Math.sin(span(t, ROUND0 + i * RD + 0.5, ROUND0 + i * RD + 0.8) * Math.PI)) * 0.35 : 1
        return <circle key={i} cx={36 + i * 9.6} cy={11.5} r={3.4 * bump} fill={done ? (win ? RED : BLUE) : '#dfe3e6'} />
      })}
    </Layer>
  )
}

/** つな と まんなかの りぼん。ひっぱる たび ぴんと はり、りぼん が ずれる */
function Rope({ t }: SceneProps) {
  const unroll = span(t, ARRIVE - 0.3, GRIP, easeOut)
  if (unroll <= 0) return null
  const s = slide(t) * span(t, ARRIVE, GRIP)
  const drop = mix(t, CHEER, CHEER + 0.5, 0, 22, easeOut)
  const shake = wave(t, 0.14) * (roundAt(t) ? 0.25 : 0)
  const y = ROPE_Y + shake
  return (
    <Layer y={drop} scaleX={unroll} origin={[POLE_X, y]}>
      <path d={`M-6 ${y} L116 ${y}`} stroke={ROPE_DARK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d={`M-6 ${y} L116 ${y}`} stroke={ROPE} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d={`M-6 ${y} L116 ${y}`} stroke={ROPE_DARK} strokeWidth="2.2" strokeDasharray="1.2 2.4" fill="none" />
      {/* まんなかの りぼん。つなと いっしょに うごく */}
      <g transform={`translate(${POLE_X + s} ${y})`}>
        <path d="M-1.6 1 L1.6 1 L2.4 8.5 L0 7 L-2.4 8.5 Z" fill={RIBBON} />
        <circle cx="0" cy="0" r="1.9" fill={RIBBON} />
      </g>
    </Layer>
  )
}

/** まんなかの ぼう(11画目)。ここを りぼん が こえた ほうが かち */
function Pole({ t }: SceneProps) {
  const rise = span(t, 0, 0.6, backOut)
  return (
    <Layer scaleY={rise} origin={[POLE_X, 99]}>
      <Bone char={CHAR} n={11} color="#e9e1cb" width={2.6} />
      <circle cx={POLE_X} cy="60" r="2.1" fill={RIBBON} />
    </Layer>
  )
}

/** 小さな かりかり: ひっぱる ほうの 足もとに つちけむり みたいな 点 */
function Scuff({ x, p }: { readonly x: number; readonly p: number }) {
  if (p <= 0 || p >= 1) return null
  return <ellipse cx={x} cy={GROUND + 1.5} rx={1.5 + p * 3} ry={0.7 + p} fill="#c9b88f" opacity={(1 - p) * 0.6} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const props = MEMBERS.map((m) => ({ m, p: memberProps(t, m) }))
  const r = roundAt(t)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Pole t={t} />
        <ScoreBoard t={t} />
        <Rope t={t} />
        {props.map(({ m, p }) => (
          <Person key={m.key} {...p} />
        ))}
        {props.map(({ m, p }) => {
          if (m.key !== 'hero') return null
          const head = personRig(p).world.head
          return <Sweat key="sweat" t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, GRIP + 0.2, CHEER - 0.1, 0.3) * (r && r.u < 0.5 ? 1 : 0.4)} />
        })}
        {r && r.u > 0.3 && r.u < 0.7 && <Scuff x={WINS[r.i] ? 74 : 32} p={(r.u - 0.3) / 0.4} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '赤ぐみ と 青ぐみ が あつまる', sound: 'pop' },
    { at: GRIP, label: '大きな つなを にぎる' },
    { at: ROUND0, label: '5回 つな引き。りぼん が ぼう を こえたら かち', sound: 'pop' },
    { at: CHEER, label: '5回で 3回 かった！', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '率 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
