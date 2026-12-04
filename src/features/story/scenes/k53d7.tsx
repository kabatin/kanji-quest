/*
 * 受(うける): 上の 手が お茶を わたし、下の 手で うける。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(爫) … 上から お茶を さしだす おとなの 手(うでと 手)
 *   5・6画目(冖)  … お茶を つつむ ように かまえた 子どもの うで(ひじ から 手) と ゆげ の かぶさり
 *   7・8画目(又)  … 下から 両手で うけとる 子どもの 手
 *                    (絵は 字と ぴったり 重ならない。「上の手」と「下の手」の 向きと ならびが 同じ)
 *
 * ながれ
 *   あつい 日。のどが かわいた 子どもが 立っている
 *   → おとなが お茶を もって あるいてくる(ゆげ が 出ている)
 *   → 手を まえへ さしだすと、子どもは 気づいて 両手を 下から そえる
 *   → お茶が 子どもの 手に わたり、ひとくち のんで 「ほっ」と 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「受」が のこる
 *
 * 人は Person。あるきは walk。うで は { to } で お茶の 場所へ とどかせる。
 * お茶 は もっている 人の held(両手の あいだ)に わたす。わたした 瞬間に もちぬしが かわる。
 */
import { during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Person, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '受'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.7
/** うでを まえへ さしだす */
const OFFER = 2.9
/** 子どもが 両手を そえる */
const REACH = 3.5
/** お茶が 子どもの 手に うつる */
const HAND_OVER = 4.3
/** のむ */
const SIP = 4.9
const INK = 6.6
const DONE = 9.4
const DURATION = 10.2

const GROUND = 96
const ADULT_X = 30
const ADULT_HEIGHT = 58
const KID_X = 67
const KID_HEIGHT = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** さしだした お茶(おとなの 手 と 子どもの 手が とどく あたり) */
const CUP_OFFER: Pt = [47.5, 56]
/** 子どもが 受けとって むねの まえに もつ 場所 */
const CUP_HELD: Pt = [57.5, 64]
/** くちもと(のむ) */
const CUP_SIP: Pt = [57, 55]

/** お茶の 場所。おとなが はこぶ → さしだす → 子どもが うけとる → のむ */
function cupAt(t: number, carryX: number): Pt {
  const carried: Pt = [carryX + 9, 64]
  const out = lerp2(carried, CUP_OFFER, span(t, OFFER, OFFER + 0.55, easeInOut))
  const taken = lerp2(out, CUP_HELD, span(t, HAND_OVER, HAND_OVER + 0.5, easeInOut))
  return lerp2(taken, CUP_SIP, span(t, SIP, SIP + 0.5, easeInOut) * (1 - span(t, SIP + 1.1, SIP + 1.5, easeInOut)))
}

function lerp2(a: Pt, b: Pt, k: number): Pt {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
}

/** お茶の 湯のみ(中心が x, y)。ゆげ つき */
function Cup({ t, at, steam }: { readonly t: number; readonly at: Pt; readonly steam: number }) {
  const [x, y] = at
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-3 -2.4 H3 Q3 2.6 0 3 Q-3 2.6 -3 -2.4 Z" fill="#fbf6ec" />
      <path d="M-3 0 H3 Q3 2.6 0 3 Q-3 2.6 -3 0 Z" fill="#8fc7e8" opacity="0.55" />
      <ellipse cx="0" cy="-2.4" rx="3" ry="0.8" fill="#9bc96a" />
      <path d="M3 -1.4 Q5.4 -1.4 5.2 0.4 Q5 1.6 2.8 1.4" fill="none" stroke="#fbf6ec" strokeWidth="0.9" strokeLinecap="round" />
      {steam > 0 &&
        [-1.2, 1.2].map((dx, i) => {
          const p = ((t * 0.9 + i * 0.5) % 1)
          return <path key={dx} d={`M${dx} ${-3.4 - p * 2} q-1.2 -1.8 0 -3.4 q1.2 -1.6 0 -3`} fill="none" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" opacity={steam * Math.sin(p * Math.PI) * 0.9} />
        })}
    </g>
  )
}

/** おとな。お茶を もって あるいてきて、さしだし、わたしたら うでを おろす */
function adultAt(t: number): PersonProps & { readonly cup: Pt } {
  const walking = walk(t, { from: ADULT_X - 52, to: ADULT_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: ADULT_HEIGHT, armSwing: 6 })
  const cup = cupAt(t, walking.x)
  const hold: Limb = { to: [walking.x + 8.5, 63] }
  const offer: Limb = { to: [CUP_OFFER[0] - 1.2, CUP_OFFER[1] + 1.2] }
  const rest: Limb = { swing: 6, bend: 10 }
  const back = span(t, HAND_OVER + 0.35, HAND_OVER + 0.9, easeInOut)
  const reach = span(t, OFFER, OFFER + 0.55, easeInOut)
  const arm = mixLimb(mixLimb(hold, offer, reach), rest, back)
  const bow = mix(t, OFFER, OFFER + 0.5, 0, 6) * (1 - back)
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.woman,
    face: t >= HAND_OVER ? 'joy' : 'smile',
    pose: { ...(t < WALK_TO ? walking.pose : {}), leftArm: arm, rightArm: arm, torso: t < WALK_TO ? 3 : bow, head: 0 },
    cup,
  }
}

/** 子ども。あつくて のどが かわいている → 気づく → 両手で うけとる → のむ → 大よろこび */
function kidAt(t: number): PersonProps {
  const droop: Limb = { swing: 6, bend: 8 }
  const reachNear: Limb = { to: [CUP_OFFER[0] + 2.4, CUP_OFFER[1] + 4.4] }
  const reachFar: Limb = { to: [CUP_OFFER[0] + 3.4, CUP_OFFER[1] + 4] }
  const reach = span(t, REACH, REACH + 0.5, easeInOut)
  const holdNear: Limb = { to: [CUP_HELD[0] + 2.2, CUP_HELD[1] + 2.6] }
  const holdFar: Limb = { to: [CUP_HELD[0] + 2.6, CUP_HELD[1] + 2.3] }
  const take = span(t, HAND_OVER, HAND_OVER + 0.5, easeInOut)
  const sip = span(t, SIP, SIP + 0.5, easeInOut) * (1 - span(t, SIP + 1.1, SIP + 1.5, easeInOut))
  const sipNear: Limb = { to: [CUP_SIP[0] + 2.2, CUP_SIP[1] + 2.6] }
  const sipFar: Limb = { to: [CUP_SIP[0] + 2.6, CUP_SIP[1] + 2.3] }
  const near = mixLimb(mixLimb(mixLimb(droop, reachNear, reach), holdNear, take), sipNear, sip)
  const far = mixLimb(mixLimb(mixLimb(droop, reachFar, reach), holdFar, take), sipFar, sip)
  const face = t >= SIP + 1.5 ? 'joy' : t >= SIP ? 'closed' : t >= HAND_OVER ? 'smile' : t >= WALK_FROM + 0.4 ? 'normal' : 'sad'
  const happy = span(t, SIP + 1.5, SIP + 1.7)
  return {
    x: KID_X,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'left',
    look: LOOKS.girl,
    face: t >= WALK_FROM + 0.4 && t < HAND_OVER ? 'surprised' : face,
    lift: Math.sin(happy * Math.PI) * 2.2,
    pose: { rightArm: near, leftArm: far, torso: mix(t, SIP, SIP + 0.4, 0, -6) * (1 - span(t, SIP + 1.1, SIP + 1.5)), head: -mix(t, SIP, SIP + 0.4, 0, 10) * (1 - span(t, SIP + 1.1, SIP + 1.5)) },
    hairSway: wave(t, 0.4) * happy * 10,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const adult = adultAt(t)
  const kid = kidAt(t)
  const cupNode = <Cup t={t} at={adult.cup} steam={span(t, WALK_FROM - 0.2, WALK_FROM + 0.2)} />
  const mine = t < HAND_OVER + 0.25
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const kidHead: Pt = [KID_X - 4, GROUND - KID_HEIGHT + 4]
  const arrive = span(t, 0, 0.5)
  const { cup: _cup, ...adultProps } = adult
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[88, 16]} />
        <Layer opacity={arrive}>
          <Person {...kid} held={mine ? undefined : cupNode} />
        </Layer>
        <Person {...adultProps} opacity={span(t, WALK_FROM - 0.05, WALK_FROM + 0.1)} held={mine ? cupNode : undefined} />
        <Sweat t={t} x={kidHead[0] + 2} y={kidHead[1] - 4} show={during(t, 0.6, REACH, 0.25)} />
        <Hearts t={t} x={KID_X - 3} y={GROUND - KID_HEIGHT - 5} show={during(t, SIP + 1.6, INK - 0.1, 0.2)} />
        {t > 1 && t < 5 && <Bird x={mix(t, 1, 5, 120, -12)} y={14 + wave(t, 1.6) * 3} t={t} flying facing="left" />}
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
    { at: 0, label: 'あつい日。子どもは のどが かわいている', sound: 'pop' },
    { at: WALK_FROM, label: 'おとなが お茶を もって くる' },
    { at: OFFER, label: '上の 手で お茶を さしだす' },
    { at: REACH, label: '下の 両手で うける', sound: 'pop' },
    { at: SIP, label: 'ひとくち のんで にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '受 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
