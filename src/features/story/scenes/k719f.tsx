/*
 * 熟(じゅくす・にえる): なべで ことこと にた たまごが、ちょうどよく とろりと にえる。
 *
 * ほね(画と絵の対応)
 *   12・13・14・15画目(灬) … かまどの 下で ゆれる 4つの ほのお(左から じゅんに)
 *   1〜11画目(孰)         … ほのおで にられる なべ と ひだりの 子ども の おたま
 *                              (なべ・おたま・ゆげ・たまご が 字の 上の ぶぶん に だいたい のる)
 *
 * ながれ
 *   かまどに 火が つく → 子どもが たまごを おたまに のせて あるいてくる(ちゃんと にえるかな?)
 *   → おたまを なべの 水に そっと おろして、たまごを いれる(ぽちゃん)
 *   → ぐつぐつ ことこと。ゆげが のぼる(子どもは じっと みまもる)
 *   → おたまで すくいあげて ぱかっと わると、きみが とろり(はんじゅく)→ 大よろこび
 *   → ほのおの かたち が ひかって、絵が うすくなり、字「熟」が のこる
 *
 * 人は Person。あるきは walk。うで は 体の かたから、おたまは 手の さき(tools)。
 * なべ・かまど・たまご・ゆげ は ここで 描く(ほかの字では 使わない 1回きりの 物)。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flame, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk } from '../sceneFigures'

const CHAR = '熟'

/** くぎり の時間(秒) */
const FIRE_FROM = 0.3
const WALK_FROM = 0.8
const WALK_TO = 2.0
const LIFT = 2.5
const DIP = 3.1
const DROP = 3.45
const OUT = 4.1
const SCOOP = 5.7
const RAISE = 6.4
const CRACK = 6.7
const INK = 7.6
const DONE = 11.2
const DURATION = 12

const GROUND = 96
/** 子どもの x(こし)と 背 */
const KID_X = 8
const KID_HEIGHT = 44

/** かまど(ほのお は 灬 の 4画 の 下の ところ) */
const FLAMES: readonly (readonly [number, number])[] = [
  [17, 1],
  [41, 1.05],
  [63, 1],
  [87, 1.05],
]
const FIRE_BASE = 96.5

/** なべ: ふち の まんなか と 大きさ */
const POT = { cx: 61, cy: 63, rx: 31, ry: 4.6 }
const WATER = { rx: 28, ry: 3.8 }
const POT_BOTTOM = 81

const IRON = '#6f7f94'
const IRON_DARK = '#55647a'
const IRON_LIGHT = '#93a3b8'
const FIRE_PIT = '#43342c'
const STONE = '#a9a39a'
const STONE_DARK = '#8d877e'
const EGG = '#fff6e4'
const EGG_SHELL = '#f1d6a8'
const YOLK = '#ffb627'
const YOLK_LIGHT = '#ffd978'
const STEAM = '#cfdbe8'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const clamp0 = (n: number): number => Math.max(0, n)

/** 時間ごとの 値を なめらかに つなぐ */
function keyed(t: number, keys: readonly (readonly [number, number])[]): number {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return lerp(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── おたま の うごき ───── */
/** おたま の ながさ(手 から さき まで) */
const LADLE = 20
/** 手の 高さ(なべの ふち より 少し 上)。おろす ときは かたむきで 先を さげる */
const HAND_UP: Pt = [19, 61]
/** おたま の むき(度。0 = 右、マイナス = 上、プラス = 下) */
const ladleAngle = (t: number): number =>
  keyed(t, [
    [LIFT, -60],
    [LIFT + 0.5, -10],
    [DIP, 8],
    [DROP, 14],
    [DROP + 0.25, 28],
    [OUT - 0.1, 10],
    [OUT + 0.4, -60],
    [SCOOP - 0.4, -60],
    [SCOOP, 8],
    [SCOOP + 0.3, 10],
    [RAISE, -28],
  ])
const tipOf = (hand: Pt, angle: number): Pt => [hand[0] + LADLE * Math.cos((angle * Math.PI) / 180), hand[1] + LADLE * Math.sin((angle * Math.PI) / 180)]

/** 子どもの ばしょ と ポーズ。うで は おたまを もつ ほう(てまえ の 左うで) */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const lift = span(t, LIFT - 0.4, LIFT + 0.3, easeInOut)
  const carry = { swing: 38, bend: 62 }
  const arm = mixLimb(carry, { to: HAND_UP }, lift)
  const watching = t >= OUT + 0.4 && t < SCOOP - 0.3
  const face = t < DIP ? 'worried' : t < OUT + 0.4 ? 'normal' : watching ? (t > SCOOP - 1.2 ? 'surprised' : 'normal') : t < CRACK ? 'strain' : 'joy'
  return { ...w, y: GROUND, build: 'child' as const, height: KID_HEIGHT, look: LOOKS.boy, face, gaze: 0, pose: { ...w.pose, leftArm: arm, torso: 4 + lift * 4, head: watching ? 6 : 0 } } as const
}

/* ───── 小さな 物 ───── */
function FirePit({ t }: SceneProps) {
  const lit = span(t, FIRE_FROM, FIRE_FROM + 0.7, backOut)
  return (
    <>
      {/* かまど の おく(くらい) と 左右の いし */}
      <rect x="12" y="82" width="86" height="16" rx="2.5" fill={FIRE_PIT} />
      <ellipse cx="12" cy="92" rx="4" ry="6.5" fill={STONE_DARK} />
      <ellipse cx="98" cy="92" rx="4" ry="6.5" fill={STONE_DARK} />
      {FLAMES.map(([x, size]) => (
        <Flame key={x} t={t + x * 0.07} x={x} y={FIRE_BASE} size={size * Math.max(0, lit)} />
      ))}
      {/* てまえの いし */}
      {[16, 25, 34, 43, 52, 61, 70, 79, 88].map((x, i) => (
        <ellipse key={x} cx={x} cy={98 + (i % 2) * 0.6} rx="4.6" ry="2.7" fill={i % 2 ? STONE : STONE_DARK} />
      ))}
      {/* てっぱん の あみ(なべを のせる) */}
      <rect x="12" y="80.4" width="86" height="2.4" rx="1.2" fill="#3a3f48" />
    </>
  )
}

/** なべ の 中身(水・たまご・あわ)は ふち の 中だけ。たまごは 水の 下に すけて 見える */
function PotBack() {
  return (
    <>
      <path d={`M${POT.cx - POT.rx} ${POT.cy} L${POT.cx - POT.rx + 2.5} ${POT_BOTTOM - 3} Q${POT.cx - POT.rx + 3.5} ${POT_BOTTOM} ${POT.cx - POT.rx + 7} ${POT_BOTTOM} L${POT.cx + POT.rx - 7} ${POT_BOTTOM} Q${POT.cx + POT.rx - 3.5} ${POT_BOTTOM} ${POT.cx + POT.rx - 2.5} ${POT_BOTTOM - 3} L${POT.cx + POT.rx} ${POT.cy} Z`} fill={IRON} />
      <path d={`M${POT.cx - POT.rx + 1} ${POT.cy + 9} Q${POT.cx} ${POT.cy + 13} ${POT.cx + POT.rx - 1} ${POT.cy + 9} L${POT.cx + POT.rx - 2.5} ${POT_BOTTOM - 3} Q${POT.cx + POT.rx - 3.5} ${POT_BOTTOM} ${POT.cx + POT.rx - 7} ${POT_BOTTOM} L${POT.cx - POT.rx + 7} ${POT_BOTTOM} Q${POT.cx - POT.rx + 3.5} ${POT_BOTTOM} ${POT.cx - POT.rx + 2.5} ${POT_BOTTOM - 3} Z`} fill={IRON_DARK} opacity="0.55" />
      {/* もちて(みみ) */}
      <path d={`M${POT.cx - POT.rx + 0.6} ${POT.cy + 3} q-4.4 0.4 -4.4 3.4 q0 2.6 3.8 2.8`} fill="none" stroke={IRON_DARK} strokeWidth="2.2" strokeLinecap="round" />
      <path d={`M${POT.cx + POT.rx - 0.6} ${POT.cy + 3} q4.4 0.4 4.4 3.4 q0 2.6 -3.8 2.8`} fill="none" stroke={IRON_DARK} strokeWidth="2.2" strokeLinecap="round" />
      {/* ふち と 水 */}
      <ellipse cx={POT.cx} cy={POT.cy} rx={POT.rx} ry={POT.ry} fill={IRON_LIGHT} />
      <ellipse cx={POT.cx} cy={POT.cy + 0.6} rx={WATER.rx} ry={WATER.ry} fill={PALETTE.water} />
    </>
  )
}

/** 水の 中の たまご(ぷかぷか して、水ごしに すけて 見える)。おちた しゅんかんから */
function EggInWater({ t }: SceneProps) {
  const fall = span(t, DROP, DROP + 0.25, easeIn3)
  if (fall <= 0 || t > SCOOP) return null
  const out = span(t, SCOOP + 0.2, SCOOP + 0.6)
  const x = 43 + wave(t, 2.6) * 0.8 + out * -8
  const y = POT.cy + 0.8 - (1 - fall) * 5 + wave(t, 1.4) * 0.4
  return (
    <>
      <ellipse cx={x} cy={y} rx="3.6" ry="2.6" fill={EGG} />
      <ellipse cx={x - 0.6} cy={y - 0.5} rx="1.4" ry="0.8" fill="#ffffff" opacity="0.8" />
      {/* 水が かぶさって すけて 見える */}
      <ellipse cx={POT.cx} cy={POT.cy + 0.6} rx={WATER.rx} ry={WATER.ry} fill={PALETTE.water} opacity={0.22 * fall} />
    </>
  )
}
/** はやく おちる(さいごに 水に ぽちゃん) */
function easeIn3(p: number): number {
  return p * p
}

/** ぐつぐつ の あわ と ゆげ。にえている あいだ だけ */
function Simmer({ t }: SceneProps) {
  const boil = span(t, DROP + 0.4, DROP + 1.2) * (1 - span(t, SCOOP, SCOOP + 0.5))
  if (boil <= 0) return null
  return (
    <>
      {[0, 0.27, 0.51, 0.79].map((offset, i) => {
        const p = (((t * 0.9 + offset) % 1) + 1) % 1
        const x = POT.cx - 20 + i * 12 + Math.sin(i * 5) * 3
        return <circle key={offset} cx={x} cy={POT.cy + 0.4 - p * 1.8} r={clamp0((0.7 + p * 1.5) * boil)} fill="#ffffff" opacity={(0.9 - p * 0.5) * boil} />
      })}
      {[0, 0.33, 0.66].map((offset, i) => {
        const p = (((t * 0.35 + offset) % 1) + 1) % 1
        const x = 52 + i * 10 + Math.sin(p * 6 + i * 2) * 2.5
        return <circle key={`steam${offset}`} cx={x} cy={POT.cy - 4 - p * 24} r={clamp0((2.2 + p * 3.4) * boil)} fill={STEAM} opacity={(1 - p) * 0.85 * boil} />
      })}
    </>
  )
}

/** ぽちゃん の しぶき */
function Splash({ t }: SceneProps) {
  const p = span(t, DROP + 0.2, DROP + 0.7)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill={PALETTE.water} opacity={1 - p}>
      {[-1, 0, 1].map((k) => (
        <circle key={k} cx={42 + k * 4.5 * p} cy={POT.cy - 1 - Math.sin(p * Math.PI) * (5 - Math.abs(k) * 1.6)} r={1.3 - Math.abs(k) * 0.3} />
      ))}
    </g>
  )
}

/** おたま の さき(わん)と、のっている たまご / わった たまご */
function LadleBowl({ t, tip }: { readonly t: number; readonly tip: Pt }) {
  const angle = ladleAngle(t)
  const hasEgg = t < DROP + 0.1 || (t >= SCOOP + 0.3)
  const crack = span(t, CRACK, CRACK + 0.35, backOut)
  const slideOff = span(t, DROP, DROP + 0.2)
  const eggPos: Pt = t < DROP + 0.1 ? [tip[0] + slideOff * 3, tip[1] - 2.3 + slideOff * 2] : [tip[0], tip[1] - 2.4]
  return (
    <g>
      {/* わん(おたま の さき) */}
      <g transform={`translate(${tip[0].toFixed(2)} ${tip[1].toFixed(2)}) rotate(${(angle * 0.4).toFixed(1)})`}>
        <path d="M-5.2 -1.4 Q-5 3.6 0 3.8 Q5 3.6 5.2 -1.4 Z" fill="#8a8f98" />
        <ellipse cx="0" cy="-1.4" rx="5.2" ry="1.3" fill="#b9bfc8" />
      </g>
      {hasEgg && crack <= 0 && (
        <g>
          <ellipse cx={eggPos[0]} cy={eggPos[1]} rx="3.1" ry="3.9" fill={t >= SCOOP + 0.3 ? EGG : EGG_SHELL} />
          <ellipse cx={eggPos[0] - 0.9} cy={eggPos[1] - 1.3} rx="0.9" ry="1.4" fill="#ffffff" opacity="0.75" />
        </g>
      )}
      {crack > 0 && <CrackedEgg t={t} x={tip[0]} y={tip[1] - 1.8} open={crack} />}
    </g>
  )
}

/** わった たまご: しろみ の まんなかに、とろり と した きみ。したへ ひとしずく */
function CrackedEgg({ t, x, y, open }: { readonly t: number; readonly x: number; readonly y: number; readonly open: number }) {
  const drip = span(t, CRACK + 0.45, CRACK + 1.25)
  return (
    <g>
      <path d={`M${x - 6.2 * open} ${y + 0.6} Q${x - 6.4 * open} ${y - 4.6} ${x} ${y - 4.8} Q${x + 6.4 * open} ${y - 4.6} ${x + 6.2 * open} ${y + 0.6} Q${x} ${y + 3} ${x - 6.2 * open} ${y + 0.6} Z`} fill={EGG} />
      <circle cx={x} cy={y - 1.4} r={3.1 * open} fill={YOLK} />
      <ellipse cx={x - 1} cy={y - 2.4} rx={1.1 * open} ry={0.7 * open} fill={YOLK_LIGHT} />
      {drip > 0 && (
        <path
          d={`M${x + 0.5} ${y + 1} Q${x + 1.4} ${y + 2.6 + drip * 8} ${x + 0.4} ${y + 3.6 + drip * 8} Q${x - 0.6} ${y + 2.6 + drip * 8} ${x + 0.5} ${y + 1} Z`}
          fill={YOLK}
          opacity={1 - clamp0(drip - 0.8) * 5}
        />
      )}
    </g>
  )
}

/** ことこと の ゆれ。なべは にえている あいだ 少し ふるえる */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end as Pt
  const tip = tipOf(hand, ladleAngle(t))
  const head = rig.world.head
  const potIn = span(t, 0, 0.5, backOut)
  const worry = during(t, WALK_FROM + 0.2, DIP, 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <FirePit t={t} />
        <Layer scale={potIn} origin={[POT.cx, POT_BOTTOM]}>
          <PotBack />
          <EggInWater t={t} />
          <Simmer t={t} />
          <Splash t={t} />
        </Layer>
        {t >= WALK_FROM - 0.1 && (
          <>
            <Person {...kid} tools={{ left: { kind: 'stick', tip } }} />
            <LadleBowl t={t} tip={tip} />
            <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={worry} />
            <Hearts t={t} x={head[0] + 2} y={head[1] - 10} show={during(t, CRACK + 0.3, INK, 0.25)} />
          </>
        )}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.25) * 0.85} />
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
    { at: 0, label: 'かまどに 火が つく', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが たまごを おたまに のせて くる' },
    { at: DROP, label: 'たまごを なべに ぽちゃん', sound: 'pop' },
    { at: OUT + 0.3, label: 'ぐつぐつ ことこと にる' },
    { at: CRACK, label: 'わると きみが とろり。はんじゅく!', sound: 'ok' },
    { at: INK, label: 'ほのお が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '熟 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

