/*
 * 敵(てき): けんどうの しあい。ぼうを かまえて、てき と まっすぐ むきあう。
 *
 * ほね(画と絵の対応)
 *   1〜11画目(啇) … 左がわ。しあいに のぞむ 子(「わたし」)と、かまえた たけの ぼう(しない)のあたり
 *   12〜15画目(攵) … 右がわ。おおきな あいて(てき)。ぼうを 下げて(げだん)かまえる すがたの あたり
 *                      (14画目 の ななめの線 は、あいての しない が 下へ のびる 向きと だいたい 同じ)
 *
 * ながれ
 *   どうじょう(けんどうの へや)が できる
 *   → 子が ぼうを もって あるいてくる(たのしそう)
 *   → 右から 大きな あいてが あらわれる。子は「はっ」と して、こまった 顔 / あせ
 *   → でも ぼうを かまえ なおして、ぐっと 力を 入れる
 *   → まっすぐ むきあって、ふたりとも 顔が ひきしまり、子は にっと わらう(よし、やるぞ)
 *   → ほね が ひかって、絵が うすくなり、字「敵」が のこる
 *
 * 人は Person。あるきは walk。ぼうは tools の 'stick'(両手 を ぼうに そえる)。
 * どうじょう の かべ・ゆか は Room。かざり の はた と ゆかの いたの すじ は ここで 描く。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, Notice, Person, personRig, Room, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '敵'

/** くぎり の時間(秒) */
const KID_IN = 0.7
const KID_STOP = 2.3
const FOE_IN = 1.6
const FOE_STOP = 3.0
/** あいてに 気づく → こまる */
const NOTICE = 3.0
const WORRY = 3.3
/** かまえなおす */
const RAISE = 4.1
const RAISE_DONE = 4.8
/** むきあって 顔が ひきしまる → わらう */
const SMILE = 6.2
const INK = 7.0
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const KID_HEIGHT = 51
const FOE_HEIGHT = 58
/** 子が 立つ場所(こし の x) と、あいての 場所 */
const KID_X = 24
const FOE_X = 80

const FLOOR_LINE = '#b88a58'
const BANNER = '#c8473d'
const BANNER_EDGE = '#f4f1ea'
const FOE_LOOK = { ...LOOKS.man, top: '#f4f1ea', bottom: '#2f3f66' } as const
const KID_LOOK = { ...LOOKS.student, bottom: '#2f3f66' } as const

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** ぼうを もつ かたち。grip = 手元(せなか がわ の 手)、aim = 先へ のびる むき(背の高さ を 1 と した ずれ) */
type Hold = { readonly grip: Pt; readonly aim: Pt }
/** 背の高さ に 対する わりあい(右むき の とき。左むき は x を 反対に) */
const CARRY: Hold = { grip: [0.1, 0.55], aim: [0.38, 0.5] }
const KAMAE: Hold = { grip: [0.17, 0.6], aim: [0.6, -0.12] }
const GEDAN: Hold = { grip: [0.14, 0.57], aim: [0.33, 0.45] }
/** 先がわ の 手は、手元より 少し 先を にぎる(ぼう の 長さ に 対する わりあい) */
const FRONT_HAND = 0.16

function mixHold(a: Hold, b: Hold, k: number): Hold {
  return { grip: lerpPt(a.grip, b.grip, k), aim: lerpPt(a.aim, b.aim, k) }
}

type Shinai = {
  readonly pose: { readonly leftArm: Limb; readonly rightArm: Limb }
  readonly tool: PersonProps['tools']
  readonly tip: Pt
}

/** その人の 手 と 先 の 場所を きめる。dir = 1 で 右むき、-1 で 左むき */
function shinaiFor(x: number, height: number, dir: 1 | -1, hold: Hold, bob: number): Shinai {
  const grip: Pt = [x + dir * hold.grip[0] * height, GROUND - hold.grip[1] * height]
  const tip: Pt = [grip[0] + dir * hold.aim[0] * height, grip[1] + hold.aim[1] * height - bob]
  const front: Pt = [grip[0] + (tip[0] - grip[0]) * FRONT_HAND * 1.6, grip[1] + (tip[1] - grip[1]) * FRONT_HAND * 1.6]
  // 右むき は 左手 が てまえ。左むき は 右手 が てまえ(てまえ の 手 が 手元)
  const near: Limb = { to: grip }
  const far: Limb = { to: front }
  const pose = dir === 1 ? { leftArm: near, rightArm: far } : { leftArm: far, rightArm: near }
  const side = dir === 1 ? 'left' : 'right'
  return { pose, tool: { [side]: { kind: 'stick', tip } }, tip }
}

/** かまえた ときの 足(あるいている あいだ は あるき の ままに) */
function stance(k: number, moving: boolean) {
  if (moving || k <= 0) return {}
  return { leftLeg: { swing: 10 * k, bend: 0 }, rightLeg: { swing: -12 * k, bend: 6 * k } }
}

/** 子(「わたし」) の 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: KID_X - 46, to: KID_X, start: KID_IN, end: KID_STOP, build: 'teen', height: KID_HEIGHT, armSwing: 8 })
  const raise = span(t, RAISE, RAISE_DONE, easeInOut)
  const bob = t >= RAISE_DONE ? wave(t, 1.4) * 0.9 * span(t, RAISE_DONE, RAISE_DONE + 0.4) : 0
  const gear = shinaiFor(walking.x, KID_HEIGHT, 1, mixHold(CARRY, KAMAE, raise), bob)
  const face = t >= SMILE ? 'smile' : t >= RAISE - 0.2 ? 'strain' : t >= WORRY ? 'worried' : t >= NOTICE ? 'surprised' : 'smile'
  // こまった ときは 少し 下を むき、かまえると 前を 見る
  const lean = mix(t, WORRY, WORRY + 0.4, 0, -3) * (1 - span(t, RAISE, RAISE + 0.4)) + span(t, RAISE, RAISE_DONE) * 3
  const person: PersonProps = {
    ...walking,
    y: GROUND,
    look: KID_LOOK,
    face: t >= RAISE_DONE && t < SMILE ? 'normal' : face,
    lean,
    // かまえると、すこし あしを ひらく(まえあし・うしろあし)
    pose: { ...walking.pose, ...gear.pose, head: t >= WORRY && t < RAISE ? 6 : 0, ...stance(raise, walking.moving) },
    tools: gear.tool,
  }
  return { person, tip: gear.tip }
}

/** あいて(大きな おとな) の 場所と かっこう。右から あるいてきて、ぼうを 下げて かまえる */
function foeAt(t: number) {
  const walking = walk(t, { from: FOE_X + 56, to: FOE_X, start: FOE_IN, end: FOE_STOP, build: 'adult', height: FOE_HEIGHT, armSwing: 6 })
  const set = span(t, FOE_STOP, FOE_STOP + 0.6, easeInOut)
  const gear = shinaiFor(walking.x, FOE_HEIGHT, -1, mixHold(CARRY, GEDAN, set), 0)
  const person: PersonProps = {
    ...walking,
    y: GROUND,
    look: FOE_LOOK,
    face: t >= SMILE + 0.3 ? 'smile' : 'normal',
    pose: { ...walking.pose, ...gear.pose },
    tools: gear.tool,
  }
  return person
}

/** どうじょう の かざり。かべの 赤い はた(文字 は なし) と、ゆかの いた の すじ */
function Dojo({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const sway = wave(t, 3.2) * 0.8
  return (
    <>
      <Layer opacity={span(t, 0, 0.4)}>
        <Room floor={70} window={null} />
        {[8, 36, 64, 92].map((x) => (
          <path key={x} d={`M${x} 71.5 L${x - 7 + (x - 54) * -0.16} 99`} stroke={FLOOR_LINE} strokeWidth="0.5" opacity="0.7" />
        ))}
      </Layer>
      <Layer scaleY={rise} origin={[54.5, 8]} rotate={sway * 0.3}>
        <rect x="49" y="6" width="11" height="22" rx="1" fill={BANNER} />
        <rect x="49" y="6" width="11" height="2.2" fill={BANNER_EDGE} />
        <rect x="49" y="25.8" width="11" height="2.2" fill={BANNER_EDGE} />
        <circle cx="54.5" cy="16.5" r="3" fill={BANNER_EDGE} />
      </Layer>
    </>
  )
}

/** むきあった ふたりの あいだに、ぴりっと した 空気(ちいさな 線が ちかちか) */
function Clash({ t }: SceneProps) {
  const show = during(t, RAISE_DONE, SMILE + 0.3, 0.3)
  if (show <= 0) return null
  const flick = 0.5 + 0.5 * Math.abs(wave(t, 0.5))
  return (
    <g opacity={show * flick} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
      <path d="M51 50 L51 55 M46 52 L48 55.6 M56 52 L54 55.6" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const foe = foeAt(t)
  const kidHead = personRig(kid.person).world.head
  const kidPop = span(t, KID_IN - 0.1, KID_IN + 0.15)
  const foePop = span(t, FOE_IN - 0.1, FOE_IN + 0.15)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Dojo t={t} />
        <Layer opacity={foePop}>
          <Person {...foe} />
        </Layer>
        <Clash t={t} />
        <Layer opacity={kidPop}>
          <Person {...kid.person} />
          <Notice x={kidHead[0] + 2} y={kidHead[1] - 5} r={7} show={during(t, NOTICE, WORRY + 0.2, 0.15)} dir={1} />
          <Sweat t={t} x={kidHead[0] - 5} y={kidHead[1] - 4} show={during(t, WORRY, RAISE + 0.1, 0.2)} dir={-1} />
        </Layer>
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
    { at: 0, label: 'けんどうの どうじょう が できる', sound: 'pop' },
    { at: KID_IN, label: '子が ぼうを もって あるいてくる' },
    { at: NOTICE, label: '大きな あいてが あらわれて、はっと する', sound: 'pop' },
    { at: RAISE, label: 'ぐっと 力を 入れて、ぼうを かまえる' },
    { at: SMILE, label: 'まっすぐ むきあう。よし、やるぞ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '敵 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
