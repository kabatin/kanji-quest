/*
 * 詞(し): おんがくかいで、子が マイクを もって、うたの ことばを はっきり うたう。
 *
 * ほね(画と絵の対応)
 *   言(1〜7画目)  … 左がわ。1・2・3・4画目 は 声・うたの ことばの すじ、
 *                    5〜7画目の「口」は マイクの 先に あつまる 声
 *   司(8〜12画目) … 右がわ。8画目 は ステージ(まくと ゆか)の わく、
 *                    10〜12画目の「口」は 子が 大きく あけた 口
 *   (絵と 字は だいたい 同じ 場所。人の 大きさは かえない)
 *
 * ながれ
 *   ステージの まくが あく → 子が ひとり、きんちょうして もじもじ(こまった かお)
 *   → 先生が マイクを もって あるいてきて、「はい」と わたす
 *   → 子は マイクを 口もとへ。いきを すって、はっきり うたいだす(音ぷが ひろがる)
 *   → 先生も にっこり → ほね が ひかって、絵が うすくなり、字「詞」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, Person, personRig, Hearts, walk, type Expression, type Point } from '../sceneFigures'

const CHAR = '詞'

/** くぎり の時間(秒) */
const COME = 1.0
const ARRIVE = 2.7
/** 先生が マイクを さし出す → 子が うけとる */
const HAND = 3.0
const TAKE = 3.5
/** マイクを 口もとへ */
const RAISE = 4.0
/** いきを すう → うたいだす */
const SING = 4.9
const INK = 7.2
const DONE = 10.2
const DURATION = 10.8

const FLOOR = 94
const KID_X = 70
const KID_H = 44
const TEACHER_H = 58
const TEACHER_STOP = 40
/** マイクを わたす ところ */
const HANDOVER: Point = [52, 62]

const KID = { x: KID_X, y: FLOOR, facing: 'front', build: 'child', height: KID_H, look: LOOKS.girl } as const

/** 子の 口もと(マイクの あたま が くる ところ) */
function mouthPoint(): Point {
  const rig = personRig(KID)
  const head = rig.world.head
  return [head[0] - 5.5, head[1] + 4.5]
}

/** マイクの あたま は、にぎった 手の ななめ上 */
const MIC_REACH: Point = [2.5, -7]

/** マイクを にぎる 手の ところ。わたす まで は 先生の 手、そのあと 子の 口もとへ */
function gripAt(t: number): Point {
  const mouth = mouthPoint()
  const goal: Point = [mouth[0] - MIC_REACH[0], mouth[1] - MIC_REACH[1]]
  const k = span(t, RAISE, RAISE + 0.7, easeInOut)
  return [mix(k, 0, 1, HANDOVER[0], goal[0]), mix(k, 0, 1, HANDOVER[1], goal[1])]
}

/** 先生の あるきと うで。マイクを にぎった うで は、さいしょ から 前に かまえて いる */
function teacherAt(t: number) {
  const w = walk(t, { from: -12, to: TEACHER_STOP, start: COME, end: ARRIVE, build: 'adult', height: TEACHER_H, armSwing: 16 })
  const offer = span(t, ARRIVE, HAND, easeOut)
  const back = span(t, TAKE + 0.4, TAKE + 1.0, easeInOut)
  const carry = { swing: 38, bend: 62 }
  const arm = mixLimb(mixLimb(carry, { to: HANDOVER }, offer), { swing: 6, bend: 10 }, back)
  const happy = span(t, SING + 0.4, SING + 0.8)
  return { ...w, y: FLOOR, pose: { ...w.pose, leftArm: arm, head: -3 * happy } }
}

/** ステージ: まく・ゆか・スポットライト */
function Stage({ t }: SceneProps) {
  const open = span(t, 0.1, 0.9, easeOut)
  const spot = span(t, 0.5, 1.2)
  const sing = span(t, SING, SING + 0.5)
  return (
    <>
      <rect x="0" y="0" width="109" height="109" fill="#f6e7cf" />
      <rect x="0" y="0" width="109" height="22" fill="#e9d2ae" />
      {/* スポットライト */}
      <path d="M70 0 L52 94 L90 94 Z" fill="#fff6c4" opacity={0.55 * spot + 0.2 * sing} />
      {/* ゆか(ステージ) */}
      <rect x="0" y={FLOOR} width="109" height="15" fill="#b9814f" />
      <rect x="0" y={FLOOR} width="109" height="2.4" fill="#d6a06a" />
      <path d="M12 101 H97 M0 106 H109" stroke="#a06c3e" strokeWidth="0.6" fill="none" />
      {/* まく(りょうがわ。ひらいて いく) */}
      <Layer scaleX={1 - open * 0.78} origin={[0, 0]}>
        <path d="M0 0 H34 Q30 40 33 94 H0 Z" fill="#c2485a" />
        <path d="M8 0 Q11 45 8 94 M18 0 Q21 45 18 94 M28 0 Q31 45 28 94" stroke="#a23446" strokeWidth="1.4" fill="none" />
      </Layer>
      <Layer scaleX={1 - open * 0.78} origin={[109, 0]}>
        <path d="M109 0 H77 Q81 40 78 94 H109 Z" fill="#c2485a" />
        <path d="M101 0 Q98 45 101 94 M91 0 Q88 45 91 94 M81 0 Q78 45 81 94" stroke="#a23446" strokeWidth="1.4" fill="none" />
      </Layer>
      <rect x="0" y="0" width="109" height="5" fill="#a23446" />
    </>
  )
}

/** マイク: あたま(まるい あみ)と えが 手から のびる */
function Mic({ grip }: { readonly grip: Point }) {
  const at: Point = [grip[0] + MIC_REACH[0], grip[1] + MIC_REACH[1]]
  const len = Math.hypot(MIC_REACH[0], MIC_REACH[1])
  const ux = MIC_REACH[0] / len
  const uy = MIC_REACH[1] / len
  const hx = at[0] + ux * 1.2
  const hy = at[1] + uy * 1.2
  return (
    <g>
      <line x1={grip[0] - ux * 1.2} y1={grip[1] - uy * 1.2} x2={at[0]} y2={at[1]} stroke="#3b3f4a" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r="2.1" fill="#9aa3b2" />
      <circle cx={hx - 0.5} cy={hy - 0.6} r="0.8" fill="#dfe5ee" />
    </g>
  )
}

function Teacher({ t }: SceneProps) {
  const face: Expression = t < SING ? 'smile' : 'joy'
  return <Person {...teacherAt(t)} look={LOOKS.woman} face={face} gaze={0} />
}

/** 音ぷ: 口もとから ひろがって、ふわふわ のぼる */
function Note({ x, y, color, kind }: { readonly x: number; readonly y: number; readonly color: string; readonly kind: 0 | 1 }) {
  return (
    <g fill={color} stroke={color} strokeWidth="0.9" strokeLinecap="round">
      {kind === 0 ? (
        <>
          <ellipse cx={x} cy={y} rx="2" ry="1.5" stroke="none" transform={`rotate(-20 ${x} ${y})`} />
          <path d={`M${x + 1.8} ${y - 0.5} V${y - 7} q2.6 0.6 3 3.4`} fill="none" />
        </>
      ) : (
        <>
          <ellipse cx={x} cy={y} rx="1.8" ry="1.4" stroke="none" transform={`rotate(-20 ${x} ${y})`} />
          <ellipse cx={x + 5} cy={y - 1} rx="1.8" ry="1.4" stroke="none" transform={`rotate(-20 ${x + 5} ${y - 1})`} />
          <path d={`M${x + 1.6} ${y - 0.5} V${y - 6.5} L${x + 6.6} ${y - 7.5} V${y - 1.5} M${x + 1.6} ${y - 4.6} L${x + 6.6} ${y - 5.6}`} fill="none" />
        </>
      )}
    </g>
  )
}

const NOTE_COLORS = ['#ef6f8e', '#4f9be0', '#f0a43c', '#55b86e'] as const

function Notes({ t, from }: { readonly t: number; readonly from: Point }) {
  const on = during(t, SING, INK, 0.2)
  if (on <= 0) return null
  return (
    <g opacity={on}>
      {NOTE_COLORS.map((color, i) => {
        const p = ((t - SING - i * 0.55) / 2.2) % 1
        const q = p < 0 ? p + 1 : p
        const x = from[0] + 6 + q * 30 + Math.sin(q * 7 + i) * 2
        const y = from[1] - 4 - q * (14 + i * 6) - Math.sin(q * 5) * 2
        return (
          <g key={color} opacity={Math.sin(q * Math.PI)}>
            <Note x={x} y={y} color={color} kind={i % 2 === 0 ? 0 : 1} />
          </g>
        )
      })}
    </g>
  )
}

/** 子: まえむき。もじもじ → マイクを うけとる → 口もとへ → うたう */
function Kid({ t, grip }: { readonly t: number; readonly grip: Point }) {
  const pop = span(t, 0.4, 1.0, backOut)
  const fidget = during(t, 0.9, HAND, 0.3)
  const take = span(t, HAND, TAKE, easeOut)
  const raise = span(t, RAISE, RAISE + 0.7, easeInOut)
  const singing = t >= SING
  const breath = during(t, RAISE + 0.5, SING, 0.2)
  const face: Expression = t < HAND ? 'worried' : t < SING - 0.5 ? 'normal' : t < SING ? 'closed' : 'joy'
  const hang = { swing: 6 + wave(t, 0.9) * 4 * fidget, bend: -6 }
  const holding = mixLimb(hang, { to: grip }, Math.max(take, raise))
  const sway = singing ? wave(t, 0.8) * 3 : 0
  return (
    <Layer scale={Math.max(pop, 0.001)} origin={[KID_X, FLOOR]}>
      <Person
        {...KID}
        face={face}
        gaze={t < HAND ? Math.sin(t * 2.1) * 0.8 : 0}
        gazeY={t < HAND ? 0.5 : 0}
        lift={0}
        pose={{
          rightArm: holding,
          leftArm: { swing: singing ? 28 + sway * 2 : 6, bend: singing ? 22 : -6 },
          head: (t < HAND ? 5 : -4 * breath),
          torso: sway,
        }}
      />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const teacherHand = personRig(teacherAt(t)).world.arms.left.end
  const grip = t < HAND ? teacherHand : gripAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const show = span(t, 0.4, 0.8)
  const mouth = mouthPoint()
  return (
    <>
      <Layer opacity={ink.picture}>
        <Stage t={t} />
        <Layer opacity={show}>
          <Kid t={t} grip={grip} />
        </Layer>
        {t >= COME ? <Teacher t={t} /> : null}
        {t > COME + 0.5 ? <Mic grip={grip} /> : null}
        <Notes t={t} from={mouth} />
        <Hearts t={t} x={TEACHER_STOP + 4} y={FLOOR - TEACHER_H - 6} show={during(t, SING + 0.5, INK - 0.3, 0.3)} />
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
    { at: 0, label: 'ステージの まくが あく', sound: 'pop' },
    { at: COME, label: '先生が マイクを もって くる' },
    { at: HAND, label: 'マイクを わたす', sound: 'pop' },
    { at: SING, label: 'マイクを もって、うたの ことばを はっきり うたう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '詞 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
