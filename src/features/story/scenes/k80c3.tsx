/*
 * 胃(い): おなかが ぺこぺこの 子が ごはんを ぱくぱく。からだの なかの ふくろ(いぶくろ)に ごはんが たまる。
 *
 * ほね(画と絵の対応)
 *   田(1〜5画目)… 子が おもいうかべた お弁当ばこ(しきりで 4つに わかれた「田」の形)。
 *                    1・2画目は ふちの 左と 上・右、3画目は たての しきり、4・5画目は よこの しきり と 下
 *   月(6〜9画目)… からだの なかが すけて 見える まど。6・7画目は まどの ふち、8・9画目は ふくろの ひだ(ごはんの たまる 高さ)
 *
 * ながれ
 *   おなかが ぐうぐう なって、ぺこぺこ → 「ごはんが たべたい」と お弁当を おもいうかべる
 *   → ごはんを もらって ぱくぱく(たべるたびに おわんの ごはんが へる)
 *   → からだの なかが すけて、ごはんが ふくろに おちて たまっていく
 *   → ふくろが いっぱい、にっこり おなかを ぽんぽん → 絵が うすくなって 字「胃」が のこる
 *
 * 人は Person(正面)。ごはんは おわんを held で もたせ、はし は tools(ぼう)。
 * お弁当・ふくろ・おわん・ごはんつぶ は 1回きりの 物なので ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, holdPose, LOOKS, mixLimb, Person, personRig, type Limb, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '胃'

/** くぎり の時間(秒) */
const HUNGRY = 0.3
const THINK = 1.3
const BOWL = 2.1
const EAT = 2.9
const BITES = 6
const BITE_LEN = 0.5
const EAT_END = EAT + BITES * BITE_LEN
const INK = 6.7
const DONE = 9.9
const DURATION = 10.8

const GROUND = 96
const KID_X = 19
const KID_HEIGHT = 44

const RICE = '#fffdf2'
const RICE_SHADE = '#e6dcb9'
const STOMACH = '#f4a1a6'
const STOMACH_DARK = '#d9747f'
const PANEL = '#eaf6ff'
const PANEL_EDGE = '#9cc7e6'
const BOWL_COLOR = '#d9503f'
const EGG = '#ffd24a'
const GREEN = '#55b86e'
const SAUSAGE = '#e8695a'

type Pt = readonly [number, number]

const kid: Placement = { x: KID_X, y: GROUND, facing: 'front', build: 'child', height: KID_HEIGHT }

/** なんかい たべたか(0〜BITES、なめらかに ふえる) */
function eaten(t: number): number {
  return Math.min(BITES, Math.max(0, (t - EAT) / BITE_LEN))
}

/** ふくろ の ごはんの たかさ(0〜1)。ひと口ごとに ぐっと ふえる */
function fullness(t: number): number {
  const n = eaten(t)
  const whole = Math.floor(n)
  const step = easeOut(Math.min(1, (n - whole) * 2))
  return Math.min(1, (whole + step) / BITES) * 0.92
}

/** おなかが ぐうぐう ふるえる しるし */
function Rumble({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  const shake = wave(t, 0.4) * 0.7
  return (
    <g opacity={show} fill="none" stroke="#e6895a" strokeWidth="0.9" strokeLinecap="round">
      <path d={`M${x - 10 + shake} ${y - 4} q-2 4 0 8 M${x - 13 + shake} ${y - 3} q-2 3 0 6`} />
      <path d={`M${x + 10 - shake} ${y - 4} q2 4 0 8 M${x + 13 - shake} ${y - 3} q2 3 0 6`} />
    </g>
  )
}

/** お弁当ばこ(田): しきり で 4つ。ごはん・たまご・ウインナー・ブロッコリー */
function Bento({ show }: { readonly show: number }) {
  if (show <= 0) return null
  return (
    <Layer scale={show} origin={[55.5, 27]}>
      <rect x="25" y="12" width="61" height="31" rx="3.5" fill="#f2c27b" />
      <rect x="27" y="14" width="57" height="27" rx="2.5" fill="#fff4dc" />
      {/* 左うえ: ごはん */}
      <path d="M29 25.5 Q29 17 40 16.6 Q52 17 52 25.5 Z" fill={RICE} stroke={RICE_SHADE} strokeWidth="0.6" />
      <circle cx="37" cy="21" r="0.8" fill={RICE_SHADE} />
      <circle cx="43" cy="19.5" r="0.8" fill={RICE_SHADE} />
      <circle cx="47" cy="22.5" r="0.8" fill={RICE_SHADE} />
      {/* 右うえ: たまごやき */}
      <rect x="58" y="16.5" width="23" height="8.5" rx="2" fill={EGG} />
      <path d="M62 16.5 v8.5 M70 16.5 v8.5 M77 16.5 v8.5" stroke="#f0b52c" strokeWidth="0.6" />
      {/* 左した: ウインナー */}
      <ellipse cx="36" cy="33.5" rx="6" ry="2.6" fill={SAUSAGE} />
      <ellipse cx="45" cy="37" rx="6" ry="2.6" fill={SAUSAGE} />
      {/* 右した: ブロッコリー */}
      <circle cx="63" cy="33" r="3.4" fill={GREEN} />
      <circle cx="68" cy="31.5" r="3.6" fill="#3f9c59" />
      <circle cx="73" cy="33.3" r="3.2" fill={GREEN} />
      <rect x="66.6" y="34" width="2.8" height="4" rx="1" fill="#8bd69a" />
    </Layer>
  )
}

/** お弁当の ふきだし: あたまから ぽこぽこ と ふくらむ */
function ThoughtBubble({ t }: SceneProps) {
  const p = span(t, THINK, THINK + 0.6, backOut)
  if (p <= 0) return null
  return (
    <g>
      <circle cx="21" cy="49" r={Math.max(0, 1.3 * p)} fill="#ffffff" stroke="#c9d6e0" strokeWidth="0.5" />
      <circle cx="23.5" cy="45.5" r={Math.max(0, 2 * p)} fill="#ffffff" stroke="#c9d6e0" strokeWidth="0.5" />
      <Layer scale={p} origin={[55, 27]}>
        <rect x="20" y="8" width="72" height="37" rx="14" fill="#ffffff" stroke="#c9d6e0" strokeWidth="0.6" />
      </Layer>
      <Bento show={p} />
    </g>
  )
}

/** ふくろ(いぶくろ)の まるい 本体。うえの くだ(のど)から ごはんが おちてくる */
const SACK = { cx: 57, cy: 75, rx: 17, ry: 15 } as const

/** たかさ y で ふくろを よこに きった とき の はば(はんぶん) */
function chordHalf(y: number): number {
  const k = (y - SACK.cy) / SACK.ry
  return SACK.rx * Math.sqrt(Math.max(0, 1 - k * k))
}

/** ふくろの うち、たかさ y より 下(ごはんの たまった ぶぶん)の かたち */
function riceShape(y: number): string {
  const w = chordHalf(y)
  const large = y < SACK.cy ? 1 : 0
  return `M${SACK.cx + w} ${y} A${SACK.rx} ${SACK.ry} 0 ${large} 1 ${SACK.cx - w} ${y} Z`
}

/** からだの なかが すけて 見える まど。ごはんつぶ が おちて、ふくろに たまる */
function Window({ t }: SceneProps) {
  const open = span(t, BOWL + 0.3, BOWL + 0.9, backOut)
  if (open <= 0) return null
  const level = fullness(t)
  const surface = SACK.cy + SACK.ry - level * 30
  const sway = wave(t, 0.9) * 0.4
  return (
    <Layer scale={open} origin={[55.5, 72]}>
      <rect x="34" y="49" width="43" height="46" rx="5" fill={PANEL} stroke={PANEL_EDGE} strokeWidth="0.8" />
      <rect x="46" y="52" width="7" height="12" rx="3" fill={STOMACH} stroke={STOMACH_DARK} strokeWidth="1" />
      {/* ふくろの おわり(ちょうへ つづく くだ) */}
      <path d="M72 70 Q76 68 76 62" fill="none" stroke={STOMACH_DARK} strokeWidth="4" strokeLinecap="round" />
      <path d="M72 70 Q76 68 76 62" fill="none" stroke={STOMACH} strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx={SACK.cx} cy={SACK.cy} rx={SACK.rx} ry={SACK.ry} fill={STOMACH} stroke={STOMACH_DARK} strokeWidth="1" />
      <rect x="47" y="56" width="5" height="9" fill={STOMACH} />
      {level > 0 && <path d={riceShape(surface + sway)} fill={RICE} />}
      {Array.from({ length: 14 }, (_, i) => {
        const gx = 47 + (i % 5) * 5.5 + (Math.floor(i / 5) % 2) * 2.5
        const gy = surface + 4 + Math.floor(i / 5) * 5
        if (gy > 86 || Math.abs(gx - SACK.cx) > chordHalf(gy) - 2) return null
        return <ellipse key={i} cx={gx} cy={gy} rx="1.4" ry="0.8" fill={RICE_SHADE} transform={`rotate(${(i * 37) % 70 - 35} ${gx} ${gy})`} />
      })}
      {/* おちてくる ごはんつぶ: ひと口ごとに 3つ */}
      {Array.from({ length: BITES * 3 }, (_, i) => {
        const bite = Math.floor(i / 3)
        const from = EAT + bite * BITE_LEN + 0.15 + (i % 3) * 0.07
        const p = span(t, from, from + 0.28)
        if (p <= 0 || p >= 1) return null
        const x = 47 + (i % 3) * 2.2
        const y = 51 + p * (surface - 51)
        if (y < 0) return null
        return <ellipse key={i} cx={x} cy={y} rx="1.5" ry="0.9" fill={RICE} stroke={RICE_SHADE} strokeWidth="0.3" transform={`rotate(${p * 160} ${x} ${y})`} />
      })}
      {/* ふくろ の ひだ(月の よこ線) */}
      <path d="M46 66 Q57 64 68 66.5 M42 79 Q57 77 72 79.5" fill="none" stroke={STOMACH_DARK} strokeWidth="0.6" strokeLinecap="round" opacity="0.5" />
    </Layer>
  )
}

/** ごはんの おわん。ひと口ごとに もりが へる */
function RiceBowl({ x, y, left }: { readonly x: number; readonly y: number; readonly left: number }) {
  return (
    <g>
      <path d={`M${x - 6.5} ${y - 2} h13 Q${x + 6} ${y + 5.5} ${x} ${y + 5.5} Q${x - 6} ${y + 5.5} ${x - 6.5} ${y - 2} Z`} fill={BOWL_COLOR} />
      <path d={`M${x - 5.5} ${y - 2} Q${x} ${y - 2 - 7 * left} ${x + 5.5} ${y - 2} Z`} fill={RICE} stroke={RICE_SHADE} strokeWidth="0.4" />
    </g>
  )
}

/** 子の うでと かお。おなかを おさえる → おわんと はしで たべる → ぽんぽん */
function kidState(t: number): { readonly pose: PersonPose; readonly face: 'worried' | 'smile' | 'joy' | 'sad'; readonly place: Placement; readonly bowlAt: Pt; readonly bowlOn: number; readonly chop: Pt | null } {
  const rig = personRig(kid)
  const head = rig.world.head
  const mouth: Pt = [head[0] + 1, head[1] + 3.5]
  const bellyR: Limb = { to: [KID_X - 4, 77] }
  const bellyL: Limb = { to: [KID_X + 4, 77] }
  const hold = holdPose({ ...kid, pose: {} }, 'chest', 12)
  const bowlOn = span(t, BOWL, BOWL + 0.4, backOut)
  const toBowl = span(t, BOWL, BOWL + 0.5, easeInOut)
  const bowlHand: Pt = [hold.at[0] - 1, hold.at[1] - 3]
  // ひと口ごと: おわん → くち → おわん
  const phase = t >= EAT && t < EAT_END ? ((t - EAT) % BITE_LEN) / BITE_LEN : 0
  const lift = Math.sin(phase * Math.PI)
  const hand: Pt = [bowlHand[0] + (mouth[0] - 3 - bowlHand[0]) * lift, bowlHand[1] + (mouth[1] + 2 - bowlHand[1]) * lift]
  const pat = span(t, EAT_END + 0.2, EAT_END + 0.6, easeInOut)
  const patWave = Math.max(0, wave(t, 0.5)) * 2
  const eating = mixLimb(bellyR, { to: hand }, toBowl)
  const rightArm = pat > 0 ? mixLimb(eating, { to: [KID_X - 5, 77 + patWave] }, pat) : eating
  const leftArm = pat > 0 ? mixLimb(mixLimb(bellyL, hold.pose.leftArm ?? bellyL, toBowl), { to: [KID_X + 5, 77 - patWave] }, pat) : mixLimb(bellyL, hold.pose.leftArm ?? bellyL, toBowl)
  const eatingNow = t >= BOWL + 0.4 && t < EAT_END + 0.2
  const face = t < BOWL ? (t < THINK ? 'sad' : 'worried') : t < EAT_END ? (phase > 0.4 && phase < 0.8 ? 'smile' : 'joy') : 'joy'
  return { pose: { rightArm, leftArm, head: t < HUNGRY + 1 ? 4 : 0, torso: 0 }, face: face === 'joy' && t > EAT_END + 0.8 ? 'smile' : face, place: kid, bowlAt: hold.at, bowlOn, chop: eatingNow ? hand : null }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const s = kidState(t)
  const left = 1 - eaten(t) / (BITES + 1.2)
  const chopTool = s.chop ? ({ right: { kind: 'stick', angle: -68, length: 11 } } as const) : undefined
  const bowl =
    s.bowlOn > 0 ? (
      <Layer scale={s.bowlOn} origin={[s.bowlAt[0], s.bowlAt[1]]}>
        <RiceBowl x={s.bowlAt[0]} y={s.bowlAt[1]} left={left} />
      </Layer>
    ) : undefined
  const rumble = during(t, HUNGRY, BOWL, 0.2) * (t < THINK + 0.6 ? 1 : 0.7)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Window t={t} />
        <ThoughtBubble t={t} />
        <Layer opacity={span(t, 0, 0.25)}>
          <Person {...s.place} look={LOOKS.girl} pose={s.pose} face={s.face} held={bowl} tools={chopTool} />
        </Layer>
        <Rumble t={t} x={KID_X} y={74} show={rumble} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.55, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おなかが ぐうぐう', sound: 'pop' },
    { at: THINK, label: 'お弁当を おもいうかべる', sound: 'pop' },
    { at: EAT, label: 'ぱくぱく。ごはんが ふくろに たまる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '胃 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
