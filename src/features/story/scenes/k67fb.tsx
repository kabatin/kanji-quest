/*
 * 査(しらべる): 木の いかだに のって、川の いきものを しらべる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目  … むこうぎしの 木(1: 大きな えだ、2: みき、3・4: 左右に たれた えだ)
 *   5・6・7・8画目 … いかだの 上の 「しらべた ものを いれる はこ」(5: 左がわ、6: 上と 右がわ、7・8: 2まいの たな)
 *   9画目  … いかだの 丸太(いちばん したの 長い 横線)
 *
 * ながれ
 *   木が そだつ → 子を のせた いかだが 川を ながれてくる → ぴしゃっ と 魚が はねる(はっ)
 *   → 子は 目を 見ひらいて、あみを そっと 水へ → すくいあげて、くるっと むきを かえる
 *   → はこの 中へ ぽとん(はこには もう 小さな かにが いる)→ 魚が およぐのを のぞいて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「査」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Canopy, Clouds, Hearts, Hills, LOOKS, Notice, PALETTE, Person, personRig, River, Sun, Tuft, turnAround, type Placement, type PersonPose } from '../sceneFigures'

const CHAR = '査'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.3
const ARRIVE = 2.0
/** 魚が はねる */
const JUMP = 2.2
const JUMP_END = 3.0
/** あみを 水へ おろす・すくいあげる */
const DIP = 3.1
const SCOOP = 4.0
/** むきを かえる(あみは あたまの 上を まわる) */
const TURN = 4.7
const SWING = 4.5
const SWING_END = 5.4
/** 魚が はこへ おちる */
const DROP = 5.5
const DROP_END = 6.0
const INK = 7.2
const DONE = 10.4
const DURATION = 11

type Pt = readonly [number, number]

/** 子の 足もと(丸太の 上) */
const FEET_Y = 90
const KID_X = 80
const KID_HEIGHT = 44
/** あみの 柄の 長さ */
const POLE = 18
const HOOP_R = 4.2
/** はこの 中の 3つの へや(たな の あいだ)の ゆか */
const TANK_TOP_FLOOR = 68.5
const WOOD = '#b9885a'

const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const rad = (deg: number) => (deg * Math.PI) / 180

function FarTree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54, 52]}>
        <path d="M46.5 54 Q52 51 51.4 44 L56.6 44 Q56 51 61.5 54 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7} />
        <path d="M52.2 24 q1.2 4 0 9 M55.6 36 q-1 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[54, 30]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5 : 4.4} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[54, 30]} rotate={sway * 0.6}>
        <circle cx="17" cy="53.5" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="18.6" cy="51.4" r="3.2" fill={PALETTE.leaf} />
        <circle cx="90.5" cy="51.5" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="89" cy="49.4" r="3.2" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={54} y={14} r={29} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** むこうぎし(草の おか)。木の ねもとが ここに たつ */
function FarBank() {
  return (
    <>
      <ellipse cx="54" cy="56" rx="64" ry="6" fill={PALETTE.grass} />
      {[8, 30, 74, 98].map((x) => (
        <Tuft key={x} x={x} y={55} />
      ))}
    </>
  )
}

/** あみ の 形(ふち と あみ目)。c は わの まんなか */
function Hoop({ c }: { readonly c: Pt }) {
  return (
    <g>
      <circle cx={c[0]} cy={c[1]} r={HOOP_R} fill="#ffffff" opacity="0.45" />
      <path d={`M${c[0] - HOOP_R} ${c[1]} H${c[0] + HOOP_R} M${c[0]} ${c[1] - HOOP_R} V${c[1] + HOOP_R}`} stroke="#ffffff" strokeWidth="0.5" opacity="0.8" />
      <circle cx={c[0]} cy={c[1]} r={HOOP_R} fill="none" stroke={PALETTE.bark} strokeWidth="1" />
    </g>
  )
}

/** 小さな 魚(右むき に 描いて、むき を かえる)。angle は 体の かたむき(度) */
function Fish({ x, y, angle, under = false, flap }: { readonly x: number; readonly y: number; readonly angle: number; readonly under?: boolean; readonly flap: number }) {
  const upside = Math.abs(angle) > 90
  const body = under ? '#e58a52' : '#ff9a5c'
  return (
    <g opacity={under ? 0.7 : 1} transform={`translate(${x} ${y}) rotate(${angle}) scale(1 ${upside ? -1 : 1})`}>
      <path d={`M-3.2 0 L-6.6 ${-2.4 + flap} L-6 0 L-6.6 ${2.4 + flap} Z`} fill="#f07f3c" />
      <ellipse cx="0" cy="0" rx="4.2" ry="2.3" fill={body} />
      <path d="M-1 0.6 Q1.6 2.2 4 0.8 Q2 2.4 -1 2 Z" fill="#fff0d6" />
      <circle cx="2.4" cy="-0.6" r="0.6" fill="#2b2b2b" />
    </g>
  )
}

/** 水しぶき の わっか と しずく */
function Splash({ x, y, p }: { readonly x: number; readonly y: number; readonly p: number }) {
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p}>
      <ellipse cx={x} cy={y} rx={2 + p * 8} ry={0.8 + p * 2} fill="none" stroke="#ffffff" strokeWidth="0.9" />
      {[-1, 0, 1].map((k) => (
        <circle key={k} cx={x + k * (2 + p * 4)} cy={y - Math.sin(p * Math.PI) * (4 + (k === 0 ? 3 : 0))} r="0.9" fill="#ffffff" />
      ))}
    </g>
  )
}

/** あみ の 場所。かた の まえに 手、柄 の 先 は 手 から 角度 a の ほう */
function netGeom(t: number) {
  const swing = span(t, SWING, SWING_END, easeInOut)
  const hand: Pt = [lerp(82, 74, swing), lerp(66, 64, swing)]
  let a = -60
  if (t >= DIP && t < SCOOP) a = mix(t, DIP, DIP + 0.6, -60, 60, easeInOut)
  else if (t >= SCOOP && t < SWING) a = mix(t, SCOOP, SCOOP + 0.5, 60, -50, easeOut)
  else if (t >= SWING && t < DROP_END) a = mix(t, SWING, SWING_END, -50, -150, easeInOut)
  else if (t >= DROP_END) a = mix(t, DROP_END, DROP_END + 0.6, -150, -120, easeInOut)
  const dir: Pt = [Math.cos(rad(a)), Math.sin(rad(a))]
  const tip: Pt = [hand[0] + dir[0] * POLE, hand[1] + dir[1] * POLE]
  const hoop: Pt = [tip[0] + dir[0] * HOOP_R, tip[1] + dir[1] * HOOP_R]
  const far: Pt = [hand[0] + dir[0] * 4, hand[1] + dir[1] * 4]
  return { hand, tip, hoop, far }
}

type KidView = Placement & { readonly face: 'normal' | 'surprised' | 'joy' | 'smile' }

function kidAt(t: number): KidView {
  const net = netGeom(t)
  const turn = turnAround(t, TURN, 'right', 'left')
  const nearKey = turn.facing === 'left' ? 'rightArm' : 'leftArm'
  const farKey = turn.facing === 'left' ? 'leftArm' : 'rightArm'
  const pose: PersonPose = { [nearKey]: { to: net.hand }, [farKey]: { to: net.far }, head: t >= DROP && t < INK ? 8 : 0 } as PersonPose
  const face = t < JUMP ? 'normal' : t < DIP ? 'surprised' : t < SCOOP ? 'normal' : 'joy'
  return { x: KID_X, y: FEET_Y, build: 'child', height: KID_HEIGHT, ...turn, pose, face }
}

/** はこ の 中の 魚。はねる → 水の 中 → あみ の 中 → おちる → はこ の 中 の じゅん */
function CaughtFish({ t, hoop }: { readonly t: number; readonly hoop: Pt }) {
  if (t < JUMP) return null
  if (t < JUMP_END) {
    const p = span(t, JUMP, JUMP_END)
    const vx = -9
    const vy = -26 * Math.PI * Math.cos(p * Math.PI)
    return <Fish x={101 + vx * p} y={88 - Math.sin(p * Math.PI) * 26} angle={(Math.atan2(vy, vx) * 180) / Math.PI} flap={wave(t, 0.2) * 1.2} />
  }
  if (t < SCOOP) {
    const k = span(t, JUMP_END, DIP + 0.7, easeInOut)
    return <Fish x={lerp(94, 99, k)} y={lerp(89, 87.4, k)} angle={wave(t, 0.7) * 14} under flap={wave(t, 0.3) * 1.5} />
  }
  if (t < DROP) return <Fish x={hoop[0]} y={hoop[1] + 0.6} angle={wave(t, 0.25) * 25 + 15} flap={wave(t, 0.2) * 1.6} />
  if (t < DROP_END) {
    const k = span(t, DROP, DROP_END, easeIn)
    return <Fish x={lerp(hoop[0], 54, k)} y={lerp(hoop[1], 63, k)} angle={mix(t, DROP, DROP_END, 20, 90)} flap={wave(t, 0.2) * 1.6} />
  }
  const sway = wave(t, 2.2)
  return <Fish x={54 + sway * 3.6} y={63.4 + wave(t, 1.1) * 0.7} angle={sway > 0 ? 0 : 180} flap={wave(t, 0.4) * 1.6} />
}

/** はこ の 中 の かに(もう とれていた もの)。ゆっくり よこへ */
function Crab({ t }: SceneProps) {
  const x = 50 + wave(t, 3.2) * 2.2
  return (
    <g>
      <path d={`M${x - 3.4} 79 l-1.4 1 M${x - 1.6} 79.4 l-0.8 1.4 M${x + 1.6} 79.4 l0.8 1.4 M${x + 3.4} 79 l1.4 1`} stroke="#d4432f" strokeWidth="0.7" strokeLinecap="round" />
      <ellipse cx={x} cy="77.6" rx="3.6" ry="2.2" fill="#e8534a" />
      <circle cx={x - 4.4} cy="75" r="1.5" fill="#e8534a" />
      <circle cx={x + 4.4} cy="75" r="1.5" fill="#e8534a" />
      <path d={`M${x - 2.4} 76.4 L${x - 3.8} 75.6 M${x + 2.4} 76.4 L${x + 3.8} 75.6`} stroke="#e8534a" strokeWidth="0.8" />
      <circle cx={x - 1.1} cy="75.9" r="0.55" fill="#2b2b2b" />
      <circle cx={x + 1.1} cy="75.9" r="0.55" fill="#2b2b2b" />
    </g>
  )
}

/** しらべものを いれる はこ(5〜8画目)。水が はいっていて、中が すけて 見える */
function SpecimenBox({ t }: SceneProps) {
  return (
    <g>
      <rect x="39.5" y="57" width="29.6" height="34" fill="#e4f4ff" opacity="0.85" />
      <rect x="39.5" y={TANK_TOP_FLOOR + 2} width="29.6" height="0.01" fill="none" />
      <path d="M40 60 h28 M40 72.5 h28 M40 84 h28" stroke="#ffffff" strokeWidth="0.7" opacity="0.7" strokeLinecap="round" />
      <Crab t={t} />
      {/* ゆか に おちた 貝がら */}
      <path d="M57 90.5 q0.6 -4 4.4 -4.4 q1.2 3.2 -0.6 4.4 Z" fill="#ffb7c8" />
      <path d="M58.6 90 q0.8 -2 2.4 -2.6" stroke="#f08aa6" strokeWidth="0.5" fill="none" />
      {[5, 6, 7, 8].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={n === 6 ? 3.4 : 3} />
      ))}
    </g>
  )
}

/** いかだ の 丸太(9画目)。ひもで しばってある */
function Log({ t }: SceneProps) {
  const lap = wave(t, 1.6)
  return (
    <>
      <ellipse cx="54" cy="97.6" rx={44 + lap * 1.5} ry="1.8" fill="#ffffff" opacity="0.45" />
      <Bone char={CHAR} n={9} color={WOOD} width={6.4} />
      <path d="M22 93.2 Q50 91.8 86 91.2" stroke="#d3a578" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.8" />
      {[27, 47, 73].map((x) => (
        <rect key={x} x={x} y={90.4 - (x - 18) * 0.012} width="2.2" height="6.4" rx="1" fill="#7d5435" />
      ))}
      <circle cx="18.6" cy="95.4" r="3.2" fill="#d3a578" />
      <circle cx="18.6" cy="95.4" r="1.6" fill="none" stroke="#a97a4e" strokeWidth="0.6" />
      <circle cx="89.2" cy="92.8" r="3.2" fill="#d3a578" />
      <circle cx="89.2" cy="92.8" r="1.6" fill="none" stroke="#a97a4e" strokeWidth="0.6" />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const slide = (1 - span(t, ARRIVE_FROM, ARRIVE, easeOut)) * -125
  const bob = t > ARRIVE ? wave(t, 2.6) * 0.5 : 0
  const kid = kidAt(t)
  const net = netGeom(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const tool = kid.facing === 'left' ? { right: { kind: 'stick' as const, tip: net.tip } } : { left: { kind: 'stick' as const, tip: net.tip } }
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const hoopFront = t >= SCOOP
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={100} y={12} r={5.4} />
        <Hills y={-34} />
        <Clouds t={t} at={[[18, 8, 0.8]]} speed={1} />
        <Bird x={mix(t, 0.4, 3.4, -8, 116, easeInOut)} y={16 + wave(t, 1.4) * 2} t={t} flying facing="right" size={0.8} />
        <FarBank />
        <FarTree t={t} />
        <River t={t} y={56} width={46} flow={0.4} />
        <Splash x={101} y={88} p={span(t, JUMP - 0.05, JUMP + 0.6)} />
        <Splash x={92} y={88} p={span(t, JUMP_END - 0.5, JUMP_END + 0.3)} />
        <Splash x={hoopFront ? net.hoop[0] : 99} y={87} p={span(t, SCOOP, SCOOP + 0.5)} />
        <Layer x={slide} y={bob}>
          <SpecimenBox t={t} />
          <Log t={t} />
          <Person {...kid} look={{ ...LOOKS.boy, hat: 'straw' }} tools={tool} />
          <Hoop c={net.hoop} />
          <CaughtFish t={t} hoop={net.hoop} />
          <Notice x={head[0]} y={head[1]} r={headR} show={during(t, JUMP + 0.3, DIP, 0.2)} dir={1} />
          <Hearts t={t} x={head[0] - 7} y={head[1] - 6} show={during(t, DROP_END + 0.5, INK + 0.2, 0.3)} />
        </Layer>
        <Splash x={net.hoop[0] + slide} y={net.hoop[1] + 5} p={t >= DIP && t < DIP + 0.6 ? span(t, DIP + 0.3, DIP + 0.6) : 0} />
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
    { at: 0, label: '川の むこうに 木が そだつ', sound: 'pop' },
    { at: ARRIVE_FROM, label: '木の いかだに のって 子が やってくる' },
    { at: JUMP, label: '魚が ぴしゃっ と はねる', sound: 'pop' },
    { at: DIP, label: 'あみを そっと 水へ' },
    { at: SCOOP, label: 'すくいあげる', sound: 'pop' },
    { at: DROP, label: 'はこへ ぽとん。川の いきものを しらべる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '査 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
