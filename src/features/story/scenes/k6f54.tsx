/*
 * 潔(きよい): どろんこの 手を 水で ごしごし あらって、ぴかぴかの きれいな 手に。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵)   … じゃぐち から ながれ おちる 水(水の しずく が ななめに 3つ)
 *   4〜7画目(丰)      … 洗いおわって たかく さし上げた きれいな 手(ゆびと うで の たばね)
 *   8・9画目(刀)      … 右うえで かがやく お日さま(ぴかぴか の ひかり)
 *   10〜15画目(糸)    … ぴかぴかの 手 から こぼれる ひかり の すじ(さいごの 字で 糸の かたち)
 *   ※ 絵の 画は、字の線と だいたい 同じ 場所・むき。子どもの 体は 現実の 大きさを まもる。
 *
 * ながれ
 *   水道の ある 洗い場が できる → どろんこの 手の 子が、しょんぼり あるいてくる
 *   → じゃぐち を ひねって 水を 出し、石けんで ごしごし(あわ が ふえる、どろ が きえる)
 *   → すすいで 水を とめる → こちらを むいて、きれいな 手を たかく さし上げる(ぴかぴか!)
 *   → ほね が ひかって、絵が うすくなり、字「潔」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。手を 水の 下へ 入れるのは { to: [x, y] } で 指定する。
 * 洗い場・じゃぐち・あわ・水・ひかり は この場面で 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '潔'

/** くぎり の時間(秒) */
const WALK_FROM = 0.8
const WALK_TO = 2.5
/** じゃぐち を ひねって、手を 水の 下へ */
const TAP_ON = 2.6
const HANDS_IN = 3.0
/** あわ が ふえ きって、どろ が おちる */
const LATHER_FULL = 3.9
const RINSE = 4.5
const TAP_OFF = 5.0
/** こちらを むく → 手を あげる */
const TURN = 5.3
const RAISE = TURN + 0.45
const INK = 7.0
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const KID_X = 43
const KID_HEIGHT = 44

/** 洗い場(水そう): 左はし。ふち の 高さ と、じゃぐち の さき */
const SINK_RIM = 79
const SPOUT: readonly [number, number] = [26.5, 55]
/** 手を 水の 下へ のばした ところ(あらう 手の まんなか) */
const WASH: readonly [number, number] = [27.5, 67]

const WATER = PALETTE.water
const METAL = '#aab4be'
const METAL_DARK = '#8794a1'
const STONE = '#c9d2db'
const STONE_DARK = '#a9b5c1'
const MUD = '#7a5233'
const SOAP = '#ffffff'
const SHINE = '#fff3a8'

type Pt = readonly [number, number]

/** 水が 出て いる 強さ(0〜1)。ひねって 出し、とめると とぎれる */
const flowAt = (t: number): number => span(t, TAP_ON, TAP_ON + 0.25) * (1 - span(t, TAP_OFF, TAP_OFF + 0.2))

/** 水が 当たる ところ(手が 水の 下に ある あいだ は 手の 上、それ いがいは 水そう) */
const hitY = (t: number): number => mix(t, HANDS_IN - 0.15, HANDS_IN, SINK_RIM, WASH[1] - 3) + (SINK_RIM - WASH[1] + 3) * span(t, TAP_OFF - 0.1, TAP_OFF)

/** 洗い場が 下から せりあがる */
function Sink({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  const level = 0.4 + 1.6 * span(t, TAP_ON, TAP_OFF) * (1 - span(t, TAP_OFF, TAP_OFF + 1.2) * 0.5)
  const knob = -mix(t, TAP_ON - 0.2, TAP_ON + 0.15, 0, 60) * (1 - span(t, TAP_OFF - 0.15, TAP_OFF + 0.1))
  return (
    <Layer scaleY={grow} origin={[19, GROUND]}>
      {/* かげ */}
      <ellipse cx="19" cy="97.4" rx="20" ry="2.2" fill="#000000" opacity="0.1" />
      {/* 水そう */}
      <rect x="3" y="83" width="32" height="13" rx="2" fill={STONE_DARK} />
      <rect x="3" y="83" width="32" height="9" rx="2" fill={STONE} />
      <rect x="1.5" y={SINK_RIM} width="35" height="5" rx="2" fill="#e6ecf1" />
      <rect x="4.5" y={SINK_RIM + 1.2} width="30" height="2.6" rx="1.2" fill={METAL_DARK} />
      <rect x="4.5" y={SINK_RIM + 3.8 - level} width="30" height={level} rx="1" fill={WATER} opacity="0.9" />
      {/* じゃぐち: 柱 と まがった 口 */}
      <rect x="9.6" y="52" width="3.8" height="29" rx="1.6" fill={METAL} />
      <path d="M11.5 53.4 H24.2 Q26.5 53.4 26.5 56" fill="none" stroke={METAL} strokeWidth="3.2" strokeLinecap="round" />
      <rect x="24.6" y="55" width="3.8" height="1.6" rx="0.7" fill={METAL_DARK} />
      <Layer rotate={knob} origin={[11.5, 62]}>
        <rect x="6.6" y="61" width="9.8" height="2.2" rx="1.1" fill="#e5463b" />
      </Layer>
    </Layer>
  )
}

/** じゃぐち から 出る 水。手に あたって はねる */
function Stream({ t }: SceneProps) {
  const flow = flowAt(t)
  if (flow <= 0) return null
  const y1 = hitY(t)
  const len = Math.max(0, y1 - SPOUT[1])
  const w = 1.7 * flow
  return (
    <>
      <rect x={SPOUT[0] - w / 2} y={SPOUT[1]} width={w} height={len} rx={w / 2} fill={WATER} />
      <line x1={SPOUT[0]} y1={SPOUT[1]} x2={SPOUT[0]} y2={y1} stroke="#ffffff" strokeWidth={0.5 * flow} strokeDasharray="2 3" strokeDashoffset={-t * 22} opacity="0.75" />
      {[0, 1, 2, 3].map((i) => {
        const p = (t * 2.4 + i * 0.27) % 1
        const dir = i % 2 === 0 ? -1 : 1
        return <circle key={i} cx={SPOUT[0] + dir * (1.5 + p * 5.5)} cy={y1 - Math.sin(p * Math.PI) * 4.2} r={0.75 * flow * (1 - p * 0.5)} fill={WATER} />
      })}
    </>
  )
}

/** あわ(石けん)。手の まわりに ふえて、すすぐと きえる */
const BUBBLES: readonly (readonly [number, number, number])[] = [
  [-3.6, -1.6, 2.4],
  [-1.4, -3.6, 2.8],
  [1.8, -2.6, 2.4],
  [3.8, -0.4, 2.2],
  [-3.2, 1.8, 1.9],
  [0.2, 1.4, 2.6],
  [2.8, 2.4, 1.8],
]

function Lather({ t, at }: { readonly t: number; readonly at: Pt }) {
  const grow = span(t, HANDS_IN + 0.1, LATHER_FULL, easeOut) * (1 - span(t, RINSE, TAP_OFF + 0.1))
  if (grow <= 0) return null
  return (
    <g>
      {BUBBLES.map(([dx, dy, r], i) => {
        const bob = wave(t, 0.5, i * 0.7) * 0.5
        return (
          <g key={i}>
            <circle cx={at[0] + dx * grow} cy={at[1] + dy * grow + bob} r={Math.max(0, r * 1.35 * grow)} fill={SOAP} />
            <circle cx={at[0] + dx * grow - r * 0.3 * grow} cy={at[1] + dy * grow + bob - r * 0.3 * grow} r={Math.max(0, r * 0.28 * grow)} fill="#cfe9fb" />
          </g>
        )
      })}
    </g>
  )
}

/** 手の どろ(あらう うちに おちる) */
function Mud({ t, at }: { readonly t: number; readonly at: Pt }) {
  const left = 1 - span(t, HANDS_IN + 0.3, LATHER_FULL + 0.4)
  if (left <= 0) return null
  return (
    <g fill={MUD} opacity={Math.min(1, left * 1.2)}>
      <circle cx={at[0]} cy={at[1]} r={2.5 * left + 0.4} />
      <circle cx={at[0] - 1.2} cy={at[1] + 1.2} r={1.2} />
      <circle cx={at[0] + 1.3} cy={at[1] - 0.6} r={1} />
    </g>
  )
}

/** 手から おちる どろみず(あらい はじめ の あいだ、すこし にごる しずく) */
function MudDrips({ t, at }: { readonly t: number; readonly at: Pt }) {
  const show = during(t, HANDS_IN + 0.3, RINSE, 0.2)
  if (show <= 0) return null
  return (
    <g fill={MUD} opacity={show * 0.8}>
      {[0, 1, 2].map((i) => {
        const p = (t * 1.6 + i * 0.34) % 1
        return <circle key={i} cx={at[0] - 2 + i * 2.2} cy={at[1] + 3 + p * (SINK_RIM - at[1] - 3)} r={0.65 * (1 - p * 0.4)} />
      })}
    </g>
  )
}

/** ぴかぴか の ひかり(4つ とがった ほし)。手の 先で ぱっと ひかる */
function Twinkle({ x, y, size, show }: { readonly x: number; readonly y: number; readonly size: number; readonly show: number }) {
  if (show <= 0) return null
  const s = size * show
  const k = s * 0.22
  return <path d={`M${x} ${y - s} L${x + k} ${y - k} L${x + s} ${y} L${x + k} ${y + k} L${x} ${y + s} L${x - k} ${y + k} L${x - s} ${y} L${x - k} ${y - k} Z`} fill={SHINE} stroke="#ffd24a" strokeWidth="0.35" strokeLinejoin="round" opacity={Math.min(1, show * 1.4)} />
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 70, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const hang: Limb = { swing: 4, bend: 8 }
  // あらう: 両手が 水の 下で こすりあう
  const rub = wave(t, 0.3) * 1.7
  const rubLift = wave(t, 0.3, 0.25) * 0.8
  const washNow = span(t, WALK_TO, HANDS_IN, easeInOut) * (1 - span(t, TAP_OFF + 0.1, TURN - 0.05, easeInOut))
  const near: Limb = { to: [WASH[0] + 1 + rub, WASH[1] + 0.8 + rubLift] }
  const far: Limb = { to: [WASH[0] - 1 - rub, WASH[1] - 0.6 - rubLift] }
  const nearArm = mixLimb(hang, near, washNow)
  const farArm = mixLimb(hang, far, washNow)
  // こちらを むいて、きれいな 手を たかく さし上げる
  const up = span(t, RAISE, RAISE + 0.55, easeInOut)
  const sway = wave(t, 0.5) * 6 * up
  const raised: Limb = { swing: 152 + sway, bend: 14 }
  const front = mixLimb(hang, raised, up)
  const washing = t >= WALK_TO && t < TURN
  const face = t < WALK_TO ? 'worried' : t < RINSE ? 'normal' : t < TURN + 0.5 ? 'smile' : 'joy'
  const pose = t < TURN - 0.05 ? (t < WALK_TO ? { ...walking.pose, torso: 4, head: 6 } : { rightArm: nearArm, leftArm: farArm, torso: 9 * washNow, head: 10 * washNow }) : { rightArm: front, leftArm: front, torso: 0, head: -4 * up }
  return {
    ...walking,
    ...(t < TURN ? {} : turn),
    y: GROUND,
    look: LOOKS.boy,
    face,
    gazeY: washing ? 1 : 0,
    lift: Math.max(0, Math.sin(span(t, RAISE + 0.3, RAISE + 0.7) * Math.PI)) * 1.6,
    opacity: span(t, WALK_FROM - 0.05, WALK_FROM + 0.1),
    pose,
  }
}

/** 水道の そばの 小鳥。子どもが 来ると おどろいて とんでいく */
function Songbird({ t }: SceneProps) {
  const leave = span(t, WALK_TO - 0.9, WALK_TO + 0.3, easeInOut)
  const arrive = span(t, 0.5, 1.0, easeOut)
  if (leave >= 1 || arrive <= 0) return null
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? 60 - arrive * 48 : 12 + leave * 100
  const y = arrive < 1 ? 14 + arrive * 34 - Math.sin(arrive * Math.PI) * 6 : 49 - leave * 36 - Math.sin(leave * Math.PI) * 6
  return <Bird x={x} y={y - (flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.8)} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const handA = rig.world.arms.right.end
  const handB = rig.world.arms.left.end
  const mid: Pt = [(handA[0] + handB[0]) / 2, (handA[1] + handB[1]) / 2]
  const dirty = t < HANDS_IN + 0.6
  // ぴかぴか: 手を さし上げた しゅんかん から ひかる
  const shine = during(t, RAISE + 0.3, INK + 0.2, 0.25)
  const pulse = (0.7 + 0.3 * wave(t, 0.5)) * shine
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[84, 22]} />
        <Sink t={t} />
        <Songbird t={t} />
        <Stream t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.05, WALK_FROM + 0.1)}>
          <Person {...kid} />
          {dirty && (
            <>
              <Mud t={t} at={handA} />
              <Mud t={t} at={handB} />
            </>
          )}
          <Lather t={t} at={mid} />
          <MudDrips t={t} at={mid} />
        </Layer>
        <Twinkle x={handA[0] - 1} y={handA[1] - 6} size={5.2} show={pulse} />
        <Twinkle x={handB[0] + 1} y={handB[1] - 6} size={5.2} show={(0.7 + 0.3 * wave(t, 0.5, 0.3)) * shine} />
        <Twinkle x={mid[0]} y={handA[1] - 15} size={3.4} show={(0.7 + 0.3 * wave(t, 0.45, 0.6)) * shine} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '水道の ある 洗い場 が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'どろんこの 手の 子が あるいてくる' },
    { at: TAP_ON, label: '水を 出して', sound: 'pop' },
    { at: HANDS_IN, label: 'ごしごし あらう' },
    { at: RINSE, label: 'すすいで、水を とめる' },
    { at: RAISE, label: 'ぴかぴか! きれいな 手' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '潔 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
