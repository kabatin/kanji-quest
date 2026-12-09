/*
 * 呼(よぶ): 口に 手を あてて、おーいと 友だちを よぶ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(口) … 友だちの いえの まど わく(友だちが そこから かおを出す)
 *   4画目(ノ)       … 「おーい」の こえ。いえの まどへ むかって とんでいく
 *   5・6画目        … こえの いきおい(あたまの まわりに ぱっと ひろがる)
 *   7画目(一)       … 口に あてた 手と うで(よこに のびる)
 *   8画目(亅)       … よぶ 子の からだ(あたま から あし まで)
 *
 * ながれ
 *   子が 友だちの いえの まえに 来る → まどは カーテンが しまって いない。こまった
 *   → りょうてを 口に あてて、大きく いきを すって「おーい!」(こえが まどへ とぶ)
 *   → カーテンが あいて、友だちが かおを出して 手を ふる → 子も うれしくて ぴょんぴょん
 *   → ほね が ひかって、絵が うすくなり、字「呼」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '呼'

/** くぎり の時間(秒) */
const ARRIVE = 1.5
/** いきを すって、手を 口に あてる */
const CUP = 2.6
/** 「おーい」 */
const CALL = 3.5
/** 友だちが かおを出す */
const FRIEND = 4.5
const INK = 6.6
const DONE = 9.6
const DURATION = 10.2

const GROUND = 96
/** よぶ子の こし の x。からだ が 8画目に のる */
const KID_X = 68
const KID_HEIGHT = 44
const VOICE = '#f0a43c'

/** まど の なか(口の 画の 内がわ) */
const WIN = { x: 16.5, y: 37.8, w: 19.5, h: 16 } as const

/** いえ の うしろ がわ: やね と、まど の 内がわ(へや の かべ) */
function HouseBack() {
  return (
    <>
      <path d="M2 31 L26 12 L50 31 Z" fill="#c9604a" />
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="#fdf1d6" />
    </>
  )
}

/** いえ の かべ。まど の ところ だけ あなが あく ので、友だちは まど の 中 だけ 見える(体は へやの なか) */
function HouseFront() {
  const hole = `M${WIN.x} ${WIN.y} h${WIN.w} v${WIN.h} h${-WIN.w} Z`
  return (
    <>
      <path d={`M6 30 h40 v67 h-40 Z ${hole}`} fillRule="evenodd" fill="#fbe3bd" />
      <rect x="6" y="30" width="40" height="3" fill="#e6c595" />
      {/* まど の わく */}
      <path d={`M${WIN.x - 2} ${WIN.y - 2} h${WIN.w + 4} v${WIN.h + 4} h${-WIN.w - 4} Z ${hole}`} fillRule="evenodd" fill="#a9754d" />
      {/* げんかん と したの まど */}
      <rect x="29" y="74" width="12" height="23" rx="1.5" fill="#8c5b3c" />
      <circle cx="38" cy="86" r="0.9" fill="#ffd24a" />
      <rect x="11" y="72" width="12" height="11" rx="1.2" fill="#9fd4f3" />
      <path d="M17 72 v11 M11 77.5 h12" stroke="#fbe3bd" strokeWidth="1" />
    </>
  )
}

/** まど から かおを出す 友だち。からだ は へやの 中(かべ が かくす) */
function FriendInWindow({ t }: SceneProps) {
  const up = span(t, FRIEND + 0.1, FRIEND + 0.7, backOut)
  const wave1 = mixLimb({ swing: 6, bend: 6 }, { swing: 125, bend: 40 + wave(t, 0.5) * 18 }, span(t, FRIEND + 0.7, FRIEND + 1.0))
  return (
    <Person
      x={WIN.x + WIN.w / 2}
      y={79 + (1 - Math.min(1, up)) * 20}
      facing="front"
      build="child"
      height={38}
      look={{ ...LOOKS.boy, top: CLOTHES.green.top }}
      face={t < FRIEND + 0.7 ? 'surprised' : 'joy'}
      pose={{ leftArm: wave1, rightArm: { swing: 8, bend: 6 } }}
    />
  )
}

/** カーテン。はじめ は しまって いて、友だちが 出る ときに 両がわへ よる */
function Curtain({ t }: SceneProps) {
  const open = span(t, FRIEND - 0.3, FRIEND + 0.3, easeInOut)
  const half = (WIN.w / 2) * (1 - open * 0.78)
  return (
    <g>
      <rect x={WIN.x} y={WIN.y} width={half} height={WIN.h} fill="#f29bb0" />
      <rect x={WIN.x + WIN.w - half} y={WIN.y} width={half} height={WIN.h} fill="#f29bb0" />
      <path d={`M${WIN.x + half * 0.5} ${WIN.y} v${WIN.h} M${WIN.x + WIN.w - half * 0.5} ${WIN.y} v${WIN.h}`} stroke="#e07f99" strokeWidth="0.8" />
    </g>
  )
}

/** よぶ子 の 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: 112, to: KID_X, start: 0.3, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const base = { ...walking, y: GROUND, facing: 'left' as const }
  const cup = span(t, CUP, CUP + 0.5, easeInOut)
  const shout = during(t, CALL, CALL + 0.7, 0.1)
  // 口の まえ(あたまの 場所)を 手の ゴールにする
  const head = personRig({ ...base, pose: {} }).world.head
  const mouth: readonly [number, number] = [head[0] - 3.6, head[1] + 3]
  const happy = t > FRIEND + 0.4
  const hop = happy ? Math.abs(wave(t - FRIEND, 0.55)) * 2.2 * during(t, FRIEND + 0.4, INK - 0.2, 0.15) : 0
  const idle = { swing: 4, bend: 6 }
  const pose: PersonPose =
    t < ARRIVE
      ? { ...walking.pose }
      : {
          rightArm: mixLimb(idle, { to: [mouth[0] - 0.5, mouth[1] + 0.6] }, cup),
          leftArm: mixLimb(idle, { to: [mouth[0] + 1.4, mouth[1] + 1.4] }, cup),
          torso: cup * -3 - shout * 3,
          head: t < CUP ? 6 : -6 * cup,
        }
  const face: Expression = t < CUP ? 'worried' : t < FRIEND ? (shout > 0.5 ? 'strain' : 'normal') : 'joy'
  return { ...base, pose, face, lift: hop, mouth }
}

/** 「おーい」の こえ: 4画目に そって まどへ とぶ。5・6画目は あたまの まわりの いきおい */
function Voice({ t }: SceneProps) {
  const fly = span(t, CALL, CALL + 0.9, easeOut)
  const fade = 1 - span(t, FRIEND + 0.1, FRIEND + 0.6)
  if (fly <= 0 || fade <= 0) return null
  const burst = span(t, CALL, CALL + 0.35, backOut)
  return (
    <g opacity={fade}>
      <Bone char={CHAR} n={4} color={VOICE} width={2.4} to={fly} />
      <Layer opacity={during(t, CALL, FRIEND, 0.15)} scale={0.6 + 0.4 * burst} origin={[68, 40]}>
        <Bone char={CHAR} n={5} color={VOICE} width={2.2} />
        <Bone char={CHAR} n={6} color={VOICE} width={2.2} />
      </Layer>
    </g>
  )
}

/** いえの まえに ちょこんと ある 小さな 花 と ちょうちょ で にぎやかし */
function Garden() {
  const fl = (x: number, c: string) => (
    <g key={x}>
      <path d={`M${x} 97 v-4`} stroke={PALETTE.leafDark} strokeWidth="0.9" />
      <circle cx={x} cy="91.6" r="1.8" fill={c} />
      <circle cx={x} cy="91.6" r="0.7" fill="#ffd24a" />
    </g>
  )
  return <>{[9, 25, 46].map((x, i) => fl(x, i === 1 ? '#ff9ec0' : '#ffffff'))}</>
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const { mouth, ...person } = kid
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <HouseBack />
        <FriendInWindow t={t} />
        <HouseFront />
        <Curtain t={t} />
        <Garden />
        <Person {...person} look={{ ...LOOKS.girl }} />
        <Sweat t={t} x={mouth[0] + 9} y={mouth[1] - 9} show={during(t, ARRIVE, CUP, 0.2)} />
        <Voice t={t} />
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
    { at: 0, label: '友だちの いえの まえ', sound: 'pop' },
    { at: ARRIVE, label: 'まどが しまって いて こまった' },
    { at: CUP, label: '口に 手を あてて いきを すう' },
    { at: CALL, label: '「おーい!」と よぶ', sound: 'pop' },
    { at: FRIEND, label: '友だちが かおを出して 手を ふる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '呼 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
