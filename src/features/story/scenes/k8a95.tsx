/*
 * 誕(たんじょう): たんじょう日に、みんなが「おめでとう」と いって、せも ぐんと のびた。
 *
 * ほね(画と絵の対応)
 *   言(いう) 1〜7画目 … ひだりがわ。ともだち2人の ふきだし(おめでとう の ことば)。
 *                          1画目 = ふきだしの てっぺんの きらり、2〜4画目 = ことばの 3本の線、
 *                          5〜7画目 = ふたりの 口(ひらいた 口)
 *   延(のびる) 8〜15画目 … みぎがわ。ひな まつりの かざり(8画目)の したで、
 *                          たんじょう日の子が せくらべの 柱で 背が のびる(9〜15画目は 体と 柱の あたり)
 *
 * ながれ
 *   へやに かざりが ならぶ → ともだち2人が はしって くる
 *   → 「おめでとう!」の ふきだし。たんじょう日の子は びっくり → にっこり
 *   → 背が ぐんと のびて、せくらべの 柱に 新しい しるし。紙ふぶきが まう
 *   → ほね が ひかって、絵が うすくなり、字「誕」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, Notice, Person, personRig, posture, Room, walk, type PersonProps } from '../sceneFigures'

const CHAR = '誕'

/** くぎり の時間(秒) */
const ARRIVE = 2.6
const SAY = 2.9
const GROW = 4.7
const INK = 6.6
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** たんじょう日の子 の 場所 と せの 高さ(のびる まえ・あと) */
const KID_X = 74
const HEIGHT_BEFORE = 44
const HEIGHT_AFTER = 49
/** せくらべの 柱 */
const POST_X = 94
const POST_TOP = 34

/** お祝いの かざり(三角の はた を ひもに つなぐ)。8画目 の あたりを ななめに わたる */
const GARLAND_FLAGS = ['#ff8f5a', '#ffd24a', '#7cc4f2', '#e8647a', '#8bd69a'] as const

function garlandPoint(s: number): readonly [number, number] {
  // ひも は ふたつの かべの くぎ(右上・ひだり)の あいだ で すこし たれる
  const [x0, y0] = [92, 9]
  const [cx, cy] = [78, 30]
  const [x1, y1] = [62, 14]
  const u = 1 - s
  return [u * u * x0 + 2 * u * s * cx + s * s * x1, u * u * y0 + 2 * u * s * cy + s * s * y1]
}

function Garland({ t }: SceneProps) {
  const grow = span(t, 0.2, 1.0, easeOut)
  if (grow <= 0) return null
  const steps = 12
  const line = Array.from({ length: steps + 1 }, (_, i) => garlandPoint((i / steps) * grow))
  return (
    <g>
      <polyline points={line.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill="none" stroke="#a9825a" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      {GARLAND_FLAGS.map((color, i) => {
        const s = (i + 0.7) / (GARLAND_FLAGS.length + 0.4)
        if (s > grow) return null
        const [x, y] = garlandPoint(s)
        return <path key={color} d={`M${(x - 3).toFixed(1)} ${y.toFixed(1)} L${(x + 3).toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} ${(y + 7).toFixed(1)} Z`} fill={color} />
      })}
    </g>
  )
}

/** せくらべの 柱。むかしの しるし と、のびた あとの 新しい しるし */
function HeightPost({ t }: SceneProps) {
  const appear = span(t, 0.1, 0.7, easeOut)
  const oldY = GROUND - HEIGHT_BEFORE
  const newY = GROUND - HEIGHT_AFTER
  const newMark = span(t, GROW + 0.7, GROW + 1.2, backOut)
  return (
    <Layer scaleY={appear} origin={[POST_X, GROUND]}>
      <rect x={POST_X - 3} y={POST_TOP} width="6" height={GROUND + 1 - POST_TOP} rx="1.2" fill="#d9b27c" />
      <rect x={POST_X + 0.6} y={POST_TOP} width="2.4" height={GROUND + 1 - POST_TOP} rx="1" fill="#c39a63" />
      {[40, 60, 70, 80, 90].map((y) => (
        <path key={y} d={`M${POST_X - 3} ${y} h2.6`} stroke="#8c6a43" strokeWidth="0.6" strokeLinecap="round" />
      ))}
      {/* さいしょの 高さ(去年の しるし) */}
      <path d={`M${POST_X - 4.6} ${oldY} H${POST_X + 3}`} stroke="#6aa3d6" strokeWidth="1.3" strokeLinecap="round" />
      {/* のびた 高さ(あたらしい しるし)。赤い線が ぽん と ひかれる */}
      <path d={`M${POST_X - 4.6} ${newY} H${POST_X - 4.6 + 8.6 * Math.max(0, Math.min(1, newMark))}`} stroke="#e8505b" strokeWidth="1.5" strokeLinecap="round" />
    </Layer>
  )
}

/** ふきだし。中の 3本の線 が ことば(文字は つかわない) */
function Bubble({ t, x, y, delay }: { readonly t: number; readonly x: number; readonly y: number; readonly delay: number }) {
  const pop = Math.max(0, span(t, SAY + delay, SAY + delay + 0.35, backOut))
  const out = span(t, GROW + 0.3, GROW + 0.7)
  if (pop <= 0 || out >= 1) return null
  return (
    <Layer x={x} y={y} scale={pop * (1 - out) * 1.25} origin={[0, 8]} opacity={1 - out}>
      <rect x={-8.5} y={-8} width="17" height="13" rx="4" fill="#ffffff" stroke="#f1c9d3" strokeWidth="0.6" />
      <path d="M-2 4.6 L0.6 9 L2.6 4.6 Z" fill="#ffffff" />
      {[-4, -0.4, 3.2].map((ly, i) => (
        <path key={ly} d={`M-5.4 ${ly} H${i === 1 ? 5.6 : 3.4 + i}`} stroke={['#e8647a', '#ffa05a', '#6aa3d6'][i]} strokeWidth="1.1" strokeLinecap="round" />
      ))}
    </Layer>
  )
}

/** ともだち。しあいに はしって きて、とまって 「おめでとう」 */
function friend(t: number, to: number, from: number, start: number, build: 'child') {
  return walk(t, { from, to, start, end: ARRIVE, build, height: HEIGHT_BEFORE, step: HEIGHT_BEFORE * 0.4, armSwing: 40 })
}

/** 三角ぼうし(おめでとう の しるし)。あたまの まんなかが 0,0 */
const PARTY_HAT = (
  <g>
    <path d="M-0.55 -0.78 Q0 -2.15 0.55 -0.78 Z" fill="#e8647a" stroke="#e8647a" strokeWidth="0.1" strokeLinejoin="round" />
    <path d="M-0.4 -1.1 L0.4 -1.1" stroke="#ffd24a" strokeWidth="0.14" strokeLinecap="round" />
    <circle cx="0" cy="-2.1" r="0.2" fill="#ffd24a" />
  </g>
)

function kidProps(t: number): PersonProps {
  const grow = span(t, GROW, GROW + 0.7, easeOut)
  const hop = Math.sin(span(t, GROW, GROW + 0.8) * Math.PI) * 3.5
  const surprised = t >= SAY + 0.15 && t < SAY + 1.0
  const happy = t >= SAY + 1.0
  const cheer = t >= GROW
  const wobble = wave(t, 0.9) * 0.6
  return {
    x: KID_X,
    y: GROUND,
    build: 'child',
    height: mix(t, GROW, GROW + 0.7, HEIGHT_BEFORE, HEIGHT_AFTER, backOut),
    facing: 'front',
    look: LOOKS.boy,
    face: cheer ? 'joy' : happy ? 'smile' : surprised ? 'surprised' : 'normal',
    gaze: grow > 0 ? 0 : -0.6,
    pose: cheer ? posture('banzai', 'front') : {},
    lift: hop,
    lean: cheer ? 0 : wobble,
    headwear: PARTY_HAT,
  }
}

/** お祝いの 紙ふぶき(うえから ひらひら) */
function Confetti({ t }: SceneProps) {
  const show = during(t, GROW + 0.2, INK, 0.3)
  if (show <= 0) return null
  const colors = ['#ff8f5a', '#ffd24a', '#7cc4f2', '#e8647a', '#8bd69a']
  return (
    <g opacity={show}>
      {Array.from({ length: 14 }, (_, i) => {
        const p = (((t - GROW + i * 0.37) * 0.45) % 1 + 1) % 1
        const x = 48 + ((i * 29) % 52) + Math.sin(p * 8 + i) * 3
        const y = 4 + p * 70
        return <rect key={i} x={-1} y={-0.6} width="2" height="1.2" rx="0.3" fill={colors[i % colors.length]} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p * 360 + i * 40).toFixed(0)})`} />
      })}
    </g>
  )
}

/** せが のびる ことを あらわす 小さな 上むきの 矢じるし */
function GrowArrows({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, GROW + 0.05, GROW + 1.1, 0.15)
  if (show <= 0) return null
  const p = span(t, GROW, GROW + 1.1)
  return (
    <g opacity={show} stroke="#e8505b" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {[-9, 9].map((dx) => (
        <path key={dx} d={`M${x + dx - 1.8} ${y - p * 4 + 1.8} L${x + dx} ${y - p * 4 - 0.4} L${x + dx + 1.8} ${y - p * 4 + 1.8} M${x + dx} ${y - p * 4 - 0.4} V${y - p * 4 + 4}`} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidProps(t)
  const kidHead = personRig(kid).world.head
  const f1 = friend(t, 14, -34, 0.8, 'child')
  const f2 = friend(t, 30, -14, 0.6, 'child')
  const talking = t >= SAY
  const bounce = talking && t < GROW + 0.7 ? Math.abs(wave(t, 0.5)) * 1.1 : 0
  const faceOf = talking && t < GROW + 1.2 ? 'joy' : 'smile'
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={74} window={null} />
        <Garland t={t} />
        <HeightPost t={t} />
        <Person {...f1} y={GROUND} look={LOOKS.girl} face={faceOf} lift={bounce} />
        <Person {...f2} y={GROUND} look={LOOKS.boy} face={faceOf} lift={bounce * 0.8} />
        <Person {...kid} />
        <Bubble t={t} x={14} y={36} delay={0} />
        <Bubble t={t} x={31} y={30} delay={0.25} />
        <Notice x={kidHead[0]} y={kidHead[1] - 2} r={11} show={during(t, SAY + 0.1, SAY + 0.9, 0.15)} dir={-1} />
        <Hearts t={t} x={kidHead[0] + 10} y={kidHead[1] - 6} show={during(t, SAY + 1.2, GROW, 0.3)} />
        <GrowArrows t={t} x={KID_X} y={GROUND - HEIGHT_AFTER - 4} />
        <Confetti t={t} />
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
    { at: 0, label: 'お祝いの かざり', sound: 'pop' },
    { at: 0.8, label: 'ともだちが はしって くる' },
    { at: SAY, label: '「おめでとう!」', sound: 'pop' },
    { at: GROW, label: '背が ぐんと のびた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '誕 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
