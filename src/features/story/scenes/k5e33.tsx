/*
 * 帳(ちょう): ながい ぬの を たらして へや を しきる。まぶしくて ねむれない 子の ために、おとなが まどに ぬの を おろす。
 *
 * ほね(画と絵の対応)
 *   1・2画目(巾の 左・かこみ) … まど の ぬの(カーテン)の 左はし と、よこ・みぎ の ふち
 *   3画目(丨)                … ぬの を つるす ひも(まん中の すじ)の あたり
 *   4〜7画目(長の うえ)      … 子の あたま の ほう(ひかり の すじ・まくら の あたり)
 *   8画目(一)                … 子が ねている ふとん の ながい よこ
 *   9〜11画目                … ふとん の 下 の ゆか・ひろがる ひかり(だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   へや が できる。まど から ひかり が さして、ふとん の 子が まぶしくて ねむれない
 *   → おとなが あるいてきて、子の ようす に 気づく
 *   → ひも を ひいて、ながい ぬの を まど に たらす(ひかり が さえぎられる)
 *   → 子は やすらかに ねむり、おとな は にっこり。ほね が ひかって 字「帳」に なる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、ねる のは lieDown。
 * カーテン・ひも・ひかり・ふとん は この場面で 描く(1回きりの もの)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, LOOKS, mixLimb, PALETTE, Person, personRig, lieDown, Room, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '帳'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const TURN = 2.7
const PULL = 3.1
const REST = 5.0
const INK = 6.4
const DONE = 9.8
const DURATION = 10.6

const GROUND = 96
const FLOOR_LINE = 84
const ADULT_X = 49
const ADULT_HEIGHT = 56

/** まど(ひかり の でどころ)と カーテン */
const WINDOW: readonly [number, number, number, number] = [14, 32, 22, 30]
const ROD_Y = 17
const CURT_X = 10.5
const CURT_W = 28
const CURT_BOTTOM = 66
/** ひも(カーテン の みぎ はし) */
const CORD_X = 41.5
const CORD_HAND_Y = 63
const PULL_LEN = 7

const SUN_BEAM = '#fff3b0'
const FUTON = '#9fc7ea'
const FUTON_DARK = '#7fa9d1'
const BLANKET = '#f3a9a0'
const CURTAIN = '#8fb8e8'
const CURTAIN_DARK = '#6f9fd8'

/** ひも を ひく ながさ(0〜1)。ひも を ひくと、ぬの が おりる */
const pullAmount = (t: number): number => span(t, PULL, PULL + 1.5, easeInOut)

/** まど から ゆか へ さす ひかり。ぬの が おりると きえる */
function SunBeam({ t }: SceneProps) {
  const strength = span(t, 0.5, 1.0) * (1 - span(t, PULL + 0.3, PULL + 1.5))
  if (strength <= 0) return null
  const [wx, wy, ww, wh] = WINDOW
  const motes: readonly (readonly [number, number])[] = [[0.2, 0.3], [0.45, 0.6], [0.7, 0.2], [0.6, 0.85]]
  return (
    <g opacity={strength}>
      <path d={`M${wx + ww} ${wy} L${wx + ww + 18} ${wy} L104 ${GROUND - 4} L68 ${GROUND - 4} Z`} fill={SUN_BEAM} opacity={0.42} />
      <path d={`M${wx + ww} ${wy + wh} L${wx + ww + 6} ${wy + wh} L90 ${GROUND - 4} L68 ${GROUND - 4} Z`} fill="#ffffff" opacity={0.18} />
      {/* ひかり の なか を ふわふわ とぶ ほこり */}
      {motes.map(([a, b], i) => (
        <circle key={i} cx={52 + a * 30 + wave(t + i, 2.6) * 1.6} cy={wy + 8 + b * 44 + wave(t + i * 0.7, 3.2) * 1.4} r="0.7" fill="#ffffff" opacity={0.8} />
      ))}
    </g>
  )
}

/** まど の ぬの。うえの さお から ながい ぬの が おりてくる */
function CurtainCloth({ t }: SceneProps) {
  const pull = pullAmount(t)
  const rod = span(t, 0.5, 0.9, backOut)
  const length = CURT_BOTTOM - ROD_Y
  // まきあげた ぬの(さお の 下に のこる ふくらみ)
  const roll = 3.2 * (1 - pull * 0.6)
  const drop = pull * (length - 3)
  const folds = [0.2, 0.4, 0.6, 0.8]
  return (
    <g>
      <Layer opacity={rod} scaleX={rod} origin={[CURT_X + CURT_W / 2, ROD_Y]}>
        <rect x={CURT_X - 2.5} y={ROD_Y - 1.4} width={CURT_W + 5} height="2.4" rx="1.1" fill={PALETTE.furnitureDark} />
        <circle cx={CURT_X - 2.8} cy={ROD_Y - 0.2} r="1.5" fill={PALETTE.furniture} />
        <circle cx={CURT_X + CURT_W + 2.8} cy={ROD_Y - 0.2} r="1.5" fill={PALETTE.furniture} />
      </Layer>
      <rect x={CURT_X} y={ROD_Y + 0.8} width={CURT_W} height={rod * Math.max(0, roll + drop)} rx="1" fill={CURTAIN} />
      {pull > 0.02 && folds.map((f) => (
        <path key={f} d={`M${CURT_X + CURT_W * f} ${ROD_Y + 1.6} V${ROD_Y + roll + drop - 0.6}`} stroke={CURTAIN_DARK} strokeWidth="0.9" strokeLinecap="round" />
      ))}
      {/* したの ふち の かげ */}
      {pull > 0.02 && <rect x={CURT_X} y={ROD_Y + roll + drop - 1.6} width={CURT_W} height="2" rx="0.9" fill={CURTAIN_DARK} />}
      {/* まきあげた ぬの の ひも(ひく と ひもが のびる) */}
      <g opacity={rod}>
        <path d={`M${CORD_X} ${ROD_Y + 1} V${CORD_HAND_Y + pull * PULL_LEN}`} stroke="#d8c08a" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx={CORD_X} cy={CORD_HAND_Y + pull * PULL_LEN + 1} r="1.2" fill="#d8c08a" />
      </g>
    </g>
  )
}

/** ふとん と まくら と かけぶとん。子は ふとん の 上に あおむけ */
const FUTON_X = 52
const FUTON_W = 54

function FutonBase() {
  return (
    <>
      <ellipse cx={FUTON_X + FUTON_W / 2} cy={GROUND + 0.6} rx={FUTON_W / 2 + 2} ry="2" fill="#000000" opacity={0.1} />
      <rect x={FUTON_X} y={GROUND - 5} width={FUTON_W} height="6" rx="2.2" fill={FUTON} />
      <rect x={FUTON_X} y={GROUND - 1.6} width={FUTON_W} height="2.6" rx="1.2" fill={FUTON_DARK} />
      <ellipse cx={FUTON_X + 8} cy={GROUND - 6.6} rx="7.5" ry="3.2" fill="#ffffff" />
    </>
  )
}

/** かけぶとん(子の おなか から 下に かかる) */
function Blanket() {
  return (
    <>
      <path d={`M${FUTON_X + 20} ${GROUND - 8} Q${FUTON_X + 32} ${GROUND - 9.4} ${FUTON_X + FUTON_W - 1} ${GROUND - 6.4} L${FUTON_X + FUTON_W - 1} ${GROUND - 0.6} L${FUTON_X + 20} ${GROUND - 0.6} Z`} fill={BLANKET} />
      <path d={`M${FUTON_X + 20} ${GROUND - 3} H${FUTON_X + FUTON_W - 1}`} stroke="#e08c84" strokeWidth="0.9" />
    </>
  )
}

/** ねている 子。まぶしい うちは ぎゅっと 目を つぶり、ぬの が おりると やすらかに ねむる */
function kidAt(t: number): PersonProps {
  const bed = lieDown({ x: FUTON_X + 30, y: GROUND - 3, headTo: 'left', build: 'child', height: 44 })
  const comfy = t >= REST - 0.6
  const breath = comfy ? wave(t - REST, 2.2) : 0
  return {
    ...bed,
    look: LOOKS.boy,
    face: comfy ? 'closed' : 'strain',
    pose: { ...bed.pose, rightArm: mixLimb(bed.pose?.rightArm ?? { swing: 6, bend: 6 }, { swing: 6, bend: 6 }, 0) },
    // まぶしい あいだ は もぞもぞ、ねむると おちつく
    lift: (bed.lift ?? 0) + (comfy ? breath * 0.25 : Math.max(0, wave(t, 0.7)) * 0.3),
  }
}

/** おとな の 場所と かっこう。あるいてくる → ふりむいて ひもを ひく → こちらを むいて にっこり */
function adultAt(t: number): PersonProps {
  const walking = walk(t, { from: -22, to: ADULT_X, start: ARRIVE, end: TURN - 0.1, build: 'adult', height: ADULT_HEIGHT, armSwing: 18 })
  // ひも の ほう(左)を むく → ねむった 子 の ほう(右)を むく
  const faceCord = turnAround(t, TURN, 'right', 'left')
  const faceKid = turnAround(t, REST + 0.2, 'left', 'right')
  const turn = t < REST + 0.2 ? faceCord : faceKid
  const pull = pullAmount(t)
  const hang = { swing: 4, bend: 10 }
  const reach = mixLimb(hang, { to: [CORD_X, CORD_HAND_Y - 3] }, span(t, TURN + 0.1, PULL, easeOut))
  const pulling = mixLimb(reach, { to: [CORD_X, CORD_HAND_Y + pull * PULL_LEN] }, pull > 0 ? 1 : 0)
  const release = mixLimb(pulling, hang, span(t, PULL + 1.7, PULL + 2.2, easeInOut))
  const stopped = t >= TURN
  const pose = stopped ? { rightArm: release, leftArm: hang, torso: 3, head: t < PULL ? 4 : 0 } : { ...walking.pose, torso: 4, head: 6 }
  return {
    ...walking,
    ...(stopped ? turn : {}),
    y: GROUND,
    look: LOOKS.woman,
    face: t < PULL ? 'worried' : t < REST ? 'normal' : 'smile',
    pose,
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.1),
  }
}

/** ねむった 子 の「ぐうぐう」。あたま の 上 から 左上へ のぼる */
function Snore({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, REST - 0.2, INK + 0.4, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t - REST + offset + 1.8) % 1.8) / 1.8
        return (
          <text key={offset} x={x + p * 6 + Math.sin(p * 7) * 1.2} y={y - p * 12} fontSize={4 + i * 1.3 + p * 2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

/** まど の 外 を とぶ 小鳥(ぬの が おりる ところ で まど の むこう から ちらっと) */
function WindowBird({ t }: SceneProps) {
  const p = span(t, 1.4, 3.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={4 + p * 26} y={44 - Math.sin(p * Math.PI) * 6} t={t} flying facing="right" size={0.7} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const adult = adultAt(t)
  const kidHead = personRig(kid).world.head
    const roomPop = span(t, 0, 0.5)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={roomPop}>
          <Room floor={FLOOR_LINE} window={WINDOW} />
        </Layer>
        <WindowBird t={t} />
        <CurtainCloth t={t} />
        <SunBeam t={t} />
        <Layer opacity={span(t, 0.5, 0.9)}>
          <FutonBase />
          <Person {...kid} />
          <Blanket />
        </Layer>
        <Snore t={t} x={kidHead[0] - 4} y={kidHead[1] - 6} />
        <Person {...adult} />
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
    { at: 0, label: 'へや が できる。まど から ひかり が さす', sound: 'pop' },
    { at: ARRIVE, label: 'おとなが あるいてきて、まぶしがる 子に 気づく' },
    { at: PULL, label: 'ひもを ひいて、ながい ぬの を たらす', sound: 'pop' },
    { at: REST, label: 'ひかり が きえて、子は ぐっすり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '帳 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
