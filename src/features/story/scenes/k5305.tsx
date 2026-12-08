/*
 * 包(つつむ): お母さんが、ないている 赤ちゃんを だきあげて、ぬので ふんわり つつむ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(勹) … お母さんの うでが、赤ちゃんを まるく かかえこんだ ところ
 *                    (1画目は あたまの ほう から せなか、2画目は うで の うえ を ぐるっと まわって した へ)
 *   3・4・5画目(己) … ぬのに つつまれて まるまった 赤ちゃん(むね の まえ に だかれている)
 *
 * ながれ
 *   赤ちゃんが ぬのの 上で ないている → お母さんが あるいてきて、はっと する
 *   → しゃがむように かがんで、ぬのごと そっと だきあげる
 *   → ぬのを まるく まきつけて つつむ → 赤ちゃんは なきやみ、にっこり ねむる(ハート・ちょうちょ)
 *   → ほね が ひかって、絵が うすくなり、字「包」が のこる
 *
 * 人は Person(あるきは walk)。赤ちゃんは 人では なく ぬのに くるまれた ふくろ なので、この場面で 小さな 関数に して 描く。
 * 赤ちゃんを もつ ところは holdPose('chest') と held。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, Hearts, holdPose, LOOKS, mixPose, Notice, PALETTE, Person, personRig, walk, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '包'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.5
/** かがみはじめ → 手が とどく */
const BEND_FROM = 2.6
const BEND_TO = 3.4
/** だきあげる */
const LIFT_FROM = 3.5
const LIFT_TO = 4.5
/** ぬのを まきつける */
const WRAP_FROM = 4.4
const WRAP_TO = 5.6
const INK = 7.4
const DONE = 10.2
const DURATION = 11

const GROUND = 96
/** お母さん(こし)の x と 背 */
const MOTHER_X = 42
const MOTHER_HEIGHT = 58
/** 赤ちゃんが ねている ぬのの まんなか */
const BABY_GROUND: Point = [58, 95]
/** だきあげた ぬのづつみ の かたむき(あたまが お母さんの かた の ほう) */
const HELD_TILT = 36

const CLOTH = '#9fd8c4'
const CLOTH_LIGHT = '#c9efe0'
const CLOTH_DOT = '#ffffff'
const BABY_SUIT = '#ffe08a'
const TEAR = '#7cc4f2'
const FACE_INK = '#5a3b2a'

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/**
 * 赤ちゃん と ぬの。ぬのは はじめ ひらいて、赤ちゃんは その上に ねている。
 * wrap 0 → 1 で、ぬのが ふくろ の ように まきついて、あたま だけ のぞく。
 * cry 0 → 1 は なきがお、calm は にっこり ねむる かお。
 */
function Baby({ x, y, rot, wrap, cry, calm, t }: { readonly x: number; readonly y: number; readonly rot: number; readonly wrap: number; readonly cry: number; readonly calm: number; readonly t: number }) {
  const cloth = easeInOut(wrap)
  const bodyShow = 1 - span(wrap, 0.35, 0.75)
  const flap = span(wrap, 0.3, 0.8)
  const wiggle = wave(t, 0.35) * 18 * cry
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1.25)`}>
      {/* ぬの: ひらいた 形 から、ふくろ の 形 へ */}
      <ellipse cx={lerp(3, 4.2, cloth)} cy={lerp(1.5, 0.4, cloth)} rx={lerp(15, 9.6, cloth)} ry={lerp(1.8, 5.2, cloth)} fill={CLOTH} />
      <ellipse cx={lerp(3, 4.2, cloth)} cy={lerp(0.9, -1.4, cloth)} rx={lerp(13, 8, cloth)} ry={lerp(1.0, 2.6, cloth)} fill={CLOTH_LIGHT} opacity={0.8} />
      {/* ぬのを しいた 上の 赤ちゃん の からだ(ふくろ に なると かくれる) */}
      <g opacity={bodyShow}>
        <ellipse cx="2.4" cy="-0.6" rx="6.6" ry="3.3" fill={BABY_SUIT} />
        {/* ばたばた する てあし */}
        <path d="M5 -2.4 L8.4 -5.6" stroke={PALETTE.skin} strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${wiggle} 5 -2.4)`} />
        <path d="M7.6 0.4 L11.4 -0.4" stroke={PALETTE.skin} strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${-wiggle} 7.6 0.4)`} />
      </g>
      {/* まきついた ぬの の おりめ と 水玉 */}
      <g opacity={flap}>
        <path d="M-1.4 -3.6 Q4 -6.6 11.4 -3.4 L9 1.8 Q3.4 -0.8 -1.4 -3.6 Z" fill={CLOTH_LIGHT} />
        <path d="M-1.4 -3.6 Q3.4 -0.8 9 1.8" fill="none" stroke={CLOTH} strokeWidth="0.7" strokeLinecap="round" />
        <circle cx="4" cy="-3" r="0.8" fill={CLOTH_DOT} />
        <circle cx="7.6" cy="-1.6" r="0.8" fill={CLOTH_DOT} />
        <circle cx="5.2" cy="2.4" r="0.8" fill={CLOTH_DOT} />
      </g>
      {/* あたま(ぬの の えり から のぞく) */}
      <circle cx="-6.6" cy="-1" r="4.4" fill={PALETTE.skin} />
      <path d="M-8.4 -5 Q-6.4 -7.4 -4.4 -5" fill="none" stroke={PALETTE.hair} strokeWidth="1" strokeLinecap="round" />
      <path d="M-4.4 -1.4 Q-2.6 -3.4 -1 -2.6 L-1.4 2.6 Q-3 3 -4.6 2.4 Z" fill={CLOTH} opacity={flap} />
      <ellipse cx="-8.9" cy="0.4" rx="0.9" ry="0.6" fill="#f79a8a" opacity="0.7" />
      <ellipse cx="-4.3" cy="0.4" rx="0.9" ry="0.6" fill="#f79a8a" opacity="0.7" />
      {/* なきがお */}
      <g opacity={cry}>
        <path d="M-9.4 -2.2 L-7.8 -1.4 M-4 -1.4 L-5.6 -2.2" stroke={FACE_INK} strokeWidth="0.7" strokeLinecap="round" fill="none" />
        <ellipse cx="-6.6" cy="1.4" rx="1.2" ry={0.9 + Math.abs(wave(t, 0.35)) * 0.5} fill={FACE_INK} />
        <ellipse cx="-10.2" cy={-0.4 + ((t * 4) % 3)} rx="0.6" ry="0.9" fill={TEAR} opacity={0.9} />
        <ellipse cx="-3" cy={-0.4 + ((t * 4 + 1.4) % 3)} rx="0.6" ry="0.9" fill={TEAR} opacity={0.9} />
      </g>
      {/* にっこり ねむる かお */}
      <g opacity={calm}>
        <path d="M-9.4 -1.8 Q-8.6 -2.8 -7.8 -1.8 M-5.6 -1.8 Q-4.8 -2.8 -4 -1.8" stroke={FACE_INK} strokeWidth="0.7" strokeLinecap="round" fill="none" />
        <path d="M-7.8 1 Q-6.6 2.2 -5.4 1" stroke={FACE_INK} strokeWidth="0.7" strokeLinecap="round" fill="none" />
      </g>
    </g>
  )
}

/** お母さんが ぬのごと だきあげる 一連の うごき(場所・かっこう・ぬのづつみの 位置) */
function motherAt(t: number) {
  const w = walk(t, { from: -22, to: MOTHER_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: MOTHER_HEIGHT })
  const stand = walk(WALK_TO + 1, { from: -22, to: MOTHER_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: MOTHER_HEIGHT })
  const placeStand = { ...stand, y: GROUND, pose: {} }
  const hold = holdPose(placeStand, 'chest', 13)
  const bowPose: PersonPose = {
    torso: 40,
    head: 10,
    leftArm: { to: [BABY_GROUND[0] - 2, BABY_GROUND[1] - 2] },
    rightArm: { to: [BABY_GROUND[0] + 3, BABY_GROUND[1] - 3] },
  }
  const upright: PersonPose = { leftArm: { swing: 3, bend: 8 }, rightArm: { swing: 3, bend: 8 } }
  const bend = span(t, BEND_FROM, BEND_TO, easeInOut)
  const lift = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  const rock = during(t, WRAP_TO, INK, 0.4) * wave(t - WRAP_TO, 2.2)
  const handsPose = mixPose(mixPose(upright, bowPose, bend), { ...hold.pose, torso: 4, head: 6 }, lift)
  const pose: PersonPose = t < WALK_TO ? w.pose : { ...handsPose, torso: (handsPose.torso ?? 0) + rock * 1.6 }
  const at: Point = [lerp(BABY_GROUND[0], hold.at[0], lift), lerp(BABY_GROUND[1] - 1, hold.at[1], lift) + rock * 0.5]
  const face = t < WALK_FROM + 0.5 ? 'normal' : t < LIFT_FROM + 0.4 ? 'worried' : t < WRAP_TO ? 'normal' : 'smile'
  return { person: { ...w, y: GROUND, pose, face, gaze: 0, gazeY: t >= BEND_FROM ? 1 : 0 } as const, at, lift, hold }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const { person, at, lift } = motherAt(t)
  const wrap = span(t, WRAP_FROM, WRAP_TO, easeInOut)
  // なきやむのは、だきあげて ぬのに くるまれて あんしん した とき
  const cry = (1 - span(t, LIFT_FROM + 0.4, WRAP_FROM + 0.8)) * (t > 0.3 ? 1 : span(t, 0, 0.3))
  const calm = span(t, WRAP_FROM + 0.8, WRAP_TO + 0.2)
  const rot = lerp(0, HELD_TILT, lift)
  const head = personRig({ ...person, pose: {} }).world.head
  const appear = backOut(span(t, 0, 0.5))
  const bundlePicked = t >= BEND_TO
  const bundle = <Baby x={at[0]} y={at[1]} rot={rot} wrap={wrap} cry={cry} calm={calm} t={t} />
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={14} y={97} grow={span(t, 0.2, 0.7)} sway={wave(t, 2.6)} />
        <Flower x={92} y={98} color="#ff8fb1" grow={span(t, 0.3, 0.8)} sway={wave(t, 3)} />
        {/* ぬのの 上で ないている 赤ちゃん(お母さんの 手が とどくまで) */}
        {!bundlePicked && (
          <Layer scale={appear} origin={[BABY_GROUND[0], 96]}>
            {bundle}
          </Layer>
        )}
        <Person
          {...person}
          look={LOOKS.woman}
          held={bundlePicked ? bundle : undefined}
        />
        <Notice x={head[0] - 8} y={head[1] - 6} r={4} show={during(t, WALK_FROM + 0.6, WALK_FROM + 1.4, 0.15)} />
        <Hearts t={t} x={at[0] - 2} y={at[1] - 16} show={during(t, WRAP_TO + 0.3, INK, 0.3)} />
        <Butterfly x={86 - wave(t, 3) * 4} y={52 + wave(t, 2) * 3} t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '赤ちゃんが ぬのの 上で ないている', sound: 'pop' },
    { at: WALK_FROM, label: 'お母さんが あるいてくる' },
    { at: LIFT_FROM, label: 'そっと だきあげる', sound: 'pop' },
    { at: WRAP_FROM, label: 'ぬので まるく つつむ' },
    { at: WRAP_TO, label: 'なきやんで にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '包 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
