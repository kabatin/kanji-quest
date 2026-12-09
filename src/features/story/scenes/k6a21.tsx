/*
 * 模(も・もよう): 木の 板に、夕ぐれの 景色(くさはら・夕日・おか)を ほって 模様にする。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … 木(夕日を みていた 木。みき と えだ)
 *   5・6・7画目 … 板に ほる くさ(よこに のびた 草と、2本の はっぱ)
 *   8〜11画目  … 板に ほる 夕日(しかくい わく と なか の すじ。日)
 *   12〜14画目 … 板に ほる おか(のはら の ひろがり。大)
 *   (5〜14画目の 線は、子が ほりすすめた みぞ の 形。ほる じゅんばん は 書き順どおり)
 *
 * ながれ
 *   木の そばで 子が 夕日を みている「きれい!」 → 「のこしたい」と ひらめく
 *   → 立てかけた 板の 前の 足場に のぼり、ほりものの 小刀で こつこつ ほる
 *   (くさ → 夕日 → おか。木くずが とぶ)
 *   → おりて、できた 模様を みて にっこり → ほね が ひかって、絵が うすくなり、字「模」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, mixLimb, Notice, PALETTE, Person, personRig, turnAround, walk, type Facing, type LimbTarget, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '模'

/** くぎり の時間(秒) */
const LOOK_END = 2.3
/** 板の ほうへ あるきはじめる */
const GO = 2.6
const HOP_UP = 3.5
const TURN_BACK = 3.9
const CARVE = 4.4
const PER_STROKE = 0.26
const CARVE_END = CARVE + 10 * PER_STROKE
const HOP_DOWN = CARVE_END + 0.1
const COME_BACK = HOP_DOWN + 0.55
const PROUD = COME_BACK + 0.95
const INK = 9.3
const DONE = 11.6
const DURATION = 12

const GROUND = 96
const HEIGHT = 44
/** 子の はじめの 場所(木の まえ) */
const START_X = 38
/** 足場の 上 の 子の 場所 と 高さ */
const STAGE_X = 66
const STAGE_TOP = 76
/** 足場に のぼる まえに たつ 場所 */
const STEP_X = 56
const END_X = 36

/** 5〜14画目の 通り道の点(scene-info から)。ほる 小刀の 先は ここを たどる */
const CARVE_PATHS: readonly (readonly (readonly [number, number])[])[] = [
  [[41.5, 25.5], [49, 25.3], [56.4, 24.6], [63.8, 23.8], [71.3, 23], [78.7, 22.4], [86.2, 21.9], [93.6, 22.3]],
  [[52.8, 14.1], [54.3, 16.4], [54.8, 19.2], [55.3, 21.9], [55.8, 24.6], [56.2, 27.3], [56.6, 30.1], [57, 32.8]],
  [[77.5, 12.7], [78, 15.3], [77.5, 17.9], [76.9, 20.6], [76.3, 23.2], [75.7, 25.9], [75, 28.5], [74.4, 31.1]],
  [[47.4, 38.1], [49, 41.1], [49.6, 44.4], [50.3, 47.8], [50.8, 51.1], [51.4, 54.5], [51.9, 57.9], [52.4, 61.2]],
  [[49.6, 39.8], [57.9, 38.6], [66.2, 37.5], [74.6, 36.5], [82.9, 35.5], [86, 41.6], [84.3, 49.9], [82.5, 58.1]],
  [[51.6, 49], [56.2, 48.5], [60.9, 47.9], [65.5, 47.4], [70.2, 46.9], [74.8, 46.4], [79.5, 45.9], [84.2, 45.6]],
  [[53.1, 59.2], [57.2, 58.8], [61.3, 58.3], [65.4, 57.9], [69.5, 57.4], [73.6, 57], [77.7, 56.7], [81.8, 56.4]],
  [[39.6, 72.1], [47.5, 72.2], [55.5, 71.4], [63.5, 70.6], [71.5, 69.9], [79.5, 69.3], [87.5, 68.8], [95.5, 69.2]],
  [[65.4, 61], [65.6, 67.6], [64, 74.3], [61.1, 80.5], [56.9, 85.9], [51.6, 90.3], [45.6, 93.6], [39.3, 96.1]],
  [[65.7, 71.1], [69.9, 74.8], [74, 78.5], [78.2, 82.1], [82.4, 85.7], [86.6, 89.3], [90.9, 92.8], [95.7, 95.4]],
]

const WOOD = '#dcae72'
const WOOD_EDGE = '#b98a52'
const GROOVE = '#7a4b2a'

type Pt = readonly [number, number]

/** ほる 線の 上の 点(p = 0〜1) */
function pathPoint(index: number, p: number): Pt {
  const pts = CARVE_PATHS[index]
  const f = Math.min(1, Math.max(0, p)) * (pts.length - 1)
  const i = Math.min(pts.length - 2, Math.floor(f))
  const k = f - i
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]
}

/** いま ほっている 画の 番号(0〜9)。ほる まえ・おわった あと は null */
function carvingIndex(t: number): number | null {
  if (t < CARVE || t >= CARVE_END) return null
  return Math.min(9, Math.floor((t - CARVE) / PER_STROKE))
}

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="29.5" cy="97.6" rx={14 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[29.5, 96]}>
        <path d="M23.5 97.5 Q28 92 27.2 85 L32 85 Q31.4 92 36 97.5 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7} />
        <path d="M28.2 55 q1.4 4 0 9 M31 70 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[29, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 4.6 : 4.2} />
        ))}
      </Layer>
      <Canopy x={27} y={-6} r={48} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** 立てかけた 木の 板。はじめに すっと 立つ */
function Board({ t }: SceneProps) {
  const rise = span(t, 0.2, 0.9, backOut)
  return (
    <Layer scaleY={Math.max(0.01, rise)} origin={[69, 99]} opacity={span(t, 0.2, 0.4)}>
      <ellipse cx="69" cy="99" rx="33" ry="2.2" fill="#000000" opacity="0.12" />
      <rect x="38" y="8" width="62" height="91" rx="3" fill={WOOD_EDGE} />
      <rect x="39.5" y="9.5" width="59" height="88" rx="2.4" fill={WOOD} />
      {/* もくめ(板の すじ)。ほる 線から はなして おく */
      }
      <path d="M42 14 q6 -1 12 0 M60 11.6 q8 1 16 0 M84 15 q5 -1 11 0 M42 64 q5 1 10 0 M88 63 q4 -1 8 0 M43 90 q9 -1 18 0 M70 92.4 q8 1 18 0" fill="none" stroke={WOOD_EDGE} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="94" cy="86" rx="2.6" ry="1.6" fill="none" stroke={WOOD_EDGE} strokeWidth="0.7" opacity="0.7" />
    </Layer>
  )
}

/** 足場(ほる ときに のる 長い 台) */
function Stage({ t }: SceneProps) {
  const show = span(t, 0.7, 1.0)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <rect x="46" y={STAGE_TOP} width="4" height={GROUND - STAGE_TOP} fill={PALETTE.bark} />
      <rect x="90" y={STAGE_TOP} width="4" height={GROUND - STAGE_TOP} fill={PALETTE.bark} />
      <rect x="43" y={STAGE_TOP} width="54" height="4" rx="1.4" fill={PALETTE.soil} />
      <rect x="43" y={STAGE_TOP + 2.4} width="54" height="1.6" rx="0.8" fill={PALETTE.soilDark} />
    </g>
  )
}

/** ほった みぞ。小刀が とおった ところまで、こい 茶色の 線が のびる */
function Grooves({ t }: SceneProps) {
  return (
    <>
      {CARVE_PATHS.map((_, i) => {
        const p = span(t, CARVE + i * PER_STROKE, CARVE + i * PER_STROKE + PER_STROKE * 0.9)
        return <Bone key={i} char={CHAR} n={i + 5} color={GROOVE} width={2.3} to={p} />
      })}
    </>
  )
}

/** 木くず。小刀の 先から ぱらぱら とぶ */
function Chips({ t, tip }: { readonly t: number; readonly tip: Pt }) {
  const idx = carvingIndex(t)
  if (idx === null) return null
  const local = (t - CARVE - idx * PER_STROKE) / PER_STROKE
  return (
    <g fill={WOOD_EDGE}>
      {[0, 1, 2, 3].map((k) => {
        const life = (local * 2 + k * 0.27) % 1
        const dir = k % 2 === 0 ? -1 : 1
        const x = tip[0] + dir * (1 + life * (3 + k)) + Math.sin(idx * 3 + k) * 0.6
        const y = tip[1] - 1 - Math.sin(life * Math.PI) * (2.4 + k * 0.6) + life * life * 6
        return <rect key={k} x={x - 0.6} y={y - 0.4} width="1.4" height="0.9" rx="0.3" opacity={1 - life} transform={`rotate(${life * 180 + k * 40} ${x} ${y})`} />
      })}
    </g>
  )
}

type Stance = Placement & { readonly face: 'smile' | 'joy' | 'surprised' | 'strain' | 'normal'; readonly squash?: number; readonly facing: Facing }

/** 子の 場所・向き・かっこう(ほる ときの 腕の 先も ここで きめる) */
function childAt(t: number): { readonly person: Stance; readonly tip: Pt | null; readonly side: 'left' | 'right' } {
  const idx = carvingIndex(t)
  const stageSide = idx === null ? null : pathPoint(idx, 0)[0] < STAGE_X ? 'left' : 'right'
  const side = stageSide ?? 'right'
  const hang = { swing: 3, bend: 8 }
  // 1. 木の そばで 夕日を みている(ひだりむき)→ 「はっ」→ 板の ほうへ あるく
  if (t < GO) {
    const look = span(t, 0.6, 1.2, easeOut)
    const turn = turnAround(t, LOOK_END + 0.1, 'left', 'right')
    const sigh = wave(t, 2.4)
    const person = { x: START_X, y: GROUND, build: 'child', height: HEIGHT, facing: t < LOOK_END + 0.1 ? 'left' : 'right', squash: t < LOOK_END + 0.1 ? 1 : turn.squash, pose: { leftArm: hang, rightArm: hang, head: -4 + sigh * 1.5 - look * 3 }, face: t < LOOK_END ? 'smile' : 'surprised' } as const
    return { person: { ...person, ...(t >= LOOK_END + 0.1 ? turn : {}) }, tip: null, side }
  }
  // 2. 足場の まえまで あるく
  if (t < HOP_UP) {
    const w = walk(t, { from: START_X, to: STEP_X, start: GO, end: HOP_UP - 0.15, build: 'child', height: HEIGHT, armSwing: 18 })
    return { person: { ...w, y: GROUND, face: 'joy', facing: w.facing }, tip: null, side }
  }
  // 3. ぴょん と 足場に のぼる
  if (t < TURN_BACK) {
    const k = span(t, HOP_UP, TURN_BACK - 0.05, easeInOut)
    const jump = Math.sin(k * Math.PI) * 6
    const up = mixLimb({ swing: 3, bend: 8 }, { swing: 40, bend: 30 }, Math.sin(k * Math.PI))
    return { person: { x: mix(t, HOP_UP, TURN_BACK - 0.05, STEP_X, STAGE_X), y: mix(t, HOP_UP, TURN_BACK - 0.05, GROUND, STAGE_TOP), build: 'child', height: HEIGHT, facing: 'right', lift: jump, pose: { rightArm: up, leftArm: up }, face: 'joy' }, tip: null, side }
  }
  // 4. 板に むかって うしろむきで ほる / おりる
  if (t < HOP_DOWN) {
    const turn = turnAround(t, TURN_BACK, 'right', 'back')
    const place = { x: STAGE_X, y: STAGE_TOP, build: 'child', height: HEIGHT, ...turn } as const
    if (idx === null) {
      const base: PersonPose = { rightArm: hang, leftArm: hang }
      return { person: { ...place, face: 'strain', pose: base }, tip: null, side }
    }
    // 手の 場所を 先に しらべて、小刀の 先を 手の すこし さきへ(とどかない ときは むきだけ あわせる)
    const target = pathPoint(idx, span(t, CARVE + idx * PER_STROKE, CARVE + idx * PER_STROKE + PER_STROKE * 0.9))
    const shake = wave(t, 0.14) * 0.8
    const limb: LimbTarget = { to: [target[0], target[1] + shake] }
    const pose: PersonPose = side === 'right' ? { rightArm: limb, leftArm: hang, head: 4 } : { leftArm: limb, rightArm: hang, head: 4 }
    return { person: { ...place, face: 'strain', pose }, tip: target, side }
  }
  // 5. おりて、あるいて もどり、できばえを みる
  const down = span(t, HOP_DOWN, HOP_DOWN + 0.45, easeInOut)
  if (t < COME_BACK) {
    const turn = turnAround(t, HOP_DOWN - 0.05, 'back', 'left')
    return { person: { x: mix(t, HOP_DOWN, HOP_DOWN + 0.45, STAGE_X, STEP_X - 4), y: mix(t, HOP_DOWN, HOP_DOWN + 0.45, STAGE_TOP, GROUND), build: 'child', height: HEIGHT, ...turn, lift: Math.sin(down * Math.PI) * 5, pose: { rightArm: hang, leftArm: hang }, face: 'smile' }, tip: null, side }
  }
  const back = walk(t, { from: STEP_X - 4, to: END_X, start: COME_BACK, end: PROUD - 0.2, build: 'child', height: HEIGHT, armSwing: 14 })
  const turn = turnAround(t, PROUD - 0.2, 'left', 'front')
  const cheer = span(t, PROUD + 0.1, PROUD + 0.5, easeOut)
  const walking = t < PROUD - 0.2
  const pose: PersonPose = walking ? back.pose : { leftArm: mixLimb(hang, { swing: 150, bend: 15 }, cheer), rightArm: mixLimb(hang, { swing: 150, bend: 15 }, cheer) }
  return { person: { ...back, ...(walking ? {} : turn), y: GROUND, pose, face: 'joy' }, tip: null, side }
}

/** 夕日の まぶしさ(こどもの 目線の さき)。ほし みたいに すこし きらり */
function Glint({ t }: SceneProps) {
  const show = during(t, 0.9, LOOK_END, 0.3)
  if (show <= 0) return null
  const s = 1 + wave(t, 0.9) * 0.15
  return (
    <g opacity={show * 0.9} fill="#fff6c8" transform={`translate(11 ${mix(t, 0, LOOK_END, 46, 60)}) scale(${s})`}>
      <path d="M0 -4.4 L0.9 -0.9 L4.4 0 L0.9 0.9 L0 4.4 L-0.9 0.9 L-4.4 0 L-0.9 -0.9 Z" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const { person, tip, side } = childAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  const hand = rig.world.arms[side].end
  // ほる 小刀。手の すこし さきに 刃が 出る(板に とどく ときは 先が みぞに つく)
  const reach = tip ? Math.hypot(tip[0] - hand[0], tip[1] - hand[1]) : 0
  const knifeLen = Math.min(reach, 6)
  const knifeTip: Pt | null = tip && reach > 0.01 ? [hand[0] + ((tip[0] - hand[0]) / reach) * knifeLen, hand[1] + ((tip[1] - hand[1]) / reach) * knifeLen] : null
  const tools = knifeTip ? { [side]: { kind: 'pencil', tip: knifeTip } } : undefined
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0, LOOK_END, 0.5, 1)} sun={[10, mix(t, 0, LOOK_END, 52, 64)]} clouds={[[8, 22, 0.8]]} />
        <Tree t={t} />
        <Board t={t} />
        <Grooves t={t} />
        <Stage t={t} />
        <Glint t={t} />
        <Person {...person} tools={tools} />
        <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, LOOK_END, GO + 0.2, 0.15)} dir={-1} />
        {knifeTip && <Chips t={t} tip={knifeTip} />}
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
    { at: 0, label: '木の そばで 夕日を みる', sound: 'pop' },
    { at: LOOK_END, label: '「のこしたい」と ひらめく', sound: 'pop' },
    { at: HOP_UP, label: '足場に のぼる' },
    { at: CARVE, label: '板に こつこつ ほる', sound: 'stroke' },
    { at: PROUD, label: 'できた 模様を みて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '模 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
