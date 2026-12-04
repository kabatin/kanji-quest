/*
 * 病(やまい): ねつが でて、ベッドで ねている。おかあさんが ひやしてくれて、すこし らくに なる。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … へやの うえの ほう(てんじょう の かざり と かもい)
 *   3画目(丿)  … ベッドの あたまがわの ささえ(疒 の「やまいだれ」。ねこむ ところ)
 *   4・5画目   … ベッドの かたわらの 小さな はしら と おかあさんの うで の あたり
 *   6〜10画目  … ベッドと、ふとんを かぶって ねている 子(丙)
 *                  (字に ぴったり 重ならなくても、だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   へやに ベッドが あらわれる → 子が ねつで まっかな 顔、あせを かいて「ふうふう」くるしそう
 *   → おかあさんが しんぱいして かけつけ、ひたいに つめたい タオルを のせる
 *   → ひんやり きもちよくて、子の 顔が やすらぎ、ほっと にっこり
 *   → ほね が ひかって、絵が うすくなり、字「病」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { CLOTHES, Hearts, LOOKS, lieDown, mixLimb, Person, personRig, Room, Sigh, Sweat, walk } from '../sceneFigures'

const CHAR = '病'

/** くぎり の時間(秒) */
const MOTHER_COMES = 2.0
const MOTHER_STOPS = 3.6
/** タオルを のせる */
const TOWEL = 4.3
const RELIEF = 5.4
const INK = 6.6
const DONE = 10.0
const DURATION = 10.8

/** ベッドの ふとんの うえ(ねる 子の せなかが つく 高さ) */
const MATTRESS = 78
/** ベッドの あしの 先(ゆか) */
const BED_FLOOR = 93
/** おかあさんの 足もと(ベッドより てまえ) */
const MOTHER_Y = 99
const MOTHER_X = 12
const MOTHER_HEIGHT = 56
/** ねている 子の こし の x(あたまが ひだり、足が みぎ) */
const CHILD_X = 66

const WOOD = '#b9854f'
const WOOD_DARK = '#9a6a3a'
const SHEET = '#f4f1ea'
const BLANKET = '#7fb8e6'
const BLANKET_DARK = '#5f9acb'
const TOWEL_COLOR = '#e9f6ff'

/** ベッド(あたまがわ の ささえ・ふとん・足がわ の いた) */
function Bed({ grow }: { readonly grow: number }) {
  return (
    <Layer opacity={grow} scale={0.9 + 0.1 * grow} origin={[56, BED_FLOOR]}>
      <ellipse cx="56" cy={BED_FLOOR + 1.6} rx="38" ry="2.4" fill="#000000" opacity="0.1" />
      {/* あしがわ の いた */}
      <rect x="85" y="68" width="5" height={BED_FLOOR - 68} rx="1.8" fill={WOOD} />
      {/* あたまがわ の ささえ(疒 の ながい たて) */}
      <rect x="22" y="54" width="6" height={BED_FLOOR - 54} rx="2" fill={WOOD} />
      <rect x="22" y="54" width="2.2" height={BED_FLOOR - 54} rx="1.1" fill={WOOD_DARK} />
      {/* ふとん の 台 */}
      <rect x="25" y={MATTRESS} width="63" height="9" rx="2.4" fill={SHEET} />
      <rect x="25" y={MATTRESS + 6} width="63" height="3" rx="1.5" fill="#d8d2c4" />
      {/* まくら */}
      <rect x="29" y={MATTRESS - 6.5} width="17" height="7" rx="3.2" fill="#ffffff" />
      <rect x="29" y={MATTRESS - 2} width="17" height="2.4" rx="1.2" fill="#e5e2da" />
    </Layer>
  )
}

/** ひたいを ひやす タオル */
function Towel({ x, y, p }: { readonly x: number; readonly y: number; readonly p: number }) {
  if (p <= 0) return null
  return (
    <g transform={`translate(${x} ${y - (1 - p) * 4}) rotate(-8)`} opacity={Math.min(1, p * 2)}>
      <rect x="-5" y="-2.2" width="10" height="4.4" rx="1.6" fill={TOWEL_COLOR} />
      <rect x="-5" y="0.4" width="10" height="1.8" rx="0.9" fill="#bfe0f6" />
      {/* ひんやり の きらきら */}
      <path d="M0 -6.6 v3 M-1.5 -5.1 h3" stroke="#7cc4f2" strokeWidth="0.6" strokeLinecap="round" opacity={during(p, 0.8, 1.2, 0.1)} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const bedGrow = span(t, 0, 0.7, backOut)

  // 子: ねつ が たかい → タオルで らくに なる
  const relief = span(t, TOWEL + 0.3, RELIEF, easeInOut)
  const breath = wave(t, 0.9) * (1 - relief * 0.7)
  const lying = lieDown({ x: CHILD_X, y: MATTRESS, build: 'child', headTo: 'left' })
  const childFace = t < TOWEL + 0.3 ? 'worried' : t < RELIEF ? 'sleepy' : 'smile'
  const child = {
    ...lying,
    look: LOOKS.boy,
    face: childFace,
    pose: { ...lying.pose, torso: breath * 1.2, head: breath * 0.8 },
  } as const
  const rig = personRig(child)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale

  // おかあさん: かけつけて、ひたいの タオルに 手を のばす
  const walking = walk(t, { from: -22, to: MOTHER_X, start: MOTHER_COMES, end: MOTHER_STOPS, build: 'adult', height: MOTHER_HEIGHT, step: 17, armSwing: 26 })
  const towelPos: readonly [number, number] = [head[0] - headR * 0.35, head[1] - headR * 1.15]
  const reach = span(t, MOTHER_STOPS, TOWEL, easeInOut)
  const back = span(t, TOWEL + 0.4, TOWEL + 1.2, easeInOut)
  const hang = { swing: 6, bend: 12 }
  const hand = mixLimb(mixLimb(hang, { to: [towelPos[0] - 3, towelPos[1] - 2] }, reach), hang, back)
  const motherFace = t < RELIEF ? 'sad' : 'smile'
  const mother = {
    ...walking,
    y: MOTHER_Y,
    look: { ...LOOKS.woman, top: CLOTHES.red.top },
    face: motherFace,
    lean: mix(t, MOTHER_STOPS, TOWEL, 0, 8, easeOut) * (1 - back),
    pose: { ...walking.pose, ...(t >= MOTHER_STOPS ? { leftArm: hand, rightArm: { swing: 4, bend: 8 } } : {}), head: 4 * reach },
  } as const

  const fever = (1 - relief) * span(t, 0.5, 1.2)
  const towel = span(t, TOWEL - 0.1, TOWEL + 0.35, backOut)
  const blanketUp = span(t, 0.4, 1.0, easeOut)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={72} window={[58, 14, 32, 26]} />
        <Bed grow={bedGrow} />
        <Layer opacity={bedGrow}>
          <Person {...child} />
        </Layer>
        {/* ねつで まっかな ほっぺ(ひたいが ひえると もどる) */}
        <circle cx={head[0] + headR * 0.1} cy={head[1]} r={headR * 0.95} fill="#f0463c" opacity={0.2 * fever * bedGrow} />
        {/* ふとん(むね から 足まで) */}
        <Layer opacity={blanketUp}>
          <rect x="52" y={MATTRESS - 10.5} width="34" height="12.5" rx="5" fill={BLANKET} />
          <rect x="52" y={MATTRESS - 3} width="34" height="5" rx="2.5" fill={BLANKET_DARK} />
          <rect x="52" y={MATTRESS - 10.5} width="4.2" height="12.5" rx="2" fill="#a8d3f2" />
        </Layer>
        <Towel x={towelPos[0]} y={towelPos[1]} p={towel} />
        <Sweat t={t} x={head[0] + 2} y={head[1] - headR - 2} show={during(t, 0.9, TOWEL + 0.4, 0.3) * (t < TOWEL ? 1 : 0.5)} dir={1} />
        <Sigh x={head[0] + headR + 3} y={head[1] - headR} p={(t * 0.9) % 1} show={during(t, 1.0, TOWEL, 0.3)} dir={1} />
        <Hearts t={t} x={head[0] + 4} y={head[1] - headR - 3} show={during(t, RELIEF, INK + 0.2, 0.3)} />
        <Person {...mother} />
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
    { at: 0, label: 'へやに ベッドが あらわれる', sound: 'pop' },
    { at: 1.0, label: 'ねつが でて、ふうふう くるしい' },
    { at: MOTHER_COMES, label: 'おかあさんが かけつける' },
    { at: TOWEL, label: 'ひたいに つめたい タオル', sound: 'pop' },
    { at: RELIEF, label: 'ほっと らくに なる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '病 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
