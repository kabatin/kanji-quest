/*
 * 裁(さい): 家庭科の じかん。ぬのを はさみで ちょきちょき 切って、ふくを つくる。
 *
 * ほね(画と絵の対応)
 *   衣(4〜9画目)      … 左したの ぬの と かべの 服(ぬのが 服に なる)
 *   𢦏(1〜3・10〜12画目) … 子が はさみで ぬのを 切る ところ(うえの 横の 線は 切りとる 線)
 *   絵は 字と ぴったり 重ならない。切る 場面が だいたい 字の 中ほどから したに ある。
 *
 * ながれ
 *   へやの かべに 服が かかっている → つくえに ぬのが ひろがり、子が ちょっと しんぱい
 *   → チョークの 線に そって、はさみで ちょきちょき(ぬのが 2まいに わかれていく)
 *   → 切れた! 子は 大よろこび → ほね が ひかって、絵が うすくなり、字「裁」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Desk, Hearts, LOOKS, mixLimb, Person, Room, type Expression, type Limb, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '裁'

/** くぎり の時間(秒) */
const SETUP = 1.4
/** ぬのに チョークの 線が ひかれる */
const CHALK = 1.5
/** はさみを もって 切りはじめる */
const CUT0 = 2.9
const CUT1 = 6.0
/** 切れた! */
const SLIDE = 6.1
const INK = 7.3
const DONE = 10.6
const DURATION = 11.4

const FLOOR = 96
const GIRL_X = 60
const TABLE_TOP = 74
/** ぬの の ひろさ(つくえの 上) */
const CLOTH_L = 50
const CLOTH_R = 72
const CLOTH_BACK = 66
const CLOTH_FRONT = 73.5
const CUT_Y = 69.8
/** はさみの 先が 切りすすむ はんい */
const TIP_FROM = 52
const TIP_TO = 68
/** はさみの 先から、手(にぎる ところ)までの きょり */
const GRIP = 6.5
const HAND_DEPTH = 9
/** 切りおわった はさみを おく ところ */
const REST_X = 79
const REST_Y = 71

const CLOTH = '#6fb0e8'
const CLOTH_DARK = '#5198d6'

/** 切りすすんだ 先の x(はさみの 先) */
function tipX(t: number): number {
  // 「ちょき ちょき」と 小さく 止まりながら すすむ
  const p = span(t, CUT0, CUT1)
  const steps = Math.floor(p * 9) / 9
  const smooth = steps + (p * 9 - Math.floor(p * 9)) ** 2 / 9
  return mix(smooth, 0, 1, TIP_FROM, TIP_TO)
}

/** かべに かけた 服。ぬのと おなじ 色。これが 「つくろうと している もの」 */
function Garment({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.9, backOut)
  const sway = wave(t, 3) * 1.2
  return (
    <Layer scale={Math.max(0, pop)} origin={[24, 36]} rotate={sway}>
      <path d="M24 36 v-2.5 q2 -0.6 1.6 -2.4" fill="none" stroke="#6b6b6b" strokeWidth="1" strokeLinecap="round" />
      <path d="M24 36 L15 41.5 H33 Z" fill="none" stroke="#6b6b6b" strokeWidth="1" strokeLinejoin="round" />
      <path d="M16.5 41.4 L22 39.6 Q24 41.8 26 39.6 L31.5 41.4 L36.2 48 L32.2 51.2 L30 48.4 L30 65 L18 65 L18 48.4 L15.8 51.2 L11.8 48 Z" fill={CLOTH} />
      <path d="M22 39.6 Q24 41.8 26 39.6" fill="none" stroke={CLOTH_DARK} strokeWidth="1" strokeLinecap="round" />
      <path d="M24 44 V64" stroke={CLOTH_DARK} strokeWidth="0.7" strokeDasharray="1.2 1.4" />
      <circle cx="24" cy="48" r="0.9" fill="#fff6dd" />
      <circle cx="24" cy="54" r="0.9" fill="#fff6dd" />
    </Layer>
  )
}

/** つくえの 上の ぬの。切りすすんだ ところから うしろ(ひだり)は 2まいに わかれる */
function Cloth({ t }: SceneProps) {
  const unroll = span(t, 0.7, SETUP, easeOut)
  if (unroll <= 0) return null
  const cx = tipX(t)
  const cutAmount = span(t, CUT0, CUT1)
  const done = span(t, SLIDE, SLIDE + 0.9, easeInOut)
  const gap = 1.7 * Math.min(1, cutAmount * 6) // 切れた すきま
  const drop = gap + done * 4.5
  const right = CLOTH_L + (CLOTH_R - CLOTH_L) * unroll
  const front = CLOTH_FRONT
  const chalk = span(t, CHALK, CHALK + 0.9)
  const chalkEnd = CLOTH_L + 1 + (right - CLOTH_L - 2) * chalk
  const cutEnd = Math.min(cx, right)
  const cutting = t >= CUT0
  const chalkStart = cutting ? cutEnd : CLOTH_L + 1
  return (
    <g>
      {/* まだ 切れて いない ぶぶん(切りすすんだ 先から みぎ) */}
      <rect x={cutting ? cutEnd : CLOTH_L} y={CLOTH_BACK} width={Math.max(0, right - (cutting ? cutEnd : CLOTH_L))} height={front - CLOTH_BACK} rx="1" fill={CLOTH} />
      <path d={`M${cutting ? cutEnd : CLOTH_L} ${CLOTH_BACK + 1.2} H${right - 1}`} stroke={CLOTH_DARK} strokeWidth="0.6" opacity="0.8" />
      {/* 切れた ぶぶん: うしろの ぬの と てまえの ぬの */}
      {cutting && cutEnd > CLOTH_L && (
        <>
          <rect x={CLOTH_L} y={CLOTH_BACK} width={cutEnd - CLOTH_L} height={CUT_Y - CLOTH_BACK} rx="1" fill={CLOTH} />
          <path d={`M${CLOTH_L + 1} ${CLOTH_BACK + 1.2} H${cutEnd}`} stroke={CLOTH_DARK} strokeWidth="0.6" opacity="0.8" />
          <g transform={`translate(${-done * 2} ${drop})`}>
            <rect x={CLOTH_L} y={CUT_Y} width={cutEnd - CLOTH_L} height={front - CUT_Y} rx="1" fill={CLOTH} />
            <path d={`M${CLOTH_L + 1} ${front - 1.4} H${cutEnd}`} stroke={CLOTH_DARK} strokeWidth="0.6" opacity="0.8" />
          </g>
        </>
      )}
      {/* チョークの 線(まだ 切って いない ところ だけ) */}
      <path d={`M${chalkStart} ${CUT_Y} H${chalkEnd}`} stroke="#ffffff" strokeWidth="0.9" strokeDasharray="2 1.4" strokeLinecap="round" opacity={chalkEnd > chalkStart ? 0.95 : 0} />
    </g>
  )
}

/** はさみ(右むき)。手の ところ(にぎり)が 原点。先は 右へ。open は 刃の ひらき(度) */
function Scissors({ x, y, open, angle = 0 }: { readonly x: number; readonly y: number; readonly open: number; readonly angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <g transform={`rotate(${-open})`}>
        <path d="M-0.5 0 L9 0" stroke="#c9d2da" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="-3.6" cy="1.1" rx="2.1" ry="1.5" fill="none" stroke="#e0483f" strokeWidth="1.1" />
      </g>
      <g transform={`rotate(${open})`}>
        <path d="M-0.5 0 L9 0" stroke="#e1e7ec" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="-3.6" cy="-1.1" rx="2.1" ry="1.5" fill="none" stroke="#e0483f" strokeWidth="1.1" />
      </g>
      <circle cx="0.6" cy="0" r="0.8" fill="#8a949c" />
    </g>
  )
}

/** 切りくず が 1こ ひらひら おちる */
function Snip({ t, from }: { readonly t: number; readonly from: number }) {
  const p = span(t, from, from + 0.8)
  if (p <= 0 || p >= 1) return null
  const x = tipX(from) - 2 + p * -3 + Math.sin(p * 8) * 1.2
  return <rect x={-1} y={-0.6} width="2" height="1.2" rx="0.4" fill={CLOTH} opacity={1 - p} transform={`translate(${x} ${CUT_Y + 6 + p * 18}) rotate(${p * 160})`} />
}

function Girl({ t }: SceneProps) {
  const pop = span(t, 0.3, 1.1, backOut)
  if (pop <= 0) return null
  const cutting = t >= CUT0 && t < SLIDE
  const tip = tipX(t)
  const raise = span(t, SLIDE, SLIDE + 0.7, easeInOut)
  // はさみを もつ 右手: ぬのの 切りすすむ 先に そって うごく。切れたら バンザイ
  const grip: Point = [tip - GRIP, CUT_Y - 2.2]
  const startGrip: Point = [TIP_FROM - GRIP, CUT_Y - 5]
  const approach = span(t, CUT0 - 0.9, CUT0, easeInOut)
  const rightHand: Point = t < CUT0 ? [mix(approach, 0, 1, GIRL_X - 4, startGrip[0]), mix(approach, 0, 1, 66, startGrip[1])] : grip
  const reach: Limb = { to: rightHand, depth: HAND_DEPTH }
  const hold = raise <= 0 ? reach : mixLimb(reach, { swing: 150, bend: 20 }, raise)
  // 左手は ぬのの かどを おさえる。切れたら バンザイ
  const leftPress: Limb = { to: [CLOTH_R - 3, CLOTH_FRONT - 3.2], depth: HAND_DEPTH }
  const leftArm = t < 1.8 ? { swing: 8, bend: 10 } : raise <= 0 ? mixLimb({ swing: 8, bend: 10 }, leftPress, span(t, 1.8, 2.5, easeInOut)) : mixLimb(leftPress, { swing: 150, bend: 20 }, raise)
  const face: Expression = t < CUT0 - 0.9 ? 'worried' : t < SLIDE ? 'normal' : 'joy'
  const sway = wave(t, 0.5) * (cutting ? 1 : 0)
  const pose: PersonPose = { rightArm: hold, leftArm, torso: cutting ? 2 + sway : 0, head: t < SLIDE ? 6 : -4 }
  const lift = t >= SLIDE + 0.5 ? Math.max(0, wave(t - SLIDE - 0.5, 0.5)) * 1.4 : 0
  const props = { x: GIRL_X, y: FLOOR, build: 'child', height: 46, facing: 'front', look: { ...LOOKS.girl }, face, gazeY: face === 'joy' ? 0 : 1, pose, lift } as const
  const open = cutting ? 3 + 9 * (0.5 + 0.5 * wave(t, 0.46)) : raise > 0 ? 24 * Math.max(0, 1 - raise * 0.4) : 12
  const tableIn = span(t, 0, 0.6, backOut)
  // 切りおわったら はさみは つくえの 右はしに おく
  const sci = <Scissors x={mix(raise, 0, 1, rightHand[0], REST_X)} y={mix(raise, 0, 1, rightHand[1], REST_Y)} open={raise > 0 ? 6 : open} />
  // つくえ・ぬの・はさみ は 子の「どう」と「うで」の あいだ に 描く(つくえの うしろに 立ち、うでは つくえの 上へ)
  const held = (
    <>
      <Layer scaleY={Math.max(0.0001, tableIn)} origin={[60, FLOOR]}>
        <Desk x={62} y={FLOOR} width={74} height={FLOOR - TABLE_TOP} top={10} />
      </Layer>
      <Cloth t={t} />
      <Snip t={t} from={CUT0 + 0.9} />
      <Snip t={t} from={CUT0 + 1.9} />
      <Snip t={t} from={CUT0 + 2.7} />
      {t >= SETUP && sci}
    </>
  )
  return (
    <Layer scale={pop} origin={[GIRL_X, FLOOR]}>
      <Person {...props} held={held} />
      <Hearts t={t} x={GIRL_X} y={FLOOR - 52} show={during(t, SLIDE + 0.4, INK + 0.4, 0.3)} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={72} window={[58, 14, 34, 26]} />
        <Garment t={t} />
        <Girl t={t} />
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
    { at: 0, label: '家庭科の じかん', sound: 'pop' },
    { at: CHALK, label: 'ぬのに 線を ひく' },
    { at: CUT0, label: 'はさみで ちょきちょき 切る', sound: 'pop' },
    { at: SLIDE, label: '切れた!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '裁 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
