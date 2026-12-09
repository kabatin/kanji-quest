/*
 * 糖(とう): おばあちゃんと 子どもが、おこめを ことこと にて、あまい みずあめ を つくる。
 *
 * ほね(画と絵の対応)
 *   米(1〜6画目)… 台所で にる おこめ。おなべの 中の おこめが、字の 左がわ(米)に あたる
 *   唐(7〜16画目)… おなべ・火・おばあちゃん・子ども など、ならんだ 絵 ぜんたい
 *   (字と ぴったり 重ならなくても、だいたい 同じ ばしょ・同じ むき で よい)
 *
 * ながれ
 *   台所。おなべが 火に かかる → おばあちゃんと 子どもが あるいてくる
 *   → おばあちゃんが おこめを ぱらぱら いれる(子どもは 「なに が できるの?」と 見る)
 *   → おたまで ことこと かきまぜる。あわが ぷくぷく、ゆげが のぼる(子どもは まちくたびれる)
 *   → いい においで 子どもが「はっ」。おたまを あげると とろーり あまい みずあめ が たれる
 *   → 子どもは 大よろこび → ほね が ひかって、絵が うすくなり、字「糖」が のこる
 *
 * 人は Person。あるきは walk。おたまは tools の stick、手は おなべの 上で うごかす。
 * おなべ・米つぶ・あわ・ゆげ・みずあめ・米つぼ は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Campfire, Hearts, LOOKS, mixColor, mixLimb, Notice, Person, personRig, Room, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '糖'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 1.85
const POUR = 2.1
const STIR = 3.5
const SNIFF = 5.1
const LIFT = 5.5
const JOY = 6.2
const INK = 7.2
const DONE = 11
const DURATION = 11.8

const FLOOR = 96
type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/* ───── おなべ(ふち の まんなか と 大きさ) ───── */
const POT_X = 54
const RIM_Y = 66
const RIM_RX = 13
const RIM_RY = 3.4
const POT_BOTTOM = 88

/** おばあちゃん の 立つ ばしょ・おたま の さき と 手 の ずれ */
const GRAN_X = 30
const GRAN_HEIGHT = 54
const LADLE_OFFSET: Pt = [7, 11]
/** おこめ を 入れる 手 の 高さ・ばしょ */
const POUR_HAND: Pt = [46, 52]
const KID_X = 84

/** なべの 中身 の 色: みず → ほんのり にごる → あめ色 */
const BROTH_START = '#e8f0ea'
const BROTH_END = '#e8a23a'
const brothColor = (t: number): string => mixColor(BROTH_START, BROTH_END, span(t, STIR - 0.2, SNIFF + 0.2))

/** おこめ の つぶ(ふち の 上 の 場所) */
const GRAINS: readonly Pt[] = [
  [-7, -0.3], [-3, 0.9], [2, -0.8], [6, 0.5], [9, -0.2], [-9, 0.7], [0, 1.2], [4, -1.4], [-5, -1.3], [7.5, 1.1],
]

/** おたま の 先: かきまぜる まる → いっぱい すくって あげる */
function ladleTip(t: number): Pt {
  const a = (t - STIR) * 5.2
  const stir: Pt = [POT_X + Math.cos(a) * 6, RIM_Y + Math.sin(a) * 1.3]
  const lift: Pt = [POT_X + 4, 55]
  return lerpPt(stir, lift, span(t, LIFT, LIFT + 0.55, easeInOut))
}

/** おばあちゃん の ばしょ と かっこう */
function grandmaAt(t: number): PersonProps {
  const w = walk(t, { from: -18, to: GRAN_X, start: WALK_FROM, end: WALK_TO, build: 'elder', height: GRAN_HEIGHT, armSwing: 14 })
  const hang: Limb = { swing: 6, bend: 8 }
  const reach: Limb = { to: POUR_HAND }
  const pourArm = (k: number) => mixLimb(hang, reach, k)
  // おこめ を ぱらぱら: 手を あげて、少し ふる
  const pour = span(t, POUR - 0.3, POUR, easeInOut) * (1 - span(t, POUR + 1.2, POUR + 1.6, easeInOut))
  const rightArm = pourArm(pour)
  // ひだりて は おたま を もって、かきまぜる(おたま の 先 から 手 の ばしょ を きめる)
  const tip = ladleTip(t)
  const handGoal: Pt = [tip[0] - LADLE_OFFSET[0], tip[1] - LADLE_OFFSET[1]]
  const leftArm = mixLimb({ swing: 12, bend: 28 }, { to: handGoal }, span(t, POUR + 1.0, STIR, easeInOut))
  const happy = t >= LIFT + 0.2
  return {
    ...w,
    y: FLOOR,
    look: LOOKS.grandma,
    face: happy ? 'joy' : 'smile',
    pose: t < WALK_TO ? w.pose : { ...w.pose, rightArm, leftArm, torso: 3 + wave(t, 0.5) * 1.5, head: 4 },
  }
}

/** 子ども の ばしょ と かっこう */
function kidAt(t: number): PersonProps {
  const w = walk(t, { from: 128, to: KID_X, start: WALK_FROM + 0.2, end: WALK_TO + 0.1, build: 'child', height: 44 })
  const face = t >= JOY ? 'joy' : t >= SNIFF ? 'surprised' : t >= STIR + 0.4 ? 'worried' : 'normal'
  const cheer = span(t, JOY, JOY + 0.4, easeOut)
  const arm: Limb = mixLimb({ swing: 6, bend: 8 }, { swing: 115, bend: 10 }, cheer)
  return {
    ...w,
    y: FLOOR,
    look: LOOKS.boy,
    face,
    lift: Math.max(0, Math.sin(span(t, JOY + 0.2, JOY + 1.1) * Math.PI * 2)) * 2,
    lean: mix(t, SNIFF, SNIFF + 0.4, 0, 5) * (1 - cheer),
    pose: t < WALK_TO + 0.1 ? w.pose : { ...w.pose, rightArm: arm, leftArm: arm, head: -4 * (1 - cheer) },
  }
}

/** へや の 道具: 米つぼ(ふた つき) と まき */
function RiceJar() {
  return (
    <g>
      <ellipse cx="101" cy="96.6" rx="8" ry="1.8" fill="#000000" opacity="0.1" />
      <path d="M94 74 Q92 88 96 95 L106 95 Q110 88 108 74 Z" fill="#b9824f" />
      <path d="M95 82 Q101 85 107 82" fill="none" stroke="#9a6a3e" strokeWidth="1" strokeLinecap="round" />
      <rect x="93.5" y="71.6" width="15" height="3.4" rx="1.4" fill="#d9a76a" />
      <rect x="99" y="69" width="4" height="3" rx="1.2" fill="#a5764b" />
    </g>
  )
}

/** おなべ: 中身 の 色 と おこめ・あわ・ゆげ・みずあめ */
function Pot({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.7, backOut)
  const landed = span(t, POUR + 0.5, POUR + 1.5)
  const dissolve = 1 - span(t, STIR + 0.6, SNIFF)
  const boil = span(t, STIR - 0.1, STIR + 0.6)
  return (
    <Layer scale={pop} origin={[POT_X, FLOOR]}>
      <Campfire t={t} x={POT_X} y={FLOOR + 1} size={1.25} lit={span(t, 0.2, 0.8)} />
      {/* ほのお が なべ の よこ から のぞく */}
      <path d={`M${POT_X - 13} ${RIM_Y} C${POT_X - 13} 80 ${POT_X - 7} ${POT_BOTTOM} ${POT_X} ${POT_BOTTOM} C${POT_X + 7} ${POT_BOTTOM} ${POT_X + 13} 80 ${POT_X + 13} ${RIM_Y} Z`} fill="#6b6f78" />
      <path d={`M${POT_X - 13} ${RIM_Y + 4} C${POT_X - 12} 78 ${POT_X - 8} 85 ${POT_X - 3} ${POT_BOTTOM - 1} L${POT_X - 6} ${POT_BOTTOM - 2} C${POT_X - 10} 82 ${POT_X - 12} 75 ${POT_X - 13} ${RIM_Y + 4} Z`} fill="#8a8f99" />
      {/* りょうがわ の 持ち手 */}
      <rect x={POT_X - 16} y={RIM_Y + 1} width="4" height="2.4" rx="1.1" fill="#4f535b" />
      <rect x={POT_X + 12} y={RIM_Y + 1} width="4" height="2.4" rx="1.1" fill="#4f535b" />
      <ellipse cx={POT_X} cy={RIM_Y} rx={RIM_RX} ry={RIM_RY} fill="#4f535b" />
      <ellipse cx={POT_X} cy={RIM_Y + 0.4} rx={RIM_RX - 1.6} ry={RIM_RY - 0.9} fill={brothColor(t)} />
      {/* おこめ の つぶ: ういて、にえて とけていく */}
      {GRAINS.map(([dx, dy], i) => {
        const start = POUR + 0.15 + i * 0.1
        const fall = span(t, start, start + 0.5)
        if (fall <= 0) return null
        const gx = POT_X + dx
        const gy = RIM_Y + 0.4 + dy
        const fromX = POUR_HAND[0] + 2
        const x = lerp(fromX, gx, easeOut(fall))
        const y = fall < 1 ? lerp(POUR_HAND[1] + 3, gy, fall * fall) : gy + wave(t + i, 1.7) * 0.3
        return fall < 1 ? (
          <ellipse key={i} cx={x} cy={y} rx="1.3" ry="0.8" fill="#ffffff" stroke="#d8d2c0" strokeWidth="0.2" transform={`rotate(${fall * 120 + i * 20} ${x} ${y})`} />
        ) : (
          <ellipse key={i} cx={x} cy={y} rx="1.4" ry="0.8" fill="#ffffff" stroke="#d8d2c0" strokeWidth="0.2" opacity={Math.max(0, dissolve * landed)} />
        )
      })}
      {/* あわ: ぷくぷく */}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = (t * 0.8 + i * 0.21) % 1
        const bx = POT_X - 7 + ((i * 37) % 14)
        const by = RIM_Y + 0.4 + (((i * 5) % 3) - 1) * 0.7
        const r = Math.max(0, Math.sin(p * Math.PI) * 1.5)
        return <circle key={i} cx={bx} cy={by - p * 0.6} r={r * boil} fill="#fff6dd" stroke="#e3a850" strokeWidth="0.25" opacity={0.9} />
      })}
    </Layer>
  )
}

/** ゆげ: ことこと にえると のぼる。あまい においの ゆげ は あたたかい 色 */
function Steam({ t }: SceneProps) {
  const amount = span(t, STIR - 0.3, STIR + 0.7)
  if (amount <= 0) return null
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const p = (t * 0.45 + i / 4) % 1
        const x = POT_X + (i - 1.5) * 4 + Math.sin(p * 6 + i * 2) * 2.5
        const y = RIM_Y - 3 - p * 24
        return <circle key={i} cx={x} cy={y} r={2.4 + p * 3} fill="#ffffff" opacity={Math.sin(p * Math.PI) * 0.55 * amount} />
      })}
    </g>
  )
}

/** すくった おたま から、とろーり みずあめ が たれる */
function Syrup({ t }: SceneProps) {
  const lift = span(t, LIFT, LIFT + 0.55, easeInOut)
  if (lift <= 0) return null
  const tip = ladleTip(t)
  const drip = span(t, LIFT + 0.5, LIFT + 1.1, easeIn)
  const thread = drip > 0 ? Math.min(1, drip) : 0
  const sway = wave(t, 1.3) * 0.4
  const surface = RIM_Y + 0.4
  const bottom = lerp(tip[1] + 1, surface, thread)
  return (
    <g>
      <ellipse cx={tip[0]} cy={tip[1]} rx="2.6" ry="1.5" fill="#e8a23a" />
      <ellipse cx={tip[0] - 0.6} cy={tip[1] - 0.4} rx="1.2" ry="0.6" fill="#f6cd7a" />
      {thread > 0 && <path d={`M${tip[0]} ${tip[1] + 1} Q${tip[0] + sway} ${(tip[1] + bottom) / 2} ${tip[0]} ${bottom}`} fill="none" stroke="#e8a23a" strokeWidth="0.9" strokeLinecap="round" />}
      {thread >= 1 && <ellipse cx={tip[0]} cy={surface} rx={1.8 + wave(t, 0.8) * 0.4} ry="0.7" fill="#f6cd7a" opacity="0.8" />}
    </g>
  )
}

function easeIn(k: number): number {
  return k * k
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const gran = grandmaAt(t)
  const kid = kidAt(t)
  const granRig = personRig(gran)
  const hand = granRig.world.arms.left.end
  const tip: Pt = [hand[0] + LADLE_OFFSET[0], hand[1] + LADLE_OFFSET[1]]
  const kidHead = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={72} window={[64, 14, 30, 24]} />
        <RiceJar />
        <Pot t={t} />
        <Steam t={t} />
        <Person {...gran} tools={{ left: { kind: 'stick', tip } }} />
        <Syrup t={t} />
        <Person {...kid} />
        <Notice x={kidHead[0] - 6} y={kidHead[1] - 10} r={4} show={during(t, SNIFF, SNIFF + 0.7, 0.15)} dir={-1} />
        <Hearts t={t} x={kidHead[0]} y={kidHead[1] - 8} show={during(t, JOY, INK - 0.3, 0.3)} />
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
    { at: 0, label: '台所。おなべが 火に かかる', sound: 'pop' },
    { at: WALK_FROM, label: 'おばあちゃんと 子どもが やってくる' },
    { at: POUR, label: 'おこめを ぱらぱら いれる', sound: 'pop' },
    { at: STIR, label: 'ことこと にる。ゆげが のぼる' },
    { at: LIFT, label: 'とろーり あまい みずあめ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '糖 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
