/*
 * 師(きょうし): なかまが ぐるりと せんせいを かこんで、はなしを きく。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(𠂤) … せんせいを かこんで すわる なかま(左がわ)。すわる子 の ならび が 3〜6画目の 段、
 *                   1・2画目 は うしろの 子 の あたまと せなか あたり(だいたい の 場所)
 *   7画目(一)   … たて札を つるした よこ木(はり)
 *   8画目(丨)   … よこ木を ささえる 左の はしら
 *   9画目(口)   … せんせいの うしろの こくばん
 *   10画目(丨)  … 立っている せんせい(あたまから あし まで)
 *
 * ながれ
 *   せんせいが 手まねきを する → 子どもたちが はしって きて、わになって すわる
 *   → 主役の 女の子は おくれて きて「なんだろう?」と こまった顔
 *   → せんせいが こくばんを さして はなす → 女の子は「はっ」と わかって にっこり
 *   → 手を あげて「はい!」 → ほね が ひかり、絵が うすくなって 字になる
 *
 * 人は Person。はしりは run、すわりは posture(squat → seiza)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Blackboard, ByDepth, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Question, run, Sweat, type Limb, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '師'

/** くぎり の時間(秒) */
const BECKON = 0.4
const BOARD = 3.7
const WISE = 4.7
const HAND_UP = 5.5
const INK = 6.6
const DONE = 9.7
const DURATION = 10.5

const GROUND = 96
const TEACHER_X = 72
const TEACHER_HEIGHT = 58

type Face = 'normal' | 'smile' | 'joy' | 'surprised' | 'worried'

interface Kid {
  readonly key: string
  readonly x: number
  readonly y: number
  readonly height: number
  readonly from: number
  readonly start: number
  readonly end: number
  readonly look: PersonProps['look']
}

/** すわる 場所。うしろの 子 ほど 小さく、少し 上(おく)に */
const KIDS: readonly Kid[] = [
  { key: 'c', x: 21, y: 77, height: 35, from: -14, start: 0.9, end: 2.0, look: LOOKS.boy },
  { key: 'b', x: 32, y: 86, height: 40, from: -14, start: 0.7, end: 2.0, look: LOOKS.girl },
  { key: 'hero', x: 47, y: GROUND, height: 44, from: -14, start: 1.5, end: 3.0, look: LOOKS.girl },
  { key: 'd', x: 94, y: 94, height: 40, from: 124, start: 1.2, end: 2.4, look: LOOKS.boy },
]

/** からだ の ほね の とおり、右がわ の 子 は ひだり むき */
const SQUAT = (facing: 'left' | 'right') => posture('squat', facing)
const SEIZA = (facing: 'left' | 'right') => posture('seiza', facing)

function kidFace(kid: Kid, t: number): Face {
  if (kid.key !== 'hero') return t > kid.end ? 'smile' : 'normal'
  if (t < WISE - 0.9) return 'worried'
  if (t < WISE) return 'surprised'
  if (t < HAND_UP) return 'smile'
  return 'joy'
}

/** こどもの かっこう: はしる → しゃがむ → せいざ。主役 は さいごに 手を あげる */
function kidProps(kid: Kid, t: number): PersonProps {
  const r = run(t, { from: kid.from, to: kid.x, start: kid.start, end: kid.end, build: 'child', height: kid.height })
  const sitFacing = kid.x > TEACHER_X ? 'left' : 'right'
  if (t < kid.end) return { x: r.x, facing: r.facing, pose: r.pose, lift: r.lift, height: kid.height, build: 'child', y: kid.y, look: kid.look, face: kidFace(kid, t) }
  const sit = mixPose(SQUAT(sitFacing), SEIZA(sitFacing), span(t, kid.end, kid.end + 0.4, easeInOut))
  const raise = kid.key === 'hero' ? span(t, HAND_UP, HAND_UP + 0.35, backOut) : 0
  const base: Limb = { swing: 10, bend: 20 }
  const pose: PersonPose = raise > 0 ? { ...sit, leftArm: mixLimb(base, { swing: 105, bend: 25 }, Math.min(1, raise)) } : sit
  return { x: kid.x, facing: sitFacing, pose, y: kid.y, height: kid.height, build: 'child', look: kid.look, face: kidFace(kid, t) }
}

/** せんせい: 手まねき → こくばん を さして はなす */
function teacherPose(t: number): PersonPose {
  const beckon = during(t, BECKON, BOARD - 0.4, 0.3)
  const point = span(t, BOARD - 0.4, BOARD + 0.3, easeOut)
  const talk = wave(t, 0.9) * 6
  const calling: Limb = { swing: 140 + wave(t, 0.5) * 14, bend: 30 }
  const hang: Limb = { swing: 8, bend: 10 }
  const pointing: Limb = { swing: 78, bend: 14 }
  const rightArm = point > 0 ? mixLimb(hang, pointing, point) : hang
  const leftArm = mixLimb(hang, calling, beckon)
  return { rightArm, leftArm: point > 0 ? { swing: 3 + talk * 0.3, bend: 14 } : leftArm, head: point > 0 ? -4 : 0 }
}

/** たて札 を つるした よこ木 と、はしら */
function Stand({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <Layer scale={grow} origin={[72, 70]}>
      <Bone char={CHAR} n={8} color={PALETTE.bark} width={4} />
      <rect x="95" y="17" width="3.6" height="80" rx="1.2" fill={PALETTE.bark} />
      <Bone char={CHAR} n={7} color={PALETTE.bark} width={4.4} />
      <Blackboard x={57} y={42} width={36} height={26} />
      {/* チョークで かいた「わ」の ず: まんなか が せんせい、まわり が なかま */}
      <g opacity={span(t, BOARD, BOARD + 0.8)} fill="none" stroke={PALETTE.chalk} strokeWidth="0.8" strokeLinecap="round">
        <circle cx="86" cy="55" r="5.4" strokeDasharray="2 2" />
        <circle cx="86" cy="55" r="1.1" fill={PALETTE.chalk} />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={86 + 5.4 * Math.cos((a * Math.PI) / 180)} cy={55 + 5.4 * Math.sin((a * Math.PI) / 180)} r="1" fill={PALETTE.chalk} stroke="none" />
        ))}
      </g>
    </Layer>
  )
}

/** まわりの にぎやかし: 小さな ちょうちょ が わ の 上を とぶ */
function Teacher({ t }: SceneProps) {
  const props = {
    x: TEACHER_X,
    y: GROUND,
    build: 'adult' as const,
    height: TEACHER_HEIGHT,
    facing: 'front' as const,
    look: LOOKS.man,
    face: (t < BOARD - 0.4 ? 'smile' : 'normal') as Face,
    pose: teacherPose(t),
  }
  return <Person {...props} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const hero = KIDS[2]
  const heroProps = kidProps(hero, t)
  const rig = personRig(heroProps)
  const head = rig.world.head
  const teacherIn = span(t, 0.1, 0.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stand t={t} />
        <ByDepth
          items={[
            ...KIDS.map((kid) => {
              const p = kidProps(kid, t)
              return { key: kid.key, z: kid.y, node: <Person {...p} /> }
            }),
            { key: 'teacher', z: GROUND + 0.1, node: <g opacity={teacherIn}><Teacher t={t} /></g> },
          ]}
        />
        <Question x={head[0] + 5} y={head[1] - 9} show={during(t, 3.0, WISE - 0.4, 0.2)} t={t} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, 3.1, WISE - 0.5, 0.2)} />
        <Notice x={head[0] + 4} y={head[1] - 8} r={4} show={during(t, WISE - 0.1, WISE + 0.8, 0.15)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'せんせいが 手まねきを する', sound: 'pop' },
    { at: 0.9, label: 'なかまが はしって きて、わに なって すわる' },
    { at: 3.0, label: 'おくれて きた 子は「なんだろう?」' },
    { at: BOARD, label: 'せんせいが こくばんを さして はなす', sound: 'pop' },
    { at: WISE, label: '子どもは「はっ」と わかって にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '師 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
void mix
void easeOut
