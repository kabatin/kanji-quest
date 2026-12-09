/*
 * 将(しょうぎ): おじいちゃんと しょうぎ。いたの ばんで、こまを つまんで ぱちん。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(爿 いた)  … しょうぎばん(いた)。1画目の たて線 は 子どもの どう の あたり
 *   4〜10画目(寽 つまむ) … 子どもの 指 が こま を つまんで、ばん の 上へ ぱちん と おく ところ
 *                          (8画目の よこ線 は ばんの 上の たかさ、9画目 は おじいちゃんの どう の あたり)
 *
 * ながれ
 *   へや に ばん が 出る → 子どもは 「どこに おこう?」と こまって 考える(おじいちゃんは にこにこ)
 *   → 指で こまを つまんで、ぱちん! → おじいちゃん「おっ!」とびっくり → 子ども も おじいちゃん も にっこり
 *   → ほね が ひかって、絵が うすくなり、字「将」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { type Expression, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Question, Room, shade, Sweat } from '../sceneFigures'

const CHAR = '将'

/** くぎり の時間(秒) */
const THINK = 1.0
const PINCH = 2.2
const SNAP = 3.4
const SURPRISE = 3.6
const LAUGH = 4.9
const INK = 6.0
const DONE = 8.6
const DURATION = 9.4

const FLOOR = 80
const SEAT = 92
const CHILD_X = 38
const GRANDPA_X = 91

/** ばん の かたち(上の面 は おくが せまい) */
const BAN = { cx: 64, back: 76, front: 84, backHalf: 10, frontHalf: 13, thick: 5,  }
/** こま を おく 場所(ばん の 上) */
const TARGET: readonly [number, number] = [58, 80]
/** こま を つまむ 前の 手の 高さ */
const HOVER: readonly [number, number] = [52, 66]
/** ばん の 手前の はし の 上(まだ おかない) */
const WAVER: readonly [number, number] = [56, 72]

/** すわった ときの うでの かたち(ひざ の 上) */
const SEIZA_ARM = { swing: 30, bend: 50 }
const WOOD = '#d9a45f'
const WOOD_DARK = '#b97f3e'

/** しょうぎばん(ゆか に おく あしつき の ばん) */
function Ban({ pop }: { readonly pop: number }) {
  const { cx, back, front, backHalf, frontHalf, thick } = BAN
  const rows = [0.25, 0.5, 0.75]
  const lineX = (k: number, half: number) => cx - half + 2 * half * k
  return (
    <Layer scale={pop} origin={[cx, SEAT]} opacity={Math.min(1, pop * 2)}>
      <ellipse cx={cx} cy={SEAT + 0.8} rx={frontHalf + 3} ry="2.2" fill="#000000" opacity="0.12" />
      <rect x={cx - frontHalf + 2} y={front + thick} width="3.2" height={SEAT - front - thick} fill={WOOD_DARK} />
      <rect x={cx + frontHalf - 5.2} y={front + thick} width="3.2" height={SEAT - front - thick} fill={WOOD_DARK} />
      <rect x={cx - frontHalf} y={front} width={frontHalf * 2} height={thick} rx="1" fill={WOOD_DARK} />
      <path d={`M${cx - backHalf} ${back} H${cx + backHalf} L${cx + frontHalf} ${front} H${cx - frontHalf} Z`} fill={WOOD} />
      <path
        d={[
          ...rows.map((k) => `M${lineX(k, backHalf)} ${back} L${lineX(k, frontHalf)} ${front}`),
          ...rows.map((k) => `M${cx - backHalf + (frontHalf - backHalf) * -k} ${back + (front - back) * k} H${cx + backHalf + (frontHalf - backHalf) * k}`),
        ].join(' ')}
        stroke={WOOD_DARK}
        strokeWidth="0.45"
        fill="none"
      />
      <path d={`M${cx - backHalf} ${back} H${cx + backHalf} L${cx + frontHalf} ${front} H${cx - frontHalf} Z`} fill="none" stroke={WOOD_DARK} strokeWidth="0.7" />
    </Layer>
  )
}

/** こま(5かくけい)。upright は 立てて 見る、そうでなければ ばん の 上に ふせた 形 */
function Piece({ x, y, upright, rotate = 0, size = 4.4 }: { readonly x: number; readonly y: number; readonly upright: boolean; readonly rotate?: number; readonly size?: number }) {
  const w = size
  const h = size * 1.25
  if (!upright) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <path d={`M0 ${-h * 0.34} L${w * 0.42} ${-h * 0.18} L${w * 0.5} ${h * 0.2} H${-w * 0.5} L${-w * 0.42} ${-h * 0.18} Z`} fill="#f2cf8a" stroke={WOOD_DARK} strokeWidth="0.4" strokeLinejoin="round" />
        <path d={`M${-w * 0.3} 0 H${w * 0.3} M0 ${-h * 0.14} V${h * 0.12}`} stroke="#5a3b2a" strokeWidth="0.45" strokeLinecap="round" />
      </g>
    )
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d={`M0 ${-h * 0.5} L${w * 0.5} ${-h * 0.2} L${w * 0.58} ${h * 0.5} H${-w * 0.58} L${-w * 0.5} ${-h * 0.2} Z`} fill="#f2cf8a" stroke={WOOD_DARK} strokeWidth="0.45" strokeLinejoin="round" />
      <path d={`M${-w * 0.3} ${h * 0.02} H${w * 0.3} M0 ${-h * 0.18} V${h * 0.3}`} stroke="#5a3b2a" strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** 並んでいる ほかの こま(ばん の むこうがわ と てまえ) */
function Others({ show }: { readonly show: number }) {
  const spots: readonly (readonly [number, number])[] = [
    [60, 77.6],
    [65, 77.6],
    [70, 77.6],
    [62, 81.6],
    [74, 82.2],
  ]
  return (
    <g opacity={show}>
      {spots.map(([x, y]) => (
        <Piece key={`${x}-${y}`} x={x} y={y} upright={false} size={3.6} />
      ))}
    </g>
  )
}

/** 子ども の 手 の うごき。手を 出して → まよう → つまむ → ぱちん → もどす */
function handAt(t: number): { readonly end: readonly [number, number]; readonly holding: boolean } {
  const rest: readonly [number, number] = [44, 84]
  const reachIn = span(t, THINK + 0.5, PINCH, easeInOut)
  const toPiece = mixPoint(rest, HOVER, reachIn)
  if (t < PINCH) return { end: toPiece, holding: false }
  // つまんだ まま ゆらゆら まよう → さっと おろす
  const waver = mixPoint(HOVER, WAVER, span(t, PINCH, PINCH + 0.6, easeInOut))
  const sway: readonly [number, number] = [waver[0] + wave(t, 0.9) * 1.2, waver[1] + wave(t, 0.7, 1) * 0.8]
  const snap = span(t, SNAP - 0.3, SNAP, easeOut)
  const down = mixPoint(sway, TARGET, snap)
  const back = span(t, SNAP + 0.5, SNAP + 1.3, easeInOut)
  return { end: mixPoint(down, [44, 84], back), holding: t < SNAP }
}

function mixPoint(a: readonly [number, number], b: readonly [number, number], k: number): readonly [number, number] {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const hand = handAt(t)
  const thinking = t < SNAP
  const surprised = t >= SURPRISE && t < LAUGH
  const nod = Math.max(0, Math.sin(span(t, SNAP - 0.3, SNAP + 0.3) * Math.PI)) * 5

  const childFace: Expression = t < THINK ? 'normal' : thinking ? 'worried' : 'joy'
  const grandpaFace: Expression = t < SURPRISE ? 'smile' : surprised ? 'surprised' : 'joy'
  const childProps = {
    x: CHILD_X,
    y: SEAT,
    build: 'child' as const,
    height: 44,
    facing: 'right' as const,
    look: LOOKS.boy,
    face: childFace,
    pose: {
      ...posture('seiza', 'right'),
      leftArm: mixLimb(SEIZA_ARM, { to: hand.end }, span(t, THINK + 0.3, THINK + 0.9)),
      torso: 5 + nod * 0.6,
      head: 10 + nod * 0.5 + (thinking ? wave(t, 1.4) * 3 : 0),
    },
  }
  const rig = personRig(childProps)
  const fingers = rig.world.arms.left.end
  const grandpaProps = {
    x: GRANDPA_X,
    y: SEAT,
    build: 'elder' as const,
    height: 54,
    facing: 'left' as const,
    look: LOOKS.elder,
    face: grandpaFace,
    pose: {
      ...posture('seiza', 'left'),
      torso: surprised ? -4 : 2,
      head: surprised ? -5 : 4 + wave(t, 2.4) * 1.2,
    },
  } as const
  const grandHead = personRig(grandpaProps).world.head
  const childHead = rig.world.head
  const placed = t >= SNAP
  const pop = span(t, 0.1, 0.7, backOut)
  const burst = span(t, SNAP, SNAP + 0.4, easeOut)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} window={[8, 14, 28, 24]} />
        {/* ひとまとまり を 少し 大きく(下の ゆかを じく) */}
        <Layer scale={1.18} origin={[64, 96]}>
        <Ban pop={pop} />
        <Others show={span(t, 0.5, 0.9)} />
        <Layer opacity={span(t, 0.2, 0.6)}>
          <Person {...grandpaProps} />
          <Person {...childProps} />
        </Layer>
        {placed ? <Piece x={TARGET[0]} y={TARGET[1] - 0.2 + (1 - burst) * -1.5} upright={false} size={4} /> : null}
        {t >= THINK + 0.5 && !placed ? <Piece x={fingers[0]} y={fingers[1] - 2.2} upright rotate={wave(t, 0.9) * 6} /> : null}
        <Question x={childHead[0] + 10} y={childHead[1] - 12} show={during(t, THINK, PINCH + 0.9, 0.25)} t={t} />
        <Sweat t={t} x={childHead[0] - 7} y={childHead[1] - 4} show={during(t, PINCH + 0.2, SNAP - 0.2, 0.2)} />
        {/* ぱちん! の ひびき */}
        <g opacity={during(t, SNAP, SNAP + 0.7, 0.1)} stroke="#ffd24a" strokeWidth="1" strokeLinecap="round">
          {[-70, -35, 0, 35, 70].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180
            const r0 = 4 + burst * 2
            const r1 = r0 + 3.2
            return <path key={deg} d={`M${TARGET[0] + Math.cos(rad) * r0} ${TARGET[1] - 1 + Math.sin(rad) * r0} L${TARGET[0] + Math.cos(rad) * r1} ${TARGET[1] - 1 + Math.sin(rad) * r1}`} />
          })}
        </g>
        <g opacity={during(t, SURPRISE, LAUGH, 0.15)} fill="none" stroke={shade(PALETTE.skin, 0.5)} strokeWidth="0.8" strokeLinecap="round">
          <path d={`M${grandHead[0] - 2.2} ${grandHead[1] - 11} v-3.6 M${grandHead[0] + 2.2} ${grandHead[1] - 11.4} l1.6 -3.2 M${grandHead[0] - 6} ${grandHead[1] - 9.4} l-2 -2.6`} />
        </g>
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おじいちゃんと しょうぎ', sound: 'pop' },
    { at: THINK, label: 'どこに おこう? 子どもは 考える' },
    { at: PINCH, label: '指で こまを つまむ' },
    { at: SNAP, label: 'ぱちん!', sound: 'pop' },
    { at: SURPRISE, label: 'おじいちゃんも にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '将 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
