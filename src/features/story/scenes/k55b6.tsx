/*
 * 営(いとなむ): 夕方、へやに あかりが ともる。お店を 開けるよ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … やねの 上に つるした ちょうちん 3つ から、やねへ さす あかりの ひかり
 *   4画目       … やねの 左はしに たれる のれん(赤い 布)
 *   5画目       … やねの ひさし(店の 前の ふち)
 *   6・7・8画目 … 上の 部屋の まど の わく(左・上と 右・下)
 *   9画目       … まどの 下から たれる あかり の ひも(ひっぱると ともる)
 *   10・11・12画目 … 店の まえの カウンター(左・上と 右・下)。上に くだものの かご
 *
 * ながれ
 *   夕ぐれの 道に お店が できる。空が だんだん くらく なる
 *   → つかれた 店の 人が あるいてきて、くらい お店を 見あげる
 *   → ひもを ひくと、まどと ちょうちんに あかりが ぱっと ともる
 *   → にっこり。こちらを むいて 「あけるよ」と 手を ふると、男の子が かけつける
 *   → ほね が ひかって、絵が うすくなり、字「営」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。ちょうちん・まど・カウンター・ひも は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Hearts, LOOKS, mixLimb, Person, personRig, shade, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '営'

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const WALK_TO = 2.7
/** ひもを ひく */
const REACH_FROM = 2.9
const PULL = 3.5
const RELEASE = 3.9
/** あかりが ともる */
const LIGHT = 3.5
const TURN = 4.4
const CUSTOMER_FROM = 4.7
const CUSTOMER_TO = 6.3
const INK = 7.0
const DONE = 10.2
const DURATION = 11

type Pt = readonly [number, number]

/** 人の 足もと の y(道 の てまえ。お店の 前に 立つ) */
const STREET = 101
const SHOP_X = 37
const KEEPER_HEIGHT = 54
const CUSTOMER_X = 72
const CUSTOMER_HEIGHT = 40

/** ひもの 先(9画目の おわり)。ここを つかんで ひく */
const CORD_END: Pt = [46.2, 75.5]
const CORD_PULLED: Pt = [45.2, 80.5]

const WOOD = '#b9824f'
const WOOD_DARK = '#8c5b3c'
const WALL = '#f3e2c1'
const ROOF = '#b5523f'
const ROOF_DARK = '#8e3b30'
const CLOTH = '#d9473b'
const LAMP_OFF = '#c7533f'
const LAMP_ON = '#ffb23f'
const GLOW = '#ffe6a0'
const WINDOW_OFF = '#4a5a78'
const WINDOW_ON = '#ffe08a'
const APPLE = '#e5463b'
const ORANGE = '#f5a03b'

/** ちょうちん: [x, y] は 1・2・3画目の はじまり(ちょうちん の まんなか) */
const LANTERNS: readonly (readonly [number, Pt])[] = [
  [1, [26.1, 17.3]],
  [2, [46.4, 13.5]],
  [3, [78.6, 12.5]],
]
/** ちょうちんを つるす 糸 の 高さ(はしは 低く、まんなかは 少し たるむ) */
const stringY = (x: number): number => 3 + 3.4 * (1 - ((x - 55) / 50) ** 2)

/** ちょうちん が ともる 時刻(左から じゅんに) */
const lampAt = (i: number): number => LIGHT + 0.12 + i * 0.2

/** お店。みちに ぽこっと たちあがる */
function Shop({ t }: SceneProps) {
  const lit = span(t, LIGHT, LIGHT + 0.25)
  const grow = span(t, 0.05, 0.75, backOut)
  const windowFill = lit > 0 ? WINDOW_ON : WINDOW_OFF
  return (
    <Layer scaleY={grow} origin={[54.5, 98]} opacity={span(t, 0, 0.2)}>
      {/* かべ */}
      <rect x="23" y="38" width="64" height="60" fill={WALL} />
      <rect x="23" y="38" width="64" height="4" fill={shade(WALL, 0.12)} />
      {/* やね(うえ)と ひさし(5画目) */}
      <path d="M14 42 L21 31 L88 28 L94 42 Z" fill={ROOF} />
      <path d="M26 33 L84 31 M24 37 L90 35" stroke={ROOF_DARK} strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
      <Bone char={CHAR} n={5} color={ROOF_DARK} width={4.6} />
      {/* のれん(4画目) */}
      <Bone char={CHAR} n={4} color={CLOTH} width={4.4} />

      {/* まど(6・7・8画目が わく)。あかりが つくと きいろく かがやく */}
      <path d="M35 48.4 L70 46.4 L67 61.4 L39.4 64 Z" fill={windowFill} />
      {lit > 0 && (
        <g opacity={lit}>
          <circle cx="53" cy="55" r="17" fill={GLOW} opacity="0.35" />
          {/* まどの 中: たな と びん */}
          <path d="M40 60 L66 58.6" stroke={WOOD} strokeWidth="1.2" />
          <rect x="44" y="53" width="3.4" height="6.4" rx="1" fill="#7cc4f2" />
          <rect x="50" y="51.4" width="3.4" height="8" rx="1" fill="#f08a6a" />
          <rect x="56.4" y="53.4" width="4.2" height="5.4" rx="1" fill="#8bd69a" />
        </g>
      )}
      {[6, 7, 8].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={2.3} />
      ))}

      {/* カウンター(10・11・12画目が わく) */}
      <path d="M31 77.6 L76.6 75 L73.2 93 L35.4 95 Z" fill="#e7b46f" />
      <path d="M31 77.6 L76.6 75 L76 78 L31.4 80.6 Z" fill="#d79a55" />
      {[10, 11, 12].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={2.6} />
      ))}
      <Basket x={62} y={72} width={13} items={[APPLE, ORANGE, APPLE, ORANGE]} />
    </Layer>
  )
}

/** あかりの ひも(9画目)。ひっぱると 下に のびて、はなすと もどる */
function Cord({ t }: SceneProps) {
  const pull = span(t, REACH_FROM + 0.1, PULL, easeInOut) * (1 - span(t, RELEASE, RELEASE + 0.2, easeOut))
  const end: Pt = [CORD_END[0] + (CORD_PULLED[0] - CORD_END[0]) * pull, CORD_END[1] + (CORD_PULLED[1] - CORD_END[1]) * pull]
  return (
    <Layer opacity={span(t, 0.5, 0.8)}>
      <Bone char={CHAR} n={9} color={WOOD_DARK} width={0.9} />
      {pull > 0 && <path d={`M${CORD_END[0]} ${CORD_END[1]} L${end[0]} ${end[1]}`} stroke={WOOD_DARK} strokeWidth="0.9" strokeLinecap="round" />}
      <circle cx={end[0]} cy={end[1] + 0.8} r="1.5" fill={CLOTH} />
    </Layer>
  )
}

/** やね の 上の ちょうちん と、そこから さす ひかり(1・2・3画目) */
function Lanterns({ t }: SceneProps) {
  const appear = span(t, 0.6, 1.0, backOut)
  const sway = wave(t, 2.6)
  return (
    <Layer opacity={span(t, 0.55, 0.8)}>
      <path d={`M10 ${stringY(10)} Q55 ${stringY(55) + 3.4} 100 ${stringY(100)}`} fill="none" stroke={WOOD_DARK} strokeWidth="0.6" />
      {LANTERNS.map(([n, [x, y]], i) => {
        const on = span(t, lampAt(i), lampAt(i) + 0.15)
        const beam = span(t, lampAt(i) + 0.05, lampAt(i) + 0.45, easeOut)
        return (
          <g key={n}>
            {on > 0 && <Bone char={CHAR} n={n} color={GLOW} width={3.8} opacity={0.55 * on} from={0} to={beam} />}
            {on > 0 && <Bone char={CHAR} n={n} color={LAMP_ON} width={1.8} from={0} to={beam} />}
            <Layer scale={appear} rotate={sway * (1.4 - i * 0.3)} origin={[x, stringY(x)]}>
              <path d={`M${x} ${stringY(x)} V${y - 3.2}`} stroke={WOOD_DARK} strokeWidth="0.5" />
              {on > 0 && <circle cx={x} cy={y} r={7} fill={GLOW} opacity={0.5 * on} />}
              <ellipse cx={x} cy={y} rx="3" ry="3.5" fill={on > 0 ? LAMP_ON : LAMP_OFF} />
              <rect x={x - 1.6} y={y - 4} width="3.2" height="1.2" rx="0.5" fill={WOOD_DARK} />
              <rect x={x - 1.6} y={y + 2.8} width="3.2" height="1.2" rx="0.5" fill={WOOD_DARK} />
              <path d={`M${x - 2.2} ${y - 0.4} Q${x} ${y + 1} ${x + 2.2} ${y - 0.4}`} fill="none" stroke={shade(on > 0 ? LAMP_ON : LAMP_OFF, 0.2)} strokeWidth="0.4" />
            </Layer>
          </g>
        )
      })}
    </Layer>
  )
}

/** 店の 人。あるいてきて、ひもを ひき、むきを かえて 手を ふる */
function keeperAt(t: number): PersonProps {
  const walking = walk(t, { from: -16, to: SHOP_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: KEEPER_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const hang: Limb = { swing: 4, bend: 8 }
  // ひもを つかむ → ひく(下へ) → はなして おろす。むきを かえたら 画面の 右へ 手を ふる
  const grab: Limb = { to: CORD_END }
  const pulled: Limb = { to: CORD_PULLED }
  const cheer: Limb = { swing: 148 + wave(t, 0.5) * 12, bend: 26 }
  const arm = (() => {
    if (t < REACH_FROM) return hang
    if (t < PULL) return mixLimb(hang, grab, span(t, REACH_FROM, REACH_FROM + 0.4, easeInOut))
    if (t < RELEASE) return mixLimb(grab, pulled, span(t, PULL - 0.3, PULL, easeInOut))
    return mixLimb(pulled, hang, span(t, RELEASE, RELEASE + 0.35, easeInOut))
  })()
  const waving = span(t, TURN + 0.15, TURN + 0.5, easeInOut)
  const walkingNow = t < WALK_TO
  const lookUp = during(t, WALK_TO - 0.3, REACH_FROM + 0.5, 0.2)
  const face = t < WALK_FROM + 0.6 ? 'sad' : t < LIGHT ? 'worried' : t < TURN - 0.3 ? 'smile' : 'joy'
  return {
    ...walking,
    ...(t < TURN ? {} : turn),
    y: STREET,
    look: { ...LOOKS.woman, top: '#e8845a' },
    face,
    gazeY: -0.6 * lookUp,
    opacity: span(t, WALK_FROM - 0.05, WALK_FROM + 0.1),
    pose: walkingNow
      ? { ...walking.pose, torso: 5, head: 7 }
      : {
          leftArm: t < TURN ? arm : mixLimb(arm, hang, span(t, TURN - 0.1, TURN + 0.2)),
          rightArm: t < TURN ? hang : mixLimb(hang, cheer, waving),
          torso: 0,
          head: -10 * lookUp,
        },
  }
}

/** おきゃくさん(男の子)。あかりを 見て かけつける */
function customerAt(t: number): PersonProps {
  const w = walk(t, { from: 128, to: CUSTOMER_X, start: CUSTOMER_FROM, end: CUSTOMER_TO, build: 'child', height: CUSTOMER_HEIGHT, step: CUSTOMER_HEIGHT * 0.42 })
  const arrived = t >= CUSTOMER_TO
  return {
    ...w,
    y: STREET + 1,
    look: LOOKS.boy,
    face: arrived ? 'joy' : 'smile',
    opacity: span(t, CUSTOMER_FROM - 0.02, CUSTOMER_FROM + 0.05),
    pose: arrived ? { leftArm: { swing: 30 + wave(t, 0.5) * 10, bend: 20 }, rightArm: { swing: 8, bend: 10 } } : w.pose,
  }
}

/** ねぐらへ かえる 小鳥 */
function HomeBird({ t }: SceneProps) {
  const p = span(t, 0.4, 4.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={26 + Math.sin(p * 6) * 2.5 + p * 8} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const keeper = keeperAt(t)
  const customer = customerAt(t)
  const head = personRig(keeper).world.head
  // ゆうやけ から だんだん くれる。あかりが つくと あかるさが 目立つ
  const time = mix(t, 0.5, LIGHT, 1.0, 1.65) + mix(t, LIGHT, DONE, 0, 0.25)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={time} sun={[92, 66]} ground={104} clouds={[[6, 20, 0.8]]} tufts={[4, 100]} moon={[96, 14]} moonPhase="crescent" />
        <HomeBird t={t} />
        <Shop t={t} />
        <Cord t={t} />
        <Lanterns t={t} />
        <Person {...keeper} />
        <Hearts t={t} x={head[0] + 7} y={head[1] - 7} show={during(t, TURN, CUSTOMER_TO + 1.2, 0.25)} />
        <Person {...customer} />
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
    { at: 0, label: '夕ぐれの みちに お店が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'つかれた 店の 人が あるいてくる' },
    { at: REACH_FROM, label: 'あかりの ひもを ひく' },
    { at: LIGHT, label: 'まどと ちょうちんに あかりが ともる', sound: 'pop' },
    { at: CUSTOMER_FROM, label: '「あけるよ」 おきゃくさんが かけつける' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '営 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
