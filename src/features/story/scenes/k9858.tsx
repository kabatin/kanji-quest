/*
 * 願(ねがう): よるの はらっぱで、ながれぼしに あたまを さげて、てを あわせて ねがう。
 *
 * ほね(画と絵の対応)
 *   原(はら)の ぶぶん(1〜10画目) … 左がわ。はらっぱ と、そこに 立つ 子の からだ
 *   頁(あたま)の ぶぶん(11〜19画目) … 右がわ。ながれぼし の すじ と、さげた あたま
 *   (絵と 字は だいたい 同じ あたりに ならぶ。ぴったり 重ねる ことは しない)
 *
 * ながれ
 *   よるの はらっぱ。ほしが またたく → 子が あるいてくる
 *   → ふと 見上げると ながれぼしが すーっと ながれる(びっくり)
 *   → 手を あわせて、あたまを さげ、目を とじて ねがう(ほしが きらっと ひかる)
 *   → ほね が ひかって、絵が うすくなり、字「願」が のこる
 *
 * 人は Person。あるきは walk。手を あわせる のは 手先を 1つの 点に 指定する({ to })。
 * ながれぼし・ねがいの ひかり は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Person, personRig, Stars, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '願'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 2.3
/** ながれぼし が ながれる あいだ */
const STAR_FROM = 2.6
const STAR_TO = 3.7
const PRAY = 4.0
const BOW = 4.5
const INK = 7.4
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const KID_X = 38
const KID_HEIGHT = 44
/** 手を あわせる 場所(むねの まえ) */
const HANDS: readonly [number, number] = [KID_X + 7, 73]

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** ながれぼし の 道すじ: 右上 から 左下 へ(あたまの 上を すぎる) */
const STAR_START: Pt = [104, 6]
const STAR_END: Pt = [58, 40]

/** 子の 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const look = span(t, WALK_TO + 0.15, WALK_TO + 0.5, easeOut)
  const pray = span(t, PRAY, PRAY + 0.45, easeInOut)
  const bow = span(t, BOW, BOW + 0.6, easeInOut)
  const hang: Limb = { swing: 3, bend: 8 }
  const together: Limb = { to: HANDS }
  const arm = mixLimb(hang, together, pray)
  // ながれぼし を 見上げる → ねがいの ために うつむく
  const head = -16 * look * (1 - span(t, PRAY - 0.2, PRAY + 0.3)) + 16 * bow
  const torso = 22 * bow
  const settled = t >= WALK_TO
  const face = t >= BOW ? 'closed' : t >= STAR_FROM + 0.2 ? 'surprised' : t >= WALK_TO ? 'normal' : 'sad'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gazeY: t >= BOW ? 0 : -look,
    hairSway: settled ? 0 : wave(t, 0.4) * 5,
    pose: settled ? { rightArm: arm, leftArm: arm, torso, head } : walking.pose,
  }
}

/** ながれぼし: ひかる 玉と、うしろへ のびる しっぽ */
function ShootingStar({ t }: SceneProps) {
  const p = span(t, STAR_FROM, STAR_TO)
  if (p <= 0 || p >= 1) return null
  const x = lerp(STAR_START[0], STAR_END[0], p)
  const y = lerp(STAR_START[1], STAR_END[1], p)
  const dx = STAR_START[0] - STAR_END[0]
  const dy = STAR_START[1] - STAR_END[1]
  const len = Math.hypot(dx, dy)
  // しっぽ は 進んだ ぶんだけ のび、おわりに 向けて ほそく きえる
  const tail = 22 * Math.min(1, p * 3) * (1 - span(t, STAR_TO - 0.3, STAR_TO))
  const tx = x + (dx / len) * tail
  const ty = y + (dy / len) * tail
  const fade = 1 - span(t, STAR_TO - 0.25, STAR_TO)
  return (
    <g opacity={fade}>
      <path d={`M${tx.toFixed(2)} ${ty.toFixed(2)} L${x.toFixed(2)} ${y.toFixed(2)}`} stroke="#ffe9a0" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d={`M${(x + (dx / len) * tail * 0.5).toFixed(2)} ${(y + (dy / len) * tail * 0.5).toFixed(2)} L${x.toFixed(2)} ${y.toFixed(2)}`} stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" />
      <circle cx={x} cy={y} r="3.2" fill="#ffe9a0" opacity="0.28" />
      <circle cx={x} cy={y} r="1.5" fill="#ffffff" />
    </g>
  )
}

/** ねがいの ほし: 手を あわせると、空の 星が 1つ きらっと 大きく ひかる */
function WishStar({ t }: SceneProps) {
  const show = during(t, BOW + 0.2, INK - 0.2, 0.4)
  if (show <= 0) return null
  const pulse = 1 + 0.18 * wave(t, 0.9)
  const r = Math.max(0, 3.4 * pulse * span(t, BOW + 0.2, BOW + 0.7, backOut))
  const [x, y] = STAR_END
  return (
    <g opacity={show} transform={`translate(${x} ${y - 14})`}>
      <circle r={r * 1.9} fill="#ffe9a0" opacity="0.2" />
      <path d={`M0 ${-r * 1.7} L${r * 0.4} ${-r * 0.4} L${r * 1.7} 0 L${r * 0.4} ${r * 0.4} L0 ${r * 1.7} L${-r * 0.4} ${r * 0.4} L${-r * 1.7} 0 L${-r * 0.4} ${-r * 0.4} Z`} fill="#fff7c2" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 19)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} moon={[24, 16]} moonPhase="crescent" clouds={[]} />
        <Stars t={t} show={span(t, 0, 0.8)} />
        <ShootingStar t={t} />
        <WishStar t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.2, WALK_FROM + 0.1)}>
          <Person {...kid} />
        </Layer>
        {/* はっ と 見上げた しゅんかん の しるし */}
        <g opacity={during(t, STAR_FROM + 0.15, STAR_FROM + 0.8, 0.15)} stroke="#ffe08a" strokeWidth="0.9" strokeLinecap="round">
          <path d={`M${head[0] - 6} ${head[1] - 9} l-2 -3 M${head[0]} ${head[1] - 11} v-4 M${head[0] + 6} ${head[1] - 9} l2 -3`} fill="none" />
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
    { at: 0, label: 'よるの はらっぱ。ほしが またたく', sound: 'pop' },
    { at: WALK_FROM, label: '子が あるいてくる' },
    { at: STAR_FROM, label: 'ながれぼし!', sound: 'pop' },
    { at: PRAY, label: 'てを あわせる' },
    { at: BOW, label: 'あたまを さげて ねがう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '願 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
