/*
 * 指(ゆび): まいごの 小さな子に、子どもが ゆびで 道を おしえる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(扌) … 手で さす 人(左がわ)。1画目は のばした うで、2画目は 人の すがた、
 *                       3画目は ゆびの むき(ななめ上)。ぴったり 重ならなくても、同じ あたり・同じ 向き
 *   4〜9画目(旨)   … 右がわ。おうちと、そこへ むかう 小さな子(絵は 右がわに あつまる)
 *
 * ながれ
 *   のはらで、小さな子が「どっち?」と ないている(まいご)
 *   → 子どもが あるいてきて 気づき、「あっちだよ」と ゆびで おうち を さす
 *   → 小さな子は ゆびの さきを 見て、にっこり。おうちへ あるいていく(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「指」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。ゆびさき(人さしゆび)は 手の さきに ここで 小さく 描く。
 */
import { during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, House, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '指'

/** くぎり の時間(秒) */
const COME = 0.9
const ARRIVED = 2.3
const POINT = 2.9
const LOOK = 3.4
const SMILE = 3.9
const TURN = 4.4
const GO = 4.6
const HOME = 6.0
const INK = 6.7
const DONE = 9.9
const DURATION = 10.7

const GROUND = 96
const CHILD_X = 26
const CHILD_HEIGHT = 44
const TODDLER_X = 60
const TODDLER_HOME_X = 78
const TODDLER_HEIGHT = 32
const HOUSE_X = 94
/** ゆびさす うで の 手先(おうちの ほう、少し 上) */
const POINT_TO: readonly [number, number] = [48, 60]

type Pt = readonly [number, number]
const HANG = { swing: 3, bend: 8 } as const

/** おとなに 見える 色の 小さな 子どもの 服 */
const TODDLER_LOOK = { ...LOOKS.baby }

/** 子どもの 場所と かっこう。あるいてきて とまり、うでを あげて ゆびさし、さいごは うでを おろして にっこり */
function childAt(t: number): PersonProps {
  const w = walk(t, { from: -14, to: CHILD_X, start: COME, end: ARRIVED, build: 'child', height: CHILD_HEIGHT })
  const raise = span(t, POINT, POINT + 0.5, easeInOut) * (1 - span(t, GO + 0.8, GO + 1.4, easeInOut))
  const arm = mixLimb(HANG, { to: POINT_TO }, raise)
  const standing = { rightArm: HANG, leftArm: arm, torso: 0, head: mix(t, POINT, POINT + 0.5, 0, -4) }
  const face = t < ARRIVED ? 'normal' : t < POINT ? 'surprised' : t < HOME - 0.4 ? 'smile' : 'joy'
  return {
    ...w,
    y: GROUND,
    look: LOOKS.girl,
    face,
    pose: t < ARRIVED ? w.pose : standing,
  }
}

/** 小さな子の 場所と かっこう。まいごで ないている → ゆびの さきを 見る → おうちへ あるく */
function toddlerAt(t: number): PersonProps {
  const w = walk(t, { from: TODDLER_X, to: TODDLER_HOME_X, start: GO, end: HOME, build: 'toddler', height: TODDLER_HEIGHT })
  const turn = turnAround(t, TURN, 'front', 'right')
  const sob = t < LOOK ? wave(t, 0.5) * 3 : 0
  const face = t < LOOK ? 'cry' : t < SMILE ? 'surprised' : t < HOME ? 'smile' : 'joy'
  // ゆびの さきを 見る: 子ども(左)を ちらっと → おうち(右)
  const gaze = t < ARRIVED ? 0 : t < LOOK ? -0.8 : 0.9
  const base = { x: TODDLER_X, y: GROUND, build: 'toddler', height: TODDLER_HEIGHT, look: TODDLER_LOOK, face, gaze, gazeY: t < LOOK ? 0.6 : 0 } as const
  if (t < TURN) {
    return { ...base, facing: 'front', pose: { torso: sob, head: t < LOOK ? 8 : 0 } }
  }
  return { ...base, ...w, ...turn, face, gaze: 0, gazeY: 0, pose: t < GO ? { torso: 0, head: 0 } : w.pose }
}

/** 手先から まっすぐ のびた 人さしゆび と、さきを むく 小さな しるし */
function Finger({ t, child }: { readonly t: number; readonly child: PersonProps }) {
  const show = span(t, POINT + 0.3, POINT + 0.55) * (1 - span(t, GO + 0.9, GO + 1.2))
  if (show <= 0) return null
  const arm = personRig(child).world.arms.left
  const dx = arm.end[0] - arm.mid[0]
  const dy = arm.end[1] - arm.mid[1]
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const tip: Pt = [arm.end[0] + ux * 3.4, arm.end[1] + uy * 3.4]
  return (
    <g opacity={show}>
      <path d={`M${arm.end[0]} ${arm.end[1]} L${tip[0]} ${tip[1]}`} stroke={PALETTE.skin} strokeWidth="1.5" strokeLinecap="round" />
      {[0, 1, 2].map((i) => {
        const p = (((t * 1.4 - i * 0.28) % 1) + 1) % 1
        const d = 4 + p * 11
        return <circle key={i} cx={tip[0] + ux * d} cy={tip[1] + uy * d} r={0.9 * (1 - p * 0.5)} fill="#f2a93b" opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** 空を わたる 小鳥(にぎやかし) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 0.6, 4.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={122 - p * 140} y={16 + Math.sin(p * 6) * 2.5} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const child = childAt(t)
  const toddler = toddlerAt(t)
  const toddlerHead = personRig(toddler).world.head
  const childHead = personRig(child).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <House x={HOUSE_X} y={GROUND - 1} width={22} grow={span(t, 0.1, 0.7)} light={span(t, SMILE, HOME)} />
        <Layer opacity={span(t, 0.05, 0.3)}>
          <Person {...toddler} />
        </Layer>
        <Layer opacity={span(t, COME - 0.1, COME + 0.15)}>
          <Person {...child} />
          <Finger t={t} child={child} />
        </Layer>
        <Question x={toddlerHead[0] + 6} y={toddlerHead[1] - 12} show={during(t, 0.3, LOOK, 0.3)} t={t} />
        <Notice x={childHead[0]} y={childHead[1] - 2} r={6} show={during(t, ARRIVED, POINT + 0.1, 0.15)} dir={-1} />
        <Hearts t={t} x={toddlerHead[0] - 3} y={toddlerHead[1] - 10} show={during(t, HOME - 0.2, INK + 0.4, 0.3)} />
        <PassingBird t={t} />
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
    { at: 0, label: 'まいごの 小さな子が ないている', sound: 'pop' },
    { at: COME, label: '子どもが あるいてくる' },
    { at: POINT, label: '「あっちだよ」と ゆびで さす', sound: 'pop' },
    { at: GO, label: '小さな子は にっこり。おうちへ あるく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '指 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
