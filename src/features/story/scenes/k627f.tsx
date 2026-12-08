/*
 * 承(うけたまわる): おかあさんから おつかいの メモを りょうてで うけとって、「わかりました」。
 *
 * ほね(画と絵の対応)
 *   1・2画目     … まんなかの メモ(紙)。上の かど と、紙の たて
 *   3・4・5画目  … メモに かいてある よこの 3ぎょう(おつかいの もの)
 *   6画目        … おかあさん(左)の 体と うで。メモを さしだしている
 *   7・8画目     … 子ども(右)の うで。メモを りょうてで うけとる
 *   (字の 画に ぴったり は 重ならない。だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   おうちの へやが できる → おかあさんが メモを もって、おつかいを たのむ
 *   → 子どもが あるいてきて「はっ」→ りょうてを のばして メモを うけとる
 *   → メモを よんで、こっくり うなずく(わかりました) → にっこり、ほね が ひかって 字「承」に なる
 *
 * 人は Person。あるきは walk。メモは 場面で 描き、おかあさんの held → 子どもの held に わたす。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Notice, Person, personRig, Room, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '承'

/** くぎり の時間(秒) */
const ENTER = 1.2
const ARRIVE = 2.8
const REACH = 3.0
const GRIP = 3.6
const READ = 4.6
const NOD = 5.8
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const FLOOR = 96
const MOM_X = 27
const MOM_HEIGHT = 58
const KID_X = 78
const KID_HEIGHT = 46

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** メモ の 大きさ と 場所(まんなか)。さいしょは おかあさんの 手、うけとると 子どもの むね の まえ */
const MEMO_W = 11
const MEMO_H = 14
const MEMO_OFFER: Pt = [52, 60]
const MEMO_CHEST: Pt = [63, 64]

/** メモ の 場所。うけとる しゅんかん から むね の ほうへ ひきよせる */
const memoAt = (t: number): Pt => lerpPt(MEMO_OFFER, MEMO_CHEST, span(t, GRIP + 0.1, GRIP + 0.7, easeInOut))

/** メモ(紙)。かいてある 3ぎょうが 3・4・5画目 */
function Memo({ at }: { readonly at: Pt }) {
  const [x, y] = at
  const l = x - MEMO_W / 2
  const top = y - MEMO_H / 2
  return (
    <g>
      <rect x={l + 0.8} y={top + 0.8} width={MEMO_W} height={MEMO_H} rx="1" fill="#000000" opacity="0.1" />
      <rect x={l} y={top} width={MEMO_W} height={MEMO_H} rx="1" fill="#fffdf2" stroke="#d9cfa8" strokeWidth="0.5" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${l + 1.8} ${top + 3.4 + i * 3.4} h${6.4 - i * 1.2}`} stroke="#8a8f9c" strokeWidth="0.8" strokeLinecap="round" fill="none" />
      ))}
      <circle cx={l + MEMO_W - 2} cy={top + MEMO_H - 2.2} r="1.1" fill="#e5707a" />
    </g>
  )
}

/** おかあさん: 右むき。メモを さしだして、うけとられると にっこり */
function momAt(t: number, grip: Pt): PersonProps {
  // メモを さしだす → 子どもが うけとると 手を おろす
  const hang: Limb = { swing: 4, bend: 8 }
  const offer: Limb = { to: [grip[0] - MEMO_W / 2 + 1, grip[1]] }
  const raise = span(t, 0.9, 1.5, easeOut)
  const lower = span(t, GRIP + 0.5, GRIP + 1.1, easeInOut)
  const arm = mixLimb(mixLimb(hang, offer, raise), hang, lower)
  const happy = t >= NOD
  return {
    x: MOM_X,
    y: FLOOR,
    build: 'adult',
    height: MOM_HEIGHT,
    facing: 'right',
    look: LOOKS.woman,
    face: happy ? 'smile' : t < ENTER ? 'normal' : 'smile',
    pose: { leftArm: arm, rightArm: hang, torso: 2 + raise * (1 - lower) * 3, head: 0 },
    opacity: span(t, 0.5, 0.7),
  }
}

/** 子ども: 左へ あるいてくる → りょうてで うけとる → よむ → うなずく */
function kidAt(t: number, memo: Pt): PersonProps {
  const walking = walk(t, { from: 128, to: KID_X, start: ENTER, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const hang: Limb = { swing: 4, bend: 8 }
  const reach = span(t, REACH, GRIP, easeInOut)
  const edge = memo[0] + MEMO_W / 2 - 1
  // てまえの 手 は 紙の 下がわ、むこうの 手 は 上がわ を つかむ
  const near: Limb = mixLimb(hang, { to: [edge, memo[1] + 3] }, reach)
  const far: Limb = mixLimb(hang, { to: [edge, memo[1] - 2.5] }, reach)
  // こっくり: 2かい うなずく
  const nod = Math.max(0, Math.sin(span(t, NOD, NOD + 1.2) * Math.PI * 2)) * 14 * (1 - span(t, NOD + 1.1, NOD + 1.2))
  const reading = during(t, READ, NOD, 0.2)
  const face = t >= NOD ? 'smile' : t >= GRIP ? 'normal' : t >= ARRIVE ? 'surprised' : 'normal'
  return {
    ...walking,
    ...(t < ARRIVE ? {} : turnAround(t, ARRIVE, 'left', 'left')),
    y: FLOOR,
    facing: 'left',
    look: LOOKS.boy,
    face,
    gaze: 0,
    gazeY: reading * 0.9,
    pose: t < ARRIVE ? { ...walking.pose } : { rightArm: near, leftArm: far, torso: nod * 0.5 + reading * 3, head: nod + reading * 6 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const memo = memoAt(t)
  const mom = momAt(t, memo)
  const kid = kidAt(t, memo)
  const kidHead = personRig(kid).world.head
  const kidHolds = t >= GRIP
  const memoNode = <Memo at={memo} />
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer scaleY={span(t, 0, 0.5, backOut)} origin={[54.5, 107]}>
          <Room floor={80} window={[66, 14, 28, 24]} curtain="#f4b6c2" />
        </Layer>
        <Person {...mom} held={kidHolds ? undefined : memoNode} />
        <Person {...kid} held={kidHolds ? memoNode : undefined} />
        <Notice x={kidHead[0]} y={kidHead[1]} r={6} show={during(t, ARRIVE, ARRIVE + 0.6, 0.15)} dir={-1} />
        <Hearts t={t} x={kidHead[0] - 2} y={kidHead[1] - 8} show={during(t, NOD + 0.6, INK + 0.3, 0.3)} />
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
    { at: 0, label: 'おうちの へやが できる', sound: 'pop' },
    { at: 0.9, label: 'おかあさんが おつかいの メモを さしだす' },
    { at: ENTER, label: '子どもが あるいてくる' },
    { at: GRIP, label: 'りょうてで メモを うけとる', sound: 'pop' },
    { at: NOD, label: '「わかりました」 こっくり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '承 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
