/*
 * 表(おもて): さむい ひ。ふわふわの けがわの 服を、いちばん そとがわに きる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 服かけの 上の よこぼう
 *   2画目(丨)  … 服かけの はしら(てっぺんから 下へ)
 *   3画目(一)  … 服かけの もうひとつの よこぼう(けがわの 服を かけて いた ところ)
 *   4画目(一)  … 服を きた 女の子が 「どう?」と りょううでを よこに ひろげた かた の ライン
 *   5〜8画目   … ひろげた うで と どう と あし(だいたい 同じ ばしょ・同じ むき)
 *
 * ながれ
 *   雪が ふる。服かけが たつ(けがわの 服が かかっている)
 *   → うす着の 女の子が ぶるぶる ふるえて あるいてくる
 *   → 服かけの 下で ふりむき、けがわの 服を みつけて「はっ」
 *   → 服を とって、うす着の いちばん そとがわに ふわっと きる
 *   → ぽかぽか。うれしくて りょううでを ひろげ、ふわふわの そとがわを みせる(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「表」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。けがわの 服は、うで が かたち を かえる
 * Person の 色(top・sleeves)と、えり・すそ・そでぐち の ふわふわ(personRig の 関節の 場所)で 見せる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixColor, mixLimb, Notice, PALETTE, Person, personRig, Snowfall, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '表'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 3.0
const TURN = 3.1
/** むねの まえで うでを だきしめる(さむい) */
const HUG = TURN + 0.3
/** 服を みあげて「はっ」 */
const LOOK = 3.9
/** 服の そでぐち を つかむ */
const REACH = 4.3
/** 服を ひきよせる */
const PULL = 4.7
const PULL_END = 5.3
/** 服が すがた を かえて、きた かっこう に なる */
const WEAR = 5.25
const WEAR_END = 5.65
/** りょううでを ひろげて みせる */
const SPREAD = 5.55
const INK = 7.4
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** 服かけ の はしら の x(2画目) */
const RACK_X = 54.5
/** 服を かける よこぼう(3画目)の 下の y。ここに ハンガー の てっぺん が つく */
const HANGER_Y = 37.5
const CHILD_HEIGHT = 46

/* ───── 色 ───── */
const FUR = '#b9824f'
const FUR_DARK = '#8f5f36'
const FUR_LIGHT = '#efd6b0'
const SNOW = '#f3f8fc'
const THIN_TOP = LOOKS.girl.top
const GIRL = { ...LOOKS.girl, top: THIN_TOP }

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── けがわの 服(ローカル 座標: ハンガーの てっぺん が 0,0) ───── */
const FLUFF_X = [-12, -9, -6, -3, 0, 3, 6, 9, 12] as const
const COLLAR_X = [-6, -3, 0, 3, 6] as const
const SLEEVE_SIDE = 15.2
const CUFF_Y = 29.5

function Coat() {
  const sleeve = 'M-10 5.5 Q-15 5.5 -16.8 8 L-17.8 29 Q-15 31 -12.6 29.5 L-12.2 13 Z'
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-11 5 Q0 1.5 11 5 L12.5 30 L-12.5 30 Z" fill={FUR} stroke={FUR} strokeWidth="1" />
      <path d={sleeve} fill={FUR_DARK} stroke={FUR_DARK} strokeWidth="0.8" />
      <path d={sleeve} fill={FUR_DARK} stroke={FUR_DARK} strokeWidth="0.8" transform="scale(-1 1)" />
      {FLUFF_X.map((x) => (
        <circle key={`h${x}`} cx={x} cy="30" r="2.2" fill={FUR_LIGHT} />
      ))}
      {([-1, 1] as const).map((side) => (
        <circle key={`c${side}`} cx={side * SLEEVE_SIDE} cy={CUFF_Y} r="2.7" fill={FUR_LIGHT} />
      ))}
      {COLLAR_X.map((x) => (
        <circle key={`k${x}`} cx={x} cy={3.6 + Math.abs(x) * 0.12} r="2.3" fill={FUR_LIGHT} />
      ))}
      <path d="M0 6 V28" stroke={FUR_DARK} strokeWidth="0.8" fill="none" />
      {[12, 19, 26].map((y) => (
        <circle key={y} cx="2" cy={y} r="0.8" fill={FUR_DARK} />
      ))}
      <path d="M-7 12 l1.6 1.8 M-6 20 l1.8 1.4 M6 14 l-1.8 1.6 M7 22 l-1.6 1.8" stroke={FUR_DARK} strokeWidth="0.7" fill="none" opacity="0.7" />
    </g>
  )
}

/** 服の いち と おおきさ。ハンガー に かかっている → 女の子の むねの まえへ ひきよせられる */
function coatAt(t: number): { readonly x: number; readonly y: number; readonly scale: number; readonly rotate: number } {
  const pull = span(t, PULL, PULL_END, easeInOut)
  const sway = (1 - pull) * wave(t, 2.6) * 1.2
  return { x: RACK_X, y: lerp(HANGER_Y, 54, pull), scale: lerp(0.78, 0.68, pull), rotate: sway }
}

/** 服の そでぐち(ワールド座標)。side = -1 は 画面の 左 */
function cuffOf(t: number, side: -1 | 1): Pt {
  const c = coatAt(t)
  return [c.x + side * SLEEVE_SIDE * c.scale, c.y + CUFF_Y * c.scale]
}

/** 服かけ(はしら と 2本の よこぼう)。ハンガー は 3画目の 下 */
function Rack({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  return (
    <Layer scaleY={Math.max(0, grow)} origin={[RACK_X, GROUND]}>
      <ellipse cx={RACK_X} cy="97" rx="9" ry="1.8" fill="#000000" opacity="0.1" />
      <rect x={RACK_X - 1.5} y="46" width="3" height={GROUND - 46} fill={PALETTE.bark} />
      <path d={`M${RACK_X - 9} 96.5 Q${RACK_X} 93 ${RACK_X + 9} 96.5`} fill="none" stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" />
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={3} />
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={2.8} />
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.2} />
    </Layer>
  )
}

/** ハンガー(服が はなれた あとも のこる) */
function Hanger({ t }: SceneProps) {
  const show = span(t, 0.3, 0.7)
  return <path d={`M${RACK_X - 10} ${HANGER_Y + 6} L${RACK_X} ${HANGER_Y + 1.2} L${RACK_X + 10} ${HANGER_Y + 6}`} fill="none" stroke="#c9a06c" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity={show} />
}

/** 雪が つもった 地面 */
function SnowGround({ t }: SceneProps) {
  const p = span(t, 0, 1.4)
  return <path d="M-4 94 Q24 89.5 54 93 Q84 90 113 93.5 V101 H-4 Z" fill={SNOW} opacity={p} />
}

/** 女の子の ばしょ と かっこう */
function girlAt(t: number): PersonProps {
  const walking = walk(t, { from: -12, to: RACK_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: CHILD_HEIGHT, armSwing: 8 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const standing = personRig({ x: RACK_X, y: GROUND, build: 'child', height: CHILD_HEIGHT, facing: 'front' })
  const chest = standing.world.neck[1] + 7
  const hang: Limb = { swing: 4, bend: 6 }
  const hugR: Limb = { to: [RACK_X - 2.4, chest] }
  const hugL: Limb = { to: [RACK_X + 2.4, chest + 1.6] }
  const spread: Limb = { swing: 86, bend: 0 }
  const arm = (hug: Limb, side: -1 | 1): Limb => {
    const hugged = mixLimb(hang, hug, span(t, HUG, HUG + 0.25, easeOut))
    const grabbed = mixLimb(hugged, { to: cuffOf(t, side) }, span(t, REACH, REACH + 0.35, easeInOut))
    return mixLimb(grabbed, spread, span(t, SPREAD, SPREAD + 0.5, easeOut))
  }
  const wear = span(t, WEAR, WEAR_END)
  const shiver = during(t, TURN + 0.25, REACH, 0.2) * wave(t, 0.11) * 0.55
  const hop = Math.max(0, Math.sin(span(t, SPREAD + 0.35, SPREAD + 0.95) * Math.PI)) * 3
  const look = { ...GIRL, top: mixColor(THIN_TOP, FUR, wear), sleeves: wear > 0.3 ? ('long' as const) : GIRL.sleeves }
  const face = t < REACH ? 'worried' : t < WEAR ? 'normal' : t < SPREAD + 0.3 ? 'smile' : 'joy'
  const gazeY = -span(t, LOOK, LOOK + 0.25) * (1 - span(t, WEAR, WEAR + 0.3))
  if (t < TURN) {
    return { ...walking, y: GROUND, look, face, pose: { ...walking.pose, torso: 5 } }
  }
  const pose = { rightArm: arm(hugR, -1), leftArm: arm(hugL, 1) }
  return { ...walking, ...turn, x: RACK_X + shiver, y: GROUND, lift: hop, look, face, gazeY, pose }
}

/** ふわふわ の ふち(えり・すそ・そでぐち)。人の 関節 に ついて うごく */
function FurTrim({ girl, show }: { readonly girl: PersonProps; readonly show: number }) {
  if (show <= 0) return null
  const rig = personRig(girl)
  const { neck, pelvis, arms } = rig.world
  const s = (rig.scale / 44) * 1.15
  const cuff = (limb: { readonly mid: Pt; readonly end: Pt }): Pt => [lerp(limb.mid[0], limb.end[0], 0.82), lerp(limb.mid[1], limb.end[1], 0.82)]
  return (
    <g opacity={show}>
      <path d={`M${neck[0].toFixed(2)} ${(neck[1] + 2).toFixed(2)} L${pelvis[0].toFixed(2)} ${pelvis[1].toFixed(2)}`} stroke={FUR_DARK} strokeWidth={0.7 * s} strokeLinecap="round" />
      {COLLAR_X.map((x) => (
        <circle key={`k${x}`} cx={neck[0] + x * s * 0.9} cy={neck[1] + 1.2 * s + Math.abs(x) * 0.25 * s} r={2.2 * s} fill={FUR_LIGHT} />
      ))}
      {FLUFF_X.map((x) => (
        <circle key={`h${x}`} cx={pelvis[0] + x * s * 0.75} cy={pelvis[1] + 1.6 * s} r={2 * s} fill={FUR_LIGHT} />
      ))}
      {([arms.left, arms.right] as const).map((limb, i) => {
        const [cx, cy] = cuff(limb)
        return <circle key={i} cx={cx} cy={cy} r={2.3 * s} fill={FUR_LIGHT} />
      })}
    </g>
  )
}

/** ぶるぶる の しるし(女の子の よこ) */
function Shiver({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, TURN + 0.3, REACH, 0.2)
  if (show <= 0) return null
  const k = wave(t, 0.14) * 0.8
  return (
    <g opacity={show} fill="none" stroke="#7fa7d6" strokeWidth="0.9" strokeLinecap="round">
      {([-1, 1] as const).map((side) => (
        <path key={side} d={`M${x + side * 10} ${y - 4 + k} q${side * 1.4} 2 0 4 q${-side * 1.4} 2 0 4`} />
      ))}
    </g>
  )
}

/** ふわっと きた しゅんかん、けがわの ふわふわ が ちる */
function Fluff({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const p = span(t, WEAR, WEAR + 0.7)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill={FUR_LIGHT} opacity={1 - p}>
      {[-1, -0.5, 0.4, 1].map((d, i) => (
        <circle key={d} cx={x + d * (10 + p * 8)} cy={y - 4 - p * (5 + i * 2)} r={1.3 + (i % 2) * 0.5} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const girl = girlAt(t)
  const head = personRig(girl).world.head
  const coat = coatAt(t)
  const coatShow = span(t, 0.5, 0.9) * (1 - span(t, WEAR, WEAR + 0.3))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={1} sun={null} moon={null} />
        <SnowGround t={t} />
        <Rack t={t} />
        <Hanger t={t} />
        {coatShow > 0 && (
          <g opacity={coatShow} transform={`translate(${coat.x.toFixed(2)} ${coat.y.toFixed(2)}) rotate(${coat.rotate.toFixed(2)}) scale(${coat.scale.toFixed(3)})`}>
            <Coat />
          </g>
        )}
        <Layer opacity={span(t, WALK_FROM - 0.15, WALK_FROM + 0.1)}>
          <Person {...girl} />
          <FurTrim girl={girl} show={span(t, WEAR + 0.05, WEAR_END)} />
        </Layer>
        <Shiver t={t} x={RACK_X} y={head[1] + 8} />
        <Notice x={head[0] + 9} y={head[1] - 7} r={3.2} show={during(t, LOOK + 0.1, REACH + 0.1, 0.12)} />
        <Fluff t={t} x={RACK_X} y={64} />
        <Hearts t={t} x={head[0] + 8} y={head[1] - 5} show={during(t, SPREAD + 0.6, INK, 0.3)} />
        <Snowfall t={t} amount={0.6 * (1 - span(t, SPREAD, INK))} ground={96} />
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
    { at: 0, label: '雪が ふる。服かけに けがわの 服', sound: 'pop' },
    { at: WALK_FROM, label: 'うす着の 女の子が ぶるぶる あるいてくる' },
    { at: LOOK, label: 'けがわの 服を みつけて「はっ」', sound: 'pop' },
    { at: PULL, label: '服を とって、いちばん そとがわに きる' },
    { at: SPREAD, label: 'ぽかぽか。ふわふわの おもてを みせる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '表 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
