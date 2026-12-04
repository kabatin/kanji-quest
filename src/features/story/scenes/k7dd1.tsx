/*
 * 緑(みどり): そめものやさんが、白い 糸を 緑に そめる。
 *
 * ほね(画と絵の対応)
 *   糸(1〜6画目) … 白い 糸の たば。わっか(1・2画目)、むすびめ(3画目)、たれた 糸(4画目)、
 *                   さきっぽ(5・6画目)。糸の たばは「ほんとうの形」なので Bone で描く
 *   彔(7〜14画目) … 緑の 染め液の おけ。おけの ふち(9画目ごろ)と、そこに さした かきまぜ ぼう(10画目ごろ)。
 *                   (彔は 「りょく」という 音を あらわす 部分。絵では 染め液の おけに あたる)
 *   ※ 糸の たばは 手に もって うごくので、さいごの 字とは だいたい 同じ あたりで 重なる
 *
 * ながれ
 *   おけに 染め液が ゆれ、白い 糸が かかっている → そめものやさんが あるいてきて、糸を 見て 「よし」と ひらめく
 *   → 糸を とって おけの上へ はこび、そっと ひたす → 糸が 下から 緑に そまる
 *   → ひきあげると きれいな 緑。しずくが ぽたぽた、やさんは 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「緑」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, Person, personRig, shade, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '緑'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.7
const TURN_LEFT = 3.0
const NOTICE = 3.3
const LIFT_FROM = 4.1
const TURN_RIGHT = 4.45
const LIFT_TO = 5.1
const LOWER_TO = 5.7
const DYE_FROM = 5.4
const DYE_TO = 6.5
const PULL_FROM = 6.7
const PULL_TO = 7.4
const INK = 8.0
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const DYER_X = 60
const HEIGHT = 56

/** 糸の たば の「もつ ところ」(1画目の はじまり ちかく)と、手にもったときの 大きさ */
const HANK_TOP: readonly [number, number] = [31, 14]
const HANK_SCALE = 0.4
/** たばを かけて おく さお の場所(手が とどく たかさ) */
const HANK_REST: readonly [number, number] = [46, 38]
/** おけの うえ(はこぶ)・ひたす・ひきあげる ときの 手の場所 */
const HANK_CARRY: readonly [number, number] = [79, 31]
const HANK_DIP: readonly [number, number] = [79, 44]
const HANK_OUT: readonly [number, number] = [79, 33]

/** おけ(染め液を いれる) */
const VAT_LEFT = 70
const VAT_RIGHT = 102
const VAT_RIM = 66
const VAT_BOTTOM = 93
const DYE = '#4fb86e'
const DYE_DARK = '#2f9a55'
const WOOD = '#b27a4a'
const WOOD_DARK = '#8c5b3c'
const WHITE_THREAD = '#ffffff'
const THREAD_EDGE = '#bcc7da'

const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/** 手の場所。さお → (頭の上を とおって)→ おけの上 → ひたす → ひきあげる */
function handAt(t: number): readonly [number, number] {
  if (t < LIFT_FROM) return HANK_REST
  if (t < LIFT_TO) {
    // かるく 弧を えがいて、頭の上を まわす(体の まえを よこぎらない)
    const u = easeInOut(span(t, LIFT_FROM, LIFT_TO))
    const control: readonly [number, number] = [60, 14]
    const a = (1 - u) * (1 - u)
    const b = 2 * (1 - u) * u
    const c = u * u
    return [a * HANK_REST[0] + b * control[0] + c * HANK_CARRY[0], a * HANK_REST[1] + b * control[1] + c * HANK_CARRY[1]]
  }
  if (t < DYE_FROM) return HANK_CARRY
  if (t < LOWER_TO) {
    const u = easeInOut(span(t, DYE_FROM, LOWER_TO))
    return [HANK_CARRY[0], lerp(HANK_CARRY[1], HANK_DIP[1], u)]
  }
  if (t < PULL_FROM) return [HANK_DIP[0] + wave(t, 0.9) * 0.8, HANK_DIP[1]]
  const u = easeInOut(span(t, PULL_FROM, PULL_TO))
  return [HANK_DIP[0], lerp(HANK_DIP[1], HANK_OUT[1], u)]
}

/** 糸の たば。手の場所に 上を つかまれて たれさがる。そまった 分だけ 下から 緑 */
function Hank({ t }: SceneProps) {
  const [hx, hy] = handAt(t)
  const swing = t >= LIFT_FROM ? wave(t - LIFT_FROM, 1.4) * 2.2 * (1 - span(t, LIFT_TO, LIFT_TO + 0.6)) : 0
  const dye = span(t, DYE_FROM + 0.3, DYE_TO, easeInOut)
  // 下から のぼる 緑(たばの 外がわの 座標で、下 95 〜 上 14)
  const dyeTop = 96 - dye * 84
  const strokes = [1, 2, 3, 4, 5, 6]
  // コマ送りで 1まいの 中に 何こも 並ぶので、時間ごとに ちがう id
  const clipId = `hank-dyed-${Math.round(t * 1000)}`
  return (
    <g transform={`translate(${hx} ${hy}) rotate(${swing}) scale(${HANK_SCALE}) translate(${-HANK_TOP[0]} ${-HANK_TOP[1]})`}>
      <clipPath id={clipId}>
        <rect x="0" y={dyeTop} width="60" height="100" />
      </clipPath>
      {strokes.map((n) => (
        <Bone key={`edge${n}`} char={CHAR} n={n} color={THREAD_EDGE} width={11} />
      ))}
      {strokes.map((n) => (
        <Bone key={`white${n}`} char={CHAR} n={n} color={WHITE_THREAD} width={7.2} />
      ))}
      <g clipPath={`url(#${clipId})`}>
        {strokes.map((n) => (
          <Bone key={`gedge${n}`} char={CHAR} n={n} color={DYE_DARK} width={11} />
        ))}
        {strokes.map((n) => (
          <Bone key={`green${n}`} char={CHAR} n={n} color={DYE} width={7.2} />
        ))}
      </g>
    </g>
  )
}

/** 糸を かけて おく ほしざお(1本の よこぼう と 2本の はしら) */
function DryingRack({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, backOut)
  return (
    <Layer scaleY={grow} origin={[44, GROUND]}>
      <rect x="31.2" y="35" width="2.6" height="61" rx="1.2" fill={WOOD_DARK} />
      <rect x="53.4" y="35" width="2.6" height="61" rx="1.2" fill={WOOD_DARK} />
      <rect x="29" y="33" width="29" height="3.2" rx="1.4" fill={WOOD} />
      <circle cx={HANK_REST[0]} cy="37.4" r="1.4" fill={WOOD_DARK} />
    </Layer>
  )
}

/** ひだりの ほしざお に かかった、そめおわった 布(この おみせの しるし) */
function Cloths({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.6, backOut)
  const sway = wave(t, 3.6) * 1.4
  return (
    <Layer scaleY={grow} origin={[14, GROUND]}>
      <rect x="4.6" y="40" width="2.4" height="56" rx="1.2" fill={WOOD_DARK} />
      <rect x="22" y="40" width="2.4" height="56" rx="1.2" fill={WOOD_DARK} />
      <rect x="3" y="38.4" width="23" height="3" rx="1.4" fill={WOOD} />
      <Layer rotate={sway} origin={[10.5, 41]}>
        <path d="M8 41 H13.4 V66 L10.7 64.4 L8 66 Z" fill="#6f8fd6" />
        <path d="M8 56 H13.4 V58.4 H8 Z" fill="#ffffff" opacity="0.7" />
      </Layer>
      <Layer rotate={-sway} origin={[18.5, 41]}>
        <path d="M15.8 41 H21.2 V63 L18.5 61.4 L15.8 63 Z" fill="#f2a5b8" />
      </Layer>
    </Layer>
  )
}

/** おけの うしろ がわ(ふち の おくと、染め液の めん) */
function VatBack({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.8, backOut)
  const cx = (VAT_LEFT + VAT_RIGHT) / 2
  const rx = (VAT_RIGHT - VAT_LEFT) / 2
  if (grow <= 0) return null
  const ripple = wave(t, 1.6) * 0.6
  // ひたした ところから ひろがる なみ
  const wave1 = span(t, LOWER_TO - 0.5, LOWER_TO + 0.5)
  const wave2 = span(t, PULL_FROM, PULL_FROM + 0.6)
  return (
    <Layer scale={grow} origin={[cx, VAT_BOTTOM]}>
      <ellipse cx={cx} cy={VAT_RIM} rx={rx} ry="4" fill={WOOD_DARK} />
      <ellipse cx={cx} cy={VAT_RIM + 0.3} rx={rx - 1.6} ry={2.8} fill={DYE} />
      <ellipse cx={cx + ripple - 6} cy={VAT_RIM + 0.8} rx="5" ry="1.1" fill="none" stroke="#8be0a4" strokeWidth="0.6" opacity="0.7" />
      <ellipse cx={HANK_DIP[0]} cy={VAT_RIM + 0.4} rx={2 + wave1 * 7} ry={0.8 + wave1 * 1.4} fill="none" stroke="#bff0cf" strokeWidth="0.7" opacity={(1 - wave1) * wave1 * 3.6} />
      <ellipse cx={HANK_DIP[0]} cy={VAT_RIM + 0.4} rx={2 + wave2 * 7} ry={0.8 + wave2 * 1.4} fill="none" stroke="#bff0cf" strokeWidth="0.7" opacity={(1 - wave2) * wave2 * 3.6} />
    </Layer>
  )
}

/** おけの てまえ がわ と かきまぜ ぼう。ぼう は おけに たてかけて ある(10画目ごろ) */
function VatFront({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.8, backOut)
  const cx = (VAT_LEFT + VAT_RIGHT) / 2
  if (grow <= 0) return null
  const w = VAT_RIGHT - VAT_LEFT
  return (
    <Layer scale={grow} origin={[cx, VAT_BOTTOM]}>
      {/* かきまぜ ぼう: おけの おくに さして、さきが ふちから 出る */}
      <path d="M97 40 L93.6 70" stroke={WOOD_DARK} strokeWidth="2.4" strokeLinecap="round" />
      <path d={`M${VAT_LEFT} ${VAT_RIM} H${VAT_RIGHT} L${VAT_RIGHT - 1.4} ${VAT_BOTTOM - 3} Q${VAT_RIGHT - 1.6} ${VAT_BOTTOM} ${VAT_RIGHT - 4.6} ${VAT_BOTTOM} H${VAT_LEFT + 4.6} Q${VAT_LEFT + 1.6} ${VAT_BOTTOM} ${VAT_LEFT + 1.4} ${VAT_BOTTOM - 3} Z`} fill={WOOD} />
      <rect x={VAT_LEFT + 0.8} y={VAT_RIM + 7} width={w - 1.6} height="2.2" fill={WOOD_DARK} />
      <rect x={VAT_LEFT + 1.2} y={VAT_BOTTOM - 9} width={w - 2.4} height="2.2" fill={WOOD_DARK} />
      <path d={`M${VAT_LEFT + 7} ${VAT_RIM + 11} v8 M${cx + 1} ${VAT_RIM + 11} v8 M${VAT_RIGHT - 7} ${VAT_RIM + 11} v8`} stroke={shade(WOOD, 0.88)} strokeWidth="0.9" strokeLinecap="round" fill="none" />
      <ellipse cx={cx} cy={VAT_RIM} rx={w / 2} ry="4" fill="none" stroke={WOOD_DARK} strokeWidth="1.5" strokeDasharray={`${w * 1.6} 100`} strokeDashoffset={-w * 0.2} opacity="0" />
    </Layer>
  )
}

/** ひきあげた 糸から ぽたぽた おちる しずく */
function Drips({ t }: SceneProps) {
  const show = during(t, PULL_FROM + 0.3, INK, 0.2)
  if (show <= 0) return null
  const [hx, hy] = handAt(t)
  const bottom = hy + 36 * HANK_SCALE * 1.05
  return (
    <g opacity={show} fill={DYE}>
      {[0, 0.35, 0.7].map((offset, i) => {
        const p = ((((t - PULL_FROM + offset) % 1.05) + 1.05) % 1.05) / 1.05
        const x = hx - 3.6 + i * 3.4
        const y = bottom - 2 + p * (VAT_RIM - bottom + 2)
        return <path key={offset} d="M0 -1.6 Q1.3 0.3 0 1.2 Q-1.3 0.3 0 -1.6 Z" transform={`translate(${x} ${y})`} opacity={Math.sin(Math.min(1, p * 1.4) * Math.PI * 0.6) } />
      })}
    </g>
  )
}

/** そめものやさん の 場所と かっこう */
function dyerAt(t: number): Placement & { readonly face: 'normal' | 'worried' | 'surprised' | 'strain' | 'joy' | 'smile' } {
  const walking = walk(t, { from: -14, to: DYER_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: HEIGHT, armSwing: 18 })
  const hand = handAt(t)
  // 糸を もっている あいだ(つかむ → もちあげる → ひたす)は りょうてを 手の場所へ
  const grab = span(t, NOTICE + 0.5, LIFT_FROM, easeInOut)
  const hang = { swing: 3, bend: 6 }
  const gripL = { to: [hand[0], hand[1] + 0.8] as [number, number] }
  const gripR = { to: [hand[0] - 0.8, hand[1] + 1.6] as [number, number] }
  const holding: PersonPose = { leftArm: mixLimb(hang, gripL, grab), rightArm: mixLimb(hang, gripR, grab), torso: 0, head: 2 }
  const pose = t < WALK_TO ? { ...walking.pose, torso: 2, head: 4 } : holding
  const facing = t < TURN_RIGHT ? turnAround(t, TURN_LEFT, 'right', 'left') : turnAround(t, TURN_RIGHT, 'left', 'right')
  const face = t < WALK_TO ? 'normal' : t < NOTICE ? 'worried' : t < DYE_FROM ? 'smile' : t < DYE_TO ? 'strain' : t < PULL_FROM ? 'surprised' : 'joy'
  return { ...walking, ...(t < WALK_TO ? {} : facing), y: GROUND, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const dyer = dyerAt(t)
  const head = personRig(dyer).world.head
  const glad = during(t, PULL_FROM + 0.2, INK + 0.3, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Cloths t={t} />
        <DryingRack t={t} />
        <VatBack t={t} />
        <Layer opacity={span(t, 0.5, 0.9)}>
          <Hank t={t} />
        </Layer>
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...dyer} look={{ ...LOOKS.woman, top: '#6f9fd8' }} />
        </Layer>
        <VatFront t={t} />
        <Drips t={t} />
        <Notice x={head[0] - 5} y={head[1] - 9} r={3.6} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={-1} />
        <Hearts t={t} x={head[0] + 7} y={head[1] - 6} show={glad} />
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
    { at: 0, label: 'そめものやの おけに 緑の 染め液', sound: 'pop' },
    { at: WALK_FROM, label: 'そめものやさんが あるいてくる' },
    { at: NOTICE, label: '白い 糸を 見て「よし!」', sound: 'pop' },
    { at: LIFT_FROM, label: '糸を とって おけへ' },
    { at: DYE_FROM, label: '糸を そっと ひたす' },
    { at: PULL_FROM, label: 'ひきあげると きれいな 緑!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '緑 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

