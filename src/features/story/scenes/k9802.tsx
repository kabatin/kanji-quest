/*
 * 頂(いただき): 山の いちばん上で、旗を 立てて ばんざい。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 旗の よこぼう(ここから 布が さがる)
 *   2画目(丨)    … 旗ざお(山の てっぺんに 立てる)
 *   3画目(一)    … ばんざい の 子の あたまの 上
 *   4〜9画目     … 子の 顔(上を むいた 顔 と むね)
 *   10・11画目   … 子の 左右の あし
 *   (子は 旗の よこで 立つので、旗ざお と 子の 体 が 左右に ならぶ)
 *
 * ながれ
 *   山が せりあがる → 旗ざおを かついだ 子が 山を のぼる(あせ・ふうふう)
 *   → てっぺんで 旗ざおを つき立てる → 旗が ひらく
 *   → 子は 少し さがって 旗を 見上げ、ふりむいて 空を あおぎ、ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「頂」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。山・旗は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Sky, Sun, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '頂'

/** くぎり の時間(秒) */
const CLIMB_FROM = 0.9
const CLIMB_TO = 3.5
const PLANT = 3.6
const PLANT_END = 4.6
const UNFURL = 4.5
const TURN_BACK = 5.2
const STEP_FROM = 5.5
const STEP_TO = 6.5
const TURN_FRONT = 6.7
const BANZAI = 7.3
const INK = 8.2
const DONE = 10.6
const DURATION = 11.4

/** 山の てっぺん(たいらな ところ)の 高さ と、右はしの のぼり坂 */
const SUMMIT = 86
const SLOPE_FROM_X = 93
const SLOPE = 0.85

/** 旗ざお(2画目)の 立つ場所。下 と 上 */
const POLE_X = 31.9
const POLE_BASE = 87
const POLE_TOP = 30
/** 旗ざお の かつぎ方(ざおの 向き。てまえ上へ むけて かつぐ) */
const CARRY_DIR: readonly [number, number] = [-0.42, -0.91]
/** 手が ざお の どこを にぎるか(した から 何わり) */
const GRIP_CARRY = 0.33
const GRIP_PLANTED = 0.42
/** 旗の 布(よこぼう の 下に さがる) */
const CLOTH = { left: 11.5, right: 46, top: 29.5, bottom: 46 }

const HEIGHT = 44
const STAND_X = 72
const PLANT_X = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** x の ところの 山の 高さ(右の坂は のぼり) */
const groundAt = (x: number): number => SUMMIT + Math.max(0, x - SLOPE_FROM_X) * SLOPE

/** 山(うしろの とおい山 と、てっぺんが たいらな 山) */
function Peak({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, easeOut)
  return (
    <>
      <path d="M-10 100 Q20 52 46 64 Q66 40 92 62 Q108 70 120 100 Z" fill="#b9d1e6" opacity={rise} />
      <Layer y={(1 - rise) * 30}>
        {/* 岩の 山: たいらな てっぺん と、右がわの のぼり坂 */}
        <path d="M-8 145 L-8 100 Q8 94 18 88 Q22 86 28 86 L90 86 Q94 86 96 88.5 L118 108 L118 145 Z" fill="#a8998a" />
        <path d="M60 86 L90 86 Q94 86 96 88.5 L118 108 L118 145 L52 145 L52 112 Q64 100 60 86 Z" fill="#8e7f70" />
        {/* てっぺんの 草 */}
        <path d="M18 88 Q22 85.2 28 85.4 L90 85.4 Q94 85.4 96 87.6 L99 90 L92 90 L26 90 Q20 90.4 16 91 Z" fill="#8ed48a" />
        <path d="M-2 106 q10 -4 22 -2 M70 100 q10 -2 18 2" fill="none" stroke="#7a6c5e" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
      </Layer>
    </>
  )
}

/** 旗ざお と 旗。ざお は ささえに なる 木、旗は 赤い 布 に 白い まる */
function Flag({ t, base, top, cloth }: { readonly t: number; readonly base: Pt; readonly top: Pt; readonly cloth: number }) {
  const sway = wave(t, 1.3) * 1.2 * cloth
  const { left, right, top: ct, bottom } = CLOTH
  const mid = (left + right) / 2
  // 布の した の ふち は 風で ゆれる
  const hem = `L${right} ${bottom + sway} Q${mid + 8} ${bottom - 1.5 - sway} ${mid} ${bottom + 0.5} Q${mid - 8} ${bottom + 2 + sway} ${left} ${bottom - sway}`
  const bundle = Math.max(0, 1 - cloth * 4)
  const dir: Pt = [(top[0] - base[0]) / Math.hypot(top[0] - base[0], top[1] - base[1]), (top[1] - base[1]) / Math.hypot(top[0] - base[0], top[1] - base[1])]
  return (
    <>
      {cloth > 0 && (
        <Layer scaleY={backOut(cloth)} origin={[mid, ct]} opacity={Math.min(1, cloth * 3)}>
          <path d={`M${left} ${ct} L${right} ${ct} ${hem} Z`} fill="#e5463b" />
          <path d={`M${left} ${ct} L${right} ${ct} L${right} ${ct + 2.4} L${left} ${ct + 2.4} Z`} fill="#c5382f" />
          <circle cx={left + 9} cy={(ct + bottom) / 2 + 1} r="3.6" fill="#ffffff" />
        </Layer>
      )}
      <line x1={base[0]} y1={base[1]} x2={top[0]} y2={top[1]} stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" />
      {/* まだ ひらかない 旗は、ざおの 先に まいてある */}
      {bundle > 0 && <line x1={top[0]} y1={top[1]} x2={top[0] - dir[0] * 13} y2={top[1] - dir[1] * 13} stroke="#e5463b" strokeWidth={3.6 * bundle} strokeLinecap="round" />}
      {cloth > 0 && (
        <Layer scaleX={Math.min(1, cloth * 1.6)} origin={[mid, ct]}>
          <Bone char={CHAR} n={1} color={PALETTE.bark} width={2.2} />
        </Layer>
      )}
    </>
  )
}

/** 旗ざお の いま の 場所(かつぐ → つき立てる)。手の 場所 も ざお の 上 */
function poleAt(t: number, personX: number): { readonly base: Pt; readonly top: Pt; readonly hand: Pt } {
  const len = POLE_BASE - POLE_TOP
  const hand0: Pt = [personX - 8, groundAt(personX) - 26]
  const base0: Pt = [hand0[0] - CARRY_DIR[0] * GRIP_CARRY * len, hand0[1] - CARRY_DIR[1] * GRIP_CARRY * len]
  const top0: Pt = [base0[0] + CARRY_DIR[0] * len, base0[1] + CARRY_DIR[1] * len]
  const k = span(t, PLANT, PLANT_END, easeInOut)
  const base = lerpPt(base0, [POLE_X, POLE_BASE], k)
  const top = lerpPt(top0, [POLE_X, POLE_TOP], k)
  return { base, top, hand: lerpPt(base, top, lerp(GRIP_CARRY, GRIP_PLANTED, k)) }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const climb = walk(t, { from: 112, to: PLANT_X, start: CLIMB_FROM, end: CLIMB_TO, build: 'child', height: HEIGHT, armSwing: 14 })
  const back = walk(t, { from: PLANT_X, to: STAND_X, start: STEP_FROM, end: STEP_TO, build: 'child', height: HEIGHT, armSwing: 14 })
  const hang = { swing: 3, bend: 8 }
  const banzaiPose = posture('banzai', 'front')
  const x = t < TURN_BACK ? climb.x : back.x
  const pole = poleAt(t, t < PLANT ? climb.x : PLANT_X)

  let pose: PersonPose
  let face: 'worried' | 'strain' | 'smile' | 'joy'
  let turn = {}
  if (t < TURN_BACK) {
    const release = span(t, PLANT_END, PLANT_END + 0.4, easeInOut)
    const holding = pole.hand
    const walkingNow = t < CLIMB_TO
    pose = {
      ...(walkingNow ? { ...climb.pose, torso: 9, head: 5 } : {}),
      rightArm: mixLimb({ to: holding }, hang, release),
      leftArm: walkingNow ? climb.pose.leftArm : mixLimb({ swing: 22, bend: 40 }, hang, release),
    }
    face = t < CLIMB_TO ? 'worried' : t < PLANT_END ? 'strain' : 'smile'
  } else if (t < TURN_FRONT) {
    turn = turnAround(t, TURN_BACK, 'left', 'right')
    pose = t < STEP_TO ? { ...back.pose } : { leftArm: hang, rightArm: hang }
    face = 'smile'
  } else {
    turn = turnAround(t, TURN_FRONT, 'right', 'front')
    const cheer = span(t, TURN_FRONT + 0.3, BANZAI + 0.5, backOut)
    pose = { leftArm: mixLimb(hang, banzaiPose.leftArm ?? hang, cheer), rightArm: mixLimb(hang, banzaiPose.rightArm ?? hang, cheer) }
    face = t < TURN_FRONT + 0.3 ? 'smile' : 'joy'
  }
  const base = t < TURN_BACK ? climb : back
  const hopP = span(t, BANZAI, BANZAI + 1.1)
  const hop = Math.abs(Math.sin(hopP * Math.PI * 2)) * 2.6 * (1 - hopP)
  const person = { ...base, ...turn, x, y: groundAt(x), build: 'child', height: HEIGHT, look: LOOKS.boy, pose, face, lift: hop, gazeY: t > TURN_FRONT + 0.3 ? -1 : 0 } as const
  const head = personRig(person).world.head
  const cloth = span(t, UNFURL, UNFURL + 0.7, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sky time={0} />
        <Sun t={t} x={92} y={16} />
        <Clouds t={t} at={[[18, 22, 1], [66, 10, 0.8]]} />
        <Peak t={t} />
        <Layer opacity={span(t, CLIMB_FROM - 0.4, CLIMB_FROM - 0.1)}>
          <Flag t={t} base={pole.base} top={pole.top} cloth={cloth} />
        </Layer>
        <Layer opacity={span(t, CLIMB_FROM - 0.4, CLIMB_FROM - 0.1)}>
          <Person {...person} />
          <Sweat t={t} x={head[0] + 5} y={head[1] - 6} show={during(t, CLIMB_FROM + 0.4, CLIMB_TO, 0.3)} />
        </Layer>
        <Bird x={118 - span(t, 6.8, 10) * 140} y={30 - Math.sin(span(t, 6.8, 10) * 3) * 6} t={t} flying facing="left" />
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
    { at: 0, label: '山が せりあがる', sound: 'pop' },
    { at: CLIMB_FROM, label: '旗ざおを かついで 山を のぼる' },
    { at: PLANT, label: 'てっぺんに 旗を 立てる', sound: 'pop' },
    { at: TURN_FRONT, label: '空を あおいで ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '頂 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
