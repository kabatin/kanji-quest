/*
 * 岡(おか): うえが たいらな、ひくい 山。のぼって、みんなで ピクニック。
 *
 * ほね(分けない字: 1つの絵として 描く。画との だいたいの 対応)
 *   1・2画目(冂)  … 岡の りょうがわの なだらかな のぼり坂 と、まっすぐ たいらな てっぺん
 *   5画目(一)     … てっぺんの たいらな 草はら(みんなが すわる ところ)
 *   6〜8画目(山)  … 人の あつまる ひくい 山(ふもと から てっぺん まで)
 *
 * ながれ
 *   ひくい 山が もこっと 立ちあがる → おかあさんが さきに のぼって てっぺんへ
 *   → 女の子は あせを かきながら おくれて のぼる(ふう)→ おかあさんが 手まねきで「おいで」
 *   → てっぺんに ついて、たいらで ひろい けしきに びっくり → ばんざい!
 *   → しきものを ひろげて ならんで すわり、おべんとうで ピクニック(ちょうちょ が とぶ)
 *   → ほね が ひかって、絵が うすくなり、字「岡」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Butterfly, Flower, Hearts, LOOKS, mixLimb, mixPose, Notice, Person, posture, Sigh, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '岡'

/** くぎり の時間(秒) */
const MOM_START = 0.9
const MOM_END = 3.1
const MOM_TURN = 3.3
const GIRL_START = 1.2
const GIRL_END = 4.4
/** おかあさんの「おいで」 */
const BECKON = 3.5
/** てっぺんの けしきに びっくり */
const VIEW = 4.5
const CHEER = 5.0
const SIT = 5.9
const LUNCH = 6.4
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

/** てっぺんの 高さ(山の ふちの y)・足もと の y・左右のはし */
const TOP = 62
const PLATEAU_L = 24
const PLATEAU_R = 84
const FOOT_Y = 91

const GIRL_STAND_X = 32
const MOM_STAND_X = 64

const smooth = (u: number) => {
  const k = Math.min(1, Math.max(0, u))
  return k * k * (3 - 2 * k)
}

/** 山の ふち の y。ひだり は ふもと から なだらかに のぼり、てっぺんは たいら */
function ridge(x: number): number {
  if (x >= PLATEAU_R) return ridge(PLATEAU_L + PLATEAU_R - x)
  if (x >= PLATEAU_L) return TOP
  return FOOT_Y - (FOOT_Y - TOP) * smooth((x + 4) / (PLATEAU_L + 4))
}

/** 人の 足もと の y(のぼり坂 でも 足が 地面に つく) */
const feetAt = (x: number) => ridge(x) + 6

const HILL_POINTS = Array.from({ length: 34 }, (_, i) => {
  const x = -12 + i * 4
  return `${x} ${Math.round(ridge(x) * 10) / 10}`
}).join(' L')

function Hill({ t }: SceneProps) {
  // 山が 下から もこっと のびる
  const rise = span(t, 0, 1.0, easeOut)
  return (
    <Layer scaleY={0.3 + 0.7 * rise} origin={[54, 99]} opacity={Math.min(1, rise * 3)}>
      <path d={`M${HILL_POINTS} L122 101 L-12 101 Z`} fill="#8ccf7e" />
      {/* てっぺんの たいらな 草はら(明るい 1だん) */}
      <rect x={PLATEAU_L - 2} y={TOP - 0.5} width={PLATEAU_R - PLATEAU_L + 4} height="12" rx="4" fill="#b7e29a" />
      <path d="M8 84 q3 -2 6 0 M92 82 q3 -2 6 0 M30 90 q3 -2 6 0 M76 90 q3 -2 6 0" fill="none" stroke="#6fb868" strokeWidth="1.1" strokeLinecap="round" />
    </Layer>
  )
}

/** しきもの(あか と しろ の チェック)。まんなか から ひろがる */
function Blanket({ t }: SceneProps) {
  const grow = span(t, CHEER + 0.6, SIT + 0.2, easeOut)
  if (grow <= 0) return null
  const x0 = 22
  const w = 52
  const cols = 13
  return (
    <Layer scaleX={grow} origin={[x0 + w / 2, 70]} opacity={Math.min(1, grow * 2)}>
      <rect x={x0} y="65.6" width={w} height="7" rx="1.2" fill="#e8645a" />
      {Array.from({ length: cols * 2 }, (_, i) => {
        const col = Math.floor(i / 2)
        const row = i % 2
        if ((col + row) % 2 === 0) return null
        return <rect key={i} x={x0 + (col * w) / cols} y={65.6 + row * 3.5} width={w / cols} height="3.5" fill="#fff4e0" />
      })}
    </Layer>
  )
}

/** ばんざい: よこむき で うでが かおに かぶらない よう、ななめ まえ うえ へ */
const BANZAI: PersonPose = { leftArm: { swing: 128, bend: 14 }, rightArm: { swing: 112, bend: 18 }, torso: -4, head: -8 }
const SIT_RIGHT = posture('seiza', 'right')
const SIT_LEFT = posture('seiza', 'left')

/** おかあさん: さきに のぼって、てっぺんで ふりむき「おいで」、あとで すわる */
function Mom({ t }: SceneProps) {
  if (t < MOM_START - 0.05) return null
  const walking = walk(t, { from: -18, to: MOM_STAND_X, start: MOM_START, end: MOM_END, build: 'adult', height: 50, armSwing: 20 })
  const turn = turnAround(t, MOM_TURN, 'right', 'left')
  const beckon = span(t, BECKON, BECKON + 0.35) * (1 - span(t, CHEER, CHEER + 0.3))
  const hang = { swing: 3, bend: 8 }
  // おいで: うでを あげて、ひじから さきを ふる
  const call = { swing: 112, bend: 46 + wave(t, 0.5) * 24 }
  const standing: PersonPose = { ...walking.pose, rightArm: mixLimb(walking.pose.rightArm ?? hang, call, beckon) }
  const sit = span(t, SIT, SIT + 0.5, easeInOut)
  const pose = mixPose(standing, SIT_LEFT, sit)
  const face = t < BECKON ? 'normal' : 'smile'
  const x = walking.x
  return <Person {...walking} {...turn} x={x} y={feetAt(x)} look={LOOKS.woman} face={face} pose={pose} />
}

/** 主役の 女の子: おくれて のぼる → びっくり → ばんざい → すわって ピクニック */
function Girl({ t }: SceneProps) {
  if (t < GIRL_START - 0.05) return null
  const walking = walk(t, { from: -18, to: GIRL_STAND_X, start: GIRL_START, end: GIRL_END, build: 'child', height: 38, armSwing: 12 })
  const x = walking.x
  // のぼり坂 では まえに かたむく
  const slope = 1 - span(x, PLATEAU_L - 4, PLATEAU_L + 6)
  const climbing = t < GIRL_END ? { ...walking.pose, torso: 10 * slope + 3, head: 6 } : walking.pose
  const cheer = span(t, CHEER, CHEER + 0.45, backOut)
  const cheered = mixPose(climbing, BANZAI, Math.min(1, cheer))
  const sit = span(t, SIT, SIT + 0.5, easeInOut)
  const hop = Math.abs(wave(t - CHEER, 0.6)) * 2.2 * during(t, CHEER + 0.3, SIT - 0.1, 0.1)
  const pose = mixPose(cheered, SIT_RIGHT, sit)
  const face = t < VIEW ? (t < GIRL_END - 0.1 ? 'worried' : 'sleepy') : t < CHEER ? 'surprised' : 'joy'
  return <Person {...walking} x={x} y={feetAt(x)} look={LOOKS.girl} face={face} lift={hop} pose={pose} gaze={0} hairSway={wave(t, 0.5) * 6 * (t < GIRL_END ? 1 : 0.3)} />
}

/** おべんとうの かご。ふたりの まんなか に ぽん と 出る */
function Lunch({ t }: SceneProps) {
  const pop = Math.max(0, span(t, LUNCH, LUNCH + 0.4, backOut))
  if (pop <= 0) return null
  return (
    <Layer scale={pop} origin={[48, 70]}>
      <Basket x={48} y={67.4} width={9} items={['#e8534a', '#ffd24a', '#55b86e']} handle={false} />
    </Layer>
  )
}

/** ひとやすみ の ちょうちょ。てっぺんの うえを ひらひら */
function Flutter({ t }: SceneProps) {
  const show = span(t, LUNCH + 0.3, LUNCH + 0.8)
  if (show <= 0) return null
  const p = t - LUNCH
  return <Butterfly x={86 - p * 3.2 + Math.sin(p * 2.6) * 6} y={38 + Math.sin(p * 3.4) * 4 + p * 1.2} t={t} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flowers = span(t, 0.8, 1.4, backOut)
  const sweat = during(t, GIRL_START + 0.4, GIRL_END, 0.3)
  const girlX = walk(t, { from: -18, to: GIRL_STAND_X, start: GIRL_START, end: GIRL_END, build: 'child', height: 38 }).x
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[4, 100]} />
        <Hill t={t} />
        <Flower x={80} y={68.5} color="#f07f9e" grow={flowers} sway={wave(t, 2.6) * 2} size={0.8} />
        <Flower x={83} y={67.5} color="#ffd24a" grow={flowers} sway={wave(t, 2.2) * 2} size={0.7} />
        <Blanket t={t} />
        <Lunch t={t} />
        <Mom t={t} />
        <Girl t={t} />
        <Sweat t={t} x={girlX - 2} y={feetAt(girlX) - 40} show={sweat} />
        <Sigh x={girlX - 4} y={feetAt(girlX) - 28} p={span(t, GIRL_END - 0.4, GIRL_END + 0.2, easeOut)} show={during(t, GIRL_END - 0.4, GIRL_END + 0.2, 0.15)} />
        <Notice x={GIRL_STAND_X + 9} y={feetAt(GIRL_STAND_X) - 46} r={4} show={during(t, VIEW, CHEER + 0.2, 0.15)} dir={1} />
        <Hearts t={t} x={48} y={feetAt(48) - 42} show={during(t, LUNCH + 0.6, INK - 0.1, 0.3)} />
        <Flutter t={t} />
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
    { at: 0, label: 'うえが たいらな、ひくい 山', sound: 'pop' },
    { at: MOM_START, label: 'おかあさんと 女の子が のぼる' },
    { at: BECKON, label: 'おかあさんが「おいで」' },
    { at: VIEW, label: 'てっぺんは たいらで ひろい!', sound: 'pop' },
    { at: SIT, label: 'ならんで ピクニック' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '岡 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
