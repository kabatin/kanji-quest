/*
 * 能(のう): ちからもちの 大きな くまが、大きな 岩を ひょいと もちあげる。
 *
 * ほね(画と絵の対応)  ※ 分けない字なので、絵ぜんたいが 字に そろう
 *   左がわ(1〜6画目) … 岩を おしている 子どもと、その よこの 地面
 *   右がわ(7〜10画目) … くまの 大きな 体と、あたまの 上に もちあげた 岩
 *
 * ながれ
 *   子どもが あるいてきて、道を ふさぐ 岩を おす → びくともしない(つかれて しょんぼり)
 *   → くまが のっし のっし と やってくる → 岩を つかんで、ぐぐっ と あたまの 上へ
 *   → 子どもは びっくり、大よろこび → ほね が ひかり、絵が うすくなって 字「能」が のこる
 */
import type { ReactNode } from 'react'
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, Person, Sigh, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '能'

/** くぎり の時間(秒) */
const WALK_END = 2.0
const PUSH_END = 3.7
const BEAR_COME = 3.9
const BEAR_STOP = 5.1
const GRAB = 5.5
const LIFT = 6.0
const LIFTED = 7.0
const INK = 7.6
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
const KID_X = 45
const KID_HEIGHT = 44
/** 岩(まんなか)。地面に ぴたり のる */
const ROCK_X = 74
const ROCK_REST_Y = 87
/** もちあげた とき の 岩の まんなか の y */
const ROCK_UP_Y = 20
const ROCK_HALF_W = 12
/** くまの 足もとの y(岩より すこし おく) */
const BEAR_Y = 93
const BEAR_BROWN = '#8a5a3c'
const BEAR_BELLY = '#c99a6e'
const BEAR_DARK = '#6e4630'
const ROCK_COLOR = '#9aa0a8'

const HANG = { swing: 3, bend: 8 }

/** 岩 まんなか が (0,0)。下は 平ら */
function Rock({ x, y, shadow }: { readonly x: number; readonly y: number; readonly shadow: number }) {
  return (
    <>
      <ellipse cx={ROCK_X} cy={GROUND + 1.2} rx={13 * shadow} ry={2.6 * shadow} fill="#000000" opacity={0.12 * shadow} />
      <g transform={`translate(${x} ${y})`}>
        <path d="M-12 9 Q-14 -3 -6.5 -8.5 Q1 -11.5 8 -8.5 Q14 -3 12 9 Q0 11 -12 9 Z" fill={ROCK_COLOR} />
        <path d="M-6.5 -8.5 Q1 -11.5 8 -8.5 Q10 -6 9 -3 Q0 -6 -9 -2 Q-10 -5 -6.5 -8.5 Z" fill="#c4c9d0" />
        <path d="M3 1 Q8 3 12 9 Q6 10.4 0 10 Z" fill="#7f858e" />
        <path d="M-5 2 l3 3 l-1 3" fill="none" stroke="#7f858e" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  )
}

/** 2つの ほね(ながさ len)で つくる うで。ひじは 外がわ(side: -1 左 / 1 右)へ まがる */
function reachArm(shoulder: readonly [number, number], paw: readonly [number, number], len: number, side: -1 | 1) {
  const dx = paw[0] - shoulder[0]
  const dy = paw[1] - shoulder[1]
  const d = Math.min(Math.hypot(dx, dy), 2 * len - 0.01)
  const ux = dx / (Math.hypot(dx, dy) || 1)
  const uy = dy / (Math.hypot(dx, dy) || 1)
  const h = Math.sqrt(Math.max(0, len * len - (d / 2) * (d / 2)))
  // 進む向きに 直角な 2つの うち、外(side)がわ を えらぶ
  const nx = -uy
  const ny = ux
  const sign = nx * side >= 0 ? 1 : -1
  const elbow: [number, number] = [shoulder[0] + ux * (d / 2) + nx * h * sign, shoulder[1] + uy * (d / 2) + ny * h * sign]
  const end: [number, number] = [shoulder[0] + ux * d, shoulder[1] + uy * d]
  return { elbow, end }
}

interface BearProps {
  /** 足もと の 場所 と 大きさ(おくから くるので ちいさく) */
  readonly x: number
  readonly y: number
  readonly scale: number
  /** あるく ひょうし(0 で 止まる) */
  readonly step: number
  /** 岩を つかむ(0〜1) と、岩の 場所 */
  readonly grab: number
  readonly rock: readonly [number, number]
  readonly strain: boolean
  readonly happy: boolean
  /** 体の まえ・うでの うしろ に おく もの(岩) */
  readonly children?: ReactNode
}

/** 大きな くま(正面)。体は 足もと が (0,0) の 絵を ひろげて 描き、うでは 世界の 座標で つなぐ */
function Bear({ x, y, scale: s, step, grab, rock, strain, happy, children }: BearProps) {
  const bob = Math.abs(Math.sin(step)) * 1.1 * s
  const footL = Math.max(0, Math.sin(step)) * 3
  const footR = Math.max(0, -Math.sin(step)) * 3
  const by = y - bob
  const shoulderL: [number, number] = [x - 14 * s, by - 40 * s]
  const shoulderR: [number, number] = [x + 14 * s, by - 40 * s]
  const swing = Math.sin(step) * 4 * s
  // うで: ふだんは たらして ふる。つかむと 岩の よこ へ
  const hangL: [number, number] = [x - 19 * s, by - 13 * s + swing]
  const hangR: [number, number] = [x + 19 * s, by - 13 * s - swing]
  const pawL: [number, number] = [mix(grab, 0, 1, hangL[0], rock[0] - ROCK_HALF_W + 1), mix(grab, 0, 1, hangL[1], rock[1] + 2)]
  const pawR: [number, number] = [mix(grab, 0, 1, hangR[0], rock[0] + ROCK_HALF_W - 1), mix(grab, 0, 1, hangR[1], rock[1] + 2)]
  const armL = reachArm(shoulderL, pawL, 16.5 * s, -1)
  const armR = reachArm(shoulderR, pawR, 16.5 * s, 1)
  return (
    <>
      <g transform={`translate(${x} ${by}) scale(${s})`}>
        {/* かげ */}
        <ellipse cx="0" cy={bob / s + 0.8} rx="20" ry="3" fill="#000000" opacity="0.12" />
        {/* あし */}
        <ellipse cx="-8.5" cy={-3 - footL} rx="7" ry="4.6" fill={BEAR_DARK} />
        <ellipse cx="8.5" cy={-3 - footR} rx="7" ry="4.6" fill={BEAR_DARK} />
        {/* どう と おなか */}
        <ellipse cx="0" cy="-26" rx="17.5" ry="23" fill={BEAR_BROWN} />
        <ellipse cx="0" cy="-24" rx="10.5" ry="15" fill={BEAR_BELLY} />
        {/* ミミ */}
        <circle cx="-8.6" cy="-60.4" r="3.6" fill={BEAR_BROWN} />
        <circle cx="8.6" cy="-60.4" r="3.6" fill={BEAR_BROWN} />
        <circle cx="-8.6" cy="-60.2" r="1.9" fill={BEAR_BELLY} />
        <circle cx="8.6" cy="-60.2" r="1.9" fill={BEAR_BELLY} />
        {/* あたま */}
        <circle cx="0" cy="-52" r="11" fill={BEAR_BROWN} />
        <ellipse cx="0" cy="-48" rx="5.6" ry="4.4" fill={BEAR_BELLY} />
        <ellipse cx="0" cy="-49.8" rx="1.9" ry="1.3" fill="#3a2418" />
        {strain ? (
          <path d="M-6.4 -56.4 l3.2 1.4 l-3.2 1.4 M6.4 -56.4 l-3.2 1.4 l3.2 1.4" fill="none" stroke="#3a2418" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <>
            <circle cx="-4.6" cy="-55" r="1.15" fill="#3a2418" />
            <circle cx="4.6" cy="-55" r="1.15" fill="#3a2418" />
          </>
        )}
        {strain ? (
          <path d="M-2.6 -46.6 Q0 -48 2.6 -46.6" fill="none" stroke="#3a2418" strokeWidth="0.8" strokeLinecap="round" />
        ) : (
          <path d={happy ? 'M-3 -47.2 Q0 -43.8 3 -47.2' : 'M-2.6 -46.8 Q0 -45 2.6 -46.8'} fill="none" stroke="#3a2418" strokeWidth="0.8" strokeLinecap="round" />
        )}
        <circle cx="-7.4" cy="-51" r="1.5" fill="#e88a7a" opacity="0.5" />
        <circle cx="7.4" cy="-51" r="1.5" fill="#e88a7a" opacity="0.5" />
      </g>
      {children}
      {/* うで(肩から ひじ、ひじ から 手) */}
      {[armL, armR].map((arm, i) => {
        const shoulder = i === 0 ? shoulderL : shoulderR
        return (
          <g key={i} fill="none" stroke={BEAR_BROWN} strokeWidth={7.4 * s} strokeLinecap="round" strokeLinejoin="round">
            <path d={`M${shoulder[0]} ${shoulder[1]} L${arm.elbow[0]} ${arm.elbow[1]} L${arm.end[0]} ${arm.end[1]}`} />
            <circle cx={arm.end[0]} cy={arm.end[1]} r={4.4 * s} fill={BEAR_DARK} stroke="none" />
          </g>
        )
      })}
    </>
  )
}

/** 子ども の 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'smile' | 'strain' | 'worried' | 'surprised' | 'joy' | 'normal' } {
  const walking = walk(t, { from: -20, to: KID_X, start: 0.6, end: WALK_END, build: 'child', height: KID_HEIGHT })
  if (t < WALK_END) return { ...walking, y: GROUND, face: 'smile' }
  const push = span(t, WALK_END + 0.1, WALK_END + 0.4) * (1 - span(t, PUSH_END - 0.2, PUSH_END + 0.2))
  const shake = wave(t, 0.5) * push
  const cheer = span(t, LIFTED - 0.2, LIFTED + 0.3, easeOut)
  const hand = (dy: number) => ({ to: [ROCK_X - ROCK_HALF_W - 1 + shake * 1.2, ROCK_REST_Y - 8 + dy] as [number, number] })
  const droop = span(t, PUSH_END, PUSH_END + 0.5) * (1 - span(t, BEAR_STOP, BEAR_STOP + 0.3))
  const look = span(t, GRAB, LIFT + 0.4)
  const base: PersonPose = {
    leftArm: mixLimb(mixLimb(HANG, hand(0), push), { swing: 115, bend: 10 }, cheer),
    rightArm: mixLimb(mixLimb(HANG, hand(-2), push), { swing: 125, bend: 10 }, cheer),
    torso: push * 12 + droop * 6,
    head: droop * 12 - look * 12 * (1 - cheer),
  }
  const face = t < PUSH_END ? 'strain' : t < GRAB ? 'worried' : t < LIFTED ? 'surprised' : 'joy'
  const jump = cheer > 0.99 ? Math.abs(wave(t - LIFTED, 0.6)) * 3 : 0
  return { ...walking, y: GROUND, lean: push * 6 + shake * 0.8, lift: jump, pose: base, face }
}

/** くまの 場所(おくの 右から ななめに ちかづく) と ひょうし */
function bearAt(t: number) {
  const come = span(t, BEAR_COME, BEAR_STOP, easeInOut)
  const x = mix(come, 0, 1, 108, ROCK_X)
  const y = mix(come, 0, 1, 80, BEAR_Y)
  const scale = mix(come, 0, 1, 0.5, 1)
  const stepping = t >= BEAR_COME && t < BEAR_STOP
  const step = stepping ? (t - BEAR_COME) * 7.5 : 0
  return { x, y, scale, step }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const bear = bearAt(t)
  const grab = span(t, GRAB, LIFT, easeInOut)
  const lift = span(t, LIFT, LIFTED, easeInOut)
  const rockShake = t < PUSH_END ? wave(t, 0.5) * span(t, WALK_END + 0.1, WALK_END + 0.4) * 0.5 : 0
  // 岩: くまが もちあげるまでは 地面 の まま。もちあげたら おとさず あたまの 上
  const rockY = mix(lift, 0, 1, ROCK_REST_Y, ROCK_UP_Y, easeInOut)
  const rockX = ROCK_X + rockShake
  const bearReady = t >= BEAR_COME - 0.3
  const cloud = span(t, LIFT, LIFT + 0.8)
  const sweatHead = [KID_X + 2, GROUND - KID_HEIGHT - 3] as const
  // 小鳥: ずっと 空を よこぎる(にぎやかし)
  const birdP = span(t, 0.4, 5.4)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {bearReady && (
          <Bear
            {...bear}
            grab={grab}
            rock={[rockX, rockY]}
            strain={t >= GRAB && t < LIFTED + 0.4}
            happy={t >= LIFTED + 0.4}
          >
            <Rock x={rockX} y={rockY} shadow={1 - lift} />
          </Bear>
        )}
        {!bearReady && <Rock x={rockX} y={rockY} shadow={1 - lift} />}
        <Layer opacity={span(t, 0.5, 0.8)}>
          <Person {...kid} look={LOOKS.girl} />
        </Layer>
        <Sweat t={t} x={sweatHead[0] - 7} y={sweatHead[1] + 2} show={during(t, WALK_END + 0.4, PUSH_END, 0.2)} />
        <Sigh x={sweatHead[0] - 3} y={sweatHead[1] + 9} p={span(t, PUSH_END + 0.1, BEAR_COME + 0.4, easeOut)} show={during(t, PUSH_END + 0.1, BEAR_COME + 0.4, 0.2)} />
        {cloud > 0 && cloud < 1 && <Dust x={ROCK_X} y={GROUND} p={cloud} />}
        <Bird x={118 - birdP * 140} y={14 + Math.sin(birdP * 9) * 3} t={t} flying facing="left" />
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
    { at: 0, label: '大きな 岩が 道を ふさぐ', sound: 'pop' },
    { at: 0.6, label: '子どもが あるいてくる' },
    { at: WALK_END + 0.1, label: 'うんしょ うんしょ。でも 動かない' },
    { at: BEAR_COME, label: 'ちからもちの くまが やってくる', sound: 'pop' },
    { at: GRAB, label: 'ぐぐっ と 岩を もちあげる' },
    { at: LIFTED, label: '子どもは 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '能 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
