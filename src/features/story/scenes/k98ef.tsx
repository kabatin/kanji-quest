/*
 * 飯(はん): ごはんを 口に いれて、口の 中で かえして よく かむ。
 *
 * ほね(画と絵の対応)
 *   1〜8画目(飠・たべもの) … 絵には とくに 作らない。ごはんを 食べる 子と ちゃわんの あたり(字の 左がわ)
 *   9〜12画目(反・かえす)  … 口の 中で ごはんが くるっと かえる ところ(ふきだし)。字の 右がわ
 *   (子は 左、ふきだしは 右。ほね が ひかる ときに だいたい 重なる)
 *
 * ながれ
 *   おなかが すいた 子が ざぶとんで まって いる → おはしで ごはんを ひとくち とる
 *   → ぱくっ → 口の 中で ごはんが くるくる かえる(ふきだし)→ もぐもぐ よく かんで にっこり
 *   → ほね が ひかって、絵が うすくなり、字「飯」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, LowTable, mixLimb, Person, personRig, posture, Room, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '飯'

/** くぎり の時間(秒) */
const SIT = 0.8
/** おはしで ごはんを とる */
const PICK = 1.6
/** 口へ はこぶ */
const LIFT = 2.5
/** ぱくっ */
const BITE = 3.3
/** よく かんで、のみこむ */
const SWALLOW = 6.3
const INK = 6.7
const DONE = 9.6
const DURATION = 10.4

const FLOOR = 92
/** 子の こし の x。からだ が 左がわ(飠)に のる */
const GIRL_X = 30
const HEIGHT = 44
/** 机 と ちゃわん */
const TABLE_X = 62
const TABLE_H = 10
const BOWL: readonly [number, number] = [56, FLOOR - TABLE_H - 3.2]

const SIT_POSE = posture('seiza', 'right')
const GIRL = { x: GIRL_X, y: FLOOR, build: 'child', height: HEIGHT, facing: 'right', look: LOOKS.girl, pose: SIT_POSE } as const

/** 口の ばしょ(あたまの まんなか から 少し まえ・した) */
function mouthOf(pose: typeof SIT_POSE): readonly [number, number] {
  const rig = personRig({ ...GIRL, pose })
  const r = rig.body.headR * rig.scale
  return [rig.world.head[0] + r * 0.85, rig.world.head[1] + r * 0.35]
}

/** からだ の ゆれ: かむ あいだ 小さく うなずく */
function chew(t: number): number {
  return Math.abs(wave(t, 0.5)) * during(t, BITE + 0.15, SWALLOW, 0.15)
}

function Girl({ t }: SceneProps) {
  const pop = span(t, 0.25, SIT, backOut)
  if (pop <= 0) return null
  const nod = chew(t)
  const headPose = { ...SIT_POSE, head: nod * 7 - 2 }
  const mouth = mouthOf(headPose)
  // てまえの うで(左うで)で おはしを もつ: ひざ → ちゃわん → 口 → ひざ
  const lap: LimbAngles = SIT_POSE.leftArm as LimbAngles
  const cup = [BOWL[0] - 4, BOWL[1] - 4] as const
  const toBowl = span(t, SIT + 0.2, PICK, easeInOut)
  const toMouth = span(t, PICK + 0.3, LIFT + 0.4, easeInOut)
  const back = span(t, BITE + 0.15, BITE + 0.8, easeInOut)
  const mouthGoal = [mouth[0] - 2.5, mouth[1] + 0.6] as const
  const arm = mixLimb(mixLimb(mixLimb(lap, { to: cup }, toBowl), { to: mouthGoal }, toMouth), lap, back)
  const hand = personRig({ ...GIRL, pose: { ...headPose, leftArm: arm } }).world.arms.left.end
  const holding = t >= SIT + 0.2
  const face: Expression = t < PICK ? 'normal' : t < BITE - 0.3 ? 'surprised' : t < SWALLOW ? 'closed' : 'joy'
  const rice = t >= PICK + 0.15 && t < BITE - 0.05
  return (
    <Layer scale={pop} origin={[GIRL_X, FLOOR]}>
      <Person
        {...GIRL}
        pose={{ ...headPose, leftArm: arm }}
        face={face}
        tools={holding ? { left: { kind: 'stick', tip: [hand[0] + 4.5, hand[1] + 1.4] } } : undefined}
      />
      {/* はしの さきの ごはん */}
      {rice && <ellipse cx={hand[0] + 4.7} cy={hand[1] + 0.6} rx="1.6" ry="1.2" fill={'#fffdf3'} />}
    </Layer>
  )
}

/** ちゃわん。ごはんが こんもり。ひとくち ぶん へる */
function Bowl({ t }: SceneProps) {
  const [x, y] = BOWL
  const pop = span(t, 0.3, SIT, backOut)
  if (pop <= 0) return null
  const heap = 1 - 0.22 * span(t, PICK, PICK + 0.3)
  const steam = during(t, SIT, BITE, 0.4)
  return (
    <Layer scale={pop} origin={[x, y + 3]}>
      <ellipse cx={x} cy={y + 2.4} rx="7.2" ry="1" fill="#000000" opacity="0.1" />
      {/* ごはん */}
      <path d={`M${x - 6} ${y} Q${x - 4} ${y - 4.6 * heap} ${x} ${y - 5 * heap} Q${x + 4} ${y - 4.6 * heap} ${x + 6} ${y} Z`} fill="#fffdf3" />
      {/* ちゃわん */}
      <path d={`M${x - 7} ${y - 0.4} H${x + 7} Q${x + 6.2} ${y + 4} ${x + 2.4} ${y + 4.2} H${x - 2.4} Q${x - 6.2} ${y + 4} ${x - 7} ${y - 0.4} Z`} fill="#6aa4d8" />
      <path d={`M${x - 6.4} ${y + 1.2} H${x + 6.4}`} stroke="#ffffff" strokeWidth="0.7" opacity="0.7" />
      {/* ゆげ */}
      <g opacity={steam * 0.8} fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round">
        <path d={`M${x - 2} ${y - 7} q-1.4 -2 0 -4 q1.4 -2 0 -4`} transform={`translate(0 ${-wave(t, 1.6) * 0.8})`} />
        <path d={`M${x + 2.4} ${y - 7} q-1.4 -2 0 -4 q1.4 -2 0 -4`} transform={`translate(0 ${wave(t, 1.6) * 0.8})`} />
      </g>
    </Layer>
  )
}

/** 口の 中の ふきだし: ごはんが くるくる かえる(ひっくりかえる) */
function Inside({ t }: SceneProps) {
  const show = during(t, BITE + 0.3, SWALLOW - 0.2, 0.3)
  if (show <= 0) return null
  const mouth = mouthOf(SIT_POSE)
  const cx = 71
  const cy = 40
  const r = 17
  // 口から ふきだしへ 3つの 小さな まる
  const dots = [0.3, 0.55, 0.78].map((k, i) => ({ x: mouth[0] + (cx - r * 0.8 - mouth[0]) * k, y: mouth[1] + (cy + r * 0.6 - mouth[1]) * k, r: 1 + i * 0.7 }))
  const turn = (t - BITE) * 5.2
  const flip = Math.cos(turn)
  const hop = Math.abs(Math.sin(turn)) * 2.6
  return (
    <g opacity={show}>
      {dots.map((d) => (
        <circle key={d.r} cx={d.x} cy={d.y} r={d.r} fill="#fff7ec" stroke="#f0c9a0" strokeWidth="0.5" />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="#fff7ec" stroke="#f0c9a0" strokeWidth="0.8" />
      {/* 口の 中: ほっぺの 赤 と した */}
      <ellipse cx={cx} cy={cy + 8} rx="11" ry="4.2" fill="#f08a8a" />
      {/* ごはん つぶ: くるっと ひっくりかえる(よこはばが かわる) */}
      <g transform={`translate(${cx} ${cy + 4 - hop})`}>
        <ellipse cx="0" cy="0" rx={Math.max(0.5, 6.4 * Math.abs(flip))} ry="3.6" fill={flip >= 0 ? '#ffffff' : '#f3ead4'} stroke="#d9cfb4" strokeWidth="0.5" />
        <ellipse cx={-1.4 * flip} cy="-1" rx={Math.max(0.3, 1.6 * Math.abs(flip))} ry="0.8" fill="#d9cfb4" opacity="0.8" />
      </g>
      {/* くるくる まわる やじるし */}
      <path d={`M${cx - 9} ${cy - 6} A10 10 0 0 1 ${cx + 8} ${cy - 8}`} fill="none" stroke="#f0a43c" strokeWidth="1.2" strokeLinecap="round" />
      <path d={`M${cx + 8} ${cy - 8} l-3.6 -0.4 M${cx + 8} ${cy - 8} l0.4 3.4`} fill="none" stroke="#f0a43c" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

/** 「もぐもぐ」: ほっぺの よこで 小さな すじが ゆれる */
function Munch({ t }: SceneProps) {
  const show = during(t, BITE + 0.2, SWALLOW, 0.2)
  if (show <= 0) return null
  const mouth = mouthOf(SIT_POSE)
  const k = Math.abs(wave(t, 0.5))
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="0.9" strokeLinecap="round">
      <path d={`M${mouth[0] + 4 + k} ${mouth[1] - 3} l2.4 -1.6`} />
      <path d={`M${mouth[0] + 5 + k} ${mouth[1] + 0.5} l3 0`} />
      <path d={`M${mouth[0] + 4 + k} ${mouth[1] + 4} l2.4 1.6`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const girlHead = personRig({ ...GIRL, pose: SIT_POSE }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={72} window={[10, 10, 28, 22]} />
        <Layer opacity={span(t, 0.1, 0.5)}>
          <LowTable x={TABLE_X} y={FLOOR} width={30} height={TABLE_H} top={0} />
        </Layer>
        <Bowl t={t} />
        <Girl t={t} />
        <Inside t={t} />
        <Munch t={t} />
        <Hearts t={t} x={girlHead[0] + 2} y={girlHead[1] - 10} show={during(t, SWALLOW, INK, 0.2)} />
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
    { at: PICK, label: 'おはしで ごはんを ひとくち' },
    { at: BITE, label: 'ぱくっ', sound: 'pop' },
    { at: BITE + 0.6, label: '口の 中で かえして よく かむ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '飯 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
