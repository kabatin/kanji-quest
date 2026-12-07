/*
 * 望(のぞむ): 夜、こどもが つちの うえで せのびして、とおくの まんまるな 月を ながめる。
 *
 * ほね(画と絵の対応)
 *   1画目       … 大きな 木の えだの 先に のびた 小えだ
 *   2画目       … 木の みきから よこに のびた 太い えだ
 *   3画目       … えだから ぶらさがる ブランコ(ロープ と 座板)
 *   4〜7画目    … 夜空の まんまるな 月(月が ひかる 輪と、中の 2本の もよう)
 *   8・10画目   … こどもが 目いっぱい のばした うでの むき(だいたい)
 *   9画目       … せのびして 立つ こどもの どう と あし
 *   11画目      … こどもが 立っている 地面(つち)
 *
 * ながれ
 *   夜。大きな 木が そだつ → こどもが あるいてきて 立ちどまり、月を さがして 見上げる
 *   → 月は 雲に かくれていて 見えない(「?」)→ 雲が ながれて、まんまるの 月が あらわれる(「はっ」)
 *   → もっと よく 見たくて、つまさきで 立って うでを のばす(せのび)→ にっこり
 *   → ほね が ひかって、絵が うすくなり、字「望」が のこる
 *
 * 人は Person。あるきは walk。月・雲・ブランコ・木は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '望'

/** くぎり の時間(秒) */
const ARRIVE = 0.7
const STOP = 2.6
/** 雲が ながれはじめる → 月が すっかり あらわれる */
const DRIFT = 3.0
const REVEAL = 4.3
const STRETCH_FROM = 4.5
const STRETCH_TO = 5.3
const INK = 6.5
const DONE = 9.5
const DURATION = 10.2

const GROUND = 94
const KID_X = 55
const KID_HEIGHT = 44
/** 月の まんなか と 半径(4〜7画目の 輪に かさなる) */
const MOON_X = 77.5
const MOON_Y = 36
const MOON_R = 16
/** 空へ のばした 手の さき(月の ほうへ) */
const REACH_NEAR: Limb = { swing: 128, bend: 6 }
const REACH_FAR: Limb = { swing: 110, bend: 10 }

const BARK_DARK = '#6b4a31'
const ROPE = '#d9bd86'
const PLANK = '#b98a55'

/** 夜の 大きな 木。みき が のびて、えだ(2画目)・小えだ(1画目)・ブランコ(3画目)が 出る */
function NightTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.5, backOut)
  const boughs = span(t, 0.25, 0.7, backOut)
  const swingIn = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.2) * 1.2
  const swing = wave(t, 2.6) * 2
  return (
    <>
      <Layer scaleY={trunk} origin={[3, GROUND + 2]}>
        <rect x="-6" y="24" width="17" height="73" rx="3" fill={PALETTE.bark} />
        <path d="M2 40 q1.6 6 0 12 M7 62 q-1.4 5 0.2 10" fill="none" stroke={BARK_DARK} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Canopy x={8} y={10} r={24} grow={span(t, 0.4, 1)} sway={sway} />
      <Layer scale={boughs} origin={[10, 30]}>
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={4.4} />
        {/* 1画目: えだの 先の 小えだ と 葉 */}
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={2.2} />
        <circle cx="34.4" cy="12.6" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="33" cy="11.4" r="3" fill={PALETTE.leaf} />
      </Layer>
      {/* ブランコ: ロープは えだから ま下に、座板は 2本の ロープの あいだ */}
      <Layer scaleY={swingIn} origin={[35, 30]}>
        <Layer rotate={swing} origin={[35, 30]}>
          <Bone char={CHAR} n={3} color={ROPE} width={1.3} />
          <rect x="21.4" y="49.4" width="28.4" height="3" rx="1.2" fill={PLANK} />
          <path d="M48.6 30 V50" stroke={ROPE} strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        </Layer>
      </Layer>
    </>
  )
}

/** 空の 月。雲に かくれていて、雲が ながれると あらわれる */
function NightMoon({ t }: SceneProps) {
  const cloudX = MOON_X + mix(t, DRIFT, REVEAL + 0.4, 0, 64, easeInOut)
  const glow = 1 + wave(t, 2.4) * 0.04
  const rise = mix(t, DRIFT, REVEAL, 2, 0, easeOut)
  // 雲の うしろでは ひかりも ぼんやり。あらわれると ひかりの わが ひろがる
  const shine = 0.35 + 0.65 * span(t, DRIFT, REVEAL)
  return (
    <>
      <circle cx={MOON_X} cy={MOON_Y + rise} r={MOON_R * 2.1 * glow} fill={PALETTE.moonGlow} opacity={0.12 * shine} />
      <circle cx={MOON_X} cy={MOON_Y + rise} r={MOON_R * 1.5 * glow} fill={PALETTE.moonGlow} opacity={0.18 * shine} />
      <circle cx={MOON_X} cy={MOON_Y + rise} r={MOON_R} fill={PALETTE.moon} />
      <circle cx={MOON_X - 5} cy={MOON_Y + rise - 3} r="3.4" fill={PALETTE.moonShade} />
      <circle cx={MOON_X + 5.5} cy={MOON_Y + rise + 5} r="2.4" fill={PALETTE.moonShade} />
      <circle cx={MOON_X + 3} cy={MOON_Y + rise - 8} r="1.6" fill={PALETTE.moonShade} />
      {/* 月を かくす 夜の 雲(まるい ふくらみ を かさねる) */}
      <g fill="#3d4f72">
        <circle cx={cloudX - 15} cy={MOON_Y + 5} r="12" />
        <circle cx={cloudX - 3} cy={MOON_Y - 6} r="15" />
        <circle cx={cloudX + 12} cy={MOON_Y + 2} r="13" />
        <circle cx={cloudX + 20} cy={MOON_Y + 12} r="9" />
        <circle cx={cloudX - 2} cy={MOON_Y + 11} r="14" />
      </g>
      <g fill="#5a6f96" opacity="0.7">
        <circle cx={cloudX - 5} cy={MOON_Y - 10} r="9" />
        <circle cx={cloudX + 10} cy={MOON_Y - 3} r="6" />
      </g>
    </>
  )
}

/** こどもの かっこう。あるいてきて 立ちどまり、見上げて、せのびして うでを のばす */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT })
  const look = span(t, STOP, STOP + 0.4, easeInOut)
  const stretch = span(t, STRETCH_FROM, STRETCH_TO, easeInOut)
  const hang: Limb = { swing: 4, bend: 8 }
  // てまえ(左)の うでを さきに、むこう(右)の うでを すこし おくれて のばす
  const farStretch = span(t, STRETCH_FROM + 0.12, STRETCH_TO, easeInOut)
  const leftArm = stretch > 0 ? mixLimb(hang, REACH_NEAR, stretch) : walking.pose.leftArm
  const rightArm = farStretch > 0 ? mixLimb(hang, REACH_FAR, farStretch) : walking.pose.rightArm
  const happy = t >= STRETCH_TO
  const face = t < STOP ? 'normal' : t < REVEAL - 0.5 ? 'worried' : t < STRETCH_FROM ? 'surprised' : happy ? 'joy' : 'smile'
  // つまさき立ち: 体ぜんたいが すこし うきあがり、のけぞって 月を 見る
  const bounce = happy ? Math.abs(wave(t, 1.1)) * 0.5 : 0
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lift: stretch * 1.8 + bounce,
    gazeY: -1 * look,
    pose: { ...walking.pose, leftArm, rightArm, torso: -3 * stretch, head: -6 * look - 7 * stretch },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} moon={null} sun={null} ground={95} clouds={[[96, 70, 0.6]]} tufts={[20, 90]} />
        <NightMoon t={t} />
        <NightTree t={t} />
        <Layer opacity={span(t, ARRIVE - 0.1, ARRIVE + 0.1)}>
          <Person {...kid} />
          <Question x={head[0] + 6} y={head[1] - 12} show={during(t, STOP + 0.2, REVEAL - 0.5, 0.2)} t={t} />
          <Notice x={head[0] + 7} y={head[1] - 6} r={4} show={during(t, REVEAL - 0.4, STRETCH_FROM + 0.2, 0.15)} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '夜。大きな 木が そだつ', sound: 'pop' },
    { at: ARRIVE, label: 'こどもが あるいてくる' },
    { at: STOP + 0.2, label: '月を さがして 見上げる。雲で 見えない' },
    { at: REVEAL - 0.5, label: '雲が ながれて、まんまるの 月が あらわれる', sound: 'pop' },
    { at: STRETCH_FROM, label: 'せのびして、うでを のばす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '望 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
