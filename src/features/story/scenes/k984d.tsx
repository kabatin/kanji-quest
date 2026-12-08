/*
 * 額(がく): レジで、おきゃくさんが ねだんを 見て、おでこを ぴしゃり。
 *
 * ほね(画と絵の対応)
 *   客(きゃく)  … おみせ と おきゃくさん
 *     1画目(てん)       … 店の てっぺんの ちょうちん
 *     2画目             … ひさし(日よけ)を ささえる うで木
 *     3画目(ウかんむり)  … 店の ひさし(日よけ)の ふち
 *     4・5・6画目       … おきゃくさんの あたま から からだ の ならび(だいたい 同じ むき)
 *     7・8・9画目(口)   … レジの だい(カウンター)
 *   頁(あたま)  … ねふだ の ばん(ねだん の 一ぱん)
 *     10画目(一)        … ばん の 上の 赤い かざり
 *     11画目(ノ)        … かざり から さがる ひも と ふだ
 *     12・13画目        … ねふだ ばん の 左と 上・右の わく
 *     14・15・16画目    … ねふだ ばん の しきり 線(3だん)
 *     17・18画目        … ばん を ささえる 2本の あし
 *
 * ながれ
 *   店と ねふだ ばん が できる → おきゃくさんが ごきげんで あるいてくる
 *   → ばん の ねだん を 見る(下の だん の コインが どんどん ふえて、赤い 光)
 *   → びっくり! → 手を ふりあげて おでこを ぴしゃり →「たかいなあ」と あせが たらり
 *   → ほね が ひかって、絵が うすくなり、字「額」が のこる
 *
 * 人は Person。あるきは walk。おでこの ぴしゃり は うで を { to } で あたまの 前へ。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '額'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.4
/** ねふだ を 見て、コインが ふえる */
const LOOK = 2.5
const SHOCK = 3.3
const RAISE = 3.5
const SLAP = 3.85
const INK = 5.6
const DONE = 9.2
const DURATION = 10

const GROUND = 96
const CUSTOMER_X = 14
const HEIGHT = 58

const WALL = '#fbe8c4'
const WALL_SHADE = '#f0d5a3'
const AWNING_RED = '#e0574b'
const AWNING_WHITE = '#fff7e8'
const BOARD_FACE = '#fffaf0'
const BOARD_EDGE = '#8c5b3c'
const GOLD = '#f6c744'
const GOLD_DARK = '#d9a21f'
const TAG_RED = '#e5463b'

type Pt = readonly [number, number]

/* ───── みせ ───── */

/** 店の かべ・ひさし(日よけ)・ちょうちん。ひさし は 上から おりて ぽん と つく */
function Shop({ t }: SceneProps) {
  const wallUp = span(t, 0, 0.45, backOut)
  const drop = mix(t, 0.25, 0.7, -16, 0, backOut)
  const lamp = span(t, 0.55, 0.9, backOut)
  const stripes = [0, 1, 2, 3, 4, 5, 6, 7]
  return (
    <>
      <Layer scaleY={wallUp} origin={[30, GROUND + 1]}>
        <rect x="8" y="30" width="44" height="67" fill={WALL} />
        <rect x="8" y="30" width="44" height="3" fill={WALL_SHADE} />
        <rect x="8" y="93" width="44" height="4" fill={WALL_SHADE} />
      </Layer>
      <Layer y={drop} opacity={span(t, 0.25, 0.4)}>
        {/* 2画目: ひさし を ささえる うで木 */}
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={2.2} />
        {/* 3画目: ひさし(赤と白の しま)。ふち が ほね の 線 */}
        <path d="M12 24 H50 L52 31 H10 Z" fill={AWNING_WHITE} />
        {stripes.map((i) => (
          <path key={i} d={`M${12 + i * 5 - (i % 2 === 0 ? 0 : 0)} 24 h2.5 l0.9 7 h-2.5 Z`} fill={i % 2 === 0 ? AWNING_RED : AWNING_WHITE} />
        ))}
        {stripes.map((i) => (
          <circle key={`s${i}`} cx={12.4 + i * 5 + 1.6} cy="31" r="1.6" fill={i % 2 === 0 ? AWNING_RED : AWNING_WHITE} />
        ))}
        <rect x="12" y="23.2" width="38" height="1.8" rx="0.9" fill={AWNING_RED} />
      </Layer>
      {/* 1画目: ひさし の 上の ちょうちん */}
      <Layer scale={lamp} origin={[34, 25]}>
        <rect x="33.4" y="22.5" width="1.2" height="2" fill={PALETTE.barkDark} />
        <ellipse cx="34" cy="19" rx="2.7" ry="5.2" fill={TAG_RED} />
        <ellipse cx="33.2" cy="17.5" rx="0.9" ry="2" fill="#ff9a8a" opacity="0.8" />
        <rect x="32" y="13.4" width="4" height="1.4" rx="0.6" fill="#3e2c22" />
      </Layer>
    </>
  )
}

/** レジの だい(カウンター)。上に レジスター */
function Counter({ t }: SceneProps) {
  const pop = span(t, 0.6, 1.0, backOut)
  return (
    <Layer scale={pop} origin={[34, GROUND]}>
      <rect x="23.5" y="72" width="22.5" height="19" rx="1" fill="#b98a5e" />
      <rect x="23.5" y="72" width="22.5" height="2.6" rx="1" fill="#d9ad7c" />
      <rect x="23.5" y="88" width="22.5" height="3" fill="#8f6542" />
      <rect x="26.5" y="77" width="16.5" height="8" rx="1" fill="#a67a50" />
      {/* レジスター */}
      <rect x="28" y="64" width="13" height="8" rx="1.2" fill="#5c6b7a" />
      <rect x="29.4" y="61" width="7.6" height="4.6" rx="0.8" fill="#bfeadf" />
      <rect x="30" y="66.5" width="3" height="1.4" rx="0.5" fill="#dfe6ec" />
      <rect x="34.5" y="66.5" width="3" height="1.4" rx="0.5" fill="#dfe6ec" />
    </Layer>
  )
}

/* ───── ねふだ ばん ───── */

/** 1まい の コイン */
function Coin({ x, y, scale }: { readonly x: number; readonly y: number; readonly scale: number }) {
  if (scale <= 0) return null
  return (
    <Layer scale={scale} origin={[x, y]}>
      <circle cx={x} cy={y} r="1.9" fill={GOLD} />
      <circle cx={x} cy={y} r="1.1" fill="none" stroke={GOLD_DARK} strokeWidth="0.5" />
    </Layer>
  )
}

/** ねふだ ばん の 1だん: 品物 の 丸と、ねだん(コインの かず) */
function PriceRow({ t, y, item, coins, from }: { readonly t: number; readonly y: number; readonly item: string; readonly coins: number; readonly from: number }) {
  return (
    <>
      <circle cx="64" cy={y} r="3.4" fill={item} />
      <circle cx="63" cy={y - 1.1} r="1" fill="#ffffff" opacity="0.6" />
      {Array.from({ length: coins }, (_, i) => (
        <Coin key={i} x={72 + i * 4.2} y={y} scale={span(t, from + i * 0.18, from + i * 0.18 + 0.25, backOut)} />
      ))}
    </>
  )
}

function PriceBoard({ t }: SceneProps) {
  const grow = span(t, 0.35, 0.95, backOut)
  const sway = wave(t, 2.6) * 0.5
  // 3だん目(高い品物)の 赤い ひかり
  const alert = during(t, LOOK + 0.9, SLAP + 0.6, 0.2) * (0.55 + 0.45 * Math.abs(wave(t, 0.5)))
  return (
    <Layer scale={grow} origin={[72, GROUND]}>
      {/* 17・18画目: あし(ななめに ひらく) */}
      <Bone char={CHAR} n={17} color={PALETTE.bark} width={2.6} />
      <Bone char={CHAR} n={18} color={PALETTE.bark} width={2.6} />
      {/* 12・13画目: ばん の わく */}
      <rect x="55" y="32" width="35.4" height="49.5" rx="2.4" fill={BOARD_EDGE} />
      <rect x="57.2" y="34.2" width="31.2" height="45" rx="1.2" fill={BOARD_FACE} />
      {/* 14・15・16画目: しきり 線 */}
      {[47, 61.5, 76].map((y) => (
        <rect key={y} x="57.2" y={y - 0.5} width="31.2" height="1" fill="#d9c9a8" />
      ))}
      <rect x="57.2" y="62" width="31.2" height="13.8" fill={TAG_RED} opacity={alert * 0.35} />
      <PriceRow t={t} y={41} item="#7cc4f2" coins={1} from={LOOK} />
      <PriceRow t={t} y={54.5} item="#8bd69a" coins={2} from={LOOK + 0.35} />
      <PriceRow t={t} y={69} item="#f2a93b" coins={4} from={LOOK + 0.8} />
      {/* 10・11画目: 上の 赤い かざり と、さがる ひも・ふだ */}
      <Layer rotate={sway} origin={[72, 20]}>
        {/* 赤い かざり を ばん に つなぐ ひも */}
        <path d="M60 19 V34 M85 17 V33" stroke={PALETTE.barkDark} strokeWidth="0.8" fill="none" />
        <Bone char={CHAR} n={10} color={TAG_RED} width={3.4} />
        <Bone char={CHAR} n={11} color={PALETTE.barkDark} width={0.9} />
        <ellipse cx="68.4" cy="28" rx="2.5" ry="2.2" fill={GOLD} transform="rotate(-30 68.4 28)" />
        <circle cx="68.4" cy="28" r="0.7" fill={GOLD_DARK} />
      </Layer>
    </Layer>
  )
}

/* ───── おきゃくさん ───── */

const HANG: Limb = { swing: 4, bend: 10 }

/** おきゃくさん の 場所と かっこう。あるいてきて、ねだんを 見て、おでこを ぴしゃり */
function customerAt(t: number): PersonProps {
  const walking = walk(t, { from: CUSTOMER_X - 38, to: CUSTOMER_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: HEIGHT })
  const walked = t >= WALK_TO
  const shock = span(t, SHOCK, SHOCK + 0.25, easeOut)
  // びっくり で 少し のけぞり、ぴしゃり で 頭が うしろへ
  const hit = span(t, SLAP, SLAP + 0.12, easeOut)
  const torso = walked ? -3 * shock - 2 * hit : 0
  const head = walked ? mix(t, LOOK, LOOK + 0.5, 0, 6) * (1 - shock) - 6 * shock - 4 * hit : 0
  const face = !walked ? 'smile' : t < SHOCK ? 'normal' : t < SLAP ? 'surprised' : t < SLAP + 0.9 ? 'strain' : 'worried'
  return {
    ...walking,
    y: GROUND,
    look: { ...LOOKS.man, hairStyle: 'short' },
    face,
    gazeY: walked && t < SHOCK ? 0.2 : 0,
    pose: walked ? { ...walking.pose, leftArm: HANG, rightArm: HANG, torso, head } : walking.pose,
  }
}

/** ぴしゃり: 手を ふりあげて(こぶし の 高さ まで)、おでこへ。そのまま おでこに のせる */
function withSlap(base: PersonProps, t: number): PersonProps {
  const rig = personRig(base)
  const [hx, hy] = rig.world.head
  const r = rig.body.headR * rig.scale
  const forehead: Pt = [hx + r * 0.78, hy - r * 0.3]
  const raised: Pt = [hx + r * 2.6, hy - r * 1.9]
  const up = span(t, RAISE, SLAP - 0.05, easeInOut)
  const down = span(t, SLAP - 0.05, SLAP + 0.1, easeOut)
  const arm: Limb = t < RAISE ? HANG : t < SLAP - 0.05 ? mixLimb(HANG, { to: raised }, up) : mixLimb({ to: raised }, { to: forehead }, down)
  return { ...base, pose: { ...base.pose, leftArm: arm } }
}

/** ぴしゃり の しるし(おでこ から 3本の 線) */
function SlapMarks({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} stroke={PALETTE.notice} strokeWidth="1.2" strokeLinecap="round">
      {[-65, -30, 5].map((deg) => {
        const a = (deg * Math.PI) / 180
        const grow = 1 + (1 - show) * 0.8
        return <path key={deg} d={`M${x + Math.cos(a) * 3 * grow} ${y + Math.sin(a) * 3 * grow} L${x + Math.cos(a) * 6 * grow} ${y + Math.sin(a) * 6 * grow}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const customer = withSlap(customerAt(t), t)
  const rig = personRig(customer)
  const [hx, hy] = rig.world.head
  const r = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shop t={t} />
        <Counter t={t} />
        <PriceBoard t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...customer} />
          <Notice x={hx + 1} y={hy - 1} r={r} show={during(t, SHOCK, SLAP, 0.1)} dir={1} />
          <SlapMarks x={hx + r * 1.0} y={hy - r * 0.6} show={during(t, SLAP + 0.08, SLAP + 0.6, 0.15)} />
          <Sweat t={t} x={hx - r * 1.1} y={hy - r * 0.6} show={during(t, SLAP + 0.8, INK, 0.3)} />
        </Layer>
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
    { at: 0, label: 'おみせ と ねふだ の ばん が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'おきゃくさんが ごきげんで やってくる' },
    { at: LOOK, label: 'ばん の ねだん を 見る。コインが どんどん ふえる' },
    { at: SHOCK, label: 'たかい! おでこを ぴしゃり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '額 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
