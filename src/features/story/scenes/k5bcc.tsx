/*
 * 富(ふ): やねの したに、ごちそうが たっぷり つまった つぼ。ゆたかな くらし。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … やねの えんとつ(けむりが のぼる)
 *   2画目(ノ)    … いえの ひだりの はしら
 *   3画目(フ)    … やね(のきの ひさし)
 *   4画目(一)    … つぼの ふた(あけたとき、手の上に のる)
 *   5・6・7画目  … つぼの くち(ふち)
 *   8・9画目     … つぼの おなか(まるい どう)
 *   10・11画目   … おなかの かざりの おび
 *   12画目(一)   … つぼの そこ
 *
 * ながれ
 *   やねの ある いえが たつ → おとうさんが ちょっと しんぱいそうに かえってくる
 *   → つぼの ふたを そっと あげると、おこめが ふくらんで あふれそう(おどろき → よろこび)
 *   → えんとつから けむり。ほね が ひかって、絵が うすくなり、字「富」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, Notice, PALETTE, Person, personRig, Question, Sigh, Sweat, walk, LOOKS, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '富'

/** くぎり の時間(秒) */
const WALK = 1.1
const ARRIVE = 3.0
/** つぼを のぞいて「?」 */
const WONDER = 3.1
/** ふたを あげる */
const LIFT = 3.9
const SURPRISE = 4.5
const JOY = 5.2
const INK = 6.6
const DONE = 9.6
const DURATION = 10.2

const GROUND = 96
/** おとうさんが たつ x。つぼの ひだりがわ */
const STAND_X = 24
const HEIGHT = 58
/** ふたを もつ 手の 場所(ふたの ひだりの はし の した) */
const HAND_GOAL: readonly [number, number] = [39, 38.8]

/** つぼの くち の ふち(5〜7画目)と ふたの たかさ */
const RIM_TOP = 44
const LID_REST = 41.5
const LID_HEIGHT = 4
const LID_X = 36
const LID_WIDTH = 38

const JAR_COLOR = '#c98a5a'
const JAR_DARK = '#a86b41'
const JAR_LIGHT = '#e0a878'
const RICE = '#ffe58a'
const RICE_SHADE = '#e8b84a'
const BRICK = '#c4694f'
const SMOKE = '#f1efe9'

/** いえ(やね・かべ・はしら・ゆか)。まえが あいた つくり */
function House({ t }: SceneProps) {
  const wall = span(t, 0, 0.6, easeOut)
  const roof = span(t, 0.3, 0.95, backOut)
  return (
    <>
      <Layer scaleY={wall} origin={[54.5, 97]} opacity={Math.min(1, wall * 2)}>
        <rect x="19" y="30" width="71" height="67" fill={PALETTE.wall} />
        <rect x="19" y="90" width="71" height="9" fill="#d9b88a" />
        <rect x="19" y="95.2" width="71" height="1.4" fill="#b8956a" />
        {/* はしら。左のは 2画目 */}
        <path d="M17.6 30 L21.6 30 L21.6 97 L17.6 97 Z" fill={PALETTE.wood} />
        <path d="M87.6 30 L91.6 30 L91.6 97 L87.6 97 Z" fill={PALETTE.wood} />
      </Layer>
      {/* えんとつ(1画目)。やねの うしろから のびる */}
      <Layer opacity={roof} y={-(1 - roof) * 14}>
        <rect x="50.6" y="12.6" width="6.4" height="12" rx="0.8" fill={BRICK} />
        <rect x="49.4" y="11.2" width="8.8" height="2.6" rx="0.8" fill="#a8523c" />
        <path d="M10 31 L24 19 L85 19 L98 31 Z" fill={PALETTE.roof} stroke={PALETTE.roof} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M11.5 28.6 H96.5" stroke="#b8503a" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M31 22.4 h12 M58 22.4 h12 M44 25.4 h12 M70 25.4 h12" stroke="#e98a72" strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
    </>
  )
}

/** はたけで とれた おこめの たわら。つぼの おこめの わけ */
function Bales({ t }: SceneProps) {
  const pop = span(t, 0.6, 1.1, backOut)
  return (
    <Layer scale={pop} origin={[100, 97]}>
      {[
        { x: 93.4, y: 90.2, w: 12, h: 7 },
        { x: 96, y: 83.4, w: 12, h: 7 },
      ].map((b) => (
        <g key={b.y}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="2.6" fill="#e2c27a" />
          <path d={`M${b.x + b.w * 0.3} ${b.y} v${b.h} M${b.x + b.w * 0.7} ${b.y} v${b.h}`} stroke="#b9954f" strokeWidth="0.9" />
        </g>
      ))}
    </Layer>
  )
}

/** つぼ。おこめが ふくらむ のは 「ひらく」(0〜1) の ぶんだけ */
function Jar({ open, lidY }: { readonly open: number; readonly lidY: number }) {
  const mound = Math.max(0, open)
  return (
    <>
      <ellipse cx="54.5" cy="97.4" rx="25" ry="2.4" fill="#000000" opacity="0.12" />
      {/* おなか(8・9画目)と かた */}
      <path d="M38 56.6 L70 56.6 L76 68 Q81 82 76.6 96 L32.4 96 Q28.4 82 33 68 Z" fill={JAR_COLOR} />
      <path d="M33 68 Q28.4 82 32.4 96 L38 96 Q34 82 38 68 Z" fill={JAR_DARK} opacity="0.35" />
      {/* かざりの おび(10・11画目) */}
      <path d="M54.2 69 V94.5" stroke={JAR_DARK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M33.6 82 H76.8" stroke={JAR_DARK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M44 74.6 q2.4 1.6 0 3.4 M65 74.6 q-2.4 1.6 0 3.4 M44 87 q2.4 1.6 0 3.4 M65 87 q-2.4 1.6 0 3.4" fill="none" stroke={JAR_LIGHT} strokeWidth="1" strokeLinecap="round" />
      {/* くち(5〜7画目) */}
      <rect x="38" y="46" width="32" height="12" fill={JAR_COLOR} />
      {/* おこめ: ふたを あげると くちから もりあがる */}
      {mound > 0 && (
        <g>
          <path d={`M39 ${RIM_TOP + 1} Q54.5 ${RIM_TOP + 1 - 17 * mound} 70 ${RIM_TOP + 1} Z`} fill={RICE} />
          <path d={`M44 ${RIM_TOP + 1} Q54.5 ${RIM_TOP + 1 - 11 * mound} 65 ${RIM_TOP + 1}`} fill="none" stroke={RICE_SHADE} strokeWidth="1" />
          {[
            [47, 41.4],
            [53, 39.2],
            [58.6, 40.6],
            [62.8, 42.4],
            [50.4, 42.8],
          ].map(([gx, gy]) => (
            <ellipse key={`${gx}-${gy}`} cx={gx} cy={RIM_TOP + 1 - (RIM_TOP + 1 - gy) * mound} rx="1.1" ry="0.6" fill={RICE_SHADE} opacity={mound} />
          ))}
        </g>
      )}
      <rect x="36" y={RIM_TOP} width="37" height="4.4" rx="2" fill={JAR_LIGHT} />
      {/* ふた(4画目) */}
      <rect x={LID_X} y={lidY - LID_HEIGHT / 2} width={LID_WIDTH} height={LID_HEIGHT} rx="2" fill={JAR_DARK} />
      <rect x={LID_X + 14} y={lidY - LID_HEIGHT / 2 - 2} width="10" height="2.4" rx="1.2" fill={JAR_DARK} />
      <rect x={LID_X + 2} y={lidY - LID_HEIGHT / 2 + 0.4} width={LID_WIDTH - 4} height="1" rx="0.5" fill={JAR_LIGHT} opacity="0.7" />
    </>
  )
}

/** おこめの まわりで きらきら(ごちそうの かがやき) */
function Twinkles({ t, show }: { readonly t: number; readonly show: number }) {
  if (show <= 0) return null
  const spots = [
    { x: 43, y: 36, ph: 0 },
    { x: 66, y: 38, ph: 0.4 },
    { x: 54.5, y: 31.6, ph: 0.8 },
  ] as const
  return (
    <g opacity={show} fill={PALETTE.sun}>
      {spots.map((s) => {
        const k = 0.55 + 0.45 * Math.abs(wave(t + s.ph, 0.9))
        const r = 2.4 * k
        return <path key={s.x} d={`M${s.x} ${s.y - r} Q${s.x} ${s.y} ${s.x + r} ${s.y} Q${s.x} ${s.y} ${s.x} ${s.y + r} Q${s.x} ${s.y} ${s.x - r} ${s.y} Q${s.x} ${s.y} ${s.x} ${s.y - r} Z`} />
      })}
    </g>
  )
}

/** えんとつの けむり(ごちそうを つくる しるし)。あたまの うえへ のぼる */
function Smoke({ t }: SceneProps) {
  const show = span(t, JOY + 0.2, JOY + 0.7)
  if (show <= 0) return null
  return (
    <g fill={SMOKE}>
      {[0, 0.8, 1.6].map((offset) => {
        const p = ((t - JOY + offset) % 2.4) / 2.4
        return <circle key={offset} cx={53.8 + p * 6 + Math.sin(p * 6) * 1.4} cy={10.6 - p * 9.4} r={1.5 + p * 2.2} opacity={show * (1 - p) * 0.9} />
      })}
    </g>
  )
}

/** おとうさんの かっこう(あるく → のぞく → ふたを あげる → よろこぶ) */
function farmerAt(t: number): Placement & { readonly face: Expression; readonly pose: PersonPose } {
  const w = walk(t, { from: -14, to: STAND_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 14 })
  const up = span(t, LIFT, LIFT + 0.9, easeInOut)
  const cheer = span(t, JOY + 0.1, JOY + 0.6, backOut)
  const hang = { swing: 3, bend: 8 }
  const left = mixLimb(w.pose.leftArm ?? hang, { to: HAND_GOAL }, up)
  const right = mixLimb(w.pose.rightArm ?? hang, { swing: 145, bend: 14 }, Math.min(1, cheer))
  const pose: PersonPose = {
    ...w.pose,
    leftArm: left,
    rightArm: right,
    torso: mix(t, LIFT, LIFT + 0.9, 6, -3, easeInOut),
    head: mix(t, LIFT, LIFT + 0.9, 8, -5, easeInOut),
  }
  const face: Expression = t < SURPRISE ? 'worried' : t < JOY ? 'surprised' : 'joy'
  return { ...w, y: GROUND, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const farmer = farmerAt(t)
  const rig = personRig(farmer)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  // ふた は 手に のって あがる(手が とどくまでは のったまま)
  const lidY = Math.min(LID_REST, hand[1] - 3.4)
  const open = span(t, LIFT + 0.6, LIFT + 1.3, easeOut)
  const jarPop = span(t, 0.6, 1.2, backOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bales t={t} />
        <House t={t} />
        <Layer scale={jarPop} origin={[54.5, 97]}>
          <Jar open={open} lidY={lidY} />
        </Layer>
        <Twinkles t={t} show={span(t, LIFT + 1.0, LIFT + 1.5)} />
        <Smoke t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...farmer} look={LOOKS.man} />
          <Sweat t={t} x={head[0] - 9} y={head[1] - 6} show={during(t, WALK + 0.3, ARRIVE, 0.2)} />
          <Sigh x={head[0] + 7} y={head[1] + 4} dir={1} p={span(t, ARRIVE, ARRIVE + 0.8, easeOut)} show={during(t, ARRIVE, ARRIVE + 0.8, 0.2)} />
          <Question x={head[0] + 7} y={head[1] - 13} show={during(t, WONDER + 0.1, LIFT + 0.6, 0.2)} t={t} />
          <Notice x={head[0] + 8} y={head[1] - 6} r={6} dir={1} show={during(t, SURPRISE, SURPRISE + 0.6, 0.15)} />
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
    { at: 0, label: 'やねの ある いえが たつ', sound: 'pop' },
    { at: WALK, label: 'おとうさんが しんぱいそうに かえってくる' },
    { at: WONDER, label: 'つぼを のぞく', sound: 'pop' },
    { at: LIFT, label: 'そっと ふたを あげる' },
    { at: SURPRISE, label: 'おこめが たっぷり! おおよろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '富 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
