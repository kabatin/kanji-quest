/*
 * 派(は): 山に ふった 雨が 大きな 川になり、えだの ように いくつにも 分かれて ながれる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(氵 の 2つ) … 左の くもから ななめに ふる 雨の すじ
 *   3画目(氵 の 3つめ)  … 子どもが みずたまりを ふんで はねた しぶき
 *   4・5画目  … 山の てっぺんから 流れだして、左へ まがり、下へ ながれる 1本目の川
 *   6・7画目  … 山の 中ほどから 流れる 2本目の川(まっすぐ 下へ)
 *   8・9画目  … 山の すそから 流れる 3本目の川(右下へ ひろがる)
 *
 * ながれ
 *   くもが 来て 雨が ふりだす → 子どもは こまった かお → みずたまりを みつけて ぴょん と はねる
 *   → 山に ふった 雨が 川になって 下へ ながれ、3本に 分かれる
 *   → 子どもは おどろいて 川を ゆびさし、大よろこび → ほね が ひかって、絵が うすくなり、字「派」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Cloud, LOOKS, mixColor, Notice, PALETTE, Person, Rain, Tuft, type PersonPose } from '../sceneFigures'

const CHAR = '派'

/** くぎり の時間(秒) */
const CLOUD_IN = 0.3
const RAIN = 1.2
const NOTICE_PUDDLE = 2.3
const JUMP = 2.6
const LAND = 3.2
const STREAMS = 1.8
const AMAZED = 5.6
const CHEER = 7.0
const INK = 7.9
const DONE = 11.3
const DURATION = 12

const GROUND = 94
const PLAIN_TOP = 47
/** 子ども(横むき)の 場所 と みずたまり */
const KID_X = 9
const KID_HEIGHT = 40
const PUDDLE_X = 19.5

const RAIN_GRAY = '#8e9bb0'
const SKY_CLEAR = '#cfeaff'
const SKY_RAINY = '#b9c6d6'
const HILL_LIT = '#7cc47a'
const HILL_SHADE = '#5fae66'

/** 空・山・のはら。山の てっぺん(64,5)から 左右へ すそを ひく */
function Land({ t }: SceneProps) {
  const clear = span(t, AMAZED + 0.8, CHEER + 0.8)
  return (
    <>
      <rect x="-2" y="-2" width="113" height="113" fill={mixColor(SKY_RAINY, SKY_CLEAR, clear)} />
      <path d="M12 52 Q40 30 64 5 Q82 22 112 52 Z" fill={HILL_LIT} />
      <path d="M64 5 Q82 22 112 52 L74 52 Q72 28 64 5 Z" fill={HILL_SHADE} />
      <rect x="-2" y={PLAIN_TOP} width="113" height="70" fill={PALETTE.grass} />
      <path d="M-2 56 Q54 51 112 56 L112 60 L-2 60 Z" fill="#b6dd98" opacity="0.7" />
      <Tuft x={48} y={72} />
      <Tuft x={72} y={64} />
      <Tuft x={100} y={72} />
      <Tuft x={30} y={104} />
    </>
  )
}

/** 川 1本ぶん(2本の画を つなげる)。上から 下へ のびて、だんだん 太くなる */
function Stream({ t, upper, lower, start, speed }: { readonly t: number; readonly upper: number; readonly lower: number; readonly start: number; readonly speed: number }) {
  const flow = span(t, start, start + speed)
  if (flow <= 0) return null
  const upperFlow = Math.min(1, flow * 1.8)
  const lowerFlow = Math.max(0, (flow - 0.45) / 0.55)
  const width = 2.6 + 3.8 * span(t, start, start + speed + 2, easeOut)
  return (
    <>
      <Bone char={CHAR} n={upper} color={PALETTE.waterDark} width={width * 0.8} to={upperFlow} />
      <Bone char={CHAR} n={lower} color={PALETTE.waterDark} width={width} to={lowerFlow} />
      <Bone char={CHAR} n={upper} color={PALETTE.water} width={width * 0.5} to={upperFlow} />
      <Bone char={CHAR} n={lower} color={PALETTE.water} width={width * 0.62} to={lowerFlow} />
      {/* 水面の きらめき: 流れの さきに 白い すじ */}
      <Bone char={CHAR} n={lower} color={PALETTE.waterLight} width={0.9} from={Math.max(0, lowerFlow - 0.25)} to={lowerFlow * 0.98} opacity={0.9} />
    </>
  )
}

/** 左の くもと、ななめに ふる 雨の すじ(1・2画目の上) */
function Storm({ t }: SceneProps) {
  const arrive = span(t, CLOUD_IN, CLOUD_IN + 1, easeOut)
  const wet = span(t, RAIN, RAIN + 0.5) * (1 - span(t, AMAZED + 0.2, AMAZED + 1.2))
  return (
    <>
      <Layer x={-26 * (1 - arrive)}>
        <Cloud x={14} y={9} size={1.9} color={RAIN_GRAY} opacity={0.95} />
        <Cloud x={30} y={7} size={1.3} color="#a4b0c2" opacity={0.9} />
      </Layer>
      <Rain t={t} amount={0.55 * wet} ground={GROUND + 2} top={12} left={-2} right={111} />
      {/* 字の 1・2画目と 重なる、ひときわ 大きな 雨つぶ */}
      <Bone char={CHAR} n={1} color={PALETTE.rain} width={1.8} from={0} to={span(t, RAIN + 0.2, RAIN + 0.8)} opacity={wet > 0 ? 0.9 : 0} />
      <Bone char={CHAR} n={2} color={PALETTE.rain} width={1.8} from={0} to={span(t, RAIN + 0.6, RAIN + 1.2)} opacity={wet > 0 ? 0.9 : 0} />
    </>
  )
}

/** みずたまり と、ふんだ ときの しぶき(3画目) */
function Puddle({ t }: SceneProps) {
  const size = span(t, RAIN + 0.4, RAIN + 1.4)
  const jump = span(t, LAND, LAND + 0.6, easeOut)
  const spray = span(t, LAND, LAND + 0.5, easeOut)
  const fall = span(t, LAND + 0.5, LAND + 1.3)
  return (
    <>
      <ellipse cx={PUDDLE_X} cy={GROUND + 0.5} rx={8.2 * size} ry={2.2 * size} fill={PALETTE.waterDark} />
      <ellipse cx={PUDDLE_X} cy={GROUND} rx={7 * size} ry={1.7 * size} fill={PALETTE.water} />
      {jump > 0 && (
        <>
          <Bone char={CHAR} n={3} color={PALETTE.water} width={2.6} from={fall * 0.7} to={spray} opacity={1 - fall * 0.5} />
          <Bone char={CHAR} n={3} color={PALETTE.waterLight} width={1} from={fall * 0.7} to={spray} />
          <circle cx={26.5} cy={74} r={Math.max(0, 1.5 * (1 - fall))} fill={PALETTE.water} />
          <circle cx={22} cy={Math.max(0, 80 + fall * 8)} r={Math.max(0, 1.1 * (1 - fall))} fill={PALETTE.water} />
        </>
      )}
    </>
  )
}

/** 子どもの 気持ちと かっこう */
function kidAt(t: number) {
  const jumping = span(t, JUMP, LAND, easeInOut)
  const lift = Math.sin(jumping * Math.PI) * 6
  // うで: ふだんは たらす。おどろいたら 川を ゆびさし、よろこんだら 両手を あげる
  const point = span(t, AMAZED, AMAZED + 0.4, backOut)
  const cheer = span(t, CHEER, CHEER + 0.5, backOut)
  const hang: PersonPose = { leftArm: { swing: 6, bend: 8 }, rightArm: { swing: -6, bend: 8 } }
  const spring = Math.sin(jumping * Math.PI)
  const pose: PersonPose = {
    ...hang,
    head: t < RAIN ? -9 : 0,
    torso: spring * -6,
    leftArm: cheer > 0 ? { swing: 112 * cheer + 6 * (1 - cheer), bend: 20 } : point > 0 ? { to: [34, 66] } : { swing: 6 + spring * 55, bend: 8 + spring * 30 },
    rightArm: cheer > 0 ? { swing: 105 * cheer - 6 * (1 - cheer), bend: 20 } : { swing: -6 - spring * 55, bend: 8 + spring * 30 },
  }
  const face = t < RAIN ? 'normal' : t < NOTICE_PUDDLE ? 'worried' : t < AMAZED ? 'smile' : t < CHEER ? 'surprised' : 'joy'
  return { lift, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const pop = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Land t={t} />
        <Stream t={t} upper={4} lower={5} start={STREAMS} speed={2.2} />
        <Stream t={t} upper={6} lower={7} start={STREAMS + 0.9} speed={2.2} />
        <Stream t={t} upper={8} lower={9} start={STREAMS + 1.8} speed={2.4} />
        <Puddle t={t} />
        <Person
          x={KID_X}
          y={GROUND}
          build="child"
          height={KID_HEIGHT}
          facing="right"
          look={{ ...LOOKS.girl, top: '#f2c230' }}
          face={kid.face}
          lift={kid.lift}
          pose={kid.pose}
        />
        <Notice x={KID_X + 4} y={GROUND - KID_HEIGHT - 4} r={3} show={during(t, AMAZED - 0.1, AMAZED + 0.9, 0.15)} />
        <Storm t={t} />
        {/* 川が ひろがる ところで 水が きらり */}
        <g opacity={during(t, AMAZED, CHEER + 1.2, 0.4) * 0.8} fill="#ffffff">
          <circle cx={58.6 + wave(t, 1.1) * 0.6} cy={80 + wave(t, 0.9) * 2} r="0.8" />
          <circle cx={35 + wave(t, 1.3) * 0.6} cy={70 + wave(t, 1.1) * 2} r="0.7" />
          <circle cx={82} cy={mix(t, AMAZED, CHEER + 1.2, 64, 74)} r="0.8" />
        </g>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Layer scale={1 + pop} origin={[54.5, 54.5]}>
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
    { at: 0, label: 'くもが 来て、雨が ふりだす', sound: 'pop' },
    { at: STREAMS, label: '山に ふった 雨が 川になって ながれだす' },
    { at: NOTICE_PUDDLE, label: 'みずたまりを ぴょん と はねる' },
    { at: AMAZED, label: '川が 3本に 分かれて ながれる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '派 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
