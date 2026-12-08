/*
 * 講(こうぎ): コーチが、みんなと むかいあって、ことばを くみたてて おしえる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … コーチの 話の ふきだし(1画目 は ふきだしの はじまり、2〜4画目 は 話の 行)
 *   5〜7画目   … 「口」の かたち の 話だい(コーチが 立つ だい)
 *   8〜17画目  … ことば の ブロック が くみあがって できる 木の わく
 *                (8 = 上の はり、9・10 = 2本の はしら、11・12 = よこの はり、13 = まんなかの はしら、
 *                 14 = はこ の かたち、15・16・17 = なかの はり)
 *
 * ながれ
 *   教室。話だい の うしろに コーチが 立ち、子どもたちが あるいてきて むかいあう
 *   → コーチが 話しだす。ふきだし から ことばの ブロック が とんで、ぽん ぽん と 木の わく に くみあがる
 *     (子どもは はじめ「?」、だんだん「わぁ」と 見入る)
 *   → わく が できあがり、子どもたちが「わかった!」と よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「講」が のこる
 *
 * 人は Person(あるきは walk)。コーチ は 話だい の うしろ(話だいは 人の てまえ)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Room, shade, walk } from '../sceneFigures'

const CHAR = '講'

/** くぎり の時間(秒) */
const ARRIVE = 2.3
/** ブロック が とびはじめる */
const BUILD = 2.6
const PIECE_GAP = 0.36
const FLIGHT = 0.3
const GROW = 0.3
const CHEER = 6.7
const INK = 8.3
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const COACH_X = 27.5
const COACH_HEIGHT = 58
const KID_HEIGHT = 44

/** 話だい(口 の かたち)。上の面 と 前の面 */
const LECTERN = { x: 18, top: 70, bottom: 92, width: 22 } as const
/** ふきだし(1〜4画目 の あたり)。ここから ブロック が とぶ */
const BUBBLE = { x: 10, y: 7, width: 33, height: 25 } as const
const MOUTH_OUT: readonly [number, number] = [41, 19]

/** 木の わく を つくる 画の 番号(書き順) */
const FRAME_STROKES = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17] as const
/** 各 画の はじまり(ブロック が とんで いく 先) */
const STROKE_START: Readonly<Record<number, readonly [number, number]>> = {
  8: [48.4, 25.2],
  9: [57.8, 13.9],
  10: [76.3, 9.7],
  11: [52.5, 34.4],
  12: [44, 45.3],
  13: [53.6, 53.4],
  14: [55.5, 54.2],
  15: [68.8, 46.5],
  16: [56, 64.9],
  17: [46.1, 77.1],
}
/** ことばの ブロック の 色(1つずつ ちがう) */
const BLOCK_COLORS = ['#f2a65a', '#6bb7e8', '#f07f9e', '#7ccf8b', '#f5d34f', '#a995e8', '#f2a65a', '#6bb7e8', '#f07f9e', '#7ccf8b'] as const

const WOOD = PALETTE.bark
const WOOD_LIGHT = '#b98458'
const WOOD_BOX = '#cf9d6a'

const pieceStart = (i: number): number => BUILD + i * PIECE_GAP

/** 木の わく: ブロック が とどいた 画から、木が のびて くっつく */
function Frame({ t }: SceneProps) {
  return (
    <>
      {FRAME_STROKES.map((n, i) => {
        const g = span(t, pieceStart(i) + FLIGHT, pieceStart(i) + FLIGHT + GROW, easeOut)
        if (g <= 0) return null
        const box = n === 14
        return (
          <g key={n}>
            <Bone char={CHAR} n={n} color={shade(WOOD, 0.18)} width={box ? 5.2 : 4.4} from={0} to={g} />
            <Bone char={CHAR} n={n} color={box ? WOOD_BOX : WOOD_LIGHT} width={box ? 3.4 : 2.6} from={0} to={g} />
          </g>
        )
      })}
    </>
  )
}

/** ふきだし から とぶ ことばの ブロック(ゆるい ほうぶつせん で とんで、とどくと わく に なる) */
function Blocks({ t }: SceneProps) {
  return (
    <>
      {FRAME_STROKES.map((n, i) => {
        const p = span(t, pieceStart(i), pieceStart(i) + FLIGHT, easeInOut)
        if (p <= 0 || p >= 1) return null
        const [ex, ey] = STROKE_START[n]
        const x = mix(p, 0, 1, MOUTH_OUT[0], ex)
        const y = mix(p, 0, 1, MOUTH_OUT[1], ey) - Math.sin(p * Math.PI) * 7
        const size = 3.2 + Math.sin(p * Math.PI) * 0.6
        return (
          <g key={n} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(p * 200).toFixed(1)})`}>
            <rect x={-size} y={-size} width={size * 2} height={size * 2} rx="1.4" fill={BLOCK_COLORS[i]} />
            <rect x={-size + 0.8} y={-size + 0.8} width={size * 2 - 1.6} height={size - 0.4} rx="0.9" fill="#ffffff" opacity="0.35" />
          </g>
        )
      })}
    </>
  )
}

/** コーチの ふきだし。中の 行が 話すたびに のびる */
function SpeechBubble({ t }: SceneProps) {
  const pop = Math.max(0, span(t, ARRIVE, ARRIVE + 0.35, backOut))
  const out = 1 - span(t, CHEER + 0.2, CHEER + 0.6)
  if (pop <= 0 || out <= 0) return null
  const lineLen = (k: number): number => 7 + 15 * span(t, BUILD + k * 1.1, BUILD + k * 1.1 + 1.0) * (1 - 0.3 * Math.abs(wave(t, 0.9, k)))
  return (
    <Layer scale={pop} origin={[27, 34]} opacity={out}>
      <path d={`M24 32 L27 37.5 L29.5 32 Z`} fill="#ffffff" />
      <rect x={BUBBLE.x} y={BUBBLE.y} width={BUBBLE.width} height={BUBBLE.height} rx="5" fill="#ffffff" />
      <rect x={BUBBLE.x} y={BUBBLE.y} width={BUBBLE.width} height={BUBBLE.height} rx="5" fill="none" stroke="#d9dfe8" strokeWidth="0.8" />
      {[0, 1, 2].map((k) => (
        <rect key={k} x={BUBBLE.x + 4.5} y={BUBBLE.y + 5 + k * 6} width={Math.min(24, lineLen(k))} height="2.4" rx="1.2" fill={['#6bb7e8', '#f2a65a', '#7ccf8b'][k]} />
      ))}
    </Layer>
  )
}

/** 話だい(口 の かたち)。コーチの てまえに おく */
function Lectern() {
  const { x, top, bottom, width } = LECTERN
  return (
    <>
      <rect x={x} y={top} width={width} height={bottom - top} rx="1.6" fill={WOOD_BOX} />
      <rect x={x + 1.6} y={top + 3} width={width - 3.2} height={bottom - top - 4.6} rx="1" fill={shade(WOOD_BOX, 0.1)} />
      <rect x={x - 1.4} y={top - 1.8} width={width + 2.8} height="3.6" rx="1.4" fill={WOOD_LIGHT} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 17)

  // コーチ: 話だいの うしろ。話す あいだ、右手で わく を さして うなずく
  const talk = during(t, ARRIVE, CHEER, 0.2)
  const pointing = wave(t, 0.72) * 6 * talk
  const cheerK = span(t, CHEER, CHEER + 0.5)
  const coach = {
    x: COACH_X,
    y: GROUND,
    build: 'adult',
    height: COACH_HEIGHT,
    facing: 'right',
    look: LOOKS.man,
    face: talk > 0 ? 'smile' : 'normal',
    pose: {
      leftArm: { to: [LECTERN.x + 15, LECTERN.top - 1] },
      rightArm: mixLimb({ swing: 4, bend: 10 }, { swing: 98 + pointing, bend: 14 }, span(t, ARRIVE, ARRIVE + 0.4, easeOut)),
      head: 3 + wave(t, 0.72, 0.2) * 3 * talk - cheerK * 2,
    },
  } as const

  // 子どもたち: あるいてきて、コーチと むかいあう(左むき)
  const kidA = walk(t, { from: 114, to: 58, start: 0.2, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const kidB = walk(t, { from: 126, to: 74, start: 0.4, end: ARRIVE + 0.1, build: 'child', height: KID_HEIGHT - 3 })
  const hop = (phase: number): number => (cheerK > 0 ? Math.abs(wave(t, 0.5, phase)) * 2.4 * span(t, CHEER, CHEER + 0.3) : 0)
  const cheerArms = (k: number) => ({ leftArm: mixLimb({ swing: 4, bend: 8 }, { swing: 140, bend: 30 }, k), rightArm: mixLimb({ swing: 4, bend: 8 }, { swing: 132, bend: 34 }, k) })
  const kidFace = (): 'normal' | 'worried' | 'surprised' | 'joy' => (t < ARRIVE + 0.3 ? 'normal' : t < BUILD + 0.8 ? 'worried' : t < CHEER ? 'surprised' : 'joy')
  const kidPose = (w: typeof kidA) => (t < ARRIVE ? w.pose : { ...w.pose, ...cheerArms(cheerK) })
  const kidAHead = personRig({ ...kidA, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left' }).world.head
  const kidBHead = personRig({ ...kidB, y: GROUND, build: 'child', height: KID_HEIGHT - 3, facing: 'left' }).world.head

  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={84} window={[60, 6, 30, 20]} />
        <Frame t={t} />
        <Layer opacity={span(t, 0.4, 0.8)}>
          <Person {...coach} />
          <Lectern />
        </Layer>
        <SpeechBubble t={t} />
        <Blocks t={t} />
        <Person {...kidB} y={GROUND} look={LOOKS.boy} face={kidFace()} pose={kidPose(kidB)} lift={hop(0.3)} />
        <Person {...kidA} y={GROUND} look={LOOKS.girl} face={kidFace()} pose={kidPose(kidA)} lift={hop(0)} />
        <Question x={kidAHead[0] + 2} y={kidAHead[1] - 11} show={during(t, ARRIVE + 0.2, BUILD + 0.9, 0.25)} t={t} />
        <Question x={kidBHead[0] + 2} y={kidBHead[1] - 10} show={during(t, ARRIVE + 0.4, BUILD + 1.0, 0.25)} t={t + 0.3} size={7} />
        <Hearts t={t} x={kidAHead[0]} y={kidAHead[1] - 8} show={during(t, CHEER + 0.2, INK - 0.1, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.55, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '子どもたちが コーチの まえへ', sound: 'pop' },
    { at: BUILD, label: 'ことばの ブロック を くみたてる', sound: 'pop' },
    { at: CHEER, label: '「わかった!」と よろこぶ', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '講 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
