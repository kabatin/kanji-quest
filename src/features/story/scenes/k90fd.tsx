/*
 * 都(みやこ): おおぜいの 人が あつまる、大きな 町。
 *
 * ほね(画と絵の対応)
 *   1〜8画目(者) … 左がわ。町に ついた 子 と、あとから あつまってくる 人たち(子の からだは 5画目あたり)
 *   9・10画目   … まるい やねの 大きな 集会所(ドーム)
 *   11画目(丨)  … 町の まんなかに たつ 時計とう(高い とう)
 *
 * ながれ
 *   子が ひとりで 町に ついたが、だれも いなくて しずか → 「あれ?」と きょろきょろ
 *   → 道の むこうから 人が 1人ずつ あるいてきて、どんどん あつまる
 *   → まどに あかりが ついて 町が にぎやかに。子は うれしくて 手を あげて ぴょんぴょん
 *   → ほね が ひかって、絵が うすくなり、字「都」が のこる
 */
import { backOut, during, inkTiming, span, easeInOut, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, House, LOOKS, mixLimb, Person, posture, Question, turnAround, walk, type Build, type Expression, type Look } from '../sceneFigures'

const CHAR = '都'

/** くぎり の時間(秒) */
const ARRIVE = 2.0
/** 人が あるきはじめる */
const CROWD = 3.0
/** 子が 人の ほうへ むきなおる */
const TURN = 4.9
/** 町に あかりが つく */
const LIGHTS = 6.4
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
/** 子が たつ ところ(からだ が 5画目の あたり) */
const KID_X = 29

const WALL = '#f6e4c4'
const DOME = '#d9694f'

/** 時計とう。11画目の たて線の うえ に たつ。町の まんなか */
function ClockTower({ t, lit }: { readonly t: number; readonly lit: number }) {
  const pop = span(t, 0.1, 0.8, backOut)
  const hands = t * 0.6
  return (
    <Layer scaleY={pop} scaleX={0.7 + 0.3 * pop} origin={[69.5, GROUND]}>
      <rect x="65.5" y="33" width="8" height="63.5" rx="0.8" fill="#e9d3a8" />
      <rect x="65.5" y="33" width="3" height="63.5" fill="#d8bf90" />
      <path d="M64 34 L69.5 22 L75 34 Z" fill={DOME} stroke={DOME} strokeWidth="1" strokeLinejoin="round" />
      <circle cx="69.5" cy="42" r="3.4" fill="#fffaf0" stroke="#8c5b3c" strokeWidth="0.8" />
      <path d={`M69.5 42 L${69.5 + Math.sin(hands) * 2.4} ${42 - Math.cos(hands) * 2.4} M69.5 42 L${69.5 + Math.sin(hands * 12) * 1.6} ${42 - Math.cos(hands * 12) * 1.6}`} stroke="#5a3b2a" strokeWidth="0.6" strokeLinecap="round" />
      <rect x="67.5" y="52" width="4" height="6" rx="2" fill={lit > 0 ? '#ffd966' : '#a9bfd0'} />
      <path d="M67.8 96.5 v-7 a1.7 1.7 0 0 1 3.4 0 v7 Z" fill="#8c5b3c" />
    </Layer>
  )
}

/** まるい やねの 大きな 集会所。9・10画目の まるい ところ */
function Hall({ t, lit }: { readonly t: number; readonly lit: number }) {
  const pop = span(t, 0.3, 1.0, backOut)
  const glass = lit > 0 ? '#ffd966' : '#a9bfd0'
  return (
    <Layer scaleY={pop} scaleX={0.8 + 0.2 * pop} origin={[87, GROUND]}>
      <rect x="77" y="58" width="20" height="38.5" rx="1" fill={WALL} />
      <rect x="77" y="58" width="20" height="3" fill="#e4cfa4" />
      <path d="M75 59 A12 14 0 0 1 99 59 Z" fill={DOME} />
      <path d="M79 57 A9 10 0 0 1 87 47" fill="none" stroke="#f08a6c" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="86.4" y="35" width="1.2" height="4" fill="#8c5b3c" />
      <rect x="80" y="66" width="4.5" height="7" rx="2.2" fill={glass} />
      <rect x="89.5" y="66" width="4.5" height="7" rx="2.2" fill={glass} />
      <path d="M83.6 96.5 v-9 a3.4 3.4 0 0 1 6.8 0 v9 Z" fill="#8c5b3c" />
    </Layer>
  )
}

/** 町 ぜんたい。人が あつまると まどに あかりが つく */
function Town({ t }: SceneProps) {
  const lit = span(t, LIGHTS, LIGHTS + 0.3)
  return (
    <>
      <Hall t={t} lit={lit} />
      <ClockTower t={t} lit={lit} />
      {/* 人が あつまった ころ、小さな いえが ぽん と たつ */}
      <House x={53} y={93} width={11} wall="#fde7c8" roof="#5f8fd1" grow={span(t, LIGHTS - 0.3, LIGHTS + 0.4)} light={lit} />
      <House x={102} y={94} width={10} wall="#fff0cf" roof="#c8623f" grow={span(t, LIGHTS - 0.1, LIGHTS + 0.5)} light={lit} />
    </>
  )
}

/** 主役の 子。ひとりで ついて「あれ?」→ 人の ほうへ むきなおる → うれしくて ばんざい */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: KID_X, start: 0.4, end: ARRIVE, build: 'child', height: 44 })
  const face: Expression = t < ARRIVE ? 'normal' : t < CROWD + 0.6 ? 'worried' : t < TURN ? 'surprised' : 'joy'
  const turn = turnAround(t, TURN, 'right', 'front')
  const front = t >= TURN
  const up = span(t, TURN + 0.4, TURN + 1.0, easeInOut)
  const banzai = posture('banzai', 'front')
  const idle = { swing: 3, bend: 8 }
  const hop = Math.abs(wave(t - TURN - 1.0, 0.55)) * 3 * during(t, TURN + 1.0, INK - 0.2, 0.15)
  const pose = front
    ? { rightArm: mixLimb(idle, banzai.rightArm ?? idle, up), leftArm: mixLimb(idle, banzai.leftArm ?? idle, up) }
    : { ...w.pose, ...(t < ARRIVE ? {} : { rightArm: idle, leftArm: idle }), head: t < ARRIVE ? 4 : wave(t, 2.2) * 4 }
  const gaze = front ? 0 : undefined
  return <Person {...w} {...(front ? turn : {})} y={GROUND + 1} look={{ ...LOOKS.boy, top: CLOTHES.red.top }} pack="randoseru" face={face} gaze={gaze} gazeY={t < CROWD ? 0 : -0.3} lift={hop} pose={pose} />
}

interface Walker {
  readonly start: number
  readonly target: number
  readonly y: number
  readonly build: Build
  readonly height: number
  readonly look: Look
  readonly pack?: 'randoseru'
}

/** いちばん とおくまで 行く人から じゅんに 出てくる(おいこさない ように) */
const CROWD_PEOPLE: readonly Walker[] = [
  { start: CROWD, target: 100, y: 96.5, build: 'adult', height: 50, look: { ...LOOKS.man, top: CLOTHES.yellow.top } },
  { start: CROWD + 0.3, target: 88, y: 91, build: 'adult', height: 44, look: { ...LOOKS.woman, top: CLOTHES.green.top } },
  { start: CROWD + 0.6, target: 77, y: 96.5, build: 'child', height: 38, look: { ...LOOKS.girl, top: CLOTHES.purple.top }, pack: 'randoseru' },
  { start: CROWD + 0.9, target: 66, y: 91, build: 'elder', height: 44, look: LOOKS.grandma },
  { start: CROWD + 1.2, target: 56, y: 96.5, build: 'adult', height: 50, look: { ...LOOKS.woman, top: CLOTHES.pink.top } },
  { start: CROWD + 1.5, target: 45, y: 91, build: 'teen', height: 42, look: LOOKS.student },
]
/** あるく はやさ(1秒あたり) */
const SPEED = 30

/** あつまってくる 人たち。ついたら、てまえの 手を ふって あいさつ */
function Crowd({ t }: SceneProps) {
  return (
    <>
      {[...CROWD_PEOPLE].sort((a, b) => a.y - b.y).map((p) => {
        if (t < p.start) return null
        const arrive = p.start + (p.target + 14) / SPEED
        const w = walk(t, { from: -14, to: p.target, start: p.start, end: arrive, build: p.build, height: p.height, step: p.height * 0.42 })
        const greet = span(t, arrive + 0.05, arrive + 0.35)
        const hello = mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 150, bend: 20 + wave(t, 0.45) * 14 }, greet)
        return <Person key={p.target} {...w} y={p.y} look={p.look} pack={p.pack} face={greet > 0 ? 'smile' : 'normal'} pose={{ ...w.pose, leftArm: hello }} />
      })}
    </>
  )
}

/** 「あれ?」 */
function Wonder({ t }: SceneProps) {
  return <Question x={KID_X + 6} y={GROUND - 54} show={during(t, ARRIVE + 0.2, CROWD + 0.7, 0.2)} t={t} />
}

/** 町の そらを 小鳥が よこぎる(にぎやかし) */
function Flyer({ t }: SceneProps) {
  const p = span(t, 1.2, 4.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 120} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="right" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Town t={t} />
        <Flyer t={t} />
        <Crowd t={t} />
        <Kid t={t} />
        <Wonder t={t} />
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
    { at: 0, label: '町が たつ', sound: 'pop' },
    { at: 0.4, label: '子が ひとりで 町に ついた' },
    { at: ARRIVE, label: 'あれ? だれも いない', sound: 'pop' },
    { at: CROWD, label: 'おおぜいの 人が あつまってくる' },
    { at: LIGHTS, label: 'まどに あかりが ついて にぎやかな 町に', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '都 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
