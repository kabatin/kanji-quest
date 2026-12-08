/*
 * 梅(うめ): ふゆの おわり、いちばんに さく 花の 木。さむそうな 子が 見つけて よろこぶ。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木) … ひだりの 梅の木: 1画目 よこの えだ、2画目 みき、3・4画目 たれた えだ
 *   5〜10画目(毎) … みぎの がわ。さむさの 中で 花を まつ 子と、ふくらむ におい(だいたい 同じ 場所)
 *
 * ながれ
 *   はだかの 木が そだつ → 雪の 中で 子が ぶるぶる ふるえる
 *   → 雪が やんで おひさまが 出る → 木の えだに 花が ぽつぽつ ひらく
 *   → 子は 「はっ」と 気づき、花を ゆびさして にっこり、いい においを すう
 *   → 小さな 実が なって、すっぱくて きゅっと なる → ほね が ひかって、絵が うすくなり、字「梅」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Snowfall, type Expression } from '../sceneFigures'

const CHAR = '梅'

/** くぎり の時間(秒) */
const KID = 0.5
/** 雪が やみはじめる */
const CLEAR = 2.8
/** 花が ひらきはじめる */
const BLOOM = 3.7
const NOTICE = 4.4
const POINT = 5.0
const FRUIT = 6.6
const SOUR = 7.0
const INK = 8.0
const DONE = 10.8
const DURATION = 11.4

const GROUND = 96
const KID_X = 72
const KID_HEIGHT = 44

/** 花の ばしょ(えだの 上)。順に ひらく */
const BLOSSOMS: readonly (readonly [number, number])[] = [
  [16, 36.4],
  [36, 34.2],
  [27.6, 19],
  [21.6, 56.6],
  [39.4, 52.6],
  [24, 36.2],
  [31, 26],
  [14.6, 70],
  [41, 33.6],
  [27.2, 49],
]
/** 実に かわる 場所(さいごに 花が のこらない ところ) */
const FRUITS: readonly (readonly [number, number])[] = [
  [14.8, 70.4],
  [40.4, 53.6],
  [20.5, 58.4],
]

/** 花びら 5まい の 梅の 花 */
function Blossom({ x, y, open, size = 1 }: { readonly x: number; readonly y: number; readonly open: number; readonly size?: number }) {
  if (open <= 0) return null
  const bud = Math.min(1, open * 2)
  const bloom = Math.max(0, open * 2 - 1)
  if (bloom <= 0) return <circle cx={x} cy={y} r={1.1 * bud * size} fill="#e8789a" />
  const s = size * (0.4 + 0.6 * bloom)
  return (
    <Layer x={x} y={y} scale={s}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-1.7" rx="1.45" ry="1.6" fill="#ffc4d6" transform={`rotate(${a})`} />
      ))}
      <circle r="0.9" fill="#ffd24a" />
    </Layer>
  )
}

/** 梅の木。冬の はだか の えだ(雪が のる)→ 花 → 実 */
function PlumTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.25, 0.75, backOut)
  const snow = 1 - span(t, CLEAR, CLEAR + 1)
  const fruit = span(t, FRUIT, FRUIT + 0.5, backOut)
  return (
    <>
      <ellipse cx="31" cy="97.6" rx={18 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[31, 96]}>
        <path d="M22 97 Q28.6 91 27.4 83 L34.2 83 Q33 91 39.6 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7.4} />
        <path d="M29.4 58 q1.4 4 0 9 M32 72 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[30.6, 40]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 4.8 : 4.4} />
        ))}
      </Layer>
      {/* えだ の 上の 雪 */}
      <g opacity={snow * boughs} fill={PALETTE.snow}>
        <ellipse cx="20" cy="34.4" rx="6.2" ry="1.5" />
        <ellipse cx="35" cy="31.8" rx="5" ry="1.4" />
        <ellipse cx="40.4" cy="51.6" rx="2.6" ry="1.1" />
      </g>
      {BLOSSOMS.map(([x, y], i) => {
        const open = span(t, BLOOM + i * 0.13, BLOOM + i * 0.13 + 0.7, backOut)
        const gone = i >= 3 && FRUITS.some(([fx, fy]) => Math.abs(fx - x) < 1.5 && Math.abs(fy - y) < 2)
        return <Blossom key={`${x}-${y}`} x={x} y={y} open={gone ? open * (1 - fruit) : open} size={1.1} />
      })}
      {FRUITS.map(([x, y]) => (
        <Layer key={`${x}-${y}`} x={x} y={y + 1.6} scale={fruit}>
          <circle r="2.1" fill="#a9cf55" />
          <circle cx="-0.7" cy="-0.7" r="0.8" fill="#d6ec8c" />
        </Layer>
      ))}
    </>
  )
}

/** 主役の 子。さむくて ふるえる → 気づく → ゆびさす → においを すう → すっぱい */
function Kid({ t }: SceneProps) {
  const pop = span(t, KID - 0.1, KID + 0.5, backOut)
  if (pop <= 0) return null
  const cold = 1 - span(t, CLEAR + 0.6, CLEAR + 1.2)
  const shiver = wave(t, 0.14) * 0.45 * cold
  const face: Expression = t < BLOOM ? 'worried' : t < POINT ? 'surprised' : t < 5.8 ? 'smile' : t < SOUR ? 'closed' : t < SOUR + 0.7 ? 'strain' : 'joy'
  const point = span(t, POINT, POINT + 0.4, easeOut) * (1 - span(t, 5.8, 6.2))
  // さむい とき は りょううで を 体に ひきよせる
  const hug = { swing: 6, bend: 20, fore: 40, foreBend: 80 }
  const rest = { swing: 8, bend: 6 }
  const calm = mixLimb(hug, rest, 1 - cold)
  const right = mixLimb(calm, { swing: 128, bend: 10 }, point)
  const sniff = during(t, 5.6, SOUR, 0.3)
  return (
    <Layer scale={pop} origin={[KID_X, GROUND]}>
      <Person
        x={KID_X + shiver}
        y={GROUND}
        facing="front"
        build="child"
        height={KID_HEIGHT}
        look={{ ...LOOKS.little, top: '#e8647a' }}
        face={face}
        gaze={t < BLOOM ? 0 : -0.9}
        gazeY={t < BLOOM ? 1 : -0.4}
        lift={t > SOUR + 0.7 ? Math.abs(wave(t - SOUR, 0.5)) * 1.5 * during(t, SOUR + 0.7, INK, 0.15) : 0}
        pose={{ rightArm: right, leftArm: calm, head: t < BLOOM ? 6 : -4 - 4 * sniff, torso: t < BLOOM ? 4 * cold : 0 }}
      />
    </Layer>
  )
}

/** 花の いい におい。木から 子へ ながれる ゆるい すじ */
function Scent({ t }: SceneProps) {
  const show = during(t, 5.0, SOUR, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.9} fill="none" stroke="#f08fb0" strokeWidth="0.9" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (((t * 0.5 + offset) % 1) + 1) % 1
        const x = 44 + p * 18
        const y = 46 + p * 12 + Math.sin(p * 9) * 1.8
        return <path key={offset} d={`M${x} ${y} q1.6 -1.6 3.2 0 t3.2 0`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** 花びら が 1まい ひらひら おちる */
function Petal({ t }: SceneProps) {
  const p = span(t, 5.2, 7.6)
  if (p <= 0 || p >= 1) return null
  return <ellipse rx="1.3" ry="0.9" fill="#ffc4d6" transform={`translate(${24 + p * 14 + Math.sin(p * 10) * 3} ${30 + p * 62}) rotate(${Math.sin(p * 8) * 60})`} />
}

/** はるを つげる 小鳥(えだ に とまって うたう) */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 5.4, 6.2, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={70 - arrive * 30} y={6 + arrive * 25.4 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const winter = 1 - span(t, CLEAR, CLEAR + 1.2)
  const head = personRig({ x: KID_X, y: GROUND, facing: 'front', build: 'child', height: KID_HEIGHT }).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={winter} />
        {/* じめん の 雪 */}
        <ellipse cx="54.5" cy="97.4" rx="52" ry="5.4" fill={PALETTE.snow} opacity={winter * 0.9} />
        <PlumTree t={t} />
        <Snowfall t={t} amount={mix(t, 0.8, CLEAR + 0.6, 1, 0, easeInOut)} ground={96} top={-4} />
        <Layer opacity={span(t, KID - 0.1, KID + 0.2)}>
          <Kid t={t} />
          <Notice x={head[0]} y={head[1]} r={7} show={during(t, NOTICE, POINT + 0.3, 0.15)} />
        </Layer>
        <Scent t={t} />
        <Petal t={t} />
        <Songbird t={t} />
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
    { at: 0, label: 'はだかの 木が そだつ', sound: 'pop' },
    { at: KID, label: '雪の 中で 子が ぶるぶる' },
    { at: CLEAR, label: '雪が やんで おひさまが 出る' },
    { at: BLOOM, label: 'えだに 花が ひらく', sound: 'pop' },
    { at: NOTICE, label: '子は「はっ」と 気づく' },
    { at: POINT, label: '花を ゆびさして にっこり。いい におい' },
    { at: FRUIT, label: '実が なって、すっぱい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '梅 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
