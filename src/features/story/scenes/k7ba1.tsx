/*
 * 管(くだ): たけの なかは からっぽ。ふうっと ふくと、いきが とおって おとが でる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(竹) … たけの はっぱ(たけの てっぺんから ひろがって たれる)
 *   7〜14画目(官) … ひと文字の 下がわ。絵の 下の ほう(こどもと 竹の くだ)に 重なる
 *                    (くだ は よこ向きに もつので、字と ぴったりは 重ならない。だいたい 同じ 場所)
 *
 * ながれ
 *   たけが のびる → こどもが 竹の くだ を もって あるいてくる
 *   → くだ を のぞく(むこうが 見える)→ 「?」 なかは からっぽ
 *   → くちに あてて ふうっ と ふく → おと(音ぷ)が くだ から とび出す → にっこり
 *   → ほね が ひかって、絵が うすくなり、字「管」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, PALETTE, Person, personRig, Question, Sigh, walk } from '../sceneFigures'

const CHAR = '管'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.7
const PEEK = 3.4
const WONDER = 4.0
const MOUTH = 5.0
const BLOW = 5.4
const LOWER = 7.2
const INK = 7.8
const DONE = 10.8
const DURATION = 11.5

const GROUND = 96
const STAND_X = 24
const HEIGHT = 44
/** 竹の くだ の ながさ・たけ の いろ */
const TUBE_LEN = 17
const BAMBOO = '#8fcb6e'
const BAMBOO_DARK = '#6aa955'
const BAMBOO_NODE = '#5b9547'
const HOLLOW = '#3c5a35'
const NOTE = '#f07f9e'

type Point = readonly [number, number]

/** 同じ じゅんに ならんだ 点 の あいだ を、なめらかに つなぐ */
function route(t: number, keys: ReadonlyArray<{ readonly at: number; readonly p: Point }>): Point {
  if (t <= keys[0].at) return keys[0].p
  for (let i = 1; i < keys.length; i += 1) {
    if (t <= keys[i].at) {
      const k = span(t, keys[i - 1].at, keys[i].at, easeInOut)
      return [keys[i - 1].p[0] + (keys[i].p[0] - keys[i - 1].p[0]) * k, keys[i - 1].p[1] + (keys[i].p[1] - keys[i - 1].p[1]) * k]
    }
  }
  return keys[keys.length - 1].p
}

/** こどもの あたま の 場所(立ち止まった とき)。目と くち の 高さ は これから きめる */
const STAND_RIG = personRig({ x: STAND_X, y: GROUND, build: 'child', height: HEIGHT, facing: 'right' })
const HEAD = STAND_RIG.world.head
const HEAD_R = STAND_RIG.body.headR * STAND_RIG.scale
const EYE: Point = [HEAD[0] + HEAD_R * 0.8, HEAD[1] - HEAD_R * 0.05]
const LIPS: Point = [HEAD[0] + HEAD_R * 0.95, HEAD[1] + HEAD_R * 0.5]

/** くだ の 手前の はし(くちに あてる がわ)の 場所 */
function tubeNear(t: number, px: number): Point {
  return route(t, [
    { at: ARRIVE, p: [px + 3, 74] },
    { at: PEEK, p: EYE },
    { at: WONDER, p: EYE },
    { at: WONDER + 0.6, p: [px + 3, 74] },
    { at: MOUTH, p: LIPS },
    { at: LOWER, p: LIPS },
    { at: LOWER + 0.5, p: [px + 3, 74] },
  ])
}

/** くだ の かたむき(度)。くちに あてると 少し 下がる */
function tubeTilt(t: number): number {
  return mix(t, MOUTH - 0.6, MOUTH, 0, 7, easeInOut) * (1 - span(t, LOWER, LOWER + 0.5))
}

function tubeFar(near: Point, tilt: number): Point {
  const rad = (tilt * Math.PI) / 180
  return [near[0] + Math.cos(rad) * TUBE_LEN, near[1] + Math.sin(rad) * TUBE_LEN]
}

/** 竹の くだ: ふしが 1つ、りょうはし は あなが あいて なかが 見える */
function Tube({ a, b, air, flow }: { readonly a: Point; readonly b: Point; readonly air: number; readonly flow: number }) {
  const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  const mid = TUBE_LEN * 0.55
  return (
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${angle})`}>
      <rect x="0" y="-2.6" width={TUBE_LEN} height="5.2" rx="1.2" fill={BAMBOO} />
      <rect x="0.6" y="0.8" width={TUBE_LEN - 1.2} height="1.5" rx="0.7" fill={BAMBOO_DARK} />
      <rect x={mid - 0.6} y="-2.8" width="1.4" height="5.6" rx="0.6" fill={BAMBOO_NODE} />
      {/* むこうの はし の あな(なか は からっぽ) */}
      <ellipse cx={TUBE_LEN} cy="0" rx="1.2" ry="2.6" fill={BAMBOO_DARK} />
      <ellipse cx={TUBE_LEN} cy="0" rx="0.8" ry="2" fill={HOLLOW} />
      {/* いき の すじ: くちから むこうへ ながれる */}
      {air > 0 &&
        [0, 0.33, 0.66].map((offset) => {
          const q = (flow * 1.6 + offset) % 1
          return <rect key={offset} x={1.5 + q * (TUBE_LEN - 5)} y="-0.6" width="2.6" height="1.1" rx="0.5" fill="#ffffff" opacity={Math.sin(q * Math.PI) * air} />
        })}
    </g>
  )
}

/** そだつ 竹と、きられた 竹の きりかぶ(くち が ひらいて、なかが からっぽ) */
function Bamboo({ t }: SceneProps) {
  const grow = span(t, 0, 0.9, backOut)
  const leaves = span(t, 0.6, 1.3, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <>
      <ellipse cx="62" cy="97.4" rx={9 * grow} ry="2.4" fill="#000000" opacity="0.1" />
      <ellipse cx="88" cy="97.4" rx={8 * grow} ry="2.2" fill="#000000" opacity="0.1" />
      {/* きりかぶ */}
      <Layer scaleY={grow} origin={[88, GROUND]}>
        <rect x="83.6" y="73" width="8.8" height="23.6" rx="1.2" fill={BAMBOO} />
        <rect x="89.4" y="74" width="2.4" height="22" rx="1" fill={BAMBOO_DARK} />
        <rect x="83.2" y="86" width="9.6" height="1.8" rx="0.8" fill={BAMBOO_NODE} />
        <ellipse cx="88" cy="73" rx="4.4" ry="1.9" fill={BAMBOO_DARK} />
        <ellipse cx="88" cy="73.2" rx="3.2" ry="1.3" fill={HOLLOW} />
      </Layer>
      {/* たけ */}
      <Layer scaleY={grow} origin={[62, GROUND]}>
        <rect x="58.2" y="24" width="7.6" height="73" rx="3.4" fill={BAMBOO} />
        <rect x="62.8" y="26" width="2.2" height="70" rx="1" fill={BAMBOO_DARK} />
        {[84, 68, 52, 37].map((y) => (
          <rect key={y} x="57.6" y={y} width="8.8" height="1.8" rx="0.8" fill={BAMBOO_NODE} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[62, 26]} rotate={sway}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={n % 2 === 0 ? PALETTE.leafDark : PALETTE.leaf} width={3.6} />
        ))}
      </Layer>
    </>
  )
}

/** ふいた とき の おと: 音ぷ が くだ から とびだし、音の なみ が ひろがる */
function Sound({ t, from }: { readonly t: number; readonly from: Point }) {
  const show = during(t, BLOW + 0.15, LOWER - 0.1, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.5, 1].map((offset, i) => {
        const p = (((t - BLOW + offset * 1.1) % 1.7) + 1.7) % 1.7 / 1.7
        const x = from[0] + 3 + p * 24 + i * 2
        const y = from[1] - 1 - p * 16 + Math.sin(p * 8 + i) * 2
        return (
          <g key={offset} opacity={Math.sin(p * Math.PI)} fill={NOTE} stroke={NOTE} transform={`translate(${x} ${y}) scale(1.5) translate(${-x} ${-y})`}>
            <path d={`M${x + 1.8} ${y} v-5.6 l3.2 -1 v4.4`} fill="none" strokeWidth="0.9" strokeLinecap="round" />
            <ellipse cx={x} cy={y} rx="2" ry="1.4" strokeWidth="0" />
          </g>
        )
      })}
      {[0, 1, 2].map((i) => {
        const pulse = (((t * 1.8 + i * 0.33) % 1) + 1) % 1
        return <path key={i} d={`M${from[0] + 2 + pulse * 8} ${from[1] - 2 - pulse * 3} q${1.6 + pulse} ${2 + pulse * 3} 0 ${4 + pulse * 6}`} fill="none" stroke="#f4a9bf" strokeWidth="0.9" strokeLinecap="round" opacity={1 - pulse} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const w = walk(t, { from: STAND_X - 46, to: STAND_X, start: WALK, end: ARRIVE, build: 'child', height: HEIGHT, step: 14 })
  const near = tubeNear(t, w.x)
  const far = tubeFar(near, tubeTilt(t))
  const dx = far[0] - near[0]
  const dy = far[1] - near[1]
  const unit = Math.hypot(dx, dy)
  const along = (d: number): Point => [near[0] + (dx / unit) * d, near[1] + (dy / unit) * d]
  const nearHand = along(5)
  const farHand = along(11.5)
    const air = during(t, BLOW, LOWER, 0.15)
  const puff = air > 0 ? Math.abs(wave(t, 0.9)) : 0
  const face = t < PEEK ? 'normal' : t < WONDER ? 'surprised' : t < MOUTH ? 'worried' : t < BLOW + 1.1 ? 'strain' : 'joy'
  const walking = t < ARRIVE
  // あるいている ときは うでの かたちを 手で もつ ぶん だけ 上書きする
  const pose = { ...w.pose, leftArm: { to: nearHand }, rightArm: { to: farHand }, torso: walking ? 2 : puff * 0.8 }
  const person = { ...w, y: GROUND, pose, face } as const
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bamboo t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Person {...person} look={LOOKS.girl} held={<Tube a={near} b={far} air={air} flow={t} />} />
          <Sigh x={HEAD[0] + 2} y={HEAD[1] + 3} p={span(t, LOWER + 0.1, LOWER + 0.9, easeOut)} show={during(t, LOWER + 0.1, LOWER + 0.9, 0.2)} />
          <Question x={HEAD[0] + 5} y={HEAD[1] - HEAD_R - 6} show={during(t, WONDER + 0.1, MOUTH - 0.2, 0.2)} t={t} />
        </Layer>
        <Sound t={t} from={tubeFar(LIPS, 7)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '竹が のびる', sound: 'pop' },
    { at: WALK, label: '竹の くだ を もって あるいてくる' },
    { at: PEEK, label: 'くだ の なかを のぞく' },
    { at: WONDER, label: 'なかは からっぽ?' },
    { at: BLOW, label: 'ふうっと ふくと、いきが とおって おとが でる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '管 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
