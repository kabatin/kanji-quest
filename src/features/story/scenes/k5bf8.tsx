/*
 * 寸(すん): てくびの すぐ 下に、ゆびを ぴたっ。そこまでの 長さが 一寸。
 *
 * ほね(画と絵の対応・ぶんけない字なので ぜんたいで 1つの絵)
 *   1画目(一)  … 子どもが まえに さしだした うで(てくび の ほうへ のびる よこ線)
 *   2画目(亅)  … 先生の からだ(てくびに ゆびを あてる ために すっと たつ)
 *   3画目(丶)  … てくびの 下に ぴたっと あてた ゆび(「ここ」の てん)
 *   (絵と 字は だいたい 同じ 場所・向き。人の 大きさは かえない)
 *
 * ながれ
 *   へや が できる → 元気の ない 男の子が あるいてくる(こまった顔、あせ)
 *   → 先生が にっこり むかえ、男の子は うでを さしだす
 *   → 先生が てくびの すぐ 下に ゆびを ぴたっ。どくん どくん(みゃく)
 *   → ちいさな 長さ「一寸」が めもりで わかる → 男の子は ほっと にっこり
 *   → ほね が ひかって、絵が うすくなり、字「寸」が のこる
 *
 * 人は Person。あるきは walk、うで は { to } で てくびへ。ふりむきは しない。
 * みゃく の わっか と めもり は ここで 描く(1回きり の もの)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Room, LOOKS, mixLimb, Person, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '寸'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STOP = 2.6
const OFFER = 3.0
const TOUCH = 3.8
const MEASURE = 5.4
const INK = 6.7
const DONE = 9.6
const DURATION = 10.4

const FLOOR = 96
const DOC_X = 35
const KID_X = 72
const DOC_HEIGHT = 58
const KID_HEIGHT = 44
/** 男の子の てくび(うでを まえに さしだした ところ) */
const WRIST: readonly [number, number] = [57.5, 68]
/** てくびの すぐ 下(ゆびを あてる ところ)。うで の すじ の すこし てまえ、てくび から ひとさしゆびの はば ぶん */
const FINGER: readonly [number, number] = [58.2, 68]
/** 一寸 の 長さ(てくび から ゆびまで) */
const SUN_LEN = 7

/** どくん どくん。てくびの まわりに 小さな わっかが ひろがる */
function Pulse({ t }: SceneProps) {
  const on = during(t, TOUCH + 0.25, MEASURE + 0.9, 0.2)
  if (on <= 0) return null
  return (
    <g opacity={on}>
      {[0, 0.5].map((offset) => {
        const p = (((t - TOUCH + offset * 1.1) % 1.1) + 1.1) % 1.1 / 1.1
        return <circle key={offset} cx={WRIST[0] - 1} cy={WRIST[1]} r={1.5 + p * 7} fill="none" stroke="#ef6f84" strokeWidth="0.9" opacity={(1 - p) * 0.9} />
      })}
    </g>
  )
}

/** てくび から ゆびまで の「一寸」を しめす めもり(上に ひらく かっこ) */
function Gauge({ t }: SceneProps) {
  const p = span(t, MEASURE, MEASURE + 0.5, backOut)
  const show = during(t, MEASURE, INK - 0.1, 0.2)
  if (show <= 0) return null
  const w = SUN_LEN * Math.max(0, p)
  const x0 = WRIST[0] - 1
  const y = WRIST[1] + 7
  return (
    <g opacity={show} stroke="#e0a02b" strokeWidth="1.2" strokeLinecap="round" fill="none">
      <path d={`M${x0} ${y - 1.8} V${y + 1.8} M${x0 + w + 1.4} ${y - 1.8} V${y + 1.8} M${x0} ${y} H${x0 + w + 1.4}`} />
      <path d={`M${x0} ${y - 3.6} L${x0} ${y - 1.8}`} strokeDasharray="0.8 1" opacity="0.6" />
    </g>
  )
}

/** 先生。にっこり むかえて、てくびに ゆびを あてる */
function doctorAt(t: number): PersonProps {
  const reach = span(t, OFFER + 0.2, TOUCH, easeInOut)
  const hang: Limb = { swing: 4, bend: 10 }
  const touch: Limb = { to: FINGER }
  const lean = mix(t, OFFER, TOUCH, 0, 7, easeInOut)
  return {
    x: DOC_X,
    y: FLOOR,
    build: 'adult',
    height: DOC_HEIGHT,
    facing: 'right',
    look: { ...LOOKS.woman, glasses: true },
    face: t >= MEASURE + 0.3 ? 'joy' : 'smile',
    gazeY: 0.6 * span(t, OFFER, TOUCH),
    lean,
    pose: { leftArm: mixLimb(hang, touch, reach), rightArm: { swing: 3, bend: 12 }, head: 6 * reach },
    opacity: span(t, 0.5, 0.8),
  }
}

/** 男の子。元気なく あるいてきて、うでを さしだし、さいごに ほっと わらう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 128, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const offer = span(t, OFFER, OFFER + 0.5, easeInOut)
  const hang: Limb = { swing: 3, bend: 8 }
  const out: Limb = { to: WRIST }
  const arrived = t >= STOP
  const face = t >= MEASURE + 0.6 ? 'smile' : t >= TOUCH ? 'surprised' : 'worried'
  return {
    ...walking,
    y: FLOOR,
    look: LOOKS.boy,
    face,
    gazeY: t >= OFFER ? 0.5 : 0,
    pose: arrived ? { rightArm: mixLimb(hang, out, offer), leftArm: hang, head: 4 * (1 - offer) } : { ...walking.pose, head: 8, torso: 5 },
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.1),
  }
}

/** まどの そとを とぶ 小鳥(にぎやかし) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.2, 4.2)
  if (p <= 0 || p >= 1) return null
  const x = 122 - p * 140
  const y = 16 + Math.sin(p * 6) * 3
  return (
    <g transform={`translate(${x} ${y})`} fill="#7c8fb0">
      <ellipse cx="0" cy="0" rx="2.6" ry="1.6" />
      <path d={`M-0.5 -0.5 Q-2 ${-4 * (0.5 + wave(t, 0.3) * 0.5)} -3.4 -1.6 Z`} />
      <path d="M-2.4 0 L-4.4 0.6 L-2.4 1 Z" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 3)
  const doc = doctorAt(t)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={span(t, 0, 0.5, easeOut)}>
          <Room floor={74} />
        </Layer>
        <Songbird t={t} />
        <Person {...doc} />
        <Person {...kid} />
        <Sweat t={t} x={kid.x - 5} y={FLOOR - 46} show={during(t, ARRIVE + 0.2, STOP + 0.4, 0.2)} />
        <Pulse t={t} />
        <Gauge t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'へや が できる', sound: 'pop' },
    { at: ARRIVE, label: '元気の ない 男の子が あるいてくる' },
    { at: OFFER, label: 'うでを さしだす', sound: 'pop' },
    { at: TOUCH, label: 'てくびの すぐ 下に ゆびを ぴたっ', sound: 'pop' },
    { at: MEASURE, label: 'そこまでの 長さが 一寸' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '寸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
