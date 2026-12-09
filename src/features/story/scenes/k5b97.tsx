/*
 * 宗(しゅう): 雨の日、おばあちゃんと 子が 小さな おやしろの やねの下で、てを あわせて いのる。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … やねの てっぺんに たつ かざり(きんいろの ぼう)
 *   2画目(ノ)  … ひだりの はしら(やねを ささえる)
 *   3画目(一)  … やねの ひさし(よこに ながい のき)
 *   4画目(一)  … おやしろの なかの たな(かがみ を のせる)
 *   5画目(一)  … おやしろの ゆか(たかい だい)
 *   6画目(亅)  … だいを ささえる まんなかの はしら
 *   7・8画目   … だいを ささえる ひだり と みぎの ななめの あしがため
 *
 * ながれ
 *   雨が ふりだす → おやしろが たつ(だい → はしら → やね) → 子と おばあちゃんが ぬれながら かけこむ
 *   → やねの 下で ならんで、てを あわせて めを とじる → 雨が やんで お日さまが 出る
 *   → ほっと にっこり → ほね が ひかって、絵が うすくなり、字「宗」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, Rain, run, Sweat, turnAround, walk, type Expression, type LimbAngles, type PersonPose } from '../sceneFigures'

const CHAR = '宗'

/** くぎり の時間(秒) */
const RAIN_ON = 0.2
const BUILD_END = 1.8
const ARRIVE = 3.1
const TURN = 3.1
const PRAY = 3.6
const EYES_OPEN = 6.1
const SUN = 5.8
const HANDS_DOWN = 6.4
const INK = 8.0
const DONE = 11.2
const DURATION = 12

const GROUND = 96
/** おやしろの 足もと(だい の はしら と あしがため が つく 高さ) */
const STILT_FOOT = 96
/** 2人の いのる ばしょ(こし の x) */
const GRANNY_X = 71
const CHILD_X = 36
const GRANNY_H = 52
const CHILD_H = 44

const WOOD_LIGHT = '#b9824f'
const GOLD = '#f2b632'
const INSIDE = '#e9d3b0'
const ROOF_DARK = '#b9503b'

/** おやしろ。だい(あし → ゆか)→ はしら と たな → やね の じゅんに たつ */
function Shrine({ t }: SceneProps) {
  const legs = span(t, 0.35, 0.95, backOut)
  const floor = span(t, 0.7, 1.15, backOut)
  const walls = span(t, 1.0, 1.4, easeOut)
  const roofDrop = span(t, 1.2, BUILD_END, backOut)
  return (
    <>
      <ellipse cx="55" cy="97.6" rx={40 * legs} ry="2.6" fill="#000000" opacity="0.1" />
      {/* だい の あし: 6画目(まんなか)・7・8画目(ななめ の あしがため) */}
      <Layer scaleY={legs} origin={[55, STILT_FOOT]}>
        <Bone char={CHAR} n={7} color={PALETTE.barkDark} width={4.4} />
        <Bone char={CHAR} n={8} color={PALETTE.barkDark} width={4.4} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={5.2} />
      </Layer>
      {/* ゆか(5画目)。まえの がわ だけ 少し 明るい */}
      <Layer scaleX={Math.max(0.01, floor)} opacity={floor > 0 ? 1 : 0} origin={[55, 56]}>
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={5.4} />
      </Layer>
      {/* うしろの かべ と はしら と たな */}
      <Layer opacity={walls}>
        <path d="M21.6 27 L87 27 L90.6 55 L14.4 55 Z" fill={INSIDE} />
        <path d="M14.4 56 L17.5 39.8 M90.6 56 L87 28" stroke={PALETTE.bark} strokeWidth="3.6" strokeLinecap="round" fill="none" />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.6} />
        <Bone char={CHAR} n={4} color={WOOD_LIGHT} width={3.4} />
        {/* たな の 上の かがみ と、おそなえ の もち */}
        <circle cx="54.5" cy="33" r="4.2" fill={GOLD} />
        <circle cx="54.5" cy="33" r="2.8" fill="#fff3b0" />
        <ellipse cx="45" cy="38.2" rx="3.6" ry="1.6" fill="#ffffff" />
        <ellipse cx="64.5" cy="38.2" rx="3.6" ry="1.6" fill="#ffffff" />
      </Layer>
      {/* やね: ひさし(3画目)と かざり(1画目)。上から ぽん と おちて くる */}
      <Layer y={-(1 - roofDrop) * 40} opacity={span(t, 1.2, 1.4)}>
        <path d="M5 29 Q30 22 54 13 Q78 22 103 29 Z" fill={PALETTE.roof} />
        <path d="M5 29 Q30 22 54 13 Q78 22 103 29" fill="none" stroke={ROOF_DARK} strokeWidth="1.2" strokeLinejoin="round" />
        <Bone char={CHAR} n={3} color={ROOF_DARK} width={3.6} />
        <Bone char={CHAR} n={1} color={GOLD} width={2.6} />
      </Layer>
    </>
  )
}

/** いのる手: むねの 前で あわせる。からだの 中ごろ(あわせた 手)へ のばす */
function prayerPose(hands: number, x: number, y: number, depth: number): PersonPose {
  const down: LimbAngles = { swing: 6, bend: 8 }
  return {
    rightArm: mixLimb(down, { to: [x - 1.1, y], depth }, hands),
    leftArm: mixLimb(down, { to: [x + 1.1, y], depth }, hands),
  }
}

/** 2人の 気もち: ぬれて こまる → めを とじて いのる → ほっと にっこり */
function mood(t: number, who: 'child' | 'granny'): Expression {
  if (t < PRAY) return who === 'child' ? 'worried' : 'sad'
  if (t < EYES_OPEN) return 'closed'
  return t < HANDS_DOWN + 0.4 ? 'smile' : 'joy'
}

/** 子: くるくる かけこんで きて、おばあちゃんの となりで 正面むき に いのる */
function Child({ t }: SceneProps) {
  const dash = run(t, { from: -22, to: CHILD_X, start: 1.0, end: ARRIVE - 0.1, build: 'child', height: CHILD_H })
  const hands = span(t, PRAY, PRAY + 0.5, easeInOut) * (1 - span(t, HANDS_DOWN, HANDS_DOWN + 0.5, easeInOut))
  const arrived = t >= ARRIVE
  const bow = arrived ? 6 * span(t, PRAY + 0.3, PRAY + 0.8) * (1 - span(t, EYES_OPEN - 0.5, EYES_OPEN)) : 0
  const pray = prayerPose(hands, CHILD_X, 71, 3.6)
  const turn = turnAround(t, TURN, 'right', 'front')
  const pose: PersonPose = arrived ? { ...pray, head: bow, torso: 0 } : { ...dash.pose, head: 6 }
  const hop = t > HANDS_DOWN + 0.1 ? Math.abs(wave(t - HANDS_DOWN, 0.6)) * 1.6 * during(t, HANDS_DOWN + 0.1, INK - 0.4, 0.15) : 0
  return <Person {...dash} {...(arrived ? turn : {})} y={GROUND} look={LOOKS.girl} face={mood(t, 'child')} pose={pose} lift={(arrived ? 0 : dash.lift ?? 0) + hop} />
}

/** おばあちゃん: ゆっくり あるいて きて、かさ がわりに 手を あたまに のせて、やねの 下へ */
function Granny({ t }: SceneProps) {
  const go = walk(t, { from: -10, to: GRANNY_X, start: 0.9, end: ARRIVE - 0.2, build: 'elder', height: GRANNY_H, step: GRANNY_H * 0.36, armSwing: 16 })
  const hands = span(t, PRAY, PRAY + 0.5, easeInOut) * (1 - span(t, HANDS_DOWN, HANDS_DOWN + 0.5, easeInOut))
  const arrived = t >= ARRIVE
  const bow = arrived ? 6 * span(t, PRAY + 0.3, PRAY + 0.9) * (1 - span(t, EYES_OPEN - 0.5, EYES_OPEN)) : 0
  const pray = prayerPose(hands, GRANNY_X, 66, 4)
  const turn = turnAround(t, TURN, 'right', 'front')
  const pose: PersonPose = arrived ? { ...pray, head: bow } : go.pose
  return <Person {...go} {...(arrived ? turn : {})} y={GROUND} look={LOOKS.grandma} face={mood(t, 'granny')} pose={pose} />
}

/** あめ が やんだ あと、小鳥が とんで きて ちゅんちゅん */
function Songbird({ t }: SceneProps) {
  const fly = span(t, SUN, SUN + 1.6, easeOut)
  if (fly <= 0) return null
  const landed = fly >= 1
  const x = 112 - fly * 22
  const y = 6 + fly * 14 - Math.sin(fly * Math.PI) * 5 - (landed ? Math.abs(wave(t, 0.7)) * 0.8 : 0)
  return <Bird x={x} y={y} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // 雨の つよさ: ふりだす → つよく → やむ。くもり も いっしょに はれる
  const rain = span(t, RAIN_ON, 0.9) * (1 - span(t, 5.0, SUN + 0.6))
  const gray = mix(t, 0.1, 0.8, 0, 1) * (1 - span(t, 5.2, SUN + 0.8))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const worriedSweat = during(t, 1.6, ARRIVE + 0.1, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={Math.max(0, Math.min(1, gray))} sun={gray > 0.5 ? null : undefined} />
        <Rain t={t} amount={rain} ground={98} top={-4} />
        <Shrine t={t} />
        <Granny t={t} />
        <Child t={t} />
        <Sweat t={t} x={CHILD_X + 7} y={59} show={worriedSweat * (t < ARRIVE ? 1 : 0)} />
        <Songbird t={t} />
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
    { at: 0, label: '雨が ふりだす', sound: 'pop' },
    { at: 0.9, label: 'おやしろが たつ' },
    { at: 1.8, label: '子と おばあちゃんが かけこむ' },
    { at: PRAY, label: 'やねの 下で てを あわせる', sound: 'pop' },
    { at: SUN, label: '雨が やんで お日さま' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '宗 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
