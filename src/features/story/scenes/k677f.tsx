/*
 * 板(いた): だいくさんが 木を うすく けずると、ぺらんと そって いたに なる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 木の よこに のびた えだ
 *   2画目(丨)  … 木の みき
 *   3・4画目   … 左右に たれた えだ
 *   5〜8画目(反) … だいくさんの たてかけた ざいもく。たて に のびた 板(6・7画目あたり)が
 *                  けずられて うすくなり、ぺらんと そる(そった 形 が 7画目の ふくらみ)
 *
 * ながれ
 *   木が そだつ → だいくさんが ざいもく を かついで あるいてくる
 *   → かんなで しゅっ しゅっ と けずる(けずりくず が くるくる おちる。ぐっと 力を入れる)
 *   → うすく なった 板が ぺらんと そる → びっくり → そった いたを みて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「板」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, LOOKS, mixLimb, PALETTE, Person, Sweat, walk, type LimbAngles } from '../sceneFigures'

const CHAR = '板'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const SETTLE = 2.4
const SHAVE_END = 5.6
/** そる */
const WARP = 5.7
const WARP_END = 6.7
/** みて にっこり */
const SMILE = 7.1
const INK = 8.3
const DONE = 11.2
const DURATION = 11.8

const GROUND = 96
/** だいくさん(こし)の x */
const CARP_X = 74
const CARP_HEIGHT = 58

/** 板の しんの せん: うえ(あたまの はし)と した */
const TOP: readonly [number, number] = [50, 25]
const BOTTOM_X = 41
const PLANK_TOP_Y = 25
const PLANK_BOTTOM_Y = 90
const THICK_START = 9
const THICK_END = 3.4
/** そった ときの まんなかの ふくらみ */
const BULGE = 13

/** 板の しんの x。bend は まんなかが 右へ ふくらむ 量 */
function centerX(y: number, bend: number): number {
  const s = (y - PLANK_TOP_Y) / (PLANK_BOTTOM_Y - PLANK_TOP_Y)
  return TOP[0] + (BOTTOM_X - TOP[0]) * s + bend * 4 * s * (1 - s)
}

function thickAt(t: number): number {
  return mix(t, SETTLE + 0.2, SHAVE_END, THICK_START, THICK_END)
}

function bendAt(t: number): number {
  return mix(t, WARP, WARP_END, 0, BULGE, backOut) + (t > WARP_END ? wave(t - WARP_END, 0.9) * 0.5 * Math.max(0, 1 - (t - WARP_END) / 1.2) : 0)
}

/** かんなの 上下の ゆれ(しゅっ しゅっ)。けずって いない ときは 0 */
function planeStroke(t: number): number {
  const active = span(t, SETTLE, SETTLE + 0.3) * (1 - span(t, SHAVE_END - 0.2, SHAVE_END))
  return wave(t - SETTLE, 0.9) * 7 * active
}

const PLANE_BASE_Y = 62

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="30" cy="97.4" rx={19 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[29.7, 96]}>
        <path d="M21 97 Q27 91 26 83 L34.4 83 Q34 91 39 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9} />
        <path d="M27.6 56 q1.6 5 0 11 M32 70 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[29.7, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6 : 5.2} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[29.7, 38]} rotate={sway * 0.6}>
        <circle cx="12" cy="68" r="4.6" fill={PALETTE.leafDark} />
        <circle cx="13.8" cy="65.6" r="3.3" fill={PALETTE.leaf} />
        <circle cx="39.6" cy="56" r="3.8" fill={PALETTE.leafDark} />
        <circle cx="38.6" cy="54" r="2.8" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={28} y={19} r={22} grow={span(t, 0.5, 1)} sway={sway} fruit />
    </>
  )
}

/** 立てかけた ざいもく(板)。けずられて うすくなり、さいごに ぺらんと そる */
function Plank({ t }: SceneProps) {
  const appear = span(t, ARRIVE - 0.3, ARRIVE + 0.35, backOut)
  if (appear <= 0) return null
  const w = thickAt(t)
  const bend = bendAt(t)
  const ys = Array.from({ length: 14 }, (_, i) => PLANK_TOP_Y + ((PLANK_BOTTOM_Y - PLANK_TOP_Y) * i) / 13)
  const left = ys.map((y) => `${(centerX(y, bend) - w / 2).toFixed(2)} ${y.toFixed(2)}`)
  const right = [...ys].reverse().map((y) => `${(centerX(y, bend) + w / 2).toFixed(2)} ${y.toFixed(2)}`)
  const d = `M${left.join(' L')} L${right.join(' L')} Z`
  // うすく なるほど、うらがわの 色(たいらな 面)が みえる
  return (
    <Layer scale={appear} origin={[BOTTOM_X, PLANK_BOTTOM_Y]}>
      {/* ささえる 台 */}
      <rect x={BOTTOM_X - 8} y={PLANK_BOTTOM_Y - 0.5} width="16" height="4.6" rx="1.4" fill={PALETTE.barkDark} />
      <path d={d} fill="#e6bd7e" stroke="#d3a35f" strokeWidth="0.6" strokeLinejoin="round" />
      {/* もくめ */}
      <path
        d={ys
          .slice(1, 12)
          .filter((_, i) => i % 3 === 1)
          .map((y) => `M${(centerX(y, bend) - w * 0.1).toFixed(2)} ${y.toFixed(2)} l0 6`)
          .join(' ')}
        fill="none"
        stroke="#c58f4d"
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.7"
      />
    </Layer>
  )
}

/** かんな: 板の 右がわの 面に そって 上下に うごく。手を はなすと 台の そばに ねかせる */
function planeSpot(t: number): { readonly x: number; readonly y: number; readonly lean: number } {
  const y = PLANE_BASE_Y + planeStroke(t)
  const x = centerX(y, 0) + thickAt(t) / 2
  return { x, y, lean: 10 }
}

function Plane({ t }: SceneProps) {
  const spot = planeSpot(t)
  const put = span(t, SHAVE_END, SHAVE_END + 0.5, easeInOut)
  const x = mix(t, SHAVE_END, SHAVE_END + 0.5, spot.x, 62, easeInOut)
  const y = mix(t, SHAVE_END, SHAVE_END + 0.5, spot.y, 92.6, easeInOut)
  const rotate = spot.lean + put * (90 - spot.lean)
  const appear = span(t, SETTLE - 0.4, SETTLE - 0.1)
  if (appear <= 0) return null
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotate.toFixed(2)})`} opacity={appear}>
      {/* 本体 */}
      <rect x="0" y="-4.4" width="3.6" height="8.8" rx="1" fill="#c98a47" />
      {/* はだ(はの ある 面) */}
      <rect x="-0.4" y="-4.4" width="0.8" height="8.8" rx="0.4" fill="#8a8f99" />
      {/* にぎり */}
      <rect x="2.6" y="-4.8" width="3.4" height="3.4" rx="1.4" fill="#b8733a" />
    </g>
  )
}

/** けずりくず: かんなから くるくる おちて、台の まわりに つもる */
const CURLS = [0, 1, 2, 3, 4, 5, 6] as const

function Shavings({ t }: SceneProps) {
  return (
    <>
      {CURLS.map((k) => {
        const birth = SETTLE + 0.35 + k * 0.42
        if (t < birth || birth > SHAVE_END) return null
        const fall = span(t, birth, birth + 0.75, easeOut)
        const wiggle = Math.sin(fall * 9 + k) * 2.2 * (1 - fall)
        const startY = PLANE_BASE_Y + planeStroke(birth)
        const sx = centerX(startY, 0) + thickAt(birth) / 2 + 4
        const x = sx + 3 + (k % 3) * 2.6 + wiggle
        const y = startY + fall * (93.2 - startY)
        const spin = fall * 240 + k * 40
        return (
          <path
            key={k}
            d="M0 0 q2.4 -3.2 4.4 -0.4 q1.2 2.8 -1.8 3.2 q-2 0 -1.4 -2"
            transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${spin.toFixed(1)})`}
            fill="none"
            stroke="#f2d9a2"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        )
      })}
    </>
  )
}

/** だいくさん(主役): あるいてくる → ぐっと けずる → びっくり → にっこり */
function Carpenter({ t }: SceneProps) {
  const w = walk(t, { from: 128, to: CARP_X, start: ARRIVE, end: SETTLE, build: 'adult', height: CARP_HEIGHT, armSwing: 20 })
  const hang: LimbAngles = { swing: 3, bend: 8 }
  const spot = planeSpot(t)
  const hand: readonly [number, number] = [spot.x + 5.4, spot.y - 3]
  // かんなを にぎっている 間(0〜1)
  const grab = span(t, SETTLE - 0.35, SETTLE + 0.1) * (1 - span(t, SHAVE_END, SHAVE_END + 0.3))
  const surprise = span(t, WARP + 0.35, WARP + 0.7)
  const joy = span(t, SMILE, SMILE + 0.5, easeOut)
  const startle: LimbAngles = { swing: 58, bend: 40 }
  const cheer: LimbAngles = { swing: 118, bend: 30 + wave(t, 0.5) * 10 }
  const after = mixLimb(mixLimb(hang, startle, surprise), cheer, joy)
  const walkArm = w.pose.rightArm ?? hang
  const rightArm = t < SETTLE - 0.35 ? walkArm : grab > 0 && t < SHAVE_END ? mixLimb(walkArm, { to: hand }, grab) : grab > 0 ? mixLimb(after, { to: hand }, grab) : after
  const leftWalk = w.pose.leftArm ?? hang
  const leftArm = t < SETTLE - 0.35 ? leftWalk : grab > 0 && t < SHAVE_END ? mixLimb(leftWalk, { to: [hand[0] + 0.5, hand[1] + 2] }, grab) : grab > 0 ? mixLimb(after, { to: [hand[0] + 0.5, hand[1] + 2] }, grab) : after
  const shaving = t >= SETTLE && t < SHAVE_END
  const face = t < SETTLE ? 'normal' : shaving ? 'strain' : t < WARP + 0.3 ? 'normal' : t < SMILE ? 'surprised' : 'joy'
  const torso = t < SETTLE ? 3 : shaving ? 9 : mix(t, SHAVE_END, SHAVE_END + 0.4, 9, 0)
  const startled = surprise * (1 - joy)
  const pose = t < SETTLE ? { ...w.pose } : { rightArm, leftArm, torso: torso - startled * 5, head: shaving ? 6 : 0 }
  const look = { ...LOOKS.man, hat: 'cap' } as const
  return <Person {...w} y={GROUND} look={look} face={face} pose={pose} lift={joy * Math.abs(wave(t - SMILE, 0.6)) * 1.8 * during(t, SMILE, INK, 0.3)} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Plank t={t} />
        <Shavings t={t} />
        <Plane t={t} />
        <Layer opacity={span(t, ARRIVE - 0.1, ARRIVE + 0.15)}>
          <Carpenter t={t} />
        </Layer>
        <Sweat t={t} x={CARP_X - 9} y={GROUND - CARP_HEIGHT - 2} show={during(t, SETTLE + 1.2, SHAVE_END, 0.3)} />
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
    { at: ARRIVE, label: 'だいくさんが ざいもく を もってくる' },
    { at: SETTLE, label: 'かんなで うすく けずる', sound: 'pop' },
    { at: WARP, label: 'うすく なった 板が ぺらんと そる', sound: 'pop' },
    { at: SMILE, label: 'そった 板を みて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '板 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
