/*
 * 固(かためる): すなの お城を、まわりから ぎゅっと おして かためる。
 *
 * ほね(画と絵の対応)
 *   1・2・8画目 … 囗。お城を ぐるっと かこむ すなの かべ(左・上と右・下)
 *   3画目       … 古の よこ線。はたの ついた よこぼう(かざりの ひもを かける ぼう)
 *   4画目       … 古の たて線。お城の てっぺんに さした はたざお
 *   5・6・7画目 … 古の 口。お城の ほんまる(たて、上と右、した)
 *
 * ながれ
 *   すなの かべが せりあがり、中に お城が できる(まだ さらさらで ぐらぐら)
 *   → 子どもが あるいてきて、くずれそうな お城を 見て こまる
 *   → かべの よこから りょう手で ぎゅっ、ぎゅっと おして かためる(すなが おちなくなる)
 *   → お城が しっかり 立ち、子どもは とびはねて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「固」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Bucket, Dust, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Seashore, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '固'

/** くぎり の時間(秒) */
const WALL_UP = 1.0
const ARRIVE_FROM = 0.6
const ARRIVE_TO = 1.7
/** おして かためる ところ(1回 0.55秒) */
const PAT_FROM = 2.6
const PAT_PERIOD = 0.55
const PAT_COUNT = 4
const PAT_TO = PAT_FROM + PAT_PERIOD * PAT_COUNT
const HOP = PAT_TO + 0.5
const INK = 7.2
const DONE = 9.9
const DURATION = 10.6

const GROUND = 96
const KID_X = 8
/** かべの 左の 面(1画目の x) */
const WALL_X = 21.5

/** すな の 色: かわいた さらさら と、かためた しめった すな */
const SAND_DRY = '#f6e3b0'
const SAND_WET = '#dcbc83'
const SAND_EDGE = '#b8975a'
const WALL_OUTER = '#b8975a'
const WALL_INNER = '#d4b273'

/** どれくらい くずれそうか(1 = さらさら、0 = かたまった) */
function crumble(t: number): number {
  return 1 - span(t, PAT_FROM + 0.2, PAT_TO, easeInOut)
}

/** かべを おす しゅんかん(0〜1)。1回ごとに 山が ひとつ */
function press(t: number): number {
  if (t < PAT_FROM || t >= PAT_TO) return 0
  const p = ((t - PAT_FROM) / PAT_PERIOD) % 1
  return Math.sin(p * Math.PI)
}

/** すなの かべ(囗)。せりあがり、おされると ほんの少し ちぢむ */
function Walls({ t }: SceneProps) {
  const rise = span(t, 0, WALL_UP, backOut)
  const squeeze = Math.pow(press(t), 4) * 0.02
  return (
    <Layer scaleY={rise} scaleX={1 - squeeze} origin={[54.5, 92]}>
      {[1, 2, 8].map((n) => (
        <Bone key={`o${n}`} char={CHAR} n={n} color={WALL_OUTER} width={8.2} />
      ))}
      {[1, 2, 8].map((n) => (
        <Bone key={`i${n}`} char={CHAR} n={n} color={WALL_INNER} width={5.6} />
      ))}
    </Layer>
  )
}

/** お城: ほんまる(口)・はたざお(十 の たて)・ひもばた(十 の よこ) */
function Castle({ t }: SceneProps) {
  const c = crumble(t)
  const build = span(t, 0.5, 1.5, backOut)
  const body = mixColor(SAND_WET, SAND_DRY, c)
  const slump = 1 - 0.07 * c
  // ぐらぐら: くずれそうな ときは ざおが かたむいて ゆれる
  const tilt = c * (7 + wave(t, 0.9) * 2.5)
  const flutter = wave(t, 0.7) * 3
  const grains = c > 0.05 && build >= 1
  return (
    <>
      <Layer scale={build} origin={[54.5, 88]}>
        <Layer scaleY={slump} origin={[54.5, 88]}>
          {/* すなの おだい */}
          <path d="M25 89 Q29 78 38 77 H70 Q79 78 84 89 Z" fill={body} stroke={SAND_EDGE} strokeWidth="0.8" strokeLinejoin="round" />
          {/* ほんまる: 口 の かたち。ぎざぎざの やぐら つき */}
          <path d="M38 77 V57 H42 V59.5 H46 V57 H50 V59.5 H54 V57 H58 V59.5 H62 V57 H66 V59.5 H70 V77 Z" fill={body} stroke={SAND_EDGE} strokeWidth="0.8" strokeLinejoin="round" />
          <path d="M62 60 H70 V77 H62 Z" fill={SAND_EDGE} opacity="0.18" />
          <path d="M50 77 V69.5 Q54 64.5 58 69.5 V77 Z" fill="#6f5535" />
          <rect x="41" y="64" width="5" height="5" rx="1" fill="#6f5535" />
        </Layer>
        {/* はたざお と ひもばた */}
        <Layer rotate={tilt} origin={[54.5, 57]}>
          <Bone char={CHAR} n={4} color={PALETTE.bark} width={2.6} />
          <Bone char={CHAR} n={3} color={PALETTE.bark} width={1.8} />
          {[34, 42.5, 51, 60, 68, 75].map((x, i) => (
            <path
              key={x}
              d={`M${x - 3} ${38.4 - (x - 30) * 0.06} L${x + 3} ${38.2 - (x - 30) * 0.06} L${x + flutter * 0.2} ${46 - (x - 30) * 0.06 + Math.abs(wave(t + i * 0.3, 0.9)) * 1.2} Z`}
              fill={['#e5463b', '#ffd24a', '#4f9be0'][i % 3]}
            />
          ))}
        </Layer>
      </Layer>
      {/* さらさら おちる すな */}
      {grains &&
        [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const p = (t * 1.1 + i * 0.37) % 1
          const x = 39 + ((i * 11) % 31) + Math.sin(p * 6 + i) * 1.2
          return <circle key={i} cx={x} cy={60 + p * 28} r={0.9 + (i % 3) * 0.3} fill={SAND_EDGE} opacity={c * (1 - p) * 0.9} />
        })}
    </>
  )
}

/** 子ども の 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: 44 })
  const hang = { swing: 4, bend: 10 }
  const reach = span(t, ARRIVE_TO + 0.6, PAT_FROM, easeInOut) * (1 - span(t, PAT_TO, PAT_TO + 0.4, easeInOut))
  const hit = press(t)
  // 手は かべに ぎゅっと つく(はなす → おす)。右手の ほうが 少し 上
  const handX = WALL_X - 6 + hit * 6
  const arms: PersonPose = {
    rightArm: mixLimb(hang, { to: [handX, 68] }, reach),
    leftArm: mixLimb(hang, { to: [handX, 74] }, reach),
  }
  const joy = span(t, HOP - 0.2, HOP + 0.1)
  const hopP = span(t, HOP, HOP + 1.4)
  const lift = hopP > 0 && hopP < 1 ? Math.abs(Math.sin(hopP * Math.PI * 2)) * 7 : 0
  const up = { swing: 25, bend: 45 }
  const cheering: PersonPose = { rightArm: mixLimb(arms.rightArm ?? hang, up, joy), leftArm: mixLimb(arms.leftArm ?? hang, up, joy) }
  const walking = t < ARRIVE_TO
  const pose: PersonPose = walking ? { ...w.pose, head: 6 } : { ...cheering, torso: 16 * reach * (1 - joy), head: 8 * reach * (1 - joy) }
  const face = t < ARRIVE_TO - 0.3 ? 'normal' : t < PAT_FROM ? 'worried' : t < PAT_TO ? 'strain' : 'joy'
  return { ...w, y: GROUND, pose, lift, face } as const
}

/** ちょうど はなれた かべの 面の すなけむり */
function Puffs({ t }: SceneProps) {
  return (
    <>
      {Array.from({ length: PAT_COUNT }, (_, k) => {
        const at = PAT_FROM + PAT_PERIOD * (k + 0.5)
        const p = span(t, at, at + 0.4, easeOut)
        return p > 0 && p < 1 ? <Dust key={k} x={WALL_X + 1} y={63} p={p} /> : null
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const head = personRig({ ...kid, build: 'child' }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const gull = span(t, 3.4, 8.0)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Seashore t={t} horizon={30} shore={40} />
        <Bucket x={101} y={92} width={9} />
        {gull > 0 && gull < 1 && <Bird x={118 - gull * 130} y={12 + Math.sin(gull * 9) * 1.5} t={t} flying facing="left" />}
        <Castle t={t} />
        <Walls t={t} />
        <Layer opacity={span(t, ARRIVE_FROM - 0.1, ARRIVE_FROM + 0.15)}>
          <Person {...kid} look={LOOKS.boy} />
          <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, ARRIVE_TO, PAT_FROM + 0.2, 0.2)} />
          <Puffs t={t} />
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
    { at: 0, label: 'すなの かべが できる', sound: 'pop' },
    { at: ARRIVE_FROM, label: 'ぐらぐらの お城を 見て、こまる' },
    { at: PAT_FROM, label: 'まわりから ぎゅっ、ぎゅっと かためる', sound: 'pop' },
    { at: HOP, label: 'かたまった! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '固 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
