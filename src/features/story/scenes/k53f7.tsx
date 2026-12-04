/*
 * 号(ごう): 大きな くちを あけて、おおきな こえで よぶ。「いちごう!」「にごう!」
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(口) … 子の あたま。さけぶ ために 大きく あけた くちの まわり(顔の わく)
 *   4画目(一)       … りょうてを 横に 大きく ひろげた うで(かたの たかさ)
 *   5画目(丂)       … 子の からだ と あし(まっすぐ 立って こえを だす)
 *   (5画目は くねった 線なので、からだ・あしの だいたいの むき・場所に そろえる)
 *
 * ながれ
 *   子が ひとり、あたりを きょろきょろ(だれも いなくて こまっている)
 *   → すーっと いきを すって、りょうてを ひろげて「いちごう!」(小鳥が とびたつ)
 *   → こえが ひだりへ とどいて、ともだち(1ばん)が はしってくる
 *   → つづけて「にごう!」→ みぎから ともだち(2ばん)が はしってくる
 *   → みんな あつまって ばんざい → ほね が ひかって、絵が うすくなり、字「号」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, LOOKS, mixLimb, Person, personRig, run, Sweat, turnAround, type Expression, type PersonProps } from '../sceneFigures'

const CHAR = '号'

/** くぎり の時間(秒) */
const KID = 0.5
/** すーっと いきを すって、うでを ひろげる */
const BREATH = 2.3
/** 1回目の「いちごう!」 と 2回目の「にごう!」 */
const CALL1 = 3.1
const CALL2 = 5.4
const CALL_LEN = 1.1
/** ともだち が はしって くる(はじめ・おわり) */
const A_RUN: readonly [number, number] = [3.7, 5.0]
const B_RUN: readonly [number, number] = [6.0, 7.1]
/** みんなで ばんざい */
const CHEER = 7.1
const INK = 8.2
const DONE = 11.0
const DURATION = 11.6

const GROUND = 96
/** 子の こし の x。からだ と あし が 5画目、あたま が 口 に のる */
const KID_X = 52
const KID_HEIGHT = 86
/** ひろげた 手先。4画目の りょうはし の あたり */
const HAND_LEFT: readonly [number, number] = [12.5, 46.5]
const HAND_RIGHT: readonly [number, number] = [95.5, 43]
/** ともだち の 足もと の x(とまる ところ)と 背の高さ */
const FRIEND_HEIGHT = 44
const A_STOP = 17
const B_STOP = 88

/** 主役の 子。まえむき。「こまった → いきを すう → さけぶ → よろこぶ」 */
function kidProps(t: number): PersonProps {
  const spread = span(t, BREATH, BREATH + 0.7, easeOut)
  const calling = (t >= CALL1 && t < CALL1 + CALL_LEN) || (t >= CALL2 && t < CALL2 + CALL_LEN)
  const face: Expression = t < BREATH ? 'worried' : t >= CHEER || calling ? 'joy' : t < CALL1 ? 'normal' : 'smile'
  // きょろきょろ → ひだり(1ばん を まつ)→ みぎ(2ばん を まつ)→ みんなを 見る
  const gaze = t < BREATH ? Math.sin(t * 2.6) : t < CALL2 - 0.3 ? -0.8 : t < CHEER ? 0.8 : 0
  // いきを すう とき だけ すこし のけぞり、さけぶ とき は まえへ ぐっと
  const inhale = during(t, BREATH, CALL1, 0.3) * -5
  const shout = (during(t, CALL1, CALL1 + CALL_LEN, 0.15) + during(t, CALL2, CALL2 + CALL_LEN, 0.15)) * 4
  const hang = { swing: 8, bend: -5 }
  const hop = Math.abs(wave(t - CHEER, 0.55)) * 2.2 * during(t, CHEER, INK, 0.15)
  return {
    x: KID_X,
    y: GROUND,
    facing: 'front',
    build: 'child',
    height: KID_HEIGHT,
    look: { ...LOOKS.boy, top: CLOTHES.red.top },
    face,
    gaze,
    lift: hop,
    pose: {
      // 人の 右手 は 画面の ひだり
      rightArm: mixLimb(hang, { to: HAND_LEFT }, spread),
      leftArm: mixLimb(hang, { to: HAND_RIGHT }, spread),
      head: inhale + shout * 0.4,
    },
  }
}

/** こえ。くちから ひろがる 3本の すじ。dir = -1 で ひだり、+1 で みぎ へ */
function Voice({ t, from, dir, at }: { readonly t: number; readonly from: number; readonly dir: -1 | 1; readonly at: readonly [number, number] }) {
  const show = during(t, from, from + CALL_LEN, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.5" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - from + offset) % 1) / 1
        const x = at[0] + dir * (6 + p * 11)
        const h = 3 + p * 3.2
        return <path key={offset} d={`M${x} ${at[1] - h} Q${x + dir * 2.4} ${at[1]} ${x} ${at[1] + h}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** ともだち。さけび声を きいて、遠くから はしってきて、ついたら ばんざい */
function Friend({ t, run: [start, end], from, to, look }: { readonly t: number; readonly run: readonly [number, number]; readonly from: number; readonly to: number; readonly look: PersonProps['look'] }) {
  if (t < start) return null
  const r = run(t, { from, to, start, end, build: 'child', height: FRIEND_HEIGHT })
  const turn = t >= end ? turnAround(t, end + 0.05, r.facing, 'front') : {}
  const cheer = span(t, end + 0.3, end + 0.7, easeOut)
  const up = { swing: 150, bend: 14 + wave(t, 0.5) * 10 }
  const arms = mixLimb({ swing: 8, bend: -5 }, up, cheer)
  const hop = Math.abs(wave(t - end, 0.55)) * 2 * cheer
  const pose = t >= end ? { leftArm: arms, rightArm: arms } : r.pose
  return <Person {...r} {...turn} y={GROUND} lift={t >= end ? hop : r.lift} look={look} face={t < end ? 'surprised' : 'joy'} pose={pose} />
}

/** 地面に いた 小鳥。「いちごう!」の おおきな こえに おどろいて とびたつ */
function StartledBird({ t }: SceneProps) {
  const fly = span(t, CALL1 + 0.15, CALL1 + 1.6, easeIn2)
  const flying = fly > 0
  const x = 98 + fly * 40
  const y = 92 - fly * 70 + (flying ? Math.sin(fly * 9) * 2 : 0)
  return <Bird x={x} y={y} t={t} flying={flying} facing="left" />
}

function easeIn2(k: number): number {
  return k * k
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidProps(t)
  const head = personRig(kid).world.head
  const mouth: readonly [number, number] = [head[0], head[1] + 2]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <StartledBird t={t} />
        <Layer opacity={span(t, KID, KID + 0.3)}>
          <Layer scale={mix(t, KID, KID + 0.5, 0.7, 1, backOut)} origin={[KID_X, GROUND]}>
            <Person {...kid} />
          </Layer>
          <Sweat t={t} x={head[0] - 12} y={head[1] - 6} show={during(t, KID + 0.3, BREATH, 0.2)} />
        </Layer>
        <Voice t={t} from={CALL1} dir={-1} at={[mouth[0] - 6, mouth[1]]} />
        <Voice t={t} from={CALL2} dir={1} at={[mouth[0] + 6, mouth[1]]} />
        <Friend t={t} run={A_RUN} from={-16} to={A_STOP} look={{ ...LOOKS.girl, top: CLOTHES.green.top }} />
        <Friend t={t} run={B_RUN} from={126} to={B_STOP} look={{ ...LOOKS.little, top: CLOTHES.yellow.top }} />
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
    { at: 0, label: '子が ひとり、だれも いなくて こまっている', sound: 'pop' },
    { at: BREATH, label: 'いきを すって、りょうてを ひろげる' },
    { at: CALL1, label: '「いちごう!」と おおきな こえで よぶ', sound: 'pop' },
    { at: A_RUN[0], label: 'ともだち が はしってくる' },
    { at: CALL2, label: '「にごう!」と つづけて よぶ', sound: 'pop' },
    { at: CHEER, label: 'みんな あつまって ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '号 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
