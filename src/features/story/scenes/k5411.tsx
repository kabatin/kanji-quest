/*
 * 向(むく): 家の 中で 遊んでいた 子が、まどの 外から よばれて、くるっと こえの ほうを むく。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … 家の やねの 左がわの たるき(やねの てっぺんから 左下へ)
 *   2画目(丨)   … 家の 左の かべ
 *   3画目(冂)   … 家の かもい(上の よこ木)と 右の かべ
 *   4・5・6画目(口) … かべの まど(まどわく)。ここから お母さんの 顔が のぞく
 *
 * ながれ
 *   家が たつ → 子どもが ゆかで つみ木あそびに むちゅう
 *   → まどに お母さんが あらわれて「おーい」と よぶ(こえの すじが ひろがる)
 *   → 子どもは はっと 気づき、くるっと まどの ほうを むいて「はーい」と 手を あげる
 *   → お母さんも にっこり → ほね が ひかって、絵が うすくなり、字「向」が のこる
 *
 * 人は Person。ふりむきは turnAround、しゃがみは posture('squat')。
 * お母さんは 家の 外に いる ので、まどの ガラス の あな から だけ(かべの あな)に 見える。
 * つみ木・やね・まど は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, posture, turnAround, type PersonProps } from '../sceneFigures'

const CHAR = '向'

/** くぎり の時間(秒) */
const CALL = 1.7
const NOTICE = 2.35
const TURN = 3.0
const INK = 6.4
const DONE = 9.4
const DURATION = 10.2

const FLOOR = 86
const WOOD = PALETTE.bark
const WALL = '#fbf0d9'
const FLOOR_COLOR = '#d9b98a'
const ROOF = '#c4584a'
const ROOF_BEAM = '#8f3d34'
const WINDOW_WOOD = '#f6ead0'
const GLASS = '#bfe4f7'
const VOICE = '#f2a93b'

/** まどの ガラス(まどわく の 内がわ) */
const GLASS_RECT = { x: 41.6, y: 57.6, width: 23.6, height: 13.6 } as const
/** お母さんの 顔の まんなか(ガラス の まんなか あたり) */
const MOM_HEAD: readonly [number, number] = [53.4, 65]
const MOM_HEIGHT = 46
const KID_X = 75
const KID_HEIGHT = 40

/** 家: かべ・ゆか が 下から たちあがり、やね が 上から とん と のる */
function House({ t }: SceneProps) {
  const posts = span(t, 0, 0.5, backOut)
  const roofDrop = mix(t, 0.3, 0.8, -20, 0, backOut)
  return (
    <>
      <Layer scaleY={posts} origin={[54.5, 90]}>
        <path d={holeOf(21, 40, 68, FLOOR - 40)} fillRule="evenodd" fill={WALL} />
        <rect x="21" y={FLOOR} width="68" height="4" rx="1" fill={FLOOR_COLOR} />
        <Bone char={CHAR} n={2} color={WOOD} width={4.6} />
        <Bone char={CHAR} n={3} color={WOOD} width={4.6} />
      </Layer>
      <Layer y={roofDrop} opacity={span(t, 0.3, 0.5)}>
        <path d="M50 14.5 Q52 14 54 15.6 L95 44.5 Q96.6 46 94 46 L12 46 Q9.4 46 11 44.5 L47 15.6 Q48.4 14.2 50 14.5 Z" fill={ROOF} />
        <Bone char={CHAR} n={1} color={ROOF_BEAM} width={2.6} />
      </Layer>
    </>
  )
}

/** まど の ところだけ くりぬいた かべ(あなの ふち は evenodd)。お母さんは かべの うしろ に いて、あなから だけ 見える */
const holeOf = (x: number, y: number, w: number, h: number): string => `M${x} ${y}h${w}v${h}h${-w}z M${GLASS_RECT.x} ${GLASS_RECT.y}h${GLASS_RECT.width}v${GLASS_RECT.height}h${-GLASS_RECT.width}z`

/** お母さん と まどの そら(かべの うしろ) */
function Outside({ t, mom }: { readonly t: number; readonly mom: PersonProps }) {
  const appear = span(t, CALL - 0.35, CALL + 0.05, easeOut)
  return (
    <>
      <rect {...GLASS_RECT} fill={GLASS} opacity={span(t, 0.45, 0.65)} />
      <Layer y={(1 - appear) * 16} opacity={appear > 0 ? 1 : 0}>
        <Person {...mom} />
      </Layer>
    </>
  )
}

/** まどわく(4・5・6画目)。かべの 手前 */
function WindowFrame({ t }: SceneProps) {
  const pop = span(t, 0.6, 0.95, backOut)
  return (
    <Layer scale={pop} origin={[53.5, 64]}>
      <path d={holeOf(37.4, 53, 31.6, 21.4)} fillRule="evenodd" fill={WINDOW_WOOD} />
      <circle cx="62" cy="60.5" r="1.2" fill="#ffffff" opacity="0.8" />
      <Bone char={CHAR} n={4} color={WINDOW_WOOD} width={2.4} />
      <Bone char={CHAR} n={5} color={WINDOW_WOOD} width={2.4} />
      <Bone char={CHAR} n={6} color={WINDOW_WOOD} width={2.4} />
    </Layer>
  )
}

/** お母さんの 足もとを かくす しげみ(かべの 外がわ) */
function Hedge({ t }: SceneProps) {
  return (
    <g opacity={span(t, 0.4, 0.7)}>
      <ellipse cx="53.5" cy="99" rx="21" ry="9.5" fill={PALETTE.leafDark} />
      <ellipse cx="46" cy="98" rx="10" ry="6.5" fill={PALETTE.leaf} />
      <ellipse cx="60" cy="98.5" rx="11" ry="6" fill={PALETTE.leaf} />
    </g>
  )
}

/** お母さん(外から まど ごしに よぶ)。ガラスに 顔が 見えるように 足もとを きめる */
function momAt(t: number): PersonProps {
  const base: PersonProps = { x: 53.4, y: 100, build: 'adult', height: MOM_HEIGHT, facing: 'front', look: LOOKS.woman }
  const head = personRig(base).world.head
  const calling = during(t, CALL, TURN - 0.1, 0.05)
  const bob = calling * Math.max(0, wave(t, 0.7)) * 1.2
  return {
    ...base,
    y: 100 + (MOM_HEAD[1] - head[1]) - bob,
    face: t < CALL + 0.1 ? 'normal' : t < TURN + 0.4 ? 'joy' : 'smile',
    gaze: 0.5 * span(t, TURN, TURN + 0.5),
    pose: { head: t >= TURN + 0.4 ? wave(t, 1.4) * 4 : 0 },
  }
}

/** つみ木(ゆかの 上。子どもの 手の ところ) */
function Blocks({ t }: SceneProps) {
  const fall = span(t, NOTICE - 0.05, NOTICE + 0.35, easeOut)
  return (
    <g transform={`translate(${KID_X} ${FLOOR})`}>
      <rect x="-5.5" y="-4.4" width="5" height="4.4" rx="0.6" fill="#e5624b" />
      <rect x="0.4" y="-4.4" width="5" height="4.4" rx="0.6" fill="#4f9be0" />
      <g transform={`translate(${fall * 3.6} ${-fall * 0.4}) rotate(${fall * 24} -2 -6)`}>
        <rect x="-4.2" y="-8.8" width="5" height="4.4" rx="0.6" fill="#f2c94c" />
      </g>
    </g>
  )
}

/** こえの すじ: まどから 子どもの ほうへ、円の かけら が ひろがる */
function Voice({ t }: SceneProps) {
  return (
    <>
      {[CALL + 0.05, CALL + 0.65].map((start) => {
        const p = span(t, start, start + 0.55)
        if (p <= 0 || p >= 1) return null
        return (
          <g key={start} opacity={Math.sin(p * Math.PI)} fill="none" stroke={VOICE} strokeWidth="1.1" strokeLinecap="round">
            {[0, 1, 2].map((i) => {
              const r = 3 + p * 5 + i * 3.2
              const a = 0.75
              return <path key={i} d={`M${71 + Math.cos(-a) * r} ${64 + Math.sin(-a) * r} A${r} ${r} 0 0 1 ${71 + Math.cos(a) * r} ${64 + Math.sin(a) * r}`} />
            })}
          </g>
        )
      })}
    </>
  )
}

/** 子ども: つみ木に むちゅう → はっと 気づく → くるっと まどの ほうを むいて 手を あげる */
function kidAt(t: number): PersonProps {
  const turn = turnAround(t, TURN, 'front', 'left')
  const turned = t >= TURN + 0.15
  const playing = posture('squat', 'front')
  const stand = posture('stand', 'left')
  const hello = span(t, TURN + 0.35, TURN + 0.8, easeInOut)
  const pose: PersonProps['pose'] = turned
    ? { ...stand, rightArm: mixLimb({ swing: 4, bend: 8 }, { swing: 105, bend: 35 + wave(t, 0.5) * 10 }, hello), leftArm: { swing: 4, bend: 8 }, head: -3 }
    : { ...playing, head: t >= NOTICE ? -6 : 6 }
  return {
    x: KID_X,
    y: FLOOR,
    build: 'child',
    height: KID_HEIGHT,
    look: LOOKS.boy,
    ...turn,
    pose,
    face: turned ? 'joy' : t >= NOTICE ? 'surprised' : 'smile',
    gaze: 0,
    gazeY: t >= NOTICE ? -0.3 : 1,
    lift: Math.sin(span(t, NOTICE - 0.05, NOTICE + 0.25) * Math.PI) * 1.4,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const perch = span(t, 1.0, 1.7, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={90} tufts={[6, 100]} />
        <Outside t={t} mom={momAt(t)} />
        <House t={t} />
        <WindowFrame t={t} />
        <Hedge t={t} />
        <Layer opacity={span(t, 0.8, 1.0)}>
          <Blocks t={t} />
          <Person {...kid} />
          <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, TURN, 0.1)} />
        </Layer>
        <Voice t={t} />
        {perch > 0 && (
          <Bird
            x={mix(t, 1.0, 1.7, 118, 70)}
            y={mix(t, 1.0, 1.7, 6, 24.6) - Math.sin(perch * Math.PI) * 6}
            t={t}
            flying={perch < 1}
            facing="left"
          />
        )}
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
    { at: 0, label: '家が たつ', sound: 'pop' },
    { at: 1.0, label: '子どもが つみ木で あそぶ' },
    { at: CALL, label: 'まどから「おーい」と よぶ こえ', sound: 'pop' },
    { at: TURN, label: 'くるっと こえの ほうを むく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '向 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
