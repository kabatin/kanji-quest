/*
 * 係(かかり): ひとが、いとを ぴんと はって、みんなを つなぐ やくめ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … 「かかり」の 人。からだ(2画目)と、いとを にぎる うで(1画目の あたり)
 *   3〜9画目(系) … ぴんと はった いと。いとが 子どもたちの 手を つないで 一本に なる
 *                    (絵の いとは よこに はる。字の 画は 絵の だいたい おなじ ところに 書かれる)
 *
 * ながれ
 *   子どもたちが ばらばらで こまっている(「?」)
 *   → かかりの 人が いとの たまを もって あるいてくる
 *   → いとを のばして、ひとり ずつ 手に わたす(子どもは びっくり)
 *   → 子どもたちが ひとりずつ まえへ 出て、いとが ぴんと はる
 *   → みんな つながって にっこり。小鳥も とまる
 *   → ほね が ひかって、絵が うすくなり、字「係」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sweat, walk, type Expression, type Point } from '../sceneFigures'

const CHAR = '係'

/** くぎり の時間(秒) */
const COME = 0.8
const STOP = 2.5
/** いとを のばしはじめる / 子どもに とどく */
const UNROLL = 2.9
const REACHED = 4.1
/** 子どもたちが まえへ 出て いとを はる */
const PULL = 4.1
const TAUT = 5.5
const INK = 7.4
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const LEADER_X = 27.5
const LEADER_HEIGHT = 58
const KID_HEIGHT = 44
/** かかりの 手(いとの たまを にぎる ところ) */
const LEADER_HAND: Point = [38.5, 66]
/** 子どもの ふみだす まえ と あと の x(あと の ほうが ひだり) */
const KIDS = [
  { from: 62, to: 54, look: { ...LOOKS.boy, top: CLOTHES.yellow.top }, delay: 0 },
  { from: 80, to: 72, look: { ...LOOKS.girl, top: CLOTHES.green.top }, delay: 0.15 },
  { from: 98, to: 90, look: { ...LOOKS.boy, top: CLOTHES.purple.top }, delay: 0.3 },
] as const

/** 子どもの 手の 場所: からだの まえ(ひだり)、いと の たかさ に あわせる */
function kidHand(x: number): Point {
  const slope = 0.03
  return [x - 7, LEADER_HAND[1] + (x - 7 - LEADER_HAND[0]) * slope]
}

/** 子ども 1人 の x(まえへ あるいて くる) */
function kidWalk(t: number, kid: (typeof KIDS)[number]) {
  return walk(t, { from: kid.from, to: kid.to, start: PULL + kid.delay, end: TAUT - 0.3 + kid.delay * 0.5, build: 'child', height: KID_HEIGHT, step: 9 })
}

/** いとが 手に わたる しゅんかん(0〜1)。i 人目 は i+1 / 3 の ところ で わたる */
function grabbed(unroll: number, i: number): number {
  return span(unroll, (i + 1) / 3 - 0.12, (i + 1) / 3, easeOut)
}

/** いとの 通り道。たるみ(sag)を つけて、tip(0〜1)まで のばす */
function stringPath(points: readonly Point[], sag: number, tip: number): string {
  const samples: Point[] = []
  const per = 8
  for (let s = 0; s < points.length - 1; s++) {
    const [ax, ay] = points[s]
    const [bx, by] = points[s + 1]
    const drop = sag * (Math.hypot(bx - ax, by - ay) / 16)
    for (let k = 0; k < per; k++) {
      const u = k / per
      samples.push([ax + (bx - ax) * u, ay + (by - ay) * u + Math.sin(u * Math.PI) * drop])
    }
  }
  samples.push(points[points.length - 1])
  const upto = Math.min(tip, 1) * (samples.length - 1)
  const whole = Math.floor(upto)
  const shown = samples.slice(0, whole + 1)
  if (whole < samples.length - 1) {
    const [px, py] = samples[whole]
    const [qx, qy] = samples[whole + 1]
    const f = upto - whole
    shown.push([px + (qx - px) * f, py + (qy - py) * f])
  }
  return shown.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
}

/** いとの たま(かかりの 手の 中)。いとが のびると ちいさく なる */
function Spool({ x, y, left }: { readonly x: number; readonly y: number; readonly left: number }) {
  const r = 2.1 + 1.5 * left
  return (
    <g>
      <circle cx={x} cy={y - 0.4} r={r} fill={PALETTE.heart} />
      <path d={`M${x - r * 0.7} ${y - 0.9} q${r * 0.7} ${r * 0.5} ${r * 1.4} 0 M${x - r * 0.6} ${y + 0.5} q${r * 0.6} ${r * 0.5} ${r * 1.2} 0`} fill="none" stroke="#c8506e" strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)

  // ---- かかりの 人 ----
  const leaderWalk = walk(t, { from: -22, to: LEADER_X, start: COME, end: STOP, build: 'adult', height: LEADER_HEIGHT, armSwing: 16 })
  const handReach = span(t, STOP, STOP + 0.4, easeInOut)
  const taut = span(t, TAUT - 0.2, TAUT + 0.2)
  const tugBack = Math.sin(span(t, PULL, TAUT) * Math.PI) * 3
  const leaderFace: Expression = t < STOP ? 'smile' : t < TAUT ? 'normal' : taut > 0.5 ? 'joy' : 'smile'
  const leaderPose = {
    ...leaderWalk.pose,
    leftArm: mixLimb(leaderWalk.pose.leftArm ?? { swing: 4, bend: 8 }, { to: LEADER_HAND }, handReach),
    head: 2,
  }
  const leader = { ...leaderWalk, y: GROUND, pose: leaderPose, lean: -tugBack * handReach }
  const leaderHand = personRig(leader).world.arms.left.end
  const leaderHead = personRig(leader).world.head

  // ---- 子どもたち ----
  const unroll = span(t, UNROLL, REACHED, easeInOut)
  const kids = KIDS.map((kid, i) => {
    const w = kidWalk(t, kid)
    const grab = grabbed(unroll, i)
    const hand = kidHand(w.x)
    const rightArm = mixLimb({ swing: 3, bend: 8 }, { to: hand }, grab)
    const face: Expression = t < UNROLL + 0.7 * (i + 1) ? 'worried' : t < TAUT ? 'surprised' : taut > 0.5 ? 'joy' : 'smile'
    // こまっている あいだ きょろきょろ
    const fidget = (1 - grab) * wave(t + i, 1.1) * 5
    const pose = { ...w.pose, rightArm, leftArm: { swing: 3, bend: 8 }, head: fidget }
    return { w, hand, face, pose }
  })

  // ---- いと ----
  const chain: Point[] = [leaderHand, ...kids.map((k) => k.hand)]
  // たるみ: のばすとき おおきく、ひっぱると なくなる。さいごに ぴんと ふるえる
  const twang = Math.exp(-(t - TAUT) * 5) * Math.sin((t - TAUT) * 28) * 0.9 * (t > TAUT ? 1 : 0)
  const sag = mix(t, PULL, TAUT, 5.5, 0, easeInOut) + twang
  const tip = unroll
  const spoolLeft = 1 - Math.min(1, unroll * 0.8)

  // ---- にぎやかし ----
  const birdIn = span(t, TAUT + 0.3, TAUT + 1.2, easeOut)
  const midX = 43
  const stringYAt = (x: number) => LEADER_HAND[1] + (x - LEADER_HAND[0]) * 0.03
  const birdLanded = birdIn >= 1
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {kids.map((k, i) => (
          <Person key={KIDS[i].to} {...k.w} y={GROUND} look={KIDS[i].look} face={k.face} pose={k.pose} />
        ))}
        {/* ぴんと はった いと(人の まえ を とおる) */}
        <path d={stringPath(chain, sag, tip)} fill="none" stroke="#e8708f" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        <Layer opacity={span(t, COME - 0.1, COME + 0.15)}>
          <Person {...leader} face={leaderFace} />
          {handReach > 0 || t >= COME ? <Spool x={leaderHand[0]} y={leaderHand[1]} left={spoolLeft} /> : null}
          <Sweat t={t} x={leaderHead[0]} y={leaderHead[1] - 6} show={0} />
        </Layer>
        <Question x={kids[1].w.x - 3} y={GROUND - KID_HEIGHT - 6} show={during(t, 0.3, UNROLL + 1.4, 0.3)} t={t} />
        {birdIn > 0 ? (
          <Bird
            x={mix(t, TAUT + 0.3, TAUT + 1.2, 112, midX, easeOut)}
            y={birdLanded ? stringYAt(midX) - 2.4 - Math.abs(wave(t, 0.8)) * 0.6 : 6 + birdIn * (stringYAt(midX) - 8.4) - Math.sin(birdIn * Math.PI) * 8}
            t={t}
            flying={!birdLanded}
          />
        ) : null}
        <Hearts t={t} x={kids[1].w.x - 3} y={GROUND - KID_HEIGHT - 6} show={during(t, TAUT + 0.5, INK - 0.3, 0.3)} />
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
    { at: 0, label: '子どもたちが ばらばらで こまっている', sound: 'pop' },
    { at: COME, label: 'かかりの人が いとを もって くる' },
    { at: UNROLL, label: 'いとを のばして、手に わたす', sound: 'pop' },
    { at: PULL, label: 'ひとり ずつ まえへ 出て、いとを ぴんと はる' },
    { at: TAUT, label: 'みんな つながって にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '係 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
