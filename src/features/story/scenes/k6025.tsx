/*
 * 急(いそぐ): まえを はしる ともだちに おいつきたくて、むねが どきどき。
 *
 * ほね(画と絵の対応)
 *   1〜5画目 … 上の「刍」。おいかける 子の てが、ともだちに のびる あたり
 *              (ひだりうえ から のびる 手 と、ともだちの せなかの 上)
 *   6〜9画目 … 下の「心」。おいかける 子の むねの どきどき(ハートが はねる)
 *
 * ながれ
 *   ともだちが さきに はしって いく → おいかける 子が 「まって!」と はしりだす
 *   → いきが あがって、むねが どきどき → ともだちが ふりかえって まって くれる
 *   → おいついて 手が とどき、にっこり(むねは まだ どきどき)
 *   → ほね が ひかって、絵が うすくなり、字「急」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, Person, personRig, run, Sweat, turnAround, LOOKS, CLOTHES, type PersonPose } from '../sceneFigures'

const CHAR = '急'

/** くぎり の時間(秒) */
const FRIEND_GO = 0.3
const FRIEND_STOP = 2.4
const CHASE = 0.8
const CATCH = 4.0
const REACH = 4.3
const INK = 6.0
const DONE = 8.9
const DURATION = 9.8

const GROUND = 96
const KID = 44
/** ともだち が とまる ところ、おいかける 子 が とまる ところ */
const FRIEND_STOP_X = 86
const CHASER_STOP_X = 56

const FRIEND_LOOK = { ...LOOKS.boy, top: CLOTHES.blue.top }

function friendAt(t: number) {
  const r = run(t, { from: 40, to: FRIEND_STOP_X, start: FRIEND_GO, end: FRIEND_STOP, build: 'child', height: KID })
  // はしりおわって、ふりかえり、「おいで」と 手を ふる
  const turn = turnAround(t, FRIEND_STOP + 0.3, 'right', 'left')
  const waving = span(t, FRIEND_STOP + 0.5, CATCH, easeInOut)
  const wave2 = wave(t, 0.5) * 12 * waving
  const after = t > FRIEND_STOP
  const facing = t > FRIEND_STOP + 0.3 ? turn : {}
  const pose: PersonPose = after ? { rightArm: { swing: 100 + wave2, bend: 15 }, leftArm: { swing: 6, bend: 10 }, head: 2 } : r.pose
  return { ...r, ...facing, y: GROUND, pose, face: after ? ('smile' as const) : ('normal' as const) }
}

function chaserAt(t: number) {
  const r = run(t, { from: -16, to: CHASER_STOP_X, start: CHASE, end: CATCH, build: 'child', height: KID })
  const done = t >= CATCH
  // おいついたら、てまえ の 手を ともだち の かたへ のばす
  const k = span(t, CATCH, REACH + 0.5, easeInOut)
  const HANG = { swing: 4, bend: 8 }
  const hang: PersonPose = { leftArm: HANG, rightArm: HANG }
  const reachPose: PersonPose = {
    ...hang,
    leftArm: mixLimb(HANG, { to: [CHASER_STOP_X + 21, GROUND - 31] }, k),
    torso: 6 * k + (span(t, CATCH, CATCH + 0.6) * 4) * (1 - k),
    head: 0,
  }
  const pant = done ? Math.abs(wave(t, 0.7)) * 3 : 0
  const pose: PersonPose = done ? { ...reachPose, torso: (reachPose.torso ?? 0) + pant } : r.pose
  const face = t < CHASE ? 'worried' : t < CATCH ? 'strain' : t < REACH + 0.6 ? 'worried' : 'smile'
  return { ...r, y: GROUND, pose, face: face as 'worried' | 'strain' | 'smile', look: LOOKS.girl }
}

/** どきどき の ハート。むねの まえで ぎゅっと ふくらむ */
function Heartbeat({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = span(t, CHASE + 0.9, CHASE + 1.5) * (1 - span(t, DONE - 1.4, DONE - 0.8))
  if (show <= 0) return null
  // はやい どきん、どきん(はやさは 走るほど あがる)
  const fast = t < CATCH ? 0.5 : 0.6
  const beat = Math.pow(Math.max(0, Math.sin(((t / fast) * Math.PI) % Math.PI)), 3)
  const s = 1 + beat * 0.45
  return (
    <g opacity={show}>
      <g transform={`translate(${x} ${y}) scale(${(s * 0.7).toFixed(3)})`}>
        <path d="M0 4.4 C-6.2 0 -5.4 -5.4 -2.6 -5.4 C-1.2 -5.4 -0.2 -4.6 0 -3.6 C0.2 -4.6 1.2 -5.4 2.6 -5.4 C5.4 -5.4 6.2 0 0 4.4 Z" fill="#ee5a73" />
        <path d="M-3.2 -3.6 q0.9 -1.2 2 -0.6" fill="none" stroke="#ffb3c0" strokeWidth="0.9" strokeLinecap="round" />
      </g>
      {/* どきどき の しるし */}
      <g stroke="#ee5a73" strokeWidth="1" strokeLinecap="round" opacity={beat}>
        <path d={`M${x - 8.5} ${y - 4} l-2.4 -1.6 M${x - 9.4} ${y} l-3 0 M${x - 8.5} ${y + 4} l-2.4 1.6`} />
      </g>
    </g>
  )
}

/** はしる 地面の ほこり(おいかける 子の あしもと) */
function Puffs({ t, x }: { readonly t: number; readonly x: number }) {
  const show = during(t, CHASE + 0.3, CATCH - 0.2, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.7} fill="#ffffff">
      {[0, 1, 2].map((i) => {
        const p = ((t * 2.2 + i / 3) % 1)
        return <circle key={i} cx={x - 8 - p * 9 - i * 2} cy={GROUND - 1.5 - p * 4} r={Math.max(0, 1.2 + p * 1.8)} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const friend = friendAt(t)
  const chaser = chaserAt(t)
  const chaserRig = personRig({ ...chaser, y: GROUND })
  const chest = chaserRig.world.head
  const chaserHead = chaserRig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const pop = backOut(span(t, 0, 0.4))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Puffs t={t} x={chaser.x} />
        <Layer opacity={pop}>
          <Person {...friend} look={FRIEND_LOOK} />
          <Person {...chaser} />
        </Layer>
        <Sweat t={t} x={chaserHead[0] - 6} y={chaserHead[1] - 8} show={during(t, CHASE + 1.2, CATCH + 1.2, 0.3)} />
        <Heartbeat t={t} x={chest[0] + 1} y={chest[1] + 15} />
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
    { at: 0, label: 'ともだちが さきに はしって いく', sound: 'pop' },
    { at: CHASE, label: '「まって!」と おいかける' },
    { at: CHASE + 1.2, label: 'むねが どきどき' },
    { at: CATCH, label: 'ともだちが まって くれて、おいつく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '急 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
