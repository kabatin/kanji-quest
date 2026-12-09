/*
 * 劇(げき): がくげいかいの ぶたいで、とらと ぶたの おめんを かぶった 子が、紙の かたなで ちゃんばら。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)      … てんじょうから さがる ひも
 *   2画目(一)      … ひもに つるした 紙の かざり(ガーランド)
 *   3画目(ノ)      … 左がわの まく(ひだの すそ)の ふち
 *   4〜7画目       … 後ろの 大どうぐ(とらの もようを かいた いた)の 線
 *   8〜13画目      … ぶたいの まんなかの 2人(とらと ぶた)の あしもとの あたり(だいたい)
 *   14画目(丨)     … ぶたが まっすぐ 立てた 紙の かたな
 *   15画目(亅)     … 右がわの まく の ふち
 *
 * ながれ
 *   まくが あがり、とらの おめんの 子と ぶたの おめんの 子が どきどき しながら でてくる
 *   → ぶたが かたなを 立て、とらも かまえて、ちゃんと ぶつかる(カン!)
 *   → お客さんが はくしゅ。2人とも にっこり、紙ふぶきが ふる
 *   → ほね が ひかって、絵が うすくなり、字「劇」が のこる
 *
 * 人は Person(あるきは walk)。おめんは あたまの 上に ずらした かたち(顔の ひょうじょうが 見える)。
 * 紙の かたなは 手の 場所から のびる 物として この場面で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Person, personRig, Room, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '劇'

/** くぎり の時間(秒) */
const ENTER = 0.9
const STAND = 2.4
const READY = 3.2
const CLASH = 4.2
const CHEER = 5.2
const INK = 7.0
const DONE = 10.8
const DURATION = 11.5

const FLOOR = 96
const HEIGHT = 44
const TIGER_X = 47
const PIG_X = 83

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const RED = '#c9473f'
const RED_DARK = '#9f342f'
const GOLD = '#f2c14e'
const PAPER = '#fffdf3'
const PAPER_EDGE = '#cfc8b4'
const TIGER_ORANGE = '#f0a03a'
const PIG_PINK = '#f5a9b8'

/** きまった時間に きまった 値を 通り、あいだを なめらかに つなぐ */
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

/* ───── おめん(あたまの 上に ずらして かぶる。中心 0,0・半径 1。右むきの 形) ───── */

function TigerMask() {
  return (
    <g>
      <circle cx="-0.55" cy="-1.0" r="0.3" fill={TIGER_ORANGE} />
      <circle cx="0.35" cy="-1.1" r="0.3" fill={TIGER_ORANGE} />
      <circle cx="-0.55" cy="-1.0" r="0.15" fill="#fbd8a0" />
      <circle cx="0.35" cy="-1.1" r="0.15" fill="#fbd8a0" />
      <path d="M-1.05 -0.15 Q-1.05 -1.2 0 -1.2 Q1.0 -1.2 1.05 -0.55 L0.85 -0.45 Q0.1 -0.62 -0.4 -0.4 Q-0.8 -0.2 -1.05 -0.15 Z" fill={TIGER_ORANGE} />
      <path d="M-0.5 -1.15 L-0.35 -0.7 M0 -1.2 L0.05 -0.7 M0.5 -1.1 L0.45 -0.65" stroke="#3b2a22" strokeWidth="0.13" strokeLinecap="round" fill="none" />
    </g>
  )
}

function PigMask() {
  return (
    <g>
      <path d="M-0.75 -0.95 L-1.05 -0.5 L-0.55 -0.7 Z" fill={PIG_PINK} />
      <path d="M0.3 -1.15 L0.75 -0.95 L0.45 -0.7 Z" fill={PIG_PINK} />
      <path d="M-1.05 -0.15 Q-1.05 -1.2 0 -1.2 Q1.0 -1.2 1.05 -0.55 L0.85 -0.45 Q0.1 -0.62 -0.4 -0.4 Q-0.8 -0.2 -1.05 -0.15 Z" fill={PIG_PINK} />
      <ellipse cx="0.35" cy="-0.82" rx="0.34" ry="0.24" fill="#ee8ca1" />
      <circle cx="0.25" cy="-0.82" r="0.06" fill="#9f4a5e" />
      <circle cx="0.45" cy="-0.82" r="0.06" fill="#9f4a5e" />
    </g>
  )
}

/* ───── 紙の かたな(手の 場所から、角度 angle の むきへ。0 = 右、90 = 下、-90 = 上) ───── */

function PaperSword({ hand, angle, length }: { readonly hand: Pt; readonly angle: number; readonly length: number }) {
  const rad = (angle * Math.PI) / 180
  const dir: Pt = [Math.cos(rad), Math.sin(rad)]
  const side: Pt = [-dir[1], dir[0]]
  const at = (along: number, across: number): string => `${(hand[0] + dir[0] * along + side[0] * across).toFixed(2)} ${(hand[1] + dir[1] * along + side[1] * across).toFixed(2)}`
  const bladeFrom = 2.4
  return (
    <g>
      {/* にぎり */}
      <path d={`M${at(-4.2, -0.9)} L${at(bladeFrom, -0.9)} L${at(bladeFrom, 0.9)} L${at(-4.2, 0.9)} Z`} fill="#8c5b3c" />
      {/* ば(紙。先は とがる) */}
      <path d={`M${at(bladeFrom, -2.1)} L${at(length - 5, -1.9)} L${at(length, 0)} L${at(length - 5, 1.9)} L${at(bladeFrom, 2.1)} Z`} fill={PAPER} stroke={PAPER_EDGE} strokeWidth="0.5" strokeLinejoin="round" />
      {/* 紙を おった すじ */}
      <path d={`M${at(bladeFrom + 1, 0)} L${at(length - 2, 0)}`} stroke={PAPER_EDGE} strokeWidth="0.5" strokeLinecap="round" />
      {/* つば */}
      <path d={`M${at(bladeFrom - 0.6, -3.4)} L${at(bladeFrom + 0.9, -3.4)} L${at(bladeFrom + 0.9, 3.4)} L${at(bladeFrom - 0.6, 3.4)} Z`} fill={RED} />
    </g>
  )
}

/* ───── ぶたい ───── */

/** まく: 左右から ひらく。ふちが 3画目・15画目 */
function Curtains({ t }: SceneProps) {
  const open = span(t, 0, 0.9, easeOut)
  const sway = wave(t, 3.2) * 0.4
  return (
    <>
      {/* 左の まく */}
      <Layer scaleX={0.3 + 0.7 * open} origin={[0, 0]}>
        <path d="M0 0 L25 0 Q23 38 11 92 L0 92 Z" fill={RED} />
        <path d="M8 0 Q8 40 4 92 M16 0 Q15 42 8 92" stroke={RED_DARK} strokeWidth="1.2" fill="none" />
        <Bone char={CHAR} n={3} color={GOLD} width={2.4} />
      </Layer>
      {/* 右の まく */}
      <Layer scaleX={0.3 + 0.7 * open} origin={[109, 0]}>
        <path d="M109 0 L87 0 Q91 20 90.2 55 L90 91 L109 91 Z" fill={RED} />
        <path d="M101 0 Q102 40 100 91 M95 0 Q96 40 95 91" stroke={RED_DARK} strokeWidth="1.2" fill="none" />
        <Bone char={CHAR} n={15} color={GOLD} width={2.4} />
      </Layer>
      {/* まくの かざり(うえの ひだ) */}
      <path d={`M0 0 H109 V${6 + sway} Q82 ${10 + sway} 54.5 ${6 + sway} Q27 ${10 + sway} 0 ${6 + sway} Z`} fill={RED_DARK} opacity={open} />
    </>
  )
}

/** ひもに つるした 紙の かざり。うしろの 大どうぐの いた(とらの もよう) */
function StageSet({ t }: SceneProps) {
  const drop = span(t, 0.3, 1.0, backOut)
  return (
    <>
      <Layer scaleY={drop} origin={[48, 6]}>
        <Bone char={CHAR} n={1} color="#b89a70" width={1.1} />
        <Bone char={CHAR} n={2} color={GOLD} width={4.2} />
        <path d="M44 22 l2.4 3.4 l2.4 -3.4 M52 22 l2.4 3.4 l2.4 -3.4" fill="none" stroke={GOLD} strokeWidth="0.9" strokeLinejoin="round" />
      </Layer>
      <Layer scale={span(t, 0.5, 1.2, backOut)} origin={[42, 56]}>
        <rect x="23" y="26" width="38" height="30" rx="2" fill="#fbe9c4" stroke="#b78a54" strokeWidth="1.2" />
        {[4, 5, 6, 7].map((n) => <Bone key={n} char={CHAR} n={n} color={TIGER_ORANGE} width={2.4} />)}
      </Layer>
    </>
  )
}

/** ぶたいの ゆか。まえに ひかりの おび */
function Stage() {
  return (
    <>
      <rect x="0" y="86" width="109" height="23" fill="#c89a62" />
      <path d="M0 86 H109" stroke="#a5764b" strokeWidth="1" />
      <path d="M0 92 H109 M0 100 H109" stroke="#b58850" strokeWidth="0.7" />
      <path d="M0 104 H109 V109 H0 Z" fill="#8a5f3a" />
    </>
  )
}

/** お客さん: ぶたいの まえの あたまの かげ。ちゃんばらの あと はくしゅ する */
function Audience({ t }: SceneProps) {
  const clap = span(t, CHEER, CHEER + 0.3)
  const heads: readonly (readonly [number, number])[] = [[14, 6], [34, 4], [60, 5], [78, 3], [98, 6]]
  return (
    <>
      {heads.map(([x, h], i) => {
        const bob = clap * Math.max(0, wave(t + i * 0.13, 0.4)) * 1.6
        const hands = Math.abs(wave(t + i * 0.13, 0.4)) * clap
        return (
          <g key={x} transform={`translate(0 ${-bob})`}>
            <circle cx={x} cy={109 - h + 2} r="5" fill={i % 2 ? '#3d4a63' : '#4b3b4f'} />
            <rect x={x - 6.5} y={109 - h + 6} width="13" height="12" rx="4" fill={i % 2 ? '#3d4a63' : '#4b3b4f'} />
            {clap > 0 && (
              <>
                <circle cx={x - 1.6 - hands * 0.2} cy={109 - h - 5 - hands * 3} r="1.5" fill="#f8cfa6" />
                <circle cx={x + 1.6 + hands * 0.2} cy={109 - h - 5 - hands * 3} r="1.5" fill="#f8cfa6" />
              </>
            )}
          </g>
        )
      })}
    </>
  )
}

/** 紙ふぶき */
function Confetti({ t }: SceneProps) {
  const colors = [RED, GOLD, '#6ab7e8', '#7fcf8b', PIG_PINK]
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => {
        const start = CHEER + 0.15 + (i % 7) * 0.12
        const p = span(t, start, start + 2.4)
        if (p <= 0 || p >= 1) return null
        const x = 16 + ((i * 29) % 78) + Math.sin(p * 7 + i) * 3
        const y = -2 + p * 90
        return <rect key={i} x="-1" y="-0.6" width="2" height="1.2" rx="0.3" fill={colors[i % colors.length]} transform={`translate(${x} ${y}) rotate(${p * 300 + i * 40})`} />
      })}
    </>
  )
}

/** カン! ぶつかった しゅんかんの ひばな */
function Spark({ at, show }: { readonly at: Pt; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#ffb703" strokeWidth="1.1" strokeLinecap="round" transform={`translate(${at[0]} ${at[1]}) scale(${0.7 + (1 - show) * 0.8})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d={`M${Math.cos((a * Math.PI) / 180) * 2.6} ${Math.sin((a * Math.PI) / 180) * 2.6} L${Math.cos((a * Math.PI) / 180) * 5.4} ${Math.sin((a * Math.PI) / 180) * 5.4}`} />
      ))}
    </g>
  )
}

/* ───── 2人 ───── */

/** ちゃんばらの ぶつかる しゅんかん(CLASH から 0.7 びょう ごとに 3回) */
const HIT_EVERY = 0.7
const HITS = 3
/** うちあいが おちつく */
const CALM = CLASH + HIT_EVERY * HITS
/** うちあい の ふりの おおきさ(おちつくと 0) */
const swing = (t: number): number => (t < CLASH ? 0 : 1 - span(t, CALM - 0.5, CALM))
/** うちあい の 位相: 0 で ぶつかる、とちゅうは はなれる */
const hitWave = (t: number): number => Math.abs(Math.sin(((t - CLASH) / HIT_EVERY) * Math.PI))

/** ぶたの かたなを 立てる 手(ぶた が 右の 手で もつ。かたなは 14画目) */
const PIG_HAND: Pt = [73.5, 66]
const PIG_SWORD = 38
/** とらの 手: かまえ → ぶつかる */
const TIGER_READY: Pt = [58, 60]
const TIGER_HIT: Pt = [63.5, 64]
const TIGER_SWORD = 30

function tigerAt(t: number): { readonly props: PersonProps; readonly hand: Pt; readonly angle: number } {
  const w = walk(t, { from: -16, to: TIGER_X, start: ENTER, end: STAND - 0.1, build: 'child', height: HEIGHT, armSwing: 14 })
  const hang: Limb = w.pose.leftArm ?? { swing: 4, bend: 10 }
  const rest: Limb = { swing: 8, bend: 14 }
  const ready = mixLimb(rest, { to: TIGER_READY }, span(t, STAND + 0.1, READY, easeInOut))
  const strike = mixLimb(ready, { to: TIGER_HIT }, span(t, READY + 0.3, CLASH, easeOut))
  const arm: Limb = t < STAND - 0.1 ? hang : t < READY + 0.3 ? ready : strike
  const wiggle = swing(t) * hitWave(t)
  const hit = t >= CLASH ? { to: [TIGER_HIT[0] - wiggle * 5, TIGER_HIT[1] - wiggle * 7] as Pt } : null
  const limb: Limb = hit ?? arm
  const lean = mix(t, READY + 0.3, CLASH, 0, 6, easeOut) * (1 - span(t, CALM, CALM + 0.4))
  const face = t >= CHEER + 0.3 ? 'joy' : t >= CLASH + 2.0 ? 'smile' : t >= CLASH ? 'surprised' : 'worried'
  const props: PersonProps = {
    ...w,
    y: FLOOR,
    look: { ...LOOKS.boy, hairStyle: 'short' },
    face,
    gaze: 0,
    lean,
    headwear: <TigerMask />,
    pose: { ...w.pose, leftArm: limb, torso: lean * 0.5, head: t < STAND ? 8 : 0 },
  }
  const hand = personRig(props).world.arms.left.end as Pt
  const angle = t < STAND
    ? -72
    : keyed<number>(t, [[STAND, -72], [READY, -112], [READY + 0.3, -112], [CLASH, -48]], lerp) - (t >= CLASH ? swing(t) * (1 - hitWave(t)) * 22 : 0)
  return { props, hand, angle }
}

function pigAt(t: number): { readonly props: PersonProps; readonly hand: Pt; readonly angle: number } {
  const w = walk(t, { from: 126, to: PIG_X, start: ENTER, end: STAND - 0.1, build: 'child', height: HEIGHT, armSwing: 14 })
  const hang: Limb = w.pose.rightArm ?? { swing: 4, bend: 10 }
  const raise = span(t, STAND + 0.1, READY + 0.1, easeInOut)
  const arm: Limb = t < STAND - 0.1 ? hang : mixLimb({ swing: 8, bend: 14 }, { to: PIG_HAND }, raise)
  const wiggle = swing(t) * (1 - hitWave(t))
  const limb: Limb = t >= CLASH ? { to: [PIG_HAND[0] + wiggle * 3, PIG_HAND[1]] as Pt } : arm
  const face = t >= CHEER + 0.5 ? 'joy' : t >= CLASH + 1.0 ? 'smile' : t >= CLASH ? 'surprised' : 'worried'
  const props: PersonProps = {
    ...w,
    y: FLOOR,
    look: LOOKS.girl,
    face,
    gaze: 0,
    headwear: <PigMask />,
    pose: { ...w.pose, rightArm: limb, head: t < STAND ? 8 : 0 },
  }
  const hand = personRig(props).world.arms.right.end as Pt
  // かたなを 立てるまで: あるく ときは 下へ、そこから 上(むかって 左を とおって)へ
  const angle = t < STAND ? 252 : keyed<number>(t, [[STAND, 252], [READY + 0.1, 270]], lerp) + (t >= CLASH ? wiggle * 14 : 0)
  return { props, hand, angle }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const tiger = tigerAt(t)
  const pig = pigAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const hits = Array.from({ length: HITS }, (_, k) => CLASH + k * HIT_EVERY)
  const spark = Math.max(0, ...hits.map((h) => during(t, h - 0.02, h + 0.22, 0.05)))
  const cast = span(t, ENTER - 0.1, ENTER + 0.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={86} window={null} wall="#f3e2c0" floorColor="#c89a62" />
        <Stage />
        <StageSet t={t} />
        <Curtains t={t} />
        <Layer opacity={cast}>
          <Person {...pig.props} />
          <PaperSword hand={pig.hand} angle={pig.angle} length={t >= READY + 0.1 ? PIG_SWORD : 30} />
          <Person {...tiger.props} />
          <PaperSword hand={tiger.hand} angle={tiger.angle} length={TIGER_SWORD} />
          <Sweat t={t} x={TIGER_X - 4} y={52} show={during(t, ENTER + 0.4, CLASH, 0.3)} />
          <Sweat t={t} x={PIG_X + 4} y={52} show={during(t, ENTER + 0.4, CLASH, 0.3)} dir={1} />
          <Spark at={[72, 54]} show={spark} />
          <Hearts t={t} x={TIGER_X - 4} y={50} show={during(t, CHEER + 0.3, INK - 0.1, 0.3)} />
          <Hearts t={t} x={PIG_X - 3} y={50} show={during(t, CHEER + 0.5, INK - 0.1, 0.3)} />
        </Layer>
        <Audience t={t} />
        <Confetti t={t} />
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
    { at: 0, label: 'がくげいかい。ぶたいの まくが ひらく', sound: 'pop' },
    { at: ENTER, label: 'とらと ぶたの おめんの 子が でてくる' },
    { at: READY, label: '紙の かたなを かまえる' },
    { at: CLASH, label: 'ちゃんばら! カン!', sound: 'pop' },
    { at: CHEER, label: 'はくしゅ。紙ふぶきが ふる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '劇 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
