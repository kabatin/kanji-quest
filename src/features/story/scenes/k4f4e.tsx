/*
 * 低(ひくい): おにいさんが、ちいさな 子に あわせて ひくく しゃがむ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … おにいさん(1画目 = のばした うで、2画目 = 体と あし)
 *   3〜6画目(氐) … ちいさな 子(あたま・体・うで・あし)
 *   7画目(一)    … 子が のっている 小さな 木の いた(ひくい 地面)
 *   (字と 絵は だいたい 同じ 場所。人の 形は くずさない)
 *
 * ながれ
 *   ちいさな 子が いたの 上で まっている → おにいさんが あるいてくる
 *   → 子は 見上げて くびが つかれる(せが ちがいすぎて 目が あわない)
 *   → おにいさんが 気づいて ひくく しゃがむ → 目の たかさが そろって 2人で にっこり
 *   → ほね が ひかって、絵が うすくなり、字「低」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixPose, Notice, PALETTE, Person, posture, Question, walk } from '../sceneFigures'

const CHAR = '低'

/** くぎり の時間(秒) */
const WALK_START = 0.9
const WALK_END = 2.7
/** 子が 見上げて こまる */
const NOTICE = 3.2
/** しゃがみはじめ・しゃがみおわり */
const CROUCH = 4.0
const CROUCHED = 4.9
const INK = 6.8
const DONE = 9.6
const DURATION = 10.4

const GROUND = 95
/** 子が のる いたの 上の面(7画目の すこし 上) */
const BOARD_TOP = 92.4
const BROTHER_X = 25
const KID_X = 62
const KID_HEIGHT = 40

/** 子が のっている いた(7画目) */
function Board({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, easeOut)
  return (
    <Layer scaleX={grow} origin={[45, 93]}>
      <ellipse cx="64" cy="97" rx="22" ry="2.2" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={7} color={PALETTE.barkDark} width={4.6} />
      <Bone char={CHAR} n={7} color={PALETTE.bark} width={3.2} />
    </Layer>
  )
}

/** おにいさん の 場所と かっこう */
function brotherAt(t: number) {
  const w = walk(t, { from: -22, to: BROTHER_X, start: WALK_START, end: WALK_END, build: 'adult', height: 58, armSwing: 16 })
  const crouch = span(t, CROUCH, CROUCHED, easeInOut)
  // しゃがむ とき、手を ちいさな 子の ほうへ そっと さしだす
  const reach = span(t, NOTICE + 0.4, CROUCH + 0.3, easeOut)
  const squat = posture('squat', 'right')
  const arm = { swing: 62 * reach + 4 * (1 - reach), bend: 30 * reach + 8 * (1 - reach) }
  const pose = t < WALK_END ? w.pose : { ...mixPose(posture('stand', 'right'), squat, crouch), rightArm: arm }
  const smile = t > CROUCHED
  const face = smile ? 'smile' : t > NOTICE ? 'surprised' : 'normal'
  return { ...w, y: GROUND, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const brother = brotherAt(t)
  // 子は はじめ 上を 見て つらそう。しゃがんで もらうと 目が あって にっこり
  const glad = t > CROUCHED
  const gazeUp = 1 - span(t, CROUCHED - 0.3, CROUCHED + 0.3)
  const bob = glad ? wave(t, 0.9) * 0.8 : 0
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Board t={t} />
        <Person
          x={KID_X}
          y={BOARD_TOP}
          build="child"
          height={KID_HEIGHT}
          facing="left"
          look={LOOKS.girl}
          face={glad ? 'joy' : t > NOTICE ? 'worried' : 'normal'}
          gazeY={-gazeUp}
          pose={{ head: -16 * gazeUp - bob, leftArm: glad ? { swing: 30, bend: 40 } : undefined }}
        />
        <Question x={KID_X - 8} y={BOARD_TOP - 50} show={during(t, NOTICE, CROUCH + 0.2, 0.2)} t={t} />
        <Person {...brother} look={LOOKS.boy} />
        <Notice x={BROTHER_X + 6} y={34} r={3.4} show={during(t, NOTICE + 0.3, CROUCH + 0.3, 0.2)} dir={1} />
        <Hearts t={t} x={44} y={BOARD_TOP - 38} show={during(t, CROUCHED + 0.6, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'ちいさな 子が いたの 上で まっている', sound: 'pop' },
    { at: WALK_START, label: 'おにいさんが あるいてくる' },
    { at: NOTICE, label: '子は 見上げて こまった かお' },
    { at: CROUCH, label: 'ひくく しゃがむ', sound: 'pop' },
    { at: CROUCHED + 0.6, label: '目の たかさが そろって にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '低 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
