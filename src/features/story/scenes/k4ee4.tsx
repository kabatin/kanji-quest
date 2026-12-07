/*
 * 令(めいれい): おうさまの いいつけを、けらいが ひざを ついて しっかり きく。
 *
 * ほね(画と絵の対応)
 *   1・2画目(人) … おうさまの 天まく(てんと)の やね。てっぺんから 左右へ さがる ふち
 *   3画目(、)   … おうさまの あたま(かんむり)
 *   4画目(マ)   … おうさまが けらいへ さしのべた うで(よこ)と、そこから 下がる 体
 *   5画目(、)   … ひざを ついた けらい の あし もと
 *
 * ながれ
 *   おうさまの 天まくが 立つ → おうさまが すわって まつ
 *   → けらいが いそいで やってきて、ひざを つく(ちょっと しんぱい)
 *   → おうさまが 手を さしのべて、だいじな いいつけを つたえる(こえの しるし)
 *   → けらいは うなずきながら しっかり きいて、きりっと うれしい かお
 *   → ほね が ひかって、絵が うすくなり、字「令」が のこる
 *
 * 人は Person。けらいの あるきは walk、ひざつきは posture('kneel')。
 * 天まく・はた・いいつけの こえの しるし は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '令'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const KNEEL = 2.7
const SPEAK = 3.5
const NOD_END = 5.6
const INK = 6.3
const DONE = 9.3
const DURATION = 10.2

const GROUND = 96
/** おうさま(こし)の x。あたま が 3画目に のる */
const KING_X = 52
const KING_HEIGHT = 58
const SUBJECT_X = 82
const SUBJECT_HEIGHT = 52

const CLOTH = '#f3d9a4'
const CLOTH_SHADE = '#e3c07e'
const ROOF = '#c8473d'
const ROOF_TRIM = '#e8b24a'
const ROBE = '#7a4fb0'
const CROWN = '#ffd24a'

type Pt = readonly [number, number]

/** 天まく: ぬの の うしろかべ・やね の ふち(1・2画目)・はしら。下から たちあがり、やね が ぽん と のる */
function Pavilion({ t }: SceneProps) {
  const posts = span(t, 0, 0.5, backOut)
  const roof = span(t, 0.3, 0.8, backOut)
  return (
    <>
      <Layer scaleY={posts} origin={[54, GROUND]}>
        {/* ぬの の うしろかべ(やね の 下) */}
        <path d="M50 16 L14 54 L14 97 L94 97 L94 50 Z" fill={CLOTH} />
        <path d="M50 16 L14 54 L14 60 L50 28 L94 56 L94 50 Z" fill={CLOTH_SHADE} opacity="0.6" />
        <rect x="12" y="52" width="3.2" height="45" rx="1" fill={PALETTE.bark} />
        <rect x="92.6" y="48" width="3.2" height="49" rx="1" fill={PALETTE.bark} />
      </Layer>
      <Layer scale={roof} origin={[50, 20]} opacity={span(t, 0.3, 0.45)}>
        <Bone char={CHAR} n={1} color={ROOF} width={5.4} />
        <Bone char={CHAR} n={2} color={ROOF} width={5.4} />
        <Bone char={CHAR} n={1} color={ROOF_TRIM} width={1.2} />
        <Bone char={CHAR} n={2} color={ROOF_TRIM} width={1.2} />
        <circle cx="50" cy="14.5" r="2.4" fill={CROWN} />
      </Layer>
    </>
  )
}

/** おうさまの かっこう。すわって まつ → 手を さしのべて いいつけを つたえる → しずかに 手を おろす */
function kingAt(t: number): PersonProps {
  const reach = span(t, SPEAK - 0.2, SPEAK + 0.35, easeInOut) * (1 - span(t, NOD_END, NOD_END + 0.5, easeInOut))
  const hang: Limb = { swing: 5, bend: 10 }
  // 画面の 右 = おうさまの 左手 を けらいへ のばす(4画目の よこの 線)
  const point: Limb = { to: [SUBJECT_X - 15, 54] }
  const talking = t >= SPEAK && t < NOD_END
  const nod = talking ? Math.max(0, wave(t, 0.9)) * 3 : 0
  return {
    x: KING_X,
    y: GROUND,
    build: 'adult',
    height: KING_HEIGHT,
    facing: 'front',
    look: { ...LOOKS.man, hairStyle: 'short', top: ROBE },
    headwear: <path d="M-0.72 -0.72 L-0.72 -1.3 L-0.36 -1 L0 -1.4 L0.36 -1 L0.72 -1.3 L0.72 -0.72 Z" fill={CROWN} stroke="#d9a21f" strokeWidth="0.1" strokeLinejoin="round" />,
    face: t >= NOD_END + 0.2 ? 'smile' : talking ? 'normal' : 'normal',
    gaze: mix(t, ARRIVE, ARRIVE + 0.6, 0, 0.8),
    opacity: span(t, 0.35, 0.55),
    pose: { leftArm: mixLimb(hang, point, reach), rightArm: hang, torso: 0, head: nod },
  }
}

/** けらいの かっこう。いそいで あるいてきて、ひざを つき、うなずきながら きく */
function subjectAt(t: number): PersonProps {
  const walking = walk(t, { from: SUBJECT_X + 52, to: SUBJECT_X, start: ARRIVE, end: KNEEL, build: 'adult', height: SUBJECT_HEIGHT, step: SUBJECT_HEIGHT * 0.36 })
  const down = span(t, KNEEL, KNEEL + 0.55, easeInOut)
  const kneel = mixPose(posture('stand', 'left'), posture('kneel', 'left'), down)
  const listening = t >= SPEAK + 0.4 && t < NOD_END
  // うなずき: あたま が こくん こくん と 下がる
  const nod = listening ? (Math.sin(((t - SPEAK - 0.4) / 1.0) * Math.PI * 2) * 0.5 + 0.5) * 12 : 0
  const bow = mix(t, KNEEL + 0.2, KNEEL + 0.7, 0, 8) * (1 - span(t, NOD_END, NOD_END + 0.4))
  const face = t >= NOD_END + 0.15 ? 'joy' : t >= SPEAK ? 'normal' : 'worried'
  return {
    ...walking,
    y: GROUND,
    look: { ...LOOKS.man, top: '#4f8bd0', hairStyle: 'short' },
    face,
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.1),
    pose: t < KNEEL ? { ...walking.pose, head: 6 } : { ...kneel, torso: bow, head: nod + (t >= NOD_END ? -6 : 0) },
  }
}

/** おうさまの こえ: くちの よこから、けらいの ほうへ ひろがる 3本の しるし */
function Voice({ t, from }: { readonly t: number; readonly from: Pt }) {
  const show = during(t, SPEAK + 0.1, NOD_END, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f2a93b" strokeWidth="1" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = ((t - SPEAK + i * 0.4) % 1.2) / 1.2
        const r = 3 + p * 6
        const a = 0.7 * (1 - p)
        return <path key={i} opacity={a} d={`M${from[0] + 3 + p * 5} ${from[1] - r * 0.7} Q${from[0] + 3 + p * 5 + r * 0.6} ${from[1]} ${from[0] + 3 + p * 5} ${from[1] + r * 0.7}`} />
      })}
    </g>
  )
}

/** 天まくの はた: かぜ に ゆれる */
function Banner({ t }: SceneProps) {
  const sway = wave(t, 1.6) * 3
  return (
    <Layer opacity={span(t, 0.7, 1.0)}>
      <rect x="6.5" y="22" width="1" height="30" fill={PALETTE.bark} />
      <path d={`M7.5 23 L${22 + sway} ${27 + sway * 0.2} L7.5 33 Z`} fill={ROOF} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const king = kingAt(t)
  const subject = subjectAt(t)
  const kingHead = personRig(king).world.head
  const subjectHead = personRig(subject).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 14]} clouds={[[24, 12, 0.6]]} />
        <Pavilion t={t} />
        <Banner t={t} />
        <Person {...king} />
        <Person {...subject} />
        <Sweat t={t} x={subjectHead[0] + 6} y={subjectHead[1] - 6} show={during(t, ARRIVE + 0.3, KNEEL + 0.6, 0.2)} dir={1} />
        <Voice t={t} from={[kingHead[0] + 8, kingHead[1] + 2]} />
        <Layer opacity={span(t, NOD_END, NOD_END + 0.3)}>
          <Bird x={100 - span(t, NOD_END, NOD_END + 0.8, easeOut) * 4} y={34} t={t} flying={false} facing="left" />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おうさまの 天まくが 立つ', sound: 'pop' },
    { at: ARRIVE, label: 'けらいが いそいで やってくる' },
    { at: KNEEL, label: 'ひざを ついて まつ', sound: 'pop' },
    { at: SPEAK, label: 'おうさまが だいじな いいつけを つたえる' },
    { at: NOD_END, label: 'けらいは しっかり きいて うなずく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '令 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
