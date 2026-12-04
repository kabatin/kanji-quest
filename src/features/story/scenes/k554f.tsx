/*
 * 問(とい): 子どもが もんの まえで 声を かけて たずねる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … 左の もんばしら と、その うえの 格子まど(2画目 わく、3・4画目 よこぎ)
 *   5〜8画目   … 右の もんばしら と、その うえの 格子まど(5画目 わく、7・8画目 よこぎ)
 *                (6画目の さいごの はね は、はしらの 足もとの かざり)
 *   9〜11画目  … 子の 口から とび出す「声」の ふきだし(口の かたち)
 *
 * ながれ
 *   もんが たつ → 子どもが あるいてくる → もんの うちを のぞいて「だれか いるかな?」とこまる
 *   → すうっと いきを すって「ごめんください!」→ ふきだし(口)が ぽん と ひろがって 家の なかへ とどく
 *   → 家に あかりが ともり、子は にっこり → ほね が ひかって、絵が うすくなり、字「問」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, House, LOOKS, PALETTE, Person, Question, personRig, shade, walk, type PersonPose } from '../sceneFigures'

const CHAR = '問'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.4
/** 「だれか いるかな?」 */
const WONDER = 2.6
/** いきを すう */
const BREATH = 4.0
/** 「ごめんください!」 */
const CALL = 4.7
/** 家に あかりが つく */
const ANSWER = 6.0
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

const GROUND = 97
/** 子の 足もと(こし の x)。もんの 左はしらの すぐ よこ */
const KID_X = 29
const KID_HEIGHT = 44
/** 口の ふきだし(9〜11画目 の 外わく の あたり) */
const BUBBLE = { x: 37.5, y: 56.5, w: 33, h: 23 } as const

const WOOD = PALETTE.bark
const WOOD_LIGHT = '#d9ac7a'

const ROOF = '#5b6b7a'

/** もんの 戸(1まい)。板の すじ と 取っ手 */
function DoorLeaf({ x, y, width, height }: { readonly x: number; readonly y: number; readonly width: number; readonly height: number }) {
  const planks = [1, 2, 3].map((i) => x + (width / 4) * i)
  return (
    <>
      <rect x={x} y={y} width={width} height={height} rx="1.2" fill="#b98457" />
      {planks.map((px) => (
        <path key={px} d={`M${px} ${y + 1} V${y + height}`} stroke="#8c5b3c" strokeWidth="0.7" />
      ))}
      <rect x={x} y={y} width={width} height="2.4" fill="#8c5b3c" />
      <circle cx={x < 50 ? x + width - 2.4 : x + 2.4} cy={y + height * 0.5} r="1.1" fill="#ffd24a" />
    </>
  )
}

/** もん: はしら(1・6画目)と、格子まど(2〜4・5・7・8画目)。下から のびて たつ */
function Gate({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const posts = [1, 6]
  const frames = [2, 5]
  const bars = [3, 4, 7, 8]
  return (
    <Layer scaleX={0.7 + 0.3 * rise} scaleY={rise} origin={[54.5, 98]}>
      <ellipse cx="54.5" cy="98.4" rx="40" ry="2.6" fill="#000000" opacity="0.1" />
      {/* 格子まどの うしろの 板 */}
      <rect x="21" y="15" width="22" height="27" rx="1.5" fill={WOOD_LIGHT} />
      <rect x="66" y="12.5" width="24" height="26" rx="1.5" fill={WOOD_LIGHT} />
      {/* とびら: 板を ならべた 戸。まんなかは あけて、家が 見える */}
      <DoorLeaf x={21.5} y={43} width={21.5} height={53} />
      <DoorLeaf x={67} y={39.5} width={22.5} height={56.5} />
      {posts.map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={5} />
      ))}
      {frames.map((n) => (
        <Bone key={n} char={CHAR} n={n} color={shade(WOOD, 0.1)} width={3} />
      ))}
      {bars.map((n) => (
        <Bone key={n} char={CHAR} n={n} color={shade(WOOD, 0.1)} width={2.2} />
      ))}
      {/* はしらの うえの かわら やね */}
      <path d="M16 13.4 Q30 7 46 12 L46 14.6 L16 16 Z" fill={ROOF} />
      <path d="M62 11 Q78 5.5 93.4 10.6 L93.4 13.2 L62 14 Z" fill={ROOF} />
    </Layer>
  )
}

/** 子の 場所と かっこう。あるく → まよう → いきを すう → よぶ → にっこり */
function kidAt(t: number) {
  const w = walk(t, { from: KID_X - 46, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  const breath = span(t, BREATH, CALL, easeInOut)
  const call = span(t, CALL, CALL + 0.3, easeOut)
  const calling = t >= CALL && t < ANSWER
  const wonder = t >= WONDER && t < BREATH
  // よぶ ときは かたほうの 手を 口の よこへ、いきを すう ときは 上を むいて すこし のけぞる
  const mouthArm = { swing: 95, bend: 120 }
  const idleArm = { swing: 4, bend: 8 }
  const pose: PersonPose =
    t < ARRIVE
      ? w.pose
      : {
          leftArm: calling ? mouthArm : wonder ? { swing: 55, bend: 90 } : idleArm,
          rightArm: idleArm,
          torso: wonder ? 3 : -5 * breath + 9 * call * (1 - span(t, CALL + 0.9, CALL + 1.3)),
          head: wonder ? 5 + wave(t, 1.4) * 5 : -10 * breath * (1 - call),
        }
  const face = t < WALK + 0.05 ? 'normal' : t < ARRIVE ? 'normal' : wonder ? 'worried' : t < CALL ? 'normal' : t < ANSWER ? 'joy' : 'smile'
  return { ...w, y: GROUND, pose, face } as const
}

/** 声の ふきだし。口(9〜11画目)の かたち で ひろがる。しっぽ は 子の 口へ */
function Bubble({ t, mouth }: { readonly t: number; readonly mouth: readonly [number, number] }) {
  const pop = span(t, CALL, CALL + 0.5, backOut)
  if (pop <= 0) return null
  const k = Math.max(0, pop)
  const settle = span(t, ANSWER + 0.2, INK - 0.3, easeInOut)
  const fill = 0.94 - 0.62 * settle
  const { x, y, w, h } = BUBBLE
  return (
    <Layer scale={k} origin={[mouth[0] + 3, mouth[1]]}>
      <path d={`M${mouth[0] + 2.5} ${mouth[1] - 1.5} L${x + 1} ${y + h - 6} L${x + 1} ${y + h - 1.5} Z`} fill="#fffaf0" opacity={fill} />
      <rect x={x} y={y} width={w} height={h} rx="5" fill="#fffaf0" opacity={fill} />
      {[9, 10, 11].map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#f0a43c" width={2.4} />
      ))}
    </Layer>
  )
}

/** 家の なかへ とどく 声の すじ(ふきだし の みぎへ ひろがる) */
function Echo({ t }: SceneProps) {
  const show = during(t, CALL + 0.5, ANSWER + 0.2, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.2" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - CALL + offset) % 1) / 1
        return <path key={offset} d={`M${73 + p * 5} ${62 - p * 1.6} Q${75 + p * 5} ${68} ${73 + p * 5} ${74 + p * 1.6}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** 空を とぶ 小鳥(まっている あいだの にぎやかし) */
function Wanderer({ t }: SceneProps) {
  const p = span(t, 1.2, 5.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={10 + Math.sin(p * 6) * 2.5} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: "child", height: KID_HEIGHT })
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const mouth: readonly [number, number] = [head[0] + headR * 0.95, head[1] + headR * 0.35]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 12]} clouds={[[28, 6, 0.8]]} tufts={[6, 70, 100]} />
        {/* もんの うちがわ: 子が たずねる 家。あかりが ともる と へんじ の しるし */}
        <House x={54.5} y={92} width={30} grow={span(t, 0.2, 0.7)} light={span(t, ANSWER, ANSWER + 0.5)} />
        <Gate t={t} />
        <Wanderer t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={{ ...LOOKS.boy, hat: 'school' }} pack="randoseru" />
          <Question x={head[0] + 1} y={head[1] - headR - 6} show={during(t, WONDER, BREATH - 0.1, 0.2)} t={t} />
        </Layer>
        <Bubble t={t} mouth={mouth} />
        <Echo t={t} />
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
    { at: 0, label: 'もんが たつ', sound: 'pop' },
    { at: WALK, label: '子どもが あるいてくる' },
    { at: WONDER, label: 'もんの まえで「だれか いるかな?」', sound: 'pop' },
    { at: BREATH, label: 'いきを すって…' },
    { at: CALL, label: '「ごめんください!」と 声を かける', sound: 'pop' },
    { at: ANSWER, label: '家に あかりが ともった', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '問 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
