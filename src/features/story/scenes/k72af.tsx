/*
 * 犯(ハン・おかす): いぬが くんくん。つまみぐいの はんにんを みつけた。
 *
 * ほね(画と絵の対応)
 *   ⺨(いぬ) 1〜3画目 … すわった いぬ
 *     1画目(ノ)  … いぬの たれた みみ
 *     2画目(ノ→) … いぬの せなか から むね(おなかの まるみ)
 *     3画目(ノ)  … まえあし
 *   㔾(ひと) 4・5画目 … しゃがんで かくれた ぼく(はんにん)
 *     4画目 … ぼくの あたま と かた(ちぢこまった ところ)
 *     5画目 … ぼくの せなか から おしり、ひざ を かかえた あし
 *   (絵の 人 は 背が 低いので、画と だいたい 同じ むき・ばしょ に なるだけ)
 *
 * ながれ
 *   ぼくが そーっと あるいてきて、つくえの クッキーを つまみぐい → もぐもぐ
 *   → いいにおいが ただよい、いぬが くんくん しながら やってくる
 *   → ぼくが 気づいて「しまった」と しゃがむ → いぬは すわって、ぼくを みつめて「ワン」
 *   → ぼくは あせあせ(はんにん みつかる)→ ほね が ひかって、絵が うすくなり、字「犯」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Desk, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Room, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '犯'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const WALK_END = 2.0
const REACH = 2.2
const BITE = 3.0
const DOG_START = 3.1
const DOG_END = 5.0
const TURN = 4.7
const SQUAT = 5.3
const BARK = 5.9
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
const BOY_X = 76
const BOY_HEIGHT = 44
/** つくえ の 上の めん の たかさ と クッキーの ばしょ */
const TABLE_X = 98
const TABLE_H = 25
const COOKIE: readonly [number, number] = [92, GROUND - TABLE_H - 1.6]

const FUR = '#c98a4b'
const FUR_DARK = '#a8692f'
const CREAM = '#f3d8a8'
const NOSE = '#3a2a22'
const COOKIE_COLOR = '#d9a05b'
const CHIP = '#6b4226'

/** ぼく の ばしょ と かっこう(1人を 1か所 で 描く) */
function boyAt(t: number) {
  const walking = walk(t, { from: 6, to: BOY_X, start: WALK_START, end: WALK_END, build: 'child', height: BOY_HEIGHT, armSwing: 14 })
  const base = { ...walking, y: GROUND, build: 'child', height: BOY_HEIGHT, look: LOOKS.boy } as const
  const head = personRig({ ...base, facing: 'right', pose: {} }).world.head
  const mouth: readonly [number, number] = [head[0] + 4.2, head[1] + 3.4]
  const hang = { swing: 4, bend: 8 }
  // クッキーに 手を のばす → くちへ → もぐもぐ → おろす
  const reach = span(t, REACH, REACH + 0.45, easeInOut)
  const eat = span(t, REACH + 0.6, BITE, easeInOut)
  const down = span(t, 4.1, 4.5, easeInOut)
  const toTable = mixLimb(hang, { to: [COOKIE[0] - 1, COOKIE[1] - 1.5] }, reach)
  const toMouth = mixLimb(toTable, { to: [mouth[0] - 0.5, mouth[1] + 0.5 + wave(t, 0.45) * 0.8 * eat] }, eat)
  const arm = mixLimb(toMouth, hang, down)
  const standing: PersonPose = t < WALK_END ? { ...walking.pose, torso: 4 } : { leftArm: arm, rightArm: hang, torso: 2, head: 2 }
  const squat = span(t, SQUAT, SQUAT + 0.6, easeInOut)
  const pose: PersonPose = t < SQUAT ? standing : mixPose(standing, posture('squat', 'left'), squat)
  const face = t < WALK_END ? 'normal' : t < 4.2 ? 'smile' : t < SQUAT ? 'surprised' : 'worried'
  const turn = t >= TURN ? turnAround(t, TURN, 'right', 'left') : {}
  const props = { ...base, ...turn, pose, face } as const
  return { props, hand: personRig(props).world.arms.left.end }
}

/** クッキー(かじると ちいさく なる) */
function Cookie({ x, y, size }: { readonly x: number; readonly y: number; readonly size: number }) {
  if (size <= 0.02) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle r="3.2" fill={COOKIE_COLOR} />
      <circle cx="-1" cy="-0.8" r="0.55" fill={CHIP} />
      <circle cx="1.1" cy="0.6" r="0.5" fill={CHIP} />
      <circle cx="-0.2" cy="1.5" r="0.45" fill={CHIP} />
    </g>
  )
}

/** つくえ と おさら。クッキーは 手に とるまで おさら の上 */
function Table({ t }: SceneProps) {
  const picked = span(t, REACH + 0.35, REACH + 0.4)
  return (
    <>
      <Desk x={TABLE_X} y={GROUND} width={22} height={TABLE_H} top={2} />
      <ellipse cx={COOKIE[0] + 2} cy={COOKIE[1] + 3} rx="7" ry="1.5" fill="#f4f1ea" />
      <Cookie x={COOKIE[0] + 4.5} y={COOKIE[1] + 1.2} size={0.85} />
      <Cookie x={COOKIE[0] + 7.5} y={COOKIE[1] + 1.4} size={0.85} />
      <Cookie x={COOKIE[0]} y={COOKIE[1]} size={1 - picked} />
    </>
  )
}

/** いぬ の 足 1本(つけね から ま下へ。swing は 前うしろ の ふり) */
function DogLeg({ x, y, length, swing, color }: { readonly x: number; readonly y: number; readonly length: number; readonly swing: number; readonly color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${swing})`}>
      <rect x="-1.8" y="0" width="3.6" height={Math.max(0, length - 1)} rx="1.7" fill={color} />
      <ellipse cx="0.8" cy={Math.max(0, length - 1)} rx="2.7" ry="1.4" fill={color} />
    </g>
  )
}

const DOG_SCALE = 1.6
/** おすわり した ときの いぬ の ばしょ */
const DOG_SIT_X = 9
/** すわる ときの うしろ半身 の まわる じく(こし) */
const HIP: readonly [number, number] = [3, -4]
/** すわった ときの 上体の おこし 角(度) */
const SIT_ANGLE = 62

/**
 * いぬ(よこむき で 右を むく)。ox は うしろあし の ばしょ、ground は 地面。
 * sit 0→1 で よつんばい から おすわり、down 0→1 で はなを 地面へ、mouth で 口を あける。
 */
function Dog({ ox, ground, sit, down, mouth, gait, wag }: { readonly ox: number; readonly ground: number; readonly sit: number; readonly down: number; readonly mouth: number; readonly gait: number; readonly wag: number }) {
  const a = -SIT_ANGLE * sit
  const rad = (a * Math.PI) / 180
  // まえあし の つけね も 上体と いっしょに まわる
  const sx = HIP[0] + (15 - HIP[0]) * Math.cos(rad) - (-9 - HIP[1]) * Math.sin(rad)
  const sy = HIP[1] + (15 - HIP[0]) * Math.sin(rad) + (-9 - HIP[1]) * Math.cos(rad)
  const swing = (1 - sit) * 26
  const hindY = -8.6
  return (
    <g transform={`translate(${ox} ${ground}) scale(${DOG_SCALE})`}>
      {/* むこうがわ の 足 */}
      <DogLeg x={sx - 3} y={sy} length={-sy} swing={Math.sin(gait + Math.PI) * swing} color={FUR_DARK} />
      <DogLeg x={5} y={hindY} length={-hindY} swing={Math.sin(gait) * swing} color={FUR_DARK} />
      <g transform={`rotate(${a} ${HIP[0]} ${HIP[1]})`}>
        <path d={`M-1 -12 Q-6 -13 ${-5 + wag * 2} ${-19 + wag}`} fill="none" stroke={FUR} strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="9" cy="-11" rx="11.5" ry="6.2" fill={FUR} />
        <ellipse cx="11" cy="-7.6" rx="7.5" ry="3.2" fill={CREAM} />
        {/* くび と あたま(おすわり では 上体と ぎゃくに まわして、かおを まえへ) */}
        <g transform={`rotate(${-a * 0.85} 18 -13)`}>
          <g transform={`translate(0 ${down * 4.5}) rotate(${down * 20} 20 -12)`}>
            <ellipse cx="17.5" cy="-12.2" rx="5.2" ry="4.6" fill={FUR} />
            <ellipse cx="22.5" cy="-14" rx="5.4" ry="4.8" fill={FUR} />
            <ellipse cx="27" cy="-12.6" rx="3.9" ry="2.7" fill={CREAM} />
            <ellipse cx="27" cy={-10.2 + mouth * 0.6} rx="2.6" ry={0.15 + mouth * 1.5} fill="#d9606a" />
            <circle cx="30.3" cy="-13.4" r="1.2" fill={NOSE} />
            <circle cx="24" cy="-15.6" r="0.75" fill={NOSE} />
            <ellipse cx="20.3" cy="-12.6" rx="2.3" ry="4.4" fill={FUR_DARK} transform="rotate(14 20.3 -12.6)" />
          </g>
        </g>
      </g>
      {/* おすわり の うしろあし(ふともも と あし) */}
      <g opacity={sit}>
        <ellipse cx="5" cy="-5.6" rx="6.4" ry="5.6" fill={FUR} />
        <ellipse cx="10" cy="-1.3" rx="5.4" ry="1.7" fill={FUR} />
      </g>
      {/* てまえがわ の 足 */}
      <DogLeg x={sx} y={sy} length={-sy} swing={Math.sin(gait) * swing} color={FUR} />
      <g opacity={1 - sit}>
        <DogLeg x={1.5} y={hindY} length={-hindY} swing={Math.sin(gait + Math.PI) * swing} color={FUR} />
      </g>
    </g>
  )
}

/** いぬ の うごき(1か所 で 描く) */
function DogAt({ t }: SceneProps) {
  if (t < DOG_START - 0.2) return null
  const walkP = span(t, DOG_START, DOG_END, easeOut)
  const ox = mix(t, DOG_START, DOG_END, -30, DOG_SIT_X, easeOut)
  const sit = span(t, DOG_END + 0.1, DOG_END + 0.7, easeInOut)
  const down = (1 - span(t, DOG_END - 0.2, DOG_END + 0.5)) * (0.75 + wave(t, 0.5) * 0.25)
  const bark = during(t, BARK, BARK + 1.0, 0.05) > 0 ? Math.abs(wave(t, 0.5)) : 0
  const wag = wave(t, 0.3) * span(t, DOG_END + 0.6, DOG_END + 1.0)
  return <Dog ox={ox} ground={GROUND} sit={sit} down={down} mouth={bark} gait={walkP * 34} wag={wag} />
}

/** いい におい。クッキー から いぬの ほうへ、ゆらゆら ながれる */
function Smell({ t }: SceneProps) {
  const show = during(t, BITE - 0.2, DOG_END + 0.2, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.8} fill="none" stroke="#f0b24a" strokeWidth="0.9" strokeLinecap="round">
      {[0, 0.5].map((offset) => {
        const p = ((t - BITE + offset) % 1) / 1
        const x = 80 - p * 40
        return <path key={offset} d={`M${x} ${60 - p * 6} q-2.4 -2 0 -4 q2.4 -2 0 -4`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** くんくん。はなの まえで ちいさな すじ が ぴくぴく */
function Sniff({ t }: SceneProps) {
  const show = during(t, DOG_START + 0.4, DOG_END, 0.2)
  if (show <= 0) return null
  const ox = mix(t, DOG_START, DOG_END, -30, DOG_SIT_X, easeOut)
  const x = ox + 33 * DOG_SCALE
  return (
    <g opacity={show} stroke="#7a5a3a" strokeWidth="0.7" strokeLinecap="round" fill="none">
      <path d={`M${x + 1} ${GROUND - 16 - wave(t, 0.3)} l3 -2`} />
      <path d={`M${x + 2} ${GROUND - 12} l3.6 0`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const boy = boyAt(t)
  const rig = personRig(boy.props)
  const head = rig.world.head
  const bite = span(t, REACH + 0.6, 4.2)
  const inHand = t >= REACH + 0.35 && t < 4.2
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={72} />
        <Table t={t} />
        <Smell t={t} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.2)}>
          <Person {...boy.props} />
          {inHand ? <Cookie x={boy.hand[0] + 0.5} y={boy.hand[1]} size={Math.max(0, 1 - bite * 0.95)} /> : null}
          <Notice x={head[0] - 2} y={head[1] - 10} r={4} show={during(t, TURN - 0.1, SQUAT + 0.3, 0.1)} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, SQUAT + 0.3, INK - 0.2, 0.3)} />
        </Layer>
        <DogAt t={t} />
        <Sniff t={t} />
        <Notice x={DOG_SIT_X + 12} y={GROUND - 62} r={4} show={during(t, BARK, BARK + 0.9, 0.1)} />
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
    { at: 0, label: 'ぼくが そーっと やってくる', sound: 'pop' },
    { at: REACH, label: 'クッキーを つまみぐい' },
    { at: DOG_START, label: 'いい におい。いぬが くんくん', sound: 'pop' },
    { at: SQUAT, label: 'しまった! と しゃがむ' },
    { at: BARK, label: 'はんにん みっけ! ワン', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '犯 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
