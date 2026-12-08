/*
 * 得(える): みちを すすんで いくと、たからの 貝を みつけて、手に いれた。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ ノ) … 左がわの 「彳(みち)」。とおくへ のびていく 砂の みち
 *   3画目(丨)     … てまえへ おりてくる みち(ここを 子が あるいてくる)
 *   4画目〜7画目   … 手に いれた 貝を 頭の 上に かかげた ところ(貝の 上の はこ の ぶぶん)
 *   8・9画目(一)  … 貝の した の ぶぶん / 子の かた の たかさ
 *   10・11画目     … (絵の 点は とくに 作らない。字の 画は <Ink> が書く)
 *
 * ながれ
 *   みちが ひらける → 子が ひとり、みちを あるいていく
 *   → 「はっ」と 砂の上で きらっと ひかる 物を みつける → かけよって しゃがむ
 *   → たからの 貝を ひろいあげる → くるっと こっちを むいて、頭の上に かかげて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「得」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Footprint, holdPose, LOOKS, mixLimb, Notice, Person, posture, turnAround, walk, walkPrints, type PersonPose } from '../sceneFigures'

const CHAR = '得'

/** くぎり の時間(秒) */
const WALK_START = 0.9
const WALK_END = 4.4
/** 貝に きづく */
const SEE = 2.7
/** しゃがんで 手を のばす */
const CROUCH = 4.5
/** 貝を ひろいあげる */
const PICK = 5.3
/** こっちを むく */
const TURN = 6.0
const INK = 7.6
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
/** 子の たちどまる ところ(こし の x) と 貝の ある ところ */
const STAND_X = 56
const SHELL_X = 69
const SHELL_Y = 92
const KID_HEIGHT = 44
const SAND = '#e9cf9a'
const SAND_DARK = '#d6b57a'
const SHELL_BODY = '#fbe3e8'
const SHELL_RIB = '#e89ab0'

/** 貝 の かたち。ふち が ひらいた ほたて(x, y は まんなか) */
function Shell({ x, y, size, shine }: { readonly x: number; readonly y: number; readonly size: number; readonly shine: number }) {
  const s = size / 2
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-s * 0.35} ${s * 0.8} L${-s} ${-s * 0.1} Q${-s * 0.9} ${-s * 0.95} 0 ${-s * 0.95} Q${s * 0.9} ${-s * 0.95} ${s} ${-s * 0.1} L${s * 0.35} ${s * 0.8} Z`} fill={SHELL_BODY} stroke={SHELL_RIB} strokeWidth="0.5" strokeLinejoin="round" />
      <path d={`M0 ${s * 0.75} L${-s * 0.62} ${-s * 0.55} M0 ${s * 0.75} L${-s * 0.2} ${-s * 0.8} M0 ${s * 0.75} L${s * 0.2} ${-s * 0.8} M0 ${s * 0.75} L${s * 0.62} ${-s * 0.55}`} stroke={SHELL_RIB} strokeWidth="0.55" strokeLinecap="round" fill="none" />
      <rect x={-s * 0.4} y={s * 0.7} width={s * 0.8} height={s * 0.35} rx={s * 0.15} fill={SHELL_RIB} />
      {shine > 0 && (
        <g opacity={shine} stroke="#fff6b0" strokeWidth="0.9" strokeLinecap="round">
          <path d={`M0 ${-s * 1.5} v${-s * 0.6} M${s * 1.4} ${-s * 0.8} l${s * 0.5} ${-s * 0.4} M${-s * 1.4} ${-s * 0.8} l${-s * 0.5} ${-s * 0.4}`} />
        </g>
      )}
    </g>
  )
}

/** みち。1・2画目は とおくへ のびる みち、3画目は てまえへ おりてくる みち */
function Road({ t }: SceneProps) {
  const open = span(t, 0.1, 0.9, easeOut)
  return (
    <Layer opacity={open * 0.8}>
      <path d="M0 99 L0 93 Q40 90 109 92 L109 99 Z" fill={SAND} />
      <Layer scale={open} origin={[28, 98]}>
        {[1, 2, 3].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={SAND} width={n === 3 ? 5.4 : 4.4} />
        ))}
      </Layer>
      <path d="M8 96 q3 1 6 0 M82 97 q3 1 7 0" fill="none" stroke={SAND_DARK} strokeWidth="0.9" strokeLinecap="round" />
    </Layer>
  )
}

/** 子の 足あと(あるいた あと が のこる) */
function Prints({ t }: SceneProps) {
  const plan = { from: -10, to: STAND_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT } as const
  return (
    <>
      {walkPrints(plan).map((p, i) => (
        <Footprint key={i} x={p.x} y={GROUND + 1.4} facing={p.facing} grow={span(t, p.at, p.at + 0.25)} />
      ))}
    </>
  )
}

/** 主役の 子 の 場所・かっこう・顔 */
function kidAt(t: number) {
  const w = walk(t, { from: -10, to: STAND_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 22 })
  const base = { x: STAND_X, y: GROUND, build: 'child', height: KID_HEIGHT } as const
  // はじめ: ふつうに あるく。きづいたら びっくり(まえのめり に)
  if (t < CROUCH) {
    const lookAt = span(t, SEE, SEE + 0.3)
    return { ...w, y: GROUND, pose: { ...w.pose, head: 2 + lookAt * 6 } as PersonPose, face: t < SEE ? ('normal' as const) : ('surprised' as const), lean: 0 }
  }
  if (t < PICK + 0.7) {
    // しゃがんで、右手 を 貝 へ のばし、つかんで おこす
    const squat = posture('squat', 'right')
    const down = span(t, CROUCH, CROUCH + 0.5, easeInOut)
    const up = span(t, PICK, PICK + 0.7, easeInOut)
    const reach = mixLimb({ swing: 20, bend: 20 }, { to: [SHELL_X - 1, SHELL_Y - 2] }, span(t, CROUCH + 0.2, CROUCH + 0.7, easeOut))
    const standing: PersonPose = { leftArm: { swing: 8, bend: 12 }, rightArm: { swing: 20, bend: 40 } }
    const pose = mixPoseSafe(standing, { ...squat, rightArm: reach }, down * (1 - up))
    return { ...base, facing: 'right' as const, pose, face: 'smile' as const, lean: 0 }
  }
  // こっちを むいて、貝を 頭の 上へ
  const front = { ...base, facing: 'front' as const, pose: posture('stand', 'front') }
  return { ...front, ...turnAround(t, TURN, 'right', 'front'), face: 'joy' as const, lean: 0 }
}

/** ポーズ の まぜあわせ(しゃがむ ぶぶん は 2つの うち 近い ほう) */
function mixPoseSafe(a: PersonPose, b: PersonPose, k: number): PersonPose {
  if (k <= 0) return a
  if (k >= 1) return b
  return {
    ...b,
    leftArm: b.leftArm && a.leftArm && !('to' in b.leftArm) && !('to' in a.leftArm) ? mixLimb(a.leftArm, b.leftArm, k) : b.leftArm,
    rightArm: a.rightArm && b.rightArm ? mixLimb(a.rightArm, b.rightArm, k) : b.rightArm,
    leftLeg: k > 0.5 ? b.leftLeg : a.leftLeg,
    rightLeg: k > 0.5 ? b.rightLeg : a.rightLeg,
    torso: (a.torso ?? 0) * (1 - k) + (b.torso ?? 0) * k,
    head: (a.head ?? 0) * (1 - k) + (b.head ?? 0) * k,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  // 貝を かかげた とき の 手の いち(正面 で 頭の 上)
  const front = { x: STAND_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'front', pose: posture('stand', 'front') } as const
  const raise = span(t, PICK + 0.4, TURN + 0.6, easeInOut)
  const joy = t >= TURN + 0.6
  const hop = joy ? Math.abs(wave(t - TURN - 0.6, 0.6)) * 2.6 * during(t, TURN + 0.6, INK - 0.1, 0.2) : 0
  const hold = holdPose({ ...front, y: GROUND - hop }, 'overhead', 10)
  const kidPose: PersonPose =
    t >= TURN
      ? { ...kid.pose, rightArm: mixLimb({ swing: 25, bend: 30 }, hold.pose.rightArm ?? { swing: 160, bend: 10 }, span(t, TURN, TURN + 0.6)), leftArm: mixLimb({ swing: 8, bend: 12 }, hold.pose.leftArm ?? { swing: 160, bend: 10 }, span(t, TURN, TURN + 0.6)) }
      : kid.pose
  // 貝の いち: 砂の上 → 手 → 頭の 上
  const inHand: readonly [number, number] = [SHELL_X - 1, SHELL_Y - 3]
  const shellP = span(t, PICK, PICK + 0.7, easeInOut)
  const shellX = t < TURN ? mix(t, PICK, PICK + 0.7, SHELL_X, inHand[0], easeInOut) : mix(t, TURN, TURN + 0.6, inHand[0], hold.at[0], easeInOut)
  const shellY = t < TURN ? mix(t, PICK, PICK + 0.7, SHELL_Y, inHand[1], easeInOut) - Math.sin(shellP * Math.PI) * 2 : mix(t, TURN, TURN + 0.6, inHand[1], hold.at[1], easeInOut) + 1.6
  const shine = t < SEE + 1.4 ? during(t, SEE - 0.4, SEE + 1.4, 0.2) * (0.6 + 0.4 * Math.abs(wave(t, 0.5))) : raise * during(t, TURN + 0.4, INK, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 14]} />
        <Road t={t} />
        <Prints t={t} />
        <Layer opacity={span(t, 0.5, 0.9)}>
          {/* 貝は 子が くる まえ から 砂の上で ねむっている */}
          <Shell x={shellX} y={shellY} size={11 + raise * 1.5} shine={shine} />
          <Person {...kid} pose={kidPose} lift={hop} look={LOOKS.girl} gaze={0} gazeY={t >= SEE && t < PICK ? 0.8 : 0} />
          <Notice x={STAND_X - 6 + wave(t, 5) * 0.2} y={GROUND - KID_HEIGHT - 6} r={4} show={during(t, SEE, SEE + 0.9, 0.15)} dir={-1} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'みちが ひらける', sound: 'pop' },
    { at: WALK_START, label: '子が みちを あるいていく' },
    { at: SEE, label: 'きらっと ひかる 物を みつける', sound: 'pop' },
    { at: CROUCH, label: 'かけよって しゃがむ' },
    { at: PICK, label: 'たからの 貝を ひろいあげる', sound: 'pop' },
    { at: TURN, label: '貝を かかげて 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '得 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
