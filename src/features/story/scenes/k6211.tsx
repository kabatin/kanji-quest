/*
 * 我(われ): ぎざぎざの はの「のこぎり」の かたち。(じぶん の ことを いう字に かりた)
 *
 * ほね(画と絵の対応)  ※この字は 分けない 1つの絵
 *   のこぎり の 形 が 字の もと。ぎざぎざの は(5・6画目 のあたり)と、てのひら ぐらいの え(3画目 のあたり)。
 *   さいごに ほね が 白く ひかって、絵が うすくなり、7画が 書きじゅんどおりに 書かれる。
 *
 * ながれ
 *   のこぎり を もった 子が あるいてくる → 道に ころがった 大きな 丸太 を 見つけて「はっ」
 *   → のこぎり を かまえて ごしごし ひく(あせ・おがくず)→ ぱかっと 切れて ひとつ ころがる
 *   → 子が にっこり → ほね が ひかって、絵が うすくなり、字「我」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '我'

/** くぎり の時間(秒) */
const WALK_END = 2.1
const NOTICE = 2.2
const RAISE = 2.9
const SAW_START = 3.5
const CUT = 6.5
const INK = 8.0
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const CHILD_X = 40
const CHILD_HEIGHT = 44

/** 丸太: 2つの 台の 上に ねかせる。切るのは 左はし の ちかく */
const LOG_LEFT = 50
const LOG_RIGHT = 100
const LOG_TOP = 74
const LOG_BOTTOM = 87
const KERF_X = 67
/** のこぎり の は の 長さ と むき(画面の 角度。0 = 右、90 = 下) */
const BLADE_LENGTH = 26
const WORK_ANGLE = 40
const CARRY_ANGLE = 150
/** 手(もち手)から きりくち まで の きょり */
const HAND_TO_KERF = 14

/** のこぎり の は を ひく はば。ひくほど すこし ふかく はいる */
function cutDepth(t: number) {
  return span(t, SAW_START + 0.2, CUT - 0.1) * (LOG_BOTTOM - LOG_TOP)
}

function sawing(t: number) {
  return during(t, SAW_START, CUT, 0.15)
}

/** のこぎり。もち手 が (x, y) で、は が angle の むき へ のびる */
function Saw({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  const teeth = 9
  const step = BLADE_LENGTH / teeth
  // は の した がわ(切る がわ)は ぎざぎざ。ぎざぎざ は 先へ むかって とがる
  let edge = ''
  for (let i = 0; i < teeth; i++) {
    edge += ` L${(5 + (i + 0.5) * step * 0.9).toFixed(2)} 3.6 L${(5 + (i + 1) * step * 0.9).toFixed(2)} 2.2`
  }
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)})`}>
      {/* は */}
      <path d={`M4 -2.2 L${(5 + BLADE_LENGTH * 0.9).toFixed(2)} -1.6 L${(5 + BLADE_LENGTH * 0.9).toFixed(2)} 2.2 L5 2.2${edge} Z`} fill="#cfd8de" />
      <path d={`M4 -2.2 L${(5 + BLADE_LENGTH * 0.9).toFixed(2)} -1.6`} stroke="#f2f6f8" strokeWidth="0.9" strokeLinecap="round" />
      {/* もち手 */}
      <rect x="-4.4" y="-2.8" width="8" height="5.2" rx="2" fill="#c4813f" />
      <rect x="-2.8" y="-1.3" width="4" height="2" rx="1" fill="#8f5a2a" />
    </g>
  )
}

/** 丸太 を のせる 台(A の形) */
function Trestle({ x }: { readonly x: number }) {
  return (
    <>
      <path d={`M${x - 6} ${GROUND + 1} L${x - 1.6} ${LOG_BOTTOM} L${x + 1.6} ${LOG_BOTTOM} L${x + 6} ${GROUND + 1} L${x + 3.6} ${GROUND + 1} L${x} ${LOG_BOTTOM + 5} L${x - 3.6} ${GROUND + 1} Z`} fill={PALETTE.barkDark} />
      <rect x={x - 3} y={LOG_BOTTOM - 0.4} width="6" height="2.2" rx="0.8" fill={PALETTE.bark} />
    </>
  )
}

/** 丸太 の 一かたまり(木目つき) */
function LogPiece({ left, right }: { readonly left: number; readonly right: number }) {
  const w = right - left
  return (
    <g>
      <rect x={left} y={LOG_TOP} width={w} height={LOG_BOTTOM - LOG_TOP} rx="2.4" fill={PALETTE.bark} />
      <rect x={left} y={LOG_TOP} width={w} height="3.4" rx="1.7" fill="#a67349" opacity="0.8" />
      <path d={`M${left + 3} ${LOG_TOP + 6.5} h${Math.max(0, w - 8)} M${left + 5} ${LOG_TOP + 10} h${Math.max(0, w - 12)}`} stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.8" />
    </g>
  )
}

/** 切りくち の ぎざぎざ の みぞ */
function Kerf({ depth }: { readonly depth: number }) {
  if (depth <= 0) return null
  return <path d={`M${KERF_X - 1.5} ${LOG_TOP} L${KERF_X + 1.5} ${LOG_TOP} L${KERF_X + 0.5} ${LOG_TOP + depth} L${KERF_X - 0.5} ${LOG_TOP + depth} Z`} fill="#4a2f1e" />
}

/** おがくず: きりくち から ぱらぱら おちる */
function Sawdust({ t }: { readonly t: number }) {
  const show = sawing(t)
  if (show <= 0) return null
  const startY = LOG_TOP + cutDepth(t) * 0.9
  return (
    <g fill="#f0d9a8" opacity={show}>
      {[0, 0.27, 0.55, 0.8].map((offset, i) => {
        const p = (((t * 1.6 + offset) % 1) + 1) % 1
        return <circle key={i} cx={KERF_X - 4 + i * 2.6 + p * (i % 2 ? 2 : -2)} cy={Math.min(GROUND - 1, startY + 4 + p * (GROUND - startY - 4))} r={0.9 + (i % 2) * 0.3} opacity={1 - p * 0.6} />
      })}
    </g>
  )
}

/** 切れた 左の かたまり。ぱかっと 外れて、台から おちて ごろんと ころがる */
function CutChunk({ t }: SceneProps) {
  const fall = span(t, CUT, CUT + 0.55)
  const drop = fall * fall * (GROUND - LOG_BOTTOM - 0.5)
  const tilt = easeOut(span(t, CUT, CUT + 0.7)) * 7
  const bounce = Math.max(0, Math.sin(span(t, CUT + 0.55, CUT + 0.95) * Math.PI)) * 3
  const slide = easeOut(span(t, CUT + 0.3, CUT + 1.2)) * 1
  const cx = (LOG_LEFT + KERF_X) / 2
  return (
    <Layer x={slide} y={drop - bounce} rotate={tilt} origin={[cx, LOG_BOTTOM]}>
      <LogPiece left={LOG_LEFT} right={KERF_X - 1} />
    </Layer>
  )
}

/** 子の ようす。あるく → 見つける → のこぎりを かまえる → ひく → ほっと にっこり */
function childAt(t: number) {
  const w = walk(t, { from: -16, to: CHILD_X, start: 0.5, end: WALK_END, build: 'child', height: CHILD_HEIGHT, armSwing: 14 })
  const raise = span(t, RAISE, RAISE + 0.6, easeInOut)
  const lower = span(t, CUT + 0.5, CUT + 1.3, easeInOut)
  const work = Math.max(0, raise - lower)
  const stroke = sawing(t) > 0 ? wave(t, 0.62) * 3.4 * sawing(t) : 0
  const depth = cutDepth(t)
  // きりくち を とおる 線 の 上 に、もち手 を おく(ひくと 手 が 線の うえ を いったりきたり)
  const dir = (WORK_ANGLE * Math.PI) / 180
  const cross: readonly [number, number] = [KERF_X, LOG_TOP + depth * 0.85]
  const handWork: readonly [number, number] = [
    cross[0] - Math.cos(dir) * (HAND_TO_KERF - stroke),
    cross[1] - Math.sin(dir) * (HAND_TO_KERF - stroke),
  ]
  const hang = { swing: 6, bend: 10 }
  const stand: PersonPose = { ...w.pose }
  const sawArm = mixLimb(t < WALK_END ? (w.pose.leftArm ?? hang) : hang, { to: handWork }, work)
  const steady = mixLimb(t < WALK_END ? (w.pose.rightArm ?? hang) : hang, { to: [LOG_LEFT + 3.5, LOG_TOP - 1.5] }, work)
  const bend = work * 8
  const pose: PersonPose = { ...stand, leftArm: sawArm, rightArm: steady, torso: (stand.torso ?? 0) + bend, head: work * 6 }
  const done = span(t, CUT + 0.9, CUT + 1.3)
  const face = t < WALK_END ? 'normal' : t < RAISE ? 'surprised' : t < SAW_START ? 'normal' : t < CUT + 0.1 ? 'strain' : done > 0 ? 'joy' : 'surprised'
  const angle = mix(t, RAISE, RAISE + 0.6, CARRY_ANGLE, WORK_ANGLE, easeInOut) * 1 + (t > CUT + 0.5 ? (CARRY_ANGLE - WORK_ANGLE) * lower : 0)
  return { placement: { ...w, y: GROUND, pose, face, look: LOOKS.girl } as const, angle, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const { placement, angle } = childAt(t)
  const rig = personRig(placement)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const logIn = span(t, 0, 0.7, backOut)
  const chunkFree = t >= CUT
  const happy = during(t, CUT + 0.9, INK - 0.1, 0.3)
  const sweatShow = during(t, SAW_START + 0.6, CUT - 0.2, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scale={logIn} origin={[75, GROUND]}>
          <Trestle x={80} />
          <Trestle x={95} />
          {chunkFree && <CutChunk t={t} />}
          {chunkFree ? <LogPiece left={KERF_X + 1} right={LOG_RIGHT} /> : <LogPiece left={LOG_LEFT} right={LOG_RIGHT} />}
          {!chunkFree && <Kerf depth={cutDepth(t)} />}
          {chunkFree && <Kerf depth={LOG_BOTTOM - LOG_TOP} />}
        </Layer>
        <Person {...placement} />
        <Saw x={hand[0]} y={hand[1]} angle={angle} />
        <Notice x={head[0] + 4} y={head[1] - 2} r={5} show={during(t, NOTICE, RAISE, 0.15)} dir={1} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={sweatShow} />
        <Sawdust t={t} />
        <g opacity={happy}>
          <Bird x={88 - span(t, CUT + 0.9, INK) * 4} y={52} t={t} flying={false} />
        </g>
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
    { at: 0, label: 'のこぎり を もった 子が あるいてくる', sound: 'pop' },
    { at: NOTICE, label: '大きな 丸太 を 見つけた' },
    { at: SAW_START, label: 'ぎざぎざの は で ごしごし ひく' },
    { at: CUT, label: 'ぱかっと 切れた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '我 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
