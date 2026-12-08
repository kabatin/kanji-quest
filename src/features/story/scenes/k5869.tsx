/*
 * 塩(しお): すなはまで、おさらに 入れた うみの水を お日さまで かわかすと、しろい 塩が のこる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(土)  … 左がわの すなはま(1画目 = すなの 上の面、2画目 = たてに 立つ 子、3画目 = 足もとの なだらかな すな)
 *   4〜8画目(臣 と よこ線) … 上の ほうで かがやく お日さま と、おさらから のぼる ゆげ
 *   9〜13画目(皿)  … すなはまに おいた おさら(10画目 = おさらの ふち と がわ、13画目 = そこ)
 *
 * ながれ
 *   すなはま に おさら が ぽん と 出る → 子どもが うみの水を バケツで はこんで くる
 *   → おさらに ざーっと そそぐ → お日さまが かんかん てりつけ、あせ を ぬぐう
 *   → 水が へって ゆげに なり、しろい つぶ が のこる → 「しお!」と 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「塩」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Bucket, holdPose, LOOKS, Notice, Person, personRig, Seashore, shade, Sun, Sweat, walk, type Placement } from '../sceneFigures'

const CHAR = '塩'

/** くぎり の時間(秒) */
const DISH_IN = 0.15
const WALK = 0.8
const ARRIVE = 2.4
const POUR = 2.6
const POUR_END = 3.7
const SUN = 3.4
const DRY = 4.0
const SALT = 5.4
const INK = 6.7
const DONE = 9.6
const DURATION = 10.3

const GROUND = 94
const KID_X = 33
const KID_HEIGHT = 44
const BUCKET_W = 12

/** おさら: 10画目の ふち(y = 66)に ふち を あわせる */
const DISH_X = 67
const DISH_RIM = 66.5
const DISH_BASE = 89.5
const DISH_RX = 22

const SEA_WATER = '#7cc4f2'
const SALT_WHITE = '#ffffff'
const SALT_SHADE = '#d6e0ea'
const PLATE = '#f6f1e6'
const PLATE_RIM = '#5f8fd0'

/** バケツの はなし ぐち(ふちの みぎ上)の 画面の 場所。かたむけると 水が ここから でる */
function bucketLip(at: readonly [number, number], tilt: number): readonly [number, number] {
  const rad = (tilt * Math.PI) / 180
  const dx = BUCKET_W / 2
  const dy = -(BUCKET_W * 0.9) / 2
  return [at[0] + dx * Math.cos(rad) - dy * Math.sin(rad), at[1] + dx * Math.sin(rad) + dy * Math.cos(rad)]
}

/** 子どもの 場所・かたむき・かお。バケツは 両手で もつ */
function kidState(t: number) {
  const w = walk(t, { from: -12, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const place: Placement = { ...w, y: GROUND }
  const hold = holdPose(place, 'chest', BUCKET_W)
  // そそぐ とき だけ バケツを かたむける(おわると もどす)
  const tilt = mix(t, POUR, POUR + 0.5, 0, 62, easeInOut) * (1 - span(t, POUR_END - 0.4, POUR_END, easeInOut))
  const joy = span(t, SALT + 0.9, SALT + 1.2)
  const hop = Math.max(0, Math.sin(span(t, SALT + 0.9, SALT + 1.7) * Math.PI * 2)) * 2.2 * joy
  const face = t < ARRIVE ? 'normal' : t < DRY ? 'smile' : t < SALT ? 'worried' : t < SALT + 0.9 ? 'surprised' : 'joy'
  // あつい間は うつむき、塩が 見えたら かおを あげる
  const head = t >= DRY && t < SALT ? 8 : 0
  return { w, place, hold, tilt, hop, face, pose: { ...w.pose, ...hold.pose, head } } as const
}

/** おさら(皿)。水 の かさ と 塩 の つぶ を 中に 入れる */
function Dish({ t }: SceneProps) {
  const pop = span(t, DISH_IN, DISH_IN + 0.55, backOut)
  const rx = DISH_RX
  const fill = span(t, POUR + 0.3, POUR_END, easeOut)
  const dry = span(t, DRY, SALT, easeInOut)
  const level = fill * (1 - dry)
  const salt = span(t, DRY + 0.7, SALT + 0.4, easeOut)
  const cy = DISH_RIM + 2
  return (
    <Layer scale={Math.max(0, pop)} origin={[DISH_X, DISH_BASE]}>
      {/* かげ・あし(13画目) */}
      <ellipse cx={DISH_X} cy={DISH_BASE + 0.7} rx={rx + 5} ry="1.6" fill="#000000" opacity="0.1" />
      <path d={`M${DISH_X - 9} ${DISH_BASE - 5} H${DISH_X + 9} L${DISH_X + 11} ${DISH_BASE} H${DISH_X - 11} Z`} fill={shade(PLATE, 0.12)} />
      {/* おさら の がわ(9・11・12画目 の あたり) */}
      <path d={`M${DISH_X - rx} ${DISH_RIM} Q${DISH_X - rx + 2} ${DISH_BASE - 7} ${DISH_X - 12} ${DISH_BASE - 5} H${DISH_X + 12} Q${DISH_X + rx - 2} ${DISH_BASE - 7} ${DISH_X + rx} ${DISH_RIM} Z`} fill={PLATE} />
      <path d={`M${DISH_X + rx} ${DISH_RIM} Q${DISH_X + rx - 2} ${DISH_BASE - 7} ${DISH_X + 12} ${DISH_BASE - 5} H${DISH_X + 5} Q${DISH_X + rx - 6} ${DISH_BASE - 9} ${DISH_X + rx - 4} ${DISH_RIM + 1} Z`} fill={shade(PLATE, 0.1)} />
      {/* ふち と 中 */}
      <ellipse cx={DISH_X} cy={DISH_RIM} rx={rx} ry="4" fill={PLATE_RIM} />
      <ellipse cx={DISH_X} cy={DISH_RIM + 0.4} rx={rx - 1.6} ry="3.1" fill={shade(PLATE, 0.06)} />
      {/* 水 */}
      {level > 0.01 && <ellipse cx={DISH_X} cy={cy - 0.8 - level * 0.4} rx={(rx - 2.4) * (0.55 + 0.45 * level)} ry={0.6 + 2.1 * level} fill={SEA_WATER} opacity={0.5 + 0.5 * level} />}
      {/* 塩: しろい つぶ が ふち の あたり から ふえる */}
      {salt > 0.01 && <SaltGrains cx={DISH_X} cy={DISH_RIM + 0.4} rx={rx - 3} p={salt} />}
    </Layer>
  )
}

/** しろい 塩の つぶ(だ円の おさらの 中に ちらばる)。[x の わりあい, y の わりあい, 大きさ, でる 順] */
const GRAINS: readonly (readonly [number, number, number, number])[] = [
  [-0.7, 0.1, 1.1, 0.1],
  [-0.45, -0.3, 0.9, 0.3],
  [-0.2, 0.35, 1.2, 0.2],
  [0.05, -0.1, 1.3, 0.0],
  [0.3, 0.3, 1.0, 0.4],
  [0.55, -0.2, 1.2, 0.25],
  [0.75, 0.15, 0.9, 0.5],
  [-0.05, 0.5, 0.9, 0.6],
  [-0.6, 0.4, 0.8, 0.7],
  [0.45, 0.55, 0.8, 0.45],
]

function SaltGrains({ cx, cy, rx, p }: { readonly cx: number; readonly cy: number; readonly rx: number; readonly p: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy + 0.2} rx={rx * 0.9 * p} ry={3 * p} fill={SALT_SHADE} />
      <ellipse cx={cx} cy={cy - 0.2} rx={rx * 0.84 * p} ry={2.7 * p} fill={SALT_WHITE} />
      {GRAINS.map(([gx, gy, size, at]) => {
        const k = Math.min(1, Math.max(0, (p - at * 0.5) / 0.5))
        return k > 0 ? <rect key={`${gx}${gy}`} x={cx + gx * rx - size / 2} y={cy + gy * 2.2 - size / 2 - 0.4} width={size} height={size} rx="0.25" fill={SALT_WHITE} stroke={SALT_SHADE} strokeWidth="0.25" opacity={k} /> : null
      })}
    </g>
  )
}

/** おさら から のぼる ゆげ(水が へる あいだ だけ)。3本 が ゆらゆら */
function Steam({ t }: SceneProps) {
  const show = during(t, DRY - 0.1, SALT + 0.2, 0.4)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.75} fill="none" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round">
      {[-9, 0, 9].map((dx, i) => {
        const p = (((t - DRY) * 0.55 + i * 0.33) % 1 + 1) % 1
        const x = DISH_X + dx + Math.sin(p * 6 + i) * 1.8
        const y = DISH_RIM - 3 - p * 15
        return <path key={dx} d={`M${x} ${y + 5} q-2 -1.8 0 -3.4 q2 -1.6 0 -3.2`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** バケツ から おさら へ そそぐ 水 */
function Stream({ from, show, t }: { readonly from: readonly [number, number]; readonly show: number; readonly t: number }) {
  if (show <= 0) return null
  const to: readonly [number, number] = [DISH_X - 12, DISH_RIM + 1.5]
  const sag = 5 + wave(t, 0.3) * 0.6
  return (
    <g opacity={show}>
      <path d={`M${from[0]} ${from[1]} Q${to[0] - 2} ${from[1] - 2} ${to[0]} ${to[1]}`} fill="none" stroke={SEA_WATER} strokeWidth="2" strokeLinecap="round" />
      <ellipse cx={to[0]} cy={to[1]} rx={3 + sag * 0.2} ry="0.9" fill="#ffffff" opacity="0.7" />
    </g>
  )
}

/** とおくを とぶ 小鳥(にぎやかし) */
function Gull({ t }: SceneProps) {
  const p = span(t, 0.6, 5.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 124} y={36 + Math.sin(p * 5) * 3} t={t} flying facing="right" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidState(t)
  const at = kid.hold.at
  const lip = bucketLip(at, kid.tilt)
  const rig = personRig({ ...kid.place, build: 'child', height: KID_HEIGHT, pose: kid.pose })
  const head = rig.world.head
  const sunStrength = span(t, SUN, SUN + 0.8, easeOut)
  const pourShow = during(t, POUR + 0.35, POUR_END - 0.2, 0.15)
  const bucket = (
    <Layer rotate={kid.tilt} origin={[at[0], at[1]]}>
      <Bucket x={at[0]} y={at[1]} width={BUCKET_W} water={t < POUR_END - 0.5} />
    </Layer>
  )
  return (
    <>
      <Layer opacity={ink.picture}>
        <Seashore t={t} horizon={30} shore={56} sky="#bfe6fb" />
        <Sun t={t} x={72} y={16} r={7.5} from={SUN - 0.4} rays={0.55 + 0.45 * sunStrength} />
        <Gull t={t} />
        <Dish t={t} />
        <Steam t={t} />
        <Layer opacity={span(t, WALK - 0.2, WALK + 0.1)}>
          <Person {...kid.place} y={GROUND - kid.hop} build="child" height={KID_HEIGHT} look={LOOKS.girl} face={kid.face} pose={kid.pose} held={bucket} />
          <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, DRY + 0.2, SALT, 0.3)} />
          <Notice x={head[0] + 1} y={head[1] - 8} r={4} show={during(t, SALT, SALT + 0.8, 0.15)} />
        </Layer>
        <Stream from={lip} show={pourShow * (kid.tilt > 20 ? 1 : 0)} t={t} />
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
    { at: 0, label: 'すなはまに おさらを おく', sound: 'pop' },
    { at: WALK, label: '子どもが うみの水を はこんでくる' },
    { at: POUR, label: 'おさらに ざーっと そそぐ', sound: 'pop' },
    { at: SUN, label: 'お日さまが かんかん てりつける' },
    { at: SALT, label: 'しろい つぶが のこった。しお!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '塩 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
