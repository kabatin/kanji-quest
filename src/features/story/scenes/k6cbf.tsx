/*
 * 沿(そう): 川の ながれに そって、カヌーが すすむ。
 *
 * ほね(画と絵の対応)  ※ だいたい の 場所。字の 画に ぴったり は 合わせない
 *   1〜3画目(氵)  … 川の みず。左の きし の あたりの 3つの 水の しぶき・ながれ
 *   4・5画目(ハ)  … 子が 空へ かかげる かい(パドル)と、うしろへ ひろがる なみ
 *   6〜8画目(口)  … 川に うかぶ カヌー(の 本体 と 水面)。最後に カヌーが ここに とまる
 *
 * ながれ
 *   川が ながれている → 子が カヌーに のって、かいで がんばるが ゆれて うまく すすめない(こまった顔)
 *   → 1まいの 葉が ながれに のって すいすい とおる → 「はっ」と 気づく
 *   → 葉の あとを おって ながれに そって こぐ と カヌーが すいすい すすむ(にっこり)
 *   → さかなが ぴょん。子は かいを かかげて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「沿」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, LOOKS, PALETTE, Person, personRig, posture, River, Sweat, Notice, Tuft, type Expression } from '../sceneFigures'

const CHAR = '沿'

/** くぎり の時間(秒) */
const ENTER = 0.3
/** 葉が ながれてくる */
const LEAF = 1.2
/** 子が 葉に 気づく */
const NOTICE = 2.5
/** ながれに のって すいすい */
const GLIDE = 3.0
/** ついて、大よろこび */
const ARRIVE = 5.3
const INK = 6.0
const DONE = 9.3
const DURATION = 10.2

/** 川の うえの きし の y と はば。まんなか が カヌーの 水面 */
const RIVER_TOP = 64
const RIVER_WIDTH = 26
const WATERLINE = 77
/** さいごに カヌーが とまる x(6〜8画目の 口の まんなか) */
const CANOE_END = 66
/** カヌーの はんぶんの ながさ */
const HALF = 20
const HULL = '#e0653f'
const HULL_DARK = '#b84a2b'

/** カヌーの x。ゆれて ほとんど 進めない → ながれに のって すいすい */
function canoeX(t: number): number {
  const slow = mix(t, ENTER, NOTICE, -24, 30, easeOut)
  const fast = mix(t, GLIDE, ARRIVE, 30, CANOE_END, easeInOut)
  return t < GLIDE ? slow : fast
}

/** 葉の x。ながれに のって ゆっくり 右へ */
function leafX(t: number): number {
  return 56 + (t - LEAF) * 9
}

/** かいを こぐ 位相(0〜1 を くりかえす)。はじめは せわしく、あとは ゆったり */
function strokePhase(t: number): number {
  const fastEnd = Math.min(t, GLIDE)
  const slowPart = Math.max(0, t - GLIDE)
  return fastEnd / 0.7 + slowPart / 1.3
}

/** 川の きし の くさ と 花 */
function Banks({ t }: SceneProps) {
  const sway = wave(t, 2.6) * 1.2
  return (
    <>
      <Tuft x={8} y={RIVER_TOP - 1} />
      <Tuft x={46} y={RIVER_TOP - 1.5} />
      <Tuft x={92} y={RIVER_TOP - 1} />
      <Flower x={24} y={RIVER_TOP - 1} color="#f58fb0" sway={sway} />
      <Flower x={90} y={RIVER_TOP - 1.2} color="#ffd24a" sway={sway} />
      <Tuft x={14} y={RIVER_TOP + RIVER_WIDTH + 4} />
      <Tuft x={60} y={RIVER_TOP + RIVER_WIDTH + 5} />
      <Tuft x={100} y={RIVER_TOP + RIVER_WIDTH + 4} />
    </>
  )
}

/** ながれに うかぶ 葉。ゆらゆら ゆれながら ながれる */
function LeafOnWater({ t }: SceneProps) {
  const appear = span(t, LEAF - 0.2, LEAF + 0.3)
  if (appear <= 0) return null
  const x = leafX(t)
  const y = WATERLINE - 1.2 + wave(t, 1.6) * 0.5
  return (
    <g opacity={appear}>
      <ellipse cx={x} cy={y + 1.4} rx="4.6" ry="0.9" fill={PALETTE.waterLight} opacity="0.7" />
      <Layer x={x} y={y} rotate={wave(t, 2.2) * 10 - 8}>
        <path d="M-3.6 0 Q0 -3.2 3.6 0 Q0 2.6 -3.6 0 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" />
        <path d="M-3.4 0 L3.4 0" stroke={PALETTE.leafDark} strokeWidth="0.4" />
      </Layer>
    </g>
  )
}

/** かい の うごき。手 の 場所 と 先(みず に 入る ところ)を かえす */
function paddle(t: number, cx: number) {
  const u = strokePhase(t) % 1
  const pull = u < 0.6
  const tipX = pull ? cx + 16 - 22 * (u / 0.6) : cx - 6 + 22 * ((u - 0.6) / 0.4)
  const tipY = pull ? WATERLINE + 4 : WATERLINE - 6
  const baseHand: readonly [number, number] = [cx + 9 + (tipX - cx - 9) * 0.3, WATERLINE - 12 + (tipY - WATERLINE) * 0.2]
  const up = span(t, ARRIVE, ARRIVE + 0.5, easeInOut)
  const hand: readonly [number, number] = [baseHand[0] + (cx + 9 - baseHand[0]) * up, baseHand[1] + (WATERLINE - 19 - baseHand[1]) * up]
  const tip: readonly [number, number] = [tipX + (cx + 11 - tipX) * up, tipY + (WATERLINE - 50 - tipY) * up]
  return { hand, tip }
}

function Canoe({ t }: SceneProps) {
  const appear = span(t, ENTER - 0.2, ENTER + 0.3)
  if (appear <= 0) return null
  const cx = canoeX(t)
  const settle = span(t, NOTICE, GLIDE + 0.4)
  // うまく すすめない あいだ は ぐらぐら ゆれる。ながれに のると おちつく
  const rock = (wave(t, 0.9) * 5.5 + wave(t, 0.37) * 1.5) * (1 - settle) + wave(t, 2.4) * 0.8
  const bob = wave(t, 1.8) * 0.5
  const face: Expression = t < NOTICE ? 'worried' : t < GLIDE ? 'surprised' : t < ARRIVE ? 'smile' : 'joy'
  const { hand, tip } = paddle(t, cx)
  const far: readonly [number, number] = [hand[0] - 1.5, hand[1] + 0.8]
  const person = {
    x: cx - 2,
    y: WATERLINE + 0.5,
    facing: 'right' as const,
    height: 44,
    look: LOOKS.girl,
    face,
    gaze: 0,
    gazeY: t < NOTICE ? 1 : 0,
    pose: { ...posture('sitFloor', 'right'), leftArm: { to: hand }, rightArm: { to: far }, torso: t < NOTICE ? 6 : -2 },
    tools: { left: { kind: 'stick', tip } },
  } as const
  const head = personRig(person).world.head
  const splash = during(t, ENTER + 0.4, NOTICE, 0.2)
  return (
    <g opacity={appear}>
      <Layer y={bob} rotate={rock} origin={[cx, WATERLINE]}>
        {/* カヌー の おく がわ(ふち の 内がわ) */}
        <path d={`M${cx - HALF} ${WATERLINE - 5} Q${cx} ${WATERLINE - 7.2} ${cx + HALF + 1} ${WATERLINE - 6} Q${cx} ${WATERLINE - 3.4} ${cx - HALF} ${WATERLINE - 5} Z`} fill={HULL_DARK} />
        <Person {...person} />
        {/* てまえ の がわ(体の したはんぶん を かくす) */}
        <path
          d={`M${cx - HALF} ${WATERLINE - 5} Q${cx} ${WATERLINE - 3.4} ${cx + HALF + 1} ${WATERLINE - 6} Q${cx + 16} ${WATERLINE + 3} ${cx + 8} ${WATERLINE + 4.6} L${cx - 8} ${WATERLINE + 4.6} Q${cx - 17} ${WATERLINE + 3} ${cx - HALF} ${WATERLINE - 5} Z`}
          fill={HULL}
        />
        <path d={`M${cx - HALF + 1} ${WATERLINE - 3.6} Q${cx} ${WATERLINE - 1.6} ${cx + HALF - 0.4} ${WATERLINE - 4.4}`} fill="none" stroke="#fff3d6" strokeWidth="1" strokeLinecap="round" />
        {/* かい の みず に 入った ぶぶん(ふち の まえ に 出す) */}
        <PaddleBlade tip={tip} hand={hand} />
      </Layer>
      {/* 水面 の なみ(カヌー の まわり) */}
      <ellipse cx={cx} cy={WATERLINE + 4.8} rx={HALF - 3 + wave(t, 1.3) * 1.5} ry="1.2" fill={PALETTE.waterLight} opacity="0.75" />
      <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, ENTER + 0.8, NOTICE - 0.1, 0.2)} />
      <Notice x={head[0] + 3} y={head[1] - 7} r={5} show={during(t, NOTICE, GLIDE + 0.2, 0.15)} dir={1} />
      {splash > 0 && <Splashes t={t} cx={cx} opacity={splash} />}
    </g>
  )
}

/** かい の ひろい ところ(はば の ある 羽)。ふち の まえ に 重ねて 描く */
function PaddleBlade({ tip, hand }: { readonly tip: readonly [number, number]; readonly hand: readonly [number, number] }) {
  const angle = (Math.atan2(tip[1] - hand[1], tip[0] - hand[0]) * 180) / Math.PI
  return (
    <Layer x={tip[0]} y={tip[1]} rotate={angle - 90}>
      <path d="M-1.8 -1 L1.8 -1 L2.4 7 Q0 9 -2.4 7 Z" fill={PALETTE.wood} />
      <path d="M0 -1 L0 7" stroke={PALETTE.barkDark} strokeWidth="0.4" />
    </Layer>
  )
}

/** がんばって こぐ ときの みずしぶき */
function Splashes({ t, cx, opacity }: { readonly t: number; readonly cx: number; readonly opacity: number }) {
  return (
    <g opacity={opacity} fill={PALETTE.waterLight}>
      {[0, 0.5].map((offset) => {
        const p = ((t * 1.4 + offset) % 1)
        return <circle key={offset} cx={cx + 17 - p * 16} cy={WATERLINE + 2 - Math.sin(p * Math.PI) * 6} r={Math.max(0, 1.1 * (1 - p * 0.4))} />
      })}
    </g>
  )
}

/** カヌーの うしろに ひろがる なみ(ハの 字)。すすむ ほど くっきり */
function Wake({ t }: SceneProps) {
  const grow = span(t, GLIDE, GLIDE + 0.8)
  if (grow <= 0) return null
  const cx = canoeX(t)
  const len = 14 * grow
  return (
    <g opacity={grow * 0.85} stroke={PALETTE.waterLight} strokeWidth="1.1" strokeLinecap="round" fill="none">
      <path d={`M${cx - HALF + 1} ${WATERLINE + 4} L${cx - HALF - len} ${WATERLINE + 8.5}`} />
      <path d={`M${cx - HALF + 1} ${WATERLINE + 3.4} L${cx - HALF - len} ${WATERLINE + 0.6}`} />
    </g>
  )
}

/** ついた とき、さかなが ぴょん と はねる */
function Fish({ t }: SceneProps) {
  const p = span(t, ARRIVE + 0.1, ARRIVE + 0.9)
  if (p <= 0 || p >= 1) return null
  const x = 96 - p * 8
  const y = WATERLINE + 2 - Math.sin(p * Math.PI) * 13
  const tilt = (p - 0.5) * 80
  return (
    <>
      <Layer x={x} y={y} rotate={tilt}>
        <path d="M3.6 0 L6.6 -2.2 L6.6 2.2 Z" fill="#e88a3a" />
        <ellipse cx="0" cy="0" rx="4.4" ry="2.3" fill="#f2a24f" />
        <circle cx="-2.2" cy="-0.5" r="0.5" fill="#3b2a1e" />
      </Layer>
      <ellipse cx={96} cy={WATERLINE + 3.2} rx={2 + p * 4} ry={0.8} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.7" opacity={1 - p} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const grow = span(t, 0, 0.5, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[]} />
        <Layer opacity={grow}>
          <River t={t} y={RIVER_TOP} width={RIVER_WIDTH} flow={1} />
          <Banks t={t} />
        </Layer>
        <LeafOnWater t={t} />
        <Wake t={t} />
        <Canoe t={t} />
        <Fish t={t} />
        <Bird x={118 - span(t, 0.5, 5) * 160} y={14 + Math.sin(t * 2) * 2} t={t} flying />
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
    { at: 0, label: '川が ながれる', sound: 'pop' },
    { at: ENTER, label: '子が カヌーで こぐ。ゆれて すすめない' },
    { at: LEAF, label: '葉が ながれに のって とおる' },
    { at: NOTICE, label: '「はっ」と 気づく', sound: 'pop' },
    { at: GLIDE, label: 'ながれに そって すいすい すすむ' },
    { at: ARRIVE, label: 'さかなが ぴょん。大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '沿 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
