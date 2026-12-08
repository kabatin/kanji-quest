/*
 * 寄(よる): あめが ふってきて、子どもが いえの のきしたに さっと よる。
 *
 * ほね(画と絵の対応)
 *   1画目      … やねの てっぺん(えんとつの そば)
 *   2画目      … やねの 左がわの かたむき(のきの 左はし)
 *   3画目      … やねの 右へ のびる 大きな のき
 *   4〜7画目   … かべ の 上の ほう(のきの すぐ 下 の かげ と まど の あたり)
 *   8〜10画目  … のきした に 立つ 子ども(あたま から どう の まわり)。だいたい 同じ 場所
 *   11画目     … かべ の 右がわ から したへ(まどの したの かべ)
 *   (字の 画の 数は 多いので、「字になる」で 絵が うすくなる あいだに ぜんぶ 書く)
 *
 * ながれ
 *   はれた 日。子どもが のんびり あるいてくる → 空が くもって、あめが ぽつぽつ(「はっ」)
 *   → あわてて はしって、いえの のきした へ とびこむ(あめは のきの 外だけ)
 *   → ぶるぶるっと ぬれた あたまを ふいて、ほっと ひといき(小鳥も 雨やどり)
 *   → あめが ふる 外を ながめて にっこり → ほね が ひかって、絵が うすくなり、字「寄」が のこる
 *
 * 人は Person。あるきは walk、はしりは run、ふりむきは turnAround。
 * 家・えんとつ・あめだれ・みずたまり は この字だけの 物なので ここで 描く。
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Rain, Sigh, shade, turnAround, run, walk, Notice, type Placement } from '../sceneFigures'

const CHAR = '寄'

/** くぎり の時間(秒) */
const STROLL_FROM = 0.2
const STROLL_TO = 1.4
/** あめが ふりはじめる */
const RAIN = 1.5
const RUN_FROM = 2.1
const RUN_TO = 3.0
/** のきした で むきを かえて ぶるぶる */
const TURN = 3.3
const WIPE = 3.8
const RELIEF = 4.9
const INK = 6.0
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
const KID_HEIGHT = 44
/** 子ども の たちどまる ところ(のきの 下、かべ の すぐ そば) */
const SHELTER_X = 28.5

/* ───── 家(のきが 大きく 出ている) ───── */
const EAVE_L = 16
const EAVE_R = 90
const EAVE_Y = 31
const APEX: readonly [number, number] = [53, 9]
const WALL_L = 34
const WALL_R = 78

const WALL_SHADE = '#f0dcb8'
const DOOR = '#a5764b'
const SMOKE = '#e8eef5'
const DRIP = PALETTE.water

function House({ t, grow, light }: { readonly t: number; readonly grow: number; readonly light: number }) {
  const sway = wave(t, 2.6)
  return (
    <Layer scale={grow} origin={[53, GROUND]}>
      {/* えんとつ(やねの うしろ)と けむり */}
      <rect x="60" y="5" width="7" height="16" rx="0.8" fill={shade(PALETTE.roof, 0.18)} />
      <rect x="59" y="4" width="9" height="2.6" rx="0.8" fill={shade(PALETTE.roof, 0.3)} />
      {[0, 0.5].map((off) => {
        const p = (((t * 0.35 + off) % 1) + 1) % 1
        return <circle key={off} cx={63.5 + p * 7 + sway * p * 1.5} cy={3 - p * 4} r={1.6 + p * 1.8} fill={SMOKE} opacity={(1 - p) * 0.9 * span(t, 0.5, 1.1)} />
      })}
      {/* かべ */}
      <rect x={WALL_L} y={EAVE_Y - 2} width={WALL_R - WALL_L} height={GROUND + 1.5 - EAVE_Y + 2} fill={PALETTE.wall} />
      {/* のきした の かげ */}
      <rect x={WALL_L} y={EAVE_Y - 2} width={WALL_R - WALL_L} height="6" fill={WALL_SHADE} />
      {/* ど台 */}
      <rect x={WALL_L - 1} y={GROUND - 1.5} width={WALL_R - WALL_L + 2} height="3" rx="1" fill={PALETTE.soilDark} />
      {/* ドア */}
      <rect x="39" y="62" width="12" height={GROUND - 62 - 0.5} rx="1.6" fill={DOOR} />
      <rect x="41" y="64.5" width="8" height="12" rx="1" fill={shade(DOOR, 0.14)} />
      <circle cx="48.4" cy="82" r="0.9" fill={PALETTE.beak} />
      {/* まど(あかりが つく) */}
      <rect x="57" y="45" width="16" height="16" rx="1.4" fill={shade(PALETTE.wall, 0.2)} />
      <rect x="58.4" y="46.4" width="13.2" height="13.2" rx="0.8" fill={light > 0 ? PALETTE.windowLight : '#cfe6f6'} />
      <path d="M65 46.4 V59.6 M58.4 53 H71.6" stroke={shade(PALETTE.wall, 0.2)} strokeWidth="1" fill="none" />
      {/* やね: のきが かべ より 大きく 出る */}
      <path d={`M${EAVE_L} ${EAVE_Y} L${APEX[0]} ${APEX[1]} L${EAVE_R} ${EAVE_Y} Z`} fill={PALETTE.roof} stroke={PALETTE.roof} strokeWidth="1.6" strokeLinejoin="round" />
      <path d={`M${EAVE_L + 4} ${EAVE_Y - 1.4} L${APEX[0]} ${APEX[1] + 4.6} L${EAVE_R - 4} ${EAVE_Y - 1.4}`} fill="none" stroke={shade(PALETTE.roof, 0.14)} strokeWidth="1" strokeLinecap="round" />
      <path d={`M${EAVE_L - 0.8} ${EAVE_Y + 0.6} H${EAVE_R + 0.8}`} stroke={shade(PALETTE.roof, 0.28)} strokeWidth="2" strokeLinecap="round" />
    </Layer>
  )
}

/** のきの はし から ぽたぽた おちる しずく(あめの 間だけ) */
function EaveDrips({ t, show }: { readonly t: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g fill={DRIP} opacity={show}>
      {[EAVE_L - 0.5, EAVE_R + 0.5].flatMap((x, side) =>
        [0, 0.5].map((off) => {
          const p = (((t * 1.1 + off + side * 0.27) % 1) + 1) % 1
          return <ellipse key={`${side}-${off}`} cx={x} cy={EAVE_Y + 1.5 + p * p * (GROUND - EAVE_Y)} rx="0.7" ry={0.7 + p * 0.8} />
        }),
      )}
    </g>
  )
}

/** のきの そとに できる みずたまり と わ */
function Puddles({ t, grow }: { readonly t: number; readonly grow: number }) {
  if (grow <= 0) return null
  return (
    <>
      {[
        [6, 3.6],
        [100, 4.4],
      ].map(([x, rx]) => (
        <g key={x}>
          <ellipse cx={x} cy={97.6} rx={rx * grow} ry={1.1 * grow} fill={PALETTE.water} opacity="0.85" />
          <ellipse cx={x + wave(t, 1.3) * 0.6} cy={97.6} rx={(0.8 + ((t * 1.2) % 1) * 2.4) * grow} ry={0.3 + ((t * 1.2) % 1) * 0.5} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.4" opacity={1 - ((t * 1.2) % 1)} />
        </g>
      ))}
    </>
  )
}

/** 子ども の 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'smile' | 'surprised' | 'worried' | 'closed' | 'joy' } {
  const stroll = walk(t, { from: -10, to: 14, start: STROLL_FROM, end: STROLL_TO, build: 'child', height: KID_HEIGHT, armSwing: 26 })
  const dash = run(t, { from: 14, to: SHELTER_X, start: RUN_FROM, end: RUN_TO, build: 'child', height: KID_HEIGHT })
  const running = t >= RUN_FROM
  const base = running ? dash : stroll
  const turn = t >= TURN ? turnAround(t, TURN, 'right', 'front') : {}
  const stopped = t >= RUN_TO
  // ぶるぶる(あたまを ふる)から ほっと した しぐさ へ
  const shiver = stopped ? during(t, TURN + 0.1, WIPE + 0.1, 0.1) * wave(t, 0.22) : 0
  const pose = running ? base.pose : { ...base.pose, torso: shiver * 4, head: shiver * 6 + (t < RUN_FROM ? -6 * span(t, RAIN, RAIN + 0.3) * (1 - span(t, RUN_FROM - 0.1, RUN_FROM)) : 0) }
  const face = t < RAIN ? 'smile' : t < RUN_FROM ? 'surprised' : t < RUN_TO ? 'worried' : t < WIPE ? 'closed' : t < RELIEF + 0.3 ? 'smile' : 'joy'
  return { ...base, ...turn, y: GROUND, pose, face }
}

/** ぬれた あたまを うで で ふく(正面。うで を あたまの よこ で ゆらす) */
function wipePose(t: number, head: readonly [number, number]) {
  const k = during(t, WIPE, RELIEF, 0.2)
  const sweep = wave(t, 0.3) * 2.2
  const hand: readonly [number, number] = [head[0] - 6 + sweep, head[1] - 3]
  return mixLimb({ swing: 4, bend: 8 }, { to: hand }, k)
}

/** あめの 外から にげてきた 小鳥。のきの はし に とまって ぶるっと する */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, RAIN + 0.5, RAIN + 1.7, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 31.5} y={6 + arrive * 22.6 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.8)) * 0.6 : 0)} t={t} flying={!landed} facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const rain = span(t, RAIN, RAIN + 0.5) * (1 - 0.9 * span(t, INK - 0.4, INK + 0.6))
  const kid = kidAt(t)
  const baseRig = personRig(kid)
  const rightArm = t >= WIPE && t < RELIEF + 0.4 ? wipePose(t, baseRig.world.head) : undefined
  const pose = rightArm === undefined ? kid.pose : { ...kid.pose, rightArm }
  const head = baseRig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={mix(t, RAIN - 0.3, RAIN + 0.5, 0, 1)} clouds={[[-4, 40, 1.1], [88, 32, 1.1], [40, 18, 0.9]]} />
        <House t={t} grow={backOut(span(t, 0, 0.7))} light={span(t, RAIN + 0.4, RAIN + 1)} />
        <Puddles t={t} grow={span(t, RAIN + 0.7, RAIN + 2)} />
        <Songbird t={t} />
        <Person {...kid} pose={pose} look={LOOKS.girl} />
        <Notice x={head[0]} y={head[1] - 3} r={4.4} show={during(t, RAIN + 0.05, RUN_FROM, 0.15)} dir={1} />
        <Sigh x={head[0] + 4} y={head[1] + 3} p={span(t, RELIEF - 0.5, RELIEF + 0.4, easeOut)} show={during(t, RELIEF - 0.5, RELIEF + 0.4, 0.2)} dir={1} />
        {/* あめ は のきの 外 と、やねの 上 だけ。のきした は ぬれない */}
        <Rain t={t} amount={rain} left={-2} right={EAVE_L - 1} />
        <Rain t={t} amount={rain} left={EAVE_R + 1} right={111} />
        <Rain t={t} amount={rain} left={EAVE_L + 4} right={EAVE_R - 4} ground={EAVE_Y - 6} />
        <EaveDrips t={t} show={span(t, RAIN + 0.8, RAIN + 1.5) * (1 - span(t, INK - 0.4, INK + 0.4))} />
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
    { at: 0, label: 'はれた 日、子どもが あるいてくる', sound: 'pop' },
    { at: RAIN, label: 'あめが ふってきた', sound: 'pop' },
    { at: RUN_FROM, label: 'いえの のきした へ はしる' },
    { at: TURN, label: 'さっと よって、ほっと ひといき' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '寄 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
