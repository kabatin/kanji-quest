/*
 * 然(ぜん): 月夜に 犬と たき火。しぜんの 中で キャンプ。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(月) … 夜空の まんまるな お月さま(左上)。字の 月 と だいたい 同じ 場所
 *   5〜8画目(犬) … 右がわで お月さまに むかって 遠ぼえする 犬(5画目は 犬の せなか から 上、6・7画目は 体の 線 の あたり、
 *                    8画目は 犬の 耳の ちかく)。だいたい 同じ 場所・同じ 向き
 *   9〜12画目(灬) … 地面に ならんだ 4つの ほのお(たき火)。左から 右へ
 *
 * ながれ
 *   夜。お月さまが のぼり、たき火の まきと 石が ならぶ(まだ 火は ない)
 *   → さむそうな 女の子が 犬と いっしょに あるいてくる(白い いき)
 *   → 子は しゃがんで、ぱちっと 火花を とばす → ほのおが 4つ ともる(おどろく → 大よろこび)
 *   → 子は すわって 手を あたためる。犬は そばで しっぽを ふる
 *   → 犬が お月さまに むかって「アオーン」。子は わらって 見上げる(ぜんぶ しぜんの 中)
 *   → ほね が ひかって、絵が うすくなり、字「然」が のこる
 *
 * 人は Person(あるきは walk、ふりむきは turnAround、しゃがむ・すわるは posture)。
 * 犬は 部品が まだ ない ので、この場面の 中で 小さな 関数に して 描く(Dog)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flame, LOOKS, mixLimb, mixPose, Moon, PALETTE, Person, personRig, posture, Sigh, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '然'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 1.0
const ARRIVE_TO = 3.0
const TURN = 3.05
const SQUAT = 3.5
const SPARK = 4.0
const FIRE_AT = 4.5
const SIT_FROM = 5.2
const HOWL_FROM = 6.5
const HOWL_TO = 8.2
const INK = 8.4
const DONE = 11.2
const DURATION = 12

/** 子と 犬 は たき火の うしろ(おく)。たき火 は その てまえ */
const KID_Y = 91.5
const DOG_Y = 93.5
const KID_X = 53
const DOG_X = 77
const FIRE_Y = 95.6
/** 4つの ほのお の x(9〜12画目 の 上) */
const FLAME_X: readonly number[] = [17.5, 42, 64, 88]
/** ほのお が ともる おくれ(まんなかの 2つ が 先、そとがわ が あと) */
const FLAME_DELAY: readonly number[] = [0.35, 0, 0, 0.35]
const FLAME_SIZE = 1.1
/** 火花 が とぶ ところ(まきの まんなか) */
const SPARK_AT: readonly [number, number] = [53, 90.5]
const MOON_AT: readonly [number, number] = [32, 40]

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── 犬(この場面だけの 部品) ───── */

const FUR = '#d9a066'
const FUR_DARK = '#b57a42'
const FUR_LIGHT = '#f3d9b0'
const EAR = '#8a5a2e'
const NOSE = '#3a2a22'
const MOUTH = '#7a2e2e'

/** あるく 犬(右むき)。gait は 足の 1しゅう を 1 として すすむ数。足 は 同じ がわ の 対角 が いっしょに 出る */
function DogWalking({ gait, wag }: { readonly gait: number; readonly wag: number }) {
  const leg = (hipX: number, phase: number, color: string) => {
    const a = Math.sin((gait + phase) * Math.PI * 2) * 0.55
    const lift = Math.max(0, Math.cos((gait + phase) * Math.PI * 2)) * 1.6
    const hipY = -8
    return <path key={`${hipX}:${phase}`} d={`M${hipX} ${hipY} L${hipX + Math.sin(a) * 7.4} ${hipY + Math.cos(a) * 7.4 - lift}`} stroke={color} strokeWidth="2.4" strokeLinecap="round" fill="none" />
  }
  const bob = Math.abs(Math.sin(gait * Math.PI * 2)) * 0.5
  return (
    <>
      {leg(-6, 0, FUR_DARK)}
      {leg(5, 0.5, FUR_DARK)}
      <path d={`M-9 -12.4 Q-13.5 ${-13 + wag} ${-14.6 + wag * 0.6} -19`} stroke={FUR} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <g transform={`translate(0 ${-bob})`}>
        <ellipse cx="0" cy="-11.5" rx="9.5" ry="5" fill={FUR} />
        <ellipse cx="0" cy="-8.9" rx="6.8" ry="2.1" fill={FUR_LIGHT} />
        <ellipse cx="7" cy="-14.8" rx="3.4" ry="4.3" fill={FUR} transform="rotate(-18 7 -14.8)" />
        <circle cx="11" cy="-17.6" r="4.2" fill={FUR} />
        <ellipse cx="15" cy="-16.3" rx="3.4" ry="2.2" fill={FUR_LIGHT} />
        <circle cx="17.8" cy="-16.8" r="0.95" fill={NOSE} />
        <circle cx="12.3" cy="-18.5" r="0.6" fill={NOSE} />
        <ellipse cx="9" cy="-19.4" rx="1.8" ry="3.1" fill={EAR} transform="rotate(14 9 -19.4)" />
      </g>
      {leg(-3, 0.5, FUR)}
      {leg(2, 0, FUR)}
    </>
  )
}

/** すわった 犬(右むき)。headUp = あたまを 上げる 0〜1、howl = 口を あける 0〜1、wag = しっぽ の ふり */
function DogSitting({ headUp, howl, wag }: { readonly headUp: number; readonly howl: number; readonly wag: number }) {
  return (
    <>
      {/* しっぽ(地面に そって ぱたぱた) */}
      <path d={`M-7 -2.6 Q-12 ${-1.6 - wag * 0.4} ${-15.5} ${-3.6 - wag * 1.6}`} stroke={FUR} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <ellipse cx="6.6" cy="-0.9" rx="2.4" ry="1.1" fill={FUR_DARK} />
      <rect x="5.4" y="-12" width="2.6" height="11.4" rx="1.2" fill={FUR_DARK} />
      <ellipse cx="-3" cy="-5" rx="6.2" ry="5.2" fill={FUR} />
      <ellipse cx="1.5" cy="-12.5" rx="5.6" ry="10" fill={FUR} transform="rotate(16 1.5 -12.5)" />
      <ellipse cx="5" cy="-12" rx="2.6" ry="6" fill={FUR_LIGHT} transform="rotate(16 5 -12)" />
      <ellipse cx="3" cy="-0.9" rx="3.6" ry="1.2" fill={FUR} />
      <rect x="3.4" y="-12" width="2.6" height="11.4" rx="1.2" fill={FUR} />
      <ellipse cx="4.4" cy="-0.9" rx="2.4" ry="1.1" fill={FUR} />
      {/* あたま: くび の つけね を じくに 見上げる */}
      <g transform={`translate(5.5 -19) rotate(${-headUp * 58})`}>
        <ellipse cx="1.2" cy="-1.6" rx="2.8" ry="3.4" fill={FUR} />
        <circle cx="3.6" cy="-4.6" r="4.3" fill={FUR} />
        <ellipse cx="7.6" cy="-3.6" rx="3.4" ry="2.1" fill={FUR_LIGHT} />
        {howl > 0.05 && <ellipse cx="7.4" cy="-1.8" rx="2.6" ry={0.4 + howl * 1.5} fill={MOUTH} transform={`rotate(${howl * 14} 5 -2.4)`} />}
        <circle cx="10.4" cy="-4.2" r="0.95" fill={NOSE} />
        <circle cx="4.9" cy="-5.6" r={howl > 0.5 ? 0.3 : 0.6} fill={NOSE} />
        <ellipse cx="1.6" cy="-6.6" rx="1.8" ry="3.1" fill={EAR} transform="rotate(14 1.6 -6.6)" />
      </g>
    </>
  )
}

/** 犬の 場所と うごき。あるいてくる → 子の ほうを むいて すわる → しっぽを ふる → お月さまに むかって 遠ぼえ */
function Dog({ t }: SceneProps) {
  const x = lerp(-26, DOG_X, span(t, ARRIVE_FROM, ARRIVE_TO + 0.1))
  const walking = t < ARRIVE_TO + 0.35
  const gait = (x - -26) / 8.5
  // むきを かえる(右 → 左)。たいらに なって 入れかわる
  const face = t < ARRIVE_TO + 0.1 ? 1 : 1 - 2 * span(t, ARRIVE_TO + 0.1, ARRIVE_TO + 0.4, easeInOut)
  const sitK = span(t, ARRIVE_TO + 0.35, ARRIVE_TO + 0.55)
  const lit = span(t, FIRE_AT, FIRE_AT + 0.8)
  const wag = wave(t, 0.28) * (0.3 + 0.7 * lit)
  const howl = span(t, HOWL_FROM, HOWL_FROM + 0.4) * (1 - span(t, HOWL_TO - 0.3, HOWL_TO)) * (0.75 + 0.25 * wave(t, 0.9))
  const headUp = span(t, HOWL_FROM - 0.3, HOWL_FROM + 0.4, easeInOut) * (1 - span(t, HOWL_TO - 0.2, HOWL_TO + 0.4, easeInOut))
  const hop = Math.sin(span(t, ARRIVE_TO + 0.3, ARRIVE_TO + 0.6) * Math.PI) * 1.2
  return (
    <g transform={`translate(${x.toFixed(2)} ${(DOG_Y - hop).toFixed(2)}) scale(${face.toFixed(3)} 1)`} opacity={span(t, ARRIVE_FROM - 0.9, ARRIVE_FROM - 0.7)}>
      {walking && sitK < 1 && (
        <g opacity={1 - sitK}>
          <DogWalking gait={t < ARRIVE_TO ? gait : 0.01} wag={wave(t, 0.3) * 2} />
        </g>
      )}
      {sitK > 0 && (
        <g opacity={sitK}>
          <DogSitting headUp={headUp} howl={howl} wag={wag} />
        </g>
      )}
    </g>
  )
}

/** 遠ぼえ の こえ。犬の 口から お月さまの ほうへ、ひろがる 弧 */
function HowlWaves({ t }: SceneProps) {
  const show = during(t, HOWL_FROM + 0.2, HOWL_TO, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.9} fill="none" stroke="#fff3b0" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (((t * 0.9 + offset) % 1) + 1) % 1
        const r = 2.5 + p * 7
        return <path key={offset} d={`M${64 - p * 6 - r * 0.2} ${50 - p * 6 - r} A${r} ${r} 0 0 0 ${64 - p * 6 - r} ${50 - p * 6 + r * 0.2}`} strokeWidth={0.9} opacity={1 - p} />
      })}
    </g>
  )
}

/* ───── 子ども ───── */

const SQUAT_POSE = posture('squat', 'front')
const SEIZA_POSE = posture('seiza', 'front')
const FALLBACK_ARM: Limb = { swing: 6, bend: 10 }

/** 子どもの 場所と かっこう。あるいてくる → ふりむく → しゃがんで 火花 → すわって あたたまる → 月を 見上げて わらう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -20, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: 44, armSwing: 12 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const squatK = span(t, TURN + 0.15, SQUAT + 0.3, easeInOut)
  const seatK = span(t, SIT_FROM, SIT_FROM + 0.55, easeInOut)
  const base = mixPose(mixPose(posture('stand', 'front'), SQUAT_POSE, squatK), SEIZA_POSE, seatK)
  const right0 = base.rightArm ?? FALLBACK_ARM
  const left0 = base.leftArm ?? FALLBACK_ARM
  // 火花: りょうてで まきの まんなか へ。あたたまる: 手を ほのおの ほうへ ひろげる
  const sparkR: Limb = { to: [SPARK_AT[0] - 1.6, SPARK_AT[1] - 0.3], depth: 7 }
  const sparkL: Limb = { to: [SPARK_AT[0] + 1.6, SPARK_AT[1] - 0.3], depth: 7 }
  const warmR: Limb = { to: [KID_X - 6, 86], depth: 8 }
  const warmL: Limb = { to: [KID_X + 6, 86], depth: 8 }
  const rightArm = keyed<Limb>(t, [[SQUAT + 0.1, right0], [SQUAT + 0.45, sparkR], [FIRE_AT + 0.5, sparkR], [SIT_FROM + 0.55, warmR]], mixLimb)
  const leftArm = keyed<Limb>(t, [[SQUAT + 0.1, left0], [SQUAT + 0.45, sparkL], [FIRE_AT + 0.5, sparkL], [SIT_FROM + 0.55, warmL]], mixLimb)
  const howling = during(t, HOWL_FROM + 0.1, HOWL_TO + 0.2, 0.3)
  // 犬を ちらっと 見て、お月さまを 見上げる
  const gaze = 0.85 * during(t, SIT_FROM + 0.6, HOWL_FROM + 0.3, 0.2) - 0.6 * howling
  const face = t < FIRE_AT ? 'worried' : t < FIRE_AT + 0.6 ? 'surprised' : t < SIT_FROM + 0.4 ? 'joy' : howling > 0.5 ? 'joy' : 'smile'
  const shiver = t < FIRE_AT ? wave(t, 0.11) * 1.1 : 0
  return {
    ...walking,
    ...(t < TURN ? {} : turn),
    y: KID_Y,
    look: LOOKS.girl,
    face,
    gaze,
    gazeY: -howling * 0.9,
    hairSway: wave(t, 0.4) * (walking.moving ? 5 : 0),
    pose: t < TURN ? { ...walking.pose, torso: 7 + shiver, head: 9 } : { ...base, rightArm, leftArm, torso: (base.torso ?? 0) + shiver, head: (base.head ?? 0) - howling * 12 },
  }
}

/* ───── たき火 ───── */

/** 石 と まき(ほのお の 下)。ならべた 4つの ほのお に 合わせて、まきは ×の 字 に 4くみ */
function LogBed({ t }: SceneProps) {
  const pop = span(t, 0.25, 0.95, backOut)
  return (
    <Layer scaleY={pop} scaleX={0.7 + 0.3 * pop} origin={[54.5, 97]}>
      {[10, 17, 24, 31, 38, 45, 52, 59, 66, 73, 80, 87, 94].map((x) => (
        <ellipse key={`back${x}`} cx={x} cy={FIRE_Y - 1.2} rx="2.4" ry="1.4" fill={PALETTE.rockDark} />
      ))}
      {FLAME_X.map((x) => (
        <g key={x} stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round">
          <path d={`M${x - 7} ${FIRE_Y} L${x + 6} ${FIRE_Y - 3.2}`} />
          <path d={`M${x + 7} ${FIRE_Y} L${x - 6} ${FIRE_Y - 3.2}`} />
        </g>
      ))}
      {FLAME_X.map((x) => (
        <g key={`end${x}`} fill={PALETTE.barkDark}>
          <circle cx={x - 7} cy={FIRE_Y} r="1" />
          <circle cx={x + 7} cy={FIRE_Y} r="1" />
        </g>
      ))}
    </Layer>
  )
}

/** ほのお 4つ と 火の粉。まんなかの 2つ が 先に ともり、そとがわ へ ひろがる */
function Flames({ t }: SceneProps) {
  const pop = span(t, 0.25, 0.95)
  return (
    <>
      {FLAME_X.map((x, i) => {
        const grow = Math.max(0, span(t, FIRE_AT + FLAME_DELAY[i], FIRE_AT + FLAME_DELAY[i] + 0.5, backOut))
        return <Flame key={x} t={t + i * 0.13} x={x} y={FIRE_Y - 1.4} size={FLAME_SIZE * grow} glow={false} />
      })}
      {FLAME_X.map((x, i) => {
        const grow = span(t, FIRE_AT + FLAME_DELAY[i] + 0.3, FIRE_AT + FLAME_DELAY[i] + 0.8)
        if (grow <= 0) return null
        return [0, 0.5].map((offset) => {
          const p = (((t * 0.6 + i * 0.27 + offset) % 1) + 1) % 1
          return <circle key={`${x}:${offset}`} cx={x + Math.sin(p * 7 + i) * 2.6} cy={FIRE_Y - 14 - p * 17} r="0.55" fill={PALETTE.ember} opacity={(1 - p) * grow} />
        })
      })}
      {/* てまえの 石 */}
      <g opacity={pop}>
        {[8, 14, 20, 26, 32, 38, 44, 50, 56, 62, 68, 74, 80, 86, 92, 98].map((x) => (
          <ellipse key={`front${x}`} cx={x} cy={FIRE_Y + 1.7} rx="2.8" ry="1.7" fill={PALETTE.rock} />
        ))}
      </g>
    </>
  )
}

/** 火花: まきを ぱちっと うつ。ほのおが ともる 前の いっしゅん */
function Spark({ t }: SceneProps) {
  const show = during(t, SPARK, FIRE_AT + 0.05, 0.08)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke={PALETTE.flameCore} strokeWidth="0.9" strokeLinecap="round">
      {[0, 1, 2, 3, 4, 5].map((n) => {
        const a = (n / 6) * Math.PI * 2 + wave(t, 0.2) * 0.4
        const near = 1.6 + Math.abs(wave(t, 0.16, n)) * 0.8
        const far = near + 2.2
        return <path key={n} d={`M${SPARK_AT[0] + Math.cos(a) * near} ${SPARK_AT[1] + Math.sin(a) * near} L${SPARK_AT[0] + Math.cos(a) * far} ${SPARK_AT[1] + Math.sin(a) * far}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const moonRise = span(t, 0, 1.2, easeOut)
  const lit = span(t, FIRE_AT, FIRE_AT + 0.9)
  const howlGlow = during(t, HOWL_FROM, HOWL_TO, 0.4)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} sun={null} moon={null} clouds={[]} />
        <Moon x={MOON_AT[0]} y={mix(t, 0, 1.2, 52, MOON_AT[1], easeOut)} r={13} show={moonRise} />
        <circle cx={MOON_AT[0]} cy={MOON_AT[1]} r={13 * (1.55 + howlGlow * 0.5)} fill="#fff3b0" opacity={0.16 * howlGlow * moonRise} />
        {/* ほのおの あかり が 地面と まわりを ほんのり 照らす */}
        <ellipse cx="54" cy="90" rx="58" ry="19" fill={PALETTE.flameCore} opacity={0.1 * lit} />
        <Person {...kid} />
        <Sigh x={head[0] + 3} y={head[1] + 2} p={span(t, 2.0, 2.8, easeOut)} show={during(t, 2.0, 2.8, 0.2)} dir={1} />
        <Dog t={t} />
        <HowlWaves t={t} />
        <LogBed t={t} />
        <Spark t={t} />
        <Flames t={t} />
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
    { at: 0, label: '夜。お月さまが のぼる', sound: 'pop' },
    { at: ARRIVE_FROM, label: 'さむそうな 女の子が、犬と あるいてくる' },
    { at: SPARK, label: 'ぱちっ。火花で たき火に 火が ともる', sound: 'pop' },
    { at: SIT_FROM, label: 'すわって 手を あたためる' },
    { at: HOWL_FROM, label: '犬が お月さまに むかって アオーン', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '然 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
