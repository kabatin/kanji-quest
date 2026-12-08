/*
 * 関(かん): よるに なったので、もんを しめて、かんぬきの ぼうを かける。
 *
 * ほね(画と絵の対応)
 *   1〜4画目  … ひだりの もん(1 = ひだりの はしら、2〜4 = うえの まどの わく と こうし)
 *   5〜8画目  … みぎの もん(6 = みぎの はしら と うえの わく、5・7・8 = まどの こうし)
 *   9・10画目 … かんぬきの うえに ならぶ 小さな とめ金(かなぐ)の かど
 *   11・12画目 … もんに わたした よこぼう(かんぬき)と その うけ金
 *   13・14画目 … ぼうを かけおえた 子の あし の あたり(だいたい おなじ むき)
 *
 * ながれ
 *   ゆうがた、ひらいた もんの まえで 子が そらを 見る → ひがくれて、こわごわ 左右の もんを とじる
 *   → しゃがんで じめんの かんぬきを もちあげ → もんに ぐっと さしこむ(がちゃん)
 *   → ほっと にっこり → ほね が ひかって、絵が うすくなり、字「関」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixPose, Person, posture, Stars, type PersonPose } from '../sceneFigures'

const CHAR = '関'

/** くぎり の時間(秒) */
const CLOSE_FROM = 1.5
const CLOSE_TO = 3.3
const SQUAT = 3.7
const LIFT_FROM = 4.1
const LIFT_TO = 5.1
const SLIDE_TO = 5.9
const INK = 7.5
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const CHILD_X = 54.5
const CHILD_HEIGHT = 44
/** もんの はしら の x(ひだり・みぎ) と まんなか */
const POST_L = 19.8
const POST_R = 90.7
const MID = 55
const GATE_TOP = 13
const GATE_BOTTOM = 95.6
const OPEN_SCALE = 0.2

const WOOD = '#9c6a45'
const WOOD_DARK = '#6e4529'
const WOOD_LIGHT = '#b9835a'
const IRON = '#4a4f5c'

/** ひだり(side = -1)・みぎ(side = 1)の もんの 1まい。はしらを じく に ひらく */
function Leaf({ side, open }: { readonly side: -1 | 1; readonly open: number }) {
  const hinge = side < 0 ? POST_L : POST_R
  const x0 = side < 0 ? POST_L : MID
  const w = side < 0 ? MID - POST_L : POST_R - MID
  const winX = side < 0 ? 21 : 66
  const scale = mix(open, 0, 1, OPEN_SCALE, 1)
  return (
    <Layer scaleX={scale} origin={[hinge, 50]}>
      <rect x={x0} y={GATE_TOP + 1.5} width={w} height={GATE_BOTTOM - GATE_TOP - 1.5} rx="1.2" fill={WOOD} />
      {/* よこ板の つぎめ */}
      {[48, 76, 90].map((y) => (
        <path key={y} d={`M${x0} ${y} h${w}`} stroke={WOOD_DARK} strokeWidth="0.7" opacity="0.7" />
      ))}
      {/* うえの まど(こうし) */}
      <rect x={winX - 1} y="15" width="24.5" height="25" rx="1.5" fill={WOOD_DARK} />
      <rect x={winX + 0.6} y="16.8" width="21.3" height="21.4" rx="1" fill="#2d3550" />
      {[27, 37].map((y) => (
        <path key={y} d={`M${winX + 0.6} ${y - 1.2} h21.3`} stroke={WOOD_LIGHT} strokeWidth="1.5" strokeLinecap="round" />
      ))}
      <path d={`M${winX + 11.2} 16.8 v21.4`} stroke={WOOD_LIGHT} strokeWidth="1.3" />
    </Layer>
  )
}

/** もんの はしら(うごかない) */
function Posts() {
  return (
    <>
      <rect x={POST_L - 3} y={GATE_TOP - 1.5} width="6.4" height={GATE_BOTTOM - GATE_TOP + 3} rx="1.8" fill={WOOD_DARK} />
      <rect x={POST_R - 3.4} y={GATE_TOP - 1.5} width="6.4" height={GATE_BOTTOM - GATE_TOP + 3} rx="1.8" fill={WOOD_DARK} />
    </>
  )
}

/** かんぬきを うける かなぐ(もんの 左右に 1つずつ)。ぼうは この中を とおる */
function Brackets({ open }: { readonly open: number }) {
  const show = span(open, 0.9, 1)
  return (
    <g opacity={show}>
      {[34.5, 69.5].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="60.5" width="10" height="13.5" rx="1.4" fill={IRON} />
          <rect x={x - 3.4} y="63" width="6.8" height="8.5" rx="0.8" fill="#1d2230" />
        </g>
      ))}
    </g>
  )
}

/** かんぬき(ぼう)。stroke 12 の 位置 に ぴったり おさまる */
function Bar({ dx, dy }: { readonly dx: number; readonly dy: number }) {
  return (
    <Layer x={dx} y={dy}>
      <Bone char={CHAR} n={12} color={WOOD_LIGHT} width={5.4} />
      <circle cx="33.3" cy="69.5" r="2.9" fill={WOOD_DARK} />
      <circle cx="74.3" cy="66.8" r="2.9" fill={WOOD_DARK} />
    </Layer>
  )
}

/** 子の ポーズ。もんを しめる → しゃがむ → かんぬきを もちあげる → さしこむ → ほっと */
function childAt(t: number, bar: { dx: number; dy: number }): { readonly pose: PersonPose; readonly face: 'worried' | 'normal' | 'strain' | 'smile' | 'joy'; readonly gaze: number } {
  const standing: PersonPose = posture('stand', 'front')
  const squat: PersonPose = posture('squat', 'front')
  const handL: [number, number] = [CHILD_X - 12 + bar.dx * 0.6, 68 + bar.dy]
  const handR: [number, number] = [CHILD_X + 12 + bar.dx * 0.6, 66 + bar.dy]
  // もんを おす: てを 左右の もんの いまの ふち の ほうへ のばす
  const edge = mix(span(t, CLOSE_FROM, CLOSE_TO, easeInOut), 0, 1, 0, 1)
  const reachL: [number, number] = [mix(edge, 0, 1, 40, 45), 66]
  const reachR: [number, number] = [mix(edge, 0, 1, 69, 64), 66]
  if (t < CLOSE_FROM) {
    return { pose: { ...standing, head: -6 }, face: 'worried', gaze: 0 }
  }
  if (t < SQUAT) {
    const push = span(t, CLOSE_FROM, CLOSE_FROM + 0.3)
    const pushing: PersonPose = { ...standing, rightArm: { to: reachL, depth: 3 }, leftArm: { to: reachR, depth: 3 } }
    return { pose: mixPose(standing, pushing, push), face: t > CLOSE_TO - 0.2 ? 'normal' : 'strain', gaze: 0 }
  }
  // しゃがんで ぼうを つかむ → たちあがって もちあげる
  const down = span(t, SQUAT, SQUAT + 0.4, easeOut)
  const up = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const body = mixPose(mixPose(standing, squat, down), standing, up)
  const hold: PersonPose = { ...body, rightArm: { to: handL, depth: 4 }, leftArm: { to: handR, depth: 4 } }
  const release = span(t, SLIDE_TO + 0.2, SLIDE_TO + 0.7)
  const relaxed: PersonPose = { ...standing, leftArm: { swing: 6, bend: 10 }, rightArm: { swing: 6, bend: 10 } }
  const pose = mixPose(mixPose(body, hold, span(t, SQUAT, SQUAT + 0.5, easeOut)), relaxed, release)
  const face = t < SLIDE_TO ? 'strain' : t < SLIDE_TO + 0.5 ? 'normal' : 'joy'
  return { pose, face, gaze: 0 }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const open = span(t, CLOSE_FROM, CLOSE_TO, easeInOut)
  const time = mix(t, 0.3, 4.5, 0.7, 2)

  // かんぬき: じめんに ころがる → もちあげ(そのまま まえへ) → よこに すべって もんに おさまる
  const lift = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const slide = span(t, LIFT_TO, SLIDE_TO, backOut)
  const dy = 26 * (1 - lift)
  const dx = 11 * (1 - slide)
  const pushIn = Math.sin(span(t, SLIDE_TO - 0.1, SLIDE_TO + 0.3) * Math.PI)
  const barShown = t > SQUAT - 0.4
  const child = childAt(t, { dx, dy })
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const yawn = wave(t, 2.2)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={time} moon={[92, 12]} moonPhase="crescent" />
        <Stars t={t} show={span(t, 2, 4.5)} />
        <Leaf side={-1} open={open} />
        <Leaf side={1} open={open} />
        <Posts />
        <Brackets open={open} />
        {barShown && <Bar dx={dx - pushIn * 1.2} dy={dy} />}
        <Person
          x={CHILD_X}
          y={GROUND}
          build="child"
          height={CHILD_HEIGHT}
          facing="front"
          look={LOOKS.girl}
          face={child.face}
          gaze={child.gaze}
          pose={{ ...child.pose, head: (child.pose.head ?? 0) + (t < CLOSE_FROM ? yawn : 0) }}
        />
        <Hearts t={t} x={CHILD_X + 12} y={50} show={during(t, SLIDE_TO + 0.5, INK - 0.1, 0.25)} />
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
    { at: 0, label: 'ゆうがた、もんが あいている', sound: 'pop' },
    { at: CLOSE_FROM, label: 'ひが くれて、もんを しめる', sound: 'pop' },
    { at: SQUAT, label: 'かんぬきを もちあげる' },
    { at: SLIDE_TO - 0.4, label: 'がちゃん と さしこむ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '関 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
