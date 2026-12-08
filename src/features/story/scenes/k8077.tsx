/*
 * 職(しょく): 職人が かなづちで とんとん。耳で 音を 聞く。
 *
 * ほね(画と絵の対応)
 *   耳(1〜6画目)  … 左がわ。職人の たつ すがた。あたま の よこに 手を あてて 耳を すます(耳)
 *   7〜10画目     … 音(おと)。たたいた 音が のぼっていく あたりに ならぶ 音の しるし
 *   11画目(一)    … 作業台の 天ばん
 *   12〜15画目    … 作業台の あし と、台の 上の はこ(日)
 *   16画目(ノ)    … 立てかけた 長い 木ざい(戈の ながい 線)
 *   17画目        … その木ざいに よりかかる みじかい 木ざい
 *   18画目(丶)    … とんだ 木くず
 *
 * ながれ
 *   作業台と 木ざいが あらわれる → 職人が かなづちを もって あるいてくる
 *   → くぎを とんとん と うつ(たたく たびに 音が のぼる)
 *   → かなづちを おいて、手を 耳に あてて 音を 聞く(目を とじて すます)
 *   → いい 音だと わかって にっこり → ほね が ひかって、絵が うすくなり、字「職」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, Person, personRig, shade, walk, type Expression, type LimbAngles, type Point } from '../sceneFigures'

const CHAR = '職'

/** くぎり の時間(秒) */
const WALK_START = 0.8
const WALK_END = 2.3
/** かなづちの 1回(あげて おろす)の 長さ と、はじめ */
const SWING = 0.62
const HIT_START = 2.4
const HITS = 3
const LAST_HIT = HIT_START + SWING * HITS
/** かなづちを 台に おく */
const PUT = LAST_HIT + 0.1
/** 手を 耳に あてて すます */
const LISTEN = LAST_HIT + 0.4
/** 「いい 音だ」と にっこり */
const GLAD = LISTEN + 1.7
const INK = 7.2
const DONE = 10.2
const DURATION = 10.9

const GROUND = 96
/** 職人の 足もと(こし)の x。体が 耳の 画の あたりに のる */
const WORK_X = 22
const HEIGHT = 58
/** 作業台の 天ばん の 上の y と、はば */
const TABLE_TOP = 70
const TABLE_X0 = 40
const TABLE_X1 = 70
/** くぎ を うつ ところ */
const NAIL_X = 46
/** かなづちを おいておく ところ */
const REST_AT: Point = [62, TABLE_TOP - 1.4]

const WOOD = '#d9a76a'
const WOOD_DARK = shade(WOOD, 0.18)

/** 作業台(11画目が 天ばん、12〜15画目が 脚と はこ)。下から ぽん と できる */
function Workbench({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  return (
    <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[55, GROUND]}>
      <ellipse cx="55" cy="97.4" rx="19" ry="2.4" fill="#000000" opacity="0.1" />
      <rect x={TABLE_X0 + 3} y={TABLE_TOP + 3} width="3.6" height={GROUND - TABLE_TOP - 3} rx="0.8" fill={WOOD_DARK} />
      <rect x={TABLE_X1 - 6.6} y={TABLE_TOP + 3} width="3.6" height={GROUND - TABLE_TOP - 3} rx="0.8" fill={WOOD_DARK} />
      <rect x={TABLE_X0 + 4} y="84" width={TABLE_X1 - TABLE_X0 - 8} height="2.4" fill={WOOD_DARK} />
      <rect x={TABLE_X0} y={TABLE_TOP} width={TABLE_X1 - TABLE_X0} height="4" rx="1" fill={WOOD} />
      <rect x={TABLE_X0} y={TABLE_TOP + 2.6} width={TABLE_X1 - TABLE_X0} height="1.4" rx="0.7" fill={WOOD_DARK} opacity="0.55" />
    </Layer>
  )
}

/** 立てかけた 木ざい。長いほうが 16画目、よりかかる ほうが 17画目 */
function Lumber({ t }: SceneProps) {
  const grow = span(t, 0.15, 0.8, backOut)
  return (
    <Layer scale={grow} origin={[90, GROUND]}>
      <Bone char={CHAR} n={16} color={shade(WOOD, 0.08)} width={4.6} from={0} to={0.9} />
      <Bone char={CHAR} n={17} color={WOOD} width={3.6} />
    </Layer>
  )
}

/** かなづちの はこび。ふりあげ → ふりおろし。うった しゅんかん に 手が ひくく なる */
function swingLift(t: number): number {
  if (t < HIT_START || t >= LAST_HIT) return 0
  const p = ((t - HIT_START) / SWING) % 1
  return p < 0.72 ? easeOut(p / 0.72) : 1 - easeIn((p - 0.72) / 0.28)
}

const HANG: LimbAngles = { swing: 6, bend: 8 }
const HIT_ARM: LimbAngles = { swing: 62, bend: 22 }
const UP_ARM: LimbAngles = { swing: 78, bend: 105 }
/** 手を 耳の よこへ。ひじを まげて、手が 顔の よこに くる */
const EAR_ARM: LimbAngles = { swing: 50, bend: 128 }

/** 職人の かっこう。あるく → たたく → 耳に 手を あてる */
function craftsman(t: number) {
  const w = walk(t, { from: -14, to: WORK_X, start: WALK_START, end: WALK_END, build: 'adult', height: HEIGHT, armSwing: 14 })
  const base = { ...w, y: GROUND, height: HEIGHT, build: 'adult' as const, look: { ...LOOKS.man, top: CLOTHES.blue.top } }
  const lift = swingLift(t)
  const intro = span(t, WALK_END - 0.1, HIT_START)
  const hammerArm = mixLimb(HIT_ARM, UP_ARM, lift)
  const beforeHit = mixLimb(HANG, HIT_ARM, intro)
  const working = t < HIT_START ? beforeHit : hammerArm
  // 耳の 位置(あたまの よこ)。手 を あてる ところ
  const head = personRig({ ...base, pose: {} }).world.head
  const ear: Point = [head[0] - 1.2, head[1] + 1.5]
  const toEar = span(t, LISTEN - 0.1, LISTEN + 0.6, easeInOut)
  const afterHit = t >= LAST_HIT + 0.2 ? mixLimb(HIT_ARM, EAR_ARM, toEar) : working
  const arm = t < LAST_HIT ? working : afterHit
  const listening = t >= LISTEN && t < GLAD
  const pose = t < WALK_END ? { ...w.pose, leftArm: mixLimb(w.pose.leftArm ?? HANG, HANG, 0) } : { leftArm: arm, torso: lift * -3 + 5 * (1 - toEar) * (t > HIT_START ? 1 : 0), head: listening ? 4 : 0 }
  const face: Expression = t < WALK_END ? 'normal' : t < LAST_HIT + 0.3 ? 'strain' : listening ? 'closed' : t >= GLAD ? 'joy' : 'normal'
  return { person: { ...base, pose, face }, ear }
}

/** かなづち。手から つづく うでの むき に のびる(おくと 台の 上に ある) */
function Hammer({ t, hand, dir }: { readonly t: number; readonly hand: Point; readonly dir: Point }) {
  const grip = 1 - span(t, PUT, PUT + 0.45, easeInOut)
  const len = Math.hypot(dir[0], dir[1]) || 1
  const ux = dir[0] / len
  const uy = dir[1] / len
  const held: { readonly at: Point; readonly angle: number } = { at: hand, angle: (Math.atan2(uy, ux) * 180) / Math.PI }
  const lying: { readonly at: Point; readonly angle: number } = { at: REST_AT, angle: -2 }
  const at: Point = [mix(grip, 0, 1, lying.at[0], held.at[0]), mix(grip, 0, 1, lying.at[1], held.at[1])]
  const angle = mix(grip, 0, 1, lying.angle, held.angle)
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle})`}>
      {/* え(にぎりの うしろ 少しから さき まで) */}
      <rect x="-2.6" y="-0.9" width="12.6" height="1.8" rx="0.9" fill="#a8703f" />
      {/* あたま(まっすぐ 先に ついた 鉄) */}
      <rect x="8.4" y="-3.6" width="4.4" height="7.2" rx="1" fill="#8a929c" />
      <rect x="8.4" y="-3.6" width="4.4" height="2.4" rx="1" fill="#b7bec7" />
    </g>
  )
}

/** くぎ。うつ たびに 台へ しずむ */
function Nail({ t }: SceneProps) {
  const hits = [1, 2, 3].filter((k) => t >= HIT_START + SWING * k).length
  const sink = hits * 1.2
  return (
    <g>
      <rect x={NAIL_X - 4} y={TABLE_TOP - 2.2} width="8" height="2.2" rx="0.6" fill={shade(WOOD, 0.05)} />
      <rect x={NAIL_X - 0.4} y={TABLE_TOP - 6.2 + sink} width="0.8" height={Math.max(0, 4.2 - sink)} fill="#8a929c" />
      <rect x={NAIL_X - 1.4} y={TABLE_TOP - 6.8 + sink} width="2.8" height="0.9" rx="0.4" fill="#b7bec7" />
    </g>
  )
}

/** うった しゅんかん の ちいさな ひばな(うつたびに) */
function Sparks({ t }: SceneProps) {
  return (
    <>
      {[1, 2, 3].map((k) => {
        const p = span(t, HIT_START + SWING * k, HIT_START + SWING * k + 0.25)
        if (p <= 0 || p >= 1) return null
        return (
          <g key={k} opacity={1 - p} stroke="#ffd24a" strokeWidth="0.9" strokeLinecap="round">
            {[-50, -90, -130].map((deg) => {
              const a = (deg * Math.PI) / 180
              return <path key={deg} d={`M${NAIL_X + Math.cos(a) * 3} ${TABLE_TOP - 6 + Math.sin(a) * 3} L${NAIL_X + Math.cos(a) * (3 + 3 * p + 1.4)} ${TABLE_TOP - 6 + Math.sin(a) * (3 + 3 * p + 1.4)}`} />
            })}
          </g>
        )
      })}
    </>
  )
}

/** 音。うつ たびに ひとつ のぼる。のぼる さきが 音(7〜10画目)の あたり */
function Notes({ t }: SceneProps) {
  const times = [1, 2, 3].map((k) => HIT_START + SWING * k)
  return (
    <>
      {times.map((at, i) => {
        const p = span(t, at, at + 1.6)
        if (p <= 0 || p >= 1) return null
        const x = 46 + i * 8 + Math.sin(p * 6 + i) * 1.6
        const y = 62 - p * 38
        return <Note key={at} x={x} y={y} opacity={Math.sin(Math.min(1, p * 1.2) * Math.PI) ** 0.5} />
      })}
    </>
  )
}

function Note({ x, y, opacity }: { readonly x: number; readonly y: number; readonly opacity: number }) {
  return (
    <g opacity={opacity} fill="#f07f9e">
      <path d={`M${x} ${y} v-5 l3 -1 v4.6`} fill="none" stroke="#f07f9e" strokeWidth="0.9" strokeLinecap="round" />
      <ellipse cx={x - 1} cy={y} rx="1.4" ry="1" />
      <ellipse cx={x + 2} cy={y - 1.1} rx="1.4" ry="1" />
    </g>
  )
}

/** 耳に とどく 音の なみ。台から 職人へ むかって ちぢまる すじ */
function EarWaves({ t, ear }: { readonly t: number; readonly ear: Point }) {
  const show = during(t, LISTEN, GLAD + 0.2, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="0.9" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - LISTEN + offset * 1.1) % 1.1) / 1.1
        const x = ear[0] + 24 - p * 14
        return <path key={offset} d={`M${x} ${ear[1] - 4 - p * 1.5} Q${x - 2.2} ${ear[1]} ${x} ${ear[1] + 4 + p * 1.5}`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** 木くず(18画目)。さいごの 一うちで ぽんと とんで、ひらひら おちる */
function Chip({ t }: SceneProps) {
  const p = span(t, HIT_START + SWING * 3, HIT_START + SWING * 3 + 1.4)
  if (p <= 0 || p >= 1) return null
  const x = 50 + p * 38
  const y = TABLE_TOP - 6 - Math.sin(p * Math.PI) * 14 + p * p * 30
  return <rect x="-1.6" y="-0.7" width="3.2" height="1.4" rx="0.5" fill={WOOD} transform={`translate(${x} ${y}) rotate(${p * 420})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const { person, ear } = craftsman(t)
  const rig = personRig(person)
  const arm = rig.world.arms[rig.near ?? 'left']
  const dir: Point = [arm.end[0] - arm.mid[0], arm.end[1] - arm.mid[1]]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const glad = during(t, GLAD, INK - 0.2, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Lumber t={t} />
        <Workbench t={t} />
        <Nail t={t} />
        <Layer opacity={span(t, WALK_START - 0.2, WALK_START + 0.05)}>
          <Person {...person} />
          <Hammer t={t} hand={arm.end} dir={dir} />
        </Layer>
        <Sparks t={t} />
        <Notes t={t} />
        <EarWaves t={t} ear={ear} />
        <Chip t={t} />
        {glad > 0 && [0, 1, 2].map((i) => <Note key={i} x={46 + i * 7} y={36 - i * 4 + wave(t + i * 0.4, 1.2) * 1.4} opacity={glad} />)}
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
    { at: 0, label: '作業台と 木ざいが あらわれる', sound: 'pop' },
    { at: WALK_START, label: '職人が かなづちを もって あるいてくる' },
    { at: HIT_START, label: 'くぎを とんとん と うつ', sound: 'pop' },
    { at: LISTEN, label: '手を 耳に あてて、音を 聞く' },
    { at: GLAD, label: 'いい 音だ と にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '職 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
