/*
 * 松(まつ): こうえんに 立つ 松の木。あるいていた 子の まえに、松ぼっくりが ころん。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 松の木の よこに のびた えだ
 *   2画目(丨)  … 松の みき
 *   3・4画目   … 左右に のびた えだ
 *   5・6画目   … とがった はっぱ(松葉)が たれさがる えだ(公の ハ)
 *   7画目      … 松ぼっくりが おちて、ころがる みち(ななめに おちて、よこへ ころん)
 *   8画目(丶)  … (絵の 点は とくに 作らない。字の 点は <Ink> が書く)
 *
 * ながれ
 *   木が そだつ → ひとりで あるいてきた 子が、つまらなそうに 松の下を とおる
 *   → かぜが ふいて えだが ゆれ、子が 見上げる(「なんだろう?」)
 *   → 松ぼっくりが ぽとん と おちて、ころころ ころがる → 子は にっこり、ひろいにいく
 *   → しゃがんで ひろい、「あったー!」と 高く かかげる → ほね が ひかって、絵が うすくなり、字「松」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, walk, Wind, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '松'

/** くぎり の時間(秒) */
const WALK = 1.0
const STOP = 2.7
const GUST = 2.9
/** 松ぼっくりが おちはじめる */
const DROP = 3.7
const LAND = 4.25
const ROLL = 4.55
const ROLL_END = 5.6
const WALK2 = 5.0
const WALK2_END = 5.9
const SQUAT = 5.9
const PICK = 6.5
const RISE = 6.9
const INK = 8.2
const DONE = 11.2
const DURATION = 11.8

const GROUND = 96
const HEIGHT = 44
/** 子が とまって 見上げる ばしょ(こし の x)と、ひろいに いく ばしょ */
const LOOK_X = 54
const PICK_X = 78
/** 松ぼっくりの ぶらさがる ばしょ(さきっぽ が 下) */
const HANG: readonly [number, number] = [66, 55]
/** おちた あとの ころがる みち(足もと より すこし おく) */
const REST_Y = 91.5
const LAND_X = 70
const CONE_X = 88
/** 手で もちあげた とき の 手先 */
const HIGH_HAND: readonly [number, number] = [89, 45]

/** 松葉の ふさ。中心から とがった はっぱが 放射状に ひろがる */
function Needles({ x, y, r, sway = 0 }: { readonly x: number; readonly y: number; readonly r: number; readonly sway?: number }) {
  const rays = [-80, -60, -40, -20, 0, 20, 40, 60, 80]
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway})`} strokeLinecap="round">
      <circle r={r * 0.32} fill={PALETTE.leafDark} />
      {rays.map((a, i) => {
        const rad = ((a - 90) * Math.PI) / 180
        const len = r * (i % 2 === 0 ? 1 : 0.8)
        return <path key={a} d={`M0 0 L${Math.cos(rad) * len} ${Math.sin(rad) * len}`} stroke={i % 2 === 0 ? PALETTE.leafDark : PALETTE.leaf} strokeWidth="1.1" />
      })}
    </g>
  )
}

function PineTree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 松葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  // かぜが ふくと えだが 大きく ゆれる
  const gust = during(t, GUST, DROP + 0.4, 0.25)
  const sway = wave(t, 3.4) * 1.3 + wave(t, 0.5) * 3 * gust
  return (
    <>
      <ellipse cx="33.4" cy="97.4" rx={17 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[33.4, 96]}>
        <path d="M24.4 97 Q30.4 91 29.6 83 L37.4 83 Q37 91 43 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={8.5} />
        <path d="M31 30 q1.4 5 0 10 M35.6 58 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[33.4, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5.4 : 4.8} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[44, 40]} rotate={sway * 0.3}>
        {/* 5・6画目: 松葉の たれさがる えだ */}
        {[5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.leaf} width={2.6} />
        ))}
        <Needles x={33.4} y={15} r={9} sway={sway} />
        <Needles x={46} y={22} r={8} sway={sway} />
        <Needles x={12.3} y={43} r={7} sway={sway} />
        <Needles x={44.8} y={38.5} r={7.5} sway={sway} />
        <Needles x={12} y={72} r={7} sway={sway} />
        <Needles x={45.8} y={59.6} r={6.5} sway={sway} />
        <Needles x={57} y={28} r={7.5} sway={sway} />
        <Needles x={69} y={25} r={8} sway={sway} />
        <Needles x={86} y={40} r={7.5} sway={sway} />
        <Needles x={HANG[0]} y={47} r={7} sway={sway} />
      </Layer>
    </>
  )
}

/** 松ぼっくり。ながい じく が x の むき(さき が +x) */
function Cone({ x, y, rotate, shadow = 0 }: { readonly x: number; readonly y: number; readonly rotate: number; readonly shadow?: number }) {
  return (
    <>
      <ellipse cx={x} cy={y + 2.6} rx={3.8 * shadow} ry={1} fill="#000000" opacity="0.14" />
      <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
        <ellipse rx="3.9" ry="2.6" fill="#8a5a3a" />
        <path d="M-1.4 -2.3 Q0.2 0 -1.4 2.3 M0.6 -2.5 Q2.2 0 0.6 2.5 M2.4 -1.9 Q3.4 0 2.4 1.9" fill="none" stroke="#5e3b24" strokeWidth="0.6" strokeLinecap="round" />
        <ellipse cx="-1" cy="-1.1" rx="1.5" ry="0.6" fill="#b88560" />
      </g>
    </>
  )
}

interface ConeState {
  readonly x: number
  readonly y: number
  readonly rotate: number
  readonly onGround: boolean
}

/** 松ぼっくりの いち。えだ → おちる → はずむ → ころがる(手に もたれる ときは 場面で きめる) */
function coneAt(t: number): ConeState {
  const shake = during(t, GUST + 0.3, DROP, 0.2) * wave(t, 0.22) * 7
  if (t < DROP) return { x: HANG[0], y: HANG[1], rotate: 90 + shake, onGround: false }
  if (t < LAND) {
    const p = span(t, DROP, LAND, easeIn)
    return { x: mix(t, DROP, LAND, HANG[0], LAND_X, easeIn), y: mix(t, DROP, LAND, HANG[1], REST_Y), rotate: 90 - p * 140, onGround: false }
  }
  if (t < ROLL) {
    const p = span(t, LAND, ROLL)
    return { x: LAND_X + p * 2, y: REST_Y - Math.sin(p * Math.PI) * 4.5, rotate: -50 + p * 40, onGround: false }
  }
  const x = mix(t, ROLL, ROLL_END, LAND_X + 2, CONE_X, easeOut)
  // ころがる ぶんだけ ゆらゆら する
  return { x, y: REST_Y, rotate: -10 + Math.sin((x - LAND_X) * 0.9) * 14, onGround: true }
}

/** 子の 場所と かっこう */
function childAt(t: number): Placement & { readonly face: 'sad' | 'normal' | 'surprised' | 'smile' | 'joy'; readonly pose: PersonPose } {
  const w1 = walk(t, { from: -14, to: LOOK_X, start: WALK, end: STOP, build: 'child', height: HEIGHT })
  const w2 = walk(t, { from: LOOK_X, to: PICK_X, start: WALK2, end: WALK2_END, build: 'child', height: HEIGHT })
  const w = t >= WALK2 ? w2 : w1
  // 見上げる(あたま を 上へ)。ひろいに いく ときは まえ を 見る
  const lookUp = span(t, GUST + 0.3, GUST + 0.7) * (1 - span(t, ROLL, ROLL + 0.3))
  const base: PersonPose = { ...w.pose, head: -12 * lookUp + (t < STOP ? 4 : 0) }
  const squatPose: PersonPose = { ...posture('squat', 'right'), rightArm: { to: [CONE_X - 1, REST_Y] } }
  const down = span(t, SQUAT, PICK - 0.1, easeInOut) * (1 - span(t, RISE, RISE + 0.7, easeInOut))
  let pose = mixPose(base, squatPose, down)
  const up = span(t, RISE, RISE + 0.7, easeOut)
  if (up > 0) {
    pose = { ...pose, rightArm: mixLimb({ to: [CONE_X - 1, REST_Y] }, { to: HIGH_HAND }, up), head: -6 * up }
  }
  const face = t < GUST + 0.2 ? (t < WALK + 0.3 ? 'normal' : 'sad') : t < ROLL ? 'surprised' : t < PICK ? 'smile' : 'joy'
  return { ...w, y: GROUND, pose, face }
}

/** かぜで 松葉が 2本 ひらひら おちる(かぜが ふいた わけ を 見せる) */
function FallingNeedles({ t }: SceneProps) {
  const p = span(t, GUST + 0.2, DROP + 0.8)
  if (p <= 0 || p >= 1) return null
  return (
    <>
      {[0, 1].map((i) => (
        <path
          key={i}
          d="M-2.2 0 L2.2 0"
          stroke={PALETTE.leafDark}
          strokeWidth="0.9"
          strokeLinecap="round"
          transform={`translate(${52 + i * 20 + p * 14 + Math.sin(p * 8 + i) * 3} ${30 + i * 6 + p * 56}) rotate(${Math.sin(p * 8 + i) * 60 + 30})`}
        />
      ))}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const child = childAt(t)
  const cone = coneAt(t)
  const held = t >= PICK
  const hand = personRig(child).world.arms.right.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <PineTree t={t} />
        <Wind t={t} x={4} y={34} show={during(t, GUST, DROP + 0.3, 0.2)} reach={34} />
        <FallingNeedles t={t} />
        {!held && (
          <Layer opacity={span(t, 0.6, 1.0)}>
            <Cone x={cone.x} y={cone.y} rotate={cone.rotate} shadow={cone.onGround ? 1 : 0} />
          </Layer>
        )}
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...child} look={LOOKS.girl} />
        </Layer>
        {held && <Cone x={hand[0] + 1.5} y={hand[1] - 1.6} rotate={-35} />}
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
    { at: 0, label: '松の木が そだつ', sound: 'pop' },
    { at: WALK, label: '子が ひとりで あるいてくる' },
    { at: GUST, label: 'かぜが ふいて、えだが ゆれる', sound: 'pop' },
    { at: DROP, label: '松ぼっくりが ぽとん と おちる', sound: 'pop' },
    { at: ROLL, label: 'ころころ ころがる' },
    { at: PICK, label: 'ひろって 高く かかげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '松 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
