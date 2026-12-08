/*
 * 傷(きず): ひなたで かけっこ。ころんで ひざに すりきず。おかあさんが ばんそうこうを ぺたり。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … 男の子(ひと)。さいごに 立った 男の子の せなか と どう・あし が 左がわに のる
 *   3〜13画目(𬀷) … 男の子の となりに しゃがむ おかあさん と、ひざを てあてする ばんそうこう あたり
 *                    (字の 右がわ。おかあさんの あたま・どう・あし が だいたい この 辺に 立つ)
 *
 * ながれ
 *   ひなたの グラウンド。男の子が わらって かけてくる
 *   → 石に つまずいて ころぶ(「はっ」)。ひざを すりむいて、いたくて なく
 *   → おかあさんが いそいで かけつけ、しゃがんで ひざを みる
 *   → ばんそうこうを ぺたり。男の子は なきやんで にっこり、立ちあがる
 *   → ほね が ひかって、絵が うすくなり、字「傷」が のこる
 *
 * 人は Person。かけっこは run、おかあさんの あるきは walk、かっこうは posture。
 * ひざの 場所は personRig の 関節から とり、すりきず・ばんそうこうは そこに かさねる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Rock, run, walk, type Limb, type PersonProps, type Point } from '../sceneFigures'

const CHAR = '傷'

/** くぎり の時間(秒) */
const RUN_FROM = 0.3
const TRIP = 1.7
/** ころんで ひざを つくまで */
const LAND = 2.35
const CRY = 2.9
const MOM_COMES = 3.3
const MOM_STOP = 5.0
const MOM_SQUAT = 5.45
const PATCH = 6.1
const STAND = 6.8
const INK = 7.7
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
/** ころんだ あと の 男の子の x(1画目・2画目の 人の ところ) */
const KID_X = 27
const KID_HEIGHT = 44
const MOM_HEIGHT = 58
/** おかあさんが しゃがむ x(男の子の ひざの すぐ まえ) */
const MOM_X = 60

const KID_LOOK = { ...LOOKS.boy, bottomKind: 'shorts', top: '#ff8f5a' } as const

const RUN_PLAN = { from: -4, to: 60, start: RUN_FROM, end: 3.4, build: 'child', height: KID_HEIGHT } as const
/** つまずく しゅんかんの 男の子 */
const TRIP_RUN = run(TRIP, RUN_PLAN)
/** 石は、つまずく しゅんかんの つまさき の すこし まえ */
const ROCK_X = TRIP_RUN.x + 11

const SKIN_SCRAPE = '#e5604e'
const SKIN_SCRAPE_DARK = '#c23c32'
const BANDAGE = '#f3cf9a'
const BANDAGE_PAD = '#fff6e3'

const kneelPose = posture('kneel', 'right')
const standPose = posture('stand', 'right')

/** 男の子の 場所と かっこう */
function kidAt(t: number): PersonProps {
  // 1) かけてくる。つまずく しゅんかん までは run、そこから ころぶ
  const base = run(Math.min(t, TRIP), RUN_PLAN)
  const fall = span(t, TRIP, LAND)
  const slide = KID_X - base.x
  const x = base.x + slide * easeOut(fall)
  // ころぶ とちゅう: ぴょん と 前へ とんで、ひざを ちかづける
  const lift = t < TRIP ? base.lift : Math.sin(fall * Math.PI) * 5 * (1 - fall * 0.2)
  // 2) ひざを ついたら 手で ひざを おさえ、うつむいて なく
  const hold = span(t, LAND, LAND + 0.4, easeInOut)
  const rise = span(t, STAND, STAND + 0.6, easeInOut)
  const crouch = mixPose(base.pose, kneelPose, easeInOut(fall))
  const bowed = mixPose(crouch, standPose, rise)
  const torso = (crouch.torso ?? 0) * (1 - rise) + 16 * hold * (1 - span(t, PATCH + 0.3, PATCH + 0.7)) * (1 - rise)
  const head = 14 * hold * (1 - span(t, PATCH + 0.3, PATCH + 0.7)) * (1 - rise)
  const legsOnly: PersonProps = { x, y: GROUND, facing: 'right', build: 'child', height: KID_HEIGHT, pose: { ...bowed, torso, head } }
  const knee = personRig(legsOnly).world.legs.left.mid
  // 手は ひざへ。ばんそうこうが 貼られたら おろす
  const pressing = hold * (1 - span(t, PATCH + 0.2, PATCH + 0.6))
  const hand: Limb = mixLimb(bowed.leftArm ?? { swing: 4, bend: 8 }, { to: [knee[0] + 1, knee[1] - 1.5] }, pressing)
  const face = t < LAND - 0.7 ? 'joy' : t < CRY ? 'surprised' : t < PATCH ? 'cry' : t < PATCH + 0.9 ? 'sad' : t < STAND + 0.5 ? 'smile' : 'joy'
  return { ...legsOnly, lift, face, look: KID_LOOK, pose: { ...legsOnly.pose, leftArm: hand } }
}

/** おかあさんの 場所と かっこう。右から いそいで きて、男の子の まえで しゃがみ、ひざを みる */
function momAt(t: number, knee: Point): PersonProps {
  const w = walk(t, { from: 132, to: MOM_X, start: MOM_COMES, end: MOM_STOP, build: 'adult', height: MOM_HEIGHT, step: MOM_HEIGHT * 0.42, armSwing: 28 })
  const squatPose = posture('squat', 'left')
  const standLeft = posture('stand', 'left')
  const down = span(t, MOM_STOP, MOM_SQUAT, easeInOut) * (1 - span(t, STAND + 0.2, STAND + 0.9, easeInOut))
  const arriving = t < MOM_STOP ? w.pose : standLeft
  const pose0 = mixPose(arriving, squatPose, down)
  // ひざを みる あいだ、右手(てまえ)を ひざの 上へ のばして ばんそうこうを はる
  const reach = span(t, MOM_SQUAT, PATCH - 0.15, easeInOut) * (1 - span(t, PATCH + 0.45, PATCH + 0.9, easeInOut))
  const rightArm: Limb = mixLimb(pose0.rightArm ?? { swing: 4, bend: 8 }, { to: [knee[0] + 3.5, knee[1] - 3] }, reach)
  const fuss = during(t, MOM_SQUAT, PATCH + 0.5, 0.2)
  const face = t < MOM_STOP + 0.3 ? 'worried' : t < PATCH ? 'worried' : 'smile'
  return {
    x: w.x,
    y: GROUND,
    facing: 'left',
    build: 'adult',
    height: MOM_HEIGHT,
    look: LOOKS.woman,
    face,
    lift: 0,
    gaze: 0,
    gazeY: fuss * 0.6,
    pose: { ...pose0, rightArm },
  }
}

/** ひざの すりきず と ばんそうこう(ひざの 関節の 上に かさねる) */
function KneeMark({ t, knee }: { readonly t: number; readonly knee: Point }) {
  const hurt = span(t, LAND + 0.15, LAND + 0.4)
  const patch = span(t, PATCH, PATCH + 0.18, backOut)
  const [kx, ky] = knee
  return (
    <>
      {hurt > 0 && patch < 1 && (
        <g opacity={hurt * (1 - span(t, PATCH + 0.05, PATCH + 0.15))}>
          <ellipse cx={kx} cy={ky} rx="2.2" ry="1.7" fill={SKIN_SCRAPE} />
          <circle cx={kx - 0.7} cy={ky - 0.2} r="0.45" fill={SKIN_SCRAPE_DARK} />
          <circle cx={kx + 0.7} cy={ky + 0.4} r="0.4" fill={SKIN_SCRAPE_DARK} />
        </g>
      )}
      {patch > 0 && (
        <g transform={`translate(${kx} ${ky}) rotate(-22) scale(${Math.max(0, patch)})`}>
          <rect x="-3.4" y="-1.4" width="6.8" height="2.8" rx="1.2" fill={BANDAGE} />
          <rect x="-1.4" y="-1.4" width="2.8" height="2.8" fill={BANDAGE_PAD} />
        </g>
      )}
    </>
  )
}

/** 日向の あたたかい ひかり(地面に ひろがる) */
function SunPatch({ t }: SceneProps) {
  const p = span(t, 0, 0.6, easeOut)
  return <ellipse cx="54" cy="97.5" rx={64 * p} ry="3.2" fill="#fff3b0" opacity={0.45} />
}

/** 男の子が ころぶ しゅんかん の「はっ」と つちけむり。いたい ときの 小さな ほし */
function Marks({ t, head, knee }: { readonly t: number; readonly head: Point; readonly knee: Point }) {
  return (
    <>
      <Notice x={head[0] + 6} y={head[1] - 8} r={4.2} show={during(t, TRIP - 0.1, TRIP + 0.55, 0.12)} dir={1} />
      <Dust x={knee[0]} y={GROUND} p={span(t, LAND - 0.1, LAND + 0.55)} reach={10} />
    </>
  )
}

/** いたくて なく あいだ、ぴくぴく ふるえる(たいけい を ちいさく ゆらす) */
function shake(t: number): number {
  return during(t, CRY, PATCH + 0.1, 0.2) * wave(t, 0.18) * 0.5
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const kidRig = personRig(kid)
  const knee = kidRig.world.legs.left.mid
  const mom = momAt(t, knee)
  const bump = Math.sin(span(t, DONE - 1.0, DONE - 0.5) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[88, 17]} />
        <SunPatch t={t} />
        <Rock x={ROCK_X} y={GROUND + 0.5} size={4} grow={span(t, 0.1, 0.45)} />
        <Layer x={shake(t)}>
          <Person {...kid} opacity={span(t, RUN_FROM - 0.2, RUN_FROM + 0.1)} />
        </Layer>
        <KneeMark t={t} knee={knee} />
        <Person {...mom} opacity={span(t, MOM_COMES - 0.1, MOM_COMES + 0.1)} />
        <Marks t={t} head={kidRig.world.head} knee={knee} />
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
    { at: 0, label: 'ひなたの グラウンド', sound: 'pop' },
    { at: RUN_FROM, label: '男の子が かけっこ' },
    { at: TRIP, label: '石に つまずいて ころぶ', sound: 'pop' },
    { at: CRY, label: 'ひざを すりむいて、いたくて なく' },
    { at: MOM_COMES, label: 'おかあさんが かけつける' },
    { at: PATCH, label: 'ばんそうこうを ぺたり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '傷 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
