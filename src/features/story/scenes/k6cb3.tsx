/*
 * 河(か・かわ): 大きな 川を、ふねが ゆったり くだって いく。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(さんずい) … 水の おおきな しぶき・水玉(ふねの まわりの なみ)
 *   4画目(一)         … 空の 雲 / とおくの きし
 *   5〜7画目(口)       … ふね と 子ども
 *   8画目(亅)         … むこう岸 から ながれる 川すじ
 *   (字の 画は 絵と だいたい おなじ あたりに くる。人や ふねは 正しい形を 守る)
 *
 * ながれ
 *   ひろい 川を 見て、子どもが びっくり・ふあん → ふねが 水に のって ゆっくり ながされる
 *   → 子どもは ほっと にっこり(魚が はねて、小鳥が とぶ)
 *   → ほね が ひかって、絵が うすくなり、字「河」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, PALETTE, Person, posture, River, Sweat } from '../sceneFigures'

const CHAR = '河'

/** くぎり の時間(秒) */
const ARRIVE = 0.4
const CALM = 2.8
const INK = 6.6
const DONE = 9.6
const DURATION = 10.5

/** 川の うえの きし の y と はば */
const RIVER_Y = 52
const RIVER_W = 38
/** ふねの 水面 の y(川の なか ほど) */
const WATER_Y = 77

/** ふね。水面が ふねの まんなか。ぼんやり ゆれる */
function Boat({ x, y, tilt }: { readonly x: number; readonly y: number; readonly tilt: number }) {
  return (
    <Layer x={x} y={y} rotate={tilt} origin={[0, 0]}>
      {/* うしろの へり(人の うしろ) */}
      <path d="M-19 -4 L19 -4 L14 6 L-14 6 Z" fill={PALETTE.bark} />
      <path d="M-19 -4 L19 -4 L18.2 -2.4 L-18.4 -2.4 Z" fill="#b98558" />
    </Layer>
  )
}

/** ふねの てまえの かべ(人の ひざ の まえ に 重なる) */
function BoatFront({ x, y, tilt }: { readonly x: number; readonly y: number; readonly tilt: number }) {
  return (
    <Layer x={x} y={y} rotate={tilt} origin={[0, 0]}>
      <path d="M-18.6 -1.4 L18.6 -1.4 L14.4 7 L-14.4 7 Z" fill="#a8744a" />
      <path d="M-17 1.6 L17 1.6" stroke="#d9a877" strokeWidth="1" strokeLinecap="round" />
    </Layer>
  )
}

/** ふねの まわり の なみ(ふね から ひろがる) */
function Wake({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show * 0.9} fill="none" stroke="#e8f6ff" strokeWidth="0.9" strokeLinecap="round">
      <ellipse cx={x} cy={y + 6.4} rx={19 + wave(t, 1.6) * 1.2} ry="2" opacity="0.8" />
      <ellipse cx={x - 4} cy={y + 7.6} rx={24 + wave(t, 1.6, 1) * 1.2} ry="2.6" opacity="0.45" />
    </g>
  )
}

/** 魚が ぴょん と はねる(水しぶき つき) */
function Fish({ t, from }: { readonly t: number; readonly from: number }) {
  const p = span(t, from, from + 1.0)
  if (p <= 0 || p >= 1) return null
  const x = 84 - p * 14
  const y = 86 - Math.sin(p * Math.PI) * 14
  const rot = -50 + p * 100
  return (
    <>
      <g transform={`translate(${x} ${y}) rotate(${rot})`}>
        <ellipse cx="0" cy="0" rx="5" ry="2.3" fill="#f2a54a" />
        <path d="M4 0 L8 -2.6 L8 2.6 Z" fill="#f2a54a" />
        <circle cx="-2.6" cy="-0.5" r="0.5" fill="#3a2a20" />
      </g>
      <g opacity={during(t, from, from + 0.4, 0.1) * 0.9} fill="none" stroke="#e8f6ff" strokeWidth="0.9" strokeLinecap="round">
        <path d="M82 87 q-2 -4 -4 -5 M85 87 q1 -4 3 -5" />
      </g>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const boatX = -12 + 72 * easeInOut(span(t, ARRIVE, INK - 0.6))
  const bob = wave(t, 2.2) * 0.6
  const tilt = wave(t, 2.6, 0.3) * (2.2 - span(t, CALM, CALM + 1) * 1.2)
  // 子どもの 気持ち: びっくり・ふあん → ほっと にっこり → うれしい
  const face = t < CALM ? 'surprised' : t < CALM + 1.4 ? 'normal' : 'smile'
  const worry = during(t, ARRIVE + 0.3, CALM + 0.3, 0.3)
  const y = WATER_Y - 2 + bob
  const kid = { x: boatX - 2, y: y - 1, facing: 'right', pose: posture('sitFloor', 'right') } as const
  // 目線: ひろい 川を 見わたす(はじめ ひだり→ みぎ、あとは 前)
  const gaze = t < CALM ? 1 : 0.6
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0, 0.6)}>
          <River t={t} y={RIVER_Y} width={RIVER_W} flow={1} />
        </Layer>
        <Fish t={t} from={CALM + 1.2} />
        <Layer opacity={span(t, ARRIVE - 0.2, ARRIVE + 0.2)}>
          <Wake t={t} x={boatX} y={y} show={span(t, ARRIVE, ARRIVE + 0.6)} />
          <Boat x={boatX} y={y + 0} tilt={tilt} />
          <Person {...kid} build="child" height={44} look={LOOKS.girl} face={face} gazeY={t < CALM ? -0.4 : 0.2} gaze={gaze} />
          <BoatFront x={boatX} y={y + 0} tilt={tilt} />
          <Sweat t={t} x={boatX + 6} y={y - 24} show={worry} />
        </Layer>
        <Bird x={118 - span(t, CALM + 0.4, CALM + 4.2, easeOut) * 78} y={26 + Math.sin(span(t, CALM + 0.4, CALM + 4.2) * 6) * 4} t={t} flying facing="left" size={0.9} />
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
    { at: 0, label: '大きな 川が ひろがる', sound: 'pop' },
    { at: ARRIVE, label: 'ふねが 川へ でて、子どもが びっくり' },
    { at: CALM, label: 'ゆったり くだって、ほっと にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '河 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
