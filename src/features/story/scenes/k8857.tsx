/*
 * 街(まち): 十字の 大きな 道に、お店が ずらり。
 * あさの しずかな まちで 女の子が 道に まよう。お店が あきはじめ、パンの いい においで うれしくなる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ)  … 左の パンやさんの、ななめに はりだした しまもようの ひさし(の ふち)
 *   3画目(丨)     … パンやさんの 入り口の はしら
 *   4・6・7画目   … 十字路の まんなかに 立つ あんない ばん の 3まいの 板(上・中・下)
 *   5・8画目(丨)  … あんない ばん の 太い はしら(上と下)
 *   9画目         … はしらの 足もとの 花だん(ゆるい さかに ならぶ 土と 花)
 *   10画目(一)    … 右の お店の かんばん
 *   11画目(一)    … 右の お店の しまもようの ひさし
 *   12画目(亅)    … 右の お店の あいだを 通る 雨どい(下で ひじ の ように まがる)
 *
 * ながれ
 *   あさ、お店は シャッターが しまって しずか → 女の子が 道に まよいこむ(「?」)
 *   → 右の お店の おじさんが シャッターを あけて「いらっしゃい」→ ひさしが ひろがり、街灯が ともる
 *   → 左の パンやさんも あいて、いい においが ながれてくる → 女の子は むきを かえて にっこり、とびはねる
 *   → ほね が ひかって、絵が うすくなり、字「街」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, turnAround, walk, type Expression, type Look, type PersonPose } from '../sceneFigures'

const CHAR = '街'

/** くぎり の時間(秒) */
const SIGN = 0.6
const WALK = 0.8
const STOP = 2.7
/** 右の お店の シャッターが あく */
const OPEN_R = 3.9
/** 左の パンやさんが あく */
const OPEN_L = 5.0
/** 女の子が においに 気づいて、むきを かえる */
const NOTICE = 5.6
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

/** 道: 歩道の 上の 地面(お店の 足もと)と、女の子・おじさんの 足もと */
const SHOP_BASE = 90
const ROAD_FEET = 99
const WALK_FEET = 94.5
/** 女の子が 立ち止まる x(あんない ばん の 左) */
const GIRL_STAND = 39

const WOOD = '#d9a066'
const WOOD_DARK = '#a9743f'
const STRIPE_RED = '#e8574d'
const STRIPE_YELLOW = '#f6c344'
const CREAM = '#fff6e3'
const SHUTTER = '#98a3ae'
const SHUTTER_LINE = '#7d8995'
const INSIDE_WARM = '#7a5236'
const INSIDE_COOL = '#566a7d'

/** 巻きあげ式の シャッター。open = 1 で ぜんぶ あがる */
function Shutter({ x, y, w, h, open }: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly open: number }) {
  const shown = h * (1 - open)
  if (shown <= 0.2) return null
  return (
    <g>
      <rect x={x} y={y} width={w} height={shown} fill={SHUTTER} />
      {[0.25, 0.5, 0.75].map((k) => (
        <rect key={k} x={x} y={y + shown * k} width={w} height="0.6" fill={SHUTTER_LINE} />
      ))}
      <rect x={x - 0.6} y={y + shown - 1.2} width={w + 1.2} height="1.6" rx="0.6" fill={SHUTTER_LINE} />
    </g>
  )
}

/** おくの とおい 道と 小さな いえ(十字路の むこうが 見える ように) */
function FarStreet() {
  return (
    <g>
      <path d="M36 90 L66 90 L55.5 60 L48.5 60 Z" fill={PALETTE.path} />
      <rect x="37" y="52" width="9" height="9" rx="1" fill="#f2c9a0" />
      <path d="M36 53 L41.5 47 L47 53 Z" fill="#cf6a54" />
      <rect x="58" y="54" width="8" height="7" rx="1" fill="#d6e6c8" />
      <path d="M57 55 L62 50 L67 55 Z" fill="#7aa3d6" />
    </g>
  )
}

/** パンを ならべた たな */
function BreadShelf() {
  return (
    <g>
      <rect x="7" y="78" width="15" height="1.6" fill={WOOD_DARK} />
      <rect x="7" y="70" width="15" height="1.6" fill={WOOD_DARK} />
      {[9.5, 13.5, 17.5].map((cx) => (
        <ellipse key={cx} cx={cx} cy="76.8" rx="2.2" ry="1.4" fill="#e6a85c" />
      ))}
      {[10.5, 15.5, 19.5].map((cx) => (
        <ellipse key={cx} cx={cx} cy="68.8" rx="2.2" ry="1.4" fill="#e6a85c" />
      ))}
      {[12, 17].map((cx) => (
        <circle key={cx} cx={cx} cy="85" r="2.4" fill="#d58b4a" />
      ))}
    </g>
  )
}

/** くだものの はこ */
function FruitCrates() {
  return (
    <g>
      <rect x="86" y="80" width="14" height="9" rx="1" fill={WOOD} />
      <rect x="86" y="80" width="14" height="1.4" fill={WOOD_DARK} />
      {[88.6, 92, 95.4, 98.8].map((cx, i) => (
        <circle key={cx} cx={cx} cy="79.4" r="1.9" fill={i % 2 === 0 ? '#e8574d' : '#f29a3a'} />
      ))}
      <rect x="86" y="64" width="14" height="1.6" fill={WOOD_DARK} />
      {[88.6, 92, 95.4, 98.8].map((cx) => (
        <ellipse key={cx} cx={cx} cy="62.6" rx="1.6" ry="2" fill="#6fbf6a" />
      ))}
    </g>
  )
}

/** 左の パンやさん。1・2画目 の ひさし、3画目 の はしら */
function LeftShop({ t }: SceneProps) {
  const open = span(t, OPEN_L, OPEN_L + 0.7, easeInOut)
  const awning = 0.12 + 0.88 * span(t, OPEN_L + 0.1, OPEN_L + 0.8, backOut)
  return (
    <g>
      <rect x="4" y="16" width="30" height={SHOP_BASE - 16} rx="1.5" fill="#f6dcb4" />
      <rect x="4" y="16" width="30" height="3.4" fill="#b8553f" />
      {/* 2かいの まど */}
      <rect x="6.5" y="22" width="8" height="9" rx="1" fill="#bfe0f2" />
      <rect x="6.5" y="22" width="8" height="1" fill="#ffffff" opacity="0.5" />
      {/* 入り口(ドア) */}
      <rect x="26" y="66" width="6.4" height="24" rx="0.8" fill="#b9743f" />
      <circle cx="27.6" cy="79" r="0.6" fill="#ffd24a" />
      {/* 店の 中(パン) */}
      <rect x="7" y="64" width="15" height="26" rx="1" fill={INSIDE_WARM} />
      <BreadShelf />
      <Shutter x={7} y={64} w={15} h={26} open={open} />
      {/* 3画目: 入り口の はしら */}
      <Bone char={CHAR} n={3} color={WOOD_DARK} width={3} />
      {/* 1・2画目: しまの ひさし。ふちの ぼう(Bone)の あいだに ぬの */}
      <Layer scaleX={awning} scaleY={awning} origin={[29.3, 27]}>
        <path d="M29.5 17.8 L29 36.7 L9.9 63.8 L15.8 35.1 Z" fill={STRIPE_YELLOW} />
        <path d="M29.3 22 L28.9 30 L13 50 L17.2 33 Z" fill={CREAM} opacity="0.85" />
        <Bone char={CHAR} n={1} color={WOOD_DARK} width={2.2} />
        <Bone char={CHAR} n={2} color={WOOD_DARK} width={2.2} />
      </Layer>
    </g>
  )
}

/** 右の お店 2けん。10画目 の かんばん、11画目 の ひさし、12画目 の 雨どい */
function RightShops({ t }: SceneProps) {
  const openA = span(t, OPEN_R, OPEN_R + 0.7, easeInOut)
  const openB = span(t, OPEN_R + 0.5, OPEN_R + 1.2, easeInOut)
  const awning = 0.14 + 0.86 * span(t, OPEN_R + 0.3, OPEN_R + 1.0, backOut)
  return (
    <g>
      <rect x="68" y="20" width="15" height={SHOP_BASE - 20} rx="1.5" fill="#cfe3f0" />
      <rect x="83" y="20" width="21" height={SHOP_BASE - 20} rx="1.5" fill="#f7e1a8" />
      <rect x="68" y="20" width="36" height="3.2" fill="#6a7fa3" />
      {/* 2かいの まど */}
      <rect x="71" y="32.4" width="8" height="8" rx="1" fill="#bfe0f2" />
      <rect x="88" y="32.4" width="10" height="8" rx="1" fill="#bfe0f2" />
      {/* 店の 中 */}
      <rect x="70" y="52" width="11" height="38" rx="1" fill={INSIDE_COOL} />
      <rect x="85" y="52" width="17" height="38" rx="1" fill={INSIDE_WARM} />
      <FruitCrates />
      <Shutter x={70} y={52} w={11} h={38} open={openA} />
      <Shutter x={85} y={52} w={17} h={38} open={openB} />
      {/* 12画目: 雨どい(ひさし の ほうから 下へ、下で ひじ の ように まがる) */}
      <Bone char={CHAR} n={12} color="#9aa7b4" width={2.4} />
      {/* 10画目: かんばん(あかるい 板) */}
      <Bone char={CHAR} n={10} color={WOOD_DARK} width={7.4} />
      <Bone char={CHAR} n={10} color={WOOD} width={5.6} />
      <circle cx="78.6" cy="27.4" r="1.7" fill="#e6a85c" />
      <circle cx="85.6" cy="27.2" r="1.7" fill="#e8574d" />
      {/* 11画目: しまの ひさし */}
      <Layer scaleY={awning} origin={[83, 41.5]}>
        <Bone char={CHAR} n={11} color={STRIPE_RED} width={7.6} />
        {[71, 77, 83, 89, 95].map((x) => (
          <rect key={x} x={x - 1.6} y="41.7" width="3.2" height="7.4" fill={CREAM} />
        ))}
      </Layer>
    </g>
  )
}

/** 十字路の まんなかの あんない ばん。4〜9画目。街灯の あかりが ともる */
function SignPost({ t }: SceneProps) {
  const grow = span(t, 0, SIGN, backOut)
  const lamp = span(t, OPEN_R - 0.1, OPEN_R + 0.5)
  return (
    <>
      {/* 9画目: 足もとの 石の だい */}
      <Layer scaleX={0.5 + 0.5 * grow} origin={[50, 82]}>
        <Bone char={CHAR} n={9} color="#7a5236" width={5.4} />
        <Bone char={CHAR} n={9} color="#6a8f4a" width={2.6} />
        {[39, 44, 49, 55, 60].map((x, i) => (
          <circle key={x} cx={x} cy={84.4 - (x - 36) * 0.335 - 2.6} r="1.5" fill={["#f08aa6", "#ffd24a", "#ffffff", "#f08aa6", "#ffd24a"][i]} />
        ))}
      </Layer>
      <Layer scaleY={grow} origin={[52, 82]}>
        {/* 5・8画目: はしら(あいだも つなぐ) */}
        <rect x="50.6" y="40" width="3.4" height="14" fill={WOOD_DARK} />
        <Bone char={CHAR} n={5} color={WOOD_DARK} width={3.4} />
        <Bone char={CHAR} n={8} color={WOOD_DARK} width={3.4} />
        {/* 4・6・7画目: 3まいの 板 */}
        {[4, 6, 7].map((n) => (
          <g key={n}>
            <Bone char={CHAR} n={n} color={WOOD_DARK} width={6} />
            <Bone char={CHAR} n={n} color={WOOD} width={4.4} />
          </g>
        ))}
        {/* 板の しるし: パン・花・くだもの */}
        <ellipse cx="41.5" cy="30" rx="2.3" ry="1.5" fill="#c97f3c" />
        <circle cx="41.5" cy="45.2" r="1.2" fill="#f08aa6" />
        <circle cx="39.8" cy="45.2" r="1.1" fill="#f08aa6" />
        <circle cx="43.2" cy="45.2" r="1.1" fill="#f08aa6" />
        <circle cx="41.5" cy="45.2" r="0.7" fill="#ffd24a" />
        <circle cx="41.5" cy="63.2" r="1.9" fill="#e8574d" />
        {/* 街灯の あかり(はしらの てっぺん) */}
        <circle cx="51" cy="11.6" r={3.6 + 1.2 * lamp} fill="#fff3a8" opacity={0.35 * lamp} />
        <circle cx="51" cy="11.6" r="2.6" fill={lamp > 0.1 ? '#ffe46b' : '#d8d4c0'} />
      </Layer>
    </>
  )
}

/** あるく→たちどまる→においに 気づく→よろこぶ の 女の子 */
function girlAt(t: number) {
  const walking = walk(t, { from: -20, to: GIRL_STAND, start: WALK, end: STOP, build: 'child', height: 44 })
  const turn = t < NOTICE ? {} : turnAround(t, NOTICE, 'right', 'left')
  const joy = span(t, NOTICE + 0.5, NOTICE + 0.9, easeOut)
  const cheer = wave(t, 0.5) * 2.5
  const hang = { swing: 4, bend: 8 }
  const pose: PersonPose = {
    ...walking.pose,
    leftArm: mixLimb(walking.pose.leftArm ?? hang, { to: [GIRL_STAND - 5, 40 + cheer] }, joy),
    rightArm: mixLimb(walking.pose.rightArm ?? hang, { to: [GIRL_STAND - 1, 39 - cheer] }, joy),
    head: t < STOP ? 6 : t < NOTICE ? 0 : -4,
  }
  const hop = Math.abs(wave(t - NOTICE - 0.5, 0.55)) * 3 * during(t, NOTICE + 0.5, INK - 0.3, 0.15)
  const face: Expression = t < NOTICE ? 'worried' : t < NOTICE + 0.5 ? 'surprised' : 'joy'
  return { ...walking, ...turn, y: ROAD_FEET, pose, lift: hop, face }
}

/** 店の ひとが とびだして、てを ふって「いらっしゃい」 */
function Keeper({ t, x, facing, appear, look, armKey, wait }: { readonly t: number; readonly x: number; readonly facing: 'left' | 'right'; readonly appear: number; readonly look: Look; readonly armKey: 'leftArm' | 'rightArm'; readonly wait: number }) {
  const pop = Math.max(0, span(t, appear, appear + 0.4, backOut))
  if (pop <= 0) return null
  const hello = span(t, appear + 0.3, appear + 0.7, easeOut)
  const arm = mixLimb({ swing: 4, bend: 8 }, { swing: 148, bend: 18 + wave(t - wait, 0.5) * 14 }, hello)
  const pose: PersonPose = { [armKey]: arm, head: 0 }
  return (
    <Layer scale={pop} origin={[x, WALK_FEET]}>
      <Person x={x} y={WALK_FEET} facing={facing} build="adult" height={58} look={look} face="smile" pose={pose} />
    </Layer>
  )
}

/** パンの いい におい。左の お店から 女の子の ほうへ ただよう */
function Aroma({ t }: SceneProps) {
  const show = during(t, OPEN_L + 0.5, INK - 0.2, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.8} fill="none" stroke="#f2a83c" strokeWidth="1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset, i) => {
        const p = ((t - OPEN_L + offset) % 1 + 1) % 1
        const x = 24 + p * 11
        const y = 66 - i * 3.4 - p * 5
        return <path key={offset} d={`M${x} ${y} q1.6 -1.8 0 -3.6 q-1.6 -1.8 0 -3.6`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const girl = girlAt(t)
  const rig = personRig(girl)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 11]} clouds={[[14, 8, 0.7]]} tufts={[]} />
        <FarStreet />
        <LeftShop t={t} />
        <RightShops t={t} />
        <SignPost t={t} />
        {/* 歩道 と 道 */}
        <rect x="-2" y={SHOP_BASE} width="113" height="7" fill="#d9d0c0" />
        <rect x="-2" y={SHOP_BASE + 6.4} width="113" height="1" fill="#b8ae9c" />
        <rect x="-2" y="97.4" width="113" height="13" fill={PALETTE.path} />
        <Aroma t={t} />
        <Keeper t={t} x={75.5} facing="left" appear={OPEN_R + 0.55} look={{ ...LOOKS.man, top: '#f2b94b' }} armKey="rightArm" wait={OPEN_R} />
        <Keeper t={t} x={17} facing="right" appear={OPEN_L + 0.55} look={LOOKS.woman} armKey="leftArm" wait={OPEN_L} />
        <Person {...girl} look={LOOKS.girl} />
        <Question x={head[0] + headR + 3} y={head[1] - headR - 4} show={during(t, STOP + 0.15, OPEN_R + 0.2, 0.25)} t={t} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={-1} />
        <Hearts t={t} x={head[0] + 4} y={head[1] - headR - 2} show={during(t, NOTICE + 0.7, INK - 0.2, 0.3)} />
        <Bird x={118 - span(t, 6.0, 9.4) * 130} y={9 + Math.sin(span(t, 6.0, 9.4) * 5) * 2.5} t={t} flying facing="left" size={0.9} />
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
    { at: 0, label: 'しずかな 十字路。あんない ばん', sound: 'pop' },
    { at: WALK, label: '女の子が まよいこむ' },
    { at: STOP, label: 'どこだろう?(お店は シャッターが しまって いる)' },
    { at: OPEN_R, label: 'お店が あく。「いらっしゃい」', sound: 'pop' },
    { at: OPEN_L, label: 'パンやさんも あく。いい におい' },
    { at: NOTICE, label: '女の子は うれしくて とびはねる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '街 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
