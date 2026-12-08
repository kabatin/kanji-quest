/*
 * 特(とくべつ): お寺の 庭で、ひときわ りっぱな 牛を 見つけて、子どもが びっくり! とくべつな うし。
 *
 * ほね(画と絵の対応)  部位: 牛(1〜4画目)+ 寺(5〜10画目)
 *   1・2画目  … 牛の 2本の つの(左の ほうの ぶぶん)
 *   3画目(丨) … 牛の まえあし(まっすぐ 立つ あし)
 *   4画目     … 牛の せなかから くびへ のぼる せんと、せなかの 赤い ぬの
 *   5画目     … お寺の やねの むね(いちばん 上の 線)
 *   6画目(丨) … やねの てっぺんに 立つ 宝珠の ぼう
 *   7画目     … やねの のき(やねの 下の はし)
 *   8画目     … えんがわの てすり(よこの 木)
 *   9画目     … お寺の はしら
 *   10画目    … 小さな ちょうちん(ひもの ななめの 線)
 *   絵は 字と ぴったりは 重ならない。牛は 本ものの 形を まもり、だいたい 同じ 場所・同じ むき に している。
 *
 * ながれ
 *   お寺が できる → 牛が ぽんと あらわれる → 子どもが つかれた かおで あるいてくる
 *   → 牛を 見て はっ! → 牛が くびを 上げて ふんっと じまん → 子どもは びっくり から 大よろこびで ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「特」が のこる
 *
 * 人は Person。あるきは walk。牛・お寺の たてもの・ちょうちん は ここで 描く
 * (牛は 2字 以上で つかうなら、sceneFigures に ほしい)。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixPose, PALETTE, Person, personRig, Pillar, posture, shade, Sweat, TiledRoof, walk, Notice, type PersonProps } from '../sceneFigures'

const CHAR = '特'

/** くぎり の時間(秒) */
const WALK_FROM = 1.3
const WALK_TO = 3.7
const NOTICE = 3.85
const PROUD = 4.4
const CHEER = 5.5
const INK = 6.7
const DONE = 10.2
const DURATION = 11

const GROUND = 97
/** 子どもが 立ち止まる x(牛の 鼻先から すこし はなれる) */
const KID_X = 83
const KID_HEIGHT = 44

/* ───── 色 ───── */
const OX = '#9b6540'
const OX_DARK = '#6f4529'
const OX_LIGHT = '#efd2b0'
const HOOF = '#3b2a20'
const HORN = '#f5ecd6'
const CLOTH = '#d94a4a'
const GOLD = '#f2c14e'
const WALL = '#fbefd5'
const DOOR_DARK = '#5a3f2e'

/* ───── お寺(やね・はしら・えんがわ) ───── */
/** はしら の x。右から 2本目 が 9画目 */
const PILLARS = [52, 67, 81.8, 96]
const ROOF_X = 70
const EAVE_Y = 42.5
const FLOOR_Y = 91

function Temple({ t }: SceneProps) {
  // はしら・かべ が 下から たちあがり、やね が 上から おりてきて、さいごに 宝珠が ぽん と のる
  const posts = span(t, 0, 0.5, backOut)
  const roofDrop = mix(t, 0.3, 0.8, -26, 0, backOut)
  const jewel = span(t, 0.75, 1.05, backOut)
  const swing = wave(t, 2.2) * 3
  return (
    <>
      <Layer scaleY={posts} origin={[74, FLOOR_Y + 2]}>
        <rect x="49.5" y="43" width="49" height={FLOOR_Y - 43} fill={WALL} />
        {/* まんなかの 戸ぐちは くらい へや */}
        <rect x="69.5" y="45" width="10" height={FLOOR_Y - 45} fill={DOOR_DARK} />
        <rect x="53.5" y="45" width="10" height={FLOOR_Y - 45} fill={shade(WALL, 0.06)} />
        {/* 8画目: えんがわ の てすり(よこの 木) */}
        <rect x="48" y="58" width="52" height="2.6" rx="1" fill={PALETTE.pillarDark} />
        <rect x="48" y="58" width="52" height="1" rx="0.5" fill={PALETTE.pillar} />
        {PILLARS.map((x) => (
          <Pillar key={x} x={x} top={43} bottom={FLOOR_Y} width={3.6} />
        ))}
        {/* えんがわ の ゆか */}
        <rect x="45" y={FLOOR_Y} width="58" height="3.2" rx="0.8" fill={PALETTE.pillarDark} />
        <rect x="47" y={FLOOR_Y + 3} width="54" height="1.8" fill={shade(PALETTE.pillarDark, 0.15)} />
      </Layer>
      <Layer y={roofDrop} opacity={span(t, 0.3, 0.45)}>
        <TiledRoof x={ROOF_X} y={EAVE_Y} width={58} height={17} />
      </Layer>
      {/* 6画目: やねの てっぺん の 宝珠(ぼう と たま) */}
      <Layer scale={jewel} origin={[69.5, 25]}>
        <rect x="68.8" y="15" width="1.4" height="11" fill={GOLD} />
        <circle cx="69.5" cy="14" r="2.5" fill={GOLD} />
        <circle cx="68.8" cy="13.2" r="0.8" fill="#fff3c4" />
      </Layer>
      {/* 10画目: 戸ぐちの 中に ぶらさがる ちょうちん(ゆらゆら) */}
      <Layer x={10} rotate={swing} origin={[63, 48]} opacity={span(t, 0.8, 1.1)}>
        <path d="M63 48 V54" stroke={DOOR_DARK} strokeWidth="0.6" />
        <ellipse cx="63" cy="58" rx="3.2" ry="4.2" fill="#f7d86a" />
        <path d="M60 56.5 Q63 58 66 56.5 M60 59.5 Q63 61 66 59.5" stroke="#e39a3b" strokeWidth="0.6" fill="none" />
        <rect x="61.6" y="53.4" width="2.8" height="1.4" rx="0.5" fill={DOOR_DARK} />
      </Layer>
    </>
  )
}

/** お寺の まえの 石だたみ(ひらたい 石が ならぶ) */
function Stones() {
  return (
    <g fill="#d9d4c8">
      <ellipse cx="86" cy="99.2" rx="9" ry="1.5" />
      <ellipse cx="104" cy="98.6" rx="7" ry="1.3" />
      <ellipse cx="66" cy="99.6" rx="6" ry="1.2" />
    </g>
  )
}

/* ───── 牛(横むき。右むき) ───── */

/** 牛の あたま・くび・つの・赤い くびかざり。くびの つけねを じくに 上へ もちあげる */
function OxHead({ t, raise }: { readonly t: number; readonly raise: number }) {
  const bob = wave(t, 2.6) * 0.8 * (1 - raise)
  const earFlick = Math.max(0, wave(t, 1.7)) * 14
  return (
    <Layer rotate={-raise * 16 + bob} origin={[42, 62]}>
      {/* むこうがわ の つの */}
      <path d="M54 63 Q54.5 57.5 59 56.6" fill="none" stroke={shade(HORN, 0.12)} strokeWidth="1.7" strokeLinecap="round" />
      {/* くび */}
      <path d="M36 57 Q46 55 52 62 L55 75 Q46 82 39 76 Z" fill={OX} />
      {/* あたま */}
      <ellipse cx="55.5" cy="70" rx="7.2" ry="5" transform="rotate(22 55.5 70)" fill={OX} />
      <ellipse cx="61" cy="74" rx="3.8" ry="3.1" transform="rotate(22 61 74)" fill={OX_LIGHT} />
      <circle cx="62.2" cy="73.6" r="0.55" fill={HOOF} />
      <path d="M60 76.4 Q61.6 77 63 76" fill="none" stroke={OX_DARK} strokeWidth="0.5" strokeLinecap="round" />
      {/* め */}
      <circle cx="55" cy="68" r="0.95" fill="#2b2b2b" />
      <circle cx="55.3" cy="67.7" r="0.3" fill="#ffffff" />
      {/* 耳 */}
      <Layer rotate={-earFlick} origin={[50.5, 65]}>
        <ellipse cx="49" cy="65.2" rx="3.4" ry="1.6" transform="rotate(-28 49 65.2)" fill={OX_DARK} />
      </Layer>
      {/* てまえの つの(まえ上へ そる) */}
      <path d="M51.5 64 Q49.8 56 56 54" fill="none" stroke={HORN} strokeWidth="2.3" strokeLinecap="round" />
      <path d="M55 54.2 Q56.4 53.9 57.2 54.4" fill="none" stroke={shade(HORN, 0.25)} strokeWidth="1.2" strokeLinecap="round" />
      {/* 赤い くびかざり と 金の すず */}
      <path d="M43.5 59 Q49.5 66 47 77" fill="none" stroke={CLOTH} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="47.2" cy="78.2" r="1.9" fill={GOLD} />
      <path d="M45.8 78.2 H48.6" stroke="#b8862a" strokeWidth="0.4" />
    </Layer>
  )
}

/** 牛(からだ・あし・しっぽ・せなかの ぬの)。x 8〜62、地面 y = 97 */
function Ox({ t, raise }: { readonly t: number; readonly raise: number }) {
  const tail = wave(t, 1.9) * 12
  return (
    <>
      <ellipse cx="32" cy="97.8" rx="28" ry="2.2" fill="#000000" opacity="0.12" />
      {/* むこうがわ の あし */}
      <rect x="20" y="74" width="4.4" height="21" rx="1.6" fill={OX_DARK} />
      <rect x="40" y="74" width="4.4" height="21" rx="1.6" fill={OX_DARK} />
      <rect x="19.8" y="94.8" width="4.8" height="2.2" rx="0.8" fill={HOOF} />
      <rect x="39.8" y="94.8" width="4.8" height="2.2" rx="0.8" fill={HOOF} />
      {/* しっぽ(おしり の つけね から) */}
      <Layer rotate={tail} origin={[9.5, 62]}>
        <path d="M9.5 62 Q4 68 5.4 78" fill="none" stroke={OX_DARK} strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="5.4" cy="80" rx="1.5" ry="2.8" fill={HOOF} />
      </Layer>
      {/* からだ */}
      <path d="M9 65 Q10 57 22 57 L40 56.5 Q47 58 46 67 L45 77 Q40 83 28 82 Q13 82 10 76 Z" fill={OX} />
      <path d="M13 60 Q24 57.6 38 58" fill="none" stroke="#b78254" strokeWidth="1.2" strokeLinecap="round" />
      {/* てまえの あし(まえあし は 3画目 の 近く) */}
      <rect x="11.5" y="72" width="5.4" height="23" rx="2" fill={OX} />
      <rect x="30.6" y="74" width="5.6" height="21" rx="2" fill={OX} />
      <rect x="11.2" y="94.8" width="6" height="2.2" rx="0.8" fill={HOOF} />
      <rect x="30.3" y="94.8" width="6.2" height="2.2" rx="0.8" fill={HOOF} />
      {/* せなかの ぬの(赤に 金の ふち と ふさ) */}
      <path d="M17 58.4 Q28 55.6 38 58.4 L38.6 70 Q28 72.6 16.6 70 Z" fill={CLOTH} />
      <path d="M17 58.4 Q28 55.6 38 58.4 M16.6 70 Q28 72.6 38.6 70" fill="none" stroke={GOLD} strokeWidth="1.1" strokeLinecap="round" />
      <path d="M22 62.6 l2 2 l-2 2 l-2 -2 Z M32 63.2 l2 2 l-2 2 l-2 -2 Z" fill={GOLD} />
      {[19, 24, 29, 34].map((x) => (
        <circle key={x} cx={x} cy={72.4 + Math.sin(x) * 0.2} r="0.9" fill={GOLD} />
      ))}
      <OxHead t={t} raise={raise} />
    </>
  )
}

/** ふんっと じまん したとき、はなから 白い いき が 出る */
function Puff({ t, raise }: { readonly t: number; readonly raise: number }) {
  const p = span(t, PROUD + 0.5, PROUD + 1.2)
  if (p <= 0 || p >= 1) return null
  // くびを 上げた ぶん、はなの 位置も 上がる
  const nx = 63.5 + p * 4
  const ny = 73 - raise * 12 - p * 1.5
  return (
    <g opacity={1 - p} fill="#ffffff" stroke="#d4d9e2" strokeWidth="0.3">
      <circle cx={nx} cy={ny} r={1 + p * 1.8} />
      <circle cx={nx + 2.4 + p * 2} cy={ny - 1 - p} r={0.8 + p * 1.4} />
    </g>
  )
}

/** りっぱな ものの しるし: 牛の まわりで ひかる 小さな 星 */
function Glints({ t }: SceneProps) {
  const show = during(t, PROUD + 0.2, INK - 0.1, 0.3)
  if (show <= 0) return null
  const spots: readonly (readonly [number, number, number])[] = [[16, 48, 0], [44, 44, 0.4], [60, 52, 0.8], [28, 42, 1.2]]
  return (
    <g opacity={show} fill="#fff3a8">
      {spots.map(([x, y, offset]) => {
        const k = Math.max(0, Math.sin((t * 3.2 + offset * 5) % (Math.PI * 2)))
        const r = 1 + k * 2.2
        return <path key={x} d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} />
      })}
    </g>
  )
}

/* ───── 子ども ───── */

const BANZAI = posture('banzai', 'left')

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 128, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  // びっくり: すこし のけぞる。大よろこび: ばんざい して ぴょん と はねる
  const startle = span(t, NOTICE, NOTICE + 0.15, backOut) * (1 - span(t, NOTICE + 0.9, NOTICE + 1.3))
  const cheer = span(t, CHEER, CHEER + 0.4, easeInOut)
  const hop = Math.abs(Math.sin(span(t, CHEER, CHEER + 1.6) * Math.PI * 2)) * 2.2 * span(t, CHEER, CHEER + 0.2) * (1 - span(t, CHEER + 1.4, CHEER + 1.6))
  const standing = mixPose({}, BANZAI, cheer)
  const face = t >= CHEER ? 'joy' : t >= NOTICE ? 'surprised' : 'worried'
  const arrived = t >= WALK_TO
  return {
    ...walking,
    y: GROUND,
    look: { ...LOOKS.boy, top: '#4f9be0' },
    face,
    gazeY: arrived ? -0.3 : 0.8,
    lift: hop,
    pose: arrived ? { ...standing, torso: -startle * 7 + cheer * -4, head: -startle * 6 - cheer * 8 } : { ...walking.pose, head: 6 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const raise = span(t, PROUD, PROUD + 0.7, backOut)
  const oxPop = span(t, 0.7, 1.2, backOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // お寺の むね の すずめ: 子どもが 大よろこびで とびはねると びっくりして とんでいく
  const fly = span(t, CHEER + 0.1, CHEER + 0.9, easeInOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={104} clouds={[[24, 18, 0.7]]} tufts={[6, 112]} />
        <Temple t={t} />
        <Stones />
        {fly < 1 && (
          <Bird x={92 + fly * 34} y={26 - fly * 30} t={t} flying={fly > 0} facing="left" size={0.9} />
        )}
        <Layer scale={oxPop} opacity={span(t, 0.7, 0.85)} origin={[32, GROUND]}>
          <Ox t={t} raise={raise} />
        </Layer>
        <Puff t={t} raise={raise} />
        <Glints t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...kid} />
        </Layer>
        <Sweat t={t} x={head[0] + 7} y={head[1] - 4} show={during(t, WALK_FROM + 0.3, WALK_TO - 0.4, 0.3)} />
        <Notice x={head[0]} y={head[1]} r={headR + 1.5} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={-1} />
        <Hearts t={t} x={head[0] - 4} y={head[1] - headR - 5} show={during(t, CHEER + 0.3, INK, 0.3)} />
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
    { at: 0, label: 'お寺の 庭が できる', sound: 'pop' },
    { at: 0.7, label: 'りっぱな 牛が いる', sound: 'pop' },
    { at: WALK_FROM, label: 'つかれた 子どもが あるいてくる' },
    { at: NOTICE, label: 'あっ! 牛を 見つける', sound: 'pop' },
    { at: PROUD, label: '牛が くびを 上げて ふんっ' },
    { at: CHEER, label: 'とくべつな 牛! 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '特 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
