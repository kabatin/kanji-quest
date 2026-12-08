/*
 * 移(うつる): いねの なえを、せまい なえどこ から ひろい 田んぼへ うつして うえる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(禾) … 左に そびえる 大きな いね。1画目は たれた ほ、3画目は くき、2・4・5画目は 葉
 *   6〜11画目(多) … 右の ひろい 田んぼ。子が 3回に わけて なえを ならべて うえる あたり
 *                    (絵は 字と ぴったり 重ならない。だいたい 同じ 場所)
 *
 * ながれ
 *   なえどこ に なえが ぎゅうぎゅう → 子が あるいてきて 「せまそう」と 心配
 *   → なえを ひとたば ぬいて、広い 田んぼを 見て にっこり
 *   → あるいて、かがんで うえる(3回) → 田んぼ いっぱいに なえが ならぶ
 *   → 子は 大よろこび → ほね が ひかって、絵が うすくなり、字「移」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Field, holdPose, LOOKS, mixLimb, PALETTE, Person, Sweat, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '移'

/** くぎり の時間(秒) */
const ENTER = 0.3
const TURN_IN = 1.25
const PICK = 1.55
const TURN_OUT = 2.35
const GO = 2.75
/** 3回の うえつけ(かがむ → うえる → おきる) */
const PLANT_LEN = 0.8
const WALK_LEN = 0.55
const FILL = 6.4
const HAPPY = 6.8
const INK = 7.7
const DONE = 10.5
const DURATION = 11

/** 子の 足もと の y(田んぼの てまえの ふち) */
const FEET = 97
const HEIGHT = 44
/** なえどこ の まえで 立ちどまる x */
const BED_STAND = 43
/** 子が なえを うえる ところ(こし の x)。3回 */
const SPOTS = [48, 68, 88] as const

const BED = { x: 5, y: 80, width: 25, depth: 14 }

/** うえつけの 始まる 時刻(3回) */
const PLANT_AT = [GO + WALK_LEN, GO + WALK_LEN * 2 + PLANT_LEN, GO + WALK_LEN * 3 + PLANT_LEN * 2] as const

/** なえ 1本(根もと が x, y)。grow 0〜1 で のびる */
function Sprout({ x, y, grow, sway = 0, size = 1 }: { readonly x: number; readonly y: number; readonly grow: number; readonly sway?: number; readonly size?: number }) {
  const s = Math.max(0, grow) * size
  if (s <= 0) return null
  const lean = sway * s
  return (
    <g>
      <path d={`M${x - 1.5 * s} ${y} Q${x - 1.7 * s + lean} ${y - 3 * s} ${x - 3 * s + lean} ${y - 5.2 * s}`} fill="none" stroke={PALETTE.leafDark} strokeWidth="0.9" strokeLinecap="round" />
      <path d={`M${x + 1.5 * s} ${y} Q${x + 1.7 * s + lean} ${y - 3 * s} ${x + 3 * s + lean} ${y - 5.2 * s}`} fill="none" stroke={PALETTE.leafDark} strokeWidth="0.9" strokeLinecap="round" />
      <path d={`M${x} ${y} Q${x + lean * 0.6} ${y - 3.6 * s} ${x + lean} ${y - 6.6 * s}`} fill="none" stroke={PALETTE.leaf} strokeWidth="1.1" strokeLinecap="round" />
    </g>
  )
}

/** 左に そびえる 大きな いね(禾)。くき が のびて、葉が ひらき、ほ が たれる */
function RicePlant({ t }: SceneProps) {
  const stalk = span(t, 0, 0.6, backOut)
  const leaves = span(t, 0.3, 0.8, backOut)
  const ear = span(t, 0.5, 0.95, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <>
      <Layer scaleY={stalk} origin={[34, 97]}>
        <Bone char={CHAR} n={3} color={PALETTE.leafDark} width={3.2} />
      </Layer>
      <Layer scale={leaves} origin={[34, 45]} rotate={sway * 0.5}>
        {[2, 4, 5].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.leaf} width={n === 2 ? 3.4 : 3} />
        ))}
      </Layer>
      <Layer scale={ear} origin={[34, 26]} rotate={sway}>
        <Bone char={CHAR} n={1} color="#e2b43c" width={4.2} />
        {/* ほ の つぶ */}
        {[0.3, 0.5, 0.7].map((k) => (
          <ellipse key={k} cx={38.6 - k * 17} cy={17.4 + k * 11} rx="1.5" ry="2.4" fill="#f1cd5e" transform={`rotate(35 ${38.6 - k * 17} ${17.4 + k * 11})`} />
        ))}
      </Layer>
    </>
  )
}

/** せまい なえどこ。なえが ぎゅうぎゅう に ならぶ */
function SeedBed({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const sway = wave(t, 2.6) * 0.5
  const { x, y, width, depth } = BED
  return (
    <g>
      <rect x={x - 1.2} y={y - 1} width={width + 2.4} height={depth + 2} rx="2" fill={PALETTE.wood} />
      <rect x={x} y={y} width={width} height={depth} rx="1.2" fill={PALETTE.soil} />
      {[0, 1, 2].map((row) =>
        Array.from({ length: 9 }, (_, j) => (
          <Sprout key={`${row}-${j}`} x={x + 1.8 + j * 2.75 + (row % 2) * 1.2} y={y + 4.6 + row * 4.2} grow={Math.max(0, grow - j * 0.02)} sway={sway} size={0.9} />
        )),
      )}
    </g>
  )
}

/** 広い 田んぼ(水だけ。なえは 子が うえる) */
function Paddy({ t }: SceneProps) {
  return (
    <g opacity={span(t, 0.1, 0.7)}>
      <Field x={43} y={72} width={66} depth={27} kind="paddy" grow={0} rows={3} />
      {/* 水の きらきら */}
      <g stroke="#ffffff" strokeWidth="0.6" strokeLinecap="round" opacity="0.7" fill="none">
        {[
          [60, 78],
          [84, 76],
          [98, 84],
          [74, 92],
        ].map(([cx, cy], i) => (
          <path key={cx} d={`M${cx - 2} ${cy} h4`} opacity={0.5 + 0.5 * wave(t + i, 1.6)} />
        ))}
      </g>
    </g>
  )
}

type Planted = { readonly x: number; readonly y: number; readonly at: number }

/** 3回の うえつけ で 出来る なえ(1回に 4本)。うえる 手の うごき に 合わせる */
const PLANTED: readonly Planted[] = SPOTS.flatMap((spot, i) =>
  [
    [spot + 8, 90, 0.3],
    [spot + 14, 90, 0.5],
    [spot + 9, 85, 0.6],
    [spot + 15, 85, 0.7],
  ].map(([x, y, off]) => ({ x, y, at: PLANT_AT[i] + off })),
)

/** そのあと 田んぼ いっぱいに ならんで のびる なえ(「たくさん」) */
const FILLED: readonly Planted[] = [80, 84, 88, 92, 96]
  .flatMap((y, row) => Array.from({ length: 9 }, (_, j) => ({ x: 50 + j * 6 + (row % 2) * 3, y, at: 0 })))
  .filter((p) => !PLANTED.some((q) => Math.abs(q.x - p.x) < 4 && Math.abs(q.y - p.y) < 3))
  .filter((p) => p.x < 106 && !(p.y > 94 && p.x < 52))
  .map((p, k) => ({ ...p, at: FILL + (p.x - 48) * 0.012 + (k % 3) * 0.04 }))

function Seedlings({ t }: SceneProps) {
  const sway = wave(t, 2.2) * 0.7
  const rows = [...PLANTED, ...FILLED].map((p) => ({ ...p, grow: span(t, p.at, p.at + 0.3, backOut) })).filter((p) => p.grow > 0)
  // てまえ の なえ ほど あとに 描く
  return (
    <>
      {[...rows]
        .sort((a, b) => a.y - b.y)
        .map((p) => (
          <Sprout key={`${p.x}-${p.y}`} x={p.x} y={p.y} grow={p.grow} sway={sway} size={0.85 + (p.y - 80) * 0.012} />
        ))}
    </>
  )
}

/** 手に もつ なえの たば(ねもと に 土、まんなか を ひもで むすぶ) */
function Bundle({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <path d={`M${x - 3} ${y + 2} L${x + 3} ${y + 2} L${x + 2} ${y + 5} L${x - 2} ${y + 5} Z`} fill={PALETTE.soil} />
      {[-3, -1.5, 0, 1.5, 3].map((d) => (
        <path key={d} d={`M${x + d * 0.5} ${y + 2} Q${x + d * 0.8} ${y - 3} ${x + d * 1.5} ${y - 7}`} fill="none" stroke={d % 2 === 0 ? PALETTE.leaf : PALETTE.leafDark} strokeWidth="1.1" strokeLinecap="round" />
      ))}
      <rect x={x - 2.6} y={y + 0.4} width="5.2" height="1.4" rx="0.7" fill="#d9a441" />
    </g>
  )
}

type Kid = Placement & { readonly face: Expression; readonly bundle: boolean }

/** 子の 場所・かっこう。すべての 時間の 動きを ここで 1人ぶん きめる */
function kidAt(t: number): Kid {
  const base = { build: 'child', height: HEIGHT } as const
  const enter = walk(t, { from: -8, to: BED_STAND, start: ENTER, end: 1.1, ...base })
  const walks = [
    walk(t, { from: BED_STAND, to: SPOTS[0], start: GO, end: GO + WALK_LEN, ...base }),
    walk(t, { from: SPOTS[0], to: SPOTS[1], start: PLANT_AT[0] + PLANT_LEN, end: PLANT_AT[0] + PLANT_LEN + WALK_LEN, ...base }),
    walk(t, { from: SPOTS[1], to: SPOTS[2], start: PLANT_AT[1] + PLANT_LEN, end: PLANT_AT[1] + PLANT_LEN + WALK_LEN, ...base }),
  ]
  const idle: PersonPose = { leftArm: { swing: 3, bend: 8 }, rightArm: { swing: 3, bend: 8 } }
  const bundle = t >= PICK + 0.55

  // --- なえどこ の まえ: うしろむき で なく 左むき で かがんで ぬく
  if (t < GO) {
    if (t < TURN_IN) return { ...enter, y: FEET, face: 'normal', bundle: false }
    const turn = t < TURN_OUT ? turnAround(t, TURN_IN, 'right', 'left') : turnAround(t, TURN_OUT, 'left', 'right')
    const bend = span(t, PICK, PICK + 0.3, easeInOut) * (1 - span(t, PICK + 0.55, PICK + 0.85, easeInOut))
    const worry = t < PICK
    // 左むき では てまえ の うで が 右うで。なえを つかんで 引きぬく
    const reach = mixLimb({ swing: 3, bend: 8 }, { to: [BED.x + BED.width - 3, 90] }, bend)
    const holding = t >= PICK + 0.55
    const pose: PersonPose = { ...idle, rightArm: holding ? { swing: 30, bend: 40 } : reach, leftArm: holding ? { swing: 30, bend: 40 } : idle.leftArm, torso: 30 * bend + (worry ? 4 : 0), head: worry ? 6 : 0 }
    const place = { x: BED_STAND, y: FEET, ...base, ...turn } as const
    const face: Expression = worry ? 'worried' : t < TURN_OUT ? 'smile' : 'smile'
    return { ...place, pose, face, bundle: holding }
  }

  // --- あるく / うえる
  const holdPlace: Placement = { x: 0, y: FEET, ...base, facing: 'right' }
  const hold = holdPose({ ...holdPlace, x: SPOTS[0] }, 'chest', 7)
  const carry = { ...hold.pose, torso: 0 }
  for (let i = 0; i < 3; i += 1) {
    const w = walks[i]
    const walkEnd = i === 0 ? GO + WALK_LEN : PLANT_AT[i - 1] + PLANT_LEN + WALK_LEN
    if (t < walkEnd) return { ...w, y: FEET, pose: { ...w.pose, leftArm: carry.leftArm, rightArm: w.pose.rightArm }, face: 'smile', bundle }
    const p = (t - PLANT_AT[i]) / PLANT_LEN
    if (p < 1) {
      // かがむ → 2回 うえる → おきる
      const stoop = easeInOut(span(p, 0, 0.2)) * (1 - easeInOut(span(p, 0.85, 1)))
      const spot = SPOTS[i]
      const dip = Math.abs(Math.cos(Math.max(0, p - 0.2) * Math.PI * 2.4))
      const target: readonly [number, number] = [spot + (p < 0.55 ? 9 : 15), 87 + 2.5 * (1 - dip)]
      const arm = mixLimb({ swing: 3, bend: 8 }, { to: target }, stoop)
      const pose: PersonPose = { leftArm: carry.leftArm, rightArm: arm, torso: 34 * stoop, head: -4 * stoop }
      return { x: spot, y: FEET, ...base, facing: 'right', pose, face: 'smile', bundle }
    }
  }
  // さいご: ぴょんぴょん よろこぶ
  const happy = span(t, HAPPY, HAPPY + 0.4, easeOut)
  const cheer = mixLimb({ swing: 3, bend: 8 }, { swing: 125, bend: 12 + wave(t, 0.4) * 10 }, happy)
  const idleRight = mixLimb({ swing: 3, bend: 8 }, { swing: 125, bend: 12 - wave(t, 0.4) * 10 }, happy)
  const hop = Math.abs(wave(t - HAPPY, 0.55)) * 3 * during(t, HAPPY, INK + 0.6, 0.2)
  const turnFront = turnAround(t, FILL, 'right', 'front')
  return {
    x: SPOTS[2],
    y: FEET,
    ...base,
    ...turnFront,
    lift: hop,
    pose: { leftArm: mixLimb(carry.leftArm ?? idle.leftArm ?? { swing: 3, bend: 8 }, cheer, happy), rightArm: idleRight },
    face: t < HAPPY ? 'surprised' : 'joy',
    bundle: false,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const visible = span(t, ENTER - 0.1, ENTER + 0.1)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const { bundle, face, ...place } = kid
  const hold = holdPose(place, 'chest', 7)
  const show = (opacity: number) => opacity
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Paddy t={t} />
        <RicePlant t={t} />
        <SeedBed t={t} />
        <Seedlings t={t} />
        <Layer opacity={show(visible)}>
          <Person {...place} look={LOOKS.girl} face={face} gaze={0} held={bundle && place.facing === 'right' ? <Bundle x={hold.at[0]} y={hold.at[1]} /> : undefined} />
          <Sweat t={t} x={place.x - 7} y={FEET - 40} show={during(t, TURN_IN + 0.1, PICK, 0.15)} />
        </Layer>
        {t > FILL - 0.2 && <Butterfly x={mix(t, FILL, HAPPY + 1.2, 62, 100, easeInOut)} y={34 + Math.sin(t * 5) * 3} t={t} />}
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
    { at: 0, label: 'いねが そだつ。なえどこは ぎゅうぎゅう', sound: 'pop' },
    { at: ENTER, label: '子が あるいてくる' },
    { at: PICK, label: 'なえを ひとたば ぬく', sound: 'pop' },
    { at: GO, label: '広い 田んぼへ はこぶ' },
    { at: PLANT_AT[0], label: 'かがんで、なえを うえる', sound: 'pop' },
    { at: FILL, label: '田んぼ いっぱいに なえが ならぶ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '移 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
