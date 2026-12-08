/*
 * 夢(ゆめ): よるの ふとんで ねむる 子が、目を とじて ふしぎな せかいを 見る。
 *
 * ほね(画と絵の対応)
 *   1〜3画目   … ゆめの くもの 上の ほうの ふち(にじ・星の あたり)
 *   4〜8画目   … ゆめの くもの まんなか(目の ような 形)。ひらいた 目の かわりに 虹と 鳥が うつる
 *   9・10画目  … かけぶとん の まるい もりあがり
 *   11〜13画目 … まどの 外の 三日月(夕)
 *
 * ながれ
 *   ゆうぐれの へや。ふとんに はいった 子が ねむそうに あくびを する
 *   → 夜に なって 月が のぼる。子は 目を とじて すやすや。ゆめの もやもや が あたまから ふわふわ のぼる
 *   → ゆめの くもが ふくらんで、中に 虹と 星と 小鳥。子は ぐっすり、ほほえんで ねむる
 *   → ほね が ひかって、絵が うすくなり、字「夢」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, LOOKS, Moon, PALETTE, Person, personRig, Room, Sigh, Stars, lieDown } from '../sceneFigures'

const CHAR = '夢'

/** くぎり の時間(秒) */
const YAWN = 0.9
const CLOSE = 2.6
const BUBBLES = 3.0
const CLOUD = 4.0
const INK = 7.2
const DONE = 9.8
const DURATION = 10.5

const MATTRESS_TOP = 85
const FLOOR = 90
const CLOUD_FILL = '#f4f8ff'
const CLOUD_SHADE = '#d6e3fa'
const BLANKET = '#6fa8e8'
const BLANKET_DARK = '#5189cc'
const PILLOW = '#ffffff'

/** にじ の 色(外 から) */
const RAINBOW = ['#f0646a', '#f7b24f', '#ffe36b', '#7ccf8a', '#6db6f0']

function Bed() {
  return (
    <>
      <rect x="27" y="74" width="4" height="23" rx="1.4" fill={PALETTE.furnitureDark} />
      <rect x="27" y="85" width="74" height="9" rx="2" fill={PALETTE.furniture} />
      <rect x="29" y="83" width="70" height="3.4" rx="1.5" fill="#f3e3c8" />
      <rect x="28" y="93" width="4" height="4" fill={PALETTE.furnitureDark} />
      <rect x="96" y="93" width="4" height="4" fill={PALETTE.furnitureDark} />
    </>
  )
}

/** かけぶとん。子の むね から 下を おおう。あたまは 出したまま */
function Blanket({ t }: SceneProps) {
  const pull = span(t, 0.2, 1.2, easeOut)
  return (
    <Layer scaleX={pull} origin={[94, 85]}>
      <path d="M50 85.4 Q49.5 73.5 59 73.2 L82 74 Q95 75 94.5 85.4 Z" fill={BLANKET} />
      <path d="M50 85.4 Q49.6 78 53 75.5 Q56 80 56 85.4 Z" fill="#ffffff" opacity="0.5" />
      <path d="M66 79 q4 -2 8 0 M78 80 q4 -2 8 0" fill="none" stroke={BLANKET_DARK} strokeWidth="1.2" strokeLinecap="round" />
    </Layer>
  )
}

function dreamFace(t: number) {
  if (t < YAWN) return 'sleepy' as const
  if (t < CLOSE) return 'sleepy' as const
  return 'closed' as const
}

/** ゆめ の くも。小さな 丸を かさねた ふくろ(まるい ふち) */
function DreamCloud({ t }: SceneProps) {
  const grow = span(t, CLOUD, CLOUD + 0.8, backOut)
  if (grow <= 0) return null
  const bob = wave(t, 2.6) * 0.8
  const bits: ReadonlyArray<readonly [number, number, number]> = [
    [32, 38, 8], [42, 28, 10], [56, 22, 11], [70, 26, 10], [80, 36, 9], [66, 42, 8], [48, 42, 8],
  ]
  const rain = span(t, CLOUD + 0.5, CLOUD + 1.6)
  const star = (cx: number, cy: number, r: number) => `M${cx} ${cy - r} L${cx + r * 0.3} ${cy - r * 0.3} L${cx + r} ${cy} L${cx + r * 0.3} ${cy + r * 0.3} L${cx} ${cy + r} L${cx - r * 0.3} ${cy + r * 0.3} L${cx - r} ${cy} L${cx - r * 0.3} ${cy - r * 0.3} Z`
  const bx = mix(t, CLOUD + 1, DONE, 34, 80)
  return (
    <Layer scale={grow} origin={[44, 50]} y={bob}>
      <g fill={CLOUD_SHADE}>
        {bits.map(([cx, cy, r]) => (
          <circle key={`s${cx}`} cx={cx} cy={cy + 1.6} r={r} />
        ))}
      </g>
      <g fill={CLOUD_FILL}>
        {bits.map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} />
        ))}
        <rect x="36" y="32" width="38" height="16" rx="6" />
      </g>
      {/* ゆめの 中: にじ・星・小鳥 */}
      {RAINBOW.map((color, i) => (
        <path key={color} d={`M${40 + i * 2.6} 44 A${16 - i * 2.6} ${16 - i * 2.6} 0 0 1 ${72 - i * 2.6} 44`} pathLength={1} fill="none" stroke={color} strokeWidth="2.6" strokeDasharray="1 1" strokeDashoffset={1 - rain} />
      ))}
      <path d={star(38, 26, 3.4)} fill="#ffd24a" opacity={0.6 + 0.4 * wave(t, 0.9)} />
      <path d={star(74, 24, 2.6)} fill="#ffd24a" opacity={0.6 + 0.4 * wave(t, 0.9, 0.5)} />
      <Bird x={bx - 8} y={30 - Math.sin(t * 3) * 1.5} t={t} flying size={0.8} />
    </Layer>
  )
}

/** ゆめの もやもや。あたま から ちいさな 丸が ふわふわ のぼる */
function Trail({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  const show = during(t, BUBBLES, CLOUD + 1.2, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={CLOUD_FILL}>
      {[0, 1, 2].map((i) => {
        const p = span(t, BUBBLES + i * 0.3, BUBBLES + 0.9 + i * 0.3, easeOut)
        return <circle key={i} cx={from[0] + p * (4 + i * 1.2) - 3} cy={from[1] - p * (6 + i * 6)} r={Math.max(0, (1.1 + i * 0.9) * p)} />
      })}
    </g>
  )
}

function Zzz({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, CLOSE + 0.1, CLOUD + 0.5, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#ffffff" fontWeight="700" fontFamily="inherit">
      {[0, 0.6].map((offset, i) => {
        const p = ((t - CLOSE + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={x + p * 8} y={y - p * 9} fontSize={3.6 + i * 1.2 + p * 1.6} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const time = mix(t, 0.3, 2.4, 1, 2, easeInOut)
  const lie = lieDown({ x: 64, y: MATTRESS_TOP, build: 'child', height: 44, headTo: 'left' })
  // あくび の とき は 目 を ほそめ、あたま を すこし もちあげる
  const yawn = during(t, YAWN, CLOSE - 0.3, 0.3)
  const pose = { ...lie.pose, head: -4 * yawn + wave(t - CLOSE, 3) * (t > CLOSE ? 0.8 : 0) }
  const rig = personRig({ ...lie, pose })
  const head = rig.world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} time={time} window={[8, 44, 19, 26]} />
        <Stars t={t} show={span(t, 1.2, 2.4)} at={[[13, 50], [22, 53], [19, 66], [11, 62]]} />
        <Moon x={18} y={57} r={5.2} phase="crescent" show={span(t, 0.6, 1.8, easeOut)} />
        <Bed />
        <ellipse cx="41" cy="82.2" rx="9.5" ry="3.4" fill={PILLOW} />
        <Person {...lie} pose={pose} face={dreamFace(t)} look={LOOKS.girl} />
        <Blanket t={t} />
        <Sigh x={head[0] + 4} y={head[1] - 5} p={span(t, YAWN, CLOSE - 0.2, easeOut)} show={during(t, YAWN, CLOSE - 0.2, 0.2)} />
        <Zzz t={t} x={head[0] + 5} y={head[1] - 8} />
        <Trail t={t} from={[head[0] + 3, head[1] - 9]} />
        <DreamCloud t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ゆうぐれ。ふとんに はいる', sound: 'pop' },
    { at: YAWN, label: 'ふわあ。ねむい' },
    { at: CLOSE, label: '夜に なって、目を とじる' },
    { at: CLOUD, label: 'ゆめの くもが ふくらむ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '夢 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
