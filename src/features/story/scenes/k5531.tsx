/*
 * 唱(となえる): 小さな まほうつかいが、口を あけて じゅもんを となえると、ひかりが ふたつ ぴかっ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(口) … じゅもんを さけぶ「口」。あたまの まえに ぱっと ひろがる 声の わ(しかくい わく)
 *   4〜7画目(日)    … 上の ひかりの たま(1つ目の ぴかっ)。たまの わく と 中の すじ
 *   8〜11画目(日)   … 下の ひかりの たま(2つ目の ぴかっ)。たまの わく と 中の すじ
 *
 * ながれ
 *   ゆうぐれの はらに、とんがりぼうしの こどもが あるいてくる → 杖を ふっても なにも おきなくて こまる
 *   → 大きく いきを すって、口を あけて じゅもんを さけぶ(声の わ が ひろがる)
 *   → 杖の さきから ひかりの つぶが とんで、上の たまが ぴかっ、つづけて 下の たまも ぴかっ
 *   → こどもは 大よろこび → ほね が ひかって、絵が うすくなり、字「唱」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, Person, personRig, Question, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '唱'

/** くぎり の時間(秒) */
const WALK_START = 0.3
const WALK_END = 1.7
/** 杖を ふっても なにも おきない */
const TRY = 1.9
/** いきを すって、さけぶ */
const INHALE = 3.3
const SHOUT = 4.0
/** ひかりの つぶが とぶ → ぴかっ(1つ目・2つ目) */
const FLY1 = 4.4
const FLASH1 = 4.9
const FLY2 = 5.5
const FLASH2 = 6.0
const INK = 7.6
const DONE = 10.9
const DURATION = 11.6

const GROUND = 96
const WIZARD_X = 21
const WIZARD_HEIGHT = 44
/** ひかりの たま の まんなか(上・下) */
const ORB1: readonly [number, number] = [71, 32]
const ORB2: readonly [number, number] = [70, 74]
/** 声の わ(口の 3画の あたり)の まんなか と 大きさ */
const RING_CENTER: readonly [number, number] = [26.5, 42.5]

const ORB_GOLD = '#ffd24a'
const ORB_CORE = '#fff4b8'
const HAT = '#6b4fb5'
const HAT_BAND = '#ffd24a'
const WAND = '#8c5b3c'

/** とんがりぼうし(あたまの まんなか が 0,0、半径 1、右むき の 形) */
function WizardHat() {
  return (
    <g>
      <path d="M-1.05 -0.55 Q0 -0.95 1.0 -0.45 Q0.4 -0.3 -0.2 -0.32 Z" fill={HAT} />
      <path d="M-0.72 -0.62 Q-0.55 -1.5 -0.05 -2.0 Q0.3 -1.5 0.55 -0.6 Z" fill={HAT} />
      <path d="M-0.7 -0.7 Q0 -0.5 0.5 -0.68 L0.52 -0.52 Q0 -0.34 -0.72 -0.52 Z" fill={HAT_BAND} />
      <circle cx="-0.05" cy="-2.02" r="0.17" fill={HAT_BAND} />
    </g>
  )
}

/** ひかりの たま。ぴかっ と ひかって、そのあとも ほんのり ひかる */
function Orb({ t, at, r, flashAt }: { readonly t: number; readonly at: readonly [number, number]; readonly r: number; readonly flashAt: number }) {
  const pop = span(t, flashAt, flashAt + 0.4, backOut)
  if (pop <= 0) return null
  const burst = span(t, flashAt, flashAt + 0.5, easeOut)
  const pulse = 1 + wave(t, 1.3, flashAt) * 0.05
  const size = Math.max(0, r * pop * pulse)
  const [x, y] = at
  return (
    <>
      {/* ぴかっ の しろい ひろがり */}
      <circle cx={x} cy={y} r={Math.max(0, r * (1 + burst * 1.4))} fill="#ffffff" opacity={(1 - burst) * 0.7} />
      <circle cx={x} cy={y} r={size * 1.45} fill={ORB_GOLD} opacity="0.22" />
      {/* まわりに のびる 光の すじ */}
      <g transform={`rotate(${wave(t, 6) * 8} ${x} ${y})`} stroke={ORB_GOLD} strokeWidth="1.5" strokeLinecap="round" opacity={pop}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const a = (deg * Math.PI) / 180
          return <line key={deg} x1={x + Math.cos(a) * size * 1.2} y1={y + Math.sin(a) * size * 1.2} x2={x + Math.cos(a) * size * 1.55} y2={y + Math.sin(a) * size * 1.55} />
        })}
      </g>
      <circle cx={x} cy={y} r={size} fill={ORB_GOLD} />
      <circle cx={x - size * 0.12} cy={y - size * 0.12} r={size * 0.68} fill={ORB_CORE} />
      <circle cx={x - size * 0.3} cy={y - size * 0.32} r={size * 0.2} fill="#ffffff" />
    </>
  )
}

/** 杖の さきから ひかりの つぶ が たま へ とんでいく */
function Spark({ t, from, to, start, end }: { readonly t: number; readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly start: number; readonly end: number }) {
  const p = span(t, start, end, easeInOut)
  if (p <= 0 || p >= 1) return null
  const x = from[0] + (to[0] - from[0]) * p
  // ゆるい 山なり
  const y = from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 8
  return (
    <>
      <circle cx={x - (to[0] - from[0]) * 0.05} cy={y + 1.2} r="1.4" fill={ORB_GOLD} opacity="0.5" />
      <circle cx={x} cy={y} r="2.6" fill={ORB_GOLD} />
      <circle cx={x} cy={y} r="1.3" fill="#ffffff" />
    </>
  )
}

/** 声の わ: じゅもんが 口から ぱっと ひろがる(しかくい わく) */
function VoiceRing({ t }: SceneProps) {
  const p = span(t, SHOUT, SHOUT + 0.35, backOut)
  const fade = 1 - span(t, FLASH2 + 0.3, FLASH2 + 1.0)
  if (p <= 0 || fade <= 0) return null
  const s = Math.max(0, p)
  return (
    <Layer scale={s} origin={RING_CENTER} opacity={fade}>
      <rect x={RING_CENTER[0] - 12.5} y={RING_CENTER[1] - 11.5} width="25" height="23" rx="5" fill="none" stroke="#c8b2ff" strokeWidth="2.6" opacity="0.9" />
      <rect x={RING_CENTER[0] - 8} y={RING_CENTER[1] - 7} width="16" height="14" rx="3.5" fill="none" stroke="#e9ddff" strokeWidth="1.4" opacity="0.8" />
    </Layer>
  )
}

/** まほうつかいの 場所・かっこう・つえ の さき */
function wizardAt(t: number): Placement & { readonly face: 'normal' | 'worried' | 'joy' | 'smile' | 'sad'; readonly tip: readonly [number, number]; readonly lift: number } {
  const walking = walk(t, { from: -14, to: WIZARD_X, start: WALK_START, end: WALK_END, build: 'child', height: WIZARD_HEIGHT, armSwing: 14 })
  const rest: PersonPose = { rightArm: { swing: 8, bend: 14 }, leftArm: { swing: 6, bend: 10 } }
  // 杖を ふる(なにも おきない): 2回 ふって がっかり
  const tryWave = Math.sin(span(t, TRY, TRY + 1.0) * Math.PI * 4) * during(t, TRY, TRY + 1.0, 0.1)
  const tryPose: PersonPose = { ...rest, rightArm: { swing: 55 + tryWave * 14, bend: 70 } }
  // いきを すって、杖を たかく かまえる
  const inhale = span(t, INHALE, SHOUT - 0.1, easeInOut)
  const raised: PersonPose = { rightArm: { swing: 95, bend: 25 }, leftArm: { swing: 20, bend: 25 } }
  const aim = span(t, SHOUT, SHOUT + 0.3, easeOut)
  // 1つ目 → 2つ目 と 杖の むき を かえる(上 → 下)
  const aim2 = span(t, FLY2 - 0.2, FLY2 + 0.2, easeInOut)
  const wandUp = mixLimb(tryPose.rightArm ?? rest.rightArm!, raised.rightArm!, inhale)
  const wandFinal = mixLimb({ swing: 92, bend: 20 }, { swing: 80, bend: 20 }, aim2)
  const rightArm = t < SHOUT ? wandUp : mixLimb(raised.rightArm!, wandFinal, aim)
  const joy = span(t, FLASH2 + 0.3, FLASH2 + 0.8)
  const pose: PersonPose = {
    ...(t < WALK_END ? { ...walking.pose, torso: 2 } : t < TRY ? rest : t < INHALE ? tryPose : raised),
    rightArm: t < WALK_END ? walking.pose.rightArm : rightArm,
    leftArm: t < SHOUT ? (t < WALK_END ? walking.pose.leftArm : { swing: 6 + inhale * 14, bend: 10 + inhale * 15 }) : { swing: 30 + joy * 40, bend: 25 + joy * 20 },
    torso: t < INHALE ? 2 : -inhale * 5 + aim * 4,
    head: t < TRY ? 0 : t < INHALE ? 8 : -6,
  }
  const jump = Math.abs(Math.sin(span(t, FLASH2 + 0.3, FLASH2 + 1.5) * Math.PI * 2)) * 3 * during(t, FLASH2 + 0.3, FLASH2 + 1.6, 0.05)
  const face = t < WALK_END ? 'normal' : t < TRY ? 'normal' : t < INHALE ? 'worried' : t < SHOUT ? 'strain' : t < FLASH2 + 0.3 ? 'joy' : 'joy'
  const placement = { ...walking, y: GROUND, pose, face, lift: jump } as Placement & { face: 'normal' | 'worried' | 'joy' | 'smile' | 'sad'; lift: number }
  const hand = personRig({ ...placement, build: 'child', height: WIZARD_HEIGHT }).world.arms.right.end
  // 杖は まっすぐ のびる。先は 手から ななめ上
  const tip: readonly [number, number] = [hand[0] + 9, hand[1] - 8]
  return { ...placement, tip }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const w = wizardAt(t)
  const rig = personRig({ ...w, build: 'child', height: WIZARD_HEIGHT })
  const head = rig.world.head
  const wandTip: readonly [number, number] = w.tip
  // 時間とともに ゆうやけ から よるへ。ひかりが ひきたつ
  const time = mix(t, 0, 3, 1.2, 1.9)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={time} sun={[200, -60]} moon={[96, 14]} moonPhase="crescent" clouds={[]} />
        <VoiceRing t={t} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.2)}>
          <Person
            {...w}
            build="child"
            height={WIZARD_HEIGHT}
            look={{ ...LOOKS.boy, top: CLOTHES.purple.top, bottom: CLOTHES.purple.bottom }}
            headwear={<WizardHat />}
            tools={{ right: { kind: 'stick', tip: wandTip, ink: WAND } }}
          />
          <Question x={head[0] + 8} y={head[1] - 14} show={during(t, INHALE - 1.0, INHALE, 0.2)} t={t} size={5} />
        </Layer>
        <Spark t={t} from={wandTip} to={ORB1} start={FLY1} end={FLASH1} />
        <Spark t={t} from={wandTip} to={ORB2} start={FLY2} end={FLASH2} />
        <Orb t={t} at={ORB1} r={11} flashAt={FLASH1} />
        <Orb t={t} at={ORB2} r={13} flashAt={FLASH2} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.6, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ゆうぐれの はら', sound: 'pop' },
    { at: WALK_START, label: 'まほうつかいが あるいてくる' },
    { at: TRY, label: '杖を ふっても なにも おきない…' },
    { at: INHALE, label: 'いきを すって…', sound: 'pop' },
    { at: SHOUT, label: '口を あけて じゅもんを となえる!', sound: 'pop' },
    { at: FLASH1, label: 'ひかりが ぴかっ', sound: 'pop' },
    { at: FLASH2, label: 'もう ひとつ ぴかっ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '唱 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
