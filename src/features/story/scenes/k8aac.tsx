/*
 * 説(とく・せつめい): おにいさんが ことばで、ゲームの ルールを わかりやすく おしえる。
 *
 * ほね(画と絵の対応)
 *   言(1〜7画目)  … おにいさんの「ことば」。ふきだし の 中の 3本の 文の線(2・3・4画目)と、
 *                    ゲームばん(口 = 5〜7画目)を のせた 小さな つくえ のあたり
 *   兌(8〜14画目) … 「わかった!」と 気づいて よろこぶ 子ども(あたま・かお = 口、うで と あし = 八・儿)
 *   (字と ぴったりは 重ねない。だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   小さな つくえ に ゲームばん が 出る
 *   → 子どもが あるいてきて、ばんを 見て「?」と こまる
 *   → おにいさんが ふきだし で ことば を 言いながら、こま を うごかして ルール を みせる
 *   → 子どもが「はっ」と 気づいて、にっこり。とびあがって 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「説」が のこる
 *
 * 人は Person。あるきは walk。おにいさんは teen、子どもは child(背は 体格 どおり)。
 * つくえ・ゲームばん・ふきだし は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '説'

/** くぎり の時間(秒) */
const KID_FROM = 0.7
const KID_ARRIVE = 2.3
/** おにいさんが 話しはじめる */
const TALK = 3.4
/** 話が おわって、子どもが 気づく */
const GOT_IT = 5.5
const CHEER = 5.9
const INK = 7.3
const DONE = 10.9
const DURATION = 11.6

const GROUND = 96
const KID_X = 24
const KID_HEIGHT = 44
const BRO_X = 70
const BRO_HEIGHT = 52

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── つくえ と ゲームばん(つくえの 上の 面 は y = 78) ───── */
const TABLE_L = 36
const TABLE_R = 62
const TABLE_TOP = 78
const WOOD = '#c98f57'
const WOOD_DARK = '#a5764b'
/** ばん の 上の点。u は 左→右、v は おく→てまえ(0〜1)。すこし 上から 見た ひらたい 形 */
const boardPoint = (u: number, v: number): Pt => [41 - 2.5 * v + u * (16 + 5 * v), 71.5 + 6 * v]
/** ばんの マス(3 x 3)の まんなか */
const cell = (i: number, j: number): Pt => boardPoint((i + 0.5) / 3, (j + 0.5) / 3)

/** 赤い こま の とおる マス(ルールの せつめいで、1マス ずつ すすむ) */
const REDS: readonly Pt[] = [cell(0, 2), cell(1, 1), cell(2, 0)]
/** こま を うごかす タイミング */
const MOVES: readonly (readonly [number, number])[] = [[3.9, 4.4], [4.7, 5.2]]

function redPiece(t: number): Pt {
  const a = span(t, MOVES[0][0], MOVES[0][1], easeInOut)
  const b = span(t, MOVES[1][0], MOVES[1][1], easeInOut)
  const first: Pt = [lerp(REDS[0][0], REDS[1][0], a), lerp(REDS[0][1], REDS[1][1], a) - Math.sin(a * Math.PI) * 2]
  return [lerp(first[0], REDS[2][0], b), lerp(first[1], REDS[2][1], b) - Math.sin(b * Math.PI) * 2]
}

function Piece({ at, color }: { readonly at: Pt; readonly color: string }) {
  return (
    <>
      <ellipse cx={at[0]} cy={at[1] + 0.9} rx="2" ry="1" fill="#000000" opacity="0.14" />
      <ellipse cx={at[0]} cy={at[1]} rx="1.9" ry="1.5" fill={color} />
      <ellipse cx={at[0] - 0.5} cy={at[1] - 0.5} rx="0.7" ry="0.5" fill="#ffffff" opacity="0.5" />
    </>
  )
}

function GameTable({ t }: SceneProps) {
  const pop = span(t, 0.05, 0.6, backOut)
  const gridLines: string[] = []
  for (let k = 0; k <= 3; k += 1) {
    const a = boardPoint(k / 3, 0)
    const b = boardPoint(k / 3, 1)
    const c = boardPoint(0, k / 3)
    const d = boardPoint(1, k / 3)
    gridLines.push(`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`, `M${c[0]} ${c[1]} L${d[0]} ${d[1]}`)
  }
  const corners = [boardPoint(0, 0), boardPoint(1, 0), boardPoint(1, 1), boardPoint(0, 1)].map((p) => p.join(' ')).join(' L')
  const red = redPiece(t)
  const piecesIn = span(t, 0.45, 0.8, backOut)
  return (
    <Layer scale={pop} origin={[49, GROUND]}>
      <ellipse cx="49" cy="97" rx="15" ry="1.8" fill="#000000" opacity="0.1" />
      <rect x={TABLE_L + 3} y={TABLE_TOP} width="3" height={GROUND - TABLE_TOP} rx="1" fill={WOOD_DARK} />
      <rect x={TABLE_R - 6} y={TABLE_TOP} width="3" height={GROUND - TABLE_TOP} rx="1" fill={WOOD_DARK} />
      <rect x={TABLE_L} y={TABLE_TOP} width={TABLE_R - TABLE_L} height="3.4" rx="1.2" fill={WOOD} />
      <path d={`M${corners} Z`} fill="#fff4d6" />
      <path d={gridLines.join(' ')} stroke="#c9b27c" strokeWidth="0.45" fill="none" />
      <Layer scale={piecesIn} origin={[49, 76]}>
        <Piece at={cell(2, 2)} color="#4f8fe0" />
        <Piece at={cell(0, 0)} color="#4f8fe0" />
        <Piece at={cell(1, 2)} color="#f2c230" />
        <Piece at={red} color="#e5463b" />
      </Layer>
    </Layer>
  )
}

/* ───── ふきだし(おにいさんの ことば。3本の 文) ───── */
const BUBBLE = { x: 12, y: 10, w: 40, h: 33 }
const LINE_Y: readonly number[] = [19, 27, 35]
const LINE_W: readonly number[] = [28, 22, 25]

function Speech({ t, head }: { readonly t: number; readonly head: Pt }) {
  const show = during(t, TALK - 0.05, GOT_IT - 0.1, 0.25)
  if (show <= 0) return null
  const pop = 0.85 + 0.15 * span(t, TALK - 0.05, TALK + 0.25, backOut)
  const tailX = BUBBLE.x + BUBBLE.w
  return (
    <Layer opacity={Math.min(1, show)} scale={pop} origin={[tailX, BUBBLE.y + BUBBLE.h]}>
      <rect x={BUBBLE.x} y={BUBBLE.y} width={BUBBLE.w} height={BUBBLE.h} rx="7" fill="#ffffff" />
      {/* しっぽ: おにいさんの くち の ほうへ */}
      <path d={`M${tailX - 4} ${BUBBLE.y + BUBBLE.h - 4} L${head[0] - 7} ${head[1] - 3} L${tailX - 9} ${BUBBLE.y + BUBBLE.h + 1} Z`} fill="#ffffff" />
      {LINE_Y.map((y, i) => {
        const p = span(t, TALK + 0.2 + i * 0.5, TALK + 0.65 + i * 0.5, easeOut)
        return <path key={y} d={`M${BUBBLE.x + 5} ${y} h${LINE_W[i] * p}`} stroke="#5b6b8c" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      })}
    </Layer>
  )
}

/* ───── 人 ───── */
const HANG: Limb = { swing: 3, bend: 8 }
/** よろこんで バンザイ(子どもは 右むき) */
const BANZAI: Limb = { swing: 172, bend: 2 }

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: KID_FROM, end: KID_ARRIVE, build: 'child', height: KID_HEIGHT })
  const up = span(t, CHEER, CHEER + 0.3, easeOut)
  const hop = Math.max(0, Math.sin(span(t, CHEER, CHEER + 0.8) * Math.PI * 2)) * 3.2 * (1 - span(t, CHEER + 0.8, CHEER + 0.82))
  const hopping = t >= CHEER && t < CHEER + 0.8
  const down = 1 - span(t, CHEER + 1.7, CHEER + 2.1)
  const arms = up * down
  const waiting = t >= KID_ARRIVE && t < GOT_IT
  const face = t < KID_ARRIVE ? 'normal' : t >= CHEER ? 'joy' : t >= GOT_IT ? 'surprised' : t >= TALK + 0.4 ? 'normal' : 'worried'
  const bob = wave(t, 0.4) * (t >= CHEER && t < CHEER + 2 ? 3 : 0)
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: hopping ? hop : 0,
    gaze: 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + (hopping ? wave(t, 0.36) * 14 : 0),
    pose: {
      ...walking.pose,
      leftArm: arms > 0 ? mixLimb(walking.pose.leftArm ?? HANG, BANZAI, arms) : walking.pose.leftArm,
      rightArm: arms > 0 ? mixLimb(walking.pose.rightArm ?? HANG, { swing: 165, bend: 4 }, arms) : walking.pose.rightArm,
      // ばんを のぞきこむ(つくえの ほうへ すこし かがむ)
      torso: waiting ? 4 : bob * 0.3,
      head: waiting ? 4 + wave(t, 1.6) : -3,
    },
  }
}

function brotherAt(t: number): PersonProps {
  const red = redPiece(t)
  const pointing = span(t, TALK - 0.2, TALK + 0.3, easeInOut) * (1 - span(t, GOT_IT, GOT_IT + 0.4, easeInOut))
  const point: Limb = { to: [red[0] + 0.5, red[1] - 1] }
  const talking = t >= TALK && t < GOT_IT
  // 話す あいだ は くち を ぱくぱく
  const face = talking ? (wave(t, 0.5) > 0.2 ? 'joy' : 'smile') : t >= GOT_IT ? 'joy' : 'smile'
  return {
    x: BRO_X,
    y: GROUND,
    build: 'teen',
    height: BRO_HEIGHT,
    facing: 'left',
    look: LOOKS.student,
    face,
    gaze: 0,
    gazeY: pointing > 0.5 ? 0.6 : 0,
    opacity: span(t, 0.1, 0.35),
    pose: {
      // 左むき では てまえ の 手 = 右手
      rightArm: pointing > 0 ? mixLimb(HANG, point, pointing) : HANG,
      leftArm: HANG,
      torso: 5 * pointing,
      head: 4 * pointing,
    },
  }
}

/** 空を とぶ 小鳥(はじめの にぎやかし) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 0.2, 3.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const kid = kidAt(t)
  const brother = brotherAt(t)
  const kidHead = personRig(kid).world.head
  const broHead = personRig(brother).world.head
  const kidR = personRig(kid).body.headR * personRig(kid).scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <PassingBird t={t} />
        <GameTable t={t} />
        <Person {...brother} />
        <Person {...kid} />
        <Question x={kidHead[0] + 1} y={kidHead[1] - kidR - 6} show={during(t, KID_ARRIVE - 0.2, TALK + 0.9, 0.25)} t={t} />
        <Speech t={t} head={broHead} />
        <Notice x={kidHead[0]} y={kidHead[1]} r={kidR} show={during(t, GOT_IT, GOT_IT + 0.7, 0.15)} dir={-1} />
        <Hearts t={t} x={kidHead[0] + 7} y={kidHead[1] - kidR - 2} show={during(t, CHEER + 0.2, INK - 0.2, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ゲームばん が 出る', sound: 'pop' },
    { at: KID_FROM, label: '子どもが やってきて、ばんを 見て こまる' },
    { at: TALK, label: 'おにいさんが ことばで ルールを おしえる', sound: 'pop' },
    { at: GOT_IT, label: 'はっ! わかった', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '説 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
