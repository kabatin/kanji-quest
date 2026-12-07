/*
 * 利(りえき・べんり): おばあちゃんが、よく きれる かまで いねを さくっと かる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … いねの ほ(おもたくて たれた 金色の ほ)
 *   2画目(一)  … いねの 長い 葉
 *   3画目(丨)  … いねの くき
 *   4・5画目   … したの 葉
 *   6画目(丨)  … かりとった いねを たかく もちあげた たば(かたな の 部分の ひとつ)
 *   7画目(亅)  … おばあちゃんの からだ(かまを もつ人。ほぼ この 線の あたり)
 *
 * ながれ
 *   いねが そだつ → おばあちゃんが かまを もって あるいてくる
 *   → 左手で いねを つかんで、かまを ふり上げ「さくっ」と かる
 *   → かりとった いねを もちあげて にっこり(よく きれて べんり!)
 *   → ほね が ひかって、絵が うすくなり、字「利」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '利'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
/** かまを ふり下ろして かる しゅんかん */
const CUT = 3.6
/** かった いねを もちあげきる */
const HOLD = 4.7
const INK = 6.3
const DONE = 9.4
const DURATION = 10.2

const GROUND = 96
/** おばあちゃんの こし の x(7画目の あたり) */
const GRANDMA_X = 84
const GRANDMA_HEIGHT = 54
/** かる いね の x(6画目の あたり)・かる 高さ・つかむ 高さ */
const CROP_X = 68
const CUT_Y = 88
const GRIP_Y = 62
const CROP_TOP = 30
/** もちあげる 高さ */
const LIFT = 12

const GOLD = '#e3b448'
const GOLD_DARK = '#c28f2c'
const STEM = '#7fbf5a'

/** 1ぽん の いね。くき・葉・たれた ほ(Bone を つかわない 側の いね) */
function Plant({ x, top, base, sway = 0, ear = 1 }: { readonly x: number; readonly top: number; readonly base: number; readonly sway?: number; readonly ear?: number }) {
  const mid = base - (base - top) * 0.45
  return (
    <Layer rotate={sway} origin={[x, base]}>
      <path d={`M${x} ${base} L${x} ${top}`} stroke={STEM} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d={`M${x} ${mid} Q${x + 9} ${mid - 9} ${x + 17} ${mid + 3}`} stroke={PALETTE.leaf} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d={`M${x} ${mid + 8} Q${x - 9} ${mid} ${x - 15} ${mid + 14}`} stroke={PALETTE.leaf} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <g opacity={ear}>
        <path d={`M${x} ${top + 1} Q${x - 7} ${top - 6} ${x - 14} ${top + 10}`} stroke={GOLD} strokeWidth="4.2" strokeLinecap="round" fill="none" />
        <path d={`M${x - 3} ${top - 2} l-1.5 3 M${x - 8} ${top} l-1.6 3 M${x - 11} ${top + 5} l-1 3`} stroke={GOLD_DARK} strokeWidth="0.8" strokeLinecap="round" />
      </g>
    </Layer>
  )
}

/** 字の 画に あたる、おおきな いね(Bone で 描く) */
function BoneRice({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <Layer scaleX={0.7 + 0.3 * grow} scaleY={grow} origin={[37.6, GROUND]} rotate={sway}>
      <Bone char={CHAR} n={3} color={STEM} width={2.8} />
      {[2, 4, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.leaf} width={2.4} />
      ))}
      <Bone char={CHAR} n={1} color={GOLD} width={4.4} />
    </Layer>
  )
}

/** かまの かたち(手の 位置が 0,0。柄は うしろ、刃は まえ(左)に のびる) */
function Sickle({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x="-1" y="-1.3" width="8" height="2.6" rx="1.2" fill="#8c5b3c" />
      <path d="M-0.5 -1.2 L-7 -1.2 Q-17 -3 -17.5 6 Q-13 1.4 -7 1.4 L-0.5 1.4 Z" fill="#c9d3dc" />
      <path d="M-7 -1.2 Q-17 -3 -17.5 6 Q-16 1 -7 -0.2 Z" fill="#8fa2b2" />
    </g>
  )
}

/** おばあちゃん の 場所と かっこう */
function grandmaProps(t: number): Placement & { readonly face: Expression; readonly pose: PersonPose } {
  const walking = walk(t, { from: 128, to: GRANDMA_X, start: WALK, end: ARRIVE, build: 'elder', height: GRANDMA_HEIGHT, armSwing: 14 })
  const reach = span(t, ARRIVE, ARRIVE + 0.5, easeInOut)
  const slash = span(t, CUT - 0.28, CUT, easeOut)
  const back = span(t, CUT + 0.25, CUT + 0.9, easeInOut)
  const lift = span(t, CUT + 0.15, HOLD, easeInOut)
  const hang = { swing: 4, bend: 10 }
  // かまを もつ うで: かまえる → ふり上げる → かる → たらす
  const raised = mixLimb(mixLimb(hang, { to: [82, 77] }, reach), { to: [80, 87] }, slash)
  const right = mixLimb(raised, hang, back)
  // いねを つかむ うで: つかむ → いっしょに もちあげる
  const grip = mixLimb(mixLimb(hang, { to: [CROP_X + 1, GRIP_Y] }, reach), { to: [CROP_X + 1, GRIP_Y - LIFT] }, lift)
  const bow = Math.sin(slash * Math.PI) * 6
  const pose: PersonPose = t < ARRIVE ? walking.pose : { rightArm: right, leftArm: grip, torso: 4 + bow, head: 2 }
  const face: Expression = t < CUT ? 'normal' : t < HOLD - 0.4 ? 'surprised' : 'joy'
  return { ...walking, y: GROUND, pose, face }
}

function Crop({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.9, backOut)
  const sway = wave(t, 3.4) * 1.1
  const cutDone = t >= CUT
  const lift = span(t, CUT + 0.15, HOLD, easeInOut) * LIFT
  const tilt = mix(t, CUT, CUT + 0.5, 0, -3, easeOut)
  return (
    <>
      {/* うしろの いね(まだ からない) */}
      <Layer scaleY={grow} origin={[0, GROUND]}>
        <Plant x={104} top={46} base={GROUND} sway={-sway} />
      </Layer>
      <Layer scaleY={grow} origin={[CROP_X, GROUND]}>
        {cutDone ? (
          <>
            {/* きりかぶ */}
            <path d={`M${CROP_X} ${GROUND} L${CROP_X} ${CUT_Y}`} stroke="#9ccf74" strokeWidth="2.6" strokeLinecap="round" />
            <Layer y={-lift} rotate={tilt} origin={[CROP_X, GRIP_Y]}>
              <Plant x={CROP_X} top={CROP_TOP} base={CUT_Y} />
            </Layer>
          </>
        ) : (
          <Plant x={CROP_X} top={CROP_TOP} base={GROUND} sway={sway} />
        )}
      </Layer>
    </>
  )
}

/** さくっ! かった しゅんかん の ひかる すじ */
function CutFlash({ t }: { readonly t: number }) {
  const show = during(t, CUT - 0.02, CUT + 0.35, 0.08)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round">
      <path d={`M${CROP_X - 5} ${CUT_Y - 6} l-3 -3 M${CROP_X + 4} ${CUT_Y - 7} l2 -4 M${CROP_X - 7} ${CUT_Y + 1} l-4 0`} />
    </g>
  )
}

/** にっこり の とき、小鳥が 空を とぶ */
function FlyingBird({ t }: SceneProps) {
  const p = span(t, 1.5, 6.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={125 - p * 150} y={14 + Math.sin(p * 6) * 3} t={t} flying size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const person = grandmaProps(t)
  const rig = personRig({ ...person, build: "elder", height: GRANDMA_HEIGHT } as Parameters<typeof personRig>[0])
  const [hx, hy] = rig.world.arms.right.end
  const head = rig.world.head
  // かまの むき: かまえで 上へ、かる とき ほぼ よこ、おわって 下へ
  const angle = mix(t, ARRIVE, ARRIVE + 0.5, 70, -35, easeInOut) + 45 * span(t, CUT - 0.28, CUT, easeOut) + 45 * span(t, CUT + 0.25, CUT + 0.9, easeInOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <BoneRice t={t} />
        <Crop t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} build="elder" height={GRANDMA_HEIGHT} look={LOOKS.grandma} />
          {t >= ARRIVE && <Sickle x={hx} y={hy} angle={angle} />}
        </Layer>
        <CutFlash t={t} />
        <Hearts t={t} x={head[0] - 4} y={head[1] - 9} show={during(t, HOLD, INK + 0.2, 0.25)} />
        <FlyingBird t={t} />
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
    { at: 0, label: 'いねが そだつ', sound: 'pop' },
    { at: WALK, label: 'おばあちゃんが かまを もって あるいてくる' },
    { at: CUT, label: 'さくっと かる', sound: 'pop' },
    { at: HOLD, label: 'よく きれて べんり!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '利 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
