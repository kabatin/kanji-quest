/*
 * 者(もの・ひと): おじいさんが 朝日の さす へやで まいにち おはなしを 書く。(書く人 = さくしゃ)
 *
 * ほね(画と絵の対応)
 *   1〜4画目(耂 = おじいさん) … へやの 上の ほう。おじいさん は 字の 左うえ に すわって いて、
 *                                  ここは 字に なる ときに 画が ふえる ところ(絵には 線を おかない)
 *   5〜8画目(日 = ひ)          … 朝日の さす しょうじ(戸)。わく が 5・6画目、まんなかの 桟(さん)が 7画目、
 *                                  下の わく が 8画目。戸の 中に 日が のぼる
 *
 * ながれ
 *   へやが できる → おじいさんが すわって「おはなしが うかばない…」と こまる
 *   → 朝日が のぼって、戸から ひかりが さす → はっと して にっこり
 *   → ふでを とって おはなしを 書く(まいにち 書く) → できた! と ふでを あげて よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「者」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, LOOKS, LowTable, mixLimb, PALETTE, Person, personRig, Notice, posture, Question, Room, Tool, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '者'

/** くぎり の時間(秒) */
const SUNRISE = 1.6
const SUNUP = 3.2
const WRITE = 3.9
const WRITE_END = 6.9
const CHEER = 7.1
const INK = 7.7
const DONE = 10.7
const DURATION = 11.6

/** へやの ゆか の ふち(かべ と ゆかの さかい) と、おじいさんが すわる ゆか */
const WALL_FLOOR = 98
const FLOOR = 104
const ELDER_X = 24
const ELDER_HEIGHT = 54
/** ひくい つくえ。いた の てまえ の へり の 高さ と、上の 面 の おくゆき */
const TABLE_WIDTH = 28
const TABLE_HEIGHT = 9
const TABLE_FACE = 4
const PAPER_Y = FLOOR - TABLE_HEIGHT - TABLE_FACE * 0.5
/** 戸(5〜8画目 の わく の 中) */
const DOOR = { x: 41.8, y: 58.2, w: 35.4, h: 34.4 }
const SUMI = '#2b2b2b'
const WOOD = PALETTE.furniture
const SUN_X = 59.4
const SUN_R = 6.4

type Pt = readonly [number, number]

/** 紙の上で ふでが うごく みち。2 ぎょう を 左から 右へ 書く(p は 0〜1) */
function brushPoint(p: number): Pt {
  const row = p < 0.5 ? 0 : 1
  const q = Math.min(1, (p - row * 0.5) / 0.5)
  return [ELDER_X - 7.5 + q * 15, PAPER_Y - 0.9 + row * 1.5 + Math.sin(q * 26) * 0.35]
}

/** 書けた ぶんだけの 線 */
function writtenPath(p: number): string {
  const steps = Math.floor(p * 70)
  let d = ''
  for (let i = 0; i <= steps; i += 1) {
    const [x, y] = brushPoint(i / 70)
    // 2 ぎょうめ の はじまり は 線で つながない
    const jump = i > 0 && i / 70 >= 0.5 && (i - 1) / 70 < 0.5
    d += `${i === 0 || jump ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)} `
  }
  return d
}

/** 円を 水平な 線 y=cut より 上だけ 描く path(日が 戸の したから のぼる ように) */
function cutCircle(cx: number, cy: number, r: number, cut: number): string {
  const h = cut - cy
  if (h >= r) return `M${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy} Z`
  if (h <= -r) return 'M0 0'
  const w = Math.sqrt(r * r - h * h)
  return `M${(cx - w).toFixed(2)} ${cut} A${r} ${r} 0 ${h > 0 ? 1 : 0} 1 ${(cx + w).toFixed(2)} ${cut} Z`
}

/** 戸の 中: そら と のぼる 朝日 と とおりすぎる 小鳥。戸の わくで くりぬく */
function DoorView({ t }: SceneProps) {
  const rise = span(t, SUNRISE, SUNUP, easeOut)
  const sunY = 105 - rise * 37
  const dawn = span(t, SUNRISE - 0.4, SUNUP)
  const flight = span(t, SUNUP + 0.4, SUNUP + 2.2)
  return (
    <>
      <rect x={DOOR.x} y={DOOR.y} width={DOOR.w} height={DOOR.h} fill="#5d6f96" />
      <rect x={DOOR.x} y={DOOR.y} width={DOOR.w} height={DOOR.h} fill="#bfe4f7" opacity={dawn} />
      {/* 日 は 戸の したの へり で きって、へやの ゆかに はみださない */}
      <path d={cutCircle(SUN_X, sunY, SUN_R * 1.7, DOOR.y + DOOR.h)} fill="#ffe48a" opacity={0.35 * rise} />
      <path d={cutCircle(SUN_X, sunY, SUN_R, DOOR.y + DOOR.h)} fill={PALETTE.sun} />
      {/* とおくの おか */}
      <path d={`M${DOOR.x} 92 Q50 85 60 89 T${DOOR.x + DOOR.w} 88 V${DOOR.y + DOOR.h} H${DOOR.x} Z`} fill="#7cae8a" opacity={0.4 + dawn * 0.6} />
      {flight > 0 && flight < 1 && (
        <g opacity={during(t, SUNUP + 0.4, SUNUP + 2.2, 0.25)}>
          <Bird x={DOOR.x + DOOR.w - 5 - flight * 24} y={66 + Math.sin(flight * 6) * 2} t={t} flying size={0.7} facing="left" />
        </g>
      )}
    </>
  )
}

/** 戸の わく(日 の 5〜8画目)。ほんとうに 日の かたち の しょうじ */
function DoorFrame({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.8, backOut)
  return (
    <Layer scale={pop} origin={[59.4, WALL_FLOOR]}>
      <DoorView t={t} />
      {[5, 6, 7, 8].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={n === 7 ? 2.2 : 3} />
      ))}
    </Layer>
  )
}

/** 朝日の ひかり: 戸の したから ゆかへ ひろがる */
function Beam({ t }: SceneProps) {
  const lit = span(t, SUNRISE + 0.6, SUNUP + 0.4)
  if (lit <= 0) return null
  return <path d={`M44 ${WALL_FLOOR} H75 L96 109 H30 Z`} fill="#fff1a8" opacity={0.42 * lit} />
}

/** おじいさんの 場所と かっこう。こまる → はっと → ふでを とって 書く → よろこぶ */
function elderAt(t: number): PersonProps {
  const sit = posture('seiza', 'front')
  const lap = sit.rightArm ?? { swing: 6, bend: -10 }
  const lapLeft = sit.leftArm ?? lap
  const writeP = span(t, WRITE + 0.35, WRITE_END, easeInOut)
  const tip = brushPoint(writeP)
  const gripPt: Pt = [ELDER_X - 7, PAPER_Y - 5]
  const writing: Limb = { to: [tip[0] - 0.8, tip[1] - 4.8], depth: 10 }
  const grip: Limb = { to: gripPt, depth: 10 }
  const cheer: Limb = { swing: 150, bend: 20 + wave(t, 0.45) * 6 }
  // ふでを とる → 書く → あげて よろこぶ
  const right =
    t < WRITE
      ? mixLimb(lap, grip, span(t, WRITE - 0.4, WRITE))
      : t < WRITE_END
        ? mixLimb(grip, writing, span(t, WRITE, WRITE + 0.35))
        : mixLimb(writing, cheer, span(t, CHEER - 0.3, CHEER + 0.3, easeOut))
  const worried = t < SUNRISE + 1.0
  const face = t < SUNUP - 0.2 ? (worried ? 'worried' : 'normal') : t < CHEER ? 'smile' : 'joy'
  const writingNow = t >= WRITE + 0.3 && t < WRITE_END
  return {
    x: ELDER_X,
    y: FLOOR,
    build: 'elder',
    height: ELDER_HEIGHT,
    facing: 'front',
    look: LOOKS.elder,
    face,
    // こまった ときは した、朝日は 右(戸)を 見る、書く ときは 紙
    gaze: t < SUNRISE + 1.0 ? 0 : t < WRITE ? 0.9 : writingNow ? 0 : 0,
    gazeY: t < SUNRISE ? 0.8 : writingNow ? 1 : 0,
    pose: {
      ...sit,
      rightArm: right,
      leftArm: lapLeft,
      torso: writingNow ? 4 : t < SUNRISE ? 3 : 0,
      head: writingNow ? 6 : t < SUNRISE ? 7 : t >= CHEER ? -5 : 0,
    },
  }
}

/** つくえ・紙・書いた 字(ふでの うごき に あわせて ふえる) */
function Desk({ t, brushOnTable }: { readonly t: number; readonly brushOnTable: boolean }) {
  const p = span(t, WRITE + 0.35, WRITE_END, easeInOut)
  return (
    <>
      <LowTable x={ELDER_X} y={FLOOR} width={TABLE_WIDTH} height={TABLE_HEIGHT} top={TABLE_FACE} paper />
      {p > 0 && <path d={writtenPath(p)} fill="none" stroke={SUMI} strokeWidth="0.6" strokeLinecap="round" strokeLinejoin="round" />}
      {brushOnTable && <Tool kind="brush" end={[ELDER_X + 8, PAPER_Y - 1.2]} tip={[ELDER_X + 3.5, PAPER_Y + 0.4]} ink={SUMI} />}
    </>
  )
}

/** はっと 気づく しるし と「?」: 朝日が のぼる まえの こまった 気もち */
function Feelings({ t, head }: { readonly t: number; readonly head: Pt }) {
  return (
    <>
      <Question x={head[0] + 5} y={head[1] - 11} show={during(t, 0.7, SUNRISE + 0.5, 0.25)} t={t} size={1} />
      <Notice x={head[0] + 7} y={head[1] - 6} r={4} show={during(t, SUNRISE + 1.1, SUNUP + 0.5, 0.2)} dir={1} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const elder = elderAt(t)
  const rig = personRig(elder)
  const head = rig.world.head
  const brushInHand = t >= WRITE - 0.1 && t < CHEER + 0.7
  const brushTip: Pt = t < WRITE_END ? brushPoint(span(t, WRITE + 0.35, WRITE_END, easeInOut)) : [ELDER_X + 3, PAPER_Y - 17]
  const writeTip: Pt = t < WRITE + 0.35 ? [ELDER_X - 7.5, PAPER_Y - 0.4] : brushTip
  const tool = brushInHand ? { right: { kind: 'brush' as const, tip: writeTip, ink: SUMI } } : undefined
  const table = (
    <Layer scale={span(t, 0.3, 0.7, backOut)} origin={[ELDER_X, FLOOR]}>
      <Desk t={t} brushOnTable={!brushInHand} />
    </Layer>
  )
  // へやは はじめ うすぐらく、朝日が のぼると あかるく なる
  const dark = mix(t, SUNRISE, SUNUP + 0.4, 0.3, 0)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={WALL_FLOOR} window={null} />
        <DoorFrame t={t} />
        <Beam t={t} />
        <Layer opacity={span(t, 0.2, 0.5)}>
          <Person {...elder} tools={tool} held={table} />
          <Feelings t={t} head={head} />
        </Layer>
        <rect x="-2" y="-2" width="113" height="113" fill="#27345a" opacity={dark} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={56} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'へやが できる。おじいさんが こまっている', sound: 'pop' },
    { at: SUNRISE, label: '朝日が のぼる' },
    { at: SUNUP, label: 'ひかりが さして にっこり', sound: 'pop' },
    { at: WRITE, label: 'まいにち おはなしを 書く' },
    { at: CHEER, label: 'できた! (書く人 さくしゃ)', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '者 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
