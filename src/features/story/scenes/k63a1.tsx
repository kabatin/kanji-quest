/*
 * 採(とる): 木に とまった カブトムシを、手で そっと つかまえる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(扌)  … 子の 手。(のばした うで・手首の あたり。字の 手へん と だいたい 同じ 場所)
 *   4〜7画目(爪)  … 木の うえの ほうで、そっと のびてくる 手(木の 葉の かげ)
 *   8画目(一)     … 木の よこに のびた 大きな えだ
 *   9画目(丨)     … 木の みき(この みき に カブトムシが とまる)
 *   10・11画目    … 左右に たれた えだ
 *
 * ながれ
 *   木が そだつ → 麦わらぼうしの 子が あるいてくる → 木の みき の カブトムシに「はっ」と 気づく
 *   → 息を ころして そーっと 手を のばす → ぱっと つかまえて、手の 中で もぞもぞ
 *   → にっこり、大よろこび → ほね が ひかって、絵が うすくなり、字「採」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, walk, type LimbAngles, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '採'

/** くぎり の時間(秒) */
const WALK = 0.9
/** カブトムシに 気づく */
const NOTICE = 2.7
/** そーっと 手を のばしはじめる */
const REACH = 3.2
/** つかまえる しゅんかん */
const GRAB = 4.7
/** 手を ひきよせて よろこぶ */
const HAPPY = 5.5
const INK = 6.6
const DONE = 9.6
const DURATION = 10.2

const GROUND = 96
const HEIGHT = 44
/** 子(こし)の x。木の みき(x=67)の すこし てまえ */
const KID_X = 51
/** みき に とまった カブトムシ(あたまが 上) */
const BEETLE_AT: readonly [number, number] = [65.6, 69]
/** つかまえた あとの 手の 位置(むね の まえ) */
const HOME: readonly [number, number] = [59, 72]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="67" cy="97.6" rx={20 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[67, 96]}>
        <path d="M58 97 Q64 91 63.4 83 L72.2 83 Q71.8 91 77.8 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={9.5} />
        <path d="M65 64 q1.6 5 0 11 M69.4 78 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[67, 52]}>
        {[8, 10, 11].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 8 ? 6.2 : 5.4} />
        ))}
      </Layer>
      {/* えだの先の 小さな しげみ */}
      <Layer scale={leaves} origin={[67, 52]} rotate={sway * 0.6}>
        <circle cx="91" cy="55.5" r="4.6" fill={PALETTE.leafDark} />
        <circle cx="89.6" cy="53.4" r="3.3" fill={PALETTE.leaf} />
        <circle cx="46.5" cy="58.4" r="4.2" fill={PALETTE.leafDark} />
        <circle cx="48" cy="56.2" r="3" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={67} y={25} r={25} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** カブトムシ。あたまが 上(x, y は からだの まんなか)。rot で かたむけ、wiggle で あしが もぞもぞ */
function Beetle({ x, y, rot, wiggle, size = 1 }: { readonly x: number; readonly y: number; readonly rot: number; readonly wiggle: number; readonly size?: number }) {
  const leg = (side: -1 | 1, yy: number, spread: number, k: number) => {
    const reach = 3.2 + k * 0.9 * wiggle
    return <path key={`${side}${yy}`} d={`M${side * 1.8} ${yy} L${side * (1.8 + reach)} ${yy + spread}`} stroke="#2e2018" strokeWidth="0.7" strokeLinecap="round" />
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${size})`}>
      {[-1, 1].flatMap((side) => [leg(side as -1 | 1, -1.6, -1.4, side), leg(side as -1 | 1, 0.4, 0.2, -side), leg(side as -1 | 1, 2.2, 1.6, side)])}
      {/* つの: あたまから 上へ のびて、先が ふたつに わかれる */}
      <path d="M0 -4.6 Q0.4 -7.4 -0.6 -8.8 M0 -4.6 Q0.4 -7.4 1.6 -8.4 M0.1 -7 Q-1.2 -7 -1.6 -7.8" fill="none" stroke="#2e2018" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="0" cy="-3.6" r="1.7" fill="#3a281c" />
      <ellipse cx="0" cy="0.6" rx="2.9" ry="3.9" fill="#6b3f22" />
      <path d="M0 -2.8 L0 4.2" stroke="#3a281c" strokeWidth="0.45" strokeLinecap="round" />
      <ellipse cx="-1.1" cy="-0.4" rx="0.8" ry="1.6" fill="#a8683a" opacity="0.8" />
    </g>
  )
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/** 子の 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'smile' | 'surprised' | 'strain' | 'joy' } {
  const walking = walk(t, { from: KID_X - 56, to: KID_X, start: WALK, end: NOTICE - 0.2, build: 'child', height: HEIGHT })
  const hang: LimbAngles = { swing: 4, bend: 8 }
  // そーっと のばす → つかまえる → むね の まえへ ひきよせる
  const reach = span(t, REACH, GRAB - 0.3, easeInOut)
  const back = span(t, GRAB + 0.1, HAPPY, easeInOut)
  const arm =
    t < GRAB + 0.1
      ? mixLimb(hang, { to: BEETLE_AT }, reach)
      : { to: [lerp(BEETLE_AT[0], HOME[0], back), lerp(BEETLE_AT[1], HOME[1], back)] as const }
  const look = span(t, NOTICE, NOTICE + 0.3, easeOut) * (1 - back)
  const lean = 5 * reach * (1 - back)
  const hop = Math.abs(wave(t - HAPPY, 0.55)) * 2 * during(t, HAPPY, INK - 0.3, 0.15)
  const moving: PersonPose = { rightArm: { swing: -10 * reach, bend: 14 }, leftArm: arm, torso: 4 * reach * (1 - back), head: -9 * look }
  const pose = t < NOTICE - 0.2 ? { ...walking.pose, head: 0 } : moving
  const face = t < NOTICE ? 'smile' : t < REACH ? 'surprised' : t < GRAB + 0.1 ? 'strain' : 'joy'
  return { ...walking, y: GROUND, lean, lift: hop, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: HEIGHT })
  const headR = rig.body.headR * rig.scale
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const held = t >= GRAB
  // カブトムシ: みき を ゆっくり のぼる → つかまると あしを ばたばた → 手の中で もぞもぞ
  const crawl = span(t, 1.2, GRAB, easeInOut)
  const startled = during(t, GRAB - 0.15, GRAB + 0.5, 0.05)
  const wiggle = held ? wave(t, 0.22) : wave(t, 0.5) * (0.4 + crawl)
  const bx = held ? hand[0] + 0.5 : BEETLE_AT[0]
  const by = held ? hand[1] - 1.2 : lerp(BEETLE_AT[1] + 5, BEETLE_AT[1], crawl)
  const brot = held ? 25 * span(t, GRAB, GRAB + 0.4) : 0
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Layer opacity={span(t, 1.0, 1.3)}>
          <Beetle x={bx} y={by} rot={brot + startled * wave(t, 0.12) * 6} wiggle={wiggle * (1 + startled)} size={held ? 0.95 : 1} />
        </Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} build="child" height={HEIGHT} look={{ ...LOOKS.boy, hat: 'straw' }} />
          <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, REACH, 0.15)} dir={-1} />
        </Layer>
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: WALK, label: 'なつやすみ。子が あるいてくる' },
    { at: NOTICE, label: '木に カブトムシを みつけた', sound: 'pop' },
    { at: REACH, label: 'そーっと 手を のばす' },
    { at: GRAB, label: 'つかまえた', sound: 'pop' },
    { at: HAPPY, label: '手の中で もぞもぞ。大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '採 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
