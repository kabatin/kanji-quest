/*
 * 録(きろくする): おじさんが、かねの いたに、とんとん じを ほって のこす。
 *
 * ほね(画と絵の対応)
 *   金(1〜8画目)  … ひだりの「かねの いた」(きんいろ の いし ぶみ)。ほられた 字が ならぶ
 *   彔(9〜16画目) … みぎの おじさん。からだ が 12画目、ハンマーを ふりあげた うで・あたま が 9〜11画目あたり
 *                    (ぴったり では ない。だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   かねの いたが ぽん と 立つ → おじさんが あるいてきて、まっさらな いたを 見て 「うーん」
 *   → ノミを あてて、ハンマーで とんとん(ひばなが ちる)→ いたに 字が 1ぎょうずつ ほられていく
 *   → できた! おじさんが にっこり、いたが きらり と ひかる
 *   → ほね が ひかって、絵が うすくなり、字「録」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, PALETTE, Person, personRig, Question, shade, walk, type LimbAngles, type Point } from '../sceneFigures'

const CHAR = '録'

/** くぎり の時間(秒) */
const WALK_START = 0.8
const WALK_END = 2.3
/** ノミ と ハンマーを かまえる */
const READY = 2.9
/** 1かい うつ 間(秒)。さいしょの 1うち は READY の あと */
const BEAT = 0.27
const HITS = 12
const HITS_PER_ROW = 3
const CARVE = READY
const CARVE_END = CARVE + BEAT * HITS
const INK = 7.2
const DONE = 10.2
const DURATION = 10.9

const GROUND = 96
const MAN_X = 62
const MAN_HEIGHT = 58

/** かねの いた(金 の 場所) */
const PLATE = { x: 20, right: 52, top: 42, bottom: 86 } as const
/** ほる 行(いた の 上から)の y と、ほりはじめ・ほりおわり の x */
const ROWS = [56, 63, 70, 77] as const
const CUT_FROM = 47
const CUT_TO = 36

const GOLD = '#efc94c'
const GOLD_DARK = '#c99a2e'
const GOLD_LIGHT = '#fbe9a0'
const CARVED = '#7a5510'
const STEEL = '#aab4c2'
const STEEL_DARK = '#7d8898'
const HANDLE = '#a8794d'
const STONE = '#b9b3a8'

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const frac = (n: number) => n - Math.floor(n)
const lerpPoint = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** k うちめ(0はじまり)で、ノミの 先が あたる 点。同じ 行の なかで、左へ すすむ */
function chiselTarget(k: number): Point {
  const hit = Math.min(HITS - 1, Math.max(0, k))
  const row = Math.floor(hit / HITS_PER_ROW)
  const within = hit % HITS_PER_ROW
  return [CUT_FROM - ((CUT_FROM - CUT_TO) * within) / HITS_PER_ROW, ROWS[row]]
}

/** いま ノミの 先が ある 点。うちおわる たび、つぎの 点へ すべるように うごく(ハンマーが あがっている 間) */
function chiselTip(t: number): Point {
  const s = (t - CARVE) / BEAT
  const k = Math.floor(Math.max(0, s))
  const move = span(frac(Math.max(0, s)), 0.08, 0.45, easeInOut)
  return lerpPoint(chiselTarget(k - 1 < 0 ? 0 : k - 1), chiselTarget(k), k === 0 ? 1 : move)
}

/** ハンマーの 高さ(0 = ノミに あたっている、1 = いちばん 上)。うつ しゅんかん は 周期の おわり */
function hammerLift(t: number): number {
  if (t < CARVE) return 0.8 * span(t, READY - 0.6, READY, easeOut)
  if (t >= CARVE_END) return 0
  const u = frac((t - CARVE) / BEAT)
  if (u < 0.55) return easeOut(u / 0.55)
  if (u < 0.7) return 1
  return 1 - easeIn((u - 0.7) / 0.3)
}

/** 行 row が どこまで ほれたか(0〜1)。うった しゅんかん に ぐっと ふえる */
function rowProgress(t: number, row: number): number {
  const s = (t - CARVE) / BEAT
  if (s < 0) return 0
  const done = Math.min(HITS, Math.floor(s) + span(frac(s), 0.9, 1))
  return clamp01((done - row * HITS_PER_ROW) / HITS_PER_ROW)
}

/** かねの いた。ぽん と 立つ。ほられた 字 と、できあがりの ひかり つき */
function Plate({ t }: SceneProps) {
  const pop = span(t, 0, 0.7, backOut)
  const shine = span(t, CARVE_END + 0.9, CARVE_END + 1.7)
  const w = PLATE.right - PLATE.x
  const h = PLATE.bottom - PLATE.top
  return (
    <Layer scale={pop} origin={[(PLATE.x + PLATE.right) / 2, 92]}>
      <ellipse cx={(PLATE.x + PLATE.right) / 2} cy="97.6" rx="21" ry="2.6" fill="#000000" opacity="0.1" />
      {/* だい(いし) */}
      <path d={`M${PLATE.x - 3} 96.5 L${PLATE.x - 1} 84 L${PLATE.right + 1} 84 L${PLATE.right + 3} 96.5 Z`} fill={STONE} />
      <path d={`M${PLATE.x - 1} 84 L${PLATE.right + 1} 84 L${PLATE.right + 1.4} 87 L${PLATE.x - 1.4} 87 Z`} fill={shade(STONE, 0.15)} />
      {/* いた(かね) */}
      <rect x={PLATE.x} y={PLATE.top} width={w} height={h} rx="3" fill={GOLD_DARK} />
      <rect x={PLATE.x + 1.6} y={PLATE.top + 1.6} width={w - 3.2} height={h - 3.2} rx="2" fill={GOLD} />
      <rect x={PLATE.x + 3} y={PLATE.top + 3} width="3.2" height={h - 6} rx="1.6" fill={GOLD_LIGHT} opacity="0.55" />
      {/* ほられた 字(1行ずつ、ほった ところまで) */}
      {ROWS.map((y, row) => {
        const p = rowProgress(t, row)
        if (p <= 0) return null
        const cut = CUT_FROM - (CUT_FROM - CUT_TO) * p
        return (
          <g key={y} fill="none" stroke={CARVED} strokeLinecap="round" strokeWidth="1.5">
            <path d={`M${CUT_FROM} ${y} H${cut}`} />
            <path d={`M${CUT_FROM - 5} ${y - 3.4} V${y + 3.4}`} opacity={clamp01(p * 3)} />
            <path d={`M${CUT_TO + 3} ${y + 3.4} L${CUT_TO + 6} ${y - 0.4}`} opacity={clamp01((p - 0.66) * 3)} />
          </g>
        )
      })}
      {/* できあがりの きらり。ななめの ひかりが いたを よこぎる */}
      {shine > 0 && shine < 1 ? (
        <g opacity={Math.sin(shine * Math.PI) * 0.8} transform={`translate(${mix(t, CARVE_END + 0.9, CARVE_END + 1.7, PLATE.x - 8, PLATE.right + 4)} 0)`}>
          <path d={`M0 ${PLATE.top + 2} L5 ${PLATE.top + 2} L${5 - 8} ${PLATE.bottom - 2} L${-8} ${PLATE.bottom - 2} Z`} fill="#ffffff" opacity="0.7" />
        </g>
      ) : null}
    </Layer>
  )
}

/** ノミ。先が いた に あたり、おしりが みぎうえ へ のびる */
function Chisel({ tip, end }: { readonly tip: Point; readonly end: Point }) {
  const grip: Point = lerpPoint(tip, end, 0.45)
  return (
    <g strokeLinecap="round">
      <path d={`M${tip[0]} ${tip[1]} L${grip[0]} ${grip[1]}`} stroke={STEEL} strokeWidth="1.6" />
      <path d={`M${grip[0]} ${grip[1]} L${end[0]} ${end[1]}`} stroke={STEEL_DARK} strokeWidth="2" />
      <circle cx={end[0]} cy={end[1]} r="1.3" fill={STEEL_DARK} />
    </g>
  )
}

/** ハンマー。head が あたま の まんなか、hand が にぎる 場所 */
function Hammer({ head, hand }: { readonly head: Point; readonly hand: Point }) {
  const angle = (Math.atan2(hand[1] - head[1], hand[0] - head[0]) * 180) / Math.PI
  return (
    <g transform={`translate(${head[0]} ${head[1]}) rotate(${angle})`}>
      <path d={`M0 0 H${Math.hypot(hand[0] - head[0], hand[1] - head[1]) + 2.5}`} stroke={HANDLE} strokeWidth="1.7" strokeLinecap="round" />
      <rect x="-2" y="-3.2" width="4" height="6.4" rx="1" fill={STEEL_DARK} />
      <rect x="-2" y="-3.2" width="1.8" height="6.4" rx="0.9" fill={STEEL} />
    </g>
  )
}

/** うった しゅんかん の ひばな。ノミの 先から ぱっと ちる */
function Sparks({ t, tip }: { readonly t: number; readonly tip: Point }) {
  const s = (t - CARVE) / BEAT
  if (s < 1 || t > CARVE_END + 0.2) return null
  const p = frac(s) / 0.35
  if (p >= 1) return null
  return (
    <g stroke="#ffcf3a" strokeWidth="1" strokeLinecap="round" opacity={1 - p}>
      {[-70, -35, 5, 40].map((deg) => {
        const rad = (deg * Math.PI) / 180
        const near = 1.4 + p * 3
        const far = near + 2.2
        return <path key={deg} d={`M${tip[0] - Math.cos(rad) * near} ${tip[1] - Math.sin(rad) * near} L${tip[0] - Math.cos(rad) * far} ${tip[1] - Math.sin(rad) * far}`} />
      })}
    </g>
  )
}

/** おじさんの 手の 点(ノミを にぎる 手 と ハンマーを にぎる 手)と ハンマーの 場所 */
function tools(t: number) {
  const tip = chiselTip(t)
  const chiselEnd: Point = [tip[0] + 6, tip[1] - 7]
  const lift = hammerLift(t)
  // ハンマーの あたまは、あたって いる ときは ノミの おしり、あげると みぎうえ へ はなれる
  const head: Point = [chiselEnd[0] + 1 + lift * 2, chiselEnd[1] - 1.5 - lift * 4]
  const hammerHand: Point = [head[0] + 4, head[1] + 3 - lift * 2]
  const chiselHand: Point = lerpPoint(tip, chiselEnd, 0.45)
  return { tip, chiselEnd, head, hammerHand, chiselHand }
}

function ManScene({ t }: SceneProps) {
  const walking = walk(t, { from: 126, to: MAN_X, start: WALK_START, end: WALK_END, build: 'adult', height: MAN_HEIGHT, armSwing: 20 })
  const hang: LimbAngles = { swing: 4, bend: 10 }
  const gear = tools(t)
  const ready = span(t, WALK_END + 0.1, READY, easeInOut)
  const putDown = span(t, CARVE_END + 0.25, CARVE_END + 0.85, easeInOut)
  const carving = t >= WALK_END
  // ひだりが ノミ(むこうがわ の うで)、みぎが ハンマー(てまえ の うで)
  const leftWalk = walking.pose.leftArm ?? hang
  const rightWalk = walking.pose.rightArm ?? hang
  // まぜる は 2つ だけ(入れこに しない): かまえる まえ は「あるき → 手の 点」、おわった あと は「手の 点 → たらす」
  const leftArm = putDown > 0 ? mixLimb({ to: gear.chiselHand }, hang, putDown) : mixLimb(leftWalk, { to: gear.chiselHand }, ready)
  const rightArm = putDown > 0 ? mixLimb({ to: gear.hammerHand }, hang, putDown) : mixLimb(rightWalk, { to: gear.hammerHand }, ready)
  const hammering = t >= CARVE && t < CARVE_END
  const face = t < WALK_END ? 'normal' : t < CARVE ? 'worried' : hammering ? 'strain' : t < CARVE_END + 0.25 ? 'normal' : 'joy'
  const pose = carving ? { leftArm, rightArm, torso: 9 * (1 - putDown), head: 6 * (1 - putDown) } : { ...walking.pose, torso: 2 }
  const man = { ...walking, y: GROUND, face, pose } as const
  const head = personRig(man).world.head
  const holding = ready > 0.5 && putDown < 0.3
  return (
    <>
      <Person {...man} look={{ hair: PALETTE.hairDark, top: '#d9833c', bottom: '#4b5f86' }} />
      {holding ? (
        <>
          <Chisel tip={gear.tip} end={gear.chiselEnd} />
          <Hammer head={gear.head} hand={gear.hammerHand} />
          <Sparks t={t} tip={gear.tip} />
        </>
      ) : null}
      <Question x={head[0] - 4} y={head[1] - 12} show={during(t, WALK_END + 0.05, READY, 0.2)} t={t} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Plate t={t} />
        <ManScene t={t} />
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
    { at: 0, label: 'かねの いたが 立つ', sound: 'pop' },
    { at: WALK_START, label: 'おじさんが あるいてくる' },
    { at: READY, label: 'ノミを あてて、とんとん', sound: 'pop' },
    { at: CARVE_END + 0.3, label: '字が ほれた! いたが きらり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '録 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
