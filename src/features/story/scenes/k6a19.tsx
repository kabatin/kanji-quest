/*
 * 標(ひょう・しるし): やまみちで まよった人が、木に 赤い ふだを むすんで めじるし に する。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 木の よこに のびた えだ(ふだを むすぶ えだ)
 *   2画目(丨)  … 木の みき
 *   3・4画目   … 左右に たれた えだ
 *   5〜15画目  … 木に むすばれた 赤い ふだ(票)と、そこへ 手を のばす 人
 *                 (ふだ・人の どう・あし が、字の右がわ に ならぶ。だいたい の いち)
 *
 * ながれ
 *   木が そだつ → やまみちで まよった 人が、つかれて とぼとぼ あるいてくる(「?」)
 *   → 木の まえで たちどまり、リュックから 赤い ふだ を とりだす
 *   → 手を のばして えだ に むすぶ → ふだ が ゆれて、人は ほっと うれしい
 *   → ほね が ひかって、絵が うすくなり、字「標」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, mixLimb, PALETTE, Person, personRig, Question, Sigh, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '標'

/** くぎり の時間(秒) */
const WALK = 0.9
const STOP = 3.2
/** リュックから ふだ を とりだす */
const TAKE = 3.9
/** えだ に むすぶ */
const TIE = 4.7
const TIED = 5.9
const INK = 7.4
const DONE = 10.4
const DURATION = 11

const GROUND = 96
const HIKER_X = 61
const HEIGHT = 58
/** ふだ を むすぶ ところ(えだの さき の すこし 下) */
const KNOT: readonly [number, number] = [43.5, 38.5]
const HANG = { swing: 4, bend: 8 }

const TAG_W = 10.5
const TAG_H = 14
const TAG_RED = '#e0453f'
const TAG_RED_DARK = '#b5302c'

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="30" cy="97.6" rx={18 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[30.6, 96]}>
        <path d="M21.5 97 Q27.5 91 26.6 83 L35.4 83 Q35 91 41 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9.5} />
        <path d="M28.6 56 q1.6 5 0 11 M33.2 70 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[30.6, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6.2 : 5.4} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[30.6, 38]} rotate={sway * 0.6}>
        <circle cx="13" cy="76" r="5" fill={PALETTE.leafDark} />
        <circle cx="14.8" cy="73.4" r="3.6" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={30.6} y={18} r={29} grow={span(t, 0.5, 1)} sway={sway} fruit />
    </>
  )
}

/** 人の 場所と かっこう。右から あるいてきて、木の まえで ふだを むすぶ */
function hikerAt(t: number): Placement & { readonly face: 'worried' | 'joy' | 'smile' | 'normal' } {
  const w = walk(t, { from: 128, to: HIKER_X, start: WALK, end: STOP, build: 'adult', height: HEIGHT, armSwing: 12 })
  const walking = t < STOP
  // うで: たらす → ふだ を とりだす(こし の たかさ)→ えだ へ のばして むすぶ → おろす
  const reach = span(t, TAKE + 0.2, TIE, easeInOut) * (1 - span(t, TIED, TIED + 0.7, easeInOut))
  const wiggle = during(t, TIE, TIED - 0.1, 0.1) * wave(t, 0.3) * 1.3
  const target: readonly [number, number] = [KNOT[0] + 0.5 + wiggle, KNOT[1] - 0.8 + wiggle * 0.5]
  const rightArm = mixLimb(walking ? (w.pose.rightArm ?? HANG) : HANG, { to: target }, reach)
  const relief = during(t, TIED + 0.2, TIED + 1.2, 0.2)
  const pose: PersonPose = walking
    ? { ...w.pose, torso: 5, head: 7 }
    : { rightArm, leftArm: HANG, torso: -2 * reach + relief * 1.2, head: t < TAKE ? 5 : -8 * reach }
  return { ...w, y: GROUND, pose, face: t < TAKE ? 'worried' : t < TIED - 0.2 ? 'normal' : t < TIED + 1.6 ? 'joy' : 'smile' }
}

/** 赤い ふだ。あたま の あなに ひもが とおる。top は ひもを むすぶ 点 */
function Tag({ top, swing }: { readonly top: readonly [number, number]; readonly swing: number }) {
  return (
    <Layer x={top[0]} y={top[1]} rotate={swing} origin={[0, 0]}>
      <path d={`M${-TAG_W / 2} 2.2 Q${-TAG_W / 2} 0 ${-TAG_W / 2 + 2} 0 L${TAG_W / 2 - 2} 0 Q${TAG_W / 2} 0 ${TAG_W / 2} 2.2 L${TAG_W / 2} ${TAG_H - 2} Q${TAG_W / 2} ${TAG_H} ${TAG_W / 2 - 2} ${TAG_H} L${-TAG_W / 2 + 2} ${TAG_H} Q${-TAG_W / 2} ${TAG_H} ${-TAG_W / 2} ${TAG_H - 2} Z`} fill={TAG_RED} />
      <path d={`M${-TAG_W / 2} ${TAG_H * 0.62} L${-TAG_W / 2} ${TAG_H - 2} Q${-TAG_W / 2} ${TAG_H} ${-TAG_W / 2 + 2} ${TAG_H} L${TAG_W / 2 - 2} ${TAG_H} Q${TAG_W / 2} ${TAG_H} ${TAG_W / 2} ${TAG_H - 2} L${TAG_W / 2} ${TAG_H * 0.62} Z`} fill={TAG_RED_DARK} opacity="0.45" />
      <circle cx="0" cy="2.6" r="1" fill="#fff6e0" />
      <path d={`M${-TAG_W * 0.28} ${TAG_H * 0.42} H${TAG_W * 0.28}`} stroke="#fff6e0" strokeWidth="1.2" strokeLinecap="round" />
    </Layer>
  )
}

/** ふだ。リュックから 出る → 手に もたれて えだの 下へ → むすばれて ゆれる */
function TagOnScene({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const out = span(t, TAKE - 0.1, TAKE + 0.35, backOut)
  if (out <= 0) return null
  const tied = span(t, TIED - 0.25, TIED, easeOut)
  const swing = wave(t - TIED, 1.1) * 7 * during(t, TIED, INK, 0.3) * 1
  const top: readonly [number, number] = tied > 0 ? KNOT : [hand[0], hand[1] + 0.8]
  return (
    <>
      {tied > 0 && (
        <path d={`M${KNOT[0] - 0.5} ${KNOT[1] - 4} Q${KNOT[0] + 2.6} ${KNOT[1] - 3} ${KNOT[0]} ${KNOT[1]}`} fill="none" stroke={TAG_RED_DARK} strokeWidth="0.9" strokeLinecap="round" opacity={tied} />
      )}
      <Layer scale={Math.max(0, out)} origin={top}>
        <Tag top={top} swing={tied > 0 ? swing : 0} />
      </Layer>
    </>
  )
}

/** むすんだ ところ から、ぱっと 光る(めじるし が できた) */
function Flash({ t }: { readonly t: number }) {
  const p = span(t, TIED, TIED + 0.7, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p} stroke="#ffd24a" strokeWidth="1.1" strokeLinecap="round">
      {[-60, -20, 20, 60].map((deg) => {
        const a = ((deg - 90) * Math.PI) / 180
        const r0 = 9 + p * 4
        const r1 = 12 + p * 7
        const cx = KNOT[0] + 0.5
        const cy = KNOT[1] + 6
        return <path key={deg} d={`M${cx + Math.cos(a) * r0} ${cy + Math.sin(a) * r0} L${cx + Math.cos(a) * r1} ${cy + Math.sin(a) * r1}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const hiker = hikerAt(t)
  const rig = personRig(hiker)
  const head = rig.world.head
  const hand = rig.world.arms.right.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Layer opacity={span(t, WALK - 0.2, WALK + 0.1)}>
          <Person {...hiker} pack="rucksack" look={{ hair: PALETTE.hairDark, top: '#59b88a', bottom: '#4b5f86', hat: 'cap' }} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 4} show={during(t, WALK + 0.3, STOP, 0.2)} />
          <Question x={head[0] - 4} y={head[1] - 11} show={during(t, STOP, TAKE, 0.2)} t={t} />
          <Sigh x={head[0] - 9} y={head[1] + 7} p={span(t, TIED + 0.3, TIED + 1.2, easeOut)} show={during(t, TIED + 0.3, TIED + 1.2, 0.2)} />
        </Layer>
        <TagOnScene t={t} hand={hand} />
        <Flash t={t} />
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
    { at: WALK, label: 'まよった 人が とぼとぼ あるいてくる' },
    { at: TAKE, label: '赤い ふだ を とりだす', sound: 'pop' },
    { at: TIE, label: 'えだ に むすぶ' },
    { at: TIED, label: 'めじるし が できた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '標 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
