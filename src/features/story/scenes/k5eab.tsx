/*
 * 庫(くら・しゃこ): あめの日、おとうさんが くるまを やねの ある こやに しまう。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … やね の てっぺんの 小さな かざぐるまの えんとつ(はいきとう)
 *   2画目(一)    … こやの やね(よこに のびた はり)
 *   3画目(ノ)    … やね を ささえる ななめの つっかえぼう
 *   4画目(一)    … くるまの やね(まえから 見た ところ)
 *   5・6画目     … くるまの まどの わく(ガラスの ふち)
 *   7画目(一)    … フロントガラスの ワイパー
 *   8画目(一)    … ボンネットの うえの ふち
 *   9画目(一)    … くるまの まえの バンパー
 *   10画目(丨)   … くるまの まんなか(おとうさんの からだ の ほぼ まっすぐ うえ)
 *   (字の 部位は 广=やね と 車=くるま。絵の くるま は 車を まえから 見た かたち)
 *
 * ながれ
 *   くもって あめが ふってくる → おとうさんは 「ぬれちゃう」と こまった かお で くるまを はしらせる
 *   → やねの ある こやに くるまを とめる → あめが あたらない。ほっとして にっこり、手を ふる
 *   → ほね が ひかって、絵が うすくなり、字「庫」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, PALETTE, Person, Rain, Sigh, Sweat, posture, shade, type Expression } from '../sceneFigures'

const CHAR = '庫'

/** くぎり の時間(秒) */
const RAIN = 0.3
const DRIVE = 1.3
const PARK = 4.6
const RELIEF = 5.0
const WAVE = 5.7
const INK = 7.3
const DONE = 10.2
const DURATION = 10.8

const GROUND = 93
/** くるま の まんなか の x */
const CAR_X = 60
const ROOF_COLOR = '#b9573f'
const CAR_COLOR = '#4a8fd8'
const GLASS = '#cfe9f7'
const TIRE = '#3a3f4a'
const BACK_WALL = '#e8d3a8'
const PRESSED = '#d9c08f'

/** こや: やね・つっかえぼう・おくの かべ・ゆか。あめ は おくの かべ が さえぎる */
function Shed({ t }: SceneProps) {
  const roof = span(t, 0.1, 0.8, backOut)
  const wall = span(t, 0.3, 0.9, easeOut)
  return (
    <>
      <Layer opacity={wall}>
        <rect x="28" y="24" width="62" height="73" fill={BACK_WALL} />
        {/* かべの いたの すじ */}
        <path d="M40 26 V96 M52 26 V96 M68 26 V96 M80 26 V96" stroke={PRESSED} strokeWidth="0.8" fill="none" />
        {/* ゆか(コンクリート) */}
        <rect x="26" y="92" width="66" height="6" rx="1.5" fill="#b8bcc4" />
      </Layer>
      <Layer scale={roof} origin={[55, 22]}>
        {/* 3画目: ななめの つっかえぼう */}
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={4.6} />
        {/* 2画目: やね の はり と かわら */}
        <Bone char={CHAR} n={2} color={ROOF_COLOR} width={6.4} />
        <path d="M24 27.2 Q56 24.6 88 23.8" fill="none" stroke={shade(ROOF_COLOR, 0.7)} strokeWidth="1.2" strokeLinecap="round" />
        {/* 1画目: はいきとう(えんとつ)。ふたの かさ つき */}
        <Bone char={CHAR} n={1} color="#8a8f99" width={5.4} />
        <path d="M49 12.4 Q54.6 8.4 60 12.4 Z" fill={shade(ROOF_COLOR, 0.85)} />
      </Layer>
    </>
  )
}

/** くるまの なか の おとうさん(まえむき。ハンドルを もって うんてん) */
function Driver({ t }: SceneProps) {
  const face: Expression = t < PARK ? 'worried' : t < RELIEF + 0.4 ? 'surprised' : 'joy'
  // ほっとして 手を ふる。ふる とき は 外がわへ ひらく
  const wave1 = span(t, WAVE, WAVE + 0.4, easeOut)
  const hello = mixLimb({ swing: 42, bend: 62, fore: 22, foreBend: 40 }, { swing: 124, bend: 36 + wave(t, 0.5) * 22 }, wave1)
  const down = { swing: 42, bend: 62, fore: 22, foreBend: 40 }
  const look = { ...LOOKS.man, top: CLOTHES.yellow.top }
  return (
    <Person
      x={CAR_X}
      y={91}
      facing="front"
      build="adult"
      height={56}
      look={look}
      face={face}
      gaze={t < PARK ? 0.7 : 0}
      pose={{ ...posture('sitChair', 'front'), rightArm: down, leftArm: hello, head: t < PARK ? 2 : -2 }}
    />
  )
}

/** くるま(まえから 見た かたち)。まどの ガラス → おとうさん → わく・ボンネット の じゅん */
function Car({ t }: SceneProps) {
  return (
    <>
      {/* タイヤ(まえの 2本) */}
      <rect x="33.4" y="76" width="7" height="17" rx="2.4" fill={TIRE} />
      <rect x="79.6" y="76" width="7" height="17" rx="2.4" fill={TIRE} />
      {/* ぜんたい の ボディ */}
      <rect x="36" y="33" width="48" height="47" rx="6" fill={CAR_COLOR} />
      {/* まどの ガラス と おとうさん */}
      <rect x="41" y="44" width="38" height="23" rx="2.6" fill={GLASS} />
      <Driver t={t} />
      {/* 4画目: やね の ふち(ひかり) */}
      <Bone char={CHAR} n={4} color={shade(CAR_COLOR, 0.82)} width={3.6} />
      {/* 5・6画目: まどの わく */}
      <path d="M41 44 H79 V67 H41 Z" fill="none" stroke={shade(CAR_COLOR, 0.7)} strokeWidth="2" strokeLinejoin="round" />
      {/* ボンネット */}
      <rect x="36" y="67" width="48" height="13" rx="3" fill={shade(CAR_COLOR, 0.88)} />
      <rect x="55" y="71" width="10" height="5" rx="1.4" fill="#2f3a4a" />
      <ellipse cx="45.5" cy="73.4" rx="3.6" ry="2.4" fill="#fff3b8" />
      <ellipse cx="74.5" cy="73.4" rx="3.6" ry="2.4" fill="#fff3b8" />
      {/* バンパー の した(くるま の した の かげ)。おとうさん の あし は 見えない */}
      <rect x="38" y="84" width="44" height="8" rx="1.5" fill="#2a303a" />
      {/* 9画目: まえの バンパー */}
      <rect x="31" y="80" width="58" height="5.2" rx="2.4" fill="#d5dae2" />
      {/* 7画目: ワイパー(まどの した) */}
      <path d="M44 63.4 L76 63.2" stroke="#2f3a4a" strokeWidth="1.1" strokeLinecap="round" />
    </>
  )
}

/** くるま の いち: とおくから ちかづいて、こや に とまる(とおい ほど 小さく うえに ある) */
function Vehicle({ t }: SceneProps) {
  const go = span(t, DRIVE, PARK, easeInOut)
  const dx = mix(t, DRIVE, PARK, 44, 0, easeInOut)
  const dy = mix(t, DRIVE, PARK, -14, 0, easeInOut)
  const size = mix(t, DRIVE, PARK, 0.4, 1, easeInOut)
  // はしっている あいだ だけ、すこし ゆれる
  const bump = go > 0 && go < 1 ? Math.abs(wave(t, 0.34)) * 0.9 * (1 - go) : 0
  const appear = span(t, DRIVE - 0.3, DRIVE + 0.1)
  if (appear <= 0) return null
  return (
    <Layer x={dx} y={dy - bump} opacity={appear}>
      <Layer scale={size} origin={[CAR_X, GROUND]}>
        <ellipse cx={CAR_X} cy="94" rx="31" ry="2.6" fill="#000000" opacity="0.14" />
        <Car t={t} />
        <Sweat t={t} x={CAR_X + 9} y={46} show={during(t, DRIVE + 0.4, PARK - 0.2, 0.3)} />
        <Sigh x={CAR_X - 6} y={52} p={span(t, PARK + 0.1, PARK + 0.9, easeOut)} show={during(t, PARK + 0.1, PARK + 0.9, 0.2)} />
      </Layer>
    </Layer>
  )
}

/** あめ の みずたまり。ほっと した ところで、ひかりが さす */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const rainAmount = span(t, RAIN, RAIN + 1.2)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[13, 13]} overcast={span(t, 0, 1.2)} clouds={[[-4, 30, 1], [94, 36, 0.9], [50, 8, 0.8]]} />
        <Rain t={t} amount={rainAmount} ground={96} top={-4} />
        <Shed t={t} />
        <Vehicle t={t} />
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
    { at: 0, label: 'あめが ふってくる', sound: 'pop' },
    { at: DRIVE, label: 'おとうさんが くるまを はしらせる' },
    { at: PARK, label: 'やねの ある こやに くるまを しまう', sound: 'pop' },
    { at: RELIEF, label: 'あめに ぬれなくて ほっと' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '庫 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
