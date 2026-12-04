/*
 * 章(しょう): 子どもが うたを 10まで うたったら、ひとくぎり。
 *
 * ほね(画と絵の対応)
 *   2画目(よこ)   … 空に かかった「ごせんふ」の 上の 線(音ぷが 5こ ならぶ)
 *   5画目(よこ)   … ごせんふ の 下の 線(音ぷが 5こ ならぶ)
 *                     → 音ぷ は ぜんぶで 10こ。「音」の 部分 は うたの 音
 *   10画目(よこ)  … ひとくぎり の しるし(たて札)の よこ板
 *   11画目(たて)  … たて札の はしら。10この 音ぷ が そろうと、地面から ぐんと 立つ(十 = 10)
 *   1・3・4・6〜9画目 … 子どもと 音ぷ の まわり(うたう 子の 上に ひろがる 音)。ほねの ひかりで 字に なる
 *
 * ながれ
 *   子どもが あるいてきて、立ちどまり、すうっと 息を すう
 *   → 口を あけて うたう。ひとこえ ごとに 音ぷ が 空へ とんで、ごせんふ に ならんでいく(1…10)
 *   → 10こ めが ならんだら、「ひとくぎり」の たて札(十)が 地面から 立つ。子どもは 両手を あげて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「章」が のこる
 *
 * 人は Person(あるきは walk、うたう 口は face="joy")。音ぷ と たて札 と ごせんふ は ここで 描く。
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixPose, PALETTE, Person, personRig, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '章'

/** くぎり の時間(秒) */
const WALK_FROM = 0.2
const WALK_TO = 1.2
/** 息を すって、うたいはじめる */
const BREATH = 1.5
const SING = 2.1
/** 音ぷ 1こ ごとの あいだ と、とんでいく 時間 */
const NOTE_GAP = 0.45
const NOTE_FLY = 0.75
const NOTE_COUNT = 10
/** 10こめ が ならぶ しゅんかん(ここで たて札 が 立つ) */
const LAST_LAND = SING + NOTE_GAP * (NOTE_COUNT - 1) + NOTE_FLY
const POST = LAST_LAND + 0.2
const INK = 8.4
const DONE = 11.3
const DURATION = 12

const GROUND = 96
const KID_X = 17
const KID_HEIGHT = 44

/** ごせんふ の 線(2画目 と 5画目 を 通る) */
const STAFF_TOP: readonly [number, number] = [28, 21.9]
const STAFF_TOP_END: readonly [number, number] = [80.8, 18.3]
const STAFF_BOTTOM: readonly [number, number] = [14.8, 40.1]
const STAFF_BOTTOM_END: readonly [number, number] = [94.5, 35.3]
const NOTE_COLORS = ['#e8596b', '#f0a43a', '#4f9be0', '#55b86e', '#9a6bd1'] as const

type Pt = readonly [number, number]

/** 線の 上で x の ときの y */
function lineY(a: Pt, b: Pt, x: number): number {
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
}

/** 1こ めから 10こ め の 音ぷ が おさまる 場所(上の 線 に 5こ、下の 線 に 5こ) */
function notePlace(i: number): Pt {
  const col = i % 5
  if (i < 5) {
    const x = 36 + col * 11
    return [x, lineY(STAFF_TOP, STAFF_TOP_END, x) - 2.2]
  }
  const x = 24 + col * 14
  return [x, lineY(STAFF_BOTTOM, STAFF_BOTTOM_END, x) - 2.2]
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'smile' | 'normal' | 'joy' } {
  const w = walk(t, { from: -18, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  if (t < WALK_TO) return { ...w, y: GROUND, face: 'smile' }
  const singing = span(t, SING, SING + 0.2)
  const done = span(t, POST, POST + 0.4, easeOut)
  // 息を すうとき すこし 胸を はる。うたう あいだ は 音に あわせて ゆれる
  const breath = during(t, BREATH, SING, 0.15)
  const beat = singing * (1 - done) * wave(t, NOTE_GAP * 2)
  // 両手を 胸の まえに あてて うたう → 10こ そろうと ばんざい
  const chest: PersonPose = { leftArm: { swing: 34, bend: 80 }, rightArm: { swing: 26, bend: 80 }, torso: -2 - breath * 3 + beat * 1.5, head: -6 - breath * 5 + beat * 3 }
  const cheer: PersonPose = { leftArm: { to: [KID_X + 6, 34] }, rightArm: { to: [KID_X + 2, 35] }, head: -4 }
  const pose = mixPose(chest, cheer, done)
  return {
    ...w,
    y: GROUND,
    lift: done >= 1 ? Math.abs(wave(t - POST, 0.9)) * 1.6 : 0,
    pose,
    face: t < BREATH ? 'smile' : t < SING || done >= 0.5 ? (done >= 0.5 ? 'joy' : 'normal') : 'joy',
  }
}

/** 音ぷ 1こ。口から とんで、ごせんふ の 場所へ。ついたら ちょこんと はずむ */
function Note({ t, i, from }: { readonly t: number; readonly i: number; readonly from: Pt }) {
  const start = SING + NOTE_GAP * i
  const p = span(t, start, start + NOTE_FLY, easeOut)
  if (p <= 0) return null
  const [tx, ty] = notePlace(i)
  const landed = p >= 1
  // とちゅう は 空へ ふくらんで のぼる
  const x = from[0] + (tx - from[0]) * p + Math.sin(p * Math.PI) * 4
  const y = from[1] + (ty - from[1]) * p - Math.sin(p * Math.PI) * 7
  const pop = landed ? Math.max(0, 1 - (t - start - NOTE_FLY) * 3) * Math.sin((t - start - NOTE_FLY) * 22) * 1.2 : 0
  const size = Math.max(0.01, 0.4 + 0.6 * Math.min(1, p * 1.6))
  const color = NOTE_COLORS[i % NOTE_COLORS.length]
  const hover = landed ? wave(t + i * 0.3, 1.6) * 0.5 : 0
  return (
    <g transform={`translate(${x.toFixed(2)} ${(y + pop + hover).toFixed(2)}) scale(${size.toFixed(3)}) rotate(${(-12 + (1 - p) * 20).toFixed(1)})`}>
      <path d="M2.2 0 V-6.6 Q4.8 -5.8 4.6 -3.4" fill="none" stroke={color} strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="0" cy="0.4" rx="2.6" ry="1.9" fill={color} />
      <ellipse cx="-0.7" cy="-0.1" rx="0.8" ry="0.5" fill="#ffffff" opacity="0.55" />
    </g>
  )
}

/** 空の ごせんふ。うたいはじめる ころ、2本の 線が すうっと のびる */
function Staff({ t }: SceneProps) {
  const grow = span(t, BREATH - 0.2, SING + 0.4, easeOut)
  if (grow <= 0) return null
  return (
    <Layer opacity={grow} origin={[54, 30]} scaleX={0.7 + 0.3 * grow}>
      <Bone char={CHAR} n={2} color="#8d9ac0" width={0.9} />
      <Bone char={CHAR} n={5} color="#8d9ac0" width={0.9} />
    </Layer>
  )
}

/** ひとくぎり の たて札(十)。10こ そろうと 地面から ぐんと 立つ */
function Marker({ t }: SceneProps) {
  const rise = span(t, POST, POST + 0.55, backOut)
  if (rise <= 0) return null
  const board = span(t, POST + 0.25, POST + 0.7, backOut)
  return (
    <>
      <ellipse cx="54.4" cy="98.6" rx={7 * Math.min(1, rise)} ry="1.8" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} origin={[54.4, 100]}>
        <Bone char={CHAR} n={11} color={PALETTE.bark} width={4.4} />
      </Layer>
      <Layer scaleX={Math.max(0.01, board)} opacity={Math.min(1, board * 2)} origin={[54.4, 79]}>
        <Bone char={CHAR} n={10} color="#c98c58" width={4} />
        <Bone char={CHAR} n={10} color="#e0aa74" width={1.6} />
      </Layer>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  // 口の すこし まえ から 音ぷ が とびだす
  const mouth: Pt = [head[0] + 7, head[1] + 1]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Staff t={t} />
        <Marker t={t} />
        <Person {...kid} look={LOOKS.girl} />
        {Array.from({ length: NOTE_COUNT }, (_, i) => (
          <Note key={i} t={t} i={i} from={mouth} />
        ))}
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
    { at: 0, label: '子どもが あるいてくる', sound: 'pop' },
    { at: BREATH, label: '息を すって、うたいはじめる' },
    { at: SING, label: '音ぷ が 空へ とんでいく', sound: 'pop' },
    { at: POST, label: '10こ そろって ひとくぎり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '章 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
