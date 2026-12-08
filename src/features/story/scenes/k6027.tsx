/*
 * 性(うまれつきの こころ): ふたごでも、うまれつきの こころは ちがう。
 *
 * ほね(画と絵の対応)
 *   1・2画目(忄の てん 2つ) … のんびりやの 子の あたまの よこに うかぶ 青い ハート 2つ(おだやかな こころ)
 *   3画目(忄の たて)       … のんびりやの 子の からだ(あたま から あし まで)
 *   4画目(ノ)             … 木の ひだりに のびた えだ
 *   5・7画目(よこ)         … 木の よこに のびた 2本の えだ
 *   6画目(たて)            … 木の みき(生えて そだつ ところ)
 *   8画目(よこ)            … 木の ねもと の じめん
 *
 * ながれ
 *   木が 生えて そだつ → ふたごが 左と 右から あるいてくる(のんびりやと げんきな子)
 *   → ちょうちょが とんできて、げんきな子は 「わあっ」と とびはねて おいかける
 *   → のんびりやの 子は にこにこ ながめている。ふたりの あたまの 上に ハートが うかぶ
 *     (のんびりは 青く ゆっくり、げんきは 赤く はやく どきどき)
 *   → ほね が ひかって、絵が うすくなり、字「性」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。ふたごは 同じ かみがた・同じ 背で、服の 色 だけ ちがう。
 * ちょうちょ は Butterfly。ハート の かたち だけ ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Canopy, CLOTHES, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '性'

/** くぎり の時間(秒) */
const MEET = 0.9
const TURN = 2.7
const BUTTERFLY = 3.0
const NOTICE = 3.3
const HEARTS = 4.9
const INK = 7.2
const DONE = 10.3
const DURATION = 11

const GROUND = 93
const HEIGHT = 44
/** のんびりやの 子(こし)の x。どう と あし が 3画目に のる */
const CALM_X = 27.4
/** げんきな子 の x(木の みき の ひだり) */
const LIVELY_X = 47
/** 3画目 の 上(あたま の てっぺん)あたり に ある 2つの てん(1・2画目) */
const DOT_A: readonly [number, number] = [13.5, 46]
const DOT_B: readonly [number, number] = [37, 37]

const CALM_LOOK = { ...LOOKS.boy, top: CLOTHES.blue.top, bottom: CLOTHES.blue.bottom }
const LIVELY_LOOK = { ...LOOKS.boy, top: CLOTHES.orange.top, bottom: CLOTHES.orange.bottom }
const CALM_COLOR = '#5aa7ea'
const LIVELY_COLOR = '#ee5a6a'

function TreePicture({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.6, backOut)
  const boughs = span(t, 0.35, 0.85, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="70" cy="93.6" rx={20 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[70, GROUND]}>
        <path d="M60 95 Q67 90 66.4 82 L73.4 82 Q73 90 81 95 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={7.6} />
        <path d="M68.2 52 q1.4 5 0 10 M71.6 68 q-1.2 5 0.2 9" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[70, 40]}>
        {[4, 5, 7].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={4.8} />
        ))}
      </Layer>
      <Canopy x={70} y={14} r={26} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** ふたごの ぶつかる ちょうど まんなか に ある ハート(かたち だけ) */
function HeartShape({ x, y, size, color, opacity = 1 }: { readonly x: number; readonly y: number; readonly size: number; readonly color: string; readonly opacity?: number }) {
  if (size <= 0) return null
  return (
    <Layer x={x} y={y} scale={size} opacity={opacity}>
      <path d="M0 3.4 C-5.2 -0.6 -3.6 -5 -1.6 -4.6 C-0.6 -4.4 0 -3.4 0 -2.6 C0 -3.4 0.6 -4.4 1.6 -4.6 C3.6 -5 5.2 -0.6 0 3.4 Z" fill={color} />
      <ellipse cx="-2" cy="-2.4" rx="0.9" ry="0.6" fill="#ffffff" opacity="0.5" />
    </Layer>
  )
}

/** のんびりやの 子: 左から ゆっくり あるいてきて、にこにこ ながめる */
function calmAt(t: number): Placement & { readonly face: 'normal' | 'smile'; readonly gaze: number } {
  const walking = walk(t, { from: -14, to: CALM_X, start: MEET - 0.7, end: TURN, build: 'child', height: HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const breath = wave(t, 2.4)
  const settled: PersonPose = { leftArm: { swing: 5 + breath, bend: 6 }, rightArm: { swing: 5 + breath, bend: 6 }, torso: breath * 0.8, head: 0 }
  const walkingNow = t < TURN
  return {
    ...walking,
    ...(walkingNow ? {} : turn),
    y: GROUND,
    pose: walkingNow ? { ...walking.pose, torso: 2 } : settled,
    face: t < NOTICE ? 'normal' : 'smile',
    gaze: mix(t, NOTICE, NOTICE + 0.4, 0, 0.7),
  }
}

/** げんきな子: 右から はやあしで きて、ちょうちょ に とびはねる */
function livelyAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'joy'; readonly gaze: number } {
  const walking = walk(t, { from: 122, to: LIVELY_X, start: MEET - 0.8, end: TURN - 0.1, build: 'child', height: HEIGHT, step: HEIGHT * 0.4, armSwing: 40 })
  const turn = turnAround(t, TURN - 0.1, 'left', 'front')
  const walkingNow = t < TURN - 0.1
  // とびはね: ちょうちょ が 来て から。おりる ときに ひざ を ちょっと まげる ように 見える
  const hop = span(t, NOTICE + 0.4, NOTICE + 0.6)
  const phase = Math.abs(wave(t - NOTICE, 1.1))
  const lift = hop * Math.pow(phase, 0.9) * 10
  const reach = hop * phase
  const arms = mixLimb({ swing: 12, bend: 8 }, { swing: 150, bend: 16 }, hop * (0.45 + 0.55 * reach))
  const excited: PersonPose = { leftArm: arms, rightArm: arms, torso: 0, head: -4 * hop }
  return {
    ...walking,
    ...(walkingNow ? {} : turn),
    y: GROUND,
    lift: walkingNow ? 0 : lift,
    pose: walkingNow ? { ...walking.pose, torso: 5 } : excited,
    face: t < NOTICE ? 'normal' : t < NOTICE + 0.4 ? 'surprised' : 'joy',
    gaze: 0,
  }
}

/** ちょうちょ: 右の 空から きて、げんきな子 の あたまの 上を ひらひら、さいごに えだ に とまる */
function butterflyAt(t: number): { readonly x: number; readonly y: number; readonly perched: boolean } | null {
  if (t < BUTTERFLY) return null
  const come = span(t, BUTTERFLY, BUTTERFLY + 1.0, easeOut)
  const leave = span(t, HEARTS + 1.0, HEARTS + 1.8, easeInOut)
  const hover = { x: LIVELY_X + 4 + wave(t, 1.3) * 4, y: 30 + wave(t, 0.9) * 2.4 }
  if (leave >= 1) return { x: 86, y: 40.3, perched: true }
  const x = come < 1 ? 112 - (112 - hover.x) * come : hover.x + (86 - hover.x) * leave
  const y = come < 1 ? 8 + (hover.y - 8) * come : hover.y + (40.3 - hover.y) * leave
  return { x, y, perched: false }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const calm = calmAt(t)
  const lively = livelyAt(t)
  const calmHead = personRig({ ...calm, build: 'child', height: HEIGHT }).world.head
  const livelyHead = personRig({ ...lively, build: 'child', height: HEIGHT }).world.head
  const butterfly = butterflyAt(t)
  const arrive = span(t, MEET - 0.1, MEET + 0.1)
  // 心: のんびりは 青く ゆっくり、げんきは 赤く はやく どきどき
  const calmBeat = 1 + wave(t, 1.8) * 0.06
  const livelyBeat = 1 + Math.max(0, wave(t, 0.42)) * 0.22
  const heartsOut = Math.max(0, 1 - span(t, INK - 0.1, INK + 0.4))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={95} sun={[16, 12]} clouds={[[40, 12, 0.8]]} />
        <TreePicture t={t} />
        <Layer opacity={arrive}>
          <Person {...calm} build="child" height={HEIGHT} look={CALM_LOOK} />
          <Person {...lively} build="child" height={HEIGHT} look={LIVELY_LOOK} />
        </Layer>
        {butterfly !== null && <Butterfly x={butterfly.x} y={butterfly.y} t={t} perched={butterfly.perched} size={0.9} />}
        <Notice x={livelyHead[0]} y={livelyHead[1] - 2} r={7} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} />
        <Layer opacity={heartsOut}>
          {/* 青い 2つの ハート(1・2画目)と、赤い 大きな ハート */}
          <HeartShape x={DOT_A[0]} y={DOT_A[1]} size={1.4 * backOut(span(t, HEARTS, HEARTS + 0.5)) * calmBeat} color={CALM_COLOR} />
          <HeartShape x={DOT_B[0]} y={DOT_B[1]} size={1.4 * backOut(span(t, HEARTS + 0.3, HEARTS + 0.8)) * calmBeat} color={CALM_COLOR} />
          <HeartShape x={livelyHead[0]} y={livelyHead[1] - 14} size={1.7 * backOut(span(t, HEARTS + 0.6, HEARTS + 1.1)) * livelyBeat} color={LIVELY_COLOR} />
        </Layer>
        {/* のんびりな 子の あたま の 位置は 目じるし だけ(ずれても よい) */}
        <g opacity="0">
          <circle cx={calmHead[0]} cy={calmHead[1]} r="1" />
        </g>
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: MEET - 0.6, label: 'ふたごが あるいてくる' },
    { at: BUTTERFLY, label: 'ちょうちょ。げんきな子は とびはねる', sound: 'pop' },
    { at: HEARTS, label: 'のんびりと げんき。こころは ちがう', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '性 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
