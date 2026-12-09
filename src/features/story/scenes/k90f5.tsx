/*
 * 郵(ゆう): ゆうびんやさんが、てがみを とおい 町の 人へ とどける。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … ゆうびんきょく の ひさし
 *   2・3・6・8画目(一) … てがみを ならべた たな(4だん)
 *   4・5・7画目(丨)   … たなの しきり
 *   9画目(一)   … 町の みちしるべ の 板(右むき の やじるし)
 *   10画目      … 町の いえの まるい やね の あたり(絵の 点は とくに 作らない)
 *   11画目(丨)  … みちしるべ の はしら
 *
 * ながれ
 *   ゆうびんきょく と 町 が できる → 町の 子が、てがみ を まって しょんぼり
 *   → ゆうびんやさんが たなから てがみ を とって かばんに いれる → くるっと むきを かえ、町へ あるく
 *   → 子に てがみを さしだす → 子は だいよろこび(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「郵」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, Hearts, House, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '郵'

/** くぎり の時間(秒) */
const SETUP = 1.0
const REACH = 1.3
const GRAB = 2.0
const STOW = 2.7
const TURN = 3.0
const WALK_END = 5.1
const OFFER = 5.2
const TAKE = 6.0
const JOY = 6.1
const INK = 7.8
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
/** ゆうびんやさん: たな の まえ から 町の みちしるべ の よこ まで */
const POST_FROM = 60
const POST_TO = 76
const POST_HEIGHT = 56
const KID_X = 94
const KID_HEIGHT = 44
/** たなの 4だん目 に ある、とる てがみ の 場所(なかほど) */
const SLOT: readonly [number, number] = [52, 58.2]
/** てがみ を わたす 場所(2人の あいだ) */
const HANDOVER: readonly [number, number] = [86, 59]

/** たなの だん(2・3・6・8画目)の ざらざら した たかさ。x に おうじて y を 返す */
const SHELVES: readonly ((x: number) => number)[] = [
  (x) => 34.5 - (x - 16) * 0.1,
  (x) => 49.8 - (x - 12) * 0.085,
  (x) => 65.4 - (x - 17) * 0.1,
  (x) => 85.4 - (x - 17) * 0.29,
]
const LETTER_SLOTS: readonly (readonly [number, number])[] = [
  [0, 20], [0, 30], [0, 44], [0, 52],
  [1, 18], [1, 28], [1, 44], [1, 55],
  [2, 24], [2, 31], [2, 45],
  [3, 24], [3, 32],
]

function Envelope({ x, y, w = 5.6, rotate = 0, opacity = 1 }: { readonly x: number; readonly y: number; readonly w?: number; readonly rotate?: number; readonly opacity?: number }) {
  if (opacity <= 0) return null
  const h = w * 0.7
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="0.6" fill="#fffdf5" stroke="#cdbf9f" strokeWidth="0.35" />
      <path d={`M${-w / 2} ${-h / 2} L0 ${h * 0.1} L${w / 2} ${-h / 2}`} fill="none" stroke="#cdbf9f" strokeWidth="0.35" strokeLinejoin="round" />
      <rect x={w * 0.2} y={h * 0.02} width={w * 0.22} height={h * 0.26} rx="0.2" fill="#e8736b" />
    </g>
  )
}

/** ゆうびんきょく の たな と ひさし。ぽん と たつ */
function PostRack({ t }: { readonly t: number }) {
  const grow = span(t, 0.1, 0.7, backOut)
  const letters = span(t, 0.6, 1.0)
  return (
    <>
      <Layer scale={grow} origin={[36, 90]}>
        <Bone char={CHAR} n={1} color="#d9694a" width={4} />
        {[2, 3, 6, 8].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={3.2} />
        ))}
        {[4, 5, 7].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.barkDark} width={2.6} />
        ))}
      </Layer>
      {LETTER_SLOTS.map(([row, x], i) => {
        const y = SHELVES[row](x) - 2.2
        // 4だん目の まんなか の てがみ を、ゆうびんやさんが とる
        const taken = row === 2 && x === 45 ? 0 : 1
        return <Envelope key={i} x={x} y={y} w={5} rotate={(i % 3) * 3 - 3} opacity={letters * taken} />
      })}
      <Envelope x={SLOT[0]} y={SLOT[1]} w={5} opacity={letters * (t < GRAB ? 1 : 0)} />
    </>
  )
}

/** 町の みちしるべ(9・11画目)と いえ(10画目 の あたり) */
function TownSign({ t }: { readonly t: number }) {
  const grow = span(t, 0.3, 0.9, backOut)
  return (
    <>
      <Layer scale={grow} origin={[70.5, 98]}>
        <Bone char={CHAR} n={11} color={PALETTE.barkDark} width={2.4} />
        <path d="M68 21 H89 L94 24.5 L89 28 H68 Z" fill="#f2c14e" />
        <path d="M70 22.6 H88 M70 26.4 H85" stroke="#d9a02f" strokeWidth="0.7" strokeLinecap="round" />
      </Layer>
      <House x={101} y={94} width={13} grow={span(t, 0.4, 1.0, backOut)} />
    </>
  )
}

/** ゆうびんやさん(主役)。たな の まえ → てがみ を とる → 町へ あるく → さしだす */
function postmanProps(t: number) {
  const walking = walk(t, { from: POST_FROM, to: POST_TO, start: TURN + 0.4, end: WALK_END, build: 'adult', height: POST_HEIGHT, armSwing: 20 })
  const turn = turnAround(t, TURN, 'left', 'right')
  const reach = span(t, REACH, GRAB - 0.2, easeInOut)
  const pull = span(t, GRAB, STOW, easeInOut)
  const offer = span(t, OFFER, OFFER + 0.55, easeInOut)
  const hang = { swing: 3, bend: 8 }
  // たなから とるあいだ、てまえ(右)の うで を たなへ のばす
  const takeArm = mixLimb(mixLimb(hang, { to: SLOT }, reach), { swing: 30, bend: 70 }, pull)
  const base: PersonPose = t < TURN ? { rightArm: takeArm, leftArm: hang, torso: 4, head: 2 } : { ...walking.pose, torso: 2 }
  // 町では てまえ(左)の うで を てがみ ごと のばして さしだす
  const pose: PersonPose = t < OFFER ? base : { ...base, leftArm: mixLimb(walking.pose.leftArm ?? hang, { to: HANDOVER }, offer), torso: 3 + offer * 3 }
  const face = t < TURN ? 'normal' : t < TAKE ? 'smile' : 'joy'
  return { ...walking, ...turn, x: t < TURN ? POST_FROM : walking.x, y: GROUND, pose, face, look: { ...LOOKS.man, top: CLOTHES.blue.top, hat: 'cap' }, pack: { kind: 'rucksack', color: '#d94b3d' } } as const
}

/** 町の 子。てがみ を まって しょんぼり → うけとって だいよろこび */
function kidProps(t: number) {
  const hop = Math.abs(wave(t - JOY, 0.55)) * 2.4 * during(t, JOY, JOY + 1.6, 0.15)
  const reach = span(t, OFFER + 0.3, TAKE, easeInOut)
  const hold = span(t, TAKE, TAKE + 0.5, easeOut)
  const hang = { swing: 6, bend: 6 }
  const rightArm = t < TAKE ? mixLimb(hang, { to: HANDOVER }, reach) : mixLimb(mixLimb(hang, { to: HANDOVER }, 1), { swing: 110, bend: 60 }, hold)
  const face = t < OFFER ? 'sad' : t < JOY ? 'surprised' : 'joy'
  return { x: KID_X, y: GROUND, facing: 'left', height: KID_HEIGHT, build: 'child', look: LOOKS.girl, face, lift: hop, gaze: 0, pose: { rightArm, leftArm: hang, head: t < OFFER ? 6 : 0 } } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const postman = postmanProps(t)
  const kid = kidProps(t)
  const postRig = personRig(postman)
  const kidRig = personRig(kid)
  // てがみ が いま だれの 手に あるか
  const postHand = postRig.world.arms.right.end
  const offerHand = postRig.world.arms.left.end
  const kidHand = kidRig.world.arms.right.end
  const grabbed = t >= GRAB && t < STOW + 0.2
  const handover = t >= OFFER && t < TAKE ? offerHand : t >= TAKE ? kidHand : HANDOVER
  const showHandover = t >= OFFER - 0.1
  const kidHead = kidRig.world.head
  const postHead = postRig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <TownSign t={t} />
        <PostRack t={t} />
        <Layer opacity={span(t, 0.6, 0.9)}>
          {/* 町の 子 */}
          <Person {...kid} />
          <Sigh x={kidHead[0] - 5} y={kidHead[1] + 5} p={span(t, 1.4, 2.4, easeOut)} show={during(t, 1.4, 2.6, 0.3)} dir={1} />
          <Hearts t={t} x={kidHead[0] - 2} y={kidHead[1] - 9} show={during(t, JOY + 0.2, INK - 0.3, 0.3)} />
          {/* ゆうびんやさん */}
          <Person {...postman} />
          <Sweat t={t} x={postHead[0] - 7} y={postHead[1] - 5} show={during(t, TURN + 0.5, WALK_END - 0.2, 0.2)} />
        </Layer>
        {grabbed && <Envelope x={postHand[0]} y={postHand[1] - 1} w={5} opacity={t < STOW ? 1 : 1 - span(t, STOW, STOW + 0.2)} />}
        {showHandover && <Envelope x={handover[0]} y={handover[1]} w={5.6} rotate={t >= TAKE ? -8 : 0} opacity={span(t, OFFER - 0.1, OFFER + 0.1)} />}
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
    { at: 0, label: 'ゆうびんきょく と 町 が できる', sound: 'pop' },
    { at: SETUP, label: '町の 子が てがみを まっている' },
    { at: REACH, label: 'ゆうびんやさんが たなから てがみを とる', sound: 'pop' },
    { at: TURN, label: '町へ あるいていく' },
    { at: OFFER, label: 'てがみを とどける', sound: 'pop' },
    { at: JOY, label: '子は だいよろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '郵 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
