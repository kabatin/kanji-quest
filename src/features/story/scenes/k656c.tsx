/*
 * 敬(うやまう): けいろうの ひ。おばあちゃんの まえで かしこまって、かたを とんとん。
 *
 * ほね(画と絵の対応)
 *   苟(1〜8画目) … 左がわ。ざぶとん に 正座した おばあちゃん(あたま の おだんご から ひざ まで)
 *   攵(9〜12画目) … 右がわ。おばあちゃんの よこに かしこまった 子が、うで を のばして かた を とんとん たたく
 *                    (9画目 = 子の せなか、10画目 = うで、11・12画目 = 子の ひざ から あし)
 *   ※ 子の うで の 長さは かえない ので、手 は 字の 画 に だいたい 重なる だけ。
 *
 * ながれ
 *   へやで、おばあちゃんは かたが こって ふぅ と ためいき
 *   → 子が あるいてきて、よこに 正座 → ぺこりと おじぎ(かしこまる)
 *   → 「かたを とんとん」と たたく → おばあちゃん にっこり、ハート
 *   → ほね が ひかって、絵が うすくなり、字「敬」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, mixPose, Person, personRig, posture, Room, Sigh, Tatami, walk, type Placement, type PersonPose } from '../sceneFigures'

const CHAR = '敬'

/** くぎり の時間(秒) */
const ENTER = 0.9
const ARRIVE = 2.5
/** 正座 に なる */
const SIT = 2.7
/** おじぎ(かしこまる) */
const BOW = 3.5
const RISE = 4.5
/** とんとん */
const TAP = 4.8
const TAP_END = 7.0
const INK = 7.4
const DONE = 10.6
const DURATION = 11.2

/** たたみ の 上 の 足もと(ざぶとん の 上は すこし たかい) */
const FLOOR = 92
const CUSHION = 2.4
const GRAN_X = 30
const KID_X = 56
const KID_HEIGHT = 44
const GRAN_HEIGHT = 54

/** おばあちゃん: まえむき の 正座。ためいき → にっこり */
function granPlace(t: number): Placement & { readonly face: 'worried' | 'smile' | 'joy' } {
  const happy = t >= TAP + 0.7
  const sore = 1 - span(t, TAP, TAP + 0.8)
  return {
    x: GRAN_X,
    y: FLOOR - CUSHION,
    facing: 'front',
    height: GRAN_HEIGHT,
    pose: { ...posture('seiza', 'front'), head: 6 * sore - wave(t, 2.4) * 1.2 * sore, torso: 0 },
    face: t < TAP ? 'worried' : happy ? (t > TAP + 1.8 ? 'joy' : 'smile') : 'worried',
  }
}

/** 子: あるいてきて、おばあちゃんの よこに 正座。おじぎの あと、かたを とんとん */
function kidPlace(t: number, shoulder: readonly [number, number]): Placement & { readonly face: 'normal' | 'smile' | 'joy' } {
  const w = walk(t, { from: 128, to: KID_X, start: ENTER, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  if (t < SIT) return { ...w, y: FLOOR, face: 'normal' }
  const sit = span(t, SIT, SIT + 0.6, easeInOut)
  const bow = span(t, BOW, BOW + 0.6, easeInOut) * (1 - span(t, RISE, RISE + 0.5, easeInOut))
  const seiza = posture('seiza', 'left')
  const base = mixPose({}, seiza, sit)
  // おじぎ: 上体を まえへ(正座の まま)
  const hands = { swing: 30, bend: 50 }
  const tapping = span(t, TAP - 0.3, TAP, easeOut) * (1 - span(t, TAP_END, TAP_END + 0.4))
  // とんとん: 手が かたの 上で はずむ(とんっ とんっ)
  const hit = Math.abs(wave(t - TAP, 0.5)) * 2.6
  const target: readonly [number, number] = [shoulder[0] + 1, shoulder[1] - 2 + hit]
  const rightArm = mixLimb(hands, { to: target }, tapping)
  const pose: PersonPose = { ...base, torso: bow * 18 + tapping * 6, head: bow * 8, rightArm, leftArm: { swing: 30, bend: 50 } }
  return { x: KID_X, y: FLOOR, facing: 'left', height: KID_HEIGHT, pose, face: t >= TAP ? 'smile' : 'normal' }
}

/** ざぶとん(おばあちゃん の おしり の した) */
function Cushion({ x }: { readonly x: number }) {
  return (
    <g>
      <rect x={x - 12} y={FLOOR - CUSHION - 0.4} width="24" height={CUSHION + 1.6} rx="1.8" fill="#d9697f" />
      <rect x={x - 12} y={FLOOR - CUSHION - 0.4} width="24" height="1" rx="0.5" fill="#ee8a9c" />
    </g>
  )
}

/** まど の そと の 小鳥…は 出さず、おちゃ を ひとつ(おばあちゃん の よこ) */
function TeaCup({ x, t }: { readonly x: number; readonly t: number }) {
  const steam = wave(t, 1.6)
  return (
    <g>
      <rect x={x - 3.2} y={FLOOR - 4.4} width="6.4" height="4.6" rx="1.4" fill="#f4efe6" />
      <rect x={x - 3.2} y={FLOOR - 4.4} width="6.4" height="1.2" rx="0.6" fill="#8aa86a" />
      <path d={`M${x - 0.8} ${FLOOR - 6} q${1.2 + steam} -2 0 -4 M${x + 1.4} ${FLOOR - 6} q${-1 - steam} -2 0 -4`} fill="none" stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const gran = granPlace(t)
  const granRig = personRig(gran)
  // おばあちゃん の かた(子の がわ = 画面の 右がわ の かた)
  const shoulder = granRig.world.arms.left.root
  const kid = kidPlace(t, shoulder)
  const head = granRig.world.head
  const tapNow = during(t, TAP, TAP_END, 0.15)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={66} window={[66, 16, 28, 26]} />
        <Tatami x={0} y={66} width={109} depth={43} cols={3} />
        <TeaCup x={74} t={t} />
        <Cushion x={GRAN_X} />
        <Person {...gran} look={LOOKS.grandma} face={gran.face} />
        <Sigh x={head[0] + 7} y={head[1] - 2} p={span(t, 1.1, 2.2, easeOut)} show={during(t, 1.1, 2.2, 0.2)} />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.1)}>
          <Person {...kid} look={LOOKS.boy} face={kid.face} />
        </Layer>
        <Hearts t={t} x={head[0] - 2} y={head[1] - 12} show={during(t, TAP + 1.2, TAP_END + 0.4, 0.3)} />
        <g opacity={tapNow * 0.9} fill="none" stroke="#f0a43c" strokeWidth="0.9" strokeLinecap="round">
          <path d={`M${shoulder[0] + 3} ${shoulder[1] - 7} l1.6 -1.6 M${shoulder[0] + 6} ${shoulder[1] - 5} l2.2 -0.6`} />
        </g>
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
    { at: 0, label: 'おばあちゃんは かたが こって ふぅ', sound: 'pop' },
    { at: ENTER, label: '子が あるいてくる' },
    { at: SIT, label: 'となりに かしこまって 正座', sound: 'pop' },
    { at: BOW, label: 'ぺこり と おじぎ' },
    { at: TAP, label: 'かたを とんとん', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '敬 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
