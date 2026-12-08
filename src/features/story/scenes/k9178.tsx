/*
 * 酸(すっぱい): つぼの うめぼしを ぱくり。すっぱくて 顔が きゅっ。
 *
 * ほね(画と絵の対応)
 *   酉(つぼ) 1〜7画目 … 左の つぼ。
 *     1画目 = つぼの ふた、2・3画目 = つぼの 左がわ と 右がわ(どうの ふくらみ)、
 *     4・5画目 = くびの 2本の すじ(つぼの くち)、6・7画目 = どうの 2本の おび(もよう)
 *   夋(しゅん) 8〜14画目 … 右の 子ども。まげた うで・あたま・おなか・足 が この あたりに 来る
 *     (子どもは 台に のって、つぼの くちに 手を のばす)
 *
 * ながれ
 *   つぼが ぽん と 出る → おなかを すかせた 子が あるいてくる → 台に のぼって ふたを あける
 *   → うめぼしを つまんで ぱくり → すっぱくて 顔が きゅっ(あせ・ふるえ)
 *   → ほね が ひかって、絵が うすくなり、字「酸」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, Person, personRig, Room, Sweat, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '酸'

/** くぎり の時間(秒) */
const WALK = 0.7
const WALK_END = 2.0
const HOP = 2.2
const HOP_END = 2.7
const LID = 2.9
const LID_UP = 3.5
const DIP = 3.9
const TAKE = 4.5
const BITE = 5.3
const INK = 6.3
const DONE = 9.5
const DURATION = 10.3

const GROUND = 96
/** 台の ふち と 高さ */
const STOOL_TOP = 84
const STOOL_X0 = 44
const STOOL_X1 = 58
/** 子ども(こし)の x */
const KID_START = 66
const KID_STOOL = 52
const KID_HEIGHT = 51
/** つぼの ふた の まんなか と、手を かける ふち */
const LID_AT: readonly [number, number] = [30, 24.2]
const LID_GRIP: readonly [number, number] = [40.5, 25]
/** つぼの くち(うめぼしを とる ところ) */
const MOUTH: readonly [number, number] = [34, 30.5]
/** ふたを もったまま おろす 手の場所 */
const SIDE_HAND: readonly [number, number] = [63, 55]
const UME = '#d94b52'
const UME_DARK = '#a6303f'
const POT = '#b9743f'
const POT_DARK = '#8e5430'
const POT_LIGHT = '#d79660'

/** つぼ。ふたが ある あいだ は ふた つき。くち には うめぼしが 見える */
function Pot({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0, 0.7, backOut))
  const open = span(t, LID, LID_UP)
  return (
    <Layer scaleX={0.6 + 0.4 * pop} scaleY={pop} origin={[28, GROUND - 4]}>
      <ellipse cx="28" cy="94.5" rx="22" ry="3" fill="#000000" opacity="0.12" />
      {/* どう(2・3画目 の あいだ に ふくらむ) */}
      <path d="M21 29 L37 29 L37 38 Q48 41 47.5 58 Q47 78 43 88 Q42 91.5 38 91.5 L19 91.5 Q15 91.5 14 88 Q9.5 77 9.5 58 Q9 41 21 38 Z" fill={POT} />
      <path d="M9.5 58 Q9 41 21 38 L21 29 L24 29 L24 40 Q13 44 14.5 60 Q15.5 78 20 91.5 L19 91.5 Q15 91.5 14 88 Q9.5 77 9.5 58 Z" fill={POT_DARK} opacity="0.5" />
      <path d="M38.5 44 Q44 48 43.5 60" fill="none" stroke={POT_LIGHT} strokeWidth="1.8" strokeLinecap="round" />
      {/* おび(6・7画目) */}
      <path d="M11 72.5 Q27 70 46 70 M13 86 Q28 84.8 44 85" fill="none" stroke={POT_DARK} strokeWidth="1.8" strokeLinecap="round" />
      {/* くち */}
      <rect x="20" y="28" width="18" height="3.4" rx="1.5" fill={POT_LIGHT} />
      <ellipse cx="29" cy="28.6" rx="8" ry="1.6" fill="#4a2a1a" opacity={open} />
      <g opacity={open}>
        <circle cx="25.5" cy="28.2" r="1.7" fill={UME} />
        <circle cx="29.5" cy="27.6" r="1.8" fill={UME_DARK} />
        <circle cx="33" cy="28.2" r="1.7" fill={UME} />
      </g>
    </Layer>
  )
}

/** 台(子どもが のる) */
function Stool({ t }: SceneProps) {
  const show = span(t, 0.2, 0.7, backOut)
  if (show <= 0) return null
  return (
    <Layer scale={Math.max(0, show)} origin={[(STOOL_X0 + STOOL_X1) / 2, GROUND]}>
      <rect x={STOOL_X0} y={STOOL_TOP} width={STOOL_X1 - STOOL_X0} height={GROUND - STOOL_TOP} rx="1" fill="#8a5a35" />
      <rect x={STOOL_X0 + 2} y={STOOL_TOP + 4} width={STOOL_X1 - STOOL_X0 - 4} height={GROUND - STOOL_TOP - 4} rx="1" fill="#6f4527" opacity="0.55" />
      <rect x={STOOL_X0 - 1} y={STOOL_TOP - 1.5} width={STOOL_X1 - STOOL_X0 + 2} height="3" rx="1.2" fill="#c98a4b" />
    </Layer>
  )
}

/** つぼの ふた(きらくに つかめる 大きさ)。まんなか が 0,0 */
function LidShape() {
  return (
    <g>
      <rect x="-11" y="-1.8" width="22" height="3.6" rx="1.6" fill={POT_LIGHT} />
      <rect x="-11" y="0.6" width="22" height="1.2" rx="0.6" fill={POT_DARK} opacity="0.5" />
      <rect x="-1.6" y="-4.2" width="3.2" height="3" rx="1.2" fill={POT_DARK} />
    </g>
  )
}

type Kid = Placement & { readonly face: 'sad' | 'smile' | 'joy' | 'surprised' | 'strain' }

/** 子ども の 場所・かっこう・うでの うごき。ふたの 場所 も かえす */
function kidAt(t: number): { readonly kid: Kid; readonly lid: { readonly x: number; readonly y: number; readonly angle: number; readonly held: boolean } } {
  const w = walk(t, { from: 118, to: KID_START, start: WALK, end: WALK_END, build: 'teen', height: KID_HEIGHT })
  const hop = span(t, HOP, HOP_END, easeInOut)
  const x = mix(t, HOP, HOP_END, KID_START, KID_STOOL, easeInOut)
  const y = GROUND - (GROUND - STOOL_TOP) * span(t, HOP, HOP_END, easeOut)
  const lift = Math.sin(hop * Math.PI) * 7
  const hang = { swing: 4, bend: 8 }
  const strain = span(t, BITE, BITE + 0.25)
  const shake = t >= BITE ? wave(t, 0.14) * 3 * strain : 0

  // 右手(てまえ)で ふたを つかむ → もちあげる → よこへ おろす
  const grip = span(t, LID, LID + 0.5, easeInOut)
  const away = span(t, LID + 0.5, LID_UP, easeInOut)
  const hand: readonly [number, number] = [mix(t, LID + 0.5, LID_UP, LID_GRIP[0], SIDE_HAND[0], easeInOut), mix(t, LID + 0.5, LID_UP, LID_GRIP[1], SIDE_HAND[1], easeInOut)]
  const rightArm = t < LID + 0.5 ? mixLimb(hang, { to: LID_GRIP }, grip) : mixLimb({ to: LID_GRIP }, { to: SIDE_HAND }, away)
  const rightArmNow = t >= LID_UP ? { to: SIDE_HAND } : rightArm

  // 左手(むこう)で つぼの くち から うめぼしを とって、口へ もっていく
  const dip = span(t, DIP - 0.4, DIP, easeInOut)
  const toMouth = span(t, TAKE, TAKE + 0.55, easeInOut)
  const drop = span(t, BITE + 0.15, BITE + 0.6, easeInOut)
  const base: Placement = { x: KID_STOOL, y: STOOL_TOP, build: 'teen', height: KID_HEIGHT, facing: 'left', lean: 8 }
  const mouthAt = personRig(base).world.head
  const mouth: readonly [number, number] = [mouthAt[0] - 4.2, mouthAt[1] + 2.4]
  const leftTo = toMouth > 0 ? mixLimb({ to: MOUTH }, { to: mouth }, toMouth) : mixLimb(hang, { to: MOUTH }, dip)
  const leftArm = drop > 0 ? mixLimb({ to: mouth }, { swing: 10, bend: 40 }, drop) : leftTo

  const pose: PersonPose = {
    rightArm: rightArmNow,
    leftArm,
    torso: 3 + shake * 0.5,
    head: t < DIP ? -2 : t < BITE ? mix(t, TAKE, TAKE + 0.55, -2, 4, easeInOut) : 5 + shake * 1.5,
  }
  const standing = t < HOP
  const face: Kid['face'] = t < WALK_END ? 'sad' : t < TAKE ? 'smile' : t < BITE - 0.05 ? 'joy' : t < BITE + 0.2 ? 'surprised' : 'strain'
  const kid: Kid = standing
    ? { ...w, y: GROUND, face, pose: { ...w.pose, ...(t >= WALK_END - 0.2 ? { torso: 2 } : {}) } }
    : { ...base, x, y, lift, lean: 8 - 2 * hop + shake * 0.4, pose, face }
  const lidPos = lidFollow(t, hand)
  return { kid, lid: lidPos }
}

/** ふたの 場所。つぼの うえ → 手と いっしょに もちあがる → 手に さげて よこへ */
function lidFollow(t: number, hand: readonly [number, number]): { readonly x: number; readonly y: number; readonly angle: number; readonly held: boolean } {
  if (t < LID + 0.5) return { x: LID_AT[0], y: LID_AT[1], angle: 0, held: false }
  const away = span(t, LID + 0.5, LID_UP, easeInOut)
  const angle = away * 18
  const rad = (angle * Math.PI) / 180
  // 手 から ふたの まんなか までの ベクトル(はじめは 左へ 10.5、おわりは 手の すぐ 下)
  const ox = -10.5 * Math.cos(rad) * (1 - away) + 1 * away
  const oy = -10.5 * Math.sin(rad) * (1 - away) - 3.2 * away
  return { x: hand[0] + ox, y: hand[1] + oy, angle, held: true }
}

/** すっぱい の しるし。顔の まわりから 中心へ むかう 短い すじ */
function Pucker({ x, y, show, t }: { readonly x: number; readonly y: number; readonly show: number; readonly t: number }) {
  if (show <= 0) return null
  const pulse = 0.5 + 0.5 * wave(t, 0.3)
  return (
    <g opacity={show} stroke="#e0585f" strokeWidth="1.1" strokeLinecap="round">
      {[-70, -35, 0, 35, 70].map((deg) => {
        const rad = ((deg - 180) * Math.PI) / 180
        const r0 = 11 - pulse * 1.6
        const r1 = 7.5 - pulse * 1.6
        return <path key={deg} d={`M${x + Math.cos(rad) * r0} ${y + Math.sin(rad) * r0} L${x + Math.cos(rad) * r1} ${y + Math.sin(rad) * r1}`} />
      })}
    </g>
  )
}

/** かじった うめぼし(ひとくち ぶん) と たね */
function Ume({ x, y, bitten }: { readonly x: number; readonly y: number; readonly bitten: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r="2.5" fill={UME} />
      <circle cx={x - 0.8} cy={y - 0.8} r="1" fill="#f27a80" />
      {bitten && <circle cx={x - 1.6} cy={y + 0.4} r="1.3" fill={UME_DARK} />}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const { kid, lid } = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const leftHand = rig.world.arms.left.end
  const holdingUme = t >= DIP && t < BITE - 0.05
  const strain = span(t, BITE, BITE + 0.3)
  const kidShown = span(t, WALK - 0.1, WALK + 0.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={70} window={[72, 12, 28, 22]} />
        <Pot t={t} />
        <Stool t={t} />
        {/* ふた は 手に もたれる ので、人の まえ に 描く */}
        <Layer opacity={kidShown}>
          <Person {...kid} look={LOOKS.student} />
          {holdingUme && <Ume x={leftHand[0]} y={leftHand[1]} bitten={false} />}
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, BITE + 0.35, INK - 0.1, 0.2)} />
          <Pucker x={head[0] - 3} y={head[1] + 1} show={strain * (1 - span(t, INK - 0.1, INK + 0.3))} t={t} />
        </Layer>
        {lid.held || t >= LID ? (
          <g transform={`translate(${lid.x} ${lid.y}) rotate(${lid.angle})`}>
            <LidShape />
          </g>
        ) : (
          <g transform={`translate(${LID_AT[0]} ${LID_AT[1]})`} opacity={span(t, 0.3, 0.7)}>
            <LidShape />
          </g>
        )}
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
    { at: 0, label: 'つぼが ぽん と 出る', sound: 'pop' },
    { at: WALK, label: 'おなかを すかせた 子が あるいてくる' },
    { at: HOP, label: '台に のぼる', sound: 'pop' },
    { at: LID, label: 'つぼの ふたを あける' },
    { at: DIP, label: 'うめぼしを つまむ' },
    { at: BITE, label: 'ぱくり! すっぱくて 顔が きゅっ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '酸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
