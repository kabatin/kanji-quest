/*
 * 勉(べん): むずかしい もんだいに、ちからを こめて うーんと がんばる。
 *
 * ほね(画と絵の対応)
 *   1〜8画目(免) … 左がわ。もんだいを にらむ 子の あたま・どう・つくえ・いす のあたり
 *   9・10画目(力) … 右がわ。「できた!」と ちからこぶを つくった 子の うで と、かがやく ちからの すじ
 *                     (うで の ほうは「だいたい 同じ 場所・同じ むき」)
 *
 * ながれ
 *   へや が できて、子どもが つくえに むかう → むずかしい もんだい で こまる(「?」)
 *   → ぐっと 力を こめて、ふるえながら うーんと がんばる(あせ・ちからの すじ)
 *   → 「わかった!」と ひらめいて、うでに ちからこぶ → ほね が ひかって、絵が うすくなり、字「勉」が のこる
 *
 * 人は Person。すわるのは posture('sitChair')、つくえは Desk を 子の held に わたす。
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Chair, deskHeight, Desk, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Question, Room, Sweat, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '勉'

/** くぎり の時間(秒) */
const SIT = 0.9
/** うーんと 力を こめはじめる */
const STRAIN = 3.2
/** ひらめく */
const AHA = 5.3
const INK = 6.9
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const KID_X = 44
const KID_HEIGHT = 44
const DESK_H = deskHeight('child', KID_HEIGHT)
const DESK_TOP = 3
const DESK_W = 30
/** 紙の 上の 面(つくえの 上) */
const PAPER_Y = GROUND - DESK_H - 1.4

type Pt = readonly [number, number]

/** つくえ の 上の 紙 と もんだい(ながい 式 と、まだ 空いている こたえ らん) */
function Paper({ t }: SceneProps) {
  const answer = span(t, AHA + 0.5, AHA + 1.1)
  return (
    <g>
      <path d={`M${KID_X - 11} ${PAPER_Y} H${KID_X + 11} L${KID_X + 12.5} ${PAPER_Y - 2.6} H${KID_X - 9.5} Z`} fill="#ffffff" />
      <path d={`M${KID_X - 7} ${PAPER_Y - 1.1} H${KID_X + 7} M${KID_X - 6} ${PAPER_Y - 2} H${KID_X + 9}`} stroke="#9aa4b2" strokeWidth="0.45" strokeLinecap="round" />
      {answer > 0 && <path d={`M${KID_X + 4} ${PAPER_Y - 0.4} H${KID_X + 4 + 7 * answer}`} stroke={'#e5463b'} strokeWidth="0.7" strokeLinecap="round" />}
    </g>
  )
}

/** 子どもの かっこう。つくえに むかい、こまる → 力を こめる → ひらめいて ちからこぶ */
function kidAt(t: number): PersonProps {
  const sit = posture('sitChair', 'front')
  const strain = span(t, STRAIN, STRAIN + 0.5, easeOut) * (1 - span(t, AHA, AHA + 0.2))
  const shake = strain * wave(t, 0.09)
  const writing = t >= SIT + 0.3 && t < STRAIN
  // 書く: 右手(画面の 左)で 紙の 上を ゆっくり うごかす
  const scribble = writing ? wave(t, 0.8) * 3 : 0
  const pencil: Limb = { to: [KID_X - 5 + scribble, PAPER_Y - 3.6], depth: 8 }
  const rest: Limb = sit.rightArm ?? { swing: 10, bend: 10 }
  const restL: Limb = sit.leftArm ?? { swing: 10, bend: 10 }
  // 力を こめる: りょうてを ぐっと にぎって むねの まえ(つくえの 上)で ふるわせる
  const fist: Limb = { to: [KID_X + shake * 1.2, PAPER_Y - 7], depth: 9 }
  const fistR: Limb = { to: [KID_X - 6 - shake * 1.2, PAPER_Y - 7], depth: 9 }
  // ガッツポーズ: りょううでを 上へ まげて ちからこぶ
  const flexR: Limb = { to: [KID_X - 14, 52] }
  const flexL: Limb = { to: [KID_X + 14, 52] }
  const flex = span(t, AHA + 0.25, AHA + 0.7, backOut)
  const rightArm = t < STRAIN ? mixLimb(rest, pencil, span(t, SIT + 0.3, SIT + 0.6)) : t < AHA ? mixLimb(pencil, fistR, span(t, STRAIN, STRAIN + 0.35)) : mixLimb(fistR, flexR, flex)
  const leftArm = t < STRAIN ? restL : t < AHA ? mixLimb(restL, fist, span(t, STRAIN, STRAIN + 0.35)) : mixLimb(fist, flexL, flex)
  const sat = mixPose(posture('stand', 'front'), sit, span(t, SIT - 0.3, SIT + 0.2))
  const face = t < STRAIN ? (t < SIT + 1.2 ? 'normal' : 'worried') : t < AHA ? 'strain' : t < AHA + 0.5 ? 'surprised' : 'joy'
  return {
    x: KID_X,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'front',
    look: LOOKS.boy,
    face,
    gazeY: t < STRAIN ? 1 : 0,
    lift: t >= AHA + 0.2 ? Math.sin(span(t, AHA + 0.2, AHA + 0.6) * Math.PI) * 1.2 : 0,
    opacity: span(t, SIT - 0.3, SIT),
    pose: { ...sat, rightArm, leftArm, torso: strain * 3 + shake * 0.6, head: t < STRAIN ? 6 + wave(t, 1.6) * 2 : strain * 4 },
  }
}

/** 力を こめる あいだ、まわりに ちからの すじ(体から ひろがる 線)が とぶ */
function Power({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, STRAIN + 0.3, AHA, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="1" strokeLinecap="round">
      {[-70, -35, 0, 35, 70].map((a, i) => {
        const p = (((t * 2.4 + i * 0.37) % 1) + 1) % 1
        const ang = ((a - 90) * Math.PI) / 180
        const r0 = 14 + p * 4
        const r1 = r0 + 3 + p * 2
        return <path key={a} d={`M${x + Math.cos(ang) * r0 * 1.2} ${y + Math.sin(ang) * r0} L${x + Math.cos(ang) * r1 * 1.2} ${y + Math.sin(ang) * r1}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** ひらめきの あと、ちからこぶ の まわりが ぴかっと ひかる */
function Flash({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, AHA + 0.3, INK, 0.3)
  if (show <= 0) return null
  const r = 5 + wave(t, 0.5) * 0.6
  return (
    <g opacity={show * 0.9} fill="#ffe27a">
      <circle cx={x} cy={y} r={r} opacity={0.6} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3 + 0.3
        return <path key={i} d={`M${x + Math.cos(a) * 7} ${y + Math.sin(a) * 7} L${x + Math.cos(a) * 11} ${y + Math.sin(a) * 11}`} stroke="#f2a93b" strokeWidth="1.1" strokeLinecap="round" />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const fist = rig.world.arms.right.end as Pt
  const pop = span(t, 0, 0.6, backOut)
  const desk = (
    <Layer scale={span(t, 0.2, 0.7, backOut)} origin={[KID_X, GROUND]}>
      <Desk x={KID_X} y={GROUND} width={DESK_W} height={DESK_H} top={DESK_TOP} />
      <Paper t={t} />
    </Layer>
  )
  const seat = { ...kid, pose: kid.pose }
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const pen = t >= SIT + 0.3 && t < STRAIN
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={pop}>
          <Room floor={80} />
        </Layer>
        <Layer opacity={span(t, SIT - 0.3, SIT)}>
          <Chair {...seat} />
          <Person {...kid} held={desk} tools={pen ? { right: { kind: 'pencil', tip: [KID_X - 5 + (t >= SIT + 0.3 ? wave(t, 0.8) * 3 : 0), PAPER_Y - 1.4] } } : undefined} />
          <Chair {...seat} layer="front" />
          <Question x={head[0] + 12} y={head[1] - 8} show={during(t, SIT + 0.9, STRAIN - 0.1, 0.3)} t={t} />
          <Sweat t={t} x={head[0] + 5} y={head[1] - 5} show={during(t, STRAIN + 0.2, AHA, 0.2)} dir={1} />
          <Sweat t={t} x={head[0] - 5} y={head[1] - 5} show={during(t, STRAIN + 0.4, AHA, 0.2)} />
          <Power t={t} x={head[0]} y={head[1] + 8} />
          <Notice x={head[0] + 9} y={head[1] - 8} r={4} show={during(t, AHA - 0.05, AHA + 0.7, 0.15)} dir={1} />
          <Flash t={t} x={fist[0]} y={fist[1]} />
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
    { at: 0, label: 'へや が できる', sound: 'pop' },
    { at: SIT, label: '子どもが むずかしい もんだいに むかう' },
    { at: STRAIN, label: 'ちからを こめて、うーんと がんばる', sound: 'pop' },
    { at: AHA, label: 'わかった! ちからこぶ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '勉 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
