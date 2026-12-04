/*
 * 遊(あそぶ): はたを もった 子が、道を はしって ともだちの ところへ あそびに いく。
 *
 * ほね(画と絵の対応)
 *   斿(はた を もった 子)
 *     1〜4画目  … はたの ぼう と はたの 上のほう(ここは 字の かたち だけ。絵の ぼうは 5画目)
 *     5画目     … はたの ぼう(子の 手から ななめ上へ)
 *     6画目     … ぼう の さきに ひらひら ゆれる はた
 *     7〜9画目  … 子(あたま・からだ・りょうて を ひろげた ところ)。9画目 が ひろげた うで
 *   ⻌(みち)
 *     10・11画目 … 道の はじまり(絵の 道は 12画目 に そって、ひだりから みぎへ のびる)
 *     12画目    … 道。子は この道の 上を はしる
 *
 * ながれ
 *   ひとりぼっちの 子が、はたを ひきずって とぼとぼ あるく(さびしい)
 *   → ともだちが 道の むこうから あるいてきて、手を ふって よぶ
 *   → 子は「はっ」と 気づいて、はたを たかく あげて、道を はしって ともだちの ところへ
 *   → こちらを むいて りょうてを ひろげ、うれしくて ぴょんぴょん。ともだちも いっしょに ぴょんぴょん
 *   → ほね が ひかって、絵が うすくなり、字「遊」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, run, turnAround, walk, type Expression, type LimbAngles, type Point } from '../sceneFigures'

const CHAR = '遊'

/** くぎり の時間(秒) */
const KID_WALK = 0.3
const KID_STOP = 2.5
const FRIEND_COME = 1.2
const FRIEND_HERE = 2.8
/** 子が 気づく */
const NOTICE = 3.1
const RUN = 3.7
const ARRIVE = 5.0
/** りょうてを ひろげて よろこぶ */
const OPEN = 5.4
const INK = 7.2
const DONE = 10.6
const DURATION = 11.2

/** 子の とまる ところ(こし の x)。からだ が 7・8画目 に のる */
const KID_X = 80
const KID_HEIGHT = 52
/** ともだちの とまる ところ と 背 */
const FRIEND_X = 52
const FRIEND_HEIGHT = 42
/** はたを もつ 手の 行き先(5画目の 書きはじめ) と ぼうの 長さ */
const HAND_GOAL: readonly [number, number] = [61.3, 35]
const POLE = 26

/** 道の まんなかの y。12画目(11.5,79 → 90.3,94.3)に そって、両はしは なだらかに のばす */
function roadY(x: number): number {
  if (x < 11.5) return 79 - (11.5 - x) * 0.07
  if (x > 90.3) return 94.3 + (x - 90.3) * 0.12
  return 79 + (x - 11.5) * 0.1946
}

/** 道。12画目の ほね を そのまま 道に する。ひだり と みぎ は 画面の そとまで のばす */
function Road({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, easeOut)
  return (
    <Layer opacity={span(t, 0, 0.3)} scaleX={0.3 + 0.7 * grow} origin={[55, 88]}>
      <path d="M-12 77.9 L11.5 79 M90.3 94.3 L122 98.2" fill="none" stroke={PALETTE.dust} strokeWidth="9.4" strokeLinecap="butt" />
      <Bone char={CHAR} n={12} color={PALETTE.dust} width={9.4} />
      <path d="M-12 77.9 L11.5 79 M90.3 94.3 L122 98.2" fill="none" stroke="#e9cf9f" strokeWidth="6.2" />
      <Bone char={CHAR} n={12} color="#e9cf9f" width={6.2} />
    </Layer>
  )
}

/** はた。手の いちから ぼうを たてて、さきに ぬのを つける。fly=0 は だらん、1 は かぜに なびく */
function Flag({ t, hand, tilt, fly }: { readonly t: number; readonly hand: Point; readonly tilt: number; readonly fly: number }) {
  const rad = (tilt * Math.PI) / 180
  const up: Point = [Math.sin(rad), -Math.cos(rad)]
  const base: Point = [hand[0] - up[0] * 4, hand[1] - up[1] * 4]
  const top: Point = [hand[0] + up[0] * POLE, hand[1] + up[1] * POLE]
  // ぬのは ぼう の さき から 右へ(fly=1)か した へ(fly=0)のびる
  const along = (k: number): Point => [hand[0] + up[0] * (POLE - 1 - k * 11), hand[1] + up[1] * (POLE - 1 - k * 11)]
  const dir: Point = [fly, 0.2 + (1 - fly) * 0.95]
  const len = Math.hypot(dir[0], dir[1])
  const reach = 8 + fly * 12
  const flutter = wave(t, 0.42) * 2.4 * fly
  const tail = (p: Point, k: number): Point => [p[0] + (dir[0] / len) * reach, p[1] + (dir[1] / len) * reach + flutter * (k === 0 ? 1 : -1)]
  const a = along(0)
  const b = along(1)
  const ta = tail(a, 0)
  const tb = tail(b, 1)
  return (
    <g>
      <line x1={base[0]} y1={base[1]} x2={top[0]} y2={top[1]} stroke="#b98a55" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={top[0]} cy={top[1] - 0.6} r="1.5" fill="#ffd24a" />
      <path d={`M${a[0]} ${a[1]} Q${(a[0] + ta[0]) / 2} ${(a[1] + ta[1]) / 2 - flutter} ${ta[0]} ${ta[1]} L${tb[0]} ${tb[1]} Q${(b[0] + tb[0]) / 2} ${(b[1] + tb[1]) / 2 + flutter} ${b[0]} ${b[1]} Z`} fill="#e8504a" />
      <circle cx={(a[0] + ta[0] + b[0] + tb[0]) / 4} cy={(a[1] + ta[1] + b[1] + tb[1]) / 4} r="1.7" fill="#fff4d6" />
    </g>
  )
}

const HANG: LimbAngles = { swing: 3, bend: 8 }

/** 子(主役)。さびしく あるく → 気づく → はしる → こちらを むいて ひろげる */
function kidAt(t: number) {
  const walking = walk(t, { from: 122, to: 100, start: KID_WALK, end: KID_STOP, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const running = run(t, { from: 100, to: KID_X, start: RUN, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const base = t < RUN ? walking : running
  const turn = turnAround(t, ARRIVE, 'left', 'front')
  const raise = span(t, NOTICE + 0.15, NOTICE + 0.65, easeOut)
  const open = span(t, OPEN, OPEN + 1.1, easeInOut)
  const cheer = during(t, OPEN + 0.5, INK - 0.2, 0.15)
  const hop = Math.abs(wave(t - OPEN, 0.6)) * 3 * cheer
  // はたを もつ 右うで: ぶらん → 上へ(はしる間は ふる)→ さいごは 5画目の 下へ
  const sway = t >= RUN && t < ARRIVE ? wave(t, 0.34) * 8 : 0
  const up: LimbAngles = { swing: 125, bend: 30 + sway }
  const rightArm = mixLimb(mixLimb(base.pose.rightArm ?? HANG, up, raise), { to: HAND_GOAL }, open)
  const leftArm = mixLimb(base.pose.leftArm ?? HANG, { swing: 62, bend: 8 }, open)
  const face: Expression = t < NOTICE ? 'sad' : t < NOTICE + 0.5 ? 'surprised' : 'joy'
  const sinking = t < NOTICE ? 6 : 0
  const x = base.x
  const person = {
    ...base,
    ...(t >= ARRIVE ? turn : {}),
    y: roadY(x) + 0.8,
    lift: ((base as { readonly lift?: number }).lift ?? 0) + hop,
    face,
    pose: { ...base.pose, rightArm, leftArm, torso: (base.pose.torso ?? 0) + sinking, head: (base.pose.head ?? 0) + sinking * 1.3 },
    look: LOOKS.boy,
  } as const
  return person
}

function Kid({ t }: SceneProps) {
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const raise = span(t, NOTICE + 0.15, NOTICE + 0.65, easeOut)
  const tilt = mix(t, NOTICE + 0.15, NOTICE + 0.65, 105, 22.6, easeOut)
  const fly = span(t, NOTICE + 0.3, NOTICE + 0.9) * (0.4 + 0.6 * raise)
  return (
    <>
      {/* はた は 手の うしろ(ぼう が こぶし の なかを 通る) */}
      <Flag t={t} hand={hand} tilt={tilt} fly={fly} />
      <Person {...kid} />
      <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, NOTICE, NOTICE + 0.55, 0.12)} dir={-1} />
      <Hearts t={t} x={FRIEND_X + 3} y={39} show={during(t, OPEN + 0.3, INK - 0.3, 0.3)} />
    </>
  )
}

/** ともだち。道の むこうから あるいてきて 手を ふり、子が ついたら いっしょに よろこぶ */
function Friend({ t }: SceneProps) {
  if (t < FRIEND_COME) return null
  const w = walk(t, { from: -14, to: FRIEND_X, start: FRIEND_COME, end: FRIEND_HERE, build: 'child', height: FRIEND_HEIGHT })
  const call = span(t, FRIEND_HERE + 0.05, FRIEND_HERE + 0.35)
  // 子が ついたら 手を おろして こちら(正面)を むき、りょうてを あげて よろこぶ
  const lower = span(t, ARRIVE - 0.3, ARRIVE)
  const turn = turnAround(t, ARRIVE + 0.1, 'right', 'front')
  const cheer = span(t, ARRIVE + 0.45, ARRIVE + 0.85)
  const hop = Math.abs(wave(t - OPEN + 0.25, 0.6)) * 2.6 * during(t, OPEN + 0.2, INK - 0.2, 0.15) * cheer
  const waving: LimbAngles = { swing: 118, bend: 38 + wave(t, 0.42) * 16 }
  const banzai: LimbAngles = { swing: 150, bend: 12 }
  const leftArm = mixLimb(mixLimb(mixLimb(w.pose.leftArm ?? HANG, waving, call), HANG, lower), banzai, cheer)
  const rightArm = mixLimb(w.pose.rightArm ?? HANG, banzai, cheer)
  return <Person {...w} {...(t >= ARRIVE + 0.1 ? turn : {})} y={roadY(w.x) + 0.8} lift={hop} look={LOOKS.girl} face={cheer > 0 ? 'joy' : 'smile'} pose={{ ...w.pose, leftArm, rightArm }} />
}

/** はしる 足もとの つちけむり */
function RunDust({ t }: SceneProps) {
  const p = span(t, RUN, ARRIVE)
  if (p <= 0 || p >= 1) return null
  const kidX = 100 - (100 - KID_X) * p
  return (
    <>
      {[0, 0.5].map((k) => {
        const q = (p * 3 + k) % 1
        return <Dust key={k} x={kidX + 6 + k * 5} y={roadY(kidX) + 1} p={q} reach={10} />
      })}
    </>
  )
}

/** あおぞらを 小鳥が とんでいく(さびしい ときも、はしる ときも 空は ひろい) */
function Flyer({ t }: SceneProps) {
  const p = span(t, 0.8, 6.5)
  if (p <= 0 || p >= 1) return null
  return <Bird x={120 - p * 135} y={30 + Math.sin(p * 7) * 3} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[48, 7, 0.8]]} tufts={[8, 30, 100]} />
        <Road t={t} />
        <Flyer t={t} />
        <Friend t={t} />
        <RunDust t={t} />
        <Layer opacity={span(t, KID_WALK - 0.1, KID_WALK + 0.1)}>
          <Kid t={t} />
        </Layer>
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
    { at: 0, label: '道が のびて、はたを もった 子が ひとりで とぼとぼ', sound: 'pop' },
    { at: FRIEND_COME, label: 'ともだちが 手を ふって よぶ', sound: 'pop' },
    { at: NOTICE, label: '子は「はっ」と 気づく', sound: 'pop' },
    { at: RUN, label: 'はたを あげて、道を はしる' },
    { at: OPEN, label: 'りょうてを ひろげて、いっしょに あそぶ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '遊 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
