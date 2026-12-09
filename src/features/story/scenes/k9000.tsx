/*
 * 退(しりぞく): ごはんを たべおわって、おわんを もって、ひとあし うしろへ さがる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(艮) … 右うえの まど と、つくえの うえの おわん(ごはんの 器)の あたり
 *   7〜9画目(⻌)  … 左へ さがっていく 子どもの あゆみ(7画目は あたまの あたり、
 *                   8画目は 体、9画目は ゆかを ふむ 足もと の 線)
 *
 * ながれ
 *   おなかを すかせた 女の子が、ざぶとんに せいざ。おわんから ほかほかの ごはん
 *   → ぱくぱく たべて、おわんが からっぽに なる(かおが にっこり)
 *   → 手を あわせて「ごちそうさま」と おじぎ
 *   → おわんを もって 立ちあがり、ひとあし うしろへ さがる
 *   → ほね が ひかって、絵が うすくなり、字「退」が のこる
 *
 * 人は Person。せいざ・立つは posture と mixPose。うしろへ さがる あし は、
 * ついている あしの 場所を きめてから 角度を 計算する(あしが すべらない)。
 * おわん・ゆげ・はし は この場面だけの 物なので ここで 描く。
 */
import { backOut, during, easeInOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, LowTable, mixLimb, mixPose, Person, personRig, posture, Room, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '退'

/** くぎり の時間(秒) */
const EAT_FROM = 1.0
const EAT_TO = 3.4
const THANKS = 3.5
const GRAB = 4.5
const STAND = 4.7
const BACK_FROM = 5.9
const BACK_TO = 7.0
const INK = 7.6
const DONE = 10.2
const DURATION = 11

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const deg = (rad: number): number => (rad * 180) / Math.PI

const GROUND = 96
const KID_HEIGHT = 44
/** 子どもの こし の x(はじめ)。さがると 左へ ずれる */
const KID_X = 44
/** あしの ながさ(こし から 足もと)。さがる とき の 角度に つかう */
const LEG = 21
/** うしろへ 出す あしの 角度 */
const BACK_ANGLE = 28
const STEP = LEG * Math.sin((BACK_ANGLE * Math.PI) / 180)

/* ───── ちゃぶだい と おわん ───── */
const TABLE_X = 68
const TABLE_W = 22
const TABLE_H = 8
const TABLE_SURFACE = GROUND - TABLE_H
/** おわん を おく 場所(ちゃぶだい の 左はし ちかく。底 の まんなか) */
const BOWL_ON_TABLE: Pt = [60.5, TABLE_SURFACE]
const BOWL_W = 9

/** おわん。x,y は 底の まんなか。rice は ごはんの 高さ(0〜1) */
function Bowl({ x, y, rice, scale = 1 }: { readonly x: number; readonly y: number; readonly rice: number; readonly scale?: number }) {
  const w = BOWL_W * scale
  const h = 4.8 * scale
  const rim = y - h
  return (
    <g data-part="bowl">
      <path d={`M${x - w / 2} ${rim} Q${x - w / 2 + 0.4} ${y - 0.3} ${x - w * 0.22} ${y} H${x + w * 0.22} Q${x + w / 2 - 0.4} ${y - 0.3} ${x + w / 2} ${rim} Z`} fill="#e9eef7" />
      <path d={`M${x - w / 2 + 0.3} ${rim + h * 0.45} H${x + w / 2 - 0.3}`} stroke="#7fa6d8" strokeWidth={0.9 * scale} />
      <ellipse cx={x} cy={rim} rx={w / 2} ry={1.1 * scale} fill="#cfd8e6" />
      {rice > 0.02 && (
        <path d={`M${x - w / 2 + 0.7} ${rim} Q${x} ${rim - 3.2 * scale * rice} ${x + w / 2 - 0.7} ${rim} Z`} fill="#fffdf4" />
      )}
      <rect x={x - w * 0.3} y={y - 0.2} width={w * 0.6} height={0.8 * scale} rx="0.3" fill="#c3ccdc" />
    </g>
  )
}

/** ゆげ。ごはんが ある あいだ だけ ゆらゆら のぼる */
function Steam({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show * 0.7} fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round">
      {[-2.2, 0.4, 2.8].map((dx, i) => {
        const p = ((t * 0.6 + i * 0.33) % 1)
        const sway = Math.sin(p * 6 + i) * 1.1
        return <path key={dx} d={`M${x + dx + sway} ${y - p * 5} q1.1 -1.6 0 -3.2 q-1.1 -1.6 0 -3.2`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/* ───── 子どもの ポーズ ───── */
const SEIZA = posture('seiza', 'right')
const STAND_POSE = posture('stand', 'right')

type Kid = {
  readonly pose: PersonPose
  readonly x: number
  readonly face: 'normal' | 'smile' | 'joy' | 'closed' | 'sleepy' | 'surprised'
  readonly bowl: Pt
  readonly rice: number
  readonly hold: boolean
}

const baseProps = (x: number, pose: PersonPose) => ({ x, y: GROUND, build: 'child' as const, height: KID_HEIGHT, facing: 'right' as const, look: LOOKS.girl, pose })

function kidAt(t: number): Kid {
  const stand = span(t, STAND, STAND + 0.75, easeInOut)
  const back = span(t, BACK_FROM, BACK_TO)
  const x = KID_X - STEP * easeInOut(span(back, 0.5, 1))
  const legsBack = backLegs(back)

  // あたま の いち(ポーズ に よって うごく ので、うで なし の 体で はかる)
  const bodyPose = mixPose(SEIZA, STAND_POSE, stand)
  const head = personRig(baseProps(x, bodyPose)).world.head
  const mouth: Pt = [head[0] + 4.4, head[1] + 2.4]

  const bowlIdle: Pt = [BOWL_ON_TABLE[0], BOWL_ON_TABLE[1] - 2.4]
  const chest: Pt = [x + 9.5, GROUND - 25]
  const lift = span(t, GRAB, STAND + 0.7, easeInOut)
  const bowlCentre = lerpPt(bowlIdle, [chest[0], chest[1]], lift)
  // もちあげる とちゅう すこし 上へ ふくらむ
  const bowl: Pt = [bowlCentre[0], bowlCentre[1] - Math.sin(lift * Math.PI) * 2]
  const holding = t >= GRAB
  const bowlHandL: Pt = [bowl[0] - 3.2, bowl[1] + 0.6]
  const bowlHandR: Pt = [bowl[0] + 3.2, bowl[1] + 0.6]

  const eating = t >= EAT_FROM && t < EAT_TO
  const eatPhase = ((t - EAT_FROM) % 0.85) / 0.85
  const toMouth = 0.5 - 0.5 * Math.cos(eatPhase * Math.PI * 2)
  const eatHand = lerpPt([BOWL_ON_TABLE[0] - 1, BOWL_ON_TABLE[1] - 5], mouth, toMouth)
  const idleHand: Pt = [x + 2, GROUND - 9]

  // 手: たべる(ひだりて が はし)→ 手を あわせる → おわん を もつ
  const gassho: Pt = [head[0] + 5.2, head[1] + 12.5]
  const thanks = span(t, THANKS, THANKS + 0.35, easeInOut)
  const near: Limb = holding
    ? mixLimb({ to: gassho }, { to: bowlHandL }, span(t, GRAB - 0.3, GRAB + 0.15, easeInOut))
    : t >= THANKS
      ? mixLimb({ to: eatHand }, { to: gassho }, thanks)
      : { to: eating ? eatHand : lerpPt(idleHand, eatHand, span(t, EAT_FROM - 0.4, EAT_FROM, easeInOut)) }
  const far: Limb = holding
    ? mixLimb({ to: gassho }, { to: bowlHandR }, span(t, GRAB - 0.3, GRAB + 0.15, easeInOut))
    : t >= THANKS
      ? mixLimb({ to: [bowlIdle[0] + 3, bowlIdle[1] + 2.5] }, { to: gassho }, thanks)
      : { to: [bowlIdle[0] + 3.2, bowlIdle[1] + 2.5] }

  // おじぎ: 手を あわせて あたまを さげ、もどる
  const bow = Math.sin(span(t, THANKS, GRAB - 0.2) * Math.PI)
  const chew = eating ? Math.sin(t * 9) * 1.5 : 0
  const torso = bow * 16 + (eating ? 3 : 0) - 2 * stand
  const headTilt = bow * 6 + chew + (eating ? 4 : 0)
  const pose: PersonPose = {
    ...bodyPose,
    leftArm: near,
    rightArm: far,
    leftLeg: stand > 0.9 && back > 0 ? legsBack.left : bodyPose.leftLeg,
    rightLeg: stand > 0.9 && back > 0 ? legsBack.right : bodyPose.rightLeg,
    torso,
    head: headTilt,
  }

  const face: Kid['face'] =
    t < EAT_FROM ? 'surprised' : t < EAT_TO ? (eating && eatPhase > 0.5 ? 'joy' : 'smile') : t < GRAB - 0.2 ? 'closed' : 'smile'
  const rice = 1 - span(t, EAT_FROM + 0.2, EAT_TO - 0.2)
  return { pose, x, face, bowl, rice, hold: holding }
}

/**
 * うしろへ ひとあし。はじめに 後ろの あし(てまえ の ひだり)を うしろへ 出し、
 * つぎに こし が その あし の 上へ さがって、まえの あしを 引きよせる。
 */
function backLegs(back: number): { readonly left: Limb; readonly right: Limb } {
  const a = easeInOut(span(back, 0, 0.5))
  const b = span(back, 0.5, 1)
  const hipBack = STEP * easeInOut(b)
  const asinDeg = (v: number): number => deg(Math.asin(Math.max(-1, Math.min(1, v))))
  if (b <= 0) return { left: { swing: -BACK_ANGLE * a, bend: 14 * Math.sin(a * Math.PI) }, right: { swing: 0, bend: 0 } }
  // うしろの あし は ゆかに ついた まま(場所 = -STEP)。まえの あし は ゆかを はなれて ひきよせる
  const free = span(b, 0.25, 1, easeInOut)
  return {
    left: { swing: asinDeg((hipBack - STEP) / LEG), bend: 0 },
    right: { swing: asinDeg((-STEP * free + hipBack) / LEG), bend: 38 * Math.sin(free * Math.PI) },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const props = { ...baseProps(kid.x, kid.pose), face: kid.face }
  const rig = personRig(props)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const eating = t >= EAT_FROM && t < EAT_TO
  const bowlBottom = kid.hold ? kid.bowl[1] + 2.4 : BOWL_ON_TABLE[1]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const heldBowl = kid.hold ? <Bowl x={kid.bowl[0]} y={bowlBottom} rice={0} /> : undefined
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={span(t, 0, 0.5)}>
          <Room floor={70} window={[52, 18, 26, 26]} />
        </Layer>
        <Layer scale={backOut(span(t, 0, 0.6))} origin={[TABLE_X, GROUND]}>
          <LowTable x={TABLE_X} y={GROUND} width={TABLE_W} height={TABLE_H} top={0} />
        </Layer>
        {!kid.hold && (
          <Layer opacity={span(t, 0.3, 0.7)}>
            <Bowl x={BOWL_ON_TABLE[0]} y={BOWL_ON_TABLE[1]} rice={kid.rice} />
          </Layer>
        )}
        {!kid.hold && <Steam t={t} x={BOWL_ON_TABLE[0]} y={BOWL_ON_TABLE[1] - 5} show={during(t, 0.5, EAT_FROM + 1.4, 0.4) * kid.rice} />}
        <Layer opacity={span(t, 0.3, 0.7)}>
          <Person {...props} held={heldBowl} />
        </Layer>
        {/* はし: たべる あいだ だけ、手から 口の ほうへ 立てる */}
        {eating && (
          <g stroke="#8c5b3c" strokeWidth="0.7" strokeLinecap="round">
            <path d={`M${hand[0]} ${hand[1]} l3.6 -4.2`} />
            <path d={`M${hand[0] + 0.8} ${hand[1] + 0.4} l3.8 -3.8`} />
          </g>
        )}
        <Hearts t={t} x={head[0] + 7} y={head[1] - 7} show={during(t, THANKS + 0.1, GRAB, 0.2)} />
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
    { at: 0, label: 'ごはんの じかん', sound: 'pop' },
    { at: EAT_FROM, label: 'ぱくぱく たべる' },
    { at: THANKS, label: 'ごちそうさま', sound: 'pop' },
    { at: STAND, label: 'おわんを もって 立つ' },
    { at: BACK_FROM, label: 'ひとあし うしろへ さがる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '退 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
