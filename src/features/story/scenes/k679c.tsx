/*
 * 果(か・み): はなが さいた あとに、木の えだに まるい 実が なる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … 木の てっぺんに みのった 大きな まるい 実(わく の 形 と 中の 十字は、字の ほう で 書く)
 *   5画目(一)  … 木の よこに のびた 大きな えだ
 *   6画目(丨)  … 木の みき(実の まんなか を とおって のびる)
 *   7・8画目   … 左右に たれた えだ
 *
 * ながれ
 *   木が そだち、はなが ぽつぽつ さく
 *   → おなかを すかせた 子が あるいてくる(ふう と ためいき)
 *   → 木を 見上げると はなびらが ひらひら おちる(はっ)
 *   → はなの あとに、まるい 実が ぷくっ と ふくらむ
 *   → 子は 大よろこびで ぴょんぴょん。実が つやつや ひかる
 *   → ほね が ひかって、絵が うすくなり、字「果」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, CLOTHES, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Sigh, Notice, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '果'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.3
/** はなびらが おちはじめる */
const PETALS = 3.0
/** 実が ふくらむ */
const SWELL = 3.7
const RIPE = 5.2
const INK = 6.6
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** 子の こし の x(木の みぎがわ。えだ の 先 より そと) */
const KID_X = 101
const KID_HEIGHT = 44

/** 実の まんなか と 大きさ(1〜4画目の わく に だいたい 合わせる) */
const FRUIT_X = 54
const FRUIT_Y = 30.5
const FRUIT_RX = 24
const FRUIT_RY = 16.5

/** はな の 場所(実が できる あたり に さく) */
const FLOWERS: readonly (readonly [number, number])[] = [
  [38, 26],
  [48, 18],
  [62, 18],
  [70, 27],
  [44, 38],
  [60, 39],
  [54, 28],
]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="54" cy="97.6" rx={20 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54, 96]}>
        <path d="M45.5 97 Q51.5 91 50.2 83 L58.6 83 Q57 91 63 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={9.5} />
        <path d="M52.2 66 q1.6 5 0 11 M56 72 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[54, 58]}>
        {[5, 7, 8].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 5 ? 6.2 : 5.4} />
        ))}
      </Layer>
      {/* えだの先の 小さな しげみ */}
      <Layer scale={leaves} origin={[54, 58]} rotate={sway * 0.6}>
        <circle cx="88.5" cy="58" r="6" fill={PALETTE.leafDark} />
        <circle cx="86.5" cy="55.4" r="4.4" fill={PALETTE.leaf} />
        <circle cx="19" cy="61.4" r="5.4" fill={PALETTE.leafDark} />
        <circle cx="20.6" cy="58.8" r="4" fill={PALETTE.leaf} />
        <circle cx="16" cy="88.6" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="90.6" cy="85.4" r="4.4" fill={PALETTE.leafDark} />
      </Layer>
      <Canopy x={54} y={22} r={32} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** ごく ちいさな はな。5まいの はなびら と きいろい しん */
function Blossom({ x, y, size }: { readonly x: number; readonly y: number; readonly size: number }) {
  if (size <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx="0" cy="-1.9" rx="1.5" ry="1.9" fill="#ffd3e0" transform={`rotate(${deg})`} />
      ))}
      <circle r="1.1" fill="#f2b632" />
    </g>
  )
}

/** さいている はな。実が ふくらむ ころ、うすく なって きえる */
function Blossoms({ t }: SceneProps) {
  const fade = 1 - span(t, PETALS, SWELL + 0.4)
  if (fade <= 0) return null
  return (
    <g opacity={fade}>
      {FLOWERS.map(([x, y], i) => (
        <Blossom key={i} x={x} y={y} size={Math.max(0, backOut(span(t, 0.9 + i * 0.12, 1.5 + i * 0.12)))} />
      ))}
    </g>
  )
}

/** はなびら が ひらひら おちる(はな が おわる しるし) */
function Petals({ t }: SceneProps) {
  return (
    <>
      {FLOWERS.map(([x, y], i) => {
        const p = span(t, PETALS + i * 0.12, PETALS + 1.5 + i * 0.12)
        if (p <= 0 || p >= 1) return null
        const px = x + Math.sin(p * 7 + i) * 5 + (i % 2 === 0 ? -1 : 1) * p * 6
        const py = y + p * (94 - y) * 0.78
        return <ellipse key={i} cx={px} cy={py} rx="1.6" ry="1" fill="#ffc4d6" opacity={Math.min(1, (1 - p) * 3)} transform={`rotate(${Math.sin(p * 9 + i) * 60} ${px} ${py})`} />
      })}
    </>
  )
}

/** まるい 実。はなの あとに ぷくっ と ふくらむ。へた と 葉 と つやつや の ひかり つき */
function Fruit({ t }: SceneProps) {
  const grow = Math.max(0, backOut(span(t, SWELL, RIPE - 0.6)))
  if (grow <= 0) return null
  // 実った しゅんかんに、ぽよん と はずむ
  const bounce = 1 + Math.sin(span(t, RIPE - 0.6, RIPE + 0.1) * Math.PI) * 0.05
  // 赤く 色づく
  const ripe = span(t, SWELL, RIPE)
  return (
    <Layer scale={grow * bounce} origin={[FRUIT_X, FRUIT_Y + FRUIT_RY]} rotate={wave(t, 2.6) * 0.8}>
      {/* 実の えだ(へた) と 葉 */}
      <path d={`M${FRUIT_X} ${FRUIT_Y - FRUIT_RY + 2} q-0.6 -4 1.2 -6.6`} fill="none" stroke={PALETTE.barkDark} strokeWidth="1.8" strokeLinecap="round" />
      <path d={`M${FRUIT_X + 1} ${FRUIT_Y - FRUIT_RY - 2} Q${FRUIT_X + 8} ${FRUIT_Y - FRUIT_RY - 7} ${FRUIT_X + 13} ${FRUIT_Y - FRUIT_RY - 2} Q${FRUIT_X + 7} ${FRUIT_Y - FRUIT_RY + 0.6} ${FRUIT_X + 1} ${FRUIT_Y - FRUIT_RY - 2} Z`} fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" />
      <ellipse cx={FRUIT_X} cy={FRUIT_Y} rx={FRUIT_RX} ry={FRUIT_RY} fill={mixColor('#f2b64a', PALETTE.fruit, ripe)} />
      <ellipse cx={FRUIT_X + 3} cy={FRUIT_Y + 3} rx={FRUIT_RX - 3.5} ry={FRUIT_RY - 3} fill={mixColor('#f7c96b', '#f0645a', ripe)} opacity="0.9" />
      {/* つや */}
      <path d={`M${FRUIT_X - 15} ${FRUIT_Y - 3} Q${FRUIT_X - 13} ${FRUIT_Y - 10} ${FRUIT_X - 5} ${FRUIT_Y - 11}`} fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
    </Layer>
  )
}

/** 実が ひかる 小さな きらり(4つ) */
function Glints({ t }: SceneProps) {
  const show = during(t, RIPE - 0.2, INK - 0.1, 0.25)
  if (show <= 0) return null
  const spots: readonly (readonly [number, number, number])[] = [
    [FRUIT_X - 27, FRUIT_Y - 12, 0],
    [FRUIT_X + 28, FRUIT_Y - 6, 0.3],
    [FRUIT_X + 20, FRUIT_Y + 19, 0.6],
    [FRUIT_X - 22, FRUIT_Y + 17, 0.9],
  ]
  return (
    <g opacity={show} fill="#fff6a8" stroke="#f2b632" strokeWidth="0.4">
      {spots.map(([x, y, phase]) => {
        const s = 0.6 + 0.4 * Math.abs(wave(t + phase, 0.9))
        return <path key={phase} d="M0 -3.2 Q0.5 -0.5 3.2 0 Q0.5 0.5 0 3.2 Q-0.5 0.5 -3.2 0 Q-0.5 -0.5 0 -3.2 Z" transform={`translate(${x} ${y}) scale(${s})`} />
      })}
    </g>
  )
}

/** 子の 場所と かっこう。あるく → 見上げる → びっくり → 大よろこび */
function kidAt(t: number): Placement & { readonly face: 'sad' | 'surprised' | 'joy' | 'smile' } {
  const walking = walk(t, { from: KID_X + 28, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const look = span(t, ARRIVE + 0.1, ARRIVE + 0.7, easeInOut)
  const joy = span(t, RIPE - 0.5, RIPE + 0.2, easeOut)
  // 大よろこび: りょうてを 上へ ばんざい
  const hang = { swing: 6, bend: 8 }
  const up = { swing: 128, bend: 6 + wave(t, 0.5) * 5 }
  const base: PersonPose = { rightArm: mixLimb(hang, up, joy), leftArm: mixLimb(hang, { swing: 120, bend: 10 }, joy), head: -12 * look }
  const pose = t < ARRIVE ? { ...walking.pose, torso: 4, head: 8 } : base
  const hop = Math.abs(wave(t - RIPE, 0.55)) * 2.6 * during(t, RIPE, INK - 0.2, 0.15)
  const face = t < ARRIVE + 0.7 ? 'sad' : t < SWELL + 0.5 ? 'surprised' : t < RIPE - 0.4 ? 'smile' : 'joy'
  return { ...walking, y: GROUND, lift: hop, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const head = personRig({ ...kid, build: 'child', height: KID_HEIGHT }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Blossoms t={t} />
        <Petals t={t} />
        <Fruit t={t} />
        <Glints t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={{ ...LOOKS.girl, top: CLOTHES.yellow.top }} />
          <Sigh x={head[0] - 5} y={head[1] + 5} p={span(t, ARRIVE, ARRIVE + 0.8, easeOut)} show={during(t, ARRIVE, ARRIVE + 0.8, 0.2)} dir={-1} />
          <Notice x={head[0]} y={head[1]} r={5.2} show={during(t, PETALS - 0.1, PETALS + 0.7, 0.15)} />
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
    { at: 0, label: '木が そだち、はなが さく', sound: 'pop' },
    { at: WALK, label: 'おなかを すかせた 子が あるいてくる' },
    { at: ARRIVE, label: '木を 見上げて ふう' },
    { at: PETALS, label: 'はなびらが ひらひら おちる', sound: 'pop' },
    { at: SWELL, label: 'まるい 実が ふくらむ' },
    { at: RIPE, label: '実が みのって 子は 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '果 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
