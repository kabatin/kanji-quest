/*
 * 省(かえりみる): ねる まえに、目を とじて、今日 あった ことを 少し ふりかえる。
 *
 * ほね(画と絵の対応)
 *   1画目(亅)  … おもいでの ふきだしの まんなか(いちばん 上の おもいで の すぐ下)
 *   2画目(ノ)  … ふきだしの 左がわ(ボールの おもいで)
 *   3画目(丶)  … ふきだしの 右がわ(花の おもいで)
 *   4画目(ノ)  … ふきだし から あたま へ つづく 小さな 丸(かんがえごと の しっぽ)
 *   5・6画目   … ベッドの 左の わく、てっぺん と 右の わく
 *   7・8・9画目 … ベッドの ふとん の 3だん(ふとん の おりめ)
 *
 * ながれ
 *   夜の へや。男の子が ベッドで すわって、ちょっと こまった かお(今日 しっぱいした かな)
 *   → 目を とじて ふりかえる。ふきだしが ふくらみ、おもいでが 1つずつ 出る
 *     (ボールで あそんだ・花を みつけた・お日さま の下で わらった)
 *   → いい 1日 だったと わかり、にっこり。ほっと して ほね が ひかり、絵が うすくなって 字「省」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, PALETTE, Person, posture, Room, Sigh, Window, type PersonPose } from '../sceneFigures'

const CHAR = '省'

/** くぎり の時間(秒) */
const WORRY = 0.9
const CLOSE = 2.0
const BUBBLE = 2.4
const MEMORY_BALL = 3.0
const MEMORY_FLOWER = 4.2
const MEMORY_SUN = 5.4
const SMILE = 6.4
const INK = 7.3
const DONE = 10.4
const DURATION = 11.2

const FLOOR = 96
/** ベッド(5・6・7・8・9画目 の 四角)。左右 の わく の x と、てっぺん の y */
const BED_L = 41.5
const BED_R = 80
const BED_TOP = 50.5
const BED_COLOR = '#b9814f'
const BED_DARK = '#8f5f36'
const BLANKET = '#7fb4e6'
const BLANKET_DARK = '#5f93c9'
const PIJAMA = { ...LOOKS.boy, top: '#f2d36b' }

/** 男の子(こし の x と、ゆか) */
const KID_X = 61
const KID_Y = 95
const KID_HEIGHT = 44

/** 男の子 の かっこう: こまった かお → 目を とじる → にっこり */
function kidState(t: number): { readonly face: 'worried' | 'sleepy' | 'closed' | 'smile'; readonly pose: PersonPose; readonly head: number } {
  const sit = posture('sitChair', 'front')
  const face = t < WORRY ? 'sleepy' : t < CLOSE ? 'worried' : t < SMILE ? 'closed' : 'smile'
  const nod = t >= SMILE ? Math.sin(span(t, SMILE, SMILE + 0.5) * Math.PI) * 5 : 0
  return { face, pose: sit, head: 2 + nod + (t < CLOSE ? 0 : 2) }
}

/** ベッド の うしろ(わく)。5・6画目 の 左・上・右 の 3辺 */
function BedFrame() {
  return (
    <g>
      <rect x={BED_L - 3} y={BED_TOP} width={BED_R - BED_L + 6} height={FLOOR + 2 - BED_TOP} rx="2.6" fill={BED_DARK} />
      <rect x={BED_L - 1.5} y={BED_TOP + 1.8} width={BED_R - BED_L + 3} height={FLOOR + 2 - BED_TOP - 1.8} rx="1.6" fill={BED_COLOR} />
      <rect x={BED_L + 3} y={BED_TOP + 5} width={BED_R - BED_L - 6} height={FLOOR - BED_TOP - 5} rx="1.4" fill="#fff4dc" />
    </g>
  )
}

/** ふとん(7・8・9画目 の 3だん の おりめ)。男の子 の ひざ から 下 を おおう */
function Blanket() {
  const mid = (BED_L + BED_R) / 2
  return (
    <g>
      <path d={`M${BED_L - 2} 77 Q${mid} 74 ${BED_R + 2} 77 L${BED_R + 2} ${FLOOR + 2} L${BED_L - 2} ${FLOOR + 2} Z`} fill={BLANKET} />
      <path d={`M${BED_L - 2} 77 Q${mid} 74 ${BED_R + 2} 77 L${BED_R + 2} 79.4 Q${mid} 76.4 ${BED_L - 2} 79.4 Z`} fill={BLANKET_DARK} />
      <path d={`M${BED_L - 2} 91.4 Q${mid} 90 ${BED_R + 2} 91.4 L${BED_R + 2} 93.4 Q${mid} 92 ${BED_L - 2} 93.4 Z`} fill={BLANKET_DARK} />
      <circle cx={BED_L + 5} cy="84" r="1.1" fill="#ffffff" opacity="0.7" />
      <circle cx={BED_R - 6} cy="86" r="1.1" fill="#ffffff" opacity="0.7" />
    </g>
  )
}

/** かんがえごと の しっぽ(4画目 の ちかく)。あたま から ふきだし へ 小さな 丸が ならぶ */
function ThoughtTail({ t }: SceneProps) {
  const dots: readonly (readonly [number, number, number])[] = [
    [52.5, 49, 1.6],
    [48, 44, 2.3],
    [44, 38.5, 3.1],
  ]
  return (
    <>
      {dots.map(([x, y, r], i) => {
        const grow = span(t, BUBBLE - 0.35 + i * 0.12, BUBBLE - 0.1 + i * 0.12, backOut)
        return <circle key={i} cx={x} cy={y} r={Math.max(0, r * grow)} fill="#ffffff" stroke="#c9d3ea" strokeWidth="0.6" />
      })}
    </>
  )
}

/** おもいで の ふきだし(ふくらむ と、中に おもいで が 1つずつ 出る) */
function Bubble({ t }: SceneProps) {
  const grow = span(t, BUBBLE, BUBBLE + 0.7, backOut)
  const float = wave(t, 2.6) * 0.5
  const k = Math.max(0, grow)
  const balls = span(t, MEMORY_BALL, MEMORY_BALL + 0.45, backOut)
  const flower = span(t, MEMORY_FLOWER, MEMORY_FLOWER + 0.45, backOut)
  const sun = span(t, MEMORY_SUN, MEMORY_SUN + 0.45, backOut)
  return (
    <Layer scale={k} origin={[57, 30]} y={float}>
      {/* くも の かたち の ふきだし */}
      <g fill="#ffffff" stroke="#c9d3ea" strokeWidth="0.7">
        <circle cx="30" cy="30" r="12" />
        <circle cx="44" cy="19" r="13" />
        <circle cx="62" cy="15" r="14" />
        <circle cx="80" cy="20" r="13" />
        <circle cx="86" cy="33" r="11" />
        <circle cx="72" cy="40" r="11" />
        <circle cx="52" cy="40" r="11" />
        <circle cx="38" cy="40" r="9" />
      </g>
      <g fill="#ffffff">
        <circle cx="30" cy="30" r="11.4" />
        <circle cx="44" cy="19" r="12.4" />
        <circle cx="62" cy="15" r="13.4" />
        <circle cx="80" cy="20" r="12.4" />
        <circle cx="86" cy="33" r="10.4" />
        <circle cx="72" cy="40" r="10.4" />
        <circle cx="52" cy="40" r="10.4" />
        <circle cx="38" cy="40" r="8.4" />
        <rect x="34" y="24" width="50" height="16" />
      </g>
      <MemoryBall t={t} k={balls} />
      <MemoryFlower t={t} k={flower} />
      <MemorySun t={t} k={sun} />
    </Layer>
  )
}

/** おもいで 1: ボールで あそんだ(ふきだし の 左) */
function MemoryBall({ t, k }: { readonly t: number; readonly k: number }) {
  if (k <= 0) return null
  const hop = Math.abs(wave(t, 0.9)) * 2.4
  return (
    <Layer scale={k} origin={[32, 38]} y={-hop}>
      <ellipse cx="32" cy="38.4" rx="5" ry="1.2" fill="#000000" opacity="0.1" />
      <circle cx="32" cy="32" r="6" fill="#e5463b" />
      <path d="M26.2 31 Q32 35 37.8 31" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="30" cy="29.6" r="1.4" fill="#ffffff" opacity="0.5" />
    </Layer>
  )
}

/** おもいで 2: 道ばた で 花を みつけた(ふきだし の まんなか) */
function MemoryFlower({ t, k }: { readonly t: number; readonly k: number }) {
  if (k <= 0) return null
  const sway = wave(t, 1.8) * 4
  return (
    <Layer scale={k} origin={[60, 40]} rotate={sway}>
      <path d="M60 40 V30" stroke={PALETTE.leafDark} strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M60 36 q-5 -1 -6 -5 q5 0 6 5 Z" fill={PALETTE.leaf} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="60" cy="25" rx="2.6" ry="3.6" fill="#f7a6c0" transform={`rotate(${a} 60 28)`} />
      ))}
      <circle cx="60" cy="28" r="2.2" fill="#ffd24a" />
    </Layer>
  )
}

/** おもいで 3: お日さま の下 で わらった(ふきだし の 右) */
function MemorySun({ t, k }: { readonly t: number; readonly k: number }) {
  if (k <= 0) return null
  const spin = t * 25
  return (
    <Layer scale={k} origin={[80, 28]} rotate={spin}>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M80 20.2 v2.4" stroke="#ffb400" strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${i * 45} 80 28)`} />
      ))}
      <circle cx="80" cy="28" r="5" fill={PALETTE.sun} />
      <circle cx="78.4" cy="27.4" r="0.7" fill="#7a4a1a" />
      <circle cx="81.6" cy="27.4" r="0.7" fill="#7a4a1a" />
      <path d="M78.2 29.6 Q80 31.4 81.8 29.6" fill="none" stroke="#7a4a1a" strokeWidth="0.7" strokeLinecap="round" />
    </Layer>
  )
}

/** まど(外は 夜) */
function NightWindow() {
  return <Window x={89} y={46} width={14} height={16} time={2} curtain="#c58cc9" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidState(t)
  const settle = span(t, 0, 0.3, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={74} time={2} window={null} />
        <NightWindow />
        <BedFrame />
        <Layer opacity={settle}>
          <Person
            x={KID_X}
            y={KID_Y}
            build="child"
            height={KID_HEIGHT}
            facing="front"
            look={PIJAMA}
            face={kid.face}
            pose={{ ...kid.pose, head: kid.head }}
          />
        </Layer>
        <Blanket />
        <Sigh x={KID_X + 8} y={55} p={span(t, WORRY, CLOSE, easeOut)} show={during(t, WORRY, CLOSE, 0.2)} />
        <ThoughtTail t={t} />
        <Bubble t={t} />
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
    { at: 0, label: '夜の へや。ベッドの 男の子', sound: 'pop' },
    { at: WORRY, label: 'ちょっと こまった かお' },
    { at: CLOSE, label: '目を とじて ふりかえる', sound: 'pop' },
    { at: MEMORY_BALL, label: '今日の おもいでが 1つずつ うかぶ' },
    { at: SMILE, label: 'いい 1日 だった。にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '省 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
