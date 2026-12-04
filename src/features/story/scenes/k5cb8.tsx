/*
 * 岸(きし): 船が つく みずべに、山の がけ。
 * 海を 来た 子どもの ヨットが、山の がけの ふもとの きし に つく。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(山)   … がけの うしろに そびえる 山の 3つの みね(まんなか が いちばん たかい)
 *   4画目(一)         … がけの てっぺん(草の はえた ふち)
 *   5画目(厂)         … がけの 左がわ の かたむいた はだ(ふもとの 砂はま まで)
 *   6画目(一)         … ヨットの 帆の 上の よこ木
 *   7画目(一)         … ヨットの 帆の 下の よこ木(ブーム)
 *   8画目(丨)         … ヨットの マスト
 *
 * ながれ
 *   山と がけ が あらわれる → 風を うけて、子どもの ヨットが 海を はしってくる(ながい たびで ふあん)
 *   → 子どもが がけを みつけて「はっ」 → ヨットが ふもとの きし に ゆっくり つく
 *   → 風が やんで、子どもは 大よろこび(とびはねて ばんざい)。かもめ が がけに とまる
 *   → ほね が ひかって、絵が うすくなり、字「岸」が のこる
 *
 * 人は Person(体格 child・背 44)。ヨット・がけ・山・かもめ の たまご は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Hearts, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sun, Sweat, Wind, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '岸'

/** くぎり の時間(秒) */
const SAIL_FROM = 0.7
const SEE = 2.7
const STOP = 4.6
const CHEER = 4.9
const INK = 6.9
const DONE = 10.3
const DURATION = 11

/** ヨット の 場所(きし に ついた とき) */
const MAST_X = 58
const DECK = 84
const HULL_BOTTOM = 98
const START_SHIFT = 72
/** 子ども の こし の x(ヨットの とも) と 足もと(ふなぞこ の 中) */
const KID_X = 78
const KID_Y = 91
const KID_HEIGHT = 44

const SEA_ROCK = '#c9aa8a'
const SEA_ROCK_DARK = '#b08f70'
const MOUNTAIN = '#8db39a'
const MOUNTAIN_SHADE = '#78a086'
const HULL = '#d9654b'
const HULL_STRIPE = '#fff1d6'

/** 山: 3つの みね(画 1・2・3)。のぼってくる */
function Mountains({ t }: SceneProps) {
  const rise = span(t, 0, 0.9, backOut)
  return (
    <Layer scaleY={Math.max(0.01, rise)} origin={[54.5, 66]}>
      <path d="M10 66 L29 18 L40 30 L54 9 L68 29 L83 13 L109 44 V66 Z" fill={MOUNTAIN} />
      <path d="M29 18 L40 30 L34 46 Z M54 9 L68 29 L58 46 Z M83 13 L109 44 L88 46 Z" fill={MOUNTAIN_SHADE} />
      {/* みね の 雪 */}
      <path d="M54 9 L50.4 16.4 L52.6 15.2 L54.6 17.4 L56.6 15.2 L58.2 16.2 Z" fill="#ffffff" />
      <path d="M29 18 L26.4 24.6 L28.4 23.6 L30 25.4 L31.6 23.4 Z" fill="#ffffff" />
      <path d="M83 13 L80 20 L82 19 L83.8 21 L85.6 19 L86.8 19.8 Z" fill="#ffffff" />
    </Layer>
  )
}

/** 海: とおくは うすく、てまえは こく。なみの しるし が ゆれる */
function Sea({ t }: SceneProps) {
  const drift = wave(t, 3) * 1.6
  return (
    <>
      <rect x="-2" y="64" width="113" height="40" fill="#bfe3f7" />
      <rect x="-2" y="82" width="113" height="22" fill={PALETTE.water} />
      <path d={`M${3 + drift} 70 h7 M${14 - drift} 75 h6 M${6 + drift} 86 h8 M${96 - drift} 89 h8 M${70 + drift} 92 h7`} stroke={PALETTE.waterLight} strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </>
  )
}

/** がけ(画 4・5): てっぺん は 草、左がわ は ふもとへ かたむいて 砂はま に つながる */
function Cliff({ t }: SceneProps) {
  const foam = wave(t, 2.2) * 1.2
  return (
    <>
      <path d="M29 44 L109 42 V83 H36 Q22 84 10.5 89.5 L15.3 84.2 L19.5 78.5 L23 72.3 L25.8 65.8 L27.8 59 L29.3 52 Z" fill={SEA_ROCK} />
      {/* ひかげ の はだ: ひだり ほど くらい。すじ は ななめに して 画と かさねない */}
      <path d="M29 44 L36 44 L30 66 L23 72.3 L25.8 65.8 L27.8 59 L29.3 52 Z" fill={SEA_ROCK_DARK} />
      <path d="M96 52 l5 8 l-3 9 M45 66 l3 6 M84 62 l2 6 M101 74 l-4 6" stroke={SEA_ROCK_DARK} strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <ellipse cx="68" cy="66" rx="3.2" ry="2" fill={SEA_ROCK_DARK} />
      <ellipse cx="38" cy="52" rx="2.6" ry="1.7" fill={SEA_ROCK_DARK} />
      {/* てっぺん の 草 */}
      <path d="M28 44.4 Q28 40.8 31.4 40.8 H109 V44.8 H31 Q28 44.8 28 44.4 Z" fill={PALETTE.leafDark} />
      <path d="M31 40.8 H109 V42.4 H31 Z" fill={PALETTE.leaf} />
      {/* ふもと の 砂 と なみうちぎわ */}
      <path d="M10.5 89.5 L15.3 84.2 L22 82.4 L34 83 Q22 84 10.5 89.5 Z" fill="#f0dcae" />
      <path d={`M${36 + foam} 83.4 H109 M${12 - foam} 90 Q22 87.4 30 86.4`} stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.85" />
    </>
  )
}

/** ヨット の 帆と よこ木 と マスト(画 6・7・8)。かぜ で ふくらむ */
function Rig({ billow }: { readonly billow: number }) {
  const b = 2.6 * billow
  return (
    <>
      <path d={`M41 57 Q${33.5 - b} 65.5 30 74 H91 Q${83 - b} 65.5 75 57 Z`} fill="#ffffff" />
      <path d={`M58 57.6 Q${52 - b} 66 56 74 H91 Q${83 - b} 65.5 75 57.6 Z`} fill="#eaf1f7" />
      <rect x={MAST_X - 1.3} y="55" width="2.6" height="38" rx="1.2" fill={PALETTE.bark} />
      <path d="M41 57 H75 M30 74 H91" stroke={PALETTE.barkDark} strokeWidth="1.8" strokeLinecap="round" />
      <path d={`M${MAST_X + 1.3} 55.4 l8.6 2.2 l-8.6 2.6 Z`} fill={PALETTE.fruit} />
    </>
  )
}

/** ヨット の ふね の 体(子どもの てまえ に かぶせる) */
function Hull() {
  return (
    <>
      <path d={`M31 ${DECK} H90 Q88 ${HULL_BOTTOM} 78 ${HULL_BOTTOM} H43 Q33 ${HULL_BOTTOM - 1} 31 ${DECK} Z`} fill={HULL} />
      <path d={`M32.4 ${DECK + 5} H88.6 L88.2 ${DECK + 8} H33.4 Z`} fill={HULL_STRIPE} />
      <rect x="29.6" y={DECK - 1.6} width="62" height="2.6" rx="1.3" fill={PALETTE.barkDark} />
    </>
  )
}

/** 子ども の ポーズ: ふあん → 手を かざして みつける → ばんざい */
function kidAt(t: number, dx: number, dy: number) {
  const x = KID_X + dx
  const base = { x, y: KID_Y + dy, build: 'child', height: KID_HEIGHT, facing: 'left' } as const
  const head = personRig(base).world.head
  const holdRight: Limb = { swing: 22, bend: 52 }
  const hold: PersonPose = { rightArm: holdRight, leftArm: { swing: 14, bend: 44 }, torso: -3, head: 6 }
  const look = span(t, SEE - 0.2, SEE + 0.4, easeInOut) * (1 - span(t, STOP - 0.2, STOP + 0.2))
  const cheer = span(t, CHEER, CHEER + 0.4, backOut)
  const salute: PersonPose = { ...hold, rightArm: mixLimb(holdRight, { to: [head[0] - 6.5, head[1] - 0.5] }, look), head: 0 }
  const up: PersonPose = { ...posture('banzai', 'left'), rightArm: { swing: 118 + wave(t, 0.5) * 12, bend: 10 }, leftArm: { swing: 135 - wave(t, 0.5) * 10, bend: 8 } }
  const pose = mixPose(salute, up, cheer)
  // よろこびの ジャンプ(ばんざい の まま 2かい)
  const hopT = t - (CHEER + 0.4)
  const lift = hopT > 0 && hopT < 1.2 ? 3.4 * Math.abs(Math.sin((hopT / 0.6) * Math.PI)) : 0
  const face = t < SEE ? 'worried' : t < SEE + 0.9 ? 'surprised' : t < CHEER ? 'smile' : 'joy'
  return { base, head, pose, lift, face } as const
}

/** かもめ: とんできて、がけの てっぺん に とまる */
function Gull({ t }: SceneProps) {
  const arrive = span(t, CHEER + 0.3, CHEER + 1.7, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const x = 118 - arrive * 22
  const y = 14 + arrive * 25.4 - Math.sin(arrive * Math.PI) * 6
  return <Bird x={x} y={y} t={t} flying={!landed} facing="left" color="#ffffff" dark="#c9d6e6" />
}

function Picture({ t }: SceneProps) {
  const arrive = span(t, SAIL_FROM, STOP, easeOut)
  const dx = START_SHIFT * (1 - arrive)
  const settle = span(t, STOP - 0.6, STOP + 0.6)
  const dy = wave(t, 1.7) * 0.9 * (1 - 0.6 * settle)
  const billow = 1 - 0.8 * span(t, STOP - 0.4, STOP + 0.5)
  const kid = kidAt(t, dx, dy)
  const [hx, hy] = kid.head
  return (
    <>
      <rect x="-2" y="-2" width="113" height="113" fill={PALETTE.sky} />
      <Sun t={t} x={99} y={13} r={5} />
      <Clouds t={t} at={[[14, 14, 1]]} speed={1} />
      <Mountains t={t} />
      <Sea t={t} />
      <Layer scaleY={Math.max(0.01, span(t, 0.1, 0.7, backOut))} origin={[54.5, 84]}>
        <Cliff t={t} />
      </Layer>
      <Wind t={t} x={106} y={64} dir={-1} reach={30} show={during(t, SAIL_FROM + 0.1, STOP - 0.2, 0.5)} />
      <Layer x={dx} y={dy}>
        <Rig billow={billow} />
      </Layer>
      <Person {...kid.base} look={LOOKS.girl} face={kid.face} pose={kid.pose} lift={kid.lift} />
      <Layer x={dx} y={dy}>
        <Hull />
      </Layer>
      {/* ふなぞこ に かかる なみ(ふねが すこし しずんで 見える) */}
      <Layer x={0} y={wave(t, 2.4) * 0.5}>
        <path d="M-2 96.4 Q8 94.4 18 96.4 T38 96.4 T58 96.4 T78 96.4 T98 96.4 T118 96.4 V104 H-2 Z" fill={PALETTE.water} opacity="0.75" />
      </Layer>
      <Sweat t={t} x={hx + 6 + 0} y={hy - 5} show={during(t, SAIL_FROM + 0.3, SEE - 0.1, 0.3)} dir={1} />
      <Notice x={hx} y={hy - 1} r={5.2} show={during(t, SEE, SEE + 0.7, 0.15)} dir={-1} />
      <Hearts t={t} x={hx - 2} y={hy - 8} show={during(t, CHEER + 0.3, STOP + 2.2, 0.3)} />
      <Gull t={t} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Picture t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '山と がけ が あらわれる', sound: 'pop' },
    { at: SAIL_FROM, label: '子どもの ヨットが 海を はしってくる' },
    { at: SEE, label: 'がけを みつけた!', sound: 'pop' },
    { at: STOP, label: 'ふねが きし に つく' },
    { at: CHEER, label: 'やったあ! ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '岸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
